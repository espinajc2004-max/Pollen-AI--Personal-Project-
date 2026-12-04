export const LOCALE = "en-US";
export const fullDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: "full" });
export const shortMonth = new Intl.DateTimeFormat(LOCALE, { month: "short" });
export const shortWeekday = new Intl.DateTimeFormat(LOCALE, {
  weekday: "short",
});

const pad = (n: number) => String(n).padStart(2, "0");

export const toISO = (d: Date) =>
  `${String(d.getFullYear()).padStart(4, "0")}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseISO(value?: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(2000, m - 1, d);
  date.setFullYear(y);
  return date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

export const addDays = (d: Date, n: number) => {
  const next = new Date(d);
  next.setDate(d.getDate() + n);
  return next;
};

export const addDaysISO = (iso: string, n: number) => {
  const d = parseISO(iso);
  return d ? toISO(addDays(d, n)) : iso;
};

export const inRange = (iso: string, min?: string, max?: string) => (!min || iso >= min) && (!max || iso <= max);
