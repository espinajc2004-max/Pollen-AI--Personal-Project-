import type { Metadata } from "next";
import styled from "styled-components";
import { NotebookShelf } from "./_components/NotebookShelf";

export const metadata: Metadata = { title: "Notebooks" };

export const ensureStatic = "navigation";

const Main = styled.main`
  display: grid;
  align-content: start;
  gap: 1.25rem;
  width: 100%;
  max-width: 80rem;
  margin: 0 auto;
  padding: 1rem 1rem 3rem;

  @media (min-width: 48rem) {
    padding: 2rem 1.5rem 1.5rem;
  }
`;

export default function NotebooksPage() {
  return (
    <Main>
      <NotebookShelf />
    </Main>
  );
}
