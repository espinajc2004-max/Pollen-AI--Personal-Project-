import type { ReactNode } from "react";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { Container } from "./Container";

const Band = styled.section`
  padding-block: 4rem 1.5rem;

  @media (min-width: 64rem) {
    padding-block: 6rem 2rem;
  }
`;

const Head = styled(Container)`
  display: grid;
  justify-items: center;
  gap: 0.5rem;
  text-align: center;

  em {
    color: ${theme.color.blueDark};
    font-style: normal;
  }
`;

export function FeatureSection({ children }: { children: ReactNode }) {
  return (
    <Band aria-labelledby="features-title">
      <Head>
        <Text as="h2" id="features-title" $variant="h2">
          Meet your <em>study buddies</em>
        </Text>
        <Text $tone="muted">One for every part of school. The AI does the boring part, you do the learning.</Text>
      </Head>
      {children}
    </Band>
  );
}
