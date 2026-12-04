import request from 'supertest';
import { createTestApp } from './create-test-app.js';

describe('Flashcards (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  let ana: string;
  let ben: string;
  const http = () => request(testApp.app.getHttpServer());
  const ORIGIN = 'http://localhost:3000';
  const as = (cookie: string) => ({
    get: (url: string) => http().get(url).set('Cookie', cookie),
    post: (url: string) => http().post(url).set('Cookie', cookie).set('Origin', ORIGIN),
    delete: (url: string) => http().delete(url).set('Cookie', cookie).set('Origin', ORIGIN),
  });
  const notes = Buffer.from('Stacks are LIFO: push adds to the top, pop removes the top item. Queues are FIFO.');
  const card = (n: number) => ({
    front: `Term ${n}`,
    back: 'Last in, first out.',
    source: { file: 'notes.txt', page: 1, quote: 'Stacks are LIFO' },
  });
  const cards = (count: number) => Array.from({ length: count }, (_, i) => card(i));
  const aiAnswer = (count: number) => new Response(JSON.stringify({ cards: cards(count) }));
  const generate = (cookie: string, cardCount = '5') =>
    as(cookie)
      .post('/api/flashcards/generate')
      .field('cardCount', cardCount)
      .attach('files', notes, { filename: 'notes.txt', contentType: 'text/plain' });

  const signUp = (email: string) => testApp.signUp(email);

  beforeAll(async () => {
    testApp = await createTestApp();
    ana = await signUp('ana@example.com');
    ben = await signUp('ben@example.com');
  });
  afterEach(() => vi.restoreAllMocks());
  afterAll(() => testApp.close());

  it('needs sign-in (401)', async () => {
    await http().post('/api/flashcards/generate').set('Origin', ORIGIN).expect(401);
    await http().get('/api/flashcard-decks').expect(401);
  });

  it('sends the files, picked pages and card count to ai-service and cuts extra cards', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiAnswer(7));
    const res = await generate(ana).expect(200);
    expect(res.body.cards).toEqual(cards(5));

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe('http://localhost:8000/v1/flashcards/generate');
    expect(init?.headers).toEqual({ 'X-API-Key': 'test-only-ai-service-key-of-32-chars' });
    const form = init?.body as FormData;
    expect([(form.get('files') as File).name, form.get('cardCount'), form.getAll('pages')]).toEqual([
      'notes.txt',
      '5',
      [],
    ]);

    await as(ana)
      .post('/api/flashcards/generate')
      .field('cardCount', '10')
      .field('pages', '2')
      .field('pages', '4')
      .attach('files', Buffer.from('%PDF-1.4\n%%EOF'), { filename: 'book.pdf', contentType: 'application/pdf' })
      .expect(502);
    const pdfForm = fetchMock.mock.calls[1][1]?.body as FormData;
    expect(pdfForm.getAll('pages')).toEqual(['2', '4']);
  });

  it('checks the card count, files and pages (400) before calling ai-service', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    for (const count of ['20', '30', '0', 'ten']) {
      const res = await generate(ana, count).expect(400);
      expect(res.body.message).toEqual({ cardCount: ['Choose how many cards.'] });
    }
    const noFile = await as(ana).post('/api/flashcards/generate').field('cardCount', '5').expect(400);
    expect(noFile.body.message).toEqual({ files: ['Upload at least 1 document.'] });
    const badPages = await generate(ana).field('pages', '0').expect(400);
    expect(Object.keys(badPages.body.message)).toEqual(['pages']);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("maps ai-service's problems to the same answers as Create practice", async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'NO_TEXT' }), { status: 422 }),
    );
    expect((await generate(ana).expect(422)).body).toMatchObject({ errorCode: 'NO_TEXT' });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('secret upstream detail', { status: 500 }));
    const down = await generate(ana).expect(502);
    expect(down.body).toMatchObject({ errorCode: 'AI_FAILED', message: "Couldn't make the flashcards. Try again." });
    expect(JSON.stringify(down.body)).not.toContain('secret');
  });

  it('saves, lists newest first and deletes a deck; never shows another user', async () => {
    const first = await as(ana)
      .post('/api/flashcard-decks')
      .send({ title: 'notes', cards: cards(5) })
      .expect(201);
    expect(first.body).toMatchObject({ title: 'notes', cards: cards(5) });
    expect(first.body).not.toHaveProperty('userId');
    const second = await as(ana)
      .post('/api/flashcard-decks')
      .send({ title: ' stacks ', cards: cards(15) })
      .expect(201);
    expect(second.body.title).toBe('stacks');

    const list = await as(ana).get('/api/flashcard-decks').expect(200);
    expect(list.body.map((d: { id: string }) => d.id)).toEqual([second.body.id, first.body.id]);

    expect((await as(ben).get('/api/flashcard-decks').expect(200)).body).toEqual([]);
    await as(ben).delete(`/api/flashcard-decks/${first.body.id}`).expect(404);

    await as(ana).delete(`/api/flashcard-decks/${first.body.id}`).expect(204);
    await as(ana).delete(`/api/flashcard-decks/${first.body.id}`).expect(404);
    await as(ana).delete('/api/flashcard-decks/123').expect(400);
    expect((await as(ana).get('/api/flashcard-decks').expect(200)).body).toHaveLength(1);
  });

  it('records a study round: score = "Got it" marks, latest replaces the last, one more attempt', async () => {
    const deck = await as(ana)
      .post('/api/flashcard-decks')
      .send({ title: 'study', cards: cards(5) })
      .expect(201);
    expect(deck.body).toMatchObject({ lastScore: null, attempts: 0, lastTakenAt: null, lastMarks: null });
    const url = `/api/flashcard-decks/${deck.body.id}/attempts`;

    const first = await as(ana)
      .post(url)
      .send({ marks: [true, false, true, true, false], seconds: 40 })
      .expect(200);
    expect(first.body).toMatchObject({ lastScore: 3, attempts: 1 });
    const second = await as(ana)
      .post(url)
      .send({ marks: [true, true, true, true, false], seconds: 25 })
      .expect(200);
    expect(second.body).toMatchObject({ lastScore: 4, attempts: 2 });

    const [saved] = (await as(ana).get('/api/flashcard-decks').expect(200)).body.filter(
      (d: { id: string }) => d.id === deck.body.id,
    );
    expect(saved).toMatchObject({
      lastScore: 4,
      attempts: 2,
      lastMarks: [true, true, true, true, false],
      lastDurationSeconds: 25,
    });
    expect(saved.lastTakenAt).toBeTruthy();

    const wrong = await as(ana)
      .post(url)
      .send({ marks: [true, false], seconds: 5 })
      .expect(400);
    expect(wrong.body.message).toEqual({ marks: ['Send one mark per card.'] });
    await as(ana)
      .post(url)
      .send({ marks: ['yes', true, true, true, true], seconds: 5 })
      .expect(400);
    await as(ana)
      .post(url)
      .send({ marks: [true, true, true, true, true], seconds: 90_000 })
      .expect(400);
    await as(ana)
      .post(url)
      .send({ marks: [true, true, true, true, true], seconds: 5, score: 5 })
      .expect(400);
    await as(ben)
      .post(url)
      .send({ marks: [true, true, true, true, true], seconds: 5 })
      .expect(404);
    await as(ana).post('/api/flashcard-decks/123/attempts').send({ marks: [], seconds: 5 }).expect(400);
  });

  it('re-checks the cards on save (400)', async () => {
    const again = { cards: ['Make the flashcards again, then save them.'] };
    const noSource = [...cards(4), { ...card(4), source: undefined }];
    expect(
      (await as(ana).post('/api/flashcard-decks').send({ title: 'x', cards: noSource }).expect(400)).body.message,
    ).toEqual(again);
    for (const count of [4, 7, 20]) {
      await as(ana)
        .post('/api/flashcard-decks')
        .send({ title: 'x', cards: cards(count) })
        .expect(400);
    }
    const bad = await as(ana).post('/api/flashcard-decks').send({ title: '', cards: [] }).expect(400);
    expect(Object.keys(bad.body.message).sort()).toEqual(['cards', 'title']);
    await as(ana)
      .post('/api/flashcard-decks')
      .send({ title: 'x', cards: cards(5), userId: 'someone' })
      .expect(400);
  });
});
