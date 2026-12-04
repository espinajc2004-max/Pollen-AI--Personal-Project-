import { jsonb, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { ScheduleClass } from '../../modules/schedule/services/clean-classes.js';
import { users } from './users.schema.js';

export const schedules = pgTable('schedules', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  classes: jsonb('classes').$type<ScheduleClass[]>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
});

export type Schedule = typeof schedules.$inferSelect;
