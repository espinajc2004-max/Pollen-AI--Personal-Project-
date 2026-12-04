import { z } from "zod";
import { SCHEDULE } from "@/lib/constants";

export const DAYS = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
} as const;
export type Day = keyof typeof DAYS;
const DAY_KEYS = Object.keys(DAYS) as Day[];

export type ScheduleClass = {
  subject: string;
  code: string;
  day: Day;
  start: string;
  end: string;
  room: string;
  teacher: string;
};

export const EMPTY_CLASS: ScheduleClass = {
  subject: "",
  code: "",
  day: "monday",
  start: "",
  end: "",
  room: "",
  teacher: "",
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const time = (what: string) => z.string().regex(TIME, `Pick the ${what} time.`);
const optional = (max: number) => z.string().trim().max(max, `Up to ${max} characters only.`);
const sameClass = (c: ScheduleClass) => [c.subject.trim().toLowerCase(), c.day, c.start, c.end].join("|");

const classSchema = z
  .object({
    subject: z
      .string()
      .trim()
      .min(1, "Enter the subject.")
      .max(SCHEDULE.maxLength.subject, `Up to ${SCHEDULE.maxLength.subject} characters only.`),
    code: optional(SCHEDULE.maxLength.code),
    day: z.enum(DAY_KEYS, { error: "Pick a day." }),
    start: time("start"),
    end: time("end"),
    room: optional(SCHEDULE.maxLength.room),
    teacher: optional(SCHEDULE.maxLength.teacher),
  })
  .refine((c) => !TIME.test(c.start) || !TIME.test(c.end) || c.start < c.end, {
    error: "End after the start time.",
    path: ["end"],
  });

export const scheduleSchema = z.object({
  classes: z
    .array(classSchema)
    .max(SCHEDULE.maxClasses, `A schedule can have up to ${SCHEDULE.maxClasses} classes.`)
    .superRefine((classes, ctx) => {
      const seen = new Set<string>();
      classes.forEach((c, i) => {
        if (seen.has(sameClass(c)))
          ctx.addIssue({
            code: "custom",
            path: [i, "subject"],
            message: "This class is listed twice.",
          });
        seen.add(sameClass(c));
      });
    }),
});
export type ScheduleValues = z.input<typeof scheduleSchema>;

export const uploadSchema = z.object({
  files: z.array(z.instanceof(File)).length(1, "Upload a photo or PDF of your schedule."),
});
export type UploadValues = z.input<typeof uploadSchema>;

export function clashes(classes: ScheduleClass[]): [number, number][] {
  const out: [number, number][] = [];
  classes.forEach((a, i) => {
    for (let j = i + 1; j < classes.length; j++) {
      const b = classes[j];
      if (a.day === b.day && a.start && a.end && b.start && b.end && a.start < b.end && b.start < a.end)
        out.push([i, j]);
    }
  });
  return out;
}

export function formatTime(value: string) {
  const [h, m] = value.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export const byDayThenTime = (a: ScheduleClass, b: ScheduleClass) =>
  DAY_KEYS.indexOf(a.day) - DAY_KEYS.indexOf(b.day) || a.start.localeCompare(b.start);
