"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type CSSProperties, useId, useState } from "react";
import styled from "styled-components";
import { RichTextEditor } from "@/components/ui/forms/RichTextEditor";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { NOTES } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { type NoteAction, NoteActionModal } from "../../../_components/NoteActionModal";
import { NOTEBOOK_COLORS } from "../../../_components/notebookColors";
import { shownColour, useNote, useNotes, useTypedTitle, useUpdateNote } from "../../../_hooks/useNotes";
import { useAutosave } from "../_hooks/useAutosave";
import { NoteTopBar } from "./NoteTopBar";

const TitleField = styled.div`
  display: grid;
  gap: 0.25rem;
  padding-top: 0.5rem;

  &[data-colour] {
    padding-left: 0.75rem;
    border-left: 0.375rem solid var(--note-fill);
  }
`;

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

const TitleLabel = styled.label`
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.semibold};
`;

const TitleInput = styled.input`
  width: 100%;
  padding: 0.25rem 0;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: ${theme.color.ink};
  font-family: inherit;
  font-size: ${theme.text.h2};
  font-weight: ${theme.weight.bold};
  line-height: ${theme.leading.tight};

  &::placeholder {
    color: ${theme.color.disabled};
  }

  &:focus-visible {
    outline: 2px solid ${theme.color.blueTint};
    outline-offset: 2px;
  }
`;

const Missing = styled.div`
  display: grid;
  place-items: center;
  gap: 0.75rem;
  padding: 3rem 1rem;
  text-align: center;
`;

const BackLink = styled(Link)`
  color: ${theme.color.blueDark};
  font-weight: ${theme.weight.bold};
`;

export function NoteEditor({ id, notebookId }: { id: string; notebookId: string }) {
  const router = useRouter();
  const note = useNote(id);
  const save = useAutosave(id);
  const notes = useNotes(notebookId);
  const recolour = useUpdateNote();
  const showTitle = useTypedTitle(notebookId);
  const [action, setAction] = useState<NoteAction | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  const titleId = useId();

  if (note.isPending) return <Text $tone="muted">Opening your note…</Text>;
  if (note.error) {
    const gone = note.error instanceof ApiError && (note.error.status === 404 || note.error.status === 400);
    return (
      <Missing>
        <Icon name="edit_note" size="xl" color="muted" />
        <Text as="h2" $variant="h4">
          {gone ? "We couldn't find this note" : "Couldn't open this note"}
        </Text>
        <Text $tone="muted">{gone ? "It may have been deleted." : errorMessage(note.error)}</Text>
        <BackLink href="/notebooks">Back to your notebooks</BackLink>
      </Missing>
    );
  }
  const shownTitle = title ?? note.data.title;
  const notebookHref = `/notebooks/${note.data.notebook.id}`;
  const colour = note.data.color ?? shownColour(notes.data, note.data.parentId);

  return (
    <>
      <NoteTopBar
        title={shownTitle}
        notebook={{ href: notebookHref, title: note.data.notebook.title }}
        status={save.status}
        problem={save.problem}
        onArchive={() => setAction({ kind: "archive", note: { id, title: shownTitle } })}
        onDelete={() => setAction({ kind: "delete", note: { id, title: shownTitle } })}
        color={note.data.color}
        onColor={(color) => recolour.mutate({ id, color })}
      />
      {recolour.error && (
        <Problem role="alert" $variant="small" $weight="bold">
          Couldn't change the colour. {errorMessage(recolour.error)}
        </Problem>
      )}
      <TitleField
        data-colour={colour ? "" : undefined}
        style={colour ? ({ "--note-fill": NOTEBOOK_COLORS[colour].fill } as CSSProperties) : undefined}
      >
        <TitleLabel htmlFor={titleId}>Title</TitleLabel>
        <TitleInput
          id={titleId}
          placeholder="Untitled"
          defaultValue={note.data.title}
          maxLength={NOTES.titleMax}
          onChange={(e) => {
            setTitle(e.target.value);
            showTitle(id, e.target.value);
            save.queue({ title: e.target.value });
          }}
        />
      </TitleField>
      <RichTextEditor
        label="Your note"
        content={note.data.content}
        onChange={(content) => save.queue({ content })}
        placeholder="Start writing… Use the toolbar for fonts, colours, tables and code."
      />
      <NoteActionModal action={action} onClose={() => setAction(null)} onDone={() => router.replace(notebookHref)} />
    </>
  );
}
