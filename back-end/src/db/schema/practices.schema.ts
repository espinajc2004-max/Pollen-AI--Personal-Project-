import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { ANSWER_MODES, DIFFICULTIES, PRACTICE_LIMITS } from '../../common/constants.js';
import type { Question } from '../../modules/practices/services/clean-questions.js';
import { users } from './users.schema.js';

export const practiceDifficulty = pgEnum('practice_difficulty', DIFFICULTIES);
export const practiceAnswerMode = pgEnum('practice_answer_mode', ANSWER_MODES);

const at = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

export const practiceCategories = pgTable(
  'practice_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: PRACTICE_LIMITS.categoryName }).notNull(),
    createdAt: at('created_at').notNull().defaultNow(),
  },
  (table) => [uniqueIndex('practice_categories_user_name_unique').on(table.userId, sql`lower(${table.name})`)],
);

export const practices = pgTable(
  'practices',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id').references(() => practiceCategories.id, { onDelete: 'set null' }),
    title: varchar('title', { length: PRACTICE_LIMITS.title }).notNull(),
    questions: jsonb('questions').$type<Question[]>().notNull(),
    difficulty: practiceDifficulty('difficulty').notNull(),
    answerMode: practiceAnswerMode('answer_mode').notNull(),
    timePerQuestion: smallint('time_per_question').notNull(),
    lastScore: smallint('last_score'),
    attempts: smallint('attempts').notNull().default(0),
    lastTakenAt: at('last_taken_at'),
    lastAnswers: jsonb('last_answers').$type<string[]>(),
    lastDurationSeconds: integer('last_duration_seconds'),
    createdAt: at('created_at').notNull().defaultNow(),
  },
  (table) => [index('practices_user_created_idx').on(table.userId, table.createdAt.desc())],
);

export type PracticeRow = typeof practices.$inferSelect;
export type PracticeCategory = typeof practiceCategories.$inferSelect;
