import { FLASHCARD_LIMITS } from '../../../common/constants.js';
import { cleanSource, type Source } from '../../practices/services/clean-questions.js';

export type Card = {
  front: string;
  back: string;
  source: Source;
};

export function cleanCards(raw: unknown): Card[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Card[] = [];
  for (const item of raw as Partial<Card>[]) {
    const front = typeof item?.front === 'string' ? item.front.trim() : '';
    const back = typeof item?.back === 'string' ? item.back.trim() : '';
    const source = cleanSource(item?.source);
    if (
      !front ||
      !back ||
      !source ||
      front.length > FLASHCARD_LIMITS.front ||
      back.length > FLASHCARD_LIMITS.back ||
      seen.has(front.toLowerCase())
    ) {
      continue;
    }
    seen.add(front.toLowerCase());
    out.push({ front, back, source });
  }
  return out;
}
