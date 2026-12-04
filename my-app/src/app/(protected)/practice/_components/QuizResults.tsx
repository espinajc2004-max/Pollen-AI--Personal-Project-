"use client";

import { useState } from "react";
import styled, { keyframes } from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Progress } from "@/components/ui/feedback/Progress";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { Question } from "../create/_hooks/useGeneratePractice";
import { QuizReview } from "./QuizReview";
import { formatDuration, formatFinished, isCorrect } from "./quizState";

const Screen = styled.div`
  display: grid;
  align-content: start;
  gap: 2rem;
  width: 100%;
  max-width: 40rem;
  margin: 0 auto;
  padding-bottom: 2rem;

  @media (min-width: 48rem) {
    align-content: center;
    min-height: calc(100dvh - 6.5rem);
    padding-bottom: 0;
  }

  @media (max-height: 50rem) {
    gap: 1.25rem;
  }

  h2:focus {
    outline: none;
  }
`;

type Level = {
  cheer: string;
  icon: IconName;
  iconColor: keyof typeof theme.color;
  main: string;
  tint: string;
  dark: string;
  text: string;
};

const level = (percent: number): Level =>
  percent >= 80
    ? {
        cheer: "Great job!",
        icon: "emoji_events",
        iconColor: "goldDark",
        main: theme.color.green,
        tint: theme.color.greenTint,
        dark: theme.color.greenDark,
        text: theme.color.greenDark,
      }
    : percent >= 50
      ? {
          cheer: "Nice work, keep going!",
          icon: "star",
          iconColor: "goldDark",
          main: theme.color.blue,
          tint: theme.color.blueTint,
          dark: theme.color.blueDark,
          text: theme.color.blueDark,
        }
      : {
          cheer: "Keep practicing!",
          icon: "local_fire_department",
          iconColor: "pink",
          main: theme.color.gold,
          tint: theme.color.goldTint,
          dark: theme.color.goldDark,
          text: theme.color.ink,
        };

const popIn = keyframes`
  0% { opacity: 0; transform: scale(0.4); }
  60% { opacity: 1; transform: scale(1.12); }
  100% { transform: scale(1); }
`;

const burst = keyframes`
  0% { opacity: 1; transform: scale(0.3); }
  100% { opacity: 0; transform: scale(1.6); }
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(0.75rem); }
`;

const Card = styled.section<{ $level: Level }>`
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  padding: 2rem 1rem 1.5rem;
  border: ${theme.border} solid ${(p) => p.$level.main};
  border-radius: ${theme.radius.md};
  background: ${(p) => p.$level.tint};
  box-shadow: 0 ${theme.edge} 0 ${(p) => p.$level.dark};
  text-align: center;

  > div:last-child {
    width: 100%;
  }

  [data-cheer] {
    color: ${(p) => p.$level.text};
  }

  @media (min-width: 48rem) {
    padding: 2.5rem 2rem 2rem;
  }

  @media (max-height: 50rem) {
    padding-block: 1.5rem;
  }
`;

const Badge = styled.span<{ $level: Level }>`
  position: relative;
  display: grid;
  place-items: center;
  width: 6rem;
  height: 6rem;
  margin-bottom: 0.5rem;
  border: ${theme.border} solid ${(p) => p.$level.main};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${(p) => p.$level.dark};

  @media (max-height: 50rem) {
    width: 5rem;
    height: 5rem;
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${popIn} 500ms ease-out both;

    &[data-confetti]::after {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      width: 0.5rem;
      height: 0.5rem;
      margin: -0.25rem;
      border-radius: ${theme.radius.pill};
      background: ${theme.color.gold};
      box-shadow:
        -4rem -1.5rem 0 ${theme.color.gold},
        4rem -1.5rem 0 ${theme.color.green},
        -3.5rem 2rem 0 ${theme.color.blue},
        3.5rem 2rem 0 ${theme.color.pink},
        -2rem -4rem 0 ${theme.color.pink},
        2rem -4rem 0 ${theme.color.blue},
        0 -4.5rem 0 ${theme.color.green},
        -5rem 0.25rem 0 ${theme.color.green};
      opacity: 0;
      pointer-events: none;
      animation: ${burst} 900ms ease-out 300ms;
    }
  }
`;

const Stats = styled.dl`
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  gap: 0.75rem;
  width: 100%;
  margin: 1rem 0 0.5rem;

  > div {
    --main: ${theme.color.green};
    --tint: ${theme.color.greenTint};
    --dark: ${theme.color.greenDark};
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    padding: 1rem 0.5rem;
    border: ${theme.border} solid var(--main);
    border-radius: ${theme.radius.md};
    background: ${theme.color.surface};
    box-shadow: 0 ${theme.edge} 0 var(--dark);
    color: var(--dark);
  }

  > div[data-result="wrong"] {
    --main: ${theme.color.pink};
    --tint: ${theme.color.pinkTint};
    --dark: ${theme.color.pinkDark};
  }

  > div[data-result="time"] {
    --main: ${theme.color.blue};
    --tint: ${theme.color.blueTint};
    --dark: ${theme.color.blueDark};
  }

  @media (max-height: 50rem) {
    margin-top: 0.5rem;

    > div {
      padding-block: 0.75rem;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    > div {
      animation: ${rise} 400ms ease-out both;
    }
    > div:nth-child(1) {
      animation-delay: 250ms;
    }
    > div:nth-child(2) {
      animation-delay: 350ms;
    }
    > div:nth-child(3) {
      animation-delay: 450ms;
    }
  }

  dt {
    display: grid;
    justify-items: center;
    gap: 0.25rem;
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.bold};
  }

  dt > :first-child {
    box-sizing: content-box;
    padding: 0.375rem;
    border-radius: ${theme.radius.pill};
    background: var(--tint);
  }

  dd {
    margin: 0;
    font-size: ${theme.text.h3};
    font-weight: ${theme.weight.heavy};
    line-height: ${theme.leading.tight};
  }
`;

const Actions = styled.div`
  display: flex;
  flex-direction: column-reverse;
  gap: 0.75rem;

  @media (min-width: 30rem) {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
  }
`;

const focusOnMount = (el: HTMLHeadingElement | null) => el?.focus();

type QuizResultsProps = {
  questions: Question[];
  answers: string[];
  category?: string;
  onRetry: () => void;
  onExit: () => void;
  exitLabel?: string;
  finishedAt?: string | Date | null;
  seconds?: number | null;
};

export function QuizResults({
  questions,
  answers,
  category,
  onRetry,
  onExit,
  exitLabel = "Back to Create practice",
  finishedAt,
  seconds,
}: QuizResultsProps) {
  const [reviewing, setReviewing] = useState(false);
  const score = questions.filter((q, i) => isCorrect(q, answers[i])).length;
  const wrong = questions.length - score;
  const percent = Math.round((score / questions.length) * 100);
  const result = level(percent);

  if (reviewing) return <QuizReview questions={questions} answers={answers} onClose={() => setReviewing(false)} />;

  return (
    <Screen>
      <Card aria-labelledby="quiz-score" $level={result}>
        <Badge $level={result} data-confetti={percent >= 80 ? "" : undefined}>
          <Icon name={result.icon} size="xl" color={result.iconColor} filled />
        </Badge>
        <Text data-cheer $variant="lead" $weight="heavy">
          {result.cheer}
        </Text>
        <Text as="h2" id="quiz-score" $variant="h2" tabIndex={-1} ref={focusOnMount}>
          You got {score} of {questions.length} right
        </Text>
        {(category || finishedAt) && (
          <Text $variant="small" $tone="muted" $weight="bold">
            {[category, finishedAt && `Finished ${formatFinished(finishedAt)}`].filter(Boolean).join(" · ")}
          </Text>
        )}
        <Stats>
          <div>
            <dt>
              <Icon name="check_circle" size="sm" filled />
              Right
            </dt>
            <dd>{score}</dd>
          </div>
          <div data-result="wrong">
            <dt>
              <Icon name="error" size="sm" filled />
              Wrong
            </dt>
            <dd>{wrong}</dd>
          </div>
          {seconds != null && (
            <div data-result="time">
              <dt>
                <Icon name="timer" size="sm" filled />
                Time
              </dt>
              <dd>{formatDuration(seconds)}</dd>
            </div>
          )}
        </Stats>
        <Progress label="Score" value={percent} variant="success" showValue hideLabel />
      </Card>

      <Actions>
        <Button variant="secondary" onClick={onExit}>
          {exitLabel}
        </Button>
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
        <Button onClick={() => setReviewing(true)}>{wrong > 0 ? "Review mistakes" : "Review answers"}</Button>
      </Actions>
    </Screen>
  );
}
