"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { Button, iconButtonStyles } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { DropdownMenu, MenuItem, MenuSeparator } from "@/components/ui/overlays/DropdownMenu";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { NotebookModal } from "../../_components/NotebookModal";
import { notebookVars } from "../../_components/notebookColors";
import { useDeleteNotebook, useNotebook } from "../../_hooks/useNotebooks";
import { useCreateNote, useNotes } from "../../_hooks/useNotes";
import { ArchivePanel } from "./ArchivePanel";
import { NoteList } from "./NoteList";

const Panel = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.5rem;
  padding: 1rem;
  transition:
    opacity 300ms ease,
    transform 300ms ease;

  &[data-behind] {
    opacity: 0.4;
    transform: translateX(-2.5rem);
  }

  @media (min-width: 64rem) {
    grid-area: 1 / 1;
    width: var(--side-w);
    padding: 1rem 1rem 1.5rem 1.5rem;
    transition:
      opacity 200ms ease,
      transform 300ms ease,
      visibility 300ms;

    &[data-collapsed] {
      opacity: 0;
      transform: translateX(3rem);
      visibility: hidden;
      pointer-events: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Frame = styled.div`
  position: relative;

  @media (min-width: 64rem) {
    width: var(--side-w);
    height: 100%;
    transition: width 300ms ease;

    &[data-collapsed] {
      width: calc(4.5rem - ${theme.border});
    }

    &[data-resizing] {
      transition: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const SIDE_WIDTH = { min: 18, initial: 28, max: 40, step: 1 };

const clampWidth = (rem: number) => {
  const max = Math.max(SIDE_WIDTH.min, Math.min(SIDE_WIDTH.max, window.innerWidth / 32));
  return Math.round(Math.min(Math.max(rem, SIDE_WIDTH.min), max) * 8) / 8;
};

const Resizer = styled.div`
  display: none;

  @media (min-width: 64rem) {
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(-0.5rem - 1px);
    z-index: 1;
    display: block;
    width: 1rem;
    cursor: col-resize;
    touch-action: none;

    &::after {
      content: "";
      position: absolute;
      top: 0;
      bottom: 0;
      left: calc(50% - 2px);
      width: 4px;
      background: transparent;
      transition: background 120ms ease;
    }

    &:hover::after,
    &:focus-visible::after,
    &[data-resizing]::after {
      background: ${theme.color.blueDark};
    }

    &:focus-visible {
      outline: none;
    }
  }
`;

const slideIn = keyframes`
  from {
    transform: translateX(100%);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
`;

const Drawer = styled.dialog`
  &[open] {
    inset: 0 0 0 auto;
    width: min(24rem, calc(100vw - 3rem));
    max-width: none;
    height: 100dvh;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    border-left: ${theme.border} solid ${theme.color.border};
    background: ${theme.color.surface};
    color: ${theme.color.ink};
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  &::backdrop {
    background: rgb(0 0 0 / 0.45);
  }

  @media (prefers-reduced-motion: no-preference) {
    &[open] {
      animation: ${slideIn} 220ms ease-out both;
    }

    &::backdrop {
      animation: ${fadeIn} 220ms ease-out both;
    }
  }

  @media (min-width: 64rem) {
    display: contents;
  }
`;

const DrawerButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  max-width: 100%;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0 0.875rem;
  border: ${theme.border} solid var(--nb-edge);
  border-radius: ${theme.radius.pill};
  background: var(--nb-tint);
  box-shadow: 0 0.25rem 0 var(--nb-edge);
  color: var(--nb-text);
  font: inherit;
  font-weight: ${theme.weight.heavy};
  cursor: pointer;

  > span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:active {
    transform: translateY(0.25rem);
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  @media (min-width: 22.5rem) {
    padding-left: 0.375rem;
  }

  @media (min-width: 64rem) {
    display: none;
  }
`;

const DotCover = styled.span`
  display: none;
  flex: none;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: var(--nb-fill);
  color: var(--nb-icon);

  @media (min-width: 22.5rem) {
    display: grid;
  }
`;

const CloseDrawer = styled.button`
  ${iconButtonStyles}

  @media (min-width: 64rem) {
    display: none;
  }
`;

const Scroller = styled.div`
  position: relative;
  min-height: 100%;
  overflow-x: clip;

  @media (min-width: 64rem) {
    display: grid;
    align-content: start;
    height: calc(100dvh - 3.5rem);
    overflow-x: hidden;
    overflow-y: auto;
  }
`;

const Strip = styled.div`
  display: none;

  @media (min-width: 64rem) {
    grid-area: 1 / 1;
    display: grid;
    justify-self: start;
    width: calc(4.5rem - ${theme.border});
    justify-items: center;
    align-content: start;
    padding: 5rem 0.75rem 1.5rem;
    opacity: 0;
    visibility: hidden;
    transition:
      opacity 200ms ease,
      visibility 200ms;

    &[data-collapsed] {
      opacity: 1;
      visibility: visible;
      transition-delay: 150ms;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const EdgeToggle = styled.button`
  display: none;

  @media (min-width: 64rem) {
    position: absolute;
    top: 1.5rem;
    left: calc(-1.375rem - 1px);
    z-index: 2;
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: ${theme.border} solid ${theme.color.border};
    border-radius: 50%;
    background: ${theme.color.surface};
    box-shadow: 0 0.25rem 0 ${theme.color.border};
    color: ${theme.color.blueDark};
    cursor: pointer;
    transition:
      background 120ms ease,
      transform 80ms ease,
      box-shadow 80ms ease;

    > span {
      transition: transform 300ms ease;
    }

    &[aria-expanded="false"] > span {
      transform: rotate(180deg);
    }

    &:hover {
      background: ${theme.color.blueTint};
    }

    &:active {
      transform: translateY(0.25rem);
      box-shadow: none;
    }

    &:focus-visible {
      outline: 3px solid ${theme.color.blueDark};
      outline-offset: 2px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    > span {
      transition: none;
    }
  }
`;

const Head = styled.section`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid ${theme.color.border};
`;

const CoverIcon = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: ${theme.radius.sm};
  background: var(--nb-fill);
  color: var(--nb-icon);
`;

const Names = styled.div`
  display: grid;
  flex: 1;
  min-width: 0;
`;

const Title = styled(Text)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Actions = styled.div`
  display: flex;
  gap: 0.25rem;
`;

const SmallAction = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 2rem;
  padding: 0 0.625rem 0 0.375rem;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.muted};
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
  cursor: pointer;

  &:hover,
  &[aria-expanded="true"] {
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.ink};
  }

  &[data-primary] {
    color: ${theme.color.blueDark};
  }

  &[data-primary]:hover {
    background: ${theme.color.blueTint};
  }

  &:disabled {
    cursor: progress;
    opacity: 0.6;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }

  @media (pointer: coarse) {
    min-height: 2.75rem;
  }
`;

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

const Missing = styled.div`
  display: grid;
  place-items: center;
  gap: 0.75rem;
  padding: 3rem 1rem;
  text-align: center;
`;

export function NotebookSidebar({ id }: { id: string }) {
  const router = useRouter();
  const openNote = useSelectedLayoutSegment();
  const notebook = useNotebook(id);
  const notes = useNotes(id);
  const create = useCreateNote();
  const remove = useDeleteNotebook();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const archiveButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  useEffect(() => {
    if (archiveOpen || !returnFocus.current) return;
    returnFocus.current = false;
    archiveButton.current?.focus({ preventScroll: true });
  }, [archiveOpen]);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(SIDE_WIDTH.initial);
  const [drag, setDrag] = useState<{ x: number; width: number } | null>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = () => wide.matches && drawer.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  if (notebook.isPending)
    return (
      <Panel>
        <Text $tone="muted">Opening your notebook…</Text>
      </Panel>
    );
  if (notebook.error) {
    const gone = notebook.error instanceof ApiError && (notebook.error.status === 404 || notebook.error.status === 400);
    return (
      <Missing data-missing>
        <Icon name="book_2" size="xl" color="muted" />
        <Text as="h2" $variant="h4">
          {gone ? "We couldn't find this notebook" : "Couldn't open this notebook"}
        </Text>
        <Text $tone="muted">{gone ? "It may have been deleted." : errorMessage(notebook.error)}</Text>
        <Link href="/notebooks">Back to your notebooks</Link>
      </Missing>
    );
  }
  const book = notebook.data;
  const count = notes.data?.length;
  const home = `/notebooks/${book.id}`;

  const newNote = (parentId?: string) =>
    create.mutate(
      { notebookId: book.id, parentId },
      {
        onSuccess: (note) => {
          drawer.current?.close();
          router.push(`${home}/${note.id}`);
        },
      },
    );

  return (
    <Frame
      style={{ ...notebookVars(book.color), "--side-w": `${width}rem` }}
      data-collapsed={collapsed ? "" : undefined}
      data-resizing={drag ? "" : undefined}
    >
      {!collapsed && (
        <Resizer
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize notes panel"
          aria-valuenow={width}
          aria-valuemin={SIDE_WIDTH.min}
          aria-valuemax={SIDE_WIDTH.max}
          title="Drag to resize"
          tabIndex={0}
          data-resizing={drag ? "" : undefined}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag({ x: e.clientX, width });
          }}
          onPointerMove={(e) => drag && setWidth(clampWidth(drag.width + (drag.x - e.clientX) / 16))}
          onLostPointerCapture={() => setDrag(null)}
          onKeyDown={(e) => {
            const keys: Record<string, number> = {
              ArrowLeft: width + SIDE_WIDTH.step,
              ArrowRight: width - SIDE_WIDTH.step,
              Home: SIDE_WIDTH.min,
              End: SIDE_WIDTH.max,
            };
            const next = keys[e.key];
            if (next === undefined) return;
            e.preventDefault();
            setWidth(clampWidth(next));
          }}
        />
      )}
      <EdgeToggle
        type="button"
        aria-label={collapsed ? "Show notes" : "Hide notes"}
        title={collapsed ? "Show notes" : "Hide notes"}
        aria-expanded={!collapsed}
        onClick={() => {
          setArchiveOpen(false);
          setCollapsed(!collapsed);
        }}
      >
        <Icon name="chevron_right" />
      </EdgeToggle>
      <DrawerButton
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setCollapsed(false);
          drawer.current?.showModal();
        }}
      >
        <DotCover>
          <Icon name="menu_book" size="sm" />
        </DotCover>
        <span>Notes{count === undefined ? "" : ` · ${count}`}</span>
      </DrawerButton>
      <Drawer
        ref={drawer}
        aria-labelledby="notebook-title"
        onClick={(e) => {
          const target = e.target as Element;
          if (target === e.currentTarget || target.closest("a[href]")) e.currentTarget.close();
        }}
      >
        <Scroller>
          <Strip data-collapsed={collapsed ? "" : undefined} aria-hidden>
            <CoverIcon title={book.title}>
              <Icon name="book_2" />
            </CoverIcon>
          </Strip>
          <Panel
            data-collapsed={collapsed ? "" : undefined}
            data-behind={archiveOpen ? "" : undefined}
            inert={collapsed || archiveOpen || undefined}
          >
            <Head aria-labelledby="notebook-title">
              <CoverIcon>
                <Icon name="book_2" size="sm" />
              </CoverIcon>
              <Names>
                <Title as="h2" id="notebook-title" $variant="body" $weight="heavy" title={book.title}>
                  {book.title}
                </Title>
                <Text $variant="small" $tone="muted">
                  {count === undefined ? "Loading notes…" : `${count} ${count === 1 ? "note" : "notes"}`}
                </Text>
              </Names>
              <DropdownMenu label="Notebook options" iconOnly align="end">
                <MenuItem icon="edit" onSelect={() => setEditing(true)}>
                  Edit notebook
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon="delete" variant="danger" onSelect={() => setDeleting(true)}>
                  Delete notebook
                </MenuItem>
              </DropdownMenu>
              <CloseDrawer type="button" aria-label="Close notes" onClick={() => drawer.current?.close()}>
                <Icon name="close" />
              </CloseDrawer>
            </Head>
            <Actions>
              <SmallAction
                type="button"
                data-primary
                onClick={() => newNote()}
                disabled={create.isPending}
                aria-busy={create.isPending}
              >
                <Icon name="add" size="sm" />
                {create.isPending ? "Adding…" : "New note"}
              </SmallAction>
              <SmallAction
                ref={archiveButton}
                type="button"
                aria-expanded={archiveOpen}
                onClick={() => setArchiveOpen(true)}
              >
                <Icon name="archive" size="sm" />
                Archive
              </SmallAction>
            </Actions>

            {create.error && (
              <Problem role="alert" $variant="small" $weight="bold">
                {create.error instanceof ApiError && create.error.errorCode === "NOTES_FULL"
                  ? create.error.message
                  : `Couldn't make a note. ${errorMessage(create.error)}`}
              </Problem>
            )}
            <NoteList
              notebookId={book.id}
              notes={notes}
              openNote={openNote}
              onAddSub={newNote}
              adding={create.isPending}
              onGone={(noteIds) => openNote && noteIds.includes(openNote) && router.replace(home)}
            />

            <NotebookModal open={editing} onClose={() => setEditing(false)} notebook={book} />
            <Modal
              open={deleting}
              onClose={() => setDeleting(false)}
              size="sm"
              title={`Delete "${book.title}"?`}
              description="Every note in it goes too, archived ones included. This can't be undone."
              actions={
                <>
                  <Button variant="secondary" onClick={() => setDeleting(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="delete"
                    loading={remove.isPending}
                    onClick={() =>
                      remove.mutate(book.id, {
                        onSuccess: () => router.replace("/notebooks"),
                      })
                    }
                  >
                    Delete notebook
                  </Button>
                </>
              }
            >
              {remove.error && (
                <Problem role="alert" $variant="small" $weight="bold">
                  Couldn't delete it. {errorMessage(remove.error)}
                </Problem>
              )}
            </Modal>
          </Panel>
          <ArchivePanel
            notebookId={book.id}
            open={archiveOpen}
            onClose={() => {
              returnFocus.current = true;
              setArchiveOpen(false);
            }}
          />
        </Scroller>
      </Drawer>
    </Frame>
  );
}
