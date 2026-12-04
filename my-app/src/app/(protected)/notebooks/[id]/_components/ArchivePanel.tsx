import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { type NoteAction, NoteActionModal } from "../../_components/NoteActionModal";
import { type ArchivedNote, useArchivedNotes, useRestoreNote } from "../../_hooks/useNotes";

const Layer = styled.section`
  position: absolute;
  inset: 0 0 auto;
  z-index: 1;
  display: grid;
  align-content: start;
  gap: 1rem;
  min-height: 100%;
  padding: 1rem;
  background: ${theme.color.surface};
  transform: translateX(100%);
  visibility: hidden;
  transition:
    transform 300ms ease,
    visibility 300ms;

  &[data-open] {
    transform: none;
    visibility: visible;
    transition: transform 300ms ease;
  }

  @media (min-width: 64rem) {
    inset: 0;
    padding: 1.5rem 1.5rem 2rem 1.75rem;
    overflow-y: auto;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 2.75rem;
  padding: 0 0.75rem 0 0.5rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  box-shadow: 0 0.25rem 0 ${theme.color.border};
  color: ${theme.color.blueDark};
  font: inherit;
  font-weight: ${theme.weight.heavy};
  cursor: pointer;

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
`;

const Heading = styled.div`
  display: grid;
  gap: 0.125rem;
`;

const List = styled.ul`
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0 0 1.25rem;
  list-style: none;
`;

const Card = styled.li`
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
`;

const CardHead = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  min-width: 0;
`;

const NoteIcon = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.goldTint};
  color: ${theme.color.ink};
`;

const Names = styled.div`
  display: grid;
  gap: 0.25rem;
  min-width: 0;
`;

const Title = styled(Text)`
  overflow-wrap: anywhere;
`;

const Info = styled.dl`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0 0.5rem;
  margin: 0;
  color: ${theme.color.muted};
  font-size: ${theme.text.small};

  dt {
    font-weight: ${theme.weight.bold};
  }

  dd {
    margin: 0;
  }
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  padding-bottom: 0.25rem;
`;

const Empty = styled.div`
  display: grid;
  place-items: center;
  gap: 0.75rem;
  padding: 2.5rem 1rem;
  text-align: center;
`;

const EmptyIcon = styled.span`
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  background: ${theme.color.goldTint};
  color: ${theme.color.goldDark};
`;

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function ArchivedCard({ note, onDelete }: { note: ArchivedNote; onDelete: () => void }) {
  const restore = useRestoreNote();
  const name = note.title || "Untitled";

  return (
    <Card>
      <CardHead>
        <NoteIcon>
          <Icon name="description" size="sm" />
        </NoteIcon>
        <Names>
          <Title as="h3" $variant="body" $weight="heavy">
            {name}
          </Title>
          <Info>
            <dt>Created</dt>
            <dd>{day(note.createdAt)}</dd>
            <dt>Archived</dt>
            <dd>{day(note.archivedAt)}</dd>
          </Info>
        </Names>
      </CardHead>
      <Actions>
        <Button
          variant="primary"
          loading={restore.isPending}
          aria-label={`Restore ${name}`}
          onClick={() => restore.mutate(note.id)}
        >
          <Icon name="unarchive" size="sm" />
          Restore
        </Button>
        <Button variant="delete" disabled={restore.isPending} aria-label={`Delete ${name}`} onClick={onDelete}>
          <Icon name="delete" size="sm" />
          Delete
        </Button>
      </Actions>
      {restore.error && (
        <Problem role="alert" $variant="small" $weight="bold">
          {errorMessage(restore.error)}
        </Problem>
      )}
    </Card>
  );
}

type Props = { notebookId: string; open: boolean; onClose: () => void };

export function ArchivePanel({ notebookId, open, onClose }: Props) {
  const archived = useArchivedNotes(notebookId, open);
  const [action, setAction] = useState<NoteAction | null>(null);
  const backRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) backRef.current?.focus({ preventScroll: true });
  }, [open]);

  const closeOnEsc = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || action) return;
    e.preventDefault();
    onClose();
  };

  return (
    <Layer
      data-open={open || undefined}
      inert={!open || undefined}
      aria-labelledby="archive-title"
      onKeyDown={closeOnEsc}
    >
      <Top>
        <BackButton ref={backRef} type="button" onClick={onClose}>
          <Icon name="arrow_back" size="sm" />
          Notes
        </BackButton>
      </Top>
      <Heading>
        <Text as="h2" id="archive-title" $variant="h4">
          Archive
        </Text>
        <Text $variant="small" $tone="muted">
          Notes you archived from this notebook.
        </Text>
      </Heading>
      {archived.isPending && open && <Text $tone="muted">Loading the archive…</Text>}
      {archived.error && (
        <Problem role="alert" $variant="small" $weight="bold">
          Couldn't load the archive. {errorMessage(archived.error)}
        </Problem>
      )}
      {archived.data?.length === 0 && (
        <Empty>
          <EmptyIcon>
            <Icon name="archive" size="lg" />
          </EmptyIcon>
          <Text as="h3" $variant="h4">
            Nothing archived
          </Text>
          <Text $tone="muted">Archive a note to tidy up. You can bring it back here anytime.</Text>
        </Empty>
      )}
      {archived.data && archived.data.length > 0 && (
        <List>
          {archived.data.map((note) => (
            <ArchivedCard key={note.id} note={note} onDelete={() => setAction({ kind: "delete", note })} />
          ))}
        </List>
      )}
      <NoteActionModal action={action} onClose={() => setAction(null)} />
    </Layer>
  );
}
