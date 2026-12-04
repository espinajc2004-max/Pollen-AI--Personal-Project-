import { type ReactNode, useId } from "react";
import styled from "styled-components";
import { FileDrop } from "@/components/ui/forms/FileDrop";
import { DOCUMENTS, PRACTICE } from "@/lib/constants";
import { theme } from "@/lib/theme";
import type { SavedDocument } from "../_hooks/useDocuments";
import { DocumentList } from "./DocumentList";
import { Panel, PanelBody, PanelHead, PanelTitle } from "./Panel";

const Card = styled(Panel)`
  border-width: ${theme.border} 0 0;
  border-radius: 0;
  box-shadow: none;
`;

const Body = styled(PanelBody)`
  @media (min-width: 64rem) {
    &[data-empty] {
      align-content: center;
    }

    &:not([data-empty]) {
      grid-template-columns: minmax(0, 1fr) 13rem;
      align-items: start;

      > :first-child {
        grid-column: 2;
        grid-row: 1;
      }
      > :last-child {
        grid-column: 1;
        grid-row: 1;
      }
    }
  }
`;

type DocumentsPanelProps = {
  docs: SavedDocument[];
  selectedId?: string;
  uploading: number;
  error?: string;
  onPick: (files: File[]) => void;
  onSelect: (doc: SavedDocument) => void;
  onPreview: (doc: SavedDocument) => void;
  onRemove: (doc: SavedDocument) => void;
  children: ReactNode;
};

export function DocumentsPanel({
  docs,
  selectedId,
  uploading,
  error,
  onPick,
  onSelect,
  onPreview,
  onRemove,
  children,
}: DocumentsPanelProps) {
  const id = useId();
  const full = docs.length >= DOCUMENTS.maxFiles;

  return (
    <Card aria-labelledby={id}>
      <PanelHead>
        <PanelTitle id={id}>Documents</PanelTitle>
        {children}
      </PanelHead>
      <Body data-empty={docs.length === 0 || undefined}>
        <FileDrop
          label="Upload"
          hint={
            uploading
              ? `Saving ${uploading} ${uploading === 1 ? "document" : "documents"}…`
              : full
                ? `That's ${DOCUMENTS.maxFiles} documents. Remove one to add another.`
                : undefined
          }
          accept={PRACTICE.fileAccept}
          maxSizeMB={PRACTICE.fileMaxMB}
          multiple
          compact={docs.length > 0}
          disabled={full}
          error={error}
          onPick={onPick}
        />
        {docs.length > 0 && (
          <DocumentList
            docs={docs}
            selectedId={selectedId}
            onSelect={onSelect}
            onPreview={onPreview}
            onRemove={onRemove}
          />
        )}
      </Body>
    </Card>
  );
}
