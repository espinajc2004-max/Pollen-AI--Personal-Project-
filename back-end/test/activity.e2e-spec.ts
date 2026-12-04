import { sql } from 'drizzle-orm';
import request from 'supertest';
import { createTestApp } from './create-test-app.js';

describe('Activity (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  let ana: string;
  let ben: string;
  const http = () => request(testApp.app.getHttpServer());
  const ORIGIN = 'http://localhost:3000';
  const as = (cookie: string) => ({
    get: (url: string) => http().get(url).set('Cookie', cookie),
    post: (url: string) => http().post(url).set('Cookie', cookie).set('Origin', ORIGIN),
    patch: (url: string) => http().patch(url).set('Cookie', cookie).set('Origin', ORIGIN),
  });
  const question = (n: number) => ({
    type: 'true_false',
    question: `Statement ${n}?`,
    choices: [],
    answer: 'True',
    explanation: 'From the notes.',
    source: { file: 'notes.pdf', page: 2, quote: 'Stacks are LIFO.' },
  });
  const practice = {
    title: 'notes',
    questions: Array.from({ length: 10 }, (_, i) => question(i)),
    difficulty: 'medium',
    answerMode: 'once',
    timePerQuestion: 0,
    category: '',
  };
  const cards = Array.from({ length: 5 }, (_, i) => ({
    front: `Term ${i}`,
    back: 'Last in, first out.',
    source: { file: 'notes.txt', page: 1, quote: 'Stacks are LIFO' },
  }));

  const signUp = (email: string) => testApp.signUp(email);

  beforeAll(async () => {
    testApp = await createTestApp();
    ana = await signUp('ana@example.com');
    ben = await signUp('ben@example.com');
  });
  afterAll(() => testApp.close());

  it('needs sign-in (401)', async () => {
    await http().get('/api/activity').expect(401);
  });

  it('starts empty, with today as a date', async () => {
    const res = await as(ana).get('/api/activity').expect(200);
    expect(res.body.days).toEqual([]);
    expect(res.body.today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('counts each note, quiz and deck once a day', async () => {
    const book = (await as(ana).post('/api/notebooks').send({ title: 'Biology' }).expect(201)).body.id;
    const first = (await as(ana).post('/api/notes').send({ notebookId: book }).expect(201)).body.id;
    await as(ana).patch(`/api/notes/${first}`).send({ title: 'Cells' }).expect(200);
    await as(ana).patch(`/api/notes/${first}`).send({ title: 'Cells and tissues' }).expect(200);
    const second = (await as(ana).post('/api/notes').send({ notebookId: book }).expect(201)).body.id;
    await as(ana).patch(`/api/notes/${second}`).send({ color: 'pink' }).expect(200);

    const quiz = (await as(ana).post('/api/practices').send(practice).expect(201)).body.id;
    await as(ana)
      .post(`/api/practices/${quiz}/attempts`)
      .send({ score: 5, answers: Array(10).fill(''), seconds: 60 })
      .expect(200);
    await as(ana)
      .post(`/api/practices/${quiz}/attempts`)
      .send({ score: 7, answers: Array(10).fill(''), seconds: 50 })
      .expect(200);
    const deck = (await as(ana).post('/api/flashcard-decks').send({ title: 'stacks', cards }).expect(201)).body.id;
    await as(ana)
      .post(`/api/flashcard-decks/${deck}/attempts`)
      .send({ marks: Array(5).fill(true), seconds: 30 })
      .expect(200);

    const res = await as(ana).get('/api/activity').expect(200);
    expect(res.body.days).toEqual([{ day: res.body.today, notes: 2, quizzes: 2, flashcards: 2 }]);
  });

  it('a colour alone is not writing', async () => {
    const book = (await as(ben).post('/api/notebooks').send({ title: 'Math' }).expect(201)).body.id;
    const note = (await as(ben).post('/api/notes').send({ notebookId: book }).expect(201)).body.id;
    await testApp.db.execute(sql`delete from activity where ref_id = ${note}`);
    await as(ben).patch(`/api/notes/${note}`).send({ color: 'gold' }).expect(200);
    expect((await as(ben).get('/api/activity').expect(200)).body.days).toEqual([]);
  });

  it("never shows another student's days", async () => {
    const res = await as(ben).get('/api/activity').expect(200);
    expect(res.body.days).toEqual([]);
  });

  it('caches the summary until the student records something new', async () => {
    const me = (await as(ben).get('/api/auth/me').expect(200)).body.id;
    const before = (await as(ben).get('/api/activity').expect(200)).body;
    await testApp.db.execute(
      sql`insert into activity (user_id, day, kind, ref_id) values (${me}, (now() at time zone 'Asia/Manila')::date, 'quiz_made', gen_random_uuid())`,
    );
    expect((await as(ben).get('/api/activity').expect(200)).body).toEqual(before);

    const book = (await as(ben).post('/api/notebooks').send({ title: 'Physics' }).expect(201)).body.id;
    await as(ben).post('/api/notes').send({ notebookId: book }).expect(201);
    const res = await as(ben).get('/api/activity').expect(200);
    expect(res.body.days).toEqual([{ day: res.body.today, notes: 1, quizzes: 1, flashcards: 0 }]);
  });
});
