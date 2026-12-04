import type { Metadata } from "next";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { Dashboard } from "./_components/Dashboard";
import { QuickActions } from "./_components/QuickActions";

export const metadata: Metadata = { title: "Dashboard" };

export const ensureStatic = "navigation";

const Main = styled.main`
  display: grid;
  align-content: start;
  gap: 1rem;
  width: 100%;
  max-width: 100rem;
  margin: 0 auto;
  padding: 1rem 1rem 1.5rem;

  @media (min-width: 48rem) {
    gap: 1.25rem;
    padding: 1.25rem 1.5rem;
  }

  @media (min-width: 64rem) {
    padding: 1rem 1.5rem;
    grid-template-rows: 1fr;
    align-content: stretch;
    min-height: calc(100dvh - 3.5rem - ${theme.border});
  }
`;

export default function DashboardPage() {
  return (
    <Main>
      <Dashboard actions={<QuickActions />} />
    </Main>
  );
}
