import { Body, Controller, Get, INestApplication, NotFoundException, Post, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Throttle } from '@nestjs/throttler';
import request from 'supertest';
import { toPage } from '../src/common/pagination/page.js';
import { PaginationQueryDto } from '../src/common/pagination/pagination-query.dto.js';
import { IsDecimalNumber, IsText } from '../src/common/validation/validators.js';
import { createTestApp } from './create-test-app.js';

class CreateThingDto {
  @IsText()
  name: string;

  @IsDecimalNumber({ min: 0 })
  price: number;
}

@Public()
@Controller('things')
class ThingsController {
  @Post()
  create(@Body() dto: CreateThingDto) {
    return dto;
  }

  @Get()
  list(@Query() query: PaginationQueryDto) {
    return toPage(['a', 'b', 'c'], 25, query);
  }

  @Get('missing')
  missing() {
    throw new NotFoundException('Thing not found', { errorCode: 'THING_NOT_FOUND' });
  }

  @Get('crash')
  crash() {
    throw new Error('db password is hunter2');
  }

  @Get('limited')
  @Throttle({ default: { limit: 1, ttl: 60_000 } })
  limited() {
    return 'ok';
  }
}

@Controller('private')
class PrivateController {
  @Get()
  read() {
    return 'secret';
  }
}

describe('API basics (e2e)', () => {
  let app: INestApplication;
  let close: () => Promise<void>;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, close } = await createTestApp({ controllers: [ThingsController, PrivateController] }));
  });

  afterAll(() => close());

  describe('sign-in guard', () => {
    it('refuses a route that is not @Public() without credentials (401)', async () => {
      const res = await http().get('/api/private').expect(401);
      expect(res.body.errorCode).toBe('missing_credentials');
      expect(res.headers['www-authenticate']).toContain('Bearer realm="edu-platform"');
    });

    it('refuses a forged bearer token', () => {
      return http().get('/api/private').set('Authorization', 'Bearer not.a.jwt').expect(401);
    });
  });

  describe('CSRF', () => {
    it('refuses a POST from another website (403)', () => {
      return http()
        .post('/api/things')
        .set('Origin', 'https://evil.example.com')
        .set('Sec-Fetch-Site', 'cross-site')
        .send({ name: 'Pencil', price: 1 })
        .expect(403);
    });

    it('accepts the same POST from the front end', () => {
      return http()
        .post('/api/things')
        .set('Origin', 'http://localhost:3000')
        .set('Sec-Fetch-Site', 'same-site')
        .send({ name: 'Pencil', price: 1 })
        .expect(201);
    });
  });

  describe('validation', () => {
    it('accepts a valid body and trims text', () => {
      return http()
        .post('/api/things')
        .send({ name: '  Pencil ', price: 12.5 })
        .expect(201)
        .expect({ name: 'Pencil', price: 12.5 });
    });

    it('returns 400 with errors grouped by field', async () => {
      const res = await http().post('/api/things').send({ name: '', price: 1.234 }).expect(400);
      expect(res.body.statusCode).toBe(400);
      expect(res.body.error).toBe('Bad Request');
      expect(Object.keys(res.body.message).sort()).toEqual(['name', 'price']);
      expect(res.body.message.price).toContain('price must be a number with at most 2 decimal places');
    });

    it('rejects fields the DTO does not declare', async () => {
      const res = await http().post('/api/things').send({ name: 'Pencil', price: 1, isAdmin: true }).expect(400);
      expect(res.body.message.isAdmin).toEqual(['property isAdmin should not exist']);
    });

    it('rejects broken JSON with a 400, not a 500', () => {
      return http()
        .post('/api/things')
        .set('Content-Type', 'application/json')
        .send('{"name": ')
        .expect(400)
        .expect((res) => expect(res.body.statusCode).toBe(400));
    });
  });

  describe('errors', () => {
    it('sends errorCode for the front end to branch on', () => {
      return http().get('/api/things/missing').expect(404).expect({
        statusCode: 404,
        message: 'Thing not found',
        error: 'Not Found',
        errorCode: 'THING_NOT_FOUND',
      });
    });

    it('hides unexpected errors behind a plain 500', () => {
      return http().get('/api/things/crash').expect(500).expect({ statusCode: 500, message: 'Internal server error' });
    });

    it('unknown routes get the same JSON shape', () => {
      return http()
        .get('/api/nope')
        .expect(404)
        .expect((res) => expect(res.body).toMatchObject({ statusCode: 404, error: 'Not Found' }));
    });
  });

  describe('pagination', () => {
    it('defaults to page 1, 10 per page', () => {
      return http()
        .get('/api/things')
        .expect(200)
        .expect({ items: ['a', 'b', 'c'], total: 25, page: 1, limit: 10, pageCount: 3 });
    });

    it('reads ?page and ?limit', () => {
      return http()
        .get('/api/things?page=2&limit=5')
        .expect(200)
        .expect((res) => expect(res.body).toMatchObject({ page: 2, limit: 5, pageCount: 5 }));
    });

    it('rejects a bad page', () => {
      return http().get('/api/things?page=0').expect(400);
    });
  });

  it('rate limits with 429', async () => {
    await http().get('/api/things/limited').expect(200);
    const res = await http().get('/api/things/limited').expect(429);
    expect(res.body.statusCode).toBe(429);
  });

  it('sends security headers and hides X-Powered-By', async () => {
    const res = await http().get('/api/things');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
