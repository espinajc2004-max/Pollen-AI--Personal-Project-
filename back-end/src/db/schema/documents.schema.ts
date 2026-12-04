import { bytea, index, integer, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { DOCUMENTS } from '../../common/constants.js';
import { users } from './users.schema.js';

export const documents = pgTable(
  'documents',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: DOCUMENTS.nameMax }).notNull(),
    type: varchar('type', { length: 100 }).notNull(),
    size: integer('size').notNull(),
    data: bytea('data').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [index('documents_user_created_idx').on(table.userId, table.createdAt.desc())],
);

export type Document = typeof documents.$inferSelect;
