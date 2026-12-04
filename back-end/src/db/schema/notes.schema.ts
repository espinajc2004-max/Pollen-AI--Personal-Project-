import { type AnyPgColumn, index, integer, jsonb, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { NOTEBOOK_CATEGORIES, NOTEBOOKS, NOTES } from '../../common/constants.js';
import type { NoteContent } from '../../modules/notes/services/note-content.js';
import { users } from './users.schema.js';

export const notebookCategories = pgTable(
  'notebook_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: NOTEBOOK_CATEGORIES.nameMax }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [index('notebook_categories_user_idx').on(table.userId, table.createdAt)],
);

export const notebooks = pgTable(
  'notebooks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: NOTEBOOKS.titleMax }).notNull(),
    color: varchar('color', { length: 16 }).notNull().default('blue'),
    categoryId: uuid('category_id').references(() => notebookCategories.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [index('notebooks_user_idx').on(table.userId, table.createdAt)],
);

export const notes = pgTable(
  'notes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    notebookId: uuid('notebook_id')
      .notNull()
      .references(() => notebooks.id, { onDelete: 'cascade' }),
    parentId: uuid('parent_id').references((): AnyPgColumn => notes.id, { onDelete: 'cascade' }),
    position: integer('position').notNull().default(0),
    color: varchar('color', { length: 16 }),
    title: varchar('title', { length: NOTES.titleMax }).notNull().default(''),
    content: jsonb('content').$type<NoteContent>().notNull(),
    text: text('text').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
    archivedAt: timestamp('archived_at', { withTimezone: true, mode: 'date' }),
  },
  (table) => [
    index('notes_user_updated_idx').on(table.userId, table.updatedAt.desc()),
    index('notes_notebook_updated_idx').on(table.notebookId, table.updatedAt.desc()),
  ],
);

export type NotebookCategory = typeof notebookCategories.$inferSelect;
export type Notebook = typeof notebooks.$inferSelect;
export type Note = typeof notes.$inferSelect;
