import type { CSSProperties } from "react";
import styled, { keyframes } from "styled-components";
import { Checkbox } from "@/components/ui/forms/Checkbox";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import type { Column, useBoardDrag } from "../_hooks/useBoardDrag";
import type { Todo, TodoCategory } from "../_hooks/useTodos";
import { colorVars } from "./subjectColors";
import { categoryOf } from "./todoColors";

const lift = keyframes`
  from {
    rotate: 0deg;
    scale: 1;
    box-shadow: 0 2px 0 ${theme.color.border};
  }
`;

const Card = styled.li`
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 0.125rem;
  margin: 0;
  padding: 0.25rem 0.5rem 0.375rem 0.125rem;
  border: ${theme.border} solid ${theme.color.border};
  border-left: 0.375rem solid var(--line);
  border-radius: ${theme.radius.md};
  box-shadow: 0 2px 0 ${theme.color.border};
  background: ${theme.color.surface};
  list-style: none;
  transition:
    background-color 150ms ease,
    border-color 150ms ease;

  &[data-done] {
    border-left-color: ${theme.color.border};
    box-shadow: none;
    background: ${theme.color.surfaceAlt};
  }

  &[data-selected] {
    border-color: ${theme.color.blueDark};
    border-left-color: var(--line);
    box-shadow: 0 2px 0 ${theme.color.blueEdge};
    background: ${theme.color.blueTint};
  }

  &[data-slot] {
    visibility: hidden;
  }

  &[data-ghost] {
    box-shadow: 0 0.75rem 1.5rem color-mix(in srgb, ${theme.color.ink} 25%, transparent);
    rotate: -2deg;
    scale: 1.04;
    cursor: grabbing;
    animation: ${lift} 160ms ease-out;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &[data-ghost] {
      animation: none;
    }
  }
`;

const Grip = styled.button`
  display: grid;
  flex: none;
  place-items: center;
  width: 1.5rem;
  height: 2.75rem;
  padding: 0;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.muted};
  cursor: grab;
  touch-action: none;

  &:hover {
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.ink};
  }

  &:active {
    cursor: grabbing;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }
`;

const Body = styled.div`
  display: grid;
  flex: 1;
  gap: 0.25rem;
  min-width: 0;
  padding-top: 0.375rem;
`;

const Tag = styled.span`
  justify-self: start;
  max-width: 100%;
  overflow: hidden;
  padding: 0 0.5rem;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: var(--text);
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Title = styled.div`
  > div {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.5rem;
    align-items: start;
  }

  > div > input {
    order: 2;
  }

  label {
    display: -webkit-box;
    overflow: hidden;
    overflow-wrap: break-word;
    hyphens: auto;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
    font-size: ${theme.text.small};
  }

  &[data-done] label {
    color: ${theme.color.muted};
    text-decoration: line-through;
  }
`;

type Props = {
  todo: Todo;
  column: Column;
  categories: TodoCategory[];
  grip: ReturnType<ReturnType<typeof useBoardDrag>>;
  selected: boolean;
  onSelect: (selected: boolean) => void;
};

export function TodoItem({ todo, categories, grip, selected, onSelect }: Props) {
  const { category, color } = categoryOf(categories, todo.categoryId);
  return (
    <Card
      data-card
      data-id={todo.id}
      data-done={todo.done || undefined}
      data-selected={selected || undefined}
      style={colorVars(color) as CSSProperties}
    >
      <Grip
        type="button"
        aria-label={`Move ${todo.description}`}
        aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
        title="Drag to another day (or ↑ ↓ ← →)"
        {...grip}
      >
        <Icon name="drag_indicator" size="sm" />
      </Grip>
      <Body>
        {category && <Tag>{category.name}</Tag>}
        <Title data-done={todo.done || undefined} title={todo.description}>
          <Checkbox label={todo.description} checked={selected} onChange={(e) => onSelect(e.target.checked)} />
        </Title>
      </Body>
    </Card>
  );
}
