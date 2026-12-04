import { cleanQuestions } from './clean-questions.js';

describe('cleanQuestions', () => {
  const source = { file: 'notes.pdf', page: 2, quote: 'A stack is LIFO.' };
  const mc = {
    type: 'multiple_choice',
    question: 'Which is LIFO?',
    choices: ['Stack', 'Queue', 'Deque', 'Heap'],
    answer: 'Stack',
    explanation: 'x',
    source,
  };
  const tf = {
    type: 'true_false',
    question: 'A queue is FIFO.',
    choices: [],
    answer: 'True',
    explanation: 'x',
    source,
  };
  const id = {
    type: 'identification',
    question: 'Removes the top item?',
    choices: ['junk'],
    answer: ' Pop ',
    explanation: 'x',
    source,
  };

  it('keeps well-formed questions of the asked types and tidies them', () => {
    const out = cleanQuestions([mc, tf, id], ['multiple_choice', 'true_false', 'identification']);
    expect(out).toHaveLength(3);
    expect(out[0].choices.sort()).toEqual(['Deque', 'Heap', 'Queue', 'Stack']);
    expect(out[2]).toMatchObject({ answer: 'Pop', choices: [], source });
  });

  it('drops questions without a usable source (where the answer is)', () => {
    const out = cleanQuestions(
      [
        { ...tf, source: undefined },
        { ...tf, question: 'b', source: { ...source, page: 0 } },
        { ...tf, question: 'c', source: { ...source, page: '2' } },
        { ...tf, question: 'd', source: { ...source, quote: '  ' } },
        { ...tf, question: 'e', source: { ...source, quote: 'x'.repeat(1001) } },
        { ...tf, question: 'f', source: { ...source, file: '  notes.pdf ', quote: ' A stack is LIFO. ' } },
      ],
      ['true_false'],
    );
    expect(out.map((q) => q.source)).toEqual([source]);
  });

  it('drops bad or unasked questions', () => {
    const out = cleanQuestions(
      [
        tf,
        { ...mc, answer: 'Tree' },
        { ...mc, choices: ['Stack', 'Stack', 'Queue', 'Heap'] },
        { ...mc, choices: ['Stack', 'Queue'] },
        { ...mc, question: '  ' },
        null,
        'text',
      ],
      ['multiple_choice'],
    );
    expect(out).toEqual([]);
  });

  it('drops a true-or-false answer that is not True/False, and repeated questions', () => {
    const out = cleanQuestions([{ ...tf, answer: 'Yes' }, tf, { ...tf, question: 'a QUEUE is fifo.' }], ['true_false']);
    expect(out).toHaveLength(1);
  });

  it('returns nothing for a non-array', () => {
    expect(cleanQuestions({ questions: [] }, ['true_false'])).toEqual([]);
  });
});
