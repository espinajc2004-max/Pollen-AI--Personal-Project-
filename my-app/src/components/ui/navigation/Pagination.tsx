"use client";

import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";

const EDGE_BUTTONS_FROM = 5;

export function pageItems(page: number, pageCount: number): (number | "…")[] {
  const keep = [1, pageCount, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pageCount);
  const pages = [...new Set(keep)].sort((a, b) => a - b);
  const items: (number | "…")[] = [];
  for (const p of pages) {
    const prev = items.at(-1);
    if (typeof prev === "number" && p - prev === 2) items.push(prev + 1);
    else if (typeof prev === "number" && p - prev > 2) items.push("…");
    items.push(p);
  }
  return items;
}

const List = styled.ul`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    margin: 0;
  }

  li[data-status] {
    display: none;
    padding: 0 4px;
    color: ${theme.color.muted};
    font-weight: ${theme.weight.bold};
    white-space: nowrap;
  }

  @media (max-width: 480px) {
    li[data-page]:not([data-current]),
    li[data-gap] {
      display: none;
    }

    li[data-status] {
      display: block;
    }
  }
`;

const PageButton = styled.button`
  display: grid;
  place-items: center;
  min-width: 40px;
  height: 40px;
  padding: 0 8px;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.ink};
  font: inherit;
  font-size: ${theme.text.body};
  font-weight: ${theme.weight.heavy};
  font-variant-numeric: tabular-nums;
  cursor: pointer;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-current="page"] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
    box-shadow: 0 2px 0 ${theme.color.blue};
    cursor: default;
  }
`;

const StepButton = styled.button`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  color: ${theme.color.blueDark};
  box-shadow: 0 3px 0 ${theme.color.border};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${theme.color.surfaceAlt};
  }

  &:active:not(:disabled) {
    transform: translateY(3px);
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &:disabled {
    border-color: ${theme.color.disabled};
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.muted};
    box-shadow: none;
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const Gap = styled.span`
  display: grid;
  place-items: center;
  min-width: 32px;
  height: 40px;
  color: ${theme.color.muted};
  font-weight: ${theme.weight.heavy};
`;

const chevrons = {
  prev: "chevron_left",
  next: "chevron_right",
  first: "keyboard_double_arrow_left",
  last: "keyboard_double_arrow_right",
} as const;

const Chevron = ({ to }: { to: keyof typeof chevrons }) => <Icon name={chevrons[to]} size="sm" />;

type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  label?: string;
};

export function Pagination({ page, pageCount, onPageChange, label = "Pagination" }: PaginationProps) {
  if (pageCount <= 1) return null;
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);
  const go = (p: number) => {
    if (p !== current) onPageChange(p);
  };

  const edges = pageCount > EDGE_BUTTONS_FROM;

  return (
    <nav aria-label={label}>
      <List>
        {edges && (
          <li>
            <StepButton type="button" aria-label="First page" disabled={current === 1} onClick={() => go(1)}>
              <Chevron to="first" />
            </StepButton>
          </li>
        )}
        <li>
          <StepButton type="button" aria-label="Previous page" disabled={current === 1} onClick={() => go(current - 1)}>
            <Chevron to="prev" />
          </StepButton>
        </li>
        {pageItems(current, pageCount).map((item, i) =>
          item === "…" ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: the two gaps only differ by position
            <li key={`gap-${i}`} data-gap="" aria-hidden="true">
              <Gap>…</Gap>
            </li>
          ) : (
            <li key={item} data-page="" data-current={item === current ? "" : undefined}>
              <PageButton
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === current ? "page" : undefined}
                onClick={() => go(item)}
              >
                {item}
              </PageButton>
            </li>
          ),
        )}
        <li data-status="" aria-hidden="true">
          of {pageCount}
        </li>
        <li>
          <StepButton
            type="button"
            aria-label="Next page"
            disabled={current === pageCount}
            onClick={() => go(current + 1)}
          >
            <Chevron to="next" />
          </StepButton>
        </li>
        {edges && (
          <li>
            <StepButton
              type="button"
              aria-label="Last page"
              disabled={current === pageCount}
              onClick={() => go(pageCount)}
            >
              <Chevron to="last" />
            </StepButton>
          </li>
        )}
      </List>
    </nav>
  );
}
