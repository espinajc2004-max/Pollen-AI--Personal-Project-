import request from 'supertest';
import { createTestApp } from './create-test-app.js';

describe('Schedule (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  let ana: string;
  let ben: string;
  const http = () => request(testApp.app.getHttpServer());
  const ORIGIN = 'http://localhost:3000';
  const as = (cookie: string) => ({
    get: (url: string) => http().get(url).set('Cookie', cookie),
    post: (url: string) => http().post(url).set('Cookie', cookie).set('Origin', ORIGIN),
    put: (url: string) => http().put(url).set('Cookie', cookie).set('Origin', ORIGIN),
  });
  const cor = Buffer.from('IT 101 | Intro to Computing | MW | 8:00-9:30 AM | CL-2');
  const png = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4c00000000049454e44ae426082',
    'hex',
  );
  const it101 = {
    subject: 'Intro to Computing',
    code: 'IT 101',
    day: 'monday',
    start: '08:00',
    end: '09:30',
    room: 'CL-2',
    teacher: '',
  };
  const wed = { ...it101, day: 'wednesday' };
  const aiAnswer = (classes: object[]) => new Response(JSON.stringify({ classes }));
  const read = (cookie: string, file = cor, filename = 'cor.txt', contentType = 'text/plain') =>
    as(cookie).post('/api/schedule/read').attach('files', file, { filename, contentType });

  const signUp = (email: string) => testApp.signUp(email);

  beforeAll(async () => {
    testApp = await createTestApp();
    ana = await signUp('ana@example.com');
    ben = await signUp('ben@example.com');
  });
  afterEach(() => vi.restoreAllMocks());
  afterAll(() => testApp.close());

  it('needs sign-in (401)', async () => {
    await http().post('/api/schedule/read').set('Origin', ORIGIN).expect(401);
    await http().get('/api/schedule').expect(401);
    await http().put('/api/schedule').set('Origin', ORIGIN).send({ classes: [] }).expect(401);
  });

  it('sends the file to ai-service and answers the cleaned classes, sorted, without saving', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () =>
        aiAnswer([wed, it101, { ...it101, start: '10:00' }, { ...it101, day: 'someday' }]),
      );
    const res = await read(ana).expect(200);
    expect(res.body).toEqual({ classes: [it101, wed] });

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe('http://localhost:8000/v1/schedule/read');
    expect((init!.body as FormData).getAll('files').map((f) => (f as File).name)).toEqual(['cor.txt']);

    await read(ana, png, 'photo.png', 'image/png').expect(200);
    expect(((fetchMock.mock.calls[1][1]!.body as FormData).get('files') as File).type).toBe('image/png');

    expect((await as(ana).get('/api/schedule').expect(200)).body).toEqual({ classes: [], updatedAt: null });
  });

  it('checks the upload (400) before calling ai-service', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const none = await as(ana).post('/api/schedule/read').expect(400);
    expect(none.body.message).toEqual({ files: ['Upload a photo or PDF of your schedule.'] });
    const zip = await read(ana, Buffer.from('504b030414000000', 'hex'), 'cor.zip', 'application/zip').expect(400);
    expect(zip.body.message).toEqual({ files: ['Upload a photo (PNG, JPEG, WEBP), a PDF or a text file.'] });
    await as(ana)
      .post('/api/schedule/read')
      .attach('files', cor, { filename: 'a.txt', contentType: 'text/plain' })
      .attach('files', cor, { filename: 'b.txt', contentType: 'text/plain' })
      .expect(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers ai-service's problems in the student's words", async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'TOO_MANY_PAGES' }), { status: 422 }),
    );
    expect((await read(ana).expect(400)).body.message).toEqual({
      files: ['Your schedule has more than 2 pages. Upload up to 2 pages.'],
    });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'NOT_A_SCHEDULE' }), { status: 422 }),
    );
    expect((await read(ana).expect(400)).body.message).toEqual({
      files: ["cor.txt doesn't look like a class schedule. Upload your COR, study load or class timetable."],
    });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'NO_CLASSES' }), { status: 422 }),
    );
    expect((await read(ana).expect(422)).body.errorCode).toBe('NO_CLASSES');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiAnswer([{ ...it101, start: '10:00' }]));
    expect((await read(ana).expect(422)).body.errorCode).toBe('NO_CLASSES');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('boom', { status: 500 }));
    expect((await read(ana).expect(502)).body.message).toBe("Couldn't read your schedule. Try again.");
  });

  it('saves, replaces and clears the schedule, one per user', async () => {
    const saved = await as(ana)
      .put('/api/schedule')
      .send({ classes: [wed, it101] })
      .expect(200);
    expect(saved.body.classes).toEqual([it101, wed]);
    expect(typeof saved.body.updatedAt).toBe('string');
    expect(saved.body.userId).toBeUndefined();

    await as(ana)
      .put('/api/schedule')
      .send({ classes: [wed] })
      .expect(200);
    expect((await as(ana).get('/api/schedule').expect(200)).body.classes).toEqual([wed]);
    expect((await as(ben).get('/api/schedule').expect(200)).body).toEqual({ classes: [], updatedAt: null });

    await as(ana).put('/api/schedule').send({ classes: [] }).expect(200);
    expect((await as(ana).get('/api/schedule').expect(200)).body.classes).toEqual([]);
  });

  it('refuses a schedule with a broken class or too many classes (400), keeping the old one', async () => {
    await as(ben)
      .put('/api/schedule')
      .send({ classes: [it101] })
      .expect(200);
    for (const classes of [[it101, { ...it101, end: '07:00' }], [it101, it101], 'x']) {
      const res = await as(ben).put('/api/schedule').send({ classes }).expect(400);
      expect(Object.keys(res.body.message)).toEqual(['classes']);
    }
    const many = Array.from({ length: 61 }, (_, i) => ({ ...it101, subject: `Class ${i}` }));
    await as(ben).put('/api/schedule').send({ classes: many }).expect(400);
    expect((await as(ben).get('/api/schedule').expect(200)).body.classes).toEqual([it101]);
  });

  describe('todos', () => {
    const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
    const hw = { id: uuid(900), name: 'Assignment', color: 'blue' };
    const task = (n: number, more: object = {}) => ({
      id: uuid(n),
      categoryId: hw.id,
      description: `Task ${n}`,
      done: false,
      day: null,
      ...more,
    });
    const put = (cookie: string, body: object) => as(cookie).put('/api/schedule/todos').send(body);

    it('needs sign-in (401)', async () => {
      await http().get('/api/schedule/todos').expect(401);
      await http().put('/api/schedule/todos').set('Origin', ORIGIN).send({ todos: [], categories: [] }).expect(401);
    });

    it('saves the list in its order with the categories, one per user, and keeps the classes apart', async () => {
      expect((await as(ana).get('/api/schedule/todos').expect(200)).body).toEqual({
        todos: [],
        categories: [],
        history: [],
      });
      const list = [task(2, { day: 'friday' }), task(1, { done: true, categoryId: null })];
      const saved = await put(ana, { todos: list, categories: [hw] }).expect(200);
      expect(saved.body).toEqual({ todos: list, categories: [hw], history: [] });

      const moved = [task(1, { done: true, day: 'monday', categoryId: null }), task(2, { day: 'friday' })];
      await put(ana, { todos: moved, categories: [hw] }).expect(200);
      expect((await as(ana).get('/api/schedule/todos').expect(200)).body).toEqual({
        todos: moved,
        categories: [hw],
        history: [],
      });
      expect((await as(ben).get('/api/schedule/todos').expect(200)).body).toEqual({
        todos: [],
        categories: [],
        history: [],
      });
      expect((await as(ana).get('/api/schedule').expect(200)).body.classes).toEqual([]);

      await put(ana, { todos: [], categories: [] }).expect(200);
      expect((await as(ana).get('/api/schedule/todos').expect(200)).body).toEqual({
        todos: [],
        categories: [],
        history: [],
      });
    });

    it('refuses a broken task, a broken category or too many (400), keeping the old list', async () => {
      await put(ben, { todos: [task(1)], categories: [hw] }).expect(200);
      const badTodos = [
        [task(1), task(1)],
        [task(2, { day: 'someday' })],
        [task(3, { description: '' })],
        [task(4, { categoryId: uuid(5) })],
        'x',
      ];
      for (const todos of badTodos) {
        const res = await put(ben, { todos, categories: [hw] }).expect(400);
        expect(Object.keys(res.body.message)).toEqual(['todos']);
      }
      expect(Object.keys((await put(ben, { todos: [task(1)], categories: [] }).expect(400)).body.message)).toEqual([
        'todos',
      ]);
      for (const categories of [
        [hw, { ...hw, id: uuid(901), name: 'ASSIGNMENT' }],
        [{ ...hw, color: 'black' }],
        [{ ...hw, name: '' }],
      ]) {
        const res = await put(ben, { todos: [], categories }).expect(400);
        expect(Object.keys(res.body.message)).toEqual(['categories']);
      }
      await put(ben, { todos: Array.from({ length: 101 }, (_, i) => task(i)), categories: [hw] }).expect(400);
      const manyCategories = Array.from({ length: 21 }, (_, i) => ({ ...hw, id: uuid(i), name: `C${i}` }));
      await put(ben, { todos: [], categories: manyCategories }).expect(400);
      await put(ben, { todos: [] }).expect(400);
      expect((await as(ben).get('/api/schedule/todos').expect(200)).body).toEqual({
        todos: [task(1)],
        categories: [hw],
        history: [],
      });
    });

    it('keeps the history (finished + deleted) apart from the open tasks, and only changes it when sent', async () => {
      const done = { ...task(7), status: 'done', at: '2026-10-29T08:00:00.000Z' };
      const gone = { ...task(8), status: 'deleted', at: '2026-10-29T09:00:00.000Z' };
      const saved = await put(ana, { todos: [task(1)], categories: [hw], history: [done, gone] }).expect(200);
      expect(saved.body.history).toEqual([gone, done]);

      await put(ana, { todos: [task(1, { done: true })], categories: [hw] }).expect(200);
      expect((await as(ana).get('/api/schedule/todos').expect(200)).body.history).toEqual([gone, done]);

      await put(ana, { todos: [], categories: [] }).expect(200);
      expect((await as(ana).get('/api/schedule/todos').expect(200)).body.history[0].categoryId).toBeNull();

      for (const history of [[{ ...done, status: 'lost' }], [{ ...done, at: 'yesterday' }], [done, done], 'x']) {
        const res = await put(ana, { todos: [], categories: [], history }).expect(400);
        expect(Object.keys(res.body.message)).toEqual(['history']);
      }
      const many = Array.from({ length: 201 }, (_, i) => ({ ...task(i), status: 'done', at: done.at }));
      await put(ana, { todos: [], categories: [], history: many }).expect(400);
      await put(ana, { todos: [], categories: [], history: [] }).expect(200);
    });
  });
});
