import { DAYS, type Day, SCHEDULE_LIMITS } from '../../../common/constants.js';

export type ScheduleClass = {
  subject: string;
  code: string;
  day: Day;
  start: string;
  end: string;
  room: string;
  teacher: string;
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : undefined);

export function cleanClasses(raw: unknown): ScheduleClass[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: ScheduleClass[] = [];
  for (const item of raw as Record<string, unknown>[]) {
    const code = text(item?.code);
    const subject = text(item?.subject) || code;
    const [start = '', end = ''] = [text(item?.start), text(item?.end)];
    const [room, teacher] = [text(item?.room), text(item?.teacher)];
    const day = item?.day as Day;
    if (
      !subject ||
      code === undefined ||
      room === undefined ||
      teacher === undefined ||
      !DAYS.includes(day) ||
      !TIME.test(start) ||
      !TIME.test(end) ||
      start >= end ||
      subject.length > SCHEDULE_LIMITS.subject ||
      code.length > SCHEDULE_LIMITS.code ||
      room.length > SCHEDULE_LIMITS.room ||
      teacher.length > SCHEDULE_LIMITS.teacher
    ) {
      continue;
    }
    const key = [subject.toLowerCase(), day, start, end].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ subject, code, day, start, end, room, teacher });
  }
  return out.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start.localeCompare(b.start));
}
