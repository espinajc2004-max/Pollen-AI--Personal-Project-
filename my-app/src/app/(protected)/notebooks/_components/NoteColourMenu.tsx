"use client";

import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { NOTEBOOKS } from "@/lib/constants";
import { theme } from "@/lib/theme";
import type { NotebookColor } from "../_hooks/useNotebooks";
import { notebookVars } from "./notebookColors";

const Menu = styled.div`
  width: max-content;
  padding: 0.5rem;
  border: 1px solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 0.5rem 1.5rem color-mix(in srgb, ${theme.color.ink} 15%, transparent);

  &:popover-open {
    display: grid;
    grid-template-columns: repeat(6, auto);
    gap: 0.375rem;
  }

  @supports (position-area: bottom) {
    inset: auto;
    margin: 0.25rem 0;
    position-area: bottom span-left;
    position-try-fallbacks: flip-block, flip-inline;
  }
`;

const Swatch = styled.button`
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  border: 2px solid ${theme.color.surface};
  border-radius: 50%;
  background: var(--nb-fill);
  box-shadow: 0 0 0 1px ${theme.color.border};
  color: var(--nb-icon);
  cursor: pointer;

  &[data-none] {
    background: ${theme.color.surface};
    color: ${theme.color.muted};
  }

  &:hover,
  &[aria-pressed="true"] {
    box-shadow: 0 0 0 2px var(--nb-edge, ${theme.color.ink});
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    width: 2.75rem;
    height: 2.75rem;
  }
`;

type Props = {
  id: string;
  anchor: string;
  label: string;
  color: NotebookColor | null;
  onPick: (color: NotebookColor | null) => void;
};

export function NoteColourMenu({ id, anchor, label, color, onPick }: Props) {
  return (
    <Menu id={id} popover="auto" role="group" aria-label={label} style={{ positionAnchor: anchor }}>
      {[["", "No colour"] as const, ...NOTEBOOKS.colors].map(([value, name]) => {
        const current = (color ?? "") === value;
        return (
          <Swatch
            key={value}
            type="button"
            data-none={value ? undefined : ""}
            style={value ? notebookVars(value) : undefined}
            aria-label={name}
            title={name}
            aria-pressed={current}
            onClick={(e) => {
              e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
              onPick(value || null);
            }}
          >
            {current ? <Icon name="check" size="sm" /> : !value && <Icon name="close" size="sm" />}
          </Swatch>
        );
      })}
    </Menu>
  );
}
