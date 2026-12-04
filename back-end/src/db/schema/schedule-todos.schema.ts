import { jsonb, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { HistoryItem, Todo, TodoCategory } from '../../modules/schedule/services/clean-todos.js';
import { users } from './users.schema.js';

export const scheduleTodos = pgTable('schedule_todos', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  todos: jsonb('todos').$type<Todo[]>().notNull(),
  categories: jsonb('categories').$type<TodoCategory[]>().notNull().default([]),
  history: jsonb('history').$type<HistoryItem[]>().notNull().default([]),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
});
