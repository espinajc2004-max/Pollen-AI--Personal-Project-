import styled, { keyframes } from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { MathText } from "@/components/ui/typography/MathText";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { Question } from "../create/_hooks/useGeneratePractice";
import { SourceNote } from "./SourceNote";

const rise = keyframes`
  from { opacity: 0; transform: translateY(0.5rem); }
`;

const Box = styled.div`
  display: grid;
  gap: 0.25rem;
  padding: 1rem;
  border-radius: ${theme.radius.md};
  background: ${theme.color.greenTint};
  color: ${theme.color.greenDark};

  &[data-result="wrong"] {
    background: ${theme.color.pinkTint};
    color: ${theme.color.pinkDark};
  }

  > p:first-child {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  > p + p {
    color: ${theme.color.ink};
  }

  @media (prefers-reduced-motion: no-preference) {
    &[data-animate] {
      animation: ${rise} 300ms ease-out;
    }
  }
`;

type QuizFeedbackProps = {
  question: Question;
  answer: string;
  right: boolean;
  blankTitle?: string;
  animate?: boolean;
};

export function QuizFeedback({ question, answer, right, blankTitle = "Time's up", animate }: QuizFeedbackProps) {
  return (
    <Box data-result={right ? "right" : "wrong"} data-animate={animate ? "" : undefined}>
      <Text $weight="heavy">
        <Icon name={right ? "check_circle" : "error"} filled />
        {right ? "Correct!" : answer.trim() ? "Not quite" : blankTitle}
      </Text>
      {!right && (
        <Text $weight="bold">
          Answer: <MathText>{question.answer}</MathText>
        </Text>
      )}
      {question.explanation && (
        <Text $variant="small">
          <MathText>{question.explanation}</MathText>
        </Text>
      )}
      <SourceNote source={question.source} />
    </Box>
  );
}
