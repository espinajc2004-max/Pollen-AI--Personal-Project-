import { ACTIVITY } from "@/lib/constants";

export type ActivityDay = {
  day: string;
  notes: number;
  quizzes: number;
  flashcards: number;
};
export type Activity = { today: string; days: ActivityDay[] };

export type Cell = ActivityDay & { total: number; future: boolean };

const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date) => date.toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + n);
  return toDay(date);
};

export const level = (total: number) => (total === 0 ? 0 : total === 1 ? 1 : total <= 3 ? 2 : total <= 6 ? 3 : 4);

export function buildGraph({ today, days }: Activity) {
  const byDay = new Map(days.map((d) => [d.day, d]));
  const monday = addDays(today, -((toDate(today).getUTCDay() + 6) % 7));
  const first = addDays(monday, -7 * (ACTIVITY.weeks - 1));

  const weeks: Cell[][] = Array.from({ length: ACTIVITY.weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const day = addDays(first, w * 7 + d);
      const found = byDay.get(day) ?? {
        day,
        notes: 0,
        quizzes: 0,
        flashcards: 0,
      };
      return {
        ...found,
        total: found.notes + found.quizzes + found.flashcards,
        future: day > today,
      };
    }),
  );

  const active = (day: string) => byDay.has(day);
  let streak = 0;
  for (let day = active(today) ? today : addDays(today, -1); active(day); day = addDays(day, -1)) streak++;

  const lastWeek = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    const found = byDay.get(day) ?? {
      day,
      notes: 0,
      quizzes: 0,
      flashcards: 0,
    };
    return {
      ...found,
      total: found.notes + found.quizzes + found.flashcards,
      future: false,
    };
  });

  return { weeks, streak, activeDays: days.length, lastWeek };
}

const longDay = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
export const formatDay = (day: string) => longDay.format(toDate(day));

const shortMonth = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});
export const monthOf = (day: string) => shortMonth.format(toDate(day));

const weekday = new Intl.DateTimeFormat("en-US", {
  weekday: "narrow",
  timeZone: "UTC",
});
export const weekdayOf = (day: string) => weekday.format(toDate(day));

export function describe({ notes, quizzes, flashcards }: ActivityDay) {
  const parts = [
    [notes, "note", "notes"],
    [quizzes, "quiz", "quizzes"],
    [flashcards, "flashcard deck", "flashcard decks"],
  ] as const;
  const said = parts.filter(([n]) => n > 0).map(([n, one, many]) => `${n} ${n === 1 ? one : many}`);
  return said.length ? said.join(" · ") : "No activity";
}
