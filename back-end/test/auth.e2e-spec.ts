import { eq } from 'drizzle-orm';
import request from 'supertest';
import { users } from '../src/db/schema/users.schema.js';
import { createTestApp } from './create-test-app.js';

describe('Sign-up (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  const http = () => request(testApp.app.getHttpServer());
  const juan = { firstName: 'Juan', lastName: 'Dela Cruz', email: 'Juan@Example.com', password: 'Secret#123' };

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(() => testApp.close());

  it('creates the account, returns it without the hash and signs the browser in', async () => {
    const res = await http().post('/api/auth/sign-up').send(juan).expect(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      firstName: 'Juan',
      lastName: 'Dela Cruz',
      email: 'juan@example.com',
      emailVerified: false,
      imageUrl: null,
      role: 'user',
    });

    const setCookie: string = res.headers['set-cookie'][0];
    expect(setCookie).toMatch(/^__Host-sid=/);
    expect(setCookie).toContain('HttpOnly');
    await http().get('/api/auth/me').set('Cookie', setCookie.split(';')[0]).expect(200, res.body);

    const [row] = await testApp.db.select().from(users).where(eq(users.id, res.body.id));
    expect(row.passwordHash).toMatch(/^\$scrypt\$/);
    expect(row.passwordHash).not.toContain(juan.password);
  });

  it('refuses an email that already has an account, in any letter case (409)', async () => {
    const res = await http()
      .post('/api/auth/sign-up')
      .send({ ...juan, email: 'JUAN@example.COM' })
      .expect(409);
    expect(res.body).toMatchObject({ statusCode: 409, errorCode: 'EMAIL_TAKEN' });
  });

  it('checks every field like the front end does (400, grouped)', async () => {
    const res = await http()
      .post('/api/auth/sign-up')
      .send({ firstName: '  ', lastName: 'x'.repeat(51), email: 'not-an-email', password: 'password' })
      .expect(400);
    expect(Object.keys(res.body.message).sort()).toEqual(['email', 'firstName', 'lastName', 'password']);
    expect(res.body.message.password).toEqual(['Add at least 1 capital letter, 1 number and 1 symbol.']);
  });

  it.each([
    ['too short', 'Ab#1'],
    ['too long', `Ab#1${'x'.repeat(17)}`],
    ['no symbol', 'Secret1234'],
  ])('refuses a password that is %s', async (_, password) => {
    const res = await http()
      .post('/api/auth/sign-up')
      .send({ ...juan, email: 'other@example.com', password })
      .expect(400);
    expect(Object.keys(res.body.message)).toEqual(['password']);
  });

  it('refuses an email longer than the form allows (30)', async () => {
    const res = await http()
      .post('/api/auth/sign-up')
      .send({ ...juan, email: `${'a'.repeat(19)}@example.com` })
      .expect(400);
    expect(res.body.message.email).toEqual(['Use 30 characters or fewer.']);
  });

  it('refuses extra fields, so nobody signs up as admin', async () => {
    const res = await http()
      .post('/api/auth/sign-up')
      .send({ ...juan, email: 'sneaky@example.com', role: 'admin' })
      .expect(400);
    expect(res.body.message.role).toEqual(['property role should not exist']);
  });

  it('refuses a sign-up posted from another website (403)', () => {
    return http()
      .post('/api/auth/sign-up')
      .set('Origin', 'https://evil.example.com')
      .set('Sec-Fetch-Site', 'cross-site')
      .send({ ...juan, email: 'csrf@example.com' })
      .expect(403);
  });

  it('accepts the front end (credentials CORS)', async () => {
    const res = await http()
      .post('/api/auth/sign-up')
      .set('Origin', 'http://localhost:3000')
      .set('Sec-Fetch-Site', 'same-site')
      .send({ ...juan, email: 'web@example.com' })
      .expect(201);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });
});

describe('Sign-in + mobile tokens (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  const http = () => request(testApp.app.getHttpServer());
  const maria = { email: 'maria@example.com', password: 'Secret#123' };
  const invalid = { statusCode: 401, message: 'Invalid email or password', errorCode: 'INVALID_CREDENTIALS' };

  beforeAll(async () => {
    testApp = await createTestApp();
    await http()
      .post('/api/auth/sign-up')
      .send({ firstName: 'Maria', lastName: 'Santos', ...maria })
      .expect(201);
  });

  afterAll(() => testApp.close());

  describe('web: POST /api/auth/sign-in', () => {
    it('returns the user and a session cookie that signs the browser in', async () => {
      const res = await http()
        .post('/api/auth/sign-in')
        .send({ ...maria, email: 'MARIA@example.com' })
        .expect(200);
      expect(res.body).toMatchObject({ email: 'maria@example.com', firstName: 'Maria' });
      expect(res.body).not.toHaveProperty('passwordHash');

      const cookie: string = res.headers['set-cookie'][0];
      expect(cookie).toMatch(/^__Host-sid=.*HttpOnly/);
      await http().get('/api/auth/me').set('Cookie', cookie.split(';')[0]).expect(200, res.body);
    });

    it('gives a wrong password and an unknown email the same 401', async () => {
      const wrong = await http()
        .post('/api/auth/sign-in')
        .send({ ...maria, password: 'Wrong#123' })
        .expect(401);
      const unknown = await http()
        .post('/api/auth/sign-in')
        .send({ email: 'nobody@example.com', password: 'Secret#123' })
        .expect(401);
      expect(wrong.body).toMatchObject(invalid);
      expect(unknown.body).toEqual(wrong.body);
    });

    it('stops after 5 tries in 15 minutes (429)', async () => {
      const guess = { email: 'target@example.com', password: 'Guess#123' };
      for (let i = 0; i < 5; i++) {
        await http().post('/api/auth/sign-in').send(guess).expect(401);
      }
      await http().post('/api/auth/sign-in').send(guess).expect(429);
    });

    it('signs out: clears the cookie, and the old cookie no longer works', async () => {
      const res = await http().post('/api/auth/sign-in').send(maria).expect(200);
      const cookie = res.headers['set-cookie'][0].split(';')[0];
      await http().get('/api/auth/me').set('Cookie', cookie).expect(200);

      const out = await http().post('/api/auth/sign-out').set('Cookie', cookie).expect(204);
      expect(out.headers['set-cookie'][0]).toMatch(/^__Host-sid=;/);

      await http().get('/api/auth/me').set('Cookie', cookie).expect(401);
      const again = await http().post('/api/auth/sign-out').set('Cookie', cookie).expect(401);
      expect(again.body.errorCode).toBe('NOT_SIGNED_IN');
    });
  });

  describe('mobile: POST /api/auth/token', () => {
    it('issues an access token that works as a bearer token', async () => {
      const res = await http().post('/api/auth/token').send(maria).expect(200);
      expect(res.body).toEqual({
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        expiresIn: 900,
      });
      expect(res.headers['set-cookie']).toBeUndefined();

      const me = await http().get('/api/auth/me').set('Authorization', `Bearer ${res.body.accessToken}`).expect(200);
      expect(me.body.email).toBe('maria@example.com');
    });

    it('refreshes once; a reused refresh token gets 401', async () => {
      const { body: first } = await http().post('/api/auth/token').send(maria).expect(200);
      const { body: next } = await http()
        .post('/api/auth/token/refresh')
        .send({ refreshToken: first.refreshToken })
        .expect(200);
      expect(next.refreshToken).not.toBe(first.refreshToken);
      await http().get('/api/auth/me').set('Authorization', `Bearer ${next.accessToken}`).expect(200);

      await http().post('/api/auth/token/refresh').send({ refreshToken: first.refreshToken }).expect(401);
    });

    it('refuses a wrong password (401) and an empty refresh body (400)', async () => {
      const res = await http()
        .post('/api/auth/token')
        .send({ ...maria, password: 'Wrong#123' })
        .expect(401);
      expect(res.body).toMatchObject(invalid);
      await http().post('/api/auth/token/refresh').send({}).expect(400);
    });

    it('logs out: a revoked refresh token, and the ones refreshed from it, stop working', async () => {
      const { body: first } = await http().post('/api/auth/token').send(maria).expect(200);
      const { body: next } = await http()
        .post('/api/auth/token/refresh')
        .send({ refreshToken: first.refreshToken })
        .expect(200);

      await http().post('/api/auth/token/revoke').send({ refreshToken: next.refreshToken }).expect(204);
      await http().post('/api/auth/token/refresh').send({ refreshToken: next.refreshToken }).expect(401);

      await http().post('/api/auth/token/revoke').send({ refreshToken: 'not-a-real-token' }).expect(204);
      await http().post('/api/auth/token/revoke').send({}).expect(400);
    });
  });
});

describe('Profile + password while signed in (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  const http = () => request(testApp.app.getHttpServer());
  const pedro = { email: 'pedro@example.com', password: 'Secret#123' };
  const signIn = async (password = pedro.password) =>
    (
      await http()
        .post('/api/auth/sign-in')
        .send({ ...pedro, password })
        .expect(200)
    ).headers['set-cookie'][0].split(';')[0];

  beforeAll(async () => {
    testApp = await createTestApp();
    await http()
      .post('/api/auth/sign-up')
      .send({ firstName: 'Pedro', lastName: 'Penduko', ...pedro })
      .expect(201);
  });

  afterAll(() => testApp.close());

  it('PATCH /api/auth/me changes the name only', async () => {
    const cookie = await signIn();
    const res = await http()
      .patch('/api/auth/me')
      .set('Cookie', cookie)
      .send({ firstName: 'Pete', lastName: 'Cruz' })
      .expect(200);
    expect(res.body).toMatchObject({ firstName: 'Pete', lastName: 'Cruz', email: pedro.email });
    expect(res.body.passwordHash).toBeUndefined();
    await http().get('/api/auth/me').set('Cookie', cookie).expect(200, res.body);

    const bad = await http().patch('/api/auth/me').set('Cookie', cookie).send({ firstName: '', lastName: 'Cruz' });
    expect(bad.status).toBe(400);
    expect(bad.body.message.firstName).toBeDefined();
    await http()
      .patch('/api/auth/me')
      .set('Cookie', cookie)
      .send({ firstName: 'Pete', lastName: 'Cruz', email: 'x@example.com' })
      .expect(400);
    await http().patch('/api/auth/me').send({ firstName: 'Pete', lastName: 'Cruz' }).expect(401);
  });

  it('POST /api/auth/password checks the current one, then signs out every other session', async () => {
    const cookie = await signIn();
    const otherDevice = await signIn();
    const next = 'Newer#456';
    const change = (body: object) => http().post('/api/auth/password').set('Cookie', cookie).send(body);

    expect((await change({ currentPassword: 'Wrong#123', password: next }).expect(400)).body.errorCode).toBe(
      'WRONG_PASSWORD',
    );
    expect(
      (await change({ currentPassword: pedro.password, password: pedro.password }).expect(400)).body.errorCode,
    ).toBe('SAME_PASSWORD');
    expect(
      (await change({ currentPassword: pedro.password, password: 'weak' }).expect(400)).body.message.password,
    ).toBeDefined();

    const ok = await change({ currentPassword: pedro.password, password: next }).expect(204);
    const rotated = ok.headers['set-cookie'][0].split(';')[0];
    await http().get('/api/auth/me').set('Cookie', rotated).expect(200);
    await http().get('/api/auth/me').set('Cookie', cookie).expect(401);
    await http().get('/api/auth/me').set('Cookie', otherDevice).expect(401);
    await http().post('/api/auth/sign-in').send(pedro).expect(401);
    await signIn(next);
  });
});
