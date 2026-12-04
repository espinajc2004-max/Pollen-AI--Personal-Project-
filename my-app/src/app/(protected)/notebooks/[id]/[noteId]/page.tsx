import type { Metadata } from "next";
import { Suspense } from "react";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { NoteEditor } from "./_components/NoteEditor";

export const metadata: Metadata = { title: "Note" };

const Main = styled.main`
  display: grid;
  align-content: start;
  gap: 1rem;
  width: 100%;
  max-width: 60rem;
  margin: 0 auto;
  padding: 1rem 1rem 3rem;

  @media (min-width: 48rem) {
    gap: 1.25rem;
    padding: 1.5rem;
  }
`;

export default function NotePage({ params }: PageProps<"/notebooks/[id]/[noteId]">) {
  return (
    <Main>
      <Suspense fallback={<Text $tone="muted">Opening your note…</Text>}>
        {params.then(({ id, noteId }) => (
          <NoteEditor key={noteId} id={noteId} notebookId={id} />
        ))}
      </Suspense>
    </Main>
  );
}
