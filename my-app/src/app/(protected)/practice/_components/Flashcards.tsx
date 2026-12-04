"use client";

import { type KeyboardEvent, useState } from "react";
import styled from "styled-components";
import { Button, iconButtonStyles } from "@/components/ui/actions/Button";
import { Progress } from "@/components/ui/feedback/Progress";
import { Icon } from "@/components/ui/media/Icon";
import { MathText } from "@/components/ui/typography/MathText";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { useStudyClock } from "../_hooks/useStudyClock";
import type { Card } from "../create/_hooks/useGeneratePractice";
import { SourceNote } from "./SourceNote";
import { PausedCard, StudyClock } from "./StudyClock";

const Screen = styled.div`
  display: grid;
  align-content: start;
  gap: 1.5rem;
  width: 100%;
  max-width: 40rem;
  margin: 0 auto;
  padding-bottom: 2rem;

  @media (min-width: 48rem) {
    align-content: center;
    min-height: calc(100dvh - 6.5rem);
    padding-bottom: 0;
  }
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;

  > :nth-child(2) {
    flex: 1;
    min-width: 0;
  }
`;

const Quit = styled.button`
  ${iconButtonStyles}`;

const CardButton = styled.button`
  display: grid;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: center;
  cursor: pointer;
  perspective: 75rem;

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 4px;
    border-radius: ${theme.radius.md};
  }
`;

const Inner = styled.span`
  display: grid;
  transform-style: preserve-3d;

  [aria-pressed="true"] > & {
    transform: rotateY(180deg);
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: transform 400ms ease;
  }
`;

const Face = styled.span`
  grid-area: 1 / 1;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 0.75rem;
  min-height: 16rem;
  padding: 1.5rem 1.25rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  overflow-wrap: anywhere;
  backface-visibility: hidden;

  &[data-side="back"] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.blue};
    transform: rotateY(180deg);
  }

  @media (min-width: 48rem) {
    min-height: 20rem;
    padding: 2rem;
  }
`;

const Side = styled(Text)`
  padding: 0.125rem 0.75rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surfaceAlt};
  text-transform: uppercase;

  [data-side="back"] > & {
    background: ${theme.color.surface};
    color: ${theme.color.blueDark};
  }
`;

const Hint = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;

  > [data-wide] {
    grid-column: 1 / -1;
  }

  > [data-back] {
    grid-column: 1 / -1;
    order: 1;
  }

  @media (min-width: 64rem) {
    display: flex;

    > * {
      min-width: 10rem;
    }

    > [data-back] {
      order: 0;
      margin-right: auto;
    }
  }
`;

const GOT_IT = {
  bg: theme.color.greenDark,
  fg: theme.color.surface,
  edge: `color-mix(in srgb, ${theme.color.greenDark} 75%, black)`,
};

const Score = styled.div`
  width: 100%;
  max-width: 24rem;
  margin-top: 0.5rem;
`;

const Done = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  padding: 2.5rem 1rem;
  text-align: center;
`;

const DoneBadge = styled.span`
  display: grid;
  place-items: center;
  width: 5rem;
  height: 5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.goldTint};
`;

const DoneActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1rem;
`;

type FlashcardsProps = {
  cards: Card[];
  title: string;
  onExit: () => void;
  onFinish?: (marks: boolean[], seconds: number) => void;
  exitLabel?: string;
};

export function Flashcards({ cards, title, onFinish, onExit, exitLabel = "Done" }: FlashcardsProps) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [marks, setMarks] = useState<(boolean | undefined)[]>(() => cards.map(() => undefined));
  const [finished, setFinished] = useState(false);
  const time = useStudyClock(!finished);
  const card = cards[index];
  const known = marks.filter(Boolean).length;

  function goTo(i: number) {
    setIndex(i);
    setFlipped(false);
  }

  function mark(gotIt: boolean) {
    const next = marks.with(index, gotIt);
    setMarks(next);
    if (index < cards.length - 1) return goTo(index + 1);
    const done = next.map(Boolean);
    const seconds = Math.min(86_400, time.seconds);
    onFinish?.(done, seconds);
    setFinished(true);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowRight" && marks[index] !== undefined && index < cards.length - 1) goTo(index + 1);
    else if (e.key === "ArrowLeft" && index > 0) goTo(index - 1);
  }

  if (finished) {
    const learning = cards.length - known;
    return (
      <Screen>
        <Done>
          <DoneBadge>
            <Icon name="emoji_events" size="xl" color="goldDark" filled />
          </DoneBadge>
          <Text as="h2" $variant="h3">
            You got {known} of {cards.length} cards!
          </Text>
          <Text $tone="muted">
            {title}
            {learning > 0 && ` · ${learning} still learning`}
          </Text>
          <Score>
            <Progress label="Got it" value={known} max={cards.length} variant="success" />
          </Score>
          <DoneActions>
            <Button
              variant="secondary"
              onClick={() => {
                setMarks(cards.map(() => undefined));
                time.restart();
                setFinished(false);
                goTo(0);
              }}
            >
              Study again
            </Button>
            <Button onClick={onExit}>{exitLabel}</Button>
          </DoneActions>
        </Done>
      </Screen>
    );
  }

  return (
    <Screen>
      <Top>
        <Quit type="button" aria-label="Stop studying" onClick={onExit}>
          <Icon name="close" />
        </Quit>
        <Progress label={`Card ${index + 1} of ${cards.length}`} value={index + 1} max={cards.length} hideLabel />
        <StudyClock seconds={time.seconds} paused={time.paused} onPause={time.pause} onResume={time.resume} />
      </Top>

      <Text as="h2" $variant="h4">
        {title}
      </Text>

      {time.paused ? (
        <PausedCard seconds={time.seconds} onResume={time.resume} />
      ) : (
        <>
          <div aria-live="polite">
            <CardButton type="button" aria-pressed={flipped} onClick={() => setFlipped(!flipped)} onKeyDown={onKeyDown}>
              <Inner key={index}>
                <Face data-side="front" aria-hidden={flipped}>
                  <Side as="span" $variant="small" $weight="heavy" $tone="muted">
                    Question
                  </Side>
                  <Text as="span" $variant="h3">
                    <MathText>{card.front}</MathText>
                  </Text>
                  <Hint as="span" $variant="small" $tone="muted" $weight="bold">
                    <Icon name="visibility" size="sm" />
                    Tap to see the answer
                  </Hint>
                </Face>
                <Face data-side="back" aria-hidden={!flipped}>
                  <Side as="span" $variant="small" $weight="heavy">
                    Answer
                  </Side>
                  <Text as="span" $variant="lead" $weight="bold">
                    <MathText>{card.back}</MathText>
                  </Text>
                </Face>
              </Inner>
            </CardButton>
          </div>

          {flipped && <SourceNote source={card.source} />}

          <Actions>
            <Button data-back="" variant="secondary" disabled={index === 0} onClick={() => goTo(index - 1)}>
              <Icon name="arrow_back" size="sm" />
              Back
            </Button>
            {flipped ? (
              <>
                <Button variant="delete" aria-pressed={marks[index] === false} onClick={() => mark(false)}>
                  <Icon name="close" size="sm" />
                  Still learning
                </Button>
                <Button colors={GOT_IT} aria-pressed={marks[index] === true} onClick={() => mark(true)}>
                  <Icon name="check" size="sm" />
                  Got it
                </Button>
              </>
            ) : (
              <Button data-wide="" onClick={() => setFlipped(true)}>
                <Icon name="visibility" size="sm" />
                Show answer
              </Button>
            )}
          </Actions>
        </>
      )}
    </Screen>
  );
}
