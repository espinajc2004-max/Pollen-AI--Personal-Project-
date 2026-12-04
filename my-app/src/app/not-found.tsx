import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

export const metadata: Metadata = { title: "Page not found" };

const Main = styled.main`
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 1rem;
  min-height: 100dvh;
  padding: 1rem;
  text-align: center;
`;

const Code = styled.p`
  display: flex;
  font-size: calc(${theme.text.display} * 2.5);
  font-weight: ${theme.weight.heavy};
  line-height: 1;

  span {
    color: var(--fill);
    text-shadow: 0 0.375rem 0 var(--dark);
  }
`;

const DIGITS = [
  { digit: "4", color: "green" },
  { digit: "0", color: "blue" },
  { digit: "4", color: "pink" },
] as const;

export default function NotFound() {
  return (
    <Main>
      <Code aria-hidden="true">
        {DIGITS.map(({ digit, color }) => (
          <span
            key={color}
            style={
              {
                "--fill": theme.color[color],
                "--dark": theme.color[`${color}Dark`],
              } as CSSProperties
            }
          >
            {digit}
          </span>
        ))}
      </Code>
      <Text as="h1" $variant="h2">
        Page not found
      </Text>
      <Text $tone="muted">This page doesn't exist or was moved. Check the link and try again.</Text>
      <Link href="/">Go to home</Link>
    </Main>
  );
}
