import { type KeyboardEvent, type PointerEvent, useEffect, useLayoutEffect, useRef } from "react";
import { DAYS, type Day } from "../schema";
import type { Todo } from "./useTodos";

export const COLUMNS = ["none", ...(Object.keys(DAYS) as Day[])] as const;
export type Column = (typeof COLUMNS)[number];
export const dayOf = (column: Column): Day | null => (column === "none" ? null : column);

type Spot = {
  el: HTMLElement;
  id: string;
  column: Column;
  index: number;
  top: number;
  height: number;
};

type Drag = {
  id: string;
  card: HTMLElement;
  ghost: HTMLElement;
  startX: number;
  startY: number;
  board: HTMLElement | null;
  edge: number;
  frame: number;
  spots: Spot[];
  from: Spot;
  gap: number;
  target: { column: Column; before: string | null; index: number } | null;
};

type Options = {
  move: (id: string, day: Day | null, before: string | null) => void;
  announce: (text: string) => void;
  todos: Todo[];
};

const EDGE = 48;
const SLIDE = "translate 200ms cubic-bezier(0.2, 0.8, 0.2, 1)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const cards = () => [...document.querySelectorAll<HTMLElement>("[data-card]")];
const measure = () => new Map(cards().map((el) => [el.dataset.id ?? "", el.getBoundingClientRect()]));

function clearMarks() {
  for (const el of document.querySelectorAll<HTMLElement>("[data-drop-over], [data-drop-end]")) {
    delete el.dataset.dropOver;
    delete el.dataset.dropEnd;
  }
}

function slide(before: Map<string, DOMRect>) {
  if (calm()) return;
  for (const el of cards()) {
    const was = before.get(el.dataset.id ?? "");
    if (!was) continue;
    const now = el.getBoundingClientRect();
    const [dx, dy] = [was.left - now.left, was.top - now.top];
    if (dx || dy)
      el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], {
        duration: 240,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      });
  }
}

function settle(spots: Spot[]) {
  for (const s of spots) {
    s.el.style.transition = "none";
    s.el.style.translate = "";
  }
}

export function useBoardDrag({ move, announce, todos }: Options) {
  const drag = useRef<Drag | null>(null);
  const keepFocus = useRef<string | null>(null);

  const flip = useRef<Map<string, DOMRect> | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after every data change, to animate what moved
  useLayoutEffect(() => {
    const before = flip.current;
    flip.current = null;
    for (const el of cards()) el.style.transition = "";
    if (before) slide(before);
  }, [todos]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: puts focus back after the list re-renders
  useEffect(() => {
    if (!keepFocus.current) return;
    document.getElementById(`todo-grip-${keepFocus.current}`)?.focus();
    keepFocus.current = null;
  }, [todos]);

  useEffect(
    () => () => {
      const d = drag.current;
      if (d) {
        d.ghost.remove();
        cancelAnimationFrame(d.frame);
        settle(d.spots);
      }
      clearMarks();
      delete document.documentElement.dataset.todoDrag;
    },
    [],
  );

  const layout = (d: Drag) => {
    const t = d.target;
    for (const s of d.spots) {
      if (s.id === d.id) continue;
      const after = s.column === d.from.column && s.index > d.from.index;
      const index = after ? s.index - 1 : s.index;
      let y = after ? -d.gap : 0;
      if (t && s.column === t.column && index >= t.index) y += d.gap;
      s.el.style.translate = y ? `0 ${y}px` : "";
    }
  };

  const end = (cancel: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    cancelAnimationFrame(d.frame);
    clearMarks();
    delete document.documentElement.dataset.todoDrag;
    const positions = measure();
    positions.set(d.id, d.ghost.getBoundingClientRect());
    d.ghost.remove();
    delete d.card.dataset.slot;
    settle(d.spots);
    const t = d.target;
    const samePlace = t?.column === d.from.column && t.index === d.from.index;
    if (cancel || !t || samePlace) {
      d.card.getBoundingClientRect();
      slide(positions);
      for (const s of d.spots) s.el.style.transition = "";
      return;
    }
    flip.current = positions;
    move(d.id, dayOf(t.column), t.before);
  };

  const scrollLoop = () => {
    const d = drag.current;
    if (!d?.board || !d.edge) return;
    d.board.scrollLeft += d.edge * 12;
    d.frame = requestAnimationFrame(scrollLoop);
  };

  const grip = (todo: Todo, column: Column, siblings: Todo[]) => ({
    id: `todo-grip-${todo.id}`,
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0 || drag.current) return;
      const card = e.currentTarget.closest<HTMLElement>("[data-card]");
      if (!card) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);

      const spots: Spot[] = [];
      for (const day of document.querySelectorAll<HTMLElement>("[data-board-day]")) {
        const list = day.querySelector("ul");
        if (!list) continue;
        const listTop = list.getBoundingClientRect().top;
        [...list.querySelectorAll<HTMLElement>(":scope > [data-card]")].forEach((el, index) => {
          const r = el.getBoundingClientRect();
          spots.push({
            el,
            id: el.dataset.id ?? "",
            column: day.dataset.boardDay as Column,
            index,
            top: r.top - listTop,
            height: r.height,
          });
        });
      }
      const from = spots.find((s) => s.el === card);
      if (!from) return;
      const space = card.nextElementSibling
        ? card.nextElementSibling.getBoundingClientRect().top - card.getBoundingClientRect().bottom
        : 8;

      const box = card.getBoundingClientRect();
      const ghost = card.cloneNode(true) as HTMLElement;
      for (const el of ghost.querySelectorAll("[id]")) el.removeAttribute("id");
      ghost.removeAttribute("data-card");
      ghost.setAttribute("aria-hidden", "true");
      ghost.inert = true;
      ghost.dataset.ghost = "";
      Object.assign(ghost.style, {
        position: "fixed",
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        margin: "0",
        zIndex: "1000",
        pointerEvents: "none",
      });
      document.body.append(ghost);

      const d: Drag = {
        id: todo.id,
        card,
        ghost,
        startX: e.clientX,
        startY: e.clientY,
        board: card.closest<HTMLElement>("[data-board]"),
        edge: 0,
        frame: 0,
        spots,
        from,
        gap: box.height + space,
        target: {
          column: from.column,
          before: spots.find((s) => s.column === from.column && s.index === from.index + 1)?.id ?? null,
          index: from.index,
        },
      };
      drag.current = d;
      card.dataset.slot = "";
      document.documentElement.dataset.todoDrag = "";
      for (const s of spots) s.el.style.transition = calm() ? "none" : SLIDE;
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      const d = drag.current;
      if (!d) return;
      d.ghost.style.translate = `${e.clientX - d.startX}px ${e.clientY - d.startY}px`;

      const box = d.board?.getBoundingClientRect();
      const edge = !box ? 0 : e.clientX < box.left + EDGE ? -1 : e.clientX > box.right - EDGE ? 1 : 0;
      if (edge !== d.edge) {
        d.edge = edge;
        cancelAnimationFrame(d.frame);
        if (edge) d.frame = requestAnimationFrame(scrollLoop);
      }

      const col = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-board-day]");
      const column = col?.dataset.boardDay as Column | undefined;
      if (!col || !column) {
        clearMarks();
        d.target = null;
        layout(d);
        return;
      }
      const list = col.querySelector("ul");
      const y = list ? e.clientY - list.getBoundingClientRect().top : 0;
      const mine = d.spots.filter((s) => s.column === column && s.id !== d.id);
      const at = mine.findIndex((s) => {
        const top = s.top - (column === d.from.column && s.index > d.from.index ? d.gap : 0);
        return y < top + s.height / 2;
      });
      const index = at < 0 ? mine.length : at;
      if (d.target?.column !== column || d.target.index !== index) {
        clearMarks();
        col.dataset.dropOver = "";
        if (mine.length > 0 && index === mine.length) {
          col.dataset.dropEnd = "";
          col.style.setProperty("--gap", `${d.gap}px`);
        }
        d.target = { column, before: mine[index]?.id ?? null, index };
        layout(d);
      }
    },
    onPointerUp: () => end(false),
    onPointerCancel: () => end(true),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      const index = siblings.findIndex((t) => t.id === todo.id);
      const at = COLUMNS.indexOf(column);
      let to: { column: Column; before: string | null } | null = null;
      if (e.key === "ArrowUp" && index > 0) to = { column, before: siblings[index - 1].id };
      if (e.key === "ArrowDown" && index < siblings.length - 1)
        to = { column, before: siblings[index + 2]?.id ?? null };
      if (e.key === "ArrowLeft" && at > 0) to = { column: COLUMNS[at - 1], before: null };
      if (e.key === "ArrowRight" && at < COLUMNS.length - 1) to = { column: COLUMNS[at + 1], before: null };
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      if (!to) return;
      flip.current = measure();
      keepFocus.current = todo.id;
      move(todo.id, dayOf(to.column), to.before);
      const where =
        to.column === column
          ? e.key === "ArrowUp"
            ? "up"
            : "down"
          : `to ${to.column === "none" ? "No day yet" : DAYS[to.column]}`;
      announce(`Moved ${todo.description} ${where}.`);
      requestAnimationFrame(() =>
        document.getElementById(`todo-grip-${todo.id}`)?.scrollIntoView({ block: "nearest", inline: "nearest" }),
      );
    },
  });

  return grip;
}
