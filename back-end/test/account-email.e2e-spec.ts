import type { MockInstance } from 'vitest';
import request from 'supertest';
import { MailerService } from '../src/modules/auth/services/mailer.service.js';
import { createTestApp } from './create-test-app.js';

describe('Verify email + reset password (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  let sendLink: MockInstance<MailerService['sendLink']>;
  const http = () => request(testApp.app.getHttpServer());
  const ana = { firstName: 'Ana', lastName: 'Reyes', email: 'ana@example.com', password: 'Secret#123' };
  const cookieOf = (res: request.Response) => res.headers['set-cookie'][0].split(';')[0];
  const tokenSentTo = async (to: string) => {
    await vi.waitFor(() => expect(sendLink).toHaveBeenCalledWith(expect.objectContaining({ to })));
    const { url } = sendLink.mock.calls.findLast(([mail]) => mail.to === to)![0];
    return new URL(url).searchParams.get('token')!;
  };
  let cookie: string;

  beforeAll(async () => {
    testApp = await createTestApp();
    sendLink = vi.spyOn(testApp.app.get(MailerService), 'sendLink').mockResolvedValue();
    cookie = cookieOf(await http().post('/api/auth/sign-up').send(ana).expect(201));
  });

  afterAll(() => testApp.close());

  it('sign-up mails a link to /verify-email; the token verifies the address once', async () => {
    const token = await tokenSentTo(ana.email);
    expect(sendLink.mock.calls[0][0].url).toMatch(/^http:\/\/localhost:3000\/verify-email\?token=/);

    const res = await http().post('/api/auth/email/verify').send({ token }).expect(200);
    expect(res.body).toEqual({ email: ana.email, emailVerified: true });
    const me = await http().get('/api/auth/me').set('Cookie', cookie).expect(200);
    expect(me.body.emailVerified).toBe(true);

    const again = await http().post('/api/auth/email/verify').send({ token }).expect(400);
    expect(again.body.errorCode).toBe('INVALID_LINK');
    await http().post('/api/auth/email/verify').send({}).expect(400);
  });

  it('"send again" needs sign-in, and refuses an address already verified (409)', async () => {
    await http().post('/api/auth/email/verification').expect(401);
    const res = await http().post('/api/auth/email/verification').set('Cookie', cookie).expect(409);
    expect(res.body.errorCode).toBe('EMAIL_ALREADY_VERIFIED');
  });

  it('forgot answers 202 for any address, and mails only a real account', async () => {
    sendLink.mockClear();
    await http().post('/api/auth/password/forgot').send({ email: 'nobody@example.com' }).expect(202);
    await http().post('/api/auth/password/forgot').send({ email: 'ANA@example.com' }).expect(202);
    const token = await tokenSentTo(ana.email);
    expect(token).toBeTruthy();
    expect(sendLink).toHaveBeenCalledTimes(1);
    expect(sendLink.mock.calls[0][0].url).toMatch(/^http:\/\/localhost:3000\/reset-password\?token=/);
    await http().post('/api/auth/password/forgot').send({ email: 'not-an-email' }).expect(400);
  });

  it('reset: sign-up password rules, then new password + signed in; old sessions and the link end', async () => {
    const token = await tokenSentTo(ana.email);

    const weak = await http().post('/api/auth/password/reset').send({ token, password: 'password' }).expect(400);
    expect(Object.keys(weak.body.message)).toEqual(['password']);

    const password = 'Newer#456';
    const res = await http().post('/api/auth/password/reset').send({ token, password }).expect(204);
    await http().get('/api/auth/me').set('Cookie', cookieOf(res)).expect(200);
    await http().get('/api/auth/me').set('Cookie', cookie).expect(401);

    await http().post('/api/auth/sign-in').send({ email: ana.email, password: ana.password }).expect(401);
    await http().post('/api/auth/sign-in').send({ email: ana.email, password }).expect(200);

    const reused = await http().post('/api/auth/password/reset').send({ token, password: 'Other#789' }).expect(400);
    expect(reused.body.errorCode).toBe('INVALID_LINK');
  });
});
