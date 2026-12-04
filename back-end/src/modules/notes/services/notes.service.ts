import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, count, desc, eq, isNotNull, isNull, min, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { alias } from 'drizzle-orm/pg-core';
import { NOTES } from '../../../common/constants.js';
import { notebooks, notes } from '../../../db/schema/notes.schema.js';
import { users } from '../../../db/schema/users.schema.js';
import type { CreateNoteDto, ReorderNotesDto, UpdateNoteDto } from '../dto/save-note.dto.js';
import type { SaveSummaryDto } from '../dto/summary.dto.js';
import { EMPTY_NOTE, cleanContent } from './note-content.js';
import { overviewContent } from './summary-content.js';
import { notebookNotFound } from './notebooks.service.js';

const listColumns = {
  id: notes.id,
  parentId: notes.parentId,
  color: notes.color,
  title: notes.title,
  preview: sql<string>`left(${notes.text}, 160)`,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
};
const noteColumns = {
  id: notes.id,
  parentId: notes.parentId,
  color: notes.color,
  title: notes.title,
  content: notes.content,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
};

const notFound = () => new NotFoundException('Note not found', { errorCode: 'NOT_FOUND' });

@Injectable()
export class NotesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  list(userId: string, notebookId: string) {
    return this.db
      .select(listColumns)
      .from(notes)
      .where(and(eq(notes.userId, userId), eq(notes.notebookId, notebookId), isNull(notes.archivedAt)))
      .orderBy(asc(notes.position), desc(notes.updatedAt));
  }

  async reorder(userId: string, { ids }: ReorderNotesDto) {
    if (!ids.length) return;
    const list = sql.join(
      ids.map((id) => sql`${id}`),
      sql`, `,
    );
    await this.db.execute(sql`
      update ${notes} set position = o.n
      from unnest(array[${list}]::uuid[]) with ordinality as o(id, n)
      where ${notes.id} = o.id and ${notes.userId} = ${userId}`);
  }

  listArchived(userId: string, notebookId: string) {
    const parent = alias(notes, 'parent');
    return this.db
      .select({ id: notes.id, title: notes.title, createdAt: notes.createdAt, archivedAt: notes.archivedAt })
      .from(notes)
      .leftJoin(parent, eq(parent.id, notes.parentId))
      .where(
        and(
          eq(notes.userId, userId),
          eq(notes.notebookId, notebookId),
          isNotNull(notes.archivedAt),
          isNull(parent.archivedAt),
        ),
      )
      .orderBy(desc(notes.archivedAt));
  }

  setArchived(userId: string, id: string, archived: boolean) {
    return this.db.transaction(async (tx) => {
      const [note] = await tx
        .select({ archivedAt: notes.archivedAt, parentId: notes.parentId })
        .from(notes)
        .where(and(eq(notes.id, id), eq(notes.userId, userId)));
      if (!note) throw notFound();
      const same = archived ? sql`n.archived_at is null` : sql`n.archived_at = ${note.archivedAt}`;
      const archivedAt = archived ? new Date() : null;
      await tx.execute(sql`
        with recursive tree as (
          select ${id}::uuid as id
          union all
          select n.id from ${notes} n join tree on n.parent_id = tree.id where ${same}
        )
        update ${notes} set archived_at = ${archivedAt} where id in (select id from tree)`);
      if (!archived && note.parentId) {
        const [parent] = await tx
          .select({ archivedAt: notes.archivedAt })
          .from(notes)
          .where(eq(notes.id, note.parentId));
        if (parent?.archivedAt) await tx.update(notes).set({ parentId: null }).where(eq(notes.id, id));
      }
      return { id, archivedAt };
    });
  }

  async get(userId: string, id: string) {
    const [found] = await this.db
      .select({ ...noteColumns, notebook: { id: notebooks.id, title: notebooks.title, color: notebooks.color } })
      .from(notes)
      .innerJoin(notebooks, eq(notebooks.id, notes.notebookId))
      .where(and(eq(notes.id, id), eq(notes.userId, userId)));
    if (!found) throw notFound();
    return found;
  }

  create(userId: string, body: CreateNoteDto) {
    const { content, text } = cleanContent(body.content ?? EMPTY_NOTE);
    return this.db.transaction(async (tx) => {
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      const [notebook] = await tx
        .select({ id: notebooks.id, title: notebooks.title, color: notebooks.color })
        .from(notebooks)
        .where(and(eq(notebooks.id, body.notebookId), eq(notebooks.userId, userId)));
      if (!notebook) throw notebookNotFound();
      if (body.parentId) {
        const [parent] = await tx
          .select({ id: notes.id })
          .from(notes)
          .where(
            and(
              eq(notes.id, body.parentId),
              eq(notes.userId, userId),
              eq(notes.notebookId, notebook.id),
              isNull(notes.archivedAt),
            ),
          );
        if (!parent) throw notFound();
      }
      const [first] = await tx
        .select({ position: min(notes.position) })
        .from(notes)
        .where(
          and(
            eq(notes.notebookId, notebook.id),
            body.parentId ? eq(notes.parentId, body.parentId) : isNull(notes.parentId),
            isNull(notes.archivedAt),
          ),
        );
      const [used] = await tx.select({ notes: count() }).from(notes).where(eq(notes.userId, userId));
      if (used.notes >= NOTES.maxNotes) {
        throw new BadRequestException(
          `You have ${NOTES.maxNotes} notes. Delete one (archived notes count too) to make a new one.`,
          {
            errorCode: 'NOTES_FULL',
          },
        );
      }
      const [saved] = await tx
        .insert(notes)
        .values({
          userId,
          notebookId: notebook.id,
          parentId: body.parentId ?? null,
          position: (first?.position ?? 1) - 1,
          title: body.title ?? '',
          content,
          text,
        })
        .returning(noteColumns);
      return { ...saved, notebook };
    });
  }

  createSummary(userId: string, body: SaveSummaryDto) {
    const topics = body.topics.map((topic) => ({ title: topic.title, ...cleanContent(topic.content) }));
    const parent = cleanContent(
      overviewContent(
        body.overview,
        topics.map((t) => t.title),
      ),
    );
    return this.db.transaction(async (tx) => {
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      const [notebook] = await tx
        .select({ id: notebooks.id })
        .from(notebooks)
        .where(and(eq(notebooks.id, body.notebookId), eq(notebooks.userId, userId)));
      if (!notebook) throw notebookNotFound();
      const [used] = await tx.select({ notes: count() }).from(notes).where(eq(notes.userId, userId));
      if (used.notes + 1 + topics.length > NOTES.maxNotes) {
        throw new BadRequestException(
          `This makes ${1 + topics.length} notes, but you only have room for ${Math.max(0, NOTES.maxNotes - used.notes)} more. Pick fewer topics or delete some notes (archived notes count too).`,
          { errorCode: 'NOTES_FULL' },
        );
      }
      const [first] = await tx
        .select({ position: min(notes.position) })
        .from(notes)
        .where(and(eq(notes.notebookId, notebook.id), isNull(notes.parentId), isNull(notes.archivedAt)));
      const [saved] = await tx
        .insert(notes)
        .values({ userId, notebookId: notebook.id, position: (first?.position ?? 1) - 1, title: body.title, ...parent })
        .returning({ id: notes.id });
      await tx.insert(notes).values(
        topics.map((topic, position) => ({
          userId,
          notebookId: notebook.id,
          parentId: saved.id,
          position,
          ...topic,
        })),
      );
      return saved;
    });
  }

  async update(userId: string, id: string, body: UpdateNoteDto) {
    const changes = {
      ...(body.title !== undefined && { title: body.title }),
      ...(body.content !== undefined && cleanContent(body.content)),
      ...(body.color !== undefined && { color: body.color }),
      ...(!(body.color !== undefined && body.title === undefined && body.content === undefined) && {
        updatedAt: new Date(),
      }),
    };
    const [saved] = await this.db
      .update(notes)
      .set(changes)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)))
      .returning({ id: notes.id, title: notes.title, color: notes.color, updatedAt: notes.updatedAt });
    if (!saved) throw notFound();
    return saved;
  }

  async remove(userId: string, id: string) {
    const deleted = await this.db
      .delete(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)))
      .returning({ id: notes.id });
    if (!deleted.length) throw notFound();
  }
}
