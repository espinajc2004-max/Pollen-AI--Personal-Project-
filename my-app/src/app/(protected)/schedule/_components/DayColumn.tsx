import styled from "styled-components";
import { theme } from "@/lib/theme";
import type { Day, ScheduleClass } from "../schema";
import { ClassBlock } from "./ClassBlock";
import { placeInLanes } from "./calendarLayout";
import type { SubjectColor } from "./subjectColors";

const Column = styled.ol`
  --band: ${theme.color.surfaceAlt};
  position: relative;
  grid-row: 2;
  margin: 0;
  padding: 0;
  border-radius: ${theme.radius.sm};
  background: linear-gradient(to bottom, var(--band) 50%, ${theme.color.surface} 50%) 0 0 / 100%
    calc(200% / var(--hours));
  list-style: none;

  &[data-today] {
    --band: ${theme.color.blueTint};
  }
`;

type Props = {
  day: Day;
  isToday: boolean;
  off: boolean;
  classes: ScheduleClass[];
  clashing: Set<number>;
  colorOf: (subject: string) => SubjectColor;
  firstHour: number;
};

export function DayColumn({ day, isToday, off, classes, clashing, colorOf, firstHour }: Props) {
  const items = classes.map((c, i) => ({ c, i })).filter(({ c }) => c.day === day);
  const lanes = placeInLanes(items.map(({ c }) => c));
  return (
    <Column aria-labelledby={`day-${day}`} data-today={isToday || undefined} data-off={off || undefined}>
      {items.map(({ c, i }, k) => (
        <ClassBlock
          key={i}
          c={c}
          clash={clashing.has(i)}
          color={colorOf(c.subject)}
          firstHour={firstHour}
          lane={lanes[k].lane}
          lanes={lanes[k].lanes}
        />
      ))}
    </Column>
  );
}
