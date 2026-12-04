"use client";

import { type CSSProperties, useState } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { useToday } from "../_hooks/useToday";
import { clashes, DAYS, type Day, type ScheduleClass } from "../schema";
import { hourRange } from "./calendarLayout";
import { DayColumn } from "./DayColumn";
import { DayHeader } from "./DayHeader";
import { subjectColors } from "./subjectColors";

const MIN_HOUR = 2.5;
const PHONE_HOUR = 3.5;

const hourLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

const Scroller = styled.div`
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  background: ${theme.color.surface};

  &:focus-visible {
    outline: 3px solid ${theme.color.blue};
    outline-offset: 2px;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr);
  grid-template-rows: auto minmax(calc(var(--hours) * ${PHONE_HOUR}rem), 1fr);
  gap: 0 0.25rem;
  min-width: min-content;
  height: 100%;
  padding: 0.75rem 0.75rem 0.75rem 0;

  @media (width < 48rem) {
    > [data-off] {
      display: none;
    }
  }

  @media (min-width: 48rem) {
    grid-template-columns: 3.5rem repeat(var(--days), minmax(6rem, 1fr));
  }

  @media (min-width: 64rem) {
    grid-template-columns: 3.5rem repeat(var(--days), minmax(7rem, 1fr));
    grid-template-rows: auto minmax(calc(var(--hours) * ${MIN_HOUR}rem), 1fr);
  }
`;

const Hours = styled.div`
  position: relative;
  grid-row: 2;
`;

const HourLabel = styled.span`
  position: absolute;
  top: calc(var(--at) / var(--hours) * 100% + 0.25rem);
  right: 0.5rem;
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  white-space: nowrap;
`;

const DayPicker = styled.div`
  display: grid;
  grid-template-columns: repeat(var(--days), minmax(0, 1fr));
  gap: 0.375rem;

  @media (min-width: 48rem) {
    display: none;
  }
`;

const DayButton = styled.button`
  min-height: 2.75rem;
  padding: 0;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 2px 0 ${theme.color.border};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  cursor: pointer;

  &[data-today] {
    text-decoration: underline 3px ${theme.color.gold};
    text-underline-offset: 0.25rem;
  }

  &[aria-pressed="true"] {
    border-color: ${theme.color.blueDark};
    box-shadow: 0 2px 0 ${theme.color.blueEdge};
    background: ${theme.color.blueDark};
    color: ${theme.color.surface};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Area = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.5rem;
  min-height: 0;
`;

export function WeekGrid({ classes }: { classes: ScheduleClass[] }) {
  const today = useToday();
  const clashing = new Set(clashes(classes).flat());
  const colorOf = subjectColors(classes.map((c) => c.subject));
  const [firstHour, lastHour] = hourRange(classes);
  const days = (Object.keys(DAYS) as Day[]).filter(
    (day) => !["saturday", "sunday"].includes(day) || classes.some((c) => c.day === day),
  );
  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i);
  const [picked, setPicked] = useState<Day | null>(null);
  const shown = picked && days.includes(picked) ? picked : today && days.includes(today) ? today : days[0];

  return (
    <Area>
      <DayPicker role="group" aria-label="Day to show" style={{ "--days": days.length } as CSSProperties}>
        {days.map((day) => (
          <DayButton
            key={day}
            type="button"
            aria-pressed={day === shown}
            data-today={day === today || undefined}
            onClick={() => setPicked(day)}
          >
            {DAYS[day].slice(0, 3)}
            {day === today && <VisuallyHidden> (today)</VisuallyHidden>}
          </DayButton>
        ))}
      </DayPicker>
      <Scroller tabIndex={0} role="region" aria-label="Week calendar">
        <Grid
          style={
            {
              "--days": days.length,
              "--hours": lastHour - firstHour,
            } as CSSProperties
          }
        >
          <div />
          {days.map((day) => (
            <DayHeader key={day} day={day} isToday={day === today} off={day !== shown} />
          ))}

          <Hours aria-hidden>
            {hours.map((hour) => (
              <HourLabel key={hour} style={{ "--at": hour - firstHour } as CSSProperties}>
                {hourLabel(hour)}
              </HourLabel>
            ))}
          </Hours>
          {days.map((day) => (
            <DayColumn
              key={day}
              day={day}
              isToday={day === today}
              off={day !== shown}
              classes={classes}
              clashing={clashing}
              colorOf={colorOf}
              firstHour={firstHour}
            />
          ))}
        </Grid>
      </Scroller>
    </Area>
  );
}
