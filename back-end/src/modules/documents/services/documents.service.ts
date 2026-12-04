import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, desc, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DOCUMENTS } from '../../../common/constants.js';
import { documents } from '../../../db/schema/documents.schema.js';
import { users } from '../../../db/schema/users.schema.js';

const listColumns = {
  id: documents.id,
  name: documents.name,
  type: documents.type,
  size: documents.size,
  createdAt: documents.createdAt,
};

const fullError = (message: string) =>
  new BadRequestException({
    statusCode: 400,
    error: 'Bad Request',
    message: { files: [message] },
  });

@Injectable()
export class DocumentsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  list(userId: string) {
    return this.db
      .select(listColumns)
      .from(documents)
      .where(eq(documents.userId, userId))
      .orderBy(desc(documents.createdAt));
  }

  save(userId: string, file: Express.Multer.File) {
    return this.db.transaction(async (tx) => {
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      const [used] = await tx
        .select({
          files: count(),
          bytes: sql<number>`coalesce(sum(${documents.size}), 0)::bigint`.mapWith(Number),
        })
        .from(documents)
        .where(eq(documents.userId, userId));
      if (used.files >= DOCUMENTS.maxFiles) {
        throw fullError(`You have ${DOCUMENTS.maxFiles} saved documents. Remove one to add another.`);
      }
      if (used.bytes + file.size > DOCUMENTS.maxTotalMB * 1024 * 1024) {
        throw fullError(`Your saved documents are full (${DOCUMENTS.maxTotalMB} MB). Remove one to add this.`);
      }
      const name = file.originalname.trim().slice(-DOCUMENTS.nameMax) || 'document';
      const [saved] = await tx
        .insert(documents)
        .values({
          userId,
          name,
          type: file.mimetype,
          size: file.size,
          data: file.buffer,
        })
        .returning(listColumns);
      return saved;
    });
  }

  async file(userId: string, id: string) {
    const [found] = await this.db
      .select({
        name: documents.name,
        type: documents.type,
        data: documents.data,
      })
      .from(documents)
      .where(and(eq(documents.id, id), eq(documents.userId, userId)));
    if (!found)
      throw new NotFoundException('Document not found', {
        errorCode: 'NOT_FOUND',
      });
    return found;
  }

  async remove(userId: string, id: string) {
    const deleted = await this.db
      .delete(documents)
      .where(and(eq(documents.id, id), eq(documents.userId, userId)))
      .returning({ id: documents.id });
    if (!deleted.length)
      throw new NotFoundException('Document not found', {
        errorCode: 'NOT_FOUND',
      });
  }
}
