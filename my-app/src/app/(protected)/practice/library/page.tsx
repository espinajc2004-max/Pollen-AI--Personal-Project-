import type { Metadata } from "next";
import styled from "styled-components";
import { PracticeLibrary } from "./_components/PracticeLibrary";

export const metadata: Metadata = { title: "My practices" };

export const ensureStatic = "navigation";

const Main = styled.main`
  width: 100%;
  max-width: 100rem;
  margin: 0 auto;
  padding: 1rem 1rem 3rem;

  @media (min-width: 48rem) {
    padding: 1.5rem;
  }
`;

export default function PracticeLibraryPage() {
  return (
    <Main>
      <PracticeLibrary />
    </Main>
  );
}
