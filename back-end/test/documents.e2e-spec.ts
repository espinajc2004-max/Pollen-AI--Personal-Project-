import request from 'supertest';
import { DOCUMENTS } from '../src/common/constants.js';
import { createTestApp } from './create-test-app.js';

describe('Documents (e2e)', () => {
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
  const notes = Buffer.from('Photosynthesis: plants make food from light.');
  const upload = (cookie: string, file = notes, filename = 'notes.txt', contentType = 'text/plain') =>
    as(cookie).post('/api/documents').attach('files', file, { filename, contentType });

  const signUp = (email: string) => testApp.signUp(email);

  beforeAll(async () => {
    testApp = await createTestApp();
    ana = await signUp('ana@example.com');
    ben = await signUp('ben@example.com');
  });
  afterAll(() => testApp.close());

  it('needs sign-in (401)', async () => {
    await http().get('/api/documents').expect(401);
    await http().post('/api/documents').set('Origin', ORIGIN).expect(401);
  });

  it('saves, lists, sends back and deletes a document, only for its owner', async () => {
    const saved = (await upload(ana, notes, 'Kabanata ñ.txt').expect(201)).body;
    expect(saved).toEqual({
      id: expect.any(String),
      name: 'Kabanata ñ.txt',
      type: 'text/plain',
      size: notes.length,
      createdAt: expect.any(String),
    });
    expect((await as(ana).get('/api/documents').expect(200)).body).toEqual([saved]);
    expect((await as(ben).get('/api/documents').expect(200)).body).toEqual([]);

    const file = await as(ana).get(`/api/documents/${saved.id}/file`).expect(200);
    expect(file.headers['content-type']).toMatch(/^text\/plain/);
    expect(file.headers['content-disposition']).toBe("attachment; filename*=UTF-8''Kabanata%20%C3%B1.txt");
    expect(file.text).toBe(notes.toString());

    await as(ben).get(`/api/documents/${saved.id}/file`).expect(404);
    await as(ben).delete(`/api/documents/${saved.id}`).expect(404);
    await as(ana).get('/api/documents/not-a-uuid/file').expect(400);

    await as(ana).delete(`/api/documents/${saved.id}`).expect(204);
    await as(ana).get(`/api/documents/${saved.id}/file`).expect(404);
    expect((await as(ana).get('/api/documents').expect(200)).body).toEqual([]);
  });

  it('checks the upload (400)', async () => {
    const none = await as(ana).post('/api/documents').expect(400);
    expect(none.body.message).toEqual({ files: ['Upload at least 1 document.'] });
    const zip = await upload(ana, Buffer.from('504b030414000000', 'hex'), 'notes.zip', 'application/zip').expect(400);
    expect(zip.body.message).toEqual({
      files: ['Upload PDF, Word (.docx), PowerPoint (.pptx) or text (.txt) files only.'],
    });
  });

  it(`stops at ${DOCUMENTS.maxFiles} saved documents`, async () => {
    for (let i = 0; i < DOCUMENTS.maxFiles; i++) await upload(ben, notes, `n${i}.txt`).expect(201);
    const full = await upload(ben).expect(400);
    expect(full.body.message).toEqual({
      files: [`You have ${DOCUMENTS.maxFiles} saved documents. Remove one to add another.`],
    });
    expect((await as(ben).get('/api/documents').expect(200)).body).toHaveLength(DOCUMENTS.maxFiles);
  });
});
