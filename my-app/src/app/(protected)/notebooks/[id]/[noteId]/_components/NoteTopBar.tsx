import Link from "next/link";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { NoteColourMenu } from "../../../_components/NoteColourMenu";
import type { NotebookColor } from "../../../_hooks/useNotebooks";
import type { SaveStatus } from "../_hooks/useAutosave";

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid ${theme.color.border};
  font-size: ${theme.text.small};
`;

const Crumbs = styled.nav`
  display: none;
  flex: 1;
  align-items: center;
  gap: 0.25rem;
  min-width: 0;
  color: ${theme.color.muted};

  @media (min-width: 48rem) {
    display: flex;
  }
`;

const Crumb = styled(Link)`
  flex: none;
  overflow: hidden;
  max-width: 9rem;

  @media (min-width: 48rem) {
    max-width: 12rem;
  }
  padding: 0.25rem;
  border-radius: 0.375rem;
  color: ${theme.color.muted};
  font-weight: ${theme.weight.semibold};
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover {
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.ink};
  }

  &:focus-visible {
    outline: 2px solid ${theme.color.blueDark};
  }
`;

const Current = styled.span`
  overflow: hidden;
  color: ${theme.color.ink};
  font-weight: ${theme.weight.semibold};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Status = styled.span`
  display: inline-flex;
  flex: 1;
  align-items: center;
  gap: 0.25rem;
  min-width: 0;
  color: ${theme.color.muted};

  @media (min-width: 48rem) {
    flex: none;
  }

  &[data-status="failed"] {
    color: ${theme.color.pinkDark};
    font-weight: ${theme.weight.bold};
  }
`;

const ArchiveButton = styled.button`
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.25rem;
  min-width: 2.75rem;
  height: 2.75rem;
  padding: 0 0.5rem;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.blueTint};
  color: ${theme.color.blueDark};
  font-family: inherit;
  font-size: inherit;
  font-weight: ${theme.weight.bold};
  cursor: pointer;

  &:hover {
    border-color: ${theme.color.blueDark};
  }

  &[data-danger] {
    background: ${theme.color.pinkTint};
    color: ${theme.color.pinkDark};
  }

  &[data-danger]:hover {
    border-color: ${theme.color.pinkDark};
  }

  &[data-plain] {
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.ink};
  }

  &[data-plain]:hover {
    border-color: ${theme.color.ink};
  }

  &:focus-visible {
    outline: 2px solid ${theme.color.blueDark};
  }
`;

const ButtonWord = styled.span`
  display: none;

  @media (min-width: 48rem) {
    display: inline;
  }
`;

const LABELS: Record<SaveStatus, string> = {
  saved: "Saved",
  waiting: "Unsaved changes",
  saving: "Saving…",
  failed: "Couldn't save",
};

type Props = {
  title: string;
  notebook: { href: string; title: string };
  status: SaveStatus;
  problem?: string;
  onArchive: () => void;
  onDelete: () => void;
  color: NotebookColor | null;
  onColor: (color: NotebookColor | null) => void;
};

export function NoteTopBar({ title, notebook, status, problem, onArchive, onDelete, color, onColor }: Props) {
  return (
    <Bar>
      <Crumbs aria-label="Breadcrumb">
        <Crumb href={notebook.href}>{notebook.title}</Crumb>
        <span aria-hidden>/</span>
        <Current>{title || "Untitled"}</Current>
      </Crumbs>
      <Status role="status" data-status={status}>
        {status === "saved" && <Icon name="check" size="sm" />}
        {status === "failed" && <Icon name="error" size="sm" />}
        {status === "failed" && problem ? `${LABELS.failed}: ${problem}` : LABELS[status]}
      </Status>
      <ArchiveButton
        type="button"
        data-plain
        aria-label="Colour"
        title="Give this note a colour"
        popoverTarget="note-colours"
        style={{ anchorName: "--note-colours" }}
      >
        <Icon name="palette" size="sm" />
        <ButtonWord>Colour</ButtonWord>
      </ArchiveButton>
      <NoteColourMenu id="note-colours" anchor="--note-colours" label="Note colour" color={color} onPick={onColor} />
      <ArchiveButton type="button" aria-label="Archive" title="Move to the archive" onClick={onArchive}>
        <Icon name="archive" size="sm" />
        <ButtonWord>Archive</ButtonWord>
      </ArchiveButton>
      <ArchiveButton type="button" data-danger aria-label="Delete" title="Delete this note" onClick={onDelete}>
        <Icon name="delete" size="sm" />
        <ButtonWord>Delete</ButtonWord>
      </ArchiveButton>
    </Bar>
  );
}
