import { type QuestionType, SOURCE_LIMITS } from '../../../common/constants.js';

export type Question = {
  type: QuestionType;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
  source: Source;
};

export type Source = { file: string; page: number; quote: string };

export function cleanQuestions(raw: unknown, types: QuestionType[]): Question[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const item of raw as Partial<Question>[]) {
    const type = item?.type;
    const question = typeof item?.question === 'string' ? item.question.trim() : '';
    const answer = typeof item?.answer === 'string' ? item.answer.trim() : '';
    const explanation = typeof item?.explanation === 'string' ? item.explanation.trim() : '';
    const source = cleanSource(item?.source);
    if (!type || !types.includes(type) || !question || !answer || !source || seen.has(question.toLowerCase())) {
      continue;
    }

    let choices: string[] = [];
    if (type === 'multiple_choice') {
      choices = Array.isArray(item.choices) ? item.choices.map((c) => String(c).trim()).filter(Boolean) : [];
      if (choices.length !== 4 || new Set(choices).size !== 4 || !choices.includes(answer)) continue;
      choices = shuffle(choices);
    }
    if (type === 'true_false' && !['True', 'False'].includes(answer)) continue;

    seen.add(question.toLowerCase());
    out.push({ type, question, choices, answer, explanation, source });
  }
  return out;
}

export function cleanSource(raw: unknown): Source | null {
  const { file, page, quote } = (raw ?? {}) as Partial<Record<keyof Source, unknown>>;
  if (typeof file !== 'string' || typeof quote !== 'string' || !Number.isInteger(page) || (page as number) < 1) {
    return null;
  }
  const clean = { file: file.trim(), page: page as number, quote: quote.trim() };
  if (
    !clean.file ||
    !clean.quote ||
    clean.file.length > SOURCE_LIMITS.file ||
    clean.quote.length > SOURCE_LIMITS.quote
  ) {
    return null;
  }
  return clean;
}

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
