import { Inject, Injectable, Logger } from '@nestjs/common';
import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, gt, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { ACTIVITY, type ActivityKind } from '../../../common/constants.js';
import { activity } from '../../../db/schema/activity.schema.js';

const today = sql`(now() at time zone ${ACTIVITY.timeZone})::date`;

const counted = (kinds: ActivityKind[]) =>
  sql<number>`(count(*) filter (where ${activity.kind} in (${sql.join(
    kinds.map((k) => sql`${k}`),
    sql`, `,
  )})))::int`;

type Summary = { today: string; days: { day: string; notes: number; quizzes: number; flashcards: number }[] };

const cacheKey = (userId: string) =>
  `activity:${userId}:${new Intl.DateTimeFormat('en-CA', { timeZone: ACTIVITY.timeZone }).format()}`;

@Injectable()
export class ActivityService {
  private readonly logger = new Logger(ActivityService.name);

  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async record(userId: string, kind: ActivityKind, refId: string) {
    let added: unknown[];
    try {
      added = await this.db
        .insert(activity)
        .values({ userId, kind, refId, day: today })
        .onConflictDoNothing()
        .returning({ day: activity.day });
    } catch (err) {
      this.logger.warn(`Couldn't record ${kind} activity`, err instanceof Error ? err.stack : String(err));
      return;
    }
    if (added.length) await this.cache.del(cacheKey(userId)).catch((err) => this.cacheFailed('delete', err));
  }

  async summary(userId: string): Promise<Summary> {
    const key = cacheKey(userId);
    const cached = await this.cache.get<Summary>(key);
    if (cached) return cached;
    const days = await this.db
      .select({
        day: activity.day,
        notes: counted(['note']),
        quizzes: counted(['quiz_made', 'quiz_taken']),
        flashcards: counted(['cards_made', 'cards_studied']),
      })
      .from(activity)
      .where(and(eq(activity.userId, userId), gt(activity.day, sql`${today} - ${ACTIVITY.days}::int`)))
      .groupBy(activity.day)
      .orderBy(activity.day);
    const {
      rows: [now],
    } = await this.db.execute<{ today: string }>(sql`select to_char(${today}, 'YYYY-MM-DD') as today`);
    const summary = { today: now.today, days };
    await this.cache.set(key, summary).catch((err) => this.cacheFailed('save', err));
    return summary;
  }

  private cacheFailed(action: string, err: unknown) {
    this.logger.warn(`Couldn't ${action} the cached activity`, err instanceof Error ? err.stack : String(err));
  }
}
