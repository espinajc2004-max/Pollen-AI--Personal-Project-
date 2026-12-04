import styled from "styled-components";
import { theme } from "@/lib/theme";
import { PageTitle } from "./_components/PageTitle";
import { Sidebar } from "./_components/Sidebar";

const Shell = styled.div`
  display: grid;
  grid-template-rows: 1fr;
  min-height: 100dvh;
  padding-bottom: 5.5rem;

  @media (min-width: 48rem) {
    padding-bottom: 0;
    padding-left: 6.5rem;
  }
`;

const Content = styled.div`
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
`;

const Header = styled.header`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 3.5rem;
  padding: 0 1rem;
  border-bottom: ${theme.border} solid ${theme.color.border};

  &:has(#page-actions:not(:empty)) {
    min-height: 4.5rem;
    padding-block: 0.5rem;
  }

  @media (min-width: 48rem) {
    padding-inline: 1.5rem;
  }
`;

const Actions = styled.div`
  margin-left: auto;

  @media (min-width: 48rem) {
    position: absolute;
    top: 50%;
    left: 50%;
    translate: -50% -50%;
  }
`;

export default function ProtectedLayout({ children }: LayoutProps<"/">) {
  return (
    <Shell>
      <Sidebar />
      <Content>
        <Header>
          <PageTitle />
          <Actions id="page-actions" />
        </Header>
        {children}
      </Content>
    </Shell>
  );
}
