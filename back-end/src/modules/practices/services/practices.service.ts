import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { PRACTICE, QUESTION_TYPES } from '../../../common/constants.js';
import { practiceCategories, practices } from '../../../db/schema/practices.schema.js';
import { cleanQuestions } from './clean-questions.js';
import type { RecordScoreDto } from '../dto/record-score.dto.js';
import type { SavePracticeDto } from '../dto/save-practice.dto.js';

const practiceColumns = {
  id: practices.id,
  title: practices.title,
  questions: practices.questions,
  difficulty: practices.difficulty,
  answerMode: practices.answerMode,
  timePerQuestion: practices.timePerQuestion,
  categoryId: practices.categoryId,
  lastScore: practices.lastScore,
  attempts: practices.attempts,
  lastTakenAt: practices.lastTakenAt,
  lastAnswers: practices.lastAnswers,
  lastDurationSeconds: practices.lastDurationSeconds,
  createdAt: practices.createdAt,
};

const notFound = (what: string) => new NotFoundException(`${what} not found`, { errorCode: 'NOT_FOUND' });

const fieldError = (field: string, message: string) =>
  new BadRequestException({ statusCode: 400, error: 'Bad Request', message: { [field]: [message] } });

@Injectable()
export class PracticesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  list(userId: string) {
    return this.db
      .select(practiceColumns)
      .from(practices)
      .where(eq(practices.userId, userId))
      .orderBy(desc(practices.createdAt));
  }

  async save(userId: string, body: SavePracticeDto) {
    const questions = cleanQuestions(body.questions, [...QUESTION_TYPES]);
    if (
      questions.length !== body.questions.length ||
      !(PRACTICE.questionCounts as readonly number[]).includes(questions.length)
    ) {
      throw fieldError('questions', 'Make the test again, then save it.');
    }
    const name = body.category?.trim();

    return this.db.transaction(async (tx) => {
      let categoryId: string | null = null;
      if (name) {
        await tx.insert(practiceCategories).values({ userId, name }).onConflictDoNothing();
        const [category] = await tx
          .select({ id: practiceCategories.id })
          .from(practiceCategories)
          .where(
            and(eq(practiceCategories.userId, userId), eq(sql`lower(${practiceCategories.name})`, name.toLowerCase())),
          );
        categoryId = category.id;
      }
      const [saved] = await tx
        .insert(practices)
        .values({
          userId,
          categoryId,
          title: body.title,
          questions,
          difficulty: body.difficulty,
          answerMode: body.answerMode,
          timePerQuestion: body.timePerQuestion,
        })
        .returning(practiceColumns);
      return saved;
    });
  }

  async move(userId: string, id: string, categoryId: string | null) {
    if (categoryId) {
      const [category] = await this.db
        .select({ id: practiceCategories.id })
        .from(practiceCategories)
        .where(and(eq(practiceCategories.id, categoryId), eq(practiceCategories.userId, userId)));
      if (!category) throw fieldError('categoryId', 'Pick one of your categories.');
    }
    const moved = await this.db
      .update(practices)
      .set({ categoryId })
      .where(and(eq(practices.id, id), eq(practices.userId, userId)))
      .returning({ id: practices.id });
    if (!moved.length) throw notFound('Practice');
  }

  async recordScore(userId: string, id: string, { score, answers, seconds }: RecordScoreDto) {
    const questionCount = sql`jsonb_array_length(${practices.questions})`;
    const [updated] = await this.db
      .update(practices)
      .set({
        lastScore: score,
        lastAnswers: answers,
        lastDurationSeconds: seconds,
        attempts: sql`${practices.attempts} + 1`,
        lastTakenAt: new Date(),
      })
      .where(
        and(
          eq(practices.id, id),
          eq(practices.userId, userId),
          sql`${score} <= ${questionCount}`,
          sql`${answers.length} = ${questionCount}`,
        ),
      )
      .returning({ lastScore: practices.lastScore, attempts: practices.attempts, lastTakenAt: practices.lastTakenAt });
    if (updated) return updated;
    const [found] = await this.db
      .select({ count: sql<number>`${questionCount}` })
      .from(practices)
      .where(and(eq(practices.id, id), eq(practices.userId, userId)));
    if (!found) throw notFound('Practice');
    if (answers.length !== found.count) throw fieldError('answers', 'Send one answer per question.');
    throw fieldError('score', "The score can't be more than the number of questions.");
  }

  async remove(userId: string, id: string) {
    const deleted = await this.db
      .delete(practices)
      .where(and(eq(practices.id, id), eq(practices.userId, userId)))
      .returning({ id: practices.id });
    if (!deleted.length) throw notFound('Practice');
  }

  listCategories(userId: string) {
    return this.db
      .select({ id: practiceCategories.id, name: practiceCategories.name })
      .from(practiceCategories)
      .where(eq(practiceCategories.userId, userId))
      .orderBy(asc(sql`lower(${practiceCategories.name})`));
  }

  async removeCategory(userId: string, id: string) {
    const deleted = await this.db
      .delete(practiceCategories)
      .where(
        and(
          eq(practiceCategories.id, id),
          eq(practiceCategories.userId, userId),
          sql`not exists (select 1 from ${practices} where ${practices.categoryId} = ${practiceCategories.id})`,
        ),
      )
      .returning({ id: practiceCategories.id });
    if (deleted.length) return;
    const [mine] = await this.db
      .select({ id: practiceCategories.id })
      .from(practiceCategories)
      .where(and(eq(practiceCategories.id, id), eq(practiceCategories.userId, userId)));
    if (!mine) throw notFound('Category');
    throw new ConflictException('Move or delete its quizzes first.', { errorCode: 'CATEGORY_NOT_EMPTY' });
  }
}
