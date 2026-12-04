import { z } from "zod";
import { FLASHCARDS, PRACTICE } from "@/lib/constants";

export const DIFFICULTIES = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
} as const;

export const QUESTION_TYPES = {
  true_false: "True or false",
  identification: "Identification",
  multiple_choice: "Multiple choice",
} as const;

export const ANSWER_MODES = {
  once: "Lock each answer",
  review: "Change answers until I submit",
} as const;

export type AnswerMode = keyof typeof ANSWER_MODES;

const keys = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

export const isPdf = (file: File) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

export const MAKES = { quiz: "Quiz", flashcards: "Flashcards" } as const;

const docs = z.object({
  files: z
    .array(z.instanceof(File))
    .min(1, "Upload a document, then pick it.")
    .max(PRACTICE.maxFiles, `Upload up to ${PRACTICE.maxFiles} documents.`),
  pages: z.array(z.number().int().min(1)).max(PRACTICE.maxPages, `Pick up to ${PRACTICE.maxPages} pages.`),
});

const quiz = docs.extend({
  make: z.literal("quiz"),
  difficulty: z.enum(keys(DIFFICULTIES), { error: "Choose a difficulty." }),
  questionCount: z.literal(PRACTICE.questionCounts, {
    error: "Choose how many questions.",
  }),
  timePerQuestion: z.literal(PRACTICE.timeLimits, {
    error: "Choose a time per question.",
  }),
  types: z.array(z.enum(keys(QUESTION_TYPES))).min(1, "Choose at least 1 question type."),
  answerMode: z.enum(keys(ANSWER_MODES), { error: "Choose how to answer." }),
  category: z.string().trim().max(PRACTICE.categoryMaxLength, `Up to ${PRACTICE.categoryMaxLength} characters only.`),
});

const flashcards = docs.extend({
  make: z.literal("flashcards"),
  cardCount: z.literal(FLASHCARDS.cardCounts, {
    error: "Choose how many cards.",
  }),
});

export const practiceSchema = z
  .discriminatedUnion("make", [quiz, flashcards])
  .refine((data) => !isPdf(data.files[0]) || data.pages.length > 0, {
    error: "Pick at least 1 page.",
    path: ["pages"],
    when: (payload) => docs.safeParse(payload.value).success,
  });

export type PracticeValues = Omit<z.input<typeof quiz>, "make"> &
  Omit<z.input<typeof flashcards>, "make"> & { make: keyof typeof MAKES };
export type QuizValues = z.output<typeof quiz>;
export type FlashcardValues = z.output<typeof flashcards>;
