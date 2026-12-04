import type { Metadata } from "next";
import { Suspense } from "react";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { PdfNotes } from "./_components/PdfNotes";

export const metadata: Metadata = { title: "Notebook" };

const Main = styled.main`
  display: grid;
  gap: 1rem;
  padding: 1rem;

  @media (min-width: 64rem) {
    place-items: center;
    align-content: center;
    min-height: 60dvh;
    padding: 2rem;
  }
`;

const Hint = styled(Text)`
  display: none;

  @media (min-width: 64rem) {
    display: block;
  }
`;

export default function NotebookPage({ params }: PageProps<"/notebooks/[id]">) {
  return (
    <Main>
      <Suspense fallback={null}>
        {params.then(({ id }) => (
          <PdfNotes key={id} notebookId={id} />
        ))}
      </Suspense>
      <Hint $variant="small" $tone="muted">
        Or pick a note on the right, or press New note to start one.
      </Hint>
    </Main>
  );
}
