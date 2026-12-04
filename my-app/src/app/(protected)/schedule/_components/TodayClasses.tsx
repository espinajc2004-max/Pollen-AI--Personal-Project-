import type { CSSProperties } from "react";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { byDayThenTime, DAYS, type Day, formatTime, type ScheduleClass } from "../schema";
import { colorVars, subjectColors } from "./subjectColors";

const Today = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;

  @media (min-width: 64rem) {
    display: none;
  }
`;

const Chip = styled.span`
  padding: 0.25rem 0.75rem;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
`;

const ChipTime = styled.span`
  color: var(--text);
  font-weight: ${theme.weight.heavy};
`;

type Props = {
  classes: ScheduleClass[];
  today: Day;
};

export function TodayClasses({ classes, today }: Props) {
  const colorOf = subjectColors(classes.map((c) => c.subject));
  const todays = classes.filter((c) => c.day === today).sort(byDayThenTime);
  return (
    <Today aria-labelledby="today-title">
      <Text as="h2" id="today-title" $variant="body" $weight="heavy">
        {todays.length ? `Today (${DAYS[today]}):` : `No classes today. Enjoy your ${DAYS[today]}!`}
      </Text>
      {todays.map((c) => (
        <Chip key={`${c.start}-${c.subject}`} style={colorVars(colorOf(c.subject)) as CSSProperties}>
          <ChipTime>{formatTime(c.start)}</ChipTime> {c.subject}
          {c.room && ` · ${c.room}`}
        </Chip>
      ))}
    </Today>
  );
}
