import Link from "next/link";
import styled from "styled-components";
import { theme } from "@/lib/theme";

export const ensureStatic = "navigation";

const Header = styled.header`
  padding: 1rem;

  @media (min-width: 48rem) {
    padding: 0.75rem 3rem;
  }
`;

const Logo = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  color: ${theme.color.blueDark};
  font-size: ${theme.text.h4};
  font-weight: ${theme.weight.heavy};
  text-decoration: none;

  @media (min-width: 48rem) {
    font-size: ${theme.text.h3};
  }
`;

const Shell = styled.div`
  display: grid;
  grid-template-rows: auto 1fr;
  min-height: 100dvh;
`;

const Main = styled.main`
  display: grid;
  justify-items: center;
  align-items: start;
  padding: 1rem 1rem 3rem;

  @media (min-width: 48rem) {
    padding: 0.5rem 1rem 1rem;
  }
`;

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <Shell>
      <Header>
        <Logo href="/">Pollen</Logo>
      </Header>
      <Main>{children}</Main>
    </Shell>
  );
}
