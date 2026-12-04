import type { Question } from "../create/_hooks/useGeneratePractice";

export const choicesFor = (q: Question) => (q.type === "true_false" ? ["True", "False"] : q.choices);

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

export const isCorrect = (q: Question, answer: string) => {
  const given = normalize(answer);
  return given !== "" && given === normalize(q.answer);
};

export const formatFinished = (at: string | Date) =>
  new Date(at).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h) return `${h}h ${m}m`;
  return m ? `${m}m ${s}s` : `${s}s`;
}

export function shuffle<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export type QuizState = {
  index: number;
  answers: string[];
  locked: boolean[];
  finished: boolean;
};

export type QuizAction =
  | { type: "answered"; value: string }
  | { type: "checked" }
  | { type: "moved"; index: number }
  | { type: "finished" }
  | { type: "restarted"; count: number };

export const startQuiz = (count: number): QuizState => ({
  index: 0,
  answers: Array(count).fill(""),
  locked: Array(count).fill(false),
  finished: false,
});

const replaceAt = <T>(items: T[], at: number, value: T) => items.map((item, i) => (i === at ? value : item));

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "answered":
      if (state.locked[state.index]) return state;
      return {
        ...state,
        answers: replaceAt(state.answers, state.index, action.value),
      };
    case "checked":
      return { ...state, locked: replaceAt(state.locked, state.index, true) };
    case "moved":
      return { ...state, index: action.index };
    case "finished":
      return { ...state, finished: true };
    case "restarted":
      return startQuiz(action.count);
  }
}
