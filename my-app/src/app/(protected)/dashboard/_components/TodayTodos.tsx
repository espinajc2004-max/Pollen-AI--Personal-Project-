import Link from "next/link";
import { useState } from "react";
import styled from "styled-components";
import { ButtonFace } from "@/components/ui/actions/Button";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { Checkbox } from "@/components/ui/forms/Checkbox";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { TODOS } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { SelectionBar } from "../../schedule/_components/SelectionBar";
import type { HistoryItem, Todo, TodoList } from "../../schedule/_hooks/useTodos";
import { DAYS, type Day } from "../../schedule/schema";
import { CardEmpty, CardLoading, DashboardCard } from "./DashboardCard";

const DAY_KEYS = Object.keys(DAYS) as Day[];

function upcomingDays(today: Day) {
  const at = DAY_KEYS.indexOf(today);
  return [...DAY_KEYS.slice(at + 1), ...DAY_KEYS.slice(0, at)];
}

const Scroll = styled.div`
  display: grid;
  align-content: start;
  gap: 0.75rem;
  padding-bottom: 0.25rem;
`;

const Section = styled.section`
  display: grid;
  gap: 0.5rem;
`;

const List = styled.ul`
  display: grid;
  align-content: start;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0.25rem 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 2px 0 ${theme.color.border};
  background: ${theme.color.surface};

  > div {
    flex: 1;
    min-width: 0;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
  }

  label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &[data-ticked] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
  }
`;

const DayTag = styled.span`
  flex: none;
  padding: 0 0.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.greenTint};
  color: ${theme.color.greenDark};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

type TodayTodosProps = {
  list: TodoList | undefined;
  today: Day | null;
  onSave: (list: TodoList) => void;
  saveError: Error | null;
};

export function TodayTodos({ list, today, onSave, saveError }: TodayTodosProps) {
  return (
    <DashboardCard
      area="todos"
      title="To-dos"
      icon="checklist"
      tone="green"
      more={{ href: "/schedule", label: "See all" }}
      scroll
    >
      <Content list={list} today={today} onSave={onSave} saveError={saveError} />
    </DashboardCard>
  );
}

function Content({ list, today, onSave, saveError }: TodayTodosProps) {
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());

  if (!list || !today) {
    return (
      <CardLoading>
        <Skeleton height="3rem" radius="md" />
        <Skeleton height="3rem" radius="md" />
        <Skeleton height="3rem" radius="md" />
      </CardLoading>
    );
  }

  if (list.todos.length === 0) {
    return (
      <CardEmpty>
        <Icon name="checklist" size="xl" color="greenDark" />
        <Text $weight="bold">No to-dos yet</Text>
        <Text $variant="small" $tone="muted">
          Add your tasks beside your schedule, then plan them on a day.
        </Text>
        <ButtonFace as={Link} href="/schedule">
          Add to-dos
        </ButtonFace>
      </CardEmpty>
    );
  }

  const todays = list.todos.filter((t) => t.day === today);
  const next = upcomingDays(today);
  const upcoming = next.flatMap((day) => list.todos.filter((t) => t.day === day));
  const noDay = list.todos.filter((t) => t.day === null).length;
  const picked = list.todos.filter((t) => ticked.has(t.id));

  const tick = (todo: Todo, on: boolean) =>
    setTicked((old) => {
      const set = new Set(old);
      if (on) set.add(todo.id);
      else set.delete(todo.id);
      return set;
    });
  const toHistory = (status: HistoryItem["status"]) => {
    const ids = new Set(picked.map((t) => t.id));
    const at = new Date().toISOString();
    onSave({
      ...list,
      todos: list.todos.filter((t) => !ids.has(t.id)),
      history: [
        ...picked.map((t) => ({
          ...t,
          done: status === "done" || t.done,
          status,
          at,
        })),
        ...(list.history ?? []),
      ].slice(0, TODOS.maxHistory),
    });
    setTicked(new Set());
  };

  const row = (todo: Todo, day?: Day) => (
    <Item key={todo.id} data-ticked={ticked.has(todo.id) || undefined}>
      <Checkbox label={todo.description} checked={ticked.has(todo.id)} onChange={(e) => tick(todo, e.target.checked)} />
      {day && <DayTag>{day === next[0] ? "Tomorrow" : DAYS[day].slice(0, 3)}</DayTag>}
    </Item>
  );

  return (
    <Scroll>
      <Section aria-labelledby="todos-today">
        <Text as="h3" id="todos-today" $variant="small" $tone="muted" $weight="heavy">
          Today · {todays.length} {todays.length === 1 ? "task" : "tasks"}
        </Text>
        {todays.length > 0 ? (
          <List>{todays.map((todo) => row(todo))}</List>
        ) : (
          <Text $variant="small" $weight="bold">
            Nothing planned for today. Enjoy!
          </Text>
        )}
      </Section>
      {upcoming.length > 0 && (
        <Section aria-labelledby="todos-upcoming">
          <Text as="h3" id="todos-upcoming" $variant="small" $tone="muted" $weight="heavy">
            Upcoming · {upcoming.length}
          </Text>
          <List>{upcoming.map((todo) => row(todo, todo.day ?? undefined))}</List>
        </Section>
      )}
      {noDay > 0 && (
        <Text $variant="small" $tone="muted" $weight="bold">
          +{noDay} with no day yet on your schedule
        </Text>
      )}
      {saveError && (
        <Problem role="alert" $variant="small" $weight="bold">
          Couldn't save your tasks. {errorMessage(saveError)}
        </Problem>
      )}
      {picked.length > 0 && (
        <SelectionBar
          count={picked.length}
          onFinish={() => toHistory("done")}
          onDelete={() => toHistory("deleted")}
          onClose={() => setTicked(new Set())}
        />
      )}
    </Scroll>
  );
}
