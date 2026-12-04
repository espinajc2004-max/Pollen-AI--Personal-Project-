import Link from "next/link";
import type { CSSProperties } from "react";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { Container } from "./Container";
import { SmoothLink } from "./SmoothLink";
import { Tile } from "./WhyCards";

const Bar = styled.footer`
  background: ${theme.color.blueDark};
  color: ${theme.color.surface};

  a {
    color: ${theme.color.surface};
  }

  a:focus-visible {
    outline: 2px solid ${theme.color.surface};
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

const Grid = styled(Container)`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem 1rem;
  padding-block: 3rem 2rem;

  @media (min-width: 48rem) {
    grid-template-columns: 1.5fr repeat(3, 1fr);
    gap: 2rem;
    padding-block: 4rem 3rem;
  }
`;

const Brand = styled.div`
  grid-column: 1 / -1;
  display: grid;
  align-content: start;
  gap: 0.5rem;
  max-width: 20rem;

  @media (min-width: 48rem) {
    grid-column: auto;
  }
`;

const Logo = styled(Link)`
  justify-self: start;
  font-size: ${theme.text.h3};
  font-weight: ${theme.weight.heavy};
  text-decoration: none;
`;

const Column = styled.div`
  display: grid;
  align-content: start;
  gap: 0.75rem;
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;

  > span {
    width: 2.5rem;
    flex: none;
  }
`;

const Links = styled.ul`
  padding: 0;
  list-style: none;

  li + li {
    margin-top: 0;
  }

  a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
  }
`;

const Bottom = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.25rem;
  padding-block: 1.5rem;
  border-top: ${theme.border} solid ${theme.color.blue};
  text-align: center;

  @media (min-width: 48rem) {
    grid-auto-flow: column;
    justify-content: space-between;
    text-align: left;
  }
`;

type Color = "gold" | "pink" | "green";
type Col = {
  title: string;
  icon: IconName;
  color: Color;
  links: { label: string; href: string }[];
};

const COLUMNS: Col[] = [
  {
    title: "Study",
    icon: "school",
    color: "gold",
    links: [
      { label: "Practice", href: "#practice" },
      { label: "Notebooks", href: "#notebooks" },
      { label: "Schedule", href: "#schedule" },
      { label: "Why Pollen", href: "#why" },
    ],
  },
  {
    title: "Account",
    icon: "person",
    color: "pink",
    links: [
      { label: "Sign up", href: "/sign-up" },
      { label: "Log in", href: "/login" },
      { label: "Forgot password", href: "/forgot-password" },
    ],
  },
  {
    title: "Legal",
    icon: "description",
    color: "green",
    links: [{ label: "Terms of Service", href: "/terms" }],
  },
];

const tileVars = (color: Color) =>
  ({
    "--fill": theme.color[color],
    "--dark": theme.color[`${color}Dark` as const],
    "--on": color === "gold" ? theme.color.ink : theme.color.surface,
  }) as CSSProperties;

export function LandingFooter() {
  return (
    <Bar>
      <Grid>
        <Brand>
          <Logo href="/">Pollen</Logo>
          <Text>Quizzes, notes and your whole week, made fun. Built for students.</Text>
        </Brand>
        {COLUMNS.map(({ title, icon, color, links }) => (
          <Column key={title}>
            <Head>
              <Tile style={tileVars(color)} aria-hidden="true">
                <Icon name={icon} filled />
              </Tile>
              <Text as="h2" $variant="h4">
                {title}
              </Text>
            </Head>
            <nav aria-label={title}>
              <Links>
                {links.map(({ label, href }) => (
                  <li key={href}>
                    {href.startsWith("#") ? (
                      <SmoothLink href={href}>{label}</SmoothLink>
                    ) : (
                      <Link href={href}>{label}</Link>
                    )}
                  </li>
                ))}
              </Links>
            </nav>
          </Column>
        ))}
      </Grid>
      <Container>
        <Bottom>
          <Text as="small">© 2026 Pollen</Text>
          <Text as="small">Made with love for students</Text>
        </Bottom>
      </Container>
    </Bar>
  );
}
