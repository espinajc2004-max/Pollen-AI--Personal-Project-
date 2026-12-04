import { eq } from 'drizzle-orm';
import request from 'supertest';
import { NOTE_SUMMARY, NOTES } from '../src/common/constants.js';
import { notebooks, notes } from '../src/db/schema/notes.schema.js';
import { createTestApp } from './create-test-app.js';

describe('Note summary (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  let ana: string;
  let ben: string;
  let anaBook: string;
  const http = () => request(testApp.app.getHttpServer());
  const ORIGIN = 'http://localhost:3000';
  const as = (cookie: string) => ({
    get: (url: string) => http().get(url).set('Cookie', cookie),
    post: (url: string) => http().post(url).set('Cookie', cookie).set('Origin', ORIGIN),
  });
  const pdf = Buffer.from('%PDF-1.4\n%%EOF');
  const block = (type: string, fields: object) => ({ type, text: '', items: [], rows: [], ...fields });
  const aiSummary = {
    title: ' Photosynthesis ',
    overview: 'How leaves make food.',
    topics: [
      {
        title: 'Light reactions',
        blocks: [
          block('heading', { text: 'Where' }),
          block('paragraph', { text: 'In the **thylakoid**, light splits water.' }),
          block('bullets', { items: ['Makes ATP', '', 'Makes NADPH'] }),
          block('numbered', { items: ['Light hits', 'Water splits'] }),
          block('table', { rows: [['Input', 'Output'], ['Light', 'ATP', 'extra'], ['Water']] }),
          block('table', { rows: [['Header only']] }),
          block('video', { text: 'unknown type' }),
          block('paragraph', { text: '   ' }),
        ],
      },
      { title: 'Empty', blocks: [block('paragraph', { text: '' })] },
      { title: '', blocks: [block('paragraph', { text: 'Sugar is made.' })] },
    ],
  };
  const aiAnswer = (summary: unknown) => new Response(JSON.stringify({ summary }));
  const summarize = (cookie: string) =>
    as(cookie)
      .post('/api/notes/summarize')
      .attach('files', pdf, { filename: 'leaf.pdf', contentType: 'application/pdf' });
  const text = (t: string, bold = false) => ({ type: 'text', text: t, ...(bold && { marks: [{ type: 'bold' }] }) });
  const para = (...content: object[]) => ({ type: 'paragraph', attrs: { textAlign: null }, content });
  const item = (t: string) => ({ type: 'listItem', content: [para(text(t))] });
  const cell = (type: string, t: string) => ({ type, content: [t ? para(text(t)) : { type: 'paragraph' }] });

  const signUp = (email: string) => testApp.signUp(email);

  beforeAll(async () => {
    testApp = await createTestApp();
    ana = await signUp('ana@example.com');
    ben = await signUp('ben@example.com');
    anaBook = (await as(ana).post('/api/notebooks').send({ title: 'Biology' }).expect(201)).body.id;
  });
  afterEach(() => vi.restoreAllMocks());
  afterAll(() => testApp.close());

  it('needs sign-in (401)', async () => {
    await http().post('/api/notes/summarize').set('Origin', ORIGIN).expect(401);
    await http().post('/api/notes/summary').set('Origin', ORIGIN).send({}).expect(401);
  });

  it('turns the summary into editor content, skipping what is unusable', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiAnswer(aiSummary));
    const res = await summarize(ana).field('pages', '3').field('pages', '1').expect(200);

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe('http://localhost:8000/v1/notes/summarize');
    const form = init?.body as FormData;
    expect([(form.get('files') as File).name, form.getAll('pages')]).toEqual(['leaf.pdf', ['3', '1']]);

    expect(res.body.title).toBe('Photosynthesis');
    expect(res.body.overview).toBe('How leaves make food.');
    expect(res.body.topics.map((t: { title: string }) => t.title)).toEqual(['Light reactions', 'Untitled topic']);
    expect(res.body.topics[0].content.content).toMatchObject([
      { type: 'heading', attrs: { textAlign: null, level: 3 }, content: [text('Where')] },
      para(text('In the '), text('thylakoid', true), text(', light splits water.')),
      { type: 'bulletList', content: [item('Makes ATP'), item('Makes NADPH')] },
      { type: 'orderedList', attrs: { start: 1, type: null }, content: [item('Light hits'), item('Water splits')] },
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [cell('tableHeader', 'Input'), cell('tableHeader', 'Output'), cell('tableHeader', '')],
          },
          {
            type: 'tableRow',
            content: [cell('tableCell', 'Light'), cell('tableCell', 'ATP'), cell('tableCell', 'extra')],
          },
          { type: 'tableRow', content: [cell('tableCell', 'Water'), cell('tableCell', ''), cell('tableCell', '')] },
        ],
      },
    ]);
  });

  it('answers 502 when no topic is usable, and checks the file and pages first (400)', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(aiAnswer({ title: 'x', overview: '', topics: [] }));
    expect((await summarize(ana).expect(502)).body.message).toBe("Couldn't write your notes. Try again.");

    fetchMock.mockClear();
    const tooMany = summarize(ana);
    for (let page = 1; page <= NOTE_SUMMARY.maxPages + 1; page++) tooMany.field('pages', String(page));
    expect((await tooMany.expect(400)).body.message).toEqual({ pages: [`Pick up to ${NOTE_SUMMARY.maxPages} pages.`] });
    await as(ana)
      .post('/api/notes/summarize')
      .attach('files', Buffer.from('\x89PNG\r\n\x1a\n'), { filename: 'a.png', contentType: 'image/png' })
      .expect(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows the page limits under the file (the website sends the whole file)', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ detail: 'TOO_MANY_SCANS' }), { status: 422 }));
    expect((await summarize(ana).expect(400)).body.message).toEqual({
      files: [`leaf.pdf is scanned (photos of pages). Upload up to ${NOTE_SUMMARY.maxScans} scanned pages at a time.`],
    });
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ detail: 'TOO_MANY_PAGES' }), { status: 422 }));
    expect((await summarize(ana).expect(400)).body.message).toEqual({
      files: [
        `Your PDF has more than ${NOTE_SUMMARY.maxPages} pages. Upload one with up to ${NOTE_SUMMARY.maxPages} pages (e.g. one chapter).`,
      ],
    });
  });

  it('saves a parent note with one sub-note per topic, on top of the notebook', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(aiAnswer(aiSummary));
    const summary = (await summarize(ana).expect(200)).body;
    const older = (await as(ana).post('/api/notes').send({ notebookId: anaBook, title: 'Older' }).expect(201)).body;

    const saved = (
      await as(ana)
        .post('/api/notes/summary')
        .send({ notebookId: anaBook, title: summary.title, overview: summary.overview, topics: summary.topics })
        .expect(201)
    ).body;
    expect(saved).toEqual({ id: expect.any(String) });

    const list = (await as(ana).get(`/api/notes?notebookId=${anaBook}`).expect(200)).body;
    const top = list.filter((n: { parentId: string | null }) => !n.parentId).map((n: { title: string }) => n.title);
    expect(top).toEqual(['Photosynthesis', older.title]);
    const subs = list
      .filter((n: { parentId: string | null }) => n.parentId === saved.id)
      .map((n: { title: string }) => n.title);
    expect(subs).toEqual(['Light reactions', 'Untitled topic']);

    const parent = (await as(ana).get(`/api/notes/${saved.id}`).expect(200)).body;
    expect(parent.content.content).toMatchObject([
      para(text('How leaves make food.')),
      { type: 'heading', attrs: { textAlign: null, level: 3 }, content: [text('Topics')] },
      { type: 'bulletList', content: [item('Light reactions'), item('Untitled topic')] },
    ]);
  });

  it('re-checks what the browser sends back and keeps to the owner and the limit', async () => {
    const topic = { title: 'T', content: { type: 'doc', content: [{ type: 'paragraph' }] } };
    const save = (cookie: string, body: object) =>
      as(cookie)
        .post('/api/notes/summary')
        .send({ notebookId: anaBook, title: 'S', ...body });

    expect((await save(ana, { topics: [] }).expect(400)).body.message).toEqual({ topics: ['Pick at least 1 topic.'] });
    await save(ana, { topics: Array(NOTE_SUMMARY.maxTopics + 1).fill(topic) }).expect(400);
    await save(ana, { topics: [{ title: 'T', content: { type: 'doc', content: [{ type: 'script' }] } }] }).expect(400);
    await save(ana, { topics: [{ title: 'T', content: 'not json' }] }).expect(400);
    await save(ben, { topics: [topic] }).expect(404);

    const before = (await as(ana).get(`/api/notes?notebookId=${anaBook}`).expect(200)).body.length;
    const room = NOTES.maxNotes - before;
    const [{ userId }] = await testApp.db
      .select({ userId: notebooks.userId })
      .from(notebooks)
      .where(eq(notebooks.id, anaBook));
    const empty = { type: 'doc', content: [{ type: 'paragraph' }] };
    await testApp.db
      .insert(notes)
      .values(Array.from({ length: room - 2 }, () => ({ userId, notebookId: anaBook, content: empty })));
    const full = await save(ana, { topics: [topic, topic] }).expect(400);
    expect(full.body.message).toBe(
      'This makes 3 notes, but you only have room for 2 more. Pick fewer topics or delete some notes (archived notes count too).',
    );
    expect((await as(ana).get(`/api/notes?notebookId=${anaBook}`).expect(200)).body.length).toBe(NOTES.maxNotes - 2);
    await save(ana, { topics: [topic] }).expect(201);
  });
});
