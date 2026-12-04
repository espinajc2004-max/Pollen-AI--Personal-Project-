import { fileURLToPath } from 'node:url';
import type { INestApplication, Type } from '@nestjs/common';
import { PGlite } from '@electric-sql/pglite';
import { PasswordHasher } from '@nestjs/authentication';
import { getDrizzleToken } from '@nestjs/drizzle';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/setup.js';

export async function createTestApp({ controllers = [] }: { controllers?: Type[] } = {}) {
  const pglite = new PGlite();
  const db = drizzle({ client: pglite });
  await migrate(db, { migrationsFolder: fileURLToPath(new URL('../drizzle', import.meta.url)) });

  const moduleRef = await Test.createTestingModule({ imports: [AppModule], controllers })
    .overrideProvider(getDrizzleToken())
    .useValue(db)
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .compile();

  const app: INestApplication = configureApp(
    moduleRef.createNestApplication<NestExpressApplication>({ logger: false }),
  );
  await app.init();

  return {
    app,
    db,
    async signUp(email: string) {
      const res = await request(app.getHttpServer())
        .post('/api/auth/sign-up')
        .set('Origin', 'http://localhost:3000')
        .send({ firstName: 'Test', lastName: 'User', email, password: 'Secret#123' })
        .expect(201);
      return res.headers['set-cookie'][0].split(';')[0];
    },
    async close() {
      await app.close();
      if (!pglite.closed) await pglite.close();
    },
  };
}
