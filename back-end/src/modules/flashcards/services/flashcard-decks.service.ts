import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { FLASHCARDS } from '../../../common/constants.js';
import { flashcardDecks } from '../../../db/schema/flashcards.schema.js';
import type { RecordStudyDto } from '../dto/record-study.dto.js';
import type { SaveDeckDto } from '../dto/save-deck.dto.js';
import { cleanCards } from './clean-cards.js';

const deckColumns = {
  id: flashcardDecks.id,
  title: flashcardDecks.title,
  cards: flashcardDecks.cards,
  lastScore: flashcardDecks.lastScore,
  attempts: flashcardDecks.attempts,
  lastTakenAt: flashcardDecks.lastTakenAt,
  lastMarks: flashcardDecks.lastMarks,
  lastDurationSeconds: flashcardDecks.lastDurationSeconds,
  createdAt: flashcardDecks.createdAt,
};

@Injectable()
export class FlashcardDecksService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  list(userId: string) {
    return this.db
      .select(deckColumns)
      .from(flashcardDecks)
      .where(eq(flashcardDecks.userId, userId))
      .orderBy(desc(flashcardDecks.createdAt));
  }

  async save(userId: string, body: SaveDeckDto) {
    const cards = cleanCards(body.cards);
    if (cards.length !== body.cards.length || !(FLASHCARDS.cardCounts as readonly number[]).includes(cards.length)) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: { cards: ['Make the flashcards again, then save them.'] },
      });
    }
    const [saved] = await this.db
      .insert(flashcardDecks)
      .values({ userId, title: body.title, cards })
      .returning(deckColumns);
    return saved;
  }

  async recordStudy(userId: string, id: string, { marks, seconds }: RecordStudyDto) {
    const [updated] = await this.db
      .update(flashcardDecks)
      .set({
        lastScore: marks.filter(Boolean).length,
        lastMarks: marks,
        lastDurationSeconds: seconds,
        attempts: sql`${flashcardDecks.attempts} + 1`,
        lastTakenAt: new Date(),
      })
      .where(
        and(
          eq(flashcardDecks.id, id),
          eq(flashcardDecks.userId, userId),
          sql`${marks.length} = jsonb_array_length(${flashcardDecks.cards})`,
        ),
      )
      .returning({
        lastScore: flashcardDecks.lastScore,
        attempts: flashcardDecks.attempts,
        lastTakenAt: flashcardDecks.lastTakenAt,
      });
    if (updated) return updated;
    const [found] = await this.db
      .select({ id: flashcardDecks.id })
      .from(flashcardDecks)
      .where(and(eq(flashcardDecks.id, id), eq(flashcardDecks.userId, userId)));
    if (!found) throw new NotFoundException('Deck not found', { errorCode: 'NOT_FOUND' });
    throw new BadRequestException({
      statusCode: 400,
      error: 'Bad Request',
      message: { marks: ['Send one mark per card.'] },
    });
  }

  async remove(userId: string, id: string) {
    const deleted = await this.db
      .delete(flashcardDecks)
      .where(and(eq(flashcardDecks.id, id), eq(flashcardDecks.userId, userId)))
      .returning({ id: flashcardDecks.id });
    if (!deleted.length) throw new NotFoundException('Deck not found', { errorCode: 'NOT_FOUND' });
  }
}
