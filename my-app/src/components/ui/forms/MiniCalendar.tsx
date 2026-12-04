"use client";

import { type KeyboardEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { addDaysISO, fullDate, inRange, parseISO, shortMonth, toISO } from "@/lib/dates";
import { theme } from "@/lib/theme";
import { Field, type FieldProps } from "./Field";

const noSubscribe = () => () => {};
const browserToday = () => toISO(new Date());
const serverToday = () => "";

const Strip = styled.div`
  position: relative;
  display: inline-flex;
  justify-self: start;
  min-width: 0;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 8px;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

  &[aria-invalid="true"] {
    border-color: ${theme.color.pink};
    background: ${theme.color.pinkTint};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.pinkDark};
  }

  &[data-disabled] {
    border-color: ${theme.color.disabled};
    background: ${theme.color.surfaceAlt};
    box-shadow: none;
  }

  @media (max-width: 480px) {
    gap: 4px;
    padding: 6px;
  }
`;

const Days = styled.div`
  display: flex;
  gap: 4px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: thin;

  @media (max-width: 480px) {
    gap: 2px;
  }
`;

const NavButton = styled.button`
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  box-shadow: 0 3px 0 ${theme.color.border};
  color: ${theme.color.ink};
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
    box-shadow: none;
    color: ${theme.color.muted};
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (max-width: 480px) {
    width: 36px;
    height: 36px;
  }
`;

const Day = styled.button`
  display: grid;
  justify-items: center;
  flex: none;
  min-width: clamp(44px, 11.5vw, 52px);
  padding: 6px 4px;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.ink};
  font: inherit;
  cursor: pointer;

  & > span:first-child {
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.bold};
  }

  & > span:last-child {
    font-size: ${theme.text.h4};
    font-weight: ${theme.weight.heavy};
    line-height: ${theme.leading.tight};
  }

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-current="date"] {
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
  }

  &[aria-current="date"] > span:first-child {
    color: ${theme.color.blueDark};
  }

  &[aria-pressed="true"] {
    background: ${theme.color.blueDark};
    color: ${theme.color.surface};
  }

  &[aria-pressed="true"] > span:first-child {
    color: ${theme.color.surface};
  }

  &[aria-disabled="true"] {
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.muted};
    opacity: 0.55;
    cursor: not-allowed;
  }

  &:disabled,
  &:disabled:hover,
  &:disabled[aria-current="date"] {
    background: transparent;
    color: ${theme.color.muted};
    cursor: not-allowed;
  }

  &:disabled > span:first-child {
    color: ${theme.color.muted};
  }

  &:disabled[aria-pressed="true"] {
    background: ${theme.color.disabled};
  }

  &:disabled[aria-pressed="true"] > span:first-child {
    color: ${theme.color.muted};
  }
`;

const Placeholder = styled.span`
  flex: none;
  width: clamp(44px, 11.5vw, 52px);
  height: 56px;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.surfaceAlt};
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Chevron = ({ flip }: { flip?: boolean }) => <Icon name={flip ? "chevron_right" : "chevron_left"} size="sm" />;

type MiniCalendarProps = FieldProps & {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  startDate?: string;
  defaultStartDate?: string;
  onStartDateChange?: (startDate: string) => void;
  days?: number;
  min?: string;
  max?: string;
  name?: string;
  disabled?: boolean;
};

export function MiniCalendar({
  label,
  hint,
  error,
  id,
  value,
  defaultValue,
  onChange,
  startDate,
  defaultStartDate,
  onStartDateChange,
  days = 5,
  min,
  max,
  name,
  disabled,
}: MiniCalendarProps) {
  const today = useSyncExternalStore(noSubscribe, browserToday, serverToday);
  const [ownValue, setOwnValue] = useState(defaultValue ?? "");
  const current = value ?? ownValue;
  const [ownStart, setOwnStart] = useState(defaultStartDate ?? defaultValue ?? value ?? "");
  const [navigated, setNavigated] = useState(false);
  const valid = (iso?: string) => (parseISO(iso) ? iso : undefined);
  const start = valid(startDate) ?? valid(ownStart) ?? valid(today) ?? "";

  const [focusISO, setFocusISO] = useState<string>();
  const moveFocus = useRef(false);
  const daysRef = useRef<HTMLDivElement>(null);

  const visible = start ? Array.from({ length: days }, (_, i) => addDaysISO(start, i)) : [];
  const first = visible[0];
  const last = visible[visible.length - 1];
  const prevBlocked = !start || Boolean(min && start <= min);
  const nextBlocked = !start || Boolean(max && last >= max);

  const tabStop = [focusISO, current, today].find((iso) => iso && visible.includes(iso)) ?? first;

  useEffect(() => {
    if (!moveFocus.current || !focusISO) return;
    moveFocus.current = false;
    daysRef.current?.querySelector<HTMLButtonElement>(`[data-iso="${focusISO}"]`)?.focus();
  });

  function setStart(next: string) {
    setOwnStart(next);
    setNavigated(true);
    onStartDateChange?.(next);
  }

  function choose(iso: string) {
    if (disabled || !inRange(iso, min, max)) return;
    setOwnValue(iso);
    onChange?.(iso);
  }

  function goTo(iso: string) {
    if (!inRange(iso, min, max) && !visible.includes(iso)) return;
    if (iso < first) setStart(addDaysISO(start, -days));
    if (iso > last) setStart(addDaysISO(start, days));
    moveFocus.current = true;
    setFocusISO(iso);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, iso: string) {
    const target = {
      ArrowLeft: addDaysISO(iso, -1),
      ArrowRight: addDaysISO(iso, 1),
      PageUp: addDaysISO(iso, -days),
      PageDown: addDaysISO(iso, days),
      Home: first,
      End: last,
    }[e.key];
    if (!target) return;
    e.preventDefault();
    goTo(target);
  }

  const rangeText =
    navigated && first
      ? `Showing ${fullDate.format(parseISO(first) as Date)} to ${fullDate.format(parseISO(last) as Date)}`
      : "";

  return (
    <Field label={label} hint={hint} error={error} id={id} group>
      {(a11y) => (
        <Strip role="group" {...a11y} data-disabled={disabled ? "" : undefined}>
          <NavButton
            type="button"
            aria-label={`Previous ${days} days`}
            disabled={disabled || prevBlocked}
            onClick={() => setStart(addDaysISO(start, -days))}
          >
            <Chevron />
          </NavButton>

          <Days ref={daysRef}>
            {visible.length === 0
              ? Array.from({ length: days }, (_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: identical placeholders that never reorder
                  <Placeholder key={i} aria-hidden="true" />
                ))
              : visible.map((iso) => {
                  const date = parseISO(iso) as Date;
                  const outside = !inRange(iso, min, max);
                  return (
                    <Day
                      key={iso}
                      type="button"
                      data-iso={iso}
                      aria-label={fullDate.format(date)}
                      aria-pressed={iso === current}
                      aria-current={iso === today ? "date" : undefined}
                      aria-disabled={outside || undefined}
                      tabIndex={iso === tabStop ? 0 : -1}
                      disabled={disabled}
                      onClick={() => choose(iso)}
                      onFocus={() => setFocusISO(iso)}
                      onKeyDown={(e) => handleKeyDown(e, iso)}
                    >
                      <span aria-hidden="true">{shortMonth.format(date)}</span>
                      <span aria-hidden="true">{date.getDate()}</span>
                    </Day>
                  );
                })}
          </Days>

          <NavButton
            type="button"
            aria-label={`Next ${days} days`}
            disabled={disabled || nextBlocked}
            onClick={() => setStart(addDaysISO(start, days))}
          >
            <Chevron flip />
          </NavButton>

          <VisuallyHidden aria-live="polite">{rangeText}</VisuallyHidden>
          {name && <input type="hidden" name={name} value={current} />}
        </Strip>
      )}
    </Field>
  );
}
