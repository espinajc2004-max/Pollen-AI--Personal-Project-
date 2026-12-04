import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteJson, getJson, patchJson, postJson } from "@/lib/api";
import type { Card, Question } from "../create/_hooks/useGeneratePractice";
import type { AnswerMode, PracticeValues } from "../create/schema";

export type Category = { id: string; name: string };

export type Practice = {
  id: string;
  title: string;
  questions: Question[];
  difficulty: PracticeValues["difficulty"];
  answerMode: AnswerMode;
  timePerQuestion: number;
  categoryId: string | null;
  lastScore: number | null;
  attempts: number;
  lastTakenAt: string | null;
  lastAnswers: string[] | null;
  lastDurationSeconds: number | null;
  createdAt: string;
};

export type NewPractice = Omit<
  Practice,
  "id" | "categoryId" | "lastScore" | "attempts" | "lastTakenAt" | "lastAnswers" | "lastDurationSeconds" | "createdAt"
> & { category: string };

export const practiceApi = {
  listPractices: () => getJson<Practice[]>("/practices"),

  savePractice: (practice: NewPractice) => postJson<Practice>("/practices", practice),

  movePractice: ({ id, categoryId }: { id: string; categoryId: string | null }) =>
    patchJson(`/practices/${id}`, { categoryId }),

  deletePractice: (id: string) => deleteJson(`/practices/${id}`),

  recordScore: ({ id, ...attempt }: { id: string; score: number; answers: string[]; seconds: number }) =>
    postJson(`/practices/${id}/attempts`, attempt),

  listCategories: () => getJson<Category[]>("/practice-categories"),

  deleteCategory: (id: string) => deleteJson(`/practice-categories/${id}`),

  listDecks: () => getJson<Deck[]>("/flashcard-decks"),

  saveDeck: (deck: NewDeck) => postJson<Deck>("/flashcard-decks", deck),

  deleteDeck: (id: string) => deleteJson(`/flashcard-decks/${id}`),

  recordStudy: ({ id, ...round }: { id: string; marks: boolean[]; seconds: number }) =>
    postJson(`/flashcard-decks/${id}/attempts`, round),
};

export type Deck = {
  id: string;
  title: string;
  cards: Card[];
  lastScore: number | null;
  attempts: number;
  lastTakenAt: string | null;
  lastMarks: boolean[] | null;
  lastDurationSeconds: number | null;
  createdAt: string;
};
export type NewDeck = Pick<Deck, "title" | "cards">;

const PRACTICES = ["practices"] as const;
const CATEGORIES = ["practice-categories"] as const;
const DECKS = ["flashcard-decks"] as const;

export const usePractices = () => useQuery({ queryKey: PRACTICES, queryFn: practiceApi.listPractices });

export const useCategories = (options: { throwOnError?: false } = {}) =>
  useQuery({
    queryKey: CATEGORIES,
    queryFn: practiceApi.listCategories,
    ...options,
  });

function useChange<V, R>(
  mutationFn: (vars: V) => Promise<R>,
  touches: (typeof PRACTICES | typeof CATEGORIES | typeof DECKS)[],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => Promise.all(touches.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
}

export const useSavePractice = () => useChange(practiceApi.savePractice, [PRACTICES, CATEGORIES]);
export const useMovePractice = () => useChange(practiceApi.movePractice, [PRACTICES]);
export const useDeletePractice = () => useChange(practiceApi.deletePractice, [PRACTICES]);
export const useRecordScore = () => useChange(practiceApi.recordScore, [PRACTICES]);
export const useDeleteCategory = () => useChange(practiceApi.deleteCategory, [PRACTICES, CATEGORIES]);

export const useDecks = () => useQuery({ queryKey: DECKS, queryFn: practiceApi.listDecks });
export const useSaveDeck = () => useChange(practiceApi.saveDeck, [DECKS]);
export const useDeleteDeck = () => useChange(practiceApi.deleteDeck, [DECKS]);
export const useRecordStudy = () => useChange(practiceApi.recordStudy, [DECKS]);
