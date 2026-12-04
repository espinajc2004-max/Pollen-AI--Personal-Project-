"use client";

import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { controlStyles, Field, type FieldProps } from "./Field";

const LOCALE = "en-US";
const fieldFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium" });
const monthFormat = new Intl.DateTimeFormat(LOCALE, {
  month: "long",
  year: "numeric",
});
const fullFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: "full" });
const WEEKDAYS = [
  ["Su", "Sunday"],
  ["Mo", "Monday"],
  ["Tu", "Tuesday"],
  ["We", "Wednesday"],
  ["Th", "Thursday"],
  ["Fr", "Friday"],
  ["Sa", "Saturday"],
];

const pad = (n: number) => String(n).padStart(2, "0");
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function addMonths(d: Date, n: number) {
  const lastDay = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), lastDay));
}

function parseISO(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 ? date : null;
}

function monthGrid(view: Date) {
  const y = view.getFullYear();
  const m = view.getMonth();
  const offset = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, i) => {
    const day = i - offset + 1;
    return day >= 1 && day <= days ? new Date(y, m, day) : null;
  });
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

const Trigger = styled.button`
  ${controlStyles}
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  cursor: pointer;

  & > span:last-child {
    color: ${theme.color.muted};
  }

  &[data-empty] > span:first-child {
    color: ${theme.color.muted};
    font-weight: ${theme.weight.regular};
  }

  &[data-open] {
    border-color: ${theme.color.blue};
    background-color: ${theme.color.surface};
  }

  &[data-open] > span:last-child {
    color: ${theme.color.blue};
  }
`;

const Panel = styled.div`
  width: min(336px, calc(100vw - 32px));
  padding: 16px;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

  @supports (position-area: bottom) {
    position: absolute;
    inset: auto;
    margin: 8px 0;
    position-area: bottom span-right;
    position-try-fallbacks: flip-inline;
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
`;

const MonthTitle = styled.p`
  font-weight: ${theme.weight.heavy};
`;

const NavButton = styled.button`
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

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:active {
    transform: translateY(3px);
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }
`;

const Grid = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 2px;
  table-layout: fixed;

  th {
    padding-bottom: 4px;
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.heavy};
    text-align: center;
  }

  td {
    padding: 0;
  }
`;

const Day = styled.button`
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 1;
  max-height: 40px;
  padding: 0;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.ink};
  font: inherit;
  font-weight: ${theme.weight.bold};
  cursor: pointer;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 1px;
  }

  &[aria-current="date"] {
    border-color: ${theme.color.blue};
    color: ${theme.color.blueDark};
  }

  &[data-selected] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blue};
    color: ${theme.color.surface};
    font-size: ${theme.text.lead};
    font-weight: ${theme.weight.heavy};
    box-shadow: 0 3px 0 ${theme.color.blueDark};
  }

  &[aria-disabled="true"],
  &[aria-disabled="true"]:hover {
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.muted};
    font-weight: ${theme.weight.regular};
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const Footer = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 12px;
  border-top: ${theme.border} solid ${theme.color.border};
`;

const TextButton = styled.button`
  min-height: 40px;
  padding: 0 12px;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.blueDark};
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;

  &:hover {
    background: ${theme.color.blueTint};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &:disabled {
    color: ${theme.color.muted};
    background: transparent;
    cursor: not-allowed;
  }
`;

const Chevron = ({ flip }: { flip?: boolean }) => <Icon name={flip ? "chevron_right" : "chevron_left"} size="sm" />;

type DatePickerProps = FieldProps & {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  placeholder?: string;
};

export function DatePicker({
  label,
  hint,
  error,
  id,
  name,
  value,
  defaultValue = "",
  onChange,
  min,
  max,
  disabled,
  placeholder = "Pick a date",
}: DatePickerProps) {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const current = value ?? ownValue;
  const selected = parseISO(current);

  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState<Date | null>(null);
  const [todayISO, setTodayISO] = useState("");
  const focusDay = useRef(false);

  const panelId = useId();
  const anchor = `--date-${panelId.replace(/[^\w-]/g, "")}`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLTableElement>(null);

  useEffect(() => {
    if (!open || !focusDay.current) return;
    focusDay.current = false;
    const bottom = panelRef.current?.getBoundingClientRect().bottom ?? 0;
    if (bottom > window.innerHeight) window.scrollBy({ top: bottom - window.innerHeight + 16 });
    gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus({ preventScroll: true });
  });

  const inRange = (iso: string) => (!min || iso >= min) && (!max || iso <= max);

  function choose(iso: string) {
    if (value === undefined) setOwnValue(iso);
    onChange?.(iso);
    panelRef.current?.hidePopover();
    triggerRef.current?.focus();
  }

  function onToggle() {
    const isOpen = panelRef.current?.matches(":popover-open") ?? false;
    setOpen(isOpen);
    if (isOpen) {
      const now = new Date();
      focusDay.current = true;
      setTodayISO(toISO(now));
      setFocused(selected ?? now);
    }
  }

  function onGridKeyDown(e: KeyboardEvent<HTMLTableElement>) {
    if (!focused) return;
    const year = e.shiftKey ? 12 : 1;
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -focused.getDay()),
      End: () => addDays(focused, 6 - focused.getDay()),
      PageUp: () => addMonths(focused, -year),
      PageDown: () => addMonths(focused, year),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    focusDay.current = true;
    setFocused(move());
  }

  const display = selected ? fieldFormat.format(selected) : null;
  const focusedISO = focused ? toISO(focused) : "";

  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(a11y) => (
        <>
          <Trigger
            {...a11y}
            ref={triggerRef}
            type="button"
            popoverTarget={panelId}
            aria-haspopup="dialog"
            aria-label={`${label}, ${display ?? "no date chosen"}`}
            disabled={disabled}
            data-empty={display ? undefined : ""}
            data-open={open ? "" : undefined}
            style={{ anchorName: anchor }}
          >
            <span>{display ?? placeholder}</span>
            <Icon name="calendar_month" size="sm" filled={open} />
          </Trigger>
          {name && <input type="hidden" name={name} value={current} />}

          <Panel
            ref={panelRef}
            id={panelId}
            popover="auto"
            role="dialog"
            aria-label={`Choose ${label}`}
            onToggle={onToggle}
            style={{ positionAnchor: anchor }}
          >
            {open && focused && (
              <>
                <Header>
                  <NavButton
                    type="button"
                    aria-label="Previous month"
                    onClick={() => setFocused(addMonths(focused, -1))}
                  >
                    <Chevron />
                  </NavButton>
                  <MonthTitle aria-live="polite">{monthFormat.format(focused)}</MonthTitle>
                  <NavButton type="button" aria-label="Next month" onClick={() => setFocused(addMonths(focused, 1))}>
                    <Chevron flip />
                  </NavButton>
                </Header>

                <Grid ref={gridRef} onKeyDown={onGridKeyDown}>
                  <thead>
                    <tr>
                      {WEEKDAYS.map(([short, long]) => (
                        <th key={long} scope="col" abbr={long}>
                          {short}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {monthGrid(focused).map((week) => (
                      <tr key={toISO(week.find(Boolean) as Date)}>
                        {week.map((day, i) => {
                          // biome-ignore lint/suspicious/noArrayIndexKey: empty cells only differ by position
                          if (!day) return <td key={`empty-${i}`} />;
                          const iso = toISO(day);
                          const allowed = inRange(iso);
                          return (
                            <td key={iso}>
                              <Day
                                type="button"
                                tabIndex={iso === focusedISO ? 0 : -1}
                                aria-label={`${fullFormat.format(day)}${iso === current ? ", selected" : ""}`}
                                data-selected={iso === current ? "" : undefined}
                                aria-current={iso === todayISO ? "date" : undefined}
                                aria-disabled={allowed ? undefined : true}
                                onClick={() => {
                                  setFocused(day);
                                  if (allowed) choose(iso);
                                }}
                              >
                                {day.getDate()}
                              </Day>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </Grid>

                <Footer>
                  <TextButton type="button" disabled={!current} onClick={() => choose("")}>
                    Clear
                  </TextButton>
                  <TextButton type="button" disabled={!inRange(todayISO)} onClick={() => choose(todayISO)}>
                    Today
                  </TextButton>
                </Footer>
              </>
            )}
          </Panel>
        </>
      )}
    </Field>
  );
}
