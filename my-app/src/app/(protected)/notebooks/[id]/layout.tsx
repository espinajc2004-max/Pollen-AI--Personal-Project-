import Link from "next/link";
import { Suspense } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { NotebookSidebar } from "./_components/NotebookSidebar";

const Shell = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-content: start;
  align-items: center;
  column-gap: 0.5rem;
  min-width: 0;

  @media (min-width: 64rem) {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto 1fr;
    grid-template-areas:
      "back side"
      "pane side";
    align-items: start;
  }
`;

const Back = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  justify-self: start;
  min-height: 2.75rem;
  margin: 1rem 0 0 1rem;
  padding: 0 1rem 0 0.75rem;
  border: ${theme.border} solid ${theme.color.blueDark};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blueTint};
  box-shadow: 0 0.25rem 0 ${theme.color.blueDark};
  color: ${theme.color.blueDark};
  font-weight: ${theme.weight.heavy};
  text-decoration: none;

  &:hover {
    background: ${theme.color.surface};
  }

  &:active {
    transform: translateY(0.25rem);
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  @media (min-width: 64rem) {
    grid-area: back;
    margin-left: 1.5rem;
  }
`;

const Side = styled.aside`
  display: flex;
  justify-content: flex-end;
  min-width: 0;
  margin: 1rem 1rem 0 0;

  &:has([data-missing]) {
    grid-column: 1 / -1;
    justify-content: center;
  }

  @media (min-width: 64rem) {
    &,
    &:has([data-missing]) {
      grid-area: side;
    }

    display: block;
    margin: 0;
    position: sticky;
    top: 0;
    min-height: calc(100dvh - 3.5rem);
    border-left: ${theme.border} solid ${theme.color.border};
  }
`;

const Pane = styled.div`
  grid-column: 1 / -1;
  min-width: 0;

  @media (min-width: 64rem) {
    grid-area: pane;
    padding-right: 1rem;
  }
`;

export default function NotebookLayout({ children, params }: LayoutProps<"/notebooks/[id]">) {
  return (
    <Shell>
      <Back href="/notebooks">
        <Icon name="arrow_back" size="sm" />
        All notebooks
      </Back>
      <Side aria-label="Notes in this notebook">
        <Suspense fallback={<Text $tone="muted">Opening your notebook…</Text>}>
          {params.then(({ id }) => (
            <NotebookSidebar key={id} id={id} />
          ))}
        </Suspense>
      </Side>
      <Pane>{children}</Pane>
    </Shell>
  );
}
