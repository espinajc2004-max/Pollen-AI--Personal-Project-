import { TODOS } from "@/lib/constants";
import { theme } from "@/lib/theme";
import type { TodoCategory } from "../_hooks/useTodos";
import type { SubjectColor } from "./subjectColors";

export type TodoColor = (typeof TODOS.colors)[number];

const tone = (fill: string, line: string, edge: string, text = edge): SubjectColor => ({ fill, line, edge, text });

export const TODO_COLORS: Record<TodoColor, SubjectColor> = {
  blue: tone(theme.color.blueTint, theme.color.blue, theme.color.blueDark),
  purple: tone(theme.color.purpleTint, theme.color.purple, theme.color.purpleDark),
  pink: tone(theme.color.pinkTint, theme.color.pink, theme.color.pinkDark),
  green: tone(theme.color.greenTint, theme.color.green, theme.color.greenDark),
  teal: tone(theme.color.tealTint, theme.color.teal, theme.color.tealDark),
  orange: tone(theme.color.orangeTint, theme.color.orange, theme.color.orangeDark),
  indigo: tone(theme.color.indigoTint, theme.color.indigo, theme.color.indigoDark),
  red: tone(theme.color.redTint, theme.color.red, theme.color.redDark),
  gold: tone(theme.color.goldTint, theme.color.gold, theme.color.goldDark, theme.color.ink),
};

export const NO_CATEGORY = tone(theme.color.surfaceAlt, theme.color.border, theme.color.muted, theme.color.ink);

export const nextColor = (categories: TodoCategory[]): TodoColor =>
  TODOS.colors.find((c) => !categories.some((k) => k.color === c)) ??
  TODOS.colors[categories.length % TODOS.colors.length];

export function categoryOf(categories: TodoCategory[], id: string | null) {
  const category = categories.find((c) => c.id === id) ?? null;
  return {
    category,
    color: category ? TODO_COLORS[category.color] : NO_CATEGORY,
  };
}
