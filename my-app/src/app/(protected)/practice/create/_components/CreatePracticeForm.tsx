"use client";

import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type FieldErrors, type Resolver, useController, useForm, useWatch } from "react-hook-form";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { GeneratingOverlay } from "@/components/ui/feedback/GeneratingOverlay";
import { toast } from "@/components/ui/feedback/Toast";
import { fileKey } from "@/components/ui/forms/FileDrop";
import { Icon } from "@/components/ui/media/Icon";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { FLASHCARDS, PRACTICE } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { zodResolver } from "@/lib/zodResolver";
import { Flashcards } from "../../_components/Flashcards";
import { Quiz } from "../../_components/Quiz";
import { type NewDeck, type NewPractice, useRecordScore, useRecordStudy } from "../../_hooks/usePractices";
import { type SavedDocument, useDocuments } from "../_hooks/useDocuments";
import { useGeneratePractice } from "../_hooks/useGeneratePractice";
import { failureText, fieldErrors } from "../errors";
import { type FlashcardValues, isPdf, type PracticeValues, practiceSchema, type QuizValues } from "../schema";
import { DocPreview } from "./DocPreview";
import { DocumentsPanel } from "./DocumentsPanel";
import { PagePicker } from "./PagePicker";
import { PracticeReady } from "./PracticeReady";
import { SettingsPanel } from "./SettingsPanel";
import { Steps } from "./Steps";

type Step = "documents" | "pages" | "settings";

const LABELS: Record<Step, string> = {
  documents: "Documents",
  pages: "Pages",
  settings: "Settings",
};

const WRITING = {
  quiz: {
    title: "Writing your quiz…",
    steps: [
      "Reading your notes",
      "Finding the key ideas",
      "Writing the questions",
      "Checking each answer against your pages",
    ],
  },
  flashcards: {
    title: "Making your flashcards…",
    steps: [
      "Reading your notes",
      "Finding the key ideas",
      "Writing the cards",
      "Checking each answer against your pages",
    ],
  },
};

const CHECKS: Record<Step, (keyof PracticeValues)[]> = {
  documents: ["files"],
  pages: ["files", "pages"],
  settings: [],
};

const Form = styled.form`
  flex: 1;
  min-height: 0;
`;

const Workspace = styled.fieldset`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 1rem;
  height: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`;

const Current = styled.div`
  min-height: 0;

  &:focus {
    outline: none;
  }

  > [hidden] {
    display: none;
  }

  > * {
    height: 100%;
  }
`;

const Nav = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  column-gap: 0.75rem;

  > button:last-child {
    grid-column: -2 / -1;
  }

  @media (min-width: 48rem) {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
`;

const Failure = styled(Text)`
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: ${theme.color.pinkDark};

  &:not(:empty) {
    margin-bottom: 0.75rem;
    padding: 0.75rem 1rem;
    border: ${theme.border} solid ${theme.color.pink};
    border-radius: ${theme.radius.sm};
    background: ${theme.color.pinkTint};
  }

  @media (min-width: 48rem) {
    grid-column: 2;
    grid-row: 1;
    margin: 0;
    justify-content: center;

    &:not(:empty) {
      margin: 0;
    }
  }
`;

export function CreatePracticeForm({ hero, children }: { hero: ReactNode; children: ReactNode }) {
  const generate = useGeneratePractice();
  const busy = generate.isPending;
  const docs = useDocuments(select);
  const [previewing, setPreviewing] = useState<File>();
  const [deleting, setDeleting] = useState<SavedDocument>();
  const [step, setStep] = useState<Step>("documents");
  const current = useRef<HTMLDivElement>(null);
  const [answered, setAnswered] = useState<{
    at: number;
    start: boolean;
    id?: string;
  }>();
  const recordScore = useRecordScore();
  const recordStudy = useRecordStudy();
  const answer = answered?.at === generate.submittedAt ? answered : undefined;
  const {
    control,
    register,
    handleSubmit,
    trigger,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<PracticeValues, unknown, QuizValues | FlashcardValues>({
    resolver: zodResolver(practiceSchema) as unknown as Resolver<PracticeValues, unknown, QuizValues | FlashcardValues>,
    mode: "onSubmit",
    defaultValues: {
      make: "quiz",
      cardCount: FLASHCARDS.cardCounts[0],
      files: [],
      pages: [],
      questionCount: PRACTICE.questionCounts[0],
      timePerQuestion: 0,
      types: [],
      answerMode: "once",
      category: "",
    },
  });
  const files = useController({ control, name: "files" });
  const pages = useController({ control, name: "pages" });
  const make = useWatch({ control, name: "make" });
  const selected = files.field.value[0];
  const pdf = selected !== undefined && isPdf(selected);
  const steps: Step[] = selected && !pdf ? ["documents", "settings"] : ["documents", "pages", "settings"];
  const at = steps.indexOf(step);

  function go(next: Step) {
    flushSync(() => setStep(next));
    current.current?.focus();
  }

  async function next() {
    if (await trigger(CHECKS[step])) go(steps[at + 1]);
  }

  function showError(names: (keyof PracticeValues)[]) {
    if (names.includes("files")) go("documents");
    else if (names.includes("pages") && pdf) go("pages");
  }

  function select(file?: File) {
    files.field.onChange(file ? [file] : []);
    pages.field.onChange([]);
    clearErrors(["files", "pages"]);
  }

  const failToast = useRef<number | undefined>(undefined);

  const onValid = (values: QuizValues | FlashcardValues) => {
    if (failToast.current !== undefined) toast.dismiss(failToast.current);
    generate.mutate(values, {
      onError: (error) => {
        const found = fieldErrors(error);
        for (const [name, message] of found) setError(name, { message });
        showError(found.map(([name]) => name));
        const cards = values.make === "flashcards";
        failToast.current = toast.error(
          cards ? "Couldn't make flashcards" : "Couldn't create practice",
          found[0]?.[1] ?? failureText(error, cards ? "flashcards" : "questions"),
          { position: "top-right", duration: 0 },
        );
      },
    });
  };

  const onInvalid = (found: FieldErrors<PracticeValues>) => showError(Object.keys(found) as (keyof PracticeValues)[]);

  const { data, variables } = generate;
  const title = variables?.files[0].name.replace(/\.[^.]+$/, "") ?? "";
  let made: NewPractice | NewDeck | undefined;
  if (data && "questions" in data && variables?.make === "quiz") {
    made = {
      title,
      questions: data.questions,
      difficulty: variables.difficulty,
      answerMode: variables.answerMode,
      timePerQuestion: variables.timePerQuestion,
      category: variables.category.trim(),
    };
  } else if (data && "cards" in data) {
    made = { title, cards: data.cards };
  }
  const making = variables?.make ?? make;
  const failure = failureText(generate.error, making === "flashcards" ? "flashcards" : "questions");

  const savedId = answer?.id;
  const scoreFailed = {
    onError: (e: Error) => toast.error("Couldn't save your score", errorMessage(e)),
  };

  if (made && "cards" in made && answer?.start) {
    return (
      <Flashcards
        key={generate.submittedAt}
        cards={made.cards}
        title={made.title}
        onFinish={(marks, seconds) => savedId && recordStudy.mutate({ id: savedId, marks, seconds }, scoreFailed)}
        onExit={() => setAnswered({ at: generate.submittedAt, start: false })}
      />
    );
  }

  if (made && "questions" in made && answer?.start) {
    return (
      <Quiz
        key={generate.submittedAt}
        questions={made.questions}
        mode={made.answerMode}
        category={made.category || undefined}
        secondsPerQuestion={made.timePerQuestion * 60}
        onFinish={(score, answers, seconds) =>
          savedId && recordScore.mutate({ id: savedId, score, answers, seconds }, scoreFailed)
        }
        onExit={() => setAnswered({ at: generate.submittedAt, start: false })}
      />
    );
  }

  return (
    <>
      {step === "documents" && !docs.loading && docs.docs.length === 0 && hero}
      <Form noValidate aria-busy={busy} onSubmit={handleSubmit(onValid, onInvalid)}>
        <Workspace disabled={busy}>
          <Steps labels={steps.map((s) => LABELS[s])} current={at} onGo={(i) => go(steps[i])} />
          <Current ref={current} tabIndex={-1}>
            <div hidden={step !== "documents"}>
              <DocumentsPanel
                docs={docs.docs}
                selectedId={docs.pickedId}
                uploading={docs.uploading}
                error={docs.problem ?? errors.files?.message}
                onPick={docs.add}
                onSelect={docs.pick}
                onPreview={(doc) => docs.withFile(doc, setPreviewing)}
                onRemove={setDeleting}
              >
                {children}
              </DocumentsPanel>
            </div>
            {pdf && (
              <div hidden={step !== "pages"}>
                <PagePicker
                  key={fileKey(selected)}
                  file={selected}
                  value={pages.field.value}
                  onChange={(value) => {
                    pages.field.onChange(value);
                    clearErrors("pages");
                  }}
                  onPreview={() => setPreviewing(selected)}
                  error={errors.pages?.message}
                />
              </div>
            )}
            {selected && (
              <div hidden={step !== "settings"}>
                <SettingsPanel file={selected} control={control} register={register} errors={errors} />
              </div>
            )}
          </Current>
          <Nav>
            <Failure role="alert" $variant="small" $weight="bold">
              {failure && (
                <>
                  <Icon name="error" size="sm" />
                  {failure}
                </>
              )}
            </Failure>
            {at > 0 && (
              <Button variant="secondary" onClick={() => go(steps[at - 1])}>
                <Icon name="arrow_back" size="sm" />
                Back
              </Button>
            )}
            {step === "settings" ? (
              <Button key="create" type="submit" variant="create" loading={busy}>
                {make === "flashcards" ? "Make flashcards" : "Create practice"}
              </Button>
            ) : (
              <Button key="next" onClick={next}>
                Next
                <Icon name="arrow_forward" size="sm" />
              </Button>
            )}
          </Nav>
        </Workspace>
      </Form>
      {busy && selected && <GeneratingOverlay fileName={selected.name} {...WRITING[making]} />}
      {previewing && (
        <DocPreview key={fileKey(previewing)} file={previewing} onClose={() => setPreviewing(undefined)} />
      )}
      <Modal
        open={deleting !== undefined}
        size="sm"
        title={`Delete "${deleting?.name ?? ""}"?`}
        description="It will be gone from your saved documents for good."
        onClose={(value) => {
          if (value === "delete" && deleting) docs.remove(deleting);
          setDeleting(undefined);
        }}
        actions={
          <>
            <Button type="submit" variant="secondary" value="cancel">
              Cancel
            </Button>
            <Button type="submit" variant="delete" value="delete">
              Delete
            </Button>
          </>
        }
      />
      {made && !answer && (
        <PracticeReady
          key={generate.submittedAt}
          made={made}
          onAnswer={(start, id) => setAnswered({ at: generate.submittedAt, start, id })}
        />
      )}
    </>
  );
}
