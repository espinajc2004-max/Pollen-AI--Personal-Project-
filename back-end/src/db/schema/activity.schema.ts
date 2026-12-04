import { date, pgTable, primaryKey, uuid, varchar } from 'drizzle-orm/pg-core';
import type { ActivityKind } from '../../common/constants.js';
import { users } from './users.schema.js';

export const activity = pgTable(
  'activity',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    day: date('day', { mode: 'string' }).notNull(),
    kind: varchar('kind', { length: 16 }).$type<ActivityKind>().notNull(),
    refId: uuid('ref_id').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day, t.kind, t.refId] })],
);
