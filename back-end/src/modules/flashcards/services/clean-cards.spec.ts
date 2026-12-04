import { cleanCards } from './clean-cards.js';

describe('cleanCards', () => {
  const source = { file: 'notes.pdf', page: 2, quote: 'Stacks are LIFO.' };
  const card = (front: string, more: object = {}) => ({ front, back: 'Last in, first out.', source, ...more });

  it('keeps good cards, trimmed, and drops the rest', () => {
    const cards = cleanCards([
      card('  Stack  ', { back: '  Last in, first out. ' }),
      card('STACK'),
      card(''),
      card('No back', { back: '   ' }),
      card('No source', { source: undefined }),
      card('Bad page', { source: { ...source, page: 0 } }),
      card('x'.repeat(256)),
      card('Long back', { back: 'x'.repeat(2001) }),
      'not a card',
      card('Queue'),
    ]);
    expect(cards).toEqual([
      { front: 'Stack', back: 'Last in, first out.', source },
      { front: 'Queue', back: 'Last in, first out.', source },
    ]);
  });

  it('answers [] for anything but an array', () => {
    expect(cleanCards({ cards: [] })).toEqual([]);
    expect(cleanCards(undefined)).toEqual([]);
  });
});
