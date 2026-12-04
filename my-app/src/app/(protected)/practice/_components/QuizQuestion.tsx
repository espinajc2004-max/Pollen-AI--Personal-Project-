import styled, { keyframes } from "styled-components";
import { Input } from "@/components/ui/forms/Input";
import { Icon } from "@/components/ui/media/Icon";
import { MathText } from "@/components/ui/typography/MathText";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { Question } from "../create/_hooks/useGeneratePractice";
import { QUESTION_TYPES } from "../create/schema";
import { choicesFor } from "./quizState";

const Group = styled.fieldset`
  display: grid;
  gap: 1rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  > legend {
    display: grid;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
    padding: 0;
    overflow-wrap: anywhere;
  }

  h2:focus {
    outline: none;
  }

  @media (max-height: 50rem) {
    gap: 0.75rem;

    > legend {
      margin-bottom: 1.25rem;
    }
  }
`;

const pop = keyframes`
  0%, 100% { transform: scale(1); }
  40% { transform: scale(1.04); }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-0.375rem); }
  40%, 80% { transform: translateX(0.375rem); }
`;

const burst = keyframes`
  0% { opacity: 1; transform: translateY(-50%) scale(0.3); }
  100% { opacity: 0; transform: translateY(-50%) scale(1.4); }
`;

const Choice = styled.label`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 4rem;
  padding: 1rem 1.25rem;
  border: ${theme.border} solid ${theme.color.border};

  @media (max-height: 50rem) {
    min-height: 3.5rem;
    padding-block: 0.75rem;
  }
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  font-weight: ${theme.weight.semibold};
  overflow-wrap: anywhere;
  cursor: pointer;

  > input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }

  > [data-text] {
    flex: 1;
  }

  &:hover:not(:has(:disabled)) {
    background: ${theme.color.surfaceAlt};
  }

  &:has(:focus-visible) {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &:has(:checked) {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.blue};
    color: ${theme.color.blueDark};
  }

  &:has(:disabled) {
    cursor: default;
  }

  &[data-result="right"] {
    border-color: ${theme.color.green};
    background: ${theme.color.greenTint};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.green};
    color: ${theme.color.greenDark};
  }

  &[data-result="wrong"] {
    border-color: ${theme.color.pink};
    background: ${theme.color.pinkTint};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.pink};
    color: ${theme.color.pinkDark};
  }

  @media (prefers-reduced-motion: no-preference) {
    &[data-animate][data-result="right"] {
      animation: ${pop} 400ms ease-out;
    }

    &[data-animate][data-result="right"]::after {
      content: "";
      position: absolute;
      top: 50%;
      right: 1.5rem;
      width: 0.375rem;
      height: 0.375rem;
      border-radius: ${theme.radius.pill};
      background: ${theme.color.gold};
      box-shadow:
        -1.25rem -1rem 0 ${theme.color.gold},
        1rem -1.25rem 0 ${theme.color.green},
        -1.5rem 1rem 0 ${theme.color.blue},
        1.25rem 1rem 0 ${theme.color.pink},
        0 -1.75rem 0 ${theme.color.green},
        0 1.75rem 0 ${theme.color.blue};
      opacity: 0;
      pointer-events: none;
      animation: ${burst} 600ms ease-out;
    }

    &[data-animate][data-result="wrong"] {
      animation: ${shake} 400ms ease-in-out;
    }
  }
`;

const Letter = styled.span`
  display: grid;
  place-items: center;
  flex: none;
  width: 2rem;
  height: 2rem;
  border: ${theme.border} solid currentColor;
  border-radius: ${theme.radius.sm};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

const focusOnMount = (el: HTMLHeadingElement | null) => el?.focus();

type QuizQuestionProps = {
  question: Question;
  number: number;
  total: number;
  category?: string;
  answer: string;
  locked: boolean;
  showResult: boolean;
  animate?: boolean;
  onAnswer: (value: string) => void;
};

export function QuizQuestion({
  question: q,
  number,
  total,
  category,
  answer,
  locked,
  showResult,
  animate,
  onAnswer,
}: QuizQuestionProps) {
  return (
    <Group>
      <legend>
        <Text $variant="small" $tone="muted" $weight="bold">
          Question {number} of {total} · {QUESTION_TYPES[q.type]}
          {category && ` · ${category}`}
        </Text>
        <Text as="h2" $variant="h3" tabIndex={-1} ref={focusOnMount}>
          <MathText>{q.question}</MathText>
        </Text>
      </legend>

      {q.type === "identification" ? (
        <Input
          label="Your answer"
          placeholder="Type your answer"
          autoComplete="off"
          value={answer}
          disabled={locked}
          onChange={(e) => onAnswer(e.target.value)}
        />
      ) : (
        choicesFor(q).map((choice, i) => {
          const result = showResult && (choice === q.answer ? "right" : choice === answer ? "wrong" : undefined);
          return (
            <Choice
              key={choice}
              data-result={result || undefined}
              data-animate={animate && choice === answer ? "" : undefined}
            >
              <input
                type="radio"
                name={`question-${number}`}
                value={choice}
                checked={answer === choice}
                disabled={locked}
                onChange={() => onAnswer(choice)}
              />
              {q.type === "multiple_choice" && <Letter aria-hidden="true">{String.fromCharCode(65 + i)}</Letter>}
              <span data-text>
                <MathText>{choice}</MathText>
              </span>
              {result === "right" && <Icon name="check_circle" filled label="Right answer" />}
              {result === "wrong" && <Icon name="error" filled label="Your answer, wrong" />}
            </Choice>
          );
        })
      )}
    </Group>
  );
}
