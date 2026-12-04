import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import request from 'supertest';
import { createTestApp } from './create-test-app.js';

describe('Health (e2e)', () => {
  let app: INestApplication;
  let close: () => Promise<void>;
  let frontendUrl: string;

  beforeAll(async () => {
    ({ app, close } = await createTestApp());
    frontendUrl = app.get(ConfigService).getOrThrow('FRONTEND_URL');
  });

  afterAll(() => close());

  it('GET /api/health → 200 ok, without signing in', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect('Content-Type', /json/)
      .expect((res) => {
        expect(res.body.status).toBe('ok');
        expect(res.body.details.memory_heap.status).toBe('up');
      });
  });

  it('routes without /api are not found', () => {
    return request(app.getHttpServer()).get('/health').expect(404);
  });

  it('lets the front end call it, with cookies (CORS)', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .set('Origin', frontendUrl)
      .expect('Access-Control-Allow-Origin', frontendUrl)
      .expect('Access-Control-Allow-Credentials', 'true');
  });

  it('does not allow other sites', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').set('Origin', 'https://evil.example.com');
    expect(res.headers['access-control-allow-origin']).not.toBe('https://evil.example.com');
  });
});
