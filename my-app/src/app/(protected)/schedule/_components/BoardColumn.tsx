import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { Column, useBoardDrag } from "../_hooks/useBoardDrag";
import type { Todo, TodoCategory } from "../_hooks/useTodos";
import { DAYS } from "../schema";
import { TodoItem } from "./TodoItem";

const Day = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-height: 0;
  scroll-snap-align: start;
`;

const Head = styled.div`
  display: flex;
  justify-content: center;
`;

const Sticker = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.25rem 0.375rem;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0.25rem 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 2px 0 ${theme.color.border};
  background: ${theme.color.surface};
  color: ${theme.color.ink};

  ${Day}[data-today] & {
    border-color: ${theme.color.blueDark};
    box-shadow: 0 2px 0 ${theme.color.blueEdge};
    background: ${theme.color.blueDark};
    color: ${theme.color.surface};
  }

  ${Day}[data-none] & {
    border-color: ${theme.color.gold};
    box-shadow: 0 2px 0 ${theme.color.goldDark};
    background: ${theme.color.goldTint};
  }
`;

const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.125rem;
  padding: 0 0.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.gold};
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

const Band = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 6rem;
  padding: 0.375rem;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.surfaceAlt};

  ${Day}[data-today] & {
    background: ${theme.color.blueTint};
  }

  ${Day}[data-none] & {
    background: ${theme.color.goldTint};
  }

  html[data-todo-drag] & {
    border-color: ${theme.color.border};
    border-style: dashed;
  }

  ${Day}[data-drop-over] & {
    border-color: ${theme.color.blueDark};
    background: ${theme.color.blueTint};
  }

  @media (min-width: 64rem) {
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
  }
`;

const Cards = styled.ul`
  display: grid;
  align-content: start;
  gap: 0.5rem;
  margin: 0;
  padding: 0 0 0.25rem;
  list-style: none;
  transition: padding-bottom 200ms cubic-bezier(0.2, 0.8, 0.2, 1);

  ${Day}[data-drop-end] & {
    padding-bottom: calc(var(--gap) + 0.25rem);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Empty = styled(Text)`
  margin: auto 0;
  padding: 0.5rem 0;
  text-align: center;
`;

type Props = {
  column: Column;
  isToday: boolean;
  tasks: Todo[];
  categories: TodoCategory[];
  grip: ReturnType<typeof useBoardDrag>;
  selected: ReadonlySet<string>;
  onSelect: (todo: Todo, selected: boolean) => void;
};

export function BoardColumn({ column, isToday, tasks, categories, grip, selected, onSelect }: Props) {
  const name = column === "none" ? "No day yet" : DAYS[column];
  return (
    <Day
      data-board-day={column}
      data-today={isToday || undefined}
      data-none={column === "none" || undefined}
      aria-labelledby={`board-${column}`}
    >
      <Head>
        <Sticker>
          <Text as="h3" id={`board-${column}`} $variant="body" $weight="heavy">
            {name}
          </Text>
          {isToday && (
            <Tag>
              <Icon name="star" size="sm" filled />
              Today
            </Tag>
          )}
        </Sticker>
      </Head>
      <Band>
        {tasks.length === 0 ? (
          <Empty $variant="small" $tone="muted">
            {column === "none" ? "New tasks land here. Drag them onto a day." : "Free day. Drop a task here"}
          </Empty>
        ) : (
          <Cards aria-label={`Tasks for ${name}`}>
            {tasks.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                column={column}
                categories={categories}
                grip={grip(todo, column, tasks)}
                selected={selected.has(todo.id)}
                onSelect={(on) => onSelect(todo, on)}
              />
            ))}
          </Cards>
        )}
      </Band>
    </Day>
  );
}
