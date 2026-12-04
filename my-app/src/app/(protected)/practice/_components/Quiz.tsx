"use client";

import { type FormEvent, useId, useReducer, useRef, useState } from "react";
import { flushSync } from "react-dom";
import styled from "styled-components";
import { Button, iconButtonStyles } from "@/components/ui/actions/Button";
import { Progress } from "@/components/ui/feedback/Progress";
import { Toggle } from "@/components/ui/forms/Toggle";
import { Icon } from "@/components/ui/media/Icon";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { useStudyClock } from "../_hooks/useStudyClock";
import type { Question } from "../create/_hooks/useGeneratePractice";
import type { AnswerMode } from "../create/schema";
import { QuizFeedback } from "./QuizFeedback";
import { QuizNav } from "./QuizNav";
import { QuizQuestion } from "./QuizQuestion";
import { QuizResults } from "./QuizResults";
import { QuizTimer } from "./QuizTimer";
import { isCorrect, quizReducer, shuffle, startQuiz } from "./quizState";
import { PausedCard, StudyClock } from "./StudyClock";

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
    gap: 1.5rem;
  }

  @media (min-width: 64rem) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 40rem) minmax(13rem, 1fr);
    grid-template-rows: auto auto;
    column-gap: 2rem;
    max-width: none;

    > * {
      grid-column: 2;
    }
  }
`;

const Side = styled.aside`
  display: grid;
  gap: 0.75rem;
  align-content: start;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};

  @media (min-width: 64rem) {
    && {
      grid-column: 3;
      grid-row: 1 / -1;
    }
    align-self: center;
    max-width: 16rem;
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

const Form = styled.form`
  display: grid;
  gap: 1.5rem;
  align-self: center;

  > [role="status"]:empty {
    margin-top: -1.5rem;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 0.75rem;

  > :last-child {
    flex: 1;
  }

  @media (min-width: 30rem) {
    justify-content: flex-end;

    > :last-child {
      flex: none;
      min-width: 10rem;
    }
  }
`;

const MOTION_KEY = "edu.quiz.animations";
function readMotion() {
  try {
    return localStorage.getItem(MOTION_KEY) !== "off";
  } catch {
    return true;
  }
}
function saveMotion(on: boolean) {
  try {
    localStorage.setItem(MOTION_KEY, on ? "on" : "off");
  } catch {}
}

type QuizProps = {
  questions: Question[];
  mode: AnswerMode;
  category?: string;
  secondsPerQuestion: number;
  onFinish?: (score: number, answers: string[], seconds: number) => void;
  onExit: () => void;
  exitLabel?: string;
};

export function Quiz({ questions: given, mode, category, secondsPerQuestion, onFinish, onExit, exitLabel }: QuizProps) {
  const [questions, setQuestions] = useState(() => shuffle(given));
  const [ended, setEnded] = useState<{ at: Date; seconds: number }>();
  const [state, dispatch] = useReducer(quizReducer, given.length, startQuiz);
  const [quitting, setQuitting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [started, setStarted] = useState(false);
  const time = useStudyClock(started && !state.finished);
  const [motion, setMotion] = useState(readMotion);
  const [fresh, setFresh] = useState<number>();
  const id = useId();
  const mainButton = useRef<HTMLButtonElement>(null);
  const { index, answers, locked } = state;
  const q = questions[index];
  const answer = answers[index];
  const isLocked = locked[index];
  const isLast = index === questions.length - 1;
  const unanswered = answers.filter((a, i) => a.trim() === "" && !locked[i]).length;
  const done = answers.filter((a) => a.trim() !== "").length;
  const checked = mode === "once" && isLocked;
  const right = checked && isCorrect(q, answer);
  if (time.paused && fresh !== undefined) setFresh(undefined);

  if (state.finished) {
    return (
      <QuizResults
        questions={questions}
        answers={answers}
        category={category}
        onRetry={() => {
          setQuestions(shuffle(given));
          time.restart();
          setFresh(undefined);
          dispatch({ type: "restarted", count: given.length });
        }}
        onExit={onExit}
        exitLabel={exitLabel}
        finishedAt={ended?.at}
        seconds={ended?.seconds}
      />
    );
  }

  const goTo = (i: number) => {
    setFresh(undefined);
    dispatch({ type: "moved", index: i });
  };

  function lock() {
    const inQuestion = document.activeElement?.closest("fieldset");
    flushSync(() => {
      dispatch({ type: "checked" });
      setFresh(index);
    });
    if (inQuestion) mainButton.current?.focus();
  }

  function finish() {
    const at = new Date();
    const seconds = Math.min(86_400, time.seconds);
    setEnded({ at, seconds });
    dispatch({ type: "finished" });
    onFinish?.(
      answers.filter((a, i) => isCorrect(questions[i], a)).length,
      given.map((q) => answers[questions.indexOf(q)]),
      seconds,
    );
  }

  function timeUp() {
    lock();
    if (mode === "review" && !isLast) goTo(index + 1);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (mode === "once" && !isLocked) {
      if (answer.trim()) lock();
    } else if (!isLast) goTo(index + 1);
    else if (unanswered > 0) setSubmitting(true);
    else finish();
  }

  let label = isLast ? "Submit" : "Next";
  if (mode === "once") label = !isLocked ? "Check" : isLast ? "See results" : "Continue";

  return (
    <Screen>
      <Top>
        <Quit type="button" aria-label="Quit test" onClick={() => setQuitting(true)}>
          <Icon name="close" />
        </Quit>
        <Progress
          label={`Question ${index + 1} of ${questions.length}`}
          value={index + 1}
          max={questions.length}
          hideLabel
        />
        {secondsPerQuestion > 0 && (
          <QuizTimer
            key={index}
            seconds={secondsPerQuestion}
            running={started && !isLocked && !time.paused}
            onExpire={timeUp}
          />
        )}
        <StudyClock seconds={time.seconds} paused={time.paused} onPause={time.pause} onResume={time.resume} />
      </Top>

      {time.paused ? (
        <PausedCard seconds={time.seconds} onResume={time.resume} />
      ) : (
        <>
          <Form noValidate onSubmit={submit}>
            <QuizQuestion
              key={index}
              question={q}
              number={index + 1}
              total={questions.length}
              category={category}
              answer={answer}
              locked={isLocked}
              showResult={checked}
              animate={motion && fresh === index}
              onAnswer={(value) => dispatch({ type: "answered", value })}
            />

            {/* biome-ignore lint/a11y/useSemanticElements: <output> allows only phrasing content; the feedback has paragraphs */}
            <div role="status">
              {checked && (
                <QuizFeedback question={q} answer={answer} right={right} animate={motion && fresh === index} />
              )}
            </div>

            <Actions>
              {mode === "review" && (
                <Button variant="secondary" disabled={index === 0} onClick={() => goTo(index - 1)}>
                  Back
                </Button>
              )}
              <Button
                ref={mainButton}
                type="submit"
                variant={checked && !right ? "delete" : "primary"}
                disabled={mode === "once" && !isLocked && !answer.trim()}
              >
                {label}
              </Button>
            </Actions>
          </Form>

          <Side aria-labelledby={`${id}-nav`}>
            <div>
              <Text as="h2" id={`${id}-nav`} $variant="body" $weight="heavy">
                Questions
              </Text>
              <Text $variant="small" $tone="muted">
                {done} of {questions.length} answered · tap a number to jump
              </Text>
            </div>
            <QuizNav
              answers={answers}
              current={index}
              onJump={goTo}
              results={
                mode === "once"
                  ? locked.map((l, i) => (l ? isCorrect(questions[i], answers[i]) : undefined))
                  : undefined
              }
            />
          </Side>
        </>
      )}

      <Modal
        open={!started}
        size="sm"
        title="Ready to start?"
        description={`${questions.length} questions · ${mode === "once" ? "Locked answers" : "Change answers"} · ${
          secondsPerQuestion ? `${secondsPerQuestion / 60} min each` : "No time limit"
        }`}
        onClose={(value) => {
          if (value !== "start") return onExit();
          setStarted(true);
        }}
        actions={
          <>
            <Button type="submit" variant="secondary" value="cancel">
              Not now
            </Button>
            <Button type="submit" value="start" data-autofocus>
              Start
            </Button>
          </>
        }
      >
        <Toggle
          label="Animations"
          hint="Your answer pops when it's right and shakes when it's wrong."
          checked={motion}
          onChange={(e) => {
            setMotion(e.target.checked);
            saveMotion(e.target.checked);
          }}
        />
      </Modal>
      <Modal
        open={quitting}
        size="sm"
        title="Quit this test?"
        description="Your answers so far won't be kept."
        onClose={(value) => {
          setQuitting(false);
          if (value === "quit") onExit();
        }}
        actions={
          <>
            <Button type="submit" variant="secondary" value="stay" data-autofocus>
              Keep going
            </Button>
            <Button type="submit" variant="delete" value="quit">
              Quit
            </Button>
          </>
        }
      />
      <Modal
        open={submitting}
        size="sm"
        title="Submit your test?"
        description={`${unanswered} question${unanswered === 1 ? " has" : "s have"} no answer yet. They count as wrong.`}
        onClose={(value) => {
          setSubmitting(false);
          if (value === "submit") finish();
        }}
        actions={
          <>
            <Button type="submit" variant="secondary" value="back" data-autofocus>
              Go back
            </Button>
            <Button type="submit" value="submit">
              Submit
            </Button>
          </>
        }
      />
    </Screen>
  );
}
