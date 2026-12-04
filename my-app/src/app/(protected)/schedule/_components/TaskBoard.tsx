import { type CSSProperties, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Popover } from "@/components/ui/overlays/Popover";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { TODOS } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { COLUMNS, type Column, useBoardDrag } from "../_hooks/useBoardDrag";
import { useToday } from "../_hooks/useToday";
import { type HistoryItem, moveTask, type Todo, useSaveTodos, useTodos } from "../_hooks/useTodos";
import { BoardColumn } from "./BoardColumn";
import { HistoryDrawer } from "./HistoryDrawer";
import { SelectionBar } from "./SelectionBar";
import { colorVars } from "./subjectColors";
import { TaskConfirm } from "./TaskConfirm";
import { TodoCategories } from "./TodoCategories";
import { TodoModal } from "./TodoModal";
import { NO_CATEGORY, nextColor, TODO_COLORS } from "./todoColors";

const Side = styled.aside`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: ${theme.radius.md};
  background: ${theme.color.goldTint};

  @media (min-width: 64rem) {
    min-height: 0;
    overflow-y: auto;

    > :last-child {
      flex: 1 0 14rem;
    }
  }
`;

const Buttons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;

  > button {
    padding-inline: 0.75rem;
    white-space: nowrap;
  }
`;

const Main = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;

  @media (min-width: 64rem) {
    min-height: 0;
  }
`;

const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
`;

const pop = keyframes`
  from { transform: scale(0); }
  70% { transform: scale(1.25); }
  to { transform: scale(1); }
`;

const Filter = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 2.25rem;
  padding: 0 0.75rem;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  color: var(--text);
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  cursor: pointer;
  transition:
    background-color 150ms ease,
    box-shadow 150ms ease,
    transform 80ms ease;

  &[aria-pressed="true"] {
    box-shadow: 0 2px 0 var(--edge);
    background: var(--fill);

    > span {
      animation: ${pop} 200ms ease-out;
    }
  }

  &:active {
    transform: translateY(2px);
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    min-height: 2.75rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    > span {
      animation: none !important;
    }
  }
`;

const Columns = styled.div`
  display: grid;
  grid-auto-columns: minmax(15rem, 85%);
  grid-auto-flow: column;
  gap: 0 0.5rem;
  padding: 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  background: ${theme.color.surface};
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scroll-padding: 0.75rem;

  @media (min-width: 48rem) {
    grid-auto-columns: minmax(12rem, 1fr);
  }

  @media (min-width: 64rem) {
    flex: 1;
    grid-auto-columns: minmax(7.5rem, 1fr);
    grid-template-rows: minmax(0, 1fr);
    min-height: 0;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blue};
    outline-offset: 2px;
  }
`;

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

type FilterValue = string;

export function TaskBoard() {
  const todos = useTodos();
  const save = useSaveTodos();
  const list = todos.data?.todos ?? [];
  const categories = todos.data?.categories ?? [];
  const history = todos.data?.history ?? [];
  const today = useToday();
  const [filter, setFilter] = useState<FilterValue>("all");
  const [announce, setAnnounce] = useState("");

  const saveAll = (next: Todo[], nextCategories = categories, nextHistory?: HistoryItem[]) =>
    save.mutate({
      todos: next,
      categories: nextCategories,
      ...(nextHistory && { history: nextHistory }),
    });
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const picked = list.filter((t) => ticked.has(t.id));
  const tick = (todo: Todo, on: boolean) =>
    setTicked((old) => {
      const next = new Set(old);
      if (on) next.add(todo.id);
      else next.delete(todo.id);
      return next;
    });
  const untickAll = () => {
    setTicked(new Set());
    document.getElementById("todo-new")?.focus();
  };
  const toHistory = (tasks: Todo[], status: HistoryItem["status"]) => {
    const ids = new Set(tasks.map((t) => t.id));
    const at = new Date().toISOString();
    saveAll(
      list.filter((t) => !ids.has(t.id)),
      categories,
      [
        ...tasks.map((t) => ({
          ...t,
          done: status === "done" || t.done,
          status,
          at,
        })),
        ...history,
      ].slice(0, TODOS.maxHistory),
    );
  };
  const [forgetting, setForgetting] = useState<HistoryItem | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const grip = useBoardDrag({
    todos: list,
    move: (id, day, before) => saveAll(moveTask(list, id, day, before)),
    announce: setAnnounce,
  });

  const [adding, setAdding] = useState(false);
  const add = (categoryId: string | null, description: string) => {
    const task: Todo = {
      id: crypto.randomUUID(),
      categoryId,
      description,
      done: false,
      day: null,
    };
    saveAll(moveTask([...list, task], task.id, null, null));
    setAnnounce(`Added ${description} to No day yet.`);
  };

  const shown = (t: Todo) => filter === "all" || (filter === "none" ? t.categoryId === null : t.categoryId === filter);
  const tasksOf = (column: Column) => list.filter((t) => (t.day ?? "none") === column && shown(t));
  const days = COLUMNS.filter((c) => c !== "none");
  const column = (c: Column) => (
    <BoardColumn
      key={c}
      column={c}
      isToday={c === today}
      tasks={tasksOf(c)}
      categories={categories}
      grip={grip}
      selected={ticked}
      onSelect={tick}
    />
  );
  const filters = [
    { value: "all", name: "All", color: TODO_COLORS.blue },
    ...categories.map((c) => ({
      value: c.id,
      name: c.name,
      color: TODO_COLORS[c.color],
    })),
    { value: "none", name: "No category", color: NO_CATEGORY },
  ];

  return (
    <>
      <Side aria-label="New tasks">
        <Buttons>
          <Button id="todo-new" variant="create" onClick={() => setAdding(true)}>
            <Icon name="add" size="sm" />
            New task
          </Button>
          <Button variant="secondary" onClick={() => setShowHistory(true)}>
            <Icon name="undo" size="sm" />
            History
          </Button>
        </Buttons>
        {column("none")}
      </Side>
      <TodoModal
        open={adding}
        onClose={() => setAdding(false)}
        categories={categories}
        canAdd={list.length < TODOS.max}
        onAdd={add}
      />
      {picked.length > 0 && (
        <SelectionBar
          count={picked.length}
          onFinish={() => {
            toHistory(picked, "done");
            setAnnounce(`Finished ${picked.length} ${picked.length === 1 ? "task" : "tasks"}. They're in History.`);
            untickAll();
          }}
          onDelete={() => {
            toHistory(picked, "deleted");
            setAnnounce(`Deleted ${picked.length} ${picked.length === 1 ? "task" : "tasks"}. They're in History.`);
            untickAll();
          }}
          onClose={untickAll}
        />
      )}
      <HistoryDrawer
        open={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        categories={categories}
        onRestore={(item) => {
          const { status: _status, at: _at, ...task } = item;
          const restored: Todo = {
            ...task,
            done: false,
            categoryId: categories.some((c) => c.id === task.categoryId) ? task.categoryId : null,
          };
          saveAll(
            moveTask([...list, restored], restored.id, restored.day, null),
            categories,
            history.filter((h) => h.id !== item.id),
          );
          setAnnounce(`Restored ${item.description}.`);
        }}
        onForget={setForgetting}
      />
      <TaskConfirm
        open={forgetting !== null}
        title="Delete forever?"
        description={`${forgetting?.description ?? ""}. You can't get it back.`}
        confirm="Delete forever"
        variant="delete"
        onConfirm={() => {
          if (!forgetting) return;
          saveAll(
            list,
            categories,
            history.filter((h) => h.id !== forgetting.id),
          );
          setAnnounce(`Deleted ${forgetting.description} forever.`);
        }}
        onClose={() => setForgetting(null)}
      />

      <Main>
        <Filters role="group" aria-label="Show tasks by category">
          {filters.map((f) => (
            <Filter
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              style={colorVars(f.color) as CSSProperties}
              onClick={() => setFilter(f.value)}
            >
              {filter === f.value && <Icon name="check" size="sm" />}
              {f.name}
            </Filter>
          ))}
          <Popover label={`Categories (${categories.length})`} title="Your categories">
            <TodoCategories
              categories={categories}
              onAdd={(name) => {
                saveAll(list, [
                  ...categories,
                  {
                    id: crypto.randomUUID(),
                    name,
                    color: nextColor(categories),
                  },
                ]);
                setAnnounce(`Added category ${name}.`);
              }}
              onDelete={(category) => {
                saveAll(
                  list.map((t) => (t.categoryId === category.id ? { ...t, categoryId: null } : t)),
                  categories.filter((c) => c.id !== category.id),
                );
                if (filter === category.id) setFilter("all");
                setAnnounce(`Deleted category ${category.name}. Its tasks have no category now.`);
              }}
            />
          </Popover>
        </Filters>
        {todos.isPending && <Text $tone="muted">Loading your tasks…</Text>}
        {todos.error && (
          <Problem role="alert" $weight="bold">
            Couldn't load your tasks. {errorMessage(todos.error)}
          </Problem>
        )}
        {save.error && (
          <Problem role="alert" $variant="small" $weight="bold">
            Couldn't save your tasks. {errorMessage(save.error)}
          </Problem>
        )}
        <Columns data-board tabIndex={0} role="region" aria-label="Tasks by day">
          {days.map(column)}
        </Columns>
      </Main>
      <VisuallyHidden role="status">{announce}</VisuallyHidden>
    </>
  );
}
