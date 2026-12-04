import { useEffect, useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { type NotebookSummary, useDeleteNotebook } from "../_hooks/useNotebooks";

const WAIT_SECONDS = 3;

const Warning = styled.div`
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.pinkTint};
  color: ${theme.color.pinkDark};
`;

const Problem = styled.div`
  color: ${theme.color.pinkDark};
`;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type DeleteNotebookModalProps = {
  notebook: NotebookSummary | null;
  onClose: () => void;
};

export function DeleteNotebookModal({ notebook, onClose }: DeleteNotebookModalProps) {
  const remove = useDeleteNotebook();
  const notes = notebook?.noteCount ?? 0;
  const [left, setLeft] = useState(notes > 0 ? WAIT_SECONDS : 0);

  useEffect(() => {
    if (!notebook || left === 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [notebook, left]);

  return (
    <Modal
      open={notebook !== null}
      onClose={onClose}
      size="sm"
      title={`Delete "${notebook?.title ?? ""}"?`}
      description={notes > 0 ? undefined : "It has no notes. This can't be undone."}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="delete"
            disabled={left > 0}
            loading={remove.isPending}
            onClick={() => notebook && remove.mutate(notebook.id, { onSuccess: onClose })}
          >
            {left > 0 ? `Delete in ${left}…` : "Delete notebook"}
          </Button>
        </>
      }
    >
      {notes > 0 && (
        <Warning role="alert">
          <Icon name="warning" size="sm" />
          <Text $variant="small" $weight="bold">
            This notebook has {plural(notes, "note")}. {notes === 1 ? "It goes" : "They all go"} with it, and this can't
            be undone.
          </Text>
        </Warning>
      )}
      {remove.error && (
        <Problem role="alert">
          <Text $variant="small" $weight="bold">
            Couldn't delete it. {errorMessage(remove.error)}
          </Text>
        </Problem>
      )}
    </Modal>
  );
}
