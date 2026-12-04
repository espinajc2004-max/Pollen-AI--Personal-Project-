import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { TODOS } from '../../../common/constants.js';
import { scheduleTodos } from '../../../db/schema/schedule-todos.schema.js';
import { schedules } from '../../../db/schema/schedules.schema.js';
import type { SaveScheduleDto } from '../dto/save-schedule.dto.js';
import type { SaveTodosDto } from '../dto/save-todos.dto.js';
import { cleanClasses } from './clean-classes.js';
import { cleanCategories, cleanHistory, cleanTodos } from './clean-todos.js';

const scheduleColumns = { classes: schedules.classes, updatedAt: schedules.updatedAt };
const todoColumns = {
  todos: scheduleTodos.todos,
  categories: scheduleTodos.categories,
  history: scheduleTodos.history,
};

@Injectable()
export class ScheduleService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async get(userId: string) {
    const [found] = await this.db.select(scheduleColumns).from(schedules).where(eq(schedules.userId, userId));
    return found ?? { classes: [], updatedAt: null };
  }

  async save(userId: string, body: SaveScheduleDto) {
    const classes = cleanClasses(body.classes);
    if (classes.length !== body.classes.length) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: {
          classes: ['Check each class: a subject, a day, and a start time before the end time. No class twice.'],
        },
      });
    }
    const updatedAt = new Date();
    const [saved] = await this.db
      .insert(schedules)
      .values({ userId, classes, updatedAt })
      .onConflictDoUpdate({ target: schedules.userId, set: { classes, updatedAt } })
      .returning(scheduleColumns);
    return saved;
  }

  async getTodos(userId: string) {
    const [found] = await this.db.select(todoColumns).from(scheduleTodos).where(eq(scheduleTodos.userId, userId));
    const categories = cleanCategories(found?.categories);
    const ids = new Set(categories.map((c) => c.id));
    return { todos: cleanTodos(found?.todos, ids), categories, history: cleanHistory(found?.history, ids) };
  }

  async saveTodos(userId: string, body: SaveTodosDto) {
    const categories = cleanCategories(body.categories);
    if (categories.length !== body.categories.length) {
      throw invalid(
        'categories',
        `Check each category: a name up to ${TODOS.categoryName} characters, not used twice.`,
      );
    }
    const todos = cleanTodos(body.todos, new Set(categories.map((c) => c.id)));
    if (todos.length !== body.todos.length) {
      throw invalid(
        'todos',
        `Check each task: a description up to ${TODOS.description} characters, one of your categories and a real day. No task twice.`,
      );
    }
    const history = body.history && cleanHistory(body.history, new Set(categories.map((c) => c.id)));
    if (body.history && history && history.length !== body.history.length) {
      throw invalid(
        'history',
        'Check the history: each item a task, finished or deleted, with its time. No task twice.',
      );
    }
    const updatedAt = new Date();
    const set = { todos, categories, updatedAt, ...(history && { history }) };
    const [saved] = await this.db
      .insert(scheduleTodos)
      .values({ userId, ...set })
      .onConflictDoUpdate({ target: scheduleTodos.userId, set })
      .returning(todoColumns);
    return saved;
  }
}

const invalid = (field: string, message: string) =>
  new BadRequestException({ statusCode: 400, error: 'Bad Request', message: { [field]: [message] } });
