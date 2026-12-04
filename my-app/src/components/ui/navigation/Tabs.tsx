"use client";

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";

export type TabItem = {
  id: string;
  label: string;
  content: ReactNode;
};

type TabsProps = {
  label: string;
  items: TabItem[];
  defaultTab?: string;
};

const List = styled.div`
  display: flex;
  gap: 8px;
  padding: 4px 4px 12px;
  border-bottom: ${theme.border} solid ${theme.color.border};
  overflow-x: auto;
`;

const Tab = styled.button`
  flex-shrink: 0;
  min-height: 44px;
  padding: 8px 16px;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.muted};
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;

  &:hover {
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.ink};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-selected="true"] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
    box-shadow: 0 2px 0 ${theme.color.blue};
  }
`;

const Panel = styled.div`
  padding-top: 16px;

  &:focus-visible {
    outline: 3px solid ${theme.color.blueTint};
    outline-offset: 4px;
    border-radius: ${theme.radius.sm};
  }
`;

export function Tabs({ label, items, defaultTab }: TabsProps) {
  const baseId = useId();
  const [active, setActive] = useState(defaultTab ?? items[0]?.id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const i = items.findIndex((item) => item.id === active);
    const last = items.length - 1;
    const keys: Record<string, number> = {
      ArrowRight: i === last ? 0 : i + 1,
      ArrowLeft: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    };
    const next = keys[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(items[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div>
      <List role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {items.map((item, i) => {
          const selected = item.id === active;
          return (
            <Tab
              key={item.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(item.id)}
            >
              {item.label}
            </Tab>
          );
        })}
      </List>
      {items.map((item) => (
        <Panel
          key={item.id}
          role="tabpanel"
          id={`${baseId}-panel-${item.id}`}
          aria-labelledby={`${baseId}-tab-${item.id}`}
          tabIndex={0}
          hidden={item.id !== active}
        >
          {item.content}
        </Panel>
      ))}
    </div>
  );
}
