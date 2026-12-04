import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { User } from './user.js';
import { type NewUser, users } from '../../db/schema/users.schema.js';

@Injectable()
export class UsersRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async findById(id: string): Promise<User | null> {
    const [row] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return row ? toUser(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.email})`, normalizeEmail(email)))
      .limit(1);
    return row ? toUser(row) : null;
  }

  async findCredentials(email: string): Promise<{ user: User; passwordHash: string | null } | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.email})`, normalizeEmail(email)))
      .limit(1);
    return row ? { user: toUser(row), passwordHash: row.passwordHash } : null;
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.db.update(users).set({ passwordHash }).where(eq(users.id, id));
  }

  async markEmailVerified(id: string, email: string): Promise<boolean> {
    const rows = await this.db
      .update(users)
      .set({ emailVerified: true })
      .where(and(eq(users.id, id), eq(users.email, normalizeEmail(email))))
      .returning({ id: users.id });
    return rows.length > 0;
  }

  async updateName(id: string, values: Pick<NewUser, 'firstName' | 'lastName'>): Promise<User | null> {
    const [row] = await this.db.update(users).set(values).where(eq(users.id, id)).returning();
    return row ? toUser(row) : null;
  }

  async create(values: Pick<NewUser, 'firstName' | 'lastName' | 'email' | 'passwordHash'>): Promise<User | null> {
    const [row] = await this.db
      .insert(users)
      .values({ ...values, email: normalizeEmail(values.email) })
      .onConflictDoNothing()
      .returning();
    return row ? toUser(row) : null;
  }
}

const normalizeEmail = (email: string) => email.trim().normalize('NFC').toLowerCase();

export function toUser(row: typeof users.$inferSelect): User {
  const { id, firstName, lastName, email, emailVerified, imageUrl, role } = row;
  return { id, firstName, lastName, email, emailVerified, imageUrl, role };
}
