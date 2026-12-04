"use client";

import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { useArchiveNote, useDeleteNote } from "../_hooks/useNotes";

export type NoteAction = {
  kind: "archive" | "delete";
  note: { id: string; title: string };
};

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

const TEXT = {
  archive: {
    title: (name: string) => `Archive "${name}"?`,
    description: "It leaves this notebook's list, with any sub-notes in it. You can restore it from Archive anytime.",
    button: "Archive note",
    failed: "Couldn't archive it.",
  },
  delete: {
    title: (name: string) => `Delete "${name}"?`,
    description: "It's gone for good, with everything in it, sub-notes too. You can't undo this.",
    button: "Delete note",
    failed: "Couldn't delete it.",
  },
} as const;

type Props = {
  action: NoteAction | null;
  onClose: () => void;
  onDone?: (action: NoteAction) => void;
};

export function NoteActionModal({ action, onClose, onDone }: Props) {
  const archive = useArchiveNote();
  const remove = useDeleteNote();
  const mutation = action?.kind === "delete" ? remove : archive;
  const text = TEXT[action?.kind ?? "archive"];
  const name = action?.note.title || "Untitled";

  const confirm = () => {
    if (!action) return;
    mutation.mutate(action.note.id, {
      onSuccess: () => {
        onClose();
        onDone?.(action);
      },
    });
  };

  return (
    <Modal
      open={action !== null}
      onClose={() => {
        archive.reset();
        remove.reset();
        onClose();
      }}
      size="sm"
      centered
      title={text.title(name)}
      description={text.description}
      actions={
        <>
          <Button variant="secondary" data-autofocus onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={action?.kind === "delete" ? "delete" : "primary"}
            loading={mutation.isPending}
            onClick={confirm}
          >
            {text.button}
          </Button>
        </>
      }
    >
      {mutation.error && (
        <Problem role="alert" $variant="small" $weight="bold">
          {text.failed} {errorMessage(mutation.error)}
        </Problem>
      )}
    </Modal>
  );
}
