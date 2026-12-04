import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, desc, eq, isNull } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { NOTEBOOKS } from '../../../common/constants.js';
import { notebookCategories, notebooks, notes } from '../../../db/schema/notes.schema.js';
import { users } from '../../../db/schema/users.schema.js';
import type { CreateNotebookDto, UpdateNotebookDto } from '../dto/save-notebook.dto.js';

const notebookColumns = {
  id: notebooks.id,
  title: notebooks.title,
  color: notebooks.color,
  categoryId: notebooks.categoryId,
  createdAt: notebooks.createdAt,
  updatedAt: notebooks.updatedAt,
};

export const notebookNotFound = () => new NotFoundException('Notebook not found', { errorCode: 'NOT_FOUND' });

type Tx = Parameters<Parameters<NodePgDatabase['transaction']>[0]>[0];

async function checkCategory(db: NodePgDatabase | Tx, userId: string, categoryId: string | null | undefined) {
  if (!categoryId) return;
  const [found] = await db
    .select({ id: notebookCategories.id })
    .from(notebookCategories)
    .where(and(eq(notebookCategories.id, categoryId), eq(notebookCategories.userId, userId)));
  if (!found) {
    throw new BadRequestException({
      statusCode: 400,
      error: 'Bad Request',
      message: { categoryId: ['Pick one of your categories.'] },
    });
  }
}

@Injectable()
export class NotebooksService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  list(userId: string) {
    return this.db
      .select({ ...notebookColumns, noteCount: count(notes.id) })
      .from(notebooks)
      .leftJoin(notes, and(eq(notes.notebookId, notebooks.id), isNull(notes.archivedAt)))
      .where(eq(notebooks.userId, userId))
      .groupBy(notebooks.id)
      .orderBy(desc(notebooks.createdAt));
  }

  async get(userId: string, id: string) {
    const [found] = await this.db
      .select(notebookColumns)
      .from(notebooks)
      .where(and(eq(notebooks.id, id), eq(notebooks.userId, userId)));
    if (!found) throw notebookNotFound();
    return found;
  }

  create(userId: string, body: CreateNotebookDto) {
    return this.db.transaction(async (tx) => {
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      const [used] = await tx.select({ notebooks: count() }).from(notebooks).where(eq(notebooks.userId, userId));
      if (used.notebooks >= NOTEBOOKS.maxNotebooks) {
        throw new BadRequestException(`You have ${NOTEBOOKS.maxNotebooks} notebooks. Delete one to make a new one.`, {
          errorCode: 'NOTEBOOKS_FULL',
        });
      }
      await checkCategory(tx, userId, body.categoryId);
      const [saved] = await tx
        .insert(notebooks)
        .values({ userId, title: body.title, color: body.color, categoryId: body.categoryId ?? null })
        .returning(notebookColumns);
      return saved;
    });
  }

  async update(userId: string, id: string, body: UpdateNotebookDto) {
    await checkCategory(this.db, userId, body.categoryId);
    const [saved] = await this.db
      .update(notebooks)
      .set({
        ...(body.title !== undefined && { title: body.title }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.categoryId !== undefined && { categoryId: body.categoryId }),
        updatedAt: new Date(),
      })
      .where(and(eq(notebooks.id, id), eq(notebooks.userId, userId)))
      .returning(notebookColumns);
    if (!saved) throw notebookNotFound();
    return saved;
  }

  async remove(userId: string, id: string) {
    const deleted = await this.db
      .delete(notebooks)
      .where(and(eq(notebooks.id, id), eq(notebooks.userId, userId)))
      .returning({ id: notebooks.id });
    if (!deleted.length) throw notebookNotFound();
  }
}
