"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import styled, { keyframes } from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";

export type ToastVariant = "success" | "error" | "warning";

export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export type ToastOptions = {
  position?: ToastPosition;
  duration?: number;
};

type ToastItem = ToastOptions & {
  id: number;
  variant: ToastVariant;
  title: string;
  message?: string;
  leaving?: boolean;
};

const POSITIONS: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const MAX_VISIBLE = 3;
const DURATION_MS = 3000;

let items: ToastItem[] = [];
let nextId = 0;
const listeners = new Set<() => void>();
const none: ToastItem[] = [];

function emit(next: ToastItem[]) {
  items = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function show(variant: ToastVariant, title: string, message?: string, options?: ToastOptions) {
  nextId += 1;
  const next = [...items, { ...options, id: nextId, variant, title, message }];
  const extra = new Set(
    next
      .filter((item) => !item.leaving)
      .slice(0, -MAX_VISIBLE)
      .map((item) => item.id),
  );
  emit(next.map((item) => (extra.has(item.id) ? { ...item, leaving: true } : item)));
  return nextId;
}

function dismiss(id: number) {
  emit(items.map((item) => (item.id === id ? { ...item, leaving: true } : item)));
}

function remove(id: number) {
  emit(items.filter((item) => item.id !== id));
}

export const toast = {
  success: (title: string, message?: string, options?: ToastOptions) => show("success", title, message, options),
  error: (title: string, message?: string, options?: ToastOptions) => show("error", title, message, options),
  warning: (title: string, message?: string, options?: ToastOptions) => show("warning", title, message, options),
  dismiss,
};

const icons: Record<ToastVariant, { name: IconName; label: string }> = {
  success: { name: "check", label: "Success" },
  error: { name: "close", label: "Error" },
  warning: { name: "priority_high", label: "Warning" },
};

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translate(var(--from-x), var(--from-y));
  }
`;

const slideOut = keyframes`
  to {
    opacity: 0;
    transform: translate(var(--from-x), var(--from-y)) scale(0.96);
  }
`;

const Stack = styled.ol`
  --from-x: 0px;
  --from-y: 16px;

  position: fixed;
  z-index: 1000;
  display: grid;
  gap: 12px;
  width: min(420px, calc(100% - 32px));
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;

  &[data-position^="top"] {
    top: 24px;
    --from-y: -16px;
  }

  &[data-position^="bottom"] {
    bottom: 24px;
  }

  &[data-position$="left"] {
    left: 16px;
    --from-x: -24px;
    --from-y: 0px;
  }

  &[data-position$="right"] {
    right: 16px;
    --from-x: 24px;
    --from-y: 0px;
  }

  &[data-position$="center"] {
    left: 0;
    right: 0;
    margin-inline: auto;
  }

  @media (prefers-reduced-motion: reduce) {
    --from-x: 0px !important;
    --from-y: 0px !important;
  }
`;

const Card = styled.li`
  --tint: ${theme.color.blueTint};
  --line: ${theme.color.blue};
  --edge: ${theme.color.blueDark};
  --title: ${theme.color.blueDark};
  --icon-bg: ${theme.color.blue};
  --icon-fg: ${theme.color.surface};

  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
  margin: 0;
  padding: 12px 12px 12px 16px;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.md};
  background: var(--tint);
  color: ${theme.color.ink};
  box-shadow: 0 ${theme.edge} 0 var(--edge);
  pointer-events: auto;
  animation: ${slideIn} 200ms ease-out;

  &[data-leaving] {
    animation: ${slideOut} 200ms ease-in forwards;
    pointer-events: none;
  }

  &[data-variant="error"] {
    --tint: ${theme.color.pinkTint};
    --line: ${theme.color.pink};
    --edge: ${theme.color.pinkDark};
    --title: ${theme.color.pinkDark};
    --icon-bg: ${theme.color.pink};
  }

  &[data-variant="warning"] {
    --tint: ${theme.color.goldTint};
    --line: ${theme.color.gold};
    --edge: ${theme.color.goldDark};
    --title: ${theme.color.ink};
    --icon-bg: ${theme.color.gold};
    --icon-fg: ${theme.color.ink};
  }
`;

const Badge = styled.span`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: ${theme.radius.pill};
  background: var(--icon-bg);
  color: var(--icon-fg);
`;

const Text = styled.div`
  align-self: center;
`;

const Title = styled.p`
  color: var(--title);
  font-weight: ${theme.weight.heavy};
  line-height: ${theme.leading.tight};
`;

const Message = styled.p`
  margin-top: 4px;
  font-size: ${theme.text.small};
`;

const Close = styled.button`
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.pill};
  background: transparent;
  color: var(--title);
  cursor: pointer;
  transition:
    background-color 80ms ease,
    border-color 80ms ease;

  &:hover {
    border-color: var(--line);
    background: ${theme.color.surface};
  }

  &:active {
    transform: scale(0.92);
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

function Toast({ id, variant, title, message, duration = DURATION_MS, leaving }: ToastItem) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (leaving || paused || duration <= 0) return;
    const timer = setTimeout(() => dismiss(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, leaving, paused]);

  return (
    <Card
      data-variant={variant}
      data-leaving={leaving || undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onAnimationEnd={(event) => {
        if (leaving && event.target === event.currentTarget) remove(id);
      }}
    >
      <Badge role="img" aria-label={icons[variant].label}>
        <Icon name={icons[variant].name} size="sm" filled />
      </Badge>
      <Text>
        <Title>{title}</Title>
        {message && <Message>{message}</Message>}
      </Text>
      <Close type="button" aria-label="Dismiss notification" onClick={() => dismiss(id)}>
        <Icon name="close" size="sm" />
      </Close>
    </Card>
  );
}

export function Toaster({ position = "bottom-center" }: { position?: ToastPosition }) {
  const list = useSyncExternalStore(
    subscribe,
    () => items,
    () => none,
  );

  return (
    <section aria-label="Notifications">
      {POSITIONS.map((spot) => (
        <Stack key={spot} data-position={spot} aria-live="polite">
          {list
            .filter((item) => (item.position ?? position) === spot)
            .map((item) => (
              <Toast key={item.id} {...item} />
            ))}
        </Stack>
      ))}
    </section>
  );
}
