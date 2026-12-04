import request from 'supertest';
import { createTestApp } from './create-test-app.js';

describe('Create practice (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  let cookie: string;
  const http = () => request(testApp.app.getHttpServer());
  const notes = Buffer.from('Stacks are LIFO: push adds to the top, pop removes the top item. Queues are FIFO.');
  const pdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
  const question = (n: number) => ({
    type: 'true_false',
    question: `Statement ${n}?`,
    choices: [],
    answer: 'True',
    explanation: 'From the notes.',
    source: { file: 'notes.txt', page: 1, quote: 'Stacks are LIFO' },
  });
  const aiAnswer = (count: number) =>
    new Response(JSON.stringify({ questions: Array.from({ length: count }, (_, i) => question(i)) }));
  const aiError = (status: number, detail: string) => new Response(JSON.stringify({ detail }), { status });

  const post = () =>
    http()
      .post('/api/practice/generate')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:3000')
      .field('difficulty', 'medium')
      .field('questionCount', '10')
      .field('timePerQuestion', '0')
      .field('answerMode', 'once');

  beforeAll(async () => {
    testApp = await createTestApp();
    const res = await http()
      .post('/api/auth/sign-up')
      .set('Origin', 'http://localhost:3000')
      .send({ firstName: 'Ana', lastName: 'Reyes', email: 'ana@example.com', password: 'Secret#123' })
      .expect(201);
    cookie = res.headers['set-cookie'][0].split(';')[0];
  });

  afterEach(() => vi.restoreAllMocks());
  afterAll(() => testApp.close());

  it('needs sign-in (401)', async () => {
    await http().post('/api/practice/generate').set('Origin', 'http://localhost:3000').expect(401);
  });

  it('sends the files and settings to ai-service in one call, with its key, and cuts extra questions', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiAnswer(12));
    const res = await post()
      .field('types', 'true_false')
      .field('types', 'identification')
      .attach('files', notes, { filename: 'notes.txt', contentType: 'text/plain' })
      .expect(200);

    expect(res.body.questions).toHaveLength(10);
    expect(res.body.questions[0]).toEqual(question(0));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe('http://localhost:8000/v1/practice/generate');
    expect(init?.headers).toEqual({ 'X-API-Key': 'test-only-ai-service-key-of-32-chars' });
    const form = init?.body as FormData;
    const sent = form.get('files') as File;
    expect([sent.name, sent.type, await sent.text()]).toEqual(['notes.txt', 'text/plain', notes.toString()]);
    expect([form.get('difficulty'), form.get('questionCount'), form.getAll('types')]).toEqual([
      'medium',
      '10',
      ['true_false', 'identification'],
    ]);
    expect(form.getAll('pages')).toEqual([]);
  });

  it('sends a PDF with its picked pages', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiAnswer(10));
    await post()
      .field('types', 'true_false')
      .field('pages', '2')
      .field('pages', '7')
      .attach('files', pdf, { filename: 'lesson.pdf', contentType: 'application/pdf' })
      .expect(200);

    const form = fetchMock.mock.calls[0][1]?.body as FormData;
    const sent = form.get('files') as File;
    expect([sent.name, sent.type, sent.size]).toEqual(['lesson.pdf', 'application/pdf', pdf.length]);
    expect(form.getAll('pages')).toEqual(['2', '7']);
  });

  it('shows ai-service file problems under Documents or Pages (400)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(aiError(422, 'TOO_MANY_PAGES'));
    const pages = await post()
      .field('types', 'true_false')
      .attach('files', pdf, { filename: 'book.pdf', contentType: 'application/pdf' })
      .expect(400);
    expect(pages.body.message).toEqual({ files: ['Your documents have more than 5 pages. Pick up to 5 pages.'] });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(aiError(422, 'BAD_PAGES'));
    const bad = await post()
      .field('types', 'true_false')
      .field('pages', '9')
      .attach('files', pdf, { filename: 'book.pdf', contentType: 'application/pdf' })
      .expect(400);
    expect(bad.body.message).toEqual({ pages: ['Pick pages that are in the PDF.'] });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(aiError(415, 'UNSUPPORTED_FILE'));
    const broken = await post()
      .field('types', 'true_false')
      .attach('files', pdf, { filename: 'locked.pdf', contentType: 'application/pdf' })
      .expect(400);
    expect(broken.body.message).toEqual({
      files: ["locked.pdf can't be opened. It may be damaged or password-protected."],
    });
  });

  it('answers 502 AI_FAILED when ai-service is down', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'));
    const res = await post()
      .field('types', 'true_false')
      .attach('files', pdf, { filename: 'lesson.pdf', contentType: 'application/pdf' })
      .expect(502);
    expect(res.body).toMatchObject({ errorCode: 'AI_FAILED' });
  });

  it('answers 503 AI_NOT_CONFIGURED when ai-service has no OpenRouter key', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiError(503, 'AI_NOT_CONFIGURED'));
    const res = await post()
      .field('types', 'true_false')
      .attach('files', notes, { filename: 'notes.txt', contentType: 'text/plain' })
      .expect(503);
    expect(res.body.errorCode).toBe('AI_NOT_CONFIGURED');
  });

  it('checks the settings like the form does (400, grouped), without calling ai-service', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const res = await http()
      .post('/api/practice/generate')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:3000')
      .field('difficulty', 'impossible')
      .field('questionCount', '45')
      .field('types', 'essay')
      .field('timePerQuestion', '7')
      .field('answerMode', 'whenever')
      .field('category', 'x'.repeat(31))
      .attach('files', notes, { filename: 'notes.txt', contentType: 'text/plain' })
      .expect(400);
    expect(Object.keys(res.body.message).sort()).toEqual([
      'answerMode',
      'category',
      'difficulty',
      'questionCount',
      'timePerQuestion',
      'types',
    ]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('takes a category and up to 5 picked pages, and refuses a 6th page', async () => {
    let req = post().field('types', 'true_false').field('category', '  Math  ');
    for (const page of ['1', '2', '3', '4', '5', '6']) req = req.field('pages', page);
    const res = await req.attach('files', notes, { filename: 'notes.txt', contentType: 'text/plain' }).expect(400);
    expect(res.body.message).toEqual({ pages: ['Pick up to 5 pages.'] });
  });

  it('needs at least 1 document, of an allowed type', async () => {
    const none = await post().field('types', 'true_false').expect(400);
    expect(none.body.message).toEqual({ files: ['Upload at least 1 document.'] });

    const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
    const wrong = await post()
      .field('types', 'true_false')
      .attach('files', png, { filename: 'notes.txt', contentType: 'text/plain' })
      .expect(400);
    expect(wrong.body.message.files[0]).toMatch(/PDF, Word/);
  });

  it('refuses more than 5 files', async () => {
    let req = post().field('types', 'true_false');
    for (let i = 0; i < 6; i++) req = req.attach('files', notes, { filename: `n${i}.txt`, contentType: 'text/plain' });
    await req.expect(400);
  });

  it('answers 502 AI_FAILED when the AI fails, without leaking its error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('provider secret detail', { status: 500 }));
    const res = await post()
      .field('types', 'true_false')
      .attach('files', notes, { filename: 'notes.txt', contentType: 'text/plain' })
      .expect(502);
    expect(res.body).toMatchObject({ errorCode: 'AI_FAILED' });
    expect(JSON.stringify(res.body)).not.toContain('secret');
  });

  it('answers 502 when the AI writes too few usable questions', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiAnswer(3));
    await post()
      .field('types', 'true_false')
      .attach('files', notes, { filename: 'notes.txt', contentType: 'text/plain' })
      .expect(502);
  });

  it('answers 422 NO_TEXT when ai-service finds too little text', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiError(422, 'NO_TEXT'));
    const res = await post()
      .field('types', 'true_false')
      .attach('files', Buffer.from('hi'), { filename: 'tiny.txt', contentType: 'text/plain' })
      .expect(422);
    expect(res.body.errorCode).toBe('NO_TEXT');
  });
});
