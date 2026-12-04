"use client";

import { useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { Question } from "../create/_hooks/useGeneratePractice";
import { QuizFeedback } from "./QuizFeedback";
import { QuizNav } from "./QuizNav";
import { QuizQuestion } from "./QuizQuestion";
import { isCorrect } from "./quizState";

const Layout = styled.div`
  display: grid;
  gap: 1.5rem;
  width: 100%;
  max-width: 40rem;
  margin: 0 auto;
  padding-bottom: 2rem;

  @media (min-width: 64rem) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 40rem) minmax(13rem, 1fr);
    align-items: start;
    column-gap: 2rem;
    max-width: none;
  }
`;

const Main = styled.div`
  display: grid;
  gap: 1.5rem;

  @media (min-width: 64rem) {
    grid-column: 2;
  }
`;

const Side = styled.aside`
  display: grid;
  gap: 0.75rem;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};

  @media (min-width: 64rem) {
    grid-column: 3;
    position: sticky;
    top: 1rem;
    max-width: 16rem;
  }
`;

const Top = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

const Steps = styled.div`
  display: flex;
  gap: 0.75rem;

  > * {
    flex: 1;
  }

  @media (min-width: 30rem) {
    justify-content: space-between;

    > * {
      flex: none;
      min-width: 8rem;
    }
  }
`;

type QuizReviewProps = {
  questions: Question[];
  answers: string[];
  onClose: () => void;
};

export function QuizReview({ questions, answers, onClose }: QuizReviewProps) {
  const results = questions.map((q, i) => isCorrect(q, answers[i]));
  const wrong = results.filter((right) => !right).length;
  const [index, setIndex] = useState(() => Math.max(0, results.indexOf(false)));
  const q = questions[index];

  return (
    <Layout>
      <Main>
        <Top>
          <Button variant="secondary" onClick={onClose}>
            <Icon name="arrow_back" size="sm" />
            Back to results
          </Button>
          <Text $variant="small" $tone="muted" $weight="bold">
            {wrong === 0 ? "All right!" : `${wrong} to fix`}
          </Text>
        </Top>

        <QuizQuestion
          key={index}
          question={q}
          number={index + 1}
          total={questions.length}
          answer={answers[index]}
          locked
          showResult
          onAnswer={() => {}}
        />
        <QuizFeedback question={q} answer={answers[index]} right={results[index]} blankTitle="No answer" />

        <Steps>
          <Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            Previous
          </Button>
          <Button variant="secondary" disabled={index === questions.length - 1} onClick={() => setIndex(index + 1)}>
            Next
          </Button>
        </Steps>
      </Main>

      <Side aria-labelledby="review-nav">
        <div>
          <Text as="h2" id="review-nav" $variant="body" $weight="heavy">
            Questions
          </Text>
          <Text $variant="small" $tone="muted">
            {questions.length - wrong} of {questions.length} right · tap a number to jump
          </Text>
        </div>
        <QuizNav answers={answers} current={index} onJump={setIndex} results={results} />
      </Side>
    </Layout>
  );
}
