import Link from "next/link";
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { type NoteAction, NoteActionModal } from "../../_components/NoteActionModal";
import { NoteColourMenu } from "../../_components/NoteColourMenu";
import { NOTEBOOK_COLORS } from "../../_components/notebookColors";
import type { NotebookColor } from "../../_hooks/useNotebooks";
import { type NoteSummary, type useNotes, useReorderNotes, useUpdateNote } from "../../_hooks/useNotes";

const List = styled.ul`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.125rem;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    position: relative;
    margin: 0;
  }

  > li[data-lifted] {
    z-index: 2;
  }

  > li[data-lifted] > div {
    background: ${theme.color.surface};
    box-shadow:
      0 0.5rem 1.5rem color-mix(in srgb, ${theme.color.ink} 20%, transparent),
      0 0 0 1px ${theme.color.border};
    scale: 1.02;
  }

  > li > div {
    transition:
      scale 150ms ease,
      box-shadow 150ms ease;
  }

  @media (prefers-reduced-motion: reduce) {
    > li > div {
      transition: none;
    }
  }
`;

const Line = styled.div`
  display: flex;
  align-items: center;
  gap: 0.125rem;
  padding-right: 0.25rem;
  padding-left: calc(min(var(--depth), 6) * 1rem);
  border-radius: ${theme.radius.sm};

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:has([aria-current="page"]) {
    background: var(--nb-tint);
    box-shadow: inset 3px 0 0 var(--nb-fill);
  }
`;

const Grip = styled.button`
  display: grid;
  flex: none;
  place-items: center;
  width: 1.25rem;
  height: 1.75rem;
  margin-left: 0.125rem;
  padding: 0;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.muted};
  cursor: grab;
  touch-action: none;

  &:hover {
    background: ${theme.color.border};
    color: ${theme.color.ink};
  }

  &:active {
    cursor: grabbing;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }

  @media (pointer: coarse) {
    width: 2rem;
    height: 2.75rem;
  }
`;

const Fold = styled.button`
  display: grid;
  flex: none;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  margin-left: 0.25rem;
  padding: 0;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.muted};
  cursor: pointer;

  > span {
    transition: transform 150ms ease;
  }

  &[aria-expanded="true"] > span {
    transform: rotate(90deg);
  }

  &:hover {
    background: ${theme.color.border};
    color: ${theme.color.ink};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }

  &:disabled {
    visibility: hidden;
  }

  @media (pointer: coarse) {
    width: 2.75rem;
    height: 2.75rem;
    margin-left: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    > span {
      transition: none;
    }
  }
`;

const Row = styled(Link)`
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  min-height: 2.25rem;
  padding: 0.25rem 0.5rem 0.25rem 0.25rem;
  border-radius: ${theme.radius.sm};
  color: ${theme.color.ink};
  text-decoration: none;

  > :first-child {
    flex: none;
    color: var(--note-color, ${theme.color.muted});
  }

  &[aria-current="page"] {
    color: var(--nb-text);
  }

  &[aria-current="page"] > :first-child {
    color: var(--note-color, var(--nb-text));
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: -1px;
  }

  @media (pointer: coarse) {
    min-height: 2.75rem;
  }
`;

const OneLine = styled(Text)`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const When = styled(Text)`
  flex: none;

  ${Line}:is(:hover, :focus-within, :has(:popover-open)) & {
    display: none;
  }

  @media (pointer: coarse) {
    display: none;
  }
`;

const Tools = styled.div`
  display: none;
  flex: none;
  gap: 0.125rem;

  ${Line}:is(:hover, :focus-within, :has(:popover-open)) & {
    display: flex;
  }

  @media (pointer: coarse) {
    display: flex;
  }
`;

const ToolButton = styled.button`
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.blueDark};
  cursor: pointer;

  &:hover {
    background: ${theme.color.blueTint};
  }

  &[data-plain] {
    color: ${theme.color.ink};
  }

  &[data-plain]:hover {
    background: ${theme.color.border};
  }

  &[data-danger] {
    color: ${theme.color.pinkDark};
  }

  &[data-danger]:hover {
    background: ${theme.color.pinkTint};
  }

  &:disabled {
    cursor: progress;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }

  @media (pointer: coarse) {
    width: 2.75rem;
    height: 2.75rem;
  }
`;

const Empty = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.5rem;
  padding: 1.5rem 1rem;
  border: ${theme.border} dashed ${theme.color.border};
  border-radius: ${theme.radius.md};
  text-align: center;
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

const relativeShort = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
  style: "narrow",
});

function edited(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return relativeShort.format(-minutes, "minute");
  if (minutes < 24 * 60) return relativeShort.format(-Math.round(minutes / 60), "hour");
  return new Date(iso).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
  });
}

function byParent(notes: NoteSummary[]) {
  const ids = new Set(notes.map((n) => n.id));
  const map = new Map<string, NoteSummary[]>();
  for (const note of notes) {
    const key = note.parentId && ids.has(note.parentId) ? note.parentId : "";
    map.set(key, [...(map.get(key) ?? []), note]);
  }
  return map;
}

function withSubNotes(id: string, children: Map<string, NoteSummary[]>): string[] {
  return [id, ...(children.get(id) ?? []).flatMap((n) => withSubNotes(n.id, children))];
}

type Props = {
  notebookId: string;
  notes: ReturnType<typeof useNotes>;
  openNote: string | null;
  onAddSub: (parentId: string) => void;
  adding: boolean;
  onGone: (noteIds: string[]) => void;
};

export function NoteList({ notebookId, notes, openNote, onAddSub, adding, onGone }: Props) {
  const [action, setAction] = useState<NoteAction | null>(null);
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
  const children = byParent(notes.data ?? []);
  const reorder = useReorderNotes(notebookId);
  const recolour = useUpdateNote();
  const [announce, setAnnounce] = useState("");
  const keepFocus = useRef<string | null>(null);
  useEffect(() => {
    if (!notes.data || !keepFocus.current) return;
    document.getElementById(`grip-${keepFocus.current}`)?.focus();
    keepFocus.current = null;
  }, [notes.data]);

  const drag = useRef<{
    li: HTMLElement;
    items: HTMLElement[];
    ids: string[];
    mids: number[];
    from: number;
    to: number;
    startY: number;
    shift: number;
  } | null>(null);

  const flip = useRef<Map<HTMLElement, number> | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after every data change, to animate what moved
  useLayoutEffect(() => {
    const before = flip.current;
    if (!before) return;
    flip.current = null;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const [el, top] of before) {
      el.style.transition = "";
      el.style.transform = "";
      delete el.dataset.lifted;
      const dy = top - el.getBoundingClientRect().top;
      if (dy && !calm) {
        el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], {
          duration: 220,
          easing: "ease-out",
        });
      }
    }
  }, [notes.data]);

  const save = (li: HTMLElement, ids: string[]) => {
    flip.current = new Map(
      [...(li.parentElement?.children ?? [])].map((el) => [el as HTMLElement, el.getBoundingClientRect().top]),
    );
    reorder.mutate(ids);
  };

  const endDrag = (cancel: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (cancel || d.to === d.from) {
      d.li.style.transition = "transform 200ms ease";
      for (const el of d.items) el.style.transform = "";
      delete d.li.dataset.lifted;
      return;
    }
    const ids = d.ids.filter((_, i) => i !== d.from);
    ids.splice(d.to, 0, d.ids[d.from]);
    save(d.li, ids);
  };

  const toggle = (id: string) =>
    setFolded((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const renderList = (parentId: string, depth: number, listId?: string, parentColour: NotebookColor | null = null) => (
    <List id={listId}>
      {(children.get(parentId) ?? []).map((note, index, siblings) => {
        const name = note.title || "Untitled";
        const subs = children.get(note.id)?.length ?? 0;
        const open = subs > 0 && !folded.has(note.id);
        const subsId = `subs-${note.id}`;
        const colour = note.color ?? parentColour;
        return (
          <li key={note.id}>
            <Line
              style={
                {
                  "--depth": depth,
                  ...(colour && {
                    "--note-color": NOTEBOOK_COLORS[colour].edge,
                  }),
                } as CSSProperties
              }
            >
              <Grip
                type="button"
                id={`grip-${note.id}`}
                aria-label={`Move ${name}`}
                aria-keyshortcuts="ArrowUp ArrowDown"
                title="Drag to move (or ↑ / ↓)"
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  const li = e.currentTarget.closest("li");
                  const items = [...(li?.parentElement?.children ?? [])] as HTMLElement[];
                  if (!li || items.length < 2) return;
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const rects = items.map((el) => el.getBoundingClientRect());
                  const from = items.indexOf(li);
                  drag.current = {
                    li,
                    items,
                    ids: siblings.map((n) => n.id),
                    mids: rects.map((r) => r.top + r.height / 2),
                    from,
                    to: from,
                    startY: e.clientY,
                    shift: rects[from].height + (rects[1].top - rects[0].bottom),
                  };
                  li.dataset.lifted = "";
                  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
                  for (const el of items) el.style.transition = el === li || calm ? "none" : "transform 200ms ease";
                }}
                onPointerMove={(e) => {
                  const d = drag.current;
                  if (!d) return;
                  const dy = e.clientY - d.startY;
                  d.li.style.transform = `translateY(${dy}px)`;
                  const middle = d.mids[d.from] + dy;
                  d.to = d.mids.filter((m, i) => i !== d.from && m < middle).length;
                  const down = d.to > d.from;
                  d.items.forEach((el, i) => {
                    const slides = down ? i > d.from && i <= d.to : i < d.from && i >= d.to;
                    if (i !== d.from) el.style.transform = slides ? `translateY(${down ? -d.shift : d.shift}px)` : "";
                  });
                }}
                onPointerUp={() => endDrag(false)}
                onPointerCancel={() => endDrag(true)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                  e.preventDefault();
                  const up = e.key === "ArrowUp";
                  const to = index + (up ? -1 : 1);
                  const li = e.currentTarget.closest("li");
                  if (!li || to < 0 || to >= siblings.length) return;
                  const ids = siblings.map((n) => n.id).filter((id) => id !== note.id);
                  ids.splice(to, 0, note.id);
                  keepFocus.current = note.id;
                  save(li, ids);
                  setAnnounce(`Moved ${name} ${up ? "up" : "down"}.`);
                }}
              >
                <Icon name="drag_indicator" size="sm" />
              </Grip>
              <Fold
                type="button"
                disabled={subs === 0}
                aria-expanded={subs > 0 ? open : undefined}
                aria-controls={open ? subsId : undefined}
                aria-label={`${open ? "Hide" : "Show"} ${subs} sub-${subs === 1 ? "note" : "notes"} of ${name}`}
                onClick={() => toggle(note.id)}
              >
                <Icon name="chevron_right" size="sm" />
              </Fold>
              <Row
                href={`/notebooks/${notebookId}/${note.id}`}
                id={`note-${note.id}`}
                aria-current={note.id === openNote ? "page" : undefined}
              >
                <Icon name="description" size="sm" filled={note.color !== null} />
                <OneLine $weight="bold">{name}</OneLine>
                <When
                  forwardedAs="time"
                  dateTime={note.updatedAt}
                  title={`Edited ${new Date(note.updatedAt).toLocaleString("en")}`}
                  $variant="small"
                  $tone="muted"
                >
                  {edited(note.updatedAt)}
                </When>
              </Row>
              <Tools>
                <ToolButton
                  type="button"
                  data-plain
                  aria-label={`Add a sub-note to ${name}`}
                  title="Add a sub-note"
                  disabled={adding}
                  onClick={() => {
                    if (folded.has(note.id)) toggle(note.id);
                    onAddSub(note.id);
                  }}
                >
                  <Icon name="add" size="sm" />
                </ToolButton>
                <ToolButton
                  type="button"
                  data-plain
                  aria-label={`Colour for ${name}`}
                  title="Colour"
                  popoverTarget={`colours-${note.id}`}
                  style={{ anchorName: `--colours-${note.id}` }}
                >
                  <Icon name="palette" size="sm" />
                </ToolButton>
                <NoteColourMenu
                  id={`colours-${note.id}`}
                  anchor={`--colours-${note.id}`}
                  label={`Colour for ${name}`}
                  color={note.color}
                  onPick={(color) => recolour.mutate({ id: note.id, color })}
                />
                <ToolButton
                  type="button"
                  aria-label={`Archive ${name}`}
                  title="Archive"
                  onClick={() => setAction({ kind: "archive", note })}
                >
                  <Icon name="archive" size="sm" />
                </ToolButton>
                <ToolButton
                  type="button"
                  data-danger
                  aria-label={`Delete ${name}`}
                  title="Delete"
                  onClick={() => setAction({ kind: "delete", note })}
                >
                  <Icon name="delete" size="sm" />
                </ToolButton>
              </Tools>
            </Line>
            {open && renderList(note.id, depth + 1, subsId, colour)}
          </li>
        );
      })}
    </List>
  );

  return (
    <>
      {notes.isPending && <Text $tone="muted">Loading your notes…</Text>}
      {notes.error && (
        <Problem role="alert" $weight="bold">
          Couldn't load the notes. {errorMessage(notes.error)}
        </Problem>
      )}
      {notes.data?.length === 0 && (
        <Empty>
          <Icon name="edit_note" size="lg" color="muted" />
          <Text $weight="bold">No notes in here yet</Text>
          <Text $variant="small" $tone="muted">
            Press New note to start one. It saves as you type.
          </Text>
        </Empty>
      )}
      {notes.data && notes.data.length > 0 && renderList("", 0)}
      {recolour.error && (
        <Problem role="alert" $variant="small" $weight="bold">
          Couldn't change the colour. {errorMessage(recolour.error)}
        </Problem>
      )}
      {reorder.error && (
        <Problem role="alert" $variant="small" $weight="bold">
          Couldn't move it. {errorMessage(reorder.error)}
        </Problem>
      )}
      <VisuallyHidden role="status">{announce}</VisuallyHidden>
      <NoteActionModal
        action={action}
        onClose={() => setAction(null)}
        onDone={({ note }) => onGone(withSubNotes(note.id, children))}
      />
    </>
  );
}
