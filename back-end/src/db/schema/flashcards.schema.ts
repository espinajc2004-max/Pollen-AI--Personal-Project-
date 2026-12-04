import { index, integer, jsonb, pgTable, smallint, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { FLASHCARD_LIMITS } from '../../common/constants.js';
import type { Card } from '../../modules/flashcards/services/clean-cards.js';
import { users } from './users.schema.js';

export const flashcardDecks = pgTable(
  'flashcard_decks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: FLASHCARD_LIMITS.title }).notNull(),
    cards: jsonb('cards').$type<Card[]>().notNull(),
    lastScore: smallint('last_score'),
    attempts: smallint('attempts').notNull().default(0),
    lastTakenAt: timestamp('last_taken_at', { withTimezone: true, mode: 'date' }),
    lastMarks: jsonb('last_marks').$type<boolean[]>(),
    lastDurationSeconds: integer('last_duration_seconds'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [index('flashcard_decks_user_created_idx').on(table.userId, table.createdAt.desc())],
);

export type FlashcardDeck = typeof flashcardDecks.$inferSelect;
