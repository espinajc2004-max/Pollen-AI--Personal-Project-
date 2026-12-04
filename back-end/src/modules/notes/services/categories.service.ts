import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, count, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { NOTEBOOK_CATEGORIES } from '../../../common/constants.js';
import { notebookCategories } from '../../../db/schema/notes.schema.js';
import { users } from '../../../db/schema/users.schema.js';
import type { SaveCategoryDto } from '../dto/save-category.dto.js';

const columns = { id: notebookCategories.id, name: notebookCategories.name, createdAt: notebookCategories.createdAt };
const notFound = () => new NotFoundException('Category not found', { errorCode: 'NOT_FOUND' });

@Injectable()
export class CategoriesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  list(userId: string) {
    return this.db
      .select(columns)
      .from(notebookCategories)
      .where(eq(notebookCategories.userId, userId))
      .orderBy(asc(notebookCategories.createdAt));
  }

  create(userId: string, body: SaveCategoryDto) {
    return this.db.transaction(async (tx) => {
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      const [used] = await tx
        .select({ n: count() })
        .from(notebookCategories)
        .where(eq(notebookCategories.userId, userId));
      if (used.n >= NOTEBOOK_CATEGORIES.maxCategories) {
        throw new BadRequestException(
          `You have ${NOTEBOOK_CATEGORIES.maxCategories} categories. Delete one to make a new one.`,
          {
            errorCode: 'CATEGORIES_FULL',
          },
        );
      }
      const [saved] = await tx.insert(notebookCategories).values({ userId, name: body.name }).returning(columns);
      return saved;
    });
  }

  async rename(userId: string, id: string, body: SaveCategoryDto) {
    const [saved] = await this.db
      .update(notebookCategories)
      .set({ name: body.name })
      .where(and(eq(notebookCategories.id, id), eq(notebookCategories.userId, userId)))
      .returning(columns);
    if (!saved) throw notFound();
    return saved;
  }

  async remove(userId: string, id: string) {
    const deleted = await this.db
      .delete(notebookCategories)
      .where(and(eq(notebookCategories.id, id), eq(notebookCategories.userId, userId)))
      .returning({ id: notebookCategories.id });
    if (!deleted.length) throw notFound();
  }
}
