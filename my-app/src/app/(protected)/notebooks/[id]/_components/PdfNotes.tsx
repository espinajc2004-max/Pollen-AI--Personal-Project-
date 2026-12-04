"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { GeneratingOverlay } from "@/components/ui/feedback/GeneratingOverlay";
import { FileDrop } from "@/components/ui/forms/FileDrop";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { NOTE_SUMMARY, PRACTICE } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { type NoteSummaryDraft, useSaveSummary, useSummarize } from "../../_hooks/useNotes";
import { SummaryPreview } from "./SummaryPreview";

const ACCEPT = ".pdf,.txt";
const WRITING_STEPS = [
  "Reading your pages",
  "Finding the topics",
  "Writing each topic",
  "Adding headings, lists and tables",
];

function fileProblem(file: File) {
  if (!/\.(pdf|txt)$/i.test(file.name)) return `"${file.name}" isn't a PDF or text file.`;
  if (file.size > PRACTICE.fileMaxMB * 1_000_000) return `"${file.name}" is bigger than ${PRACTICE.fileMaxMB} MB.`;
  return undefined;
}

function problemText(error: Error | null) {
  if (!error) return undefined;
  if (error instanceof ApiError && error.fields) return Object.values(error.fields)[0]?.[0];
  if (error instanceof ApiError && error.status === 413)
    return `Your file must be ${PRACTICE.fileMaxMB} MB or smaller.`;
  if (error instanceof ApiError && error.errorCode) return error.message;
  return errorMessage(error);
}

const Card = styled.section`
  display: grid;
  gap: 1rem;
  width: 100%;
  max-width: 36rem;
  margin-inline: auto;
  padding: 1.25rem 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  text-align: center;

  @media (min-width: 48rem) {
    padding: 2rem;
  }
`;

const Head = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.5rem;
`;

const Bubble = styled.span`
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.pinkTint};
  color: ${theme.color.pinkDark};
`;

const Chips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.75rem;
    border-radius: ${theme.radius.pill};
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.bold};
  }
`;

const Ready = styled.div`
  display: grid;
  gap: 0.75rem;

  @media (min-width: 48rem) {
    grid-template-columns: auto 1fr;
  }
`;

const Veil = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 1rem;
  border: 3px dashed ${theme.color.blue};
  background: color-mix(in srgb, ${theme.color.blueTint} 92%, transparent);
  pointer-events: none;
`;

export function PdfNotes({ notebookId }: { notebookId: string }) {
  const router = useRouter();
  const summarize = useSummarize();
  const save = useSaveSummary();
  const [file, setFile] = useState<File | null>(null);
  const [draft, setDraft] = useState<NoteSummaryDraft | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dropProblem, setDropProblem] = useState<string>();

  function pick(next: File) {
    setFile(next);
    setDraft(null);
    setDropProblem(undefined);
    save.reset();
    summarize.mutate(next, {
      onSuccess: (written) => {
        setDraft(written);
        setReviewing(true);
      },
    });
  }

  const dropFile = useEffectEvent((dropped: File) => {
    const problem = fileProblem(dropped);
    if (problem) setDropProblem(problem);
    else pick(dropped);
  });

  const busy = summarize.isPending || save.isPending || reviewing;
  useEffect(() => {
    if (busy) return;
    const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files") ?? false;
    const onInput = (e: DragEvent) => e.target instanceof HTMLInputElement && e.target.type === "file";
    const over = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      setDragging(true);
      if (!onInput(e)) e.preventDefault();
    };
    const leave = (e: DragEvent) => {
      if (!e.relatedTarget) setDragging(false);
    };
    const drop = (e: DragEvent) => {
      setDragging(false);
      if (!hasFiles(e) || onInput(e)) return;
      e.preventDefault();
      const dropped = e.dataTransfer?.files[0];
      if (dropped) dropFile(dropped);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, [busy]);

  function startOver() {
    setFile(null);
    setDraft(null);
    summarize.reset();
    save.reset();
  }

  return (
    <>
      <Card aria-labelledby="pdf-notes-title">
        <Head>
          <Bubble>
            <Icon name="description" size="lg" />
          </Bubble>
          <Text as="h2" id="pdf-notes-title" $variant="h4">
            Turn a PDF into notes
          </Text>
          <Text $tone="muted">AI reads it and writes a note for each topic. You choose which ones to keep.</Text>
          <Chips aria-label="Your notes get">
            <li>
              <Icon name="format_list_bulleted" size="sm" /> Lists
            </li>
            <li>
              <Icon name="table" size="sm" /> Tables
            </li>
            <li>
              <Icon name="book_2" size="sm" /> A note per topic
            </li>
          </Chips>
        </Head>

        {draft && file ? (
          <Ready>
            <Button variant="secondary" onClick={startOver}>
              Use another file
            </Button>
            <Button onClick={() => setReviewing(true)}>Review {draft.topics.length} topics</Button>
          </Ready>
        ) : (
          <FileDrop
            label="Your PDF"
            hint={`Up to ${NOTE_SUMMARY.maxPages} pages (${NOTE_SUMMARY.maxScans} if it's scanned). Or drop it anywhere on this page.`}
            accept={ACCEPT}
            maxSizeMB={PRACTICE.fileMaxMB}
            disabled={summarize.isPending}
            error={dropProblem ?? problemText(summarize.error)}
            onPick={([picked]) => picked && pick(picked)}
          />
        )}
      </Card>

      {draft && (
        <SummaryPreview
          key={draft.title + draft.topics.length}
          draft={draft}
          open={reviewing}
          saving={save.isPending}
          problem={problemText(save.error)}
          onClose={() => setReviewing(false)}
          onSave={(topics) =>
            save.mutate(
              {
                notebookId,
                title: draft.title,
                overview: draft.overview,
                topics,
              },
              {
                onSuccess: ({ id }) => {
                  setReviewing(false);
                  startOver();
                  router.push(`/notebooks/${notebookId}/${id}`);
                },
              },
            )
          }
        />
      )}
      {summarize.isPending && file && (
        <GeneratingOverlay title="Writing your notes…" fileName={file.name} steps={WRITING_STEPS} />
      )}
      {dragging && (
        <Veil aria-hidden="true">
          <Text $variant="h3" $weight="heavy">
            Drop your PDF to make notes
          </Text>
        </Veil>
      )}
    </>
  );
}
