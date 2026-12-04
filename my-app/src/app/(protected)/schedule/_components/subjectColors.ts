import { theme } from "@/lib/theme";

export type SubjectColor = {
  fill: string;
  line: string;
  edge: string;
  text: string;
};

const PALETTE: SubjectColor[] = [
  {
    fill: theme.color.blueTint,
    line: theme.color.blue,
    edge: theme.color.blueDark,
    text: theme.color.blueDark,
  },
  {
    fill: theme.color.greenTint,
    line: theme.color.green,
    edge: theme.color.greenDark,
    text: theme.color.greenDark,
  },
  {
    fill: theme.color.pinkTint,
    line: theme.color.pink,
    edge: theme.color.pinkDark,
    text: theme.color.pinkDark,
  },
  {
    fill: theme.color.goldTint,
    line: theme.color.gold,
    edge: theme.color.goldDark,
    text: theme.color.ink,
  },
];

export function subjectColors(subjects: string[]) {
  const order = [...new Set(subjects.map((s) => s.trim().toLowerCase()))];
  return (subject: string) => PALETTE[Math.max(0, order.indexOf(subject.trim().toLowerCase())) % PALETTE.length];
}

export const colorVars = (c: SubjectColor) => ({
  "--fill": c.fill,
  "--line": c.line,
  "--edge": c.edge,
  "--text": c.text,
});
