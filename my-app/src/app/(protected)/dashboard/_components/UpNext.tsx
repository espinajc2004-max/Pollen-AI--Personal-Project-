import Link from "next/link";
import styled from "styled-components";
import { ButtonFace } from "@/components/ui/actions/Button";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { colorVars, subjectColors } from "../../schedule/_components/subjectColors";
import { type Day, formatTime, type ScheduleClass } from "../../schedule/schema";
import { CardEmpty, CardLoading, DashboardCard } from "./DashboardCard";

const Focus = styled.div`
  display: grid;
  gap: 0.25rem;
  padding: 1rem;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 var(--edge);
  background: var(--fill);
  color: ${theme.color.ink};
`;

const When = styled.span`
  justify-self: start;
  padding: 0.125rem 0.75rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  color: var(--text);
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

const Facts = styled.p`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  font-weight: ${theme.weight.bold};

  > span {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }
`;

const TodayList = styled.ol`
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Row = styled.li`
  display: grid;
  grid-template-columns: 0.375rem 5.5rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.75rem;
  margin: 0;
  color: ${theme.color.ink};
  font-weight: ${theme.weight.bold};

  &::before {
    content: "";
    align-self: stretch;
    border-radius: ${theme.radius.pill};
    background: var(--line);
  }

  > span:nth-child(2) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &[data-past] {
    color: ${theme.color.muted};
  }
`;

const Time = styled.span`
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

const Done = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: ${theme.color.greenDark};
  font-size: ${theme.text.small};
`;

const Body = styled.div`
  display: grid;
  align-content: start;
  gap: 0.75rem;
`;

const SHOWN = 3;

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

type UpNextProps = {
  classes: ScheduleClass[] | undefined;
  today: Day | null;
  now: Date | null;
};

export function UpNext({ classes, today, now }: UpNextProps) {
  return (
    <DashboardCard
      area="next"
      title="Up next"
      icon="calendar_month"
      tone="blue"
      more={{ href: "/schedule", label: "See all" }}
    >
      <Content classes={classes} today={today} now={now} />
    </DashboardCard>
  );
}

function Content({ classes, today, now }: UpNextProps) {
  if (!classes || !today || !now) {
    return (
      <CardLoading>
        <Skeleton height="6rem" radius="md" />
        <Skeleton width="70%" />
        <Skeleton width="50%" />
      </CardLoading>
    );
  }

  if (classes.length === 0) {
    return (
      <CardEmpty>
        <Icon name="cloud_upload" size="xl" color="blueDark" />
        <Text $weight="bold">No schedule yet</Text>
        <Text $variant="small" $tone="muted">
          Upload your class schedule and we'll show what's next.
        </Text>
        <ButtonFace as={Link} href="/schedule">
          Upload schedule
        </ButtonFace>
      </CardEmpty>
    );
  }

  const colorOf = subjectColors(classes.map((c) => c.subject));
  const todays = classes.filter((c) => c.day === today).sort((a, b) => a.start.localeCompare(b.start));

  if (todays.length === 0) {
    return (
      <CardEmpty>
        <Icon name="emoji_events" size="xl" color="goldDark" />
        <Text $weight="bold">No classes today. Enjoy!</Text>
        <Text $variant="small" $tone="muted">
          A free day is a good day to review your notes.
        </Text>
      </CardEmpty>
    );
  }

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const current = todays.find((c) => minutes(c.start) <= nowMin && nowMin < minutes(c.end));
  const focus = current ?? todays.find((c) => minutes(c.start) > nowMin);
  const wait = focus && minutes(focus.start) - nowMin;

  return (
    <Body>
      {focus ? (
        <Focus style={colorVars(colorOf(focus.subject))}>
          <When>
            {current
              ? "Happening now"
              : wait !== undefined && wait <= 60
                ? `In ${wait} min`
                : `At ${formatTime(focus.start)}`}
          </When>
          <Text as="h3" $variant="h3">
            {focus.subject}
          </Text>
          <Facts>
            <span>
              <Icon name="timer" size="sm" />
              {formatTime(focus.start)} – {formatTime(focus.end)}
            </span>
            {focus.room && (
              <span>
                <Icon name="home" size="sm" />
                {focus.room}
              </span>
            )}
            {focus.teacher && (
              <span>
                <Icon name="person" size="sm" />
                {focus.teacher}
              </span>
            )}
          </Facts>
        </Focus>
      ) : (
        <CardEmpty>
          <Icon name="check_circle" size="xl" color="green" filled />
          <Text $weight="bold">That's all your classes today. Nice work!</Text>
        </CardEmpty>
      )}

      <Text as="h3" $variant="small" $tone="muted" $weight="heavy">
        Today · {todays.length} {todays.length === 1 ? "class" : "classes"}
      </Text>
      <TodayList>
        {todays.slice(0, SHOWN).map((c) => {
          const past = minutes(c.end) <= nowMin;
          return (
            <Row
              key={`${c.subject}-${c.start}`}
              style={colorVars(colorOf(c.subject))}
              data-past={past ? "" : undefined}
            >
              <Time>{formatTime(c.start)}</Time>
              <span>{c.subject}</span>
              {past ? (
                <Done>
                  <Icon name="check" size="sm" />
                  Done
                </Done>
              ) : (
                <span />
              )}
            </Row>
          );
        })}
      </TodayList>
      {todays.length > SHOWN && (
        <Text $variant="small" $tone="muted" $weight="bold">
          +{todays.length - SHOWN} more on your schedule
        </Text>
      )}
    </Body>
  );
}
