import styled, { keyframes } from "styled-components";
import { Spinner } from "@/components/ui/feedback/Spinner";

const appear = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const Main = styled.main`
  display: grid;
  place-items: center;
  min-height: 100dvh;
  padding: 1rem;
  animation: ${appear} 200ms ease 300ms both;
`;

export default function Loading() {
  return (
    <Main>
      <Spinner size="lg" label="Loading page" />
    </Main>
  );
}
