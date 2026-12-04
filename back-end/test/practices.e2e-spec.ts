import request from 'supertest';
import { createTestApp } from './create-test-app.js';

describe('Saved practices (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  let ana: string;
  let ben: string;
  const http = () => request(testApp.app.getHttpServer());
  const ORIGIN = 'http://localhost:3000';
  const as = (cookie: string) => ({
    get: (url: string) => http().get(url).set('Cookie', cookie),
    post: (url: string) => http().post(url).set('Cookie', cookie).set('Origin', ORIGIN),
    patch: (url: string) => http().patch(url).set('Cookie', cookie).set('Origin', ORIGIN),
    delete: (url: string) => http().delete(url).set('Cookie', cookie).set('Origin', ORIGIN),
  });
  const question = (n: number) => ({
    type: 'true_false',
    question: `Statement ${n}?`,
    choices: [],
    answer: 'True',
    explanation: 'From the notes.',
    source: { file: 'notes.pdf', page: 2, quote: 'Stacks are LIFO.' },
  });
  const practice = (category = '') => ({
    title: 'notes',
    questions: Array.from({ length: 10 }, (_, i) => question(i)),
    difficulty: 'medium',
    answerMode: 'once',
    timePerQuestion: 0,
    category,
  });

  const signUp = (email: string) => testApp.signUp(email);

  beforeAll(async () => {
    testApp = await createTestApp();
    ana = await signUp('ana@example.com');
    ben = await signUp('ben@example.com');
  });
  afterAll(() => testApp.close());

  it('needs sign-in (401)', async () => {
    await http().get('/api/practices').expect(401);
    await http().get('/api/practice-categories').expect(401);
  });

  it('saves, lists newest first, reuses a category in any case, moves and deletes', async () => {
    const first = await as(ana).post('/api/practices').send(practice('Math')).expect(201);
    expect(first.body).toMatchObject({ title: 'notes', difficulty: 'medium', answerMode: 'once', timePerQuestion: 0 });
    expect(first.body.questions).toHaveLength(10);
    expect(first.body.questions[0].source).toEqual({ file: 'notes.pdf', page: 2, quote: 'Stacks are LIFO.' });
    expect(first.body).not.toHaveProperty('userId');

    const second = await as(ana).post('/api/practices').send(practice('  MATH ')).expect(201);
    expect(second.body.categoryId).toBe(first.body.categoryId);
    const third = await as(ana).post('/api/practices').send(practice()).expect(201);
    expect(third.body.categoryId).toBeNull();

    const list = await as(ana).get('/api/practices').expect(200);
    expect(list.body.map((p: { id: string }) => p.id)).toEqual([third.body.id, second.body.id, first.body.id]);
    const categories = await as(ana).get('/api/practice-categories').expect(200);
    expect(categories.body).toEqual([{ id: first.body.categoryId, name: 'Math' }]);

    await as(ana).patch(`/api/practices/${third.body.id}`).send({ categoryId: first.body.categoryId }).expect(204);
    await as(ana).patch(`/api/practices/${first.body.id}`).send({ categoryId: null }).expect(204);
    await as(ana).delete(`/api/practices/${second.body.id}`).expect(204);

    const after = await as(ana).get('/api/practices').expect(200);
    expect(after.body.map((p: { id: string; categoryId: string | null }) => [p.id, p.categoryId])).toEqual([
      [third.body.id, first.body.categoryId],
      [first.body.id, null],
    ]);

    const full = await as(ana).delete(`/api/practice-categories/${first.body.categoryId}`).expect(409);
    expect(full.body).toMatchObject({ statusCode: 409, errorCode: 'CATEGORY_NOT_EMPTY' });
    expect((await as(ana).get('/api/practice-categories').expect(200)).body).toHaveLength(1);
    await as(ana).patch(`/api/practices/${third.body.id}`).send({ categoryId: null }).expect(204);
    await as(ana).delete(`/api/practice-categories/${first.body.categoryId}`).expect(204);
    expect((await as(ana).get('/api/practice-categories').expect(200)).body).toEqual([]);
  });

  it("never shows or changes another user's tests or categories (404)", async () => {
    const mine = await as(ana).post('/api/practices').send(practice('Science')).expect(201);
    expect((await as(ben).get('/api/practices').expect(200)).body).toEqual([]);
    expect((await as(ben).get('/api/practice-categories').expect(200)).body).toEqual([]);

    await as(ben).patch(`/api/practices/${mine.body.id}`).send({ categoryId: null }).expect(404);
    await as(ben).delete(`/api/practices/${mine.body.id}`).expect(404);
    await as(ben).delete(`/api/practice-categories/${mine.body.categoryId}`).expect(404);

    const his = await as(ben).post('/api/practices').send(practice()).expect(201);
    const res = await as(ben)
      .patch(`/api/practices/${his.body.id}`)
      .send({ categoryId: mine.body.categoryId })
      .expect(400);
    expect(res.body.message).toEqual({ categoryId: ['Pick one of your categories.'] });

    const bens = await as(ben).post('/api/practices').send(practice('science')).expect(201);
    expect(bens.body.categoryId).not.toBe(mine.body.categoryId);
  });

  it('re-checks the questions and settings (400)', async () => {
    const badSettings = await as(ana)
      .post('/api/practices')
      .send({
        ...practice('x'.repeat(31)),
        difficulty: 'impossible',
        answerMode: 'later',
        timePerQuestion: 9,
        title: '',
      })
      .expect(400);
    expect(Object.keys(badSettings.body.message).sort()).toEqual([
      'answerMode',
      'category',
      'difficulty',
      'timePerQuestion',
      'title',
    ]);

    const noSource = practice();
    noSource.questions[3] = { ...question(3), source: undefined as never };
    const res = await as(ana).post('/api/practices').send(noSource).expect(400);
    expect(res.body.message).toEqual({ questions: ['Make the test again, then save it.'] });

    const tooFew = { ...practice(), questions: practice().questions.slice(0, 7) };
    await as(ana).post('/api/practices').send(tooFew).expect(400);
    await as(ana)
      .post('/api/practices')
      .send({ ...practice(), userId: 'someone-else' })
      .expect(400);
  });

  it('keeps the latest score, answers and time, and counts the tries', async () => {
    const saved = await as(ana).post('/api/practices').send(practice()).expect(201);
    expect(saved.body).toMatchObject({
      lastScore: null,
      attempts: 0,
      lastTakenAt: null,
      lastAnswers: null,
      lastDurationSeconds: null,
    });
    const url = `/api/practices/${saved.body.id}/attempts`;
    const answers = (first: string) => [first, ...Array(9).fill('True')];
    const attempt = (score: number, more: object = {}) => ({ score, answers: answers(''), seconds: 95, ...more });

    await as(ana)
      .post(url)
      .send(attempt(8, { answers: answers('False'), seconds: 300 }))
      .expect(200);
    const second = await as(ana).post(url).send(attempt(5)).expect(200);
    expect(second.body).toMatchObject({ lastScore: 5, attempts: 2 });
    expect(new Date(second.body.lastTakenAt).getTime()).not.toBeNaN();

    const latest = { lastScore: 5, attempts: 2, lastAnswers: answers(''), lastDurationSeconds: 95 };
    const listed = (await as(ana).get('/api/practices').expect(200)).body.find(
      (p: { id: string }) => p.id === saved.body.id,
    );
    expect(listed).toMatchObject(latest);

    const tooHigh = await as(ana).post(url).send(attempt(11)).expect(400);
    expect(tooHigh.body.message).toEqual({ score: ["The score can't be more than the number of questions."] });
    const tooFew = await as(ana)
      .post(url)
      .send(attempt(3, { answers: ['True'] }))
      .expect(400);
    expect(tooFew.body.message).toEqual({ answers: ['Send one answer per question.'] });
    await as(ana).post(url).send({ score: 3, seconds: 95 }).expect(400);
    await as(ana)
      .post(url)
      .send(attempt(3, { answers: [...answers('').slice(1), 1] }))
      .expect(400);
    await as(ana)
      .post(url)
      .send({ score: 3, answers: answers('') })
      .expect(400);
    await as(ana)
      .post(url)
      .send(attempt(3, { seconds: -1 }))
      .expect(400);
    await as(ana)
      .post(url)
      .send(attempt(3, { seconds: 86_401 }))
      .expect(400);
    await as(ana).post(url).send(attempt(-1)).expect(400);
    await as(ana).post(url).send(attempt(2.5)).expect(400);
    await as(ben).post(url).send(attempt(3)).expect(404);
    await http().post(url).set('Origin', ORIGIN).send(attempt(3)).expect(401);

    const after = (await as(ana).get('/api/practices').expect(200)).body.find(
      (p: { id: string }) => p.id === saved.body.id,
    );
    expect(after).toMatchObject(latest);
  });

  it('answers 400 for an id that is not a uuid', async () => {
    await as(ana).delete('/api/practices/123').expect(400);
  });
});
