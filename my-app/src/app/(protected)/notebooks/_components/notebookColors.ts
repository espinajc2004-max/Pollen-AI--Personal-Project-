import { theme } from "@/lib/theme";
import type { NotebookColor } from "../_hooks/useNotebooks";

export const NOTEBOOK_COLORS: Record<
  NotebookColor,
  { fill: string; edge: string; tint: string; text: string; icon: string }
> = {
  blue: {
    fill: theme.color.blue,
    edge: theme.color.blueDark,
    tint: theme.color.blueTint,
    text: theme.color.blueDark,
    icon: theme.color.surface,
  },
  green: {
    fill: theme.color.green,
    edge: theme.color.greenDark,
    tint: theme.color.greenTint,
    text: theme.color.greenDark,
    icon: theme.color.surface,
  },
  indigo: {
    fill: theme.color.indigo,
    edge: theme.color.indigoDark,
    tint: theme.color.indigoTint,
    text: theme.color.indigoDark,
    icon: theme.color.surface,
  },
  purple: {
    fill: theme.color.purple,
    edge: theme.color.purpleDark,
    tint: theme.color.purpleTint,
    text: theme.color.purpleDark,
    icon: theme.color.surface,
  },
  red: {
    fill: theme.color.red,
    edge: theme.color.redDark,
    tint: theme.color.redTint,
    text: theme.color.redDark,
    icon: theme.color.surface,
  },
  orange: {
    fill: theme.color.orange,
    edge: theme.color.orangeDark,
    tint: theme.color.orangeTint,
    text: theme.color.orangeDark,
    icon: theme.color.ink,
  },
  teal: {
    fill: theme.color.teal,
    edge: theme.color.tealDark,
    tint: theme.color.tealTint,
    text: theme.color.tealDark,
    icon: theme.color.surface,
  },
  pink: {
    fill: theme.color.pink,
    edge: theme.color.pinkDark,
    tint: theme.color.pinkTint,
    text: theme.color.pinkDark,
    icon: theme.color.surface,
  },
  gold: {
    fill: theme.color.gold,
    edge: theme.color.goldDark,
    tint: theme.color.goldTint,
    text: theme.color.ink,
    icon: theme.color.ink,
  },
  gray: {
    fill: theme.color.muted,
    edge: theme.color.ink,
    tint: theme.color.surfaceAlt,
    text: theme.color.ink,
    icon: theme.color.surface,
  },
};

export const notebookVars = (color: NotebookColor) => {
  const c = NOTEBOOK_COLORS[color] ?? NOTEBOOK_COLORS.blue;
  return {
    "--nb-fill": c.fill,
    "--nb-edge": c.edge,
    "--nb-tint": c.tint,
    "--nb-text": c.text,
    "--nb-icon": c.icon,
  } as Record<string, string>;
};
