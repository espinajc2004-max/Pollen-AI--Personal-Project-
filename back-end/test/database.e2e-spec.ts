import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { getDrizzleToken } from '@nestjs/drizzle';
import { sql } from 'drizzle-orm';
import { validate } from '../src/config/env.validation.js';
import { DatabaseModule } from '../src/db/database.module.js';
import { UsersRepository } from '../src/modules/users/users.repository.js';
import { users } from '../src/db/schema/users.schema.js';
import { createTestApp } from './create-test-app.js';

describe('Database (e2e)', () => {
  it('DatabaseModule provides the Drizzle database from DATABASE_URL (pg connects lazily)', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validate }), DatabaseModule],
    }).compile();
    const app: INestApplication = moduleRef.createNestApplication({ logger: false });
    await app.init();
    expect(typeof app.get(getDrizzleToken(), { strict: false }).select).toBe('function');
    await app.close();
  });

  describe('on the migrated schema (PGlite)', () => {
    let testApp: Awaited<ReturnType<typeof createTestApp>>;

    beforeAll(async () => {
      testApp = await createTestApp();
    });

    afterAll(() => testApp.close());

    it('our migrations create our tables', async () => {
      const { rows } = await testApp.db.execute<{ table_name: string }>(
        sql`select table_name from information_schema.tables where table_schema = 'public' order by table_name`,
      );
      expect(rows.map((r) => r.table_name)).toEqual([
        'activity',
        'documents',
        'flashcard_decks',
        'notebook_categories',
        'notebooks',
        'notes',
        'practice_categories',
        'practices',
        'schedule_todos',
        'schedules',
        'user_identities',
        'users',
      ]);
    });

    it('UsersRepository returns users without the password hash', async () => {
      const [row] = await testApp.db
        .insert(users)
        .values({ firstName: 'Juan', email: 'juan@example.com', passwordHash: '$scrypt$fake' })
        .returning();

      const user = await testApp.app.get(UsersRepository).findById(row.id);
      expect(user).toEqual({
        id: row.id,
        firstName: 'Juan',
        lastName: null,
        email: 'juan@example.com',
        emailVerified: false,
        imageUrl: null,
        role: 'user',
      });
      expect(user).not.toHaveProperty('passwordHash');
    });

    it('allows one account per email, ignoring letter case', async () => {
      await expect(testApp.db.insert(users).values({ firstName: 'Copy', email: 'JUAN@example.com' })).rejects.toThrow();
    });
  });
});
