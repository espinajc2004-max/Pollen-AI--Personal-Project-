import { DAYS, type Day, type TodoColor, TODOS } from '../../../common/constants.js';

export type TodoCategory = {
  id: string;
  name: string;
  color: TodoColor;
};

export type Todo = {
  id: string;
  categoryId: string | null;
  description: string;
  done: boolean;
  day: Day | null;
};

export type HistoryItem = Todo & { status: 'done' | 'deleted'; at: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const trimmed = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export function cleanCategories(raw: unknown): TodoCategory[] {
  if (!Array.isArray(raw)) return [];
  const ids = new Set<string>();
  const names = new Set<string>();
  const out: TodoCategory[] = [];
  for (const item of raw as Record<string, unknown>[]) {
    const id = item?.id;
    const name = trimmed(item?.name);
    const color = item?.color as TodoColor;
    if (
      typeof id !== 'string' ||
      !UUID.test(id) ||
      ids.has(id) ||
      !name ||
      name.length > TODOS.categoryName ||
      names.has(name.toLowerCase()) ||
      !TODOS.colors.includes(color)
    ) {
      continue;
    }
    ids.add(id);
    names.add(name.toLowerCase());
    out.push({ id, name, color });
  }
  return out;
}

export function cleanTodos(raw: unknown, categoryIds: Set<string>): Todo[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Todo[] = [];
  for (const item of raw as Record<string, unknown>[]) {
    const id = item?.id;
    const description = trimmed(item?.description ?? item?.title);
    const categoryId = (item?.categoryId ?? null) as string | null;
    const day = item?.day === null ? null : (item?.day as Day);
    if (
      typeof id !== 'string' ||
      !UUID.test(id) ||
      seen.has(id) ||
      (categoryId !== null && !categoryIds.has(categoryId)) ||
      !description ||
      description.length > TODOS.description ||
      typeof item.done !== 'boolean' ||
      (day !== null && !DAYS.includes(day))
    ) {
      continue;
    }
    seen.add(id);
    out.push({ id, categoryId, description, done: item.done, day });
  }
  return out;
}

export function cleanHistory(raw: unknown, categoryIds: Set<string>): HistoryItem[] {
  if (!Array.isArray(raw)) return [];
  const out: HistoryItem[] = [];
  const seen = new Set<string>();
  for (const item of raw as Record<string, unknown>[]) {
    const categoryId =
      typeof item?.categoryId === 'string' && categoryIds.has(item.categoryId) ? item.categoryId : null;
    const [task] = cleanTodos([{ ...item, categoryId }], categoryIds);
    const status = item?.status;
    const at = typeof item?.at === 'string' && item.at.length <= 40 ? item.at : '';
    if (!task || seen.has(task.id) || (status !== 'done' && status !== 'deleted') || Number.isNaN(Date.parse(at)))
      continue;
    seen.add(task.id);
    out.push({ ...task, status, at: new Date(at).toISOString() });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}
