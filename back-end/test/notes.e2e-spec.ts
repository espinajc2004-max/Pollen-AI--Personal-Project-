import request from 'supertest';
import { NOTEBOOK_CATEGORIES, NOTEBOOKS, NOTES } from '../src/common/constants.js';
import { createTestApp } from './create-test-app.js';

describe('Notes (e2e)', () => {
  let testApp: Awaited<ReturnType<typeof createTestApp>>;
  let ana: string;
  let ben: string;
  let anaBook: string;
  let benBook: string;
  const http = () => request(testApp.app.getHttpServer());
  const ORIGIN = 'http://localhost:3000';
  const as = (cookie: string) => ({
    get: (url: string) => http().get(url).set('Cookie', cookie),
    post: (url: string) => http().post(url).set('Cookie', cookie).set('Origin', ORIGIN),
    patch: (url: string) => http().patch(url).set('Cookie', cookie).set('Origin', ORIGIN),
    put: (url: string) => http().put(url).set('Cookie', cookie).set('Origin', ORIGIN),
    delete: (url: string) => http().delete(url).set('Cookie', cookie).set('Origin', ORIGIN),
  });
  const text = (t: string, marks?: object[]) => ({ type: 'text', text: t, ...(marks && { marks }) });
  const doc = (...content: object[]) => ({ type: 'doc', content });
  const rich = doc(
    { type: 'heading', attrs: { level: 2 }, content: [text('Photosynthesis')] },
    {
      type: 'paragraph',
      content: [
        text('Plants make food. '),
        text('Read more', [{ type: 'link', attrs: { href: 'https://example.com' } }]),
      ],
    },
    { type: 'codeBlock', attrs: { language: 'python' }, content: [text('print("hi")')] },
    {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [{ type: 'tableHeader', content: [{ type: 'paragraph', content: [text('Term')] }] }],
        },
        {
          type: 'tableRow',
          content: [{ type: 'tableCell', content: [{ type: 'paragraph', content: [text('Chlorophyll')] }] }],
        },
      ],
    },
    {
      type: 'taskList',
      content: [
        { type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph', content: [text('Review')] }] },
      ],
    },
  );

  const signUp = (email: string) => testApp.signUp(email);

  beforeAll(async () => {
    testApp = await createTestApp();
    ana = await signUp('ana@example.com');
    ben = await signUp('ben@example.com');
    anaBook = (await as(ana).post('/api/notebooks').send({ title: 'Biology' }).expect(201)).body.id;
    benBook = (await as(ben).post('/api/notebooks').send({ title: 'Math' }).expect(201)).body.id;
  });
  const inBook = (id: string) => `?notebookId=${id}`;
  afterAll(() => testApp.close());

  it('needs sign-in (401)', async () => {
    await http().get('/api/notes').expect(401);
    await http().get('/api/notebooks').expect(401);
    await http().post('/api/notes').set('Origin', ORIGIN).send({}).expect(401);
  });

  it('makes, lists, renames, recolours and deletes notebooks (with their notes), only for their owner', async () => {
    const made = (await as(ana).post('/api/notebooks').send({ title: ' Chemistry ', color: 'green' }).expect(201)).body;
    expect(made).toEqual({
      id: expect.any(String),
      title: 'Chemistry',
      color: 'green',
      categoryId: null,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    const note = (await as(ana).post('/api/notes').send({ notebookId: made.id, title: 'Atoms' }).expect(201)).body;
    const archived = (await as(ana).post('/api/notes').send({ notebookId: made.id }).expect(201)).body;
    await as(ana).post(`/api/notes/${archived.id}/archive`).expect(200);

    const shelf = (await as(ana).get('/api/notebooks').expect(200)).body;
    expect(shelf[0]).toEqual({ ...made, noteCount: 1 });
    expect(shelf.map((b: { id: string }) => b.id)).toContain(anaBook);
    expect(
      (
        await as(ana)
          .get(`/api/notes${inBook(made.id)}`)
          .expect(200)
      ).body.map((n: { id: string }) => n.id),
    ).toEqual([note.id]);

    const renamed = (
      await as(ana).patch(`/api/notebooks/${made.id}`).send({ title: 'Chem', color: 'pink' }).expect(200)
    ).body;
    expect(renamed).toMatchObject({ id: made.id, title: 'Chem', color: 'pink' });
    expect((await as(ana).get(`/api/notebooks/${made.id}`).expect(200)).body).toMatchObject({
      title: 'Chem',
      color: 'pink',
    });

    await as(ana).post('/api/notebooks').send({}).expect(400);
    await as(ana).post('/api/notebooks').send({ title: '   ' }).expect(400);
    await as(ana).post('/api/notebooks').send({ title: 'x', color: 'violet' }).expect(400);
    await as(ana)
      .post('/api/notebooks')
      .send({ title: 'x'.repeat(NOTEBOOKS.titleMax + 1) })
      .expect(400);
    await as(ana).post('/api/notes').send({}).expect(400);
    await as(ana).get('/api/notes').expect(400);
    await as(ben).post('/api/notes').send({ notebookId: made.id }).expect(404);

    expect((await as(ben).get('/api/notebooks').expect(200)).body.map((b: { id: string }) => b.id)).toEqual([benBook]);
    await as(ben).get(`/api/notebooks/${made.id}`).expect(404);
    await as(ben).patch(`/api/notebooks/${made.id}`).send({ title: 'Mine' }).expect(404);
    await as(ben).delete(`/api/notebooks/${made.id}`).expect(404);
    expect(
      (
        await as(ben)
          .get(`/api/notes${inBook(made.id)}`)
          .expect(200)
      ).body,
    ).toEqual([]);

    await as(ana).delete(`/api/notebooks/${made.id}`).expect(204);
    await as(ana).get(`/api/notebooks/${made.id}`).expect(404);
    await as(ana).get(`/api/notes/${note.id}`).expect(404);
    await as(ana).get(`/api/notes/${archived.id}`).expect(404);
  });

  it('groups notebooks in categories; deleting a category keeps its notebooks', async () => {
    const sem = (await as(ana).post('/api/notebook-categories').send({ name: ' 1st sem ' }).expect(201)).body;
    expect(sem).toEqual({ id: expect.any(String), name: '1st sem', createdAt: expect.any(String) });
    const book = (
      await as(ana).post('/api/notebooks').send({ title: 'Physics', color: 'purple', categoryId: sem.id }).expect(201)
    ).body;
    expect(book).toMatchObject({ color: 'purple', categoryId: sem.id });
    expect((await as(ana).get('/api/notebook-categories').expect(200)).body).toEqual([sem]);

    expect(
      (await as(ana).patch(`/api/notebook-categories/${sem.id}`).send({ name: 'Sem 1' }).expect(200)).body.name,
    ).toBe('Sem 1');
    expect(
      (await as(ana).patch(`/api/notebooks/${book.id}`).send({ categoryId: null }).expect(200)).body.categoryId,
    ).toBeNull();
    await as(ana).patch(`/api/notebooks/${book.id}`).send({ categoryId: sem.id }).expect(200);

    await as(ana).post('/api/notebook-categories').send({ name: '' }).expect(400);
    await as(ana)
      .post('/api/notebook-categories')
      .send({ name: 'x'.repeat(NOTEBOOK_CATEGORIES.nameMax + 1) })
      .expect(400);
    const bens = (await as(ben).post('/api/notebook-categories').send({ name: 'Mine' }).expect(201)).body;
    const wrong = await as(ana).patch(`/api/notebooks/${book.id}`).send({ categoryId: bens.id }).expect(400);
    expect(wrong.body.message).toEqual({ categoryId: ['Pick one of your categories.'] });
    await as(ana).post('/api/notebooks').send({ title: 'x', categoryId: 'nope' }).expect(400);
    await as(ben).patch(`/api/notebook-categories/${sem.id}`).send({ name: 'Mine' }).expect(404);
    await as(ben).delete(`/api/notebook-categories/${sem.id}`).expect(404);
    expect((await as(ben).get('/api/notebook-categories').expect(200)).body.map((c: { id: string }) => c.id)).toEqual([
      bens.id,
    ]);

    await as(ana).delete(`/api/notebook-categories/${sem.id}`).expect(204);
    expect((await as(ana).get(`/api/notebooks/${book.id}`).expect(200)).body).toMatchObject({
      title: 'Physics',
      categoryId: null,
    });
  });

  it('makes, lists, autosaves and deletes a note, only for its owner', async () => {
    const empty = (await as(ana).post('/api/notes').send({ notebookId: anaBook }).expect(201)).body;
    expect(empty).toMatchObject({
      title: '',
      content: { type: 'doc', content: [{ type: 'paragraph' }] },
      notebook: { id: anaBook, title: 'Biology', color: 'blue' },
    });

    const saved = (await as(ana).patch(`/api/notes/${empty.id}`).send({ title: ' Bio ', content: rich }).expect(200))
      .body;
    expect(saved).toEqual({ id: empty.id, title: 'Bio', color: null, updatedAt: expect.any(String) });

    const note = (await as(ana).get(`/api/notes/${empty.id}`).expect(200)).body;
    expect(note.notebook).toEqual({ id: anaBook, title: 'Biology', color: 'blue' });
    expect(note.content.content.map((n: { type: string }) => n.type)).toEqual([
      'heading',
      'paragraph',
      'codeBlock',
      'table',
      'taskList',
    ]);

    const list = (
      await as(ana)
        .get(`/api/notes${inBook(anaBook)}`)
        .expect(200)
    ).body;
    expect(list).toEqual([
      {
        id: empty.id,
        parentId: null,
        color: null,
        title: 'Bio',
        preview: expect.stringContaining('Photosynthesis'),
        createdAt: expect.any(String),
        updatedAt: saved.updatedAt,
      },
    ]);
    expect(list[0].preview).toContain('Chlorophyll');
    expect(list[0]).not.toHaveProperty('content');

    await as(ana).patch(`/api/notes/${empty.id}`).send({ title: 'Biology' }).expect(200);
    expect((await as(ana).get(`/api/notes/${empty.id}`).expect(200)).body.content.content).toHaveLength(5);

    expect(
      (
        await as(ben)
          .get(`/api/notes${inBook(benBook)}`)
          .expect(200)
      ).body,
    ).toEqual([]);
    await as(ben).get(`/api/notes/${empty.id}`).expect(404);
    await as(ben).patch(`/api/notes/${empty.id}`).send({ title: 'Mine now' }).expect(404);
    await as(ben).delete(`/api/notes/${empty.id}`).expect(404);
    await as(ana).get('/api/notes/not-a-uuid').expect(400);

    await as(ana).delete(`/api/notes/${empty.id}`).expect(204);
    await as(ana).get(`/api/notes/${empty.id}`).expect(404);
  });

  it('archives, lists the archive, restores, and deletes from the archive, only for its owner', async () => {
    const id = (await as(ana).post('/api/notes').send({ notebookId: anaBook, title: 'Old notes' }).expect(201)).body.id;
    const archived = (await as(ana).post(`/api/notes/${id}/archive`).expect(200)).body;
    expect(archived).toEqual({ id, archivedAt: expect.any(String) });

    expect(
      (
        await as(ana)
          .get(`/api/notes${inBook(anaBook)}`)
          .expect(200)
      ).body.map((n: { id: string }) => n.id),
    ).not.toContain(id);
    const archive = (
      await as(ana)
        .get(`/api/notes/archived${inBook(anaBook)}`)
        .expect(200)
    ).body;
    expect(archive).toContainEqual({
      id,
      title: 'Old notes',
      createdAt: expect.any(String),
      archivedAt: archived.archivedAt,
    });
    await as(ana).patch(`/api/notes/${id}`).send({ title: 'Old notes!' }).expect(200);

    expect(
      (
        await as(ben)
          .get(`/api/notes/archived${inBook(benBook)}`)
          .expect(200)
      ).body,
    ).toEqual([]);
    await as(ben).post(`/api/notes/${id}/restore`).expect(404);
    await as(ben).post(`/api/notes/${id}/archive`).expect(404);
    await as(ana).post('/api/notes/not-a-uuid/archive').expect(400);

    expect((await as(ana).post(`/api/notes/${id}/restore`).expect(200)).body).toEqual({ id, archivedAt: null });
    expect(
      (
        await as(ana)
          .get(`/api/notes${inBook(anaBook)}`)
          .expect(200)
      ).body.map((n: { id: string }) => n.id),
    ).toContain(id);
    expect(
      (
        await as(ana)
          .get(`/api/notes/archived${inBook(anaBook)}`)
          .expect(200)
      ).body,
    ).not.toContainEqual(expect.objectContaining({ id }));

    await as(ana).post(`/api/notes/${id}/archive`).expect(200);
    await as(ana).delete(`/api/notes/${id}`).expect(204);
    expect(
      (
        await as(ana)
          .get(`/api/notes/archived${inBook(anaBook)}`)
          .expect(200)
      ).body,
    ).not.toContainEqual(expect.objectContaining({ id }));
  });

  it('nests notes: sub-notes in the same notebook, archived / restored / deleted with their parent', async () => {
    const make = async (parentId?: string, notebookId = anaBook, who = ana) =>
      (await as(who).post('/api/notes').send({ notebookId, parentId, title: 'n' }).expect(201)).body.id as string;
    const a = await make();
    const b = await make(a);
    const c = await make(b);
    const listed = async () =>
      Object.fromEntries(
        (await as(ana).get(`/api/notes?notebookId=${anaBook}`).expect(200)).body.map(
          (n: { id: string; parentId: string | null }) => [n.id, n.parentId],
        ),
      );
    const archived = async () =>
      (await as(ana).get(`/api/notes/archived?notebookId=${anaBook}`).expect(200)).body.map(
        (n: { id: string }) => n.id,
      );
    expect(await listed()).toMatchObject({ [a]: null, [b]: a, [c]: b });

    const otherBook = (await as(ana).post('/api/notebooks').send({ title: 'Other' }).expect(201)).body.id;
    await as(ana).post('/api/notes').send({ notebookId: otherBook, parentId: a }).expect(404);
    await as(ben).post('/api/notes').send({ notebookId: benBook, parentId: a }).expect(404);
    await as(ana).post('/api/notes').send({ notebookId: anaBook, parentId: 'nope' }).expect(400);

    await as(ana).post(`/api/notes/${a}/archive`).expect(200);
    expect(Object.keys(await listed())).not.toContain(b);
    expect(await archived()).toContain(a);
    expect(await archived()).not.toContain(b);
    await as(ana).post(`/api/notes/${a}/restore`).expect(200);
    expect(await listed()).toMatchObject({ [a]: null, [b]: a, [c]: b });

    await as(ana).post(`/api/notes/${c}/archive`).expect(200);
    await as(ana).post(`/api/notes/${a}/archive`).expect(200);
    expect(await archived()).not.toContain(c);
    await as(ana).post(`/api/notes/${a}/restore`).expect(200);
    expect(Object.keys(await listed())).toEqual(expect.arrayContaining([a, b]));
    expect(await archived()).toContain(c);
    await as(ana).post(`/api/notes/${b}/archive`).expect(200);
    await as(ana).post(`/api/notes/${c}/restore`).expect(200);
    expect((await listed())[c]).toBeNull();

    await as(ana).post(`/api/notes/${b}/restore`).expect(200);
    await as(ana).delete(`/api/notes/${a}`).expect(204);
    await as(ana).get(`/api/notes/${b}`).expect(404);
    await as(ana).get(`/api/notes/${c}`).expect(200);
    await as(ana).delete(`/api/notes/${c}`).expect(204);
    await as(ana).delete(`/api/notebooks/${otherBook}`).expect(204);
  });

  it('colours a note (one of the notebook colours, null takes it off) without counting it as an edit', async () => {
    const note = (await as(ana).post('/api/notes').send({ notebookId: anaBook, title: 'Colour me' }).expect(201)).body;
    expect(note.color).toBeNull();
    const saved = (await as(ana).patch(`/api/notes/${note.id}`).send({ color: 'purple' }).expect(200)).body;
    expect(saved).toMatchObject({ color: 'purple', updatedAt: note.updatedAt });
    const listed = (await as(ana).get(`/api/notes?notebookId=${anaBook}`).expect(200)).body.find(
      (n: { id: string }) => n.id === note.id,
    );
    expect(listed.color).toBe('purple');
    await as(ana).patch(`/api/notes/${note.id}`).send({ color: 'rainbow' }).expect(400);
    expect((await as(ana).patch(`/api/notes/${note.id}`).send({ color: null }).expect(200)).body.color).toBeNull();
    await as(ben).patch(`/api/notes/${note.id}`).send({ color: 'red' }).expect(404);
    await as(ana).delete(`/api/notes/${note.id}`).expect(204);
  });

  it('keeps the order set by drag and drop; a new note goes on top', async () => {
    const book = (await as(ana).post('/api/notebooks').send({ title: 'Order' }).expect(201)).body.id;
    const make = async (title: string) =>
      (await as(ana).post('/api/notes').send({ notebookId: book, title }).expect(201)).body.id as string;
    const x = await make('x');
    const y = await make('y');
    const z = await make('z');
    const titles = async () =>
      (await as(ana).get(`/api/notes?notebookId=${book}`).expect(200)).body.map((n: { title: string }) => n.title);
    expect(await titles()).toEqual(['z', 'y', 'x']);
    await as(ana)
      .put('/api/notes/order')
      .send({ ids: [x, z, y] })
      .expect(204);
    expect(await titles()).toEqual(['x', 'z', 'y']);
    await as(ben)
      .put('/api/notes/order')
      .send({ ids: [y, x, z] })
      .expect(204);
    expect(await titles()).toEqual(['x', 'z', 'y']);
    await as(ana)
      .put('/api/notes/order')
      .send({ ids: ['nope'] })
      .expect(400);
    await as(ana)
      .put('/api/notes/order')
      .send({ ids: [x, x] })
      .expect(400);
    await make('w');
    expect(await titles()).toEqual(['w', 'x', 'z', 'y']);
    await as(ana).delete(`/api/notebooks/${book}`).expect(204);
  });

  it("keeps the editor's own fonts / sizes / colours / highlight / align, drops any other value", async () => {
    const id = (await as(ana).post('/api/notes').send({ notebookId: anaBook }).expect(201)).body.id;
    const style = (attrs: object) => ({ type: 'textStyle', attrs });
    const content = doc(
      {
        type: 'paragraph',
        attrs: { textAlign: 'center' },
        content: [
          text('ours', [
            style({ color: '#1A6DBF', fontFamily: 'var(--note-font-lora), serif', fontSize: '1.5rem' }),
            { type: 'highlight', attrs: { color: '#fff83f' } },
          ]),
          text(' pasted', [style({ color: 'rgb(23, 128, 58)', fontFamily: 'Comic Sans MS', fontSize: '99px' })]),
          text(' evil', [
            style({ color: 'red; background: url(https://evil.example)' }),
            { type: 'highlight', attrs: { color: '#123456' } },
          ]),
        ],
      },
      { type: 'heading', attrs: { level: 1, textAlign: 'sideways' }, content: [text('Title')] },
    );
    await as(ana).patch(`/api/notes/${id}`).send({ content }).expect(200);
    const [para, heading] = (await as(ana).get(`/api/notes/${id}`).expect(200)).body.content.content;
    expect(para.attrs.textAlign).toBe('center');
    expect(para.content[0].marks).toEqual([
      {
        type: 'textStyle',
        attrs: { color: '#1a6dbf', fontFamily: 'var(--note-font-lora), serif', fontSize: '1.5rem' },
      },
      { type: 'highlight', attrs: { color: '#fff83f' } },
    ]);
    expect(para.content[1].marks[0].attrs).toEqual({ color: '#17803a', fontFamily: null, fontSize: null });
    expect(para.content[2].marks).toEqual([
      { type: 'textStyle', attrs: { color: null, fontFamily: null, fontSize: null } },
      { type: 'highlight', attrs: { color: null } },
    ]);
    expect(heading.attrs.textAlign).toBeNull();
  });

  it('keeps any pasted colour inside a code box (as hex), only real colours', async () => {
    const id = (await as(ana).post('/api/notes').send({ notebookId: anaBook }).expect(201)).body.id;
    const color = (c: string) => [{ type: 'textStyle', attrs: { color: c } }];
    const content = doc({
      type: 'codeBlock',
      attrs: { background: 'rgb(31, 31, 31)', color: '#CCCCCC' },
      content: [
        text('const', color('#569cd6')),
        text(' x', color('rgb(156, 220, 254)')),
        text(' = 1', color('red; position: fixed')),
      ],
    });
    await as(ana).patch(`/api/notes/${id}`).send({ content }).expect(200);
    const [box] = (await as(ana).get(`/api/notes/${id}`).expect(200)).body.content.content;
    expect(box.attrs).toMatchObject({ background: '#1f1f1f', color: '#cccccc' });
    expect(box.content.map((t: { marks: { attrs: { color: string | null } }[] }) => t.marks[0].attrs.color)).toEqual([
      '#569cd6',
      '#9cdcfe',
      null,
    ]);
    await as(ana)
      .patch(`/api/notes/${id}`)
      .send({
        content: doc({ type: 'codeBlock', attrs: { background: 'url(https://evil.example)' }, content: [text('x')] }),
      })
      .expect(200);
    expect((await as(ana).get(`/api/notes/${id}`).expect(200)).body.content.content[0].attrs.background).toBeNull();
  });

  it('refuses content the editor could not have made (400 under content)', async () => {
    const id = (await as(ana).post('/api/notes').send({ notebookId: anaBook }).expect(201)).body.id;
    const bad = async (content: unknown, message: string) => {
      const res = await as(ana).patch(`/api/notes/${id}`).send({ content }).expect(400);
      expect(res.body.message).toEqual({ content: [message] });
    };
    const broken = "This note couldn't be saved. Refresh the page and try again.";
    await bad(doc({ type: 'script', content: [text('alert(1)')] }), broken);
    await bad(doc(text('text right inside the doc')), broken);
    await bad({ type: 'paragraph' }, broken);
    await bad(
      doc({ type: 'paragraph', content: [text('x', [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }])] }),
      'Links must start with http://, https:// or mailto:.',
    );
    await bad(doc({ type: 'codeBlock', attrs: { language: '<img>' }, content: [text('x')] }), broken);
    const long = doc({ type: 'paragraph', content: [text('a'.repeat(NOTES.contentMaxKB * 1024))] });
    await bad(long, `This note is too long (over ${NOTES.contentMaxKB} KB). Split it into two notes.`);
    await as(ana).patch(`/api/notes/${id}`).send({ content: 'hello' }).expect(400);
    await as(ana)
      .patch(`/api/notes/${id}`)
      .send({ title: 'x'.repeat(NOTES.titleMax + 1) })
      .expect(400);
  });
});
