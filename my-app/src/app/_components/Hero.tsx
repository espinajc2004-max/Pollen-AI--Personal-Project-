import Link from "next/link";
import styled, { css, keyframes } from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { SPRING } from "../(protected)/_components/island";
import { MascotsLeft, MascotsRight } from "./HeroMascots";
import { HeroMotion } from "./HeroMotion";
import { LinkButton } from "./LinkButton";

const rise = keyframes`
  from {
    opacity: 0;
    translate: 0 1.5rem;
  }
`;

const enter = (delay: number) => css`
  animation: ${rise} 900ms ${SPRING} ${delay}ms both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Section = styled.section`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-areas:
    "copy copy"
    "left right";
  align-content: center;
  gap: 2.5rem 1rem;
  min-height: 100vh;
  min-height: 100svh;
  width: 100%;
  max-width: 90rem;
  margin-inline: auto;
  padding: 6.5rem 1rem 3rem;

  @media (min-width: 64rem) {
    grid-template-columns: 1fr minmax(0, 38rem) 1fr;
    grid-template-areas: "left copy right";
    align-items: center;
    gap: 2rem;
    padding: 8rem 2rem 4rem;
  }
`;

const Copy = styled.div`
  grid-area: copy;
  display: grid;
  justify-items: center;
  gap: 1.25rem;
  text-align: center;
`;

const Accent = styled.span`
  color: ${theme.color.blueDark};
`;

const Title = styled(Text)`
  ${enter(100)}
`;

const Lead = styled(Text)`
  max-width: 30rem;
  ${enter(250)}
`;

const Buttons = styled.div`
  display: grid;
  gap: 1rem;
  width: 100%;
  max-width: 22rem;
  margin-top: 0.5rem;
  ${enter(400)}

  @media (min-width: 40rem) {
    grid-auto-flow: column;
    width: auto;
    max-width: none;
  }
`;

const Left = styled(MascotsLeft)`
  grid-area: left;
  max-width: 18rem;
  justify-self: end;

  @media (min-width: 64rem) {
    max-width: 26rem;
  }
`;

const Right = styled(MascotsRight)`
  grid-area: right;
  max-width: 18rem;
  justify-self: start;

  @media (min-width: 64rem) {
    max-width: 26rem;
  }
`;

export function Hero() {
  return (
    <HeroMotion>
      <Section aria-labelledby="hero-title">
        <Left />
        <Copy>
          <Title as="h1" id="hero-title" $variant="display">
            The fun way to <Accent>ace your classes</Accent>!
          </Title>
          <Lead $variant="lead" $tone="muted">
            Turn your notes into quizzes, keep every subject in its own notebook, and see your whole week in one place.
          </Lead>
          <Buttons>
            <LinkButton as={Link} href="/sign-up" data-variant="primary" data-size="lg">
              Get started
            </LinkButton>
            <LinkButton as={Link} href="/login" data-variant="secondary" data-size="lg">
              I already have an account
            </LinkButton>
          </Buttons>
        </Copy>
        <Right />
      </Section>
    </HeroMotion>
  );
}
