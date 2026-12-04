import type { CSSProperties } from "react";
import styled, { keyframes } from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { SPRING } from "../(protected)/_components/island";

const lift = keyframes`
  to { translate: 0 -100%; visibility: hidden; }
`;

const springIn = keyframes`
  from { scale: 0; rotate: -20deg; }
`;

const rise = keyframes`
  from { opacity: 0; translate: 0 1rem; }
`;

const fill = keyframes`
  from { scale: 0 1; }
`;

const Screen = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 1.5rem;
  background: ${theme.color.blue};
  color: ${theme.color.surface};
  animation: ${lift} 600ms cubic-bezier(0.7, 0, 0.3, 1) 1300ms forwards;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

const Brand = styled.div`
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
`;

const Mark = styled.span`
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueDark};
  color: ${theme.color.blue};
  font-size: ${theme.text.h1};
  font-weight: ${theme.weight.heavy};
  line-height: 1;
  text-box: trim-both cap alphabetic;
  animation: ${springIn} 700ms ${SPRING} both;
`;

const Word = styled(Text)`
  display: flex;

  span {
    animation: ${rise} 500ms ${SPRING} both;
  }
`;

const Track = styled.span`
  width: 10rem;
  height: 0.75rem;
  overflow: hidden;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blueDark};
`;

const Fill = styled.span`
  display: block;
  height: 100%;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.gold};
  transform-origin: left;
  animation: ${fill} 900ms cubic-bezier(0.6, 0, 0.2, 1) 300ms both;
`;

const WORD = [..."ollen"];

export function Splash() {
  return (
    <Screen aria-hidden="true">
      <Brand>
        <Mark>P</Mark>
        <Word as="span" $variant="h1">
          {WORD.map((letter, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed word, "l" repeats
            <span key={i} style={{ animationDelay: `${150 + i * 50}ms` } as CSSProperties}>
              {letter}
            </span>
          ))}
        </Word>
      </Brand>
      <Track>
        <Fill />
      </Track>
    </Screen>
  );
}
