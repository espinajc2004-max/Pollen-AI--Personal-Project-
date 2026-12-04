import type { Metadata } from "next";
import styled from "styled-components";
import { ScheduleView } from "./_components/ScheduleView";

export const metadata: Metadata = { title: "Schedule" };

export const ensureStatic = "navigation";

const Main = styled.main`
  display: grid;
  align-content: start;
  gap: 1rem;
  width: 100%;
  margin: 0 auto;
  padding: 1rem 1rem 3rem;
  overflow-x: clip;

  @media (min-width: 48rem) {
    gap: 1.5rem;
    padding: 1.5rem;
  }

  @media (min-width: 64rem) {
    &:has(> [data-fit]) {
      display: flex;
      flex-direction: column;
      contain: size;
    }
  }
`;

export default function SchedulePage() {
  return (
    <Main>
      <ScheduleView />
    </Main>
  );
}
