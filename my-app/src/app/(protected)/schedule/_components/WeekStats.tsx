import type { CSSProperties } from "react";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { DAYS, type Day, type ScheduleClass } from "../schema";
import { toMinutes } from "./calendarLayout";

const Stats = styled.ul`
  display: grid;
  flex: 1 1 100%;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 0 0.5rem;
    margin: 0;
    padding: 0.25rem 0.75rem 0.25rem 0.25rem;
    border: ${theme.border} solid ${theme.color.border};
    border-radius: ${theme.radius.pill};
    box-shadow: 0 2px 0 ${theme.color.border};
    background: ${theme.color.surface};
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.bold};
    line-height: ${theme.leading.tight};
  }

  @media (min-width: 48rem) {
    display: flex;
    flex-wrap: wrap;

    > li {
      display: flex;
    }
  }

  @media (min-width: 64rem) {
    display: grid;
    flex: none;
    grid-template-columns: minmax(0, 1fr);
  }
`;

const StatIcon = styled.span`
  display: grid;
  flex: none;
  grid-row: span 2;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: var(--text);
`;

const StatValue = styled.strong`
  font-size: ${theme.text.body};
  font-weight: ${theme.weight.heavy};
`;

const STAT_COLORS = {
  blue: { fill: theme.color.blueTint, text: theme.color.blueDark },
  gold: { fill: theme.color.goldTint, text: theme.color.ink },
  pink: { fill: theme.color.pinkTint, text: theme.color.pinkDark },
  green: { fill: theme.color.greenTint, text: theme.color.greenDark },
};

function stats(classes: ScheduleClass[]): {
  icon: IconName;
  color: keyof typeof STAT_COLORS;
  value: string;
  label: string;
}[] {
  const minutes = classes.reduce((sum, c) => sum + toMinutes(c.end) - toMinutes(c.start), 0);
  const perDay = (Object.keys(DAYS) as Day[]).map((day) => ({
    day,
    count: classes.filter((c) => c.day === day).length,
  }));
  const busiest = perDay.reduce((a, b) => (b.count > a.count ? b : a));
  const freeWeekdays = perDay.slice(0, 5).filter((d) => d.count === 0).length;
  const subjects = new Set(classes.map((c) => c.subject.toLowerCase())).size;
  return [
    {
      icon: "menu_book",
      color: "blue",
      value: String(subjects),
      label: subjects === 1 ? "subject" : "subjects",
    },
    {
      icon: "timer",
      color: "gold",
      value: `${Math.round((minutes / 60) * 10) / 10}`,
      label: "hours a week",
    },
    {
      icon: "local_fire_department",
      color: "pink",
      value: DAYS[busiest.day].slice(0, 3),
      label: "busiest day",
    },
    {
      icon: "emoji_events",
      color: "green",
      value: String(freeWeekdays),
      label: freeWeekdays === 1 ? "free weekday" : "free weekdays",
    },
  ];
}

export function WeekStats({ classes }: { classes: ScheduleClass[] }) {
  return (
    <Stats aria-label="Your week in numbers">
      {stats(classes).map((s) => (
        <li key={s.label}>
          <StatIcon
            style={
              {
                "--fill": STAT_COLORS[s.color].fill,
                "--text": STAT_COLORS[s.color].text,
              } as CSSProperties
            }
          >
            <Icon name={s.icon} size="sm" filled />
          </StatIcon>
          <StatValue>{s.value}</StatValue> <span>{s.label}</span>
        </li>
      ))}
    </Stats>
  );
}
