import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";

export type View = "schedule" | "todos";

const Switch = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 0.25rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  box-shadow: 0 2px 0 ${theme.color.border};
  background: ${theme.color.surfaceAlt};

  &::before {
    position: absolute;
    top: 0.25rem;
    bottom: 0.25rem;
    left: 0.25rem;
    width: calc(50% - 0.25rem);
    border-radius: ${theme.radius.pill};
    box-shadow: 0 2px 0 ${theme.color.blueEdge};
    background: ${theme.color.blueDark};
    content: "";
    transition: translate 300ms cubic-bezier(0.3, 1.4, 0.5, 1);
  }

  &[data-view="todos"]::before {
    translate: 100% 0;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      transition: none;
    }
  }
`;

const Choice = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  min-height: 2.75rem;
  padding: 0 0.5rem;
  border: 0;
  border-radius: ${theme.radius.pill};
  background: transparent;
  color: ${theme.color.ink};
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  white-space: nowrap;
  cursor: pointer;
  transition: color 200ms ease;

  &[aria-pressed="true"] {
    color: ${theme.color.surface};
  }

  &[aria-pressed="false"]:hover {
    color: ${theme.color.blueDark};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  > span:first-child {
    display: none;
  }

  @media (min-width: 30rem) {
    padding: 0 0.75rem;

    > span:first-child {
      display: inline-block;
    }
  }

  @media (min-width: 48rem) {
    min-width: 9rem;
    padding: 0 1.25rem;
    font-size: ${theme.text.body};
  }
`;

const Bubble = styled.span`
  display: grid;
  place-items: center;
  min-width: 1.5rem;
  height: 1.5rem;
  padding: 0 0.375rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.gold};
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

type Props = {
  view: View;
  onChange: (view: View) => void;
  left: number;
};

export function ViewSwitch({ view, onChange, left }: Props) {
  const [slot, setSlot] = useState<Element | null>(null);
  useEffect(() => setSlot(document.getElementById("page-actions")), []);
  if (!slot) return null;

  return createPortal(
    <Switch role="group" aria-label="Show" data-view={view}>
      <Choice type="button" aria-pressed={view === "schedule"} onClick={() => onChange("schedule")}>
        <Icon name="calendar_month" size="sm" />
        Classes
      </Choice>
      <Choice type="button" aria-pressed={view === "todos"} onClick={() => onChange("todos")}>
        <Icon name="checklist" size="sm" />
        To do
        {left > 0 && <Bubble aria-label={`${left} left`}>{left}</Bubble>}
      </Choice>
    </Switch>,
    slot,
  );
}
