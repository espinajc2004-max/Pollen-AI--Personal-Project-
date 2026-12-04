import { useMutation } from "@tanstack/react-query";
import { postForm } from "@/lib/api";
import type { FlashcardValues, QUESTION_TYPES, QuizValues } from "../schema";

export type Question = {
  type: keyof typeof QUESTION_TYPES;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
  source: { file: string; page: number; quote: string };
};

export type Card = { front: string; back: string; source: Question["source"] };

export function useGeneratePractice() {
  return useMutation({
    mutationFn: (values: QuizValues | FlashcardValues): Promise<{ questions: Question[] } | { cards: Card[] }> => {
      const form = new FormData();
      for (const file of values.files) form.append("files", file);
      for (const page of values.pages) form.append("pages", String(page));
      if (values.make === "flashcards") {
        form.append("cardCount", String(values.cardCount));
        return postForm<{ cards: Card[] }>("/flashcards/generate", form);
      }
      form.append("difficulty", values.difficulty);
      form.append("questionCount", String(values.questionCount));
      form.append("timePerQuestion", String(values.timePerQuestion));
      form.append("answerMode", values.answerMode);
      form.append("category", values.category.trim());
      for (const type of values.types) form.append("types", type);
      return postForm<{ questions: Question[] }>("/practice/generate", form);
    },
  });
}
