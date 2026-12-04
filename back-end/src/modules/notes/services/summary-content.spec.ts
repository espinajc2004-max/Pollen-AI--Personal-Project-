import { toSummary } from './summary-content.js';

describe('toSummary', () => {
  const block = (type: string, fields: object = {}) => ({ type, text: '', items: [], rows: [], ...fields });

  it('keeps every topic with usable blocks, bold in lists and tables included', () => {
    const summary = toSummary({
      title: 'Photosynthesis',
      overview: 'How leaves make food.',
      topics: [
        {
          title: 'Light-dependent reactions',
          blocks: [
            block('heading'),
            block('paragraph', { text: '**Photosynthesis** turns **light energy** into chemical energy.' }),
            block('numbered', { items: ['**Light** is absorbed by **photosystem II**.', '**Water** is split.'] }),
          ],
        },
        { title: 'Two stages', blocks: [block('heading')] },
        {
          title: 'Calvin cycle',
          blocks: [
            block('heading', { text: 'Comparison' }),
            block('table', {
              rows: [
                ['**Stage**', '**Location**'],
                ['**Light-dependent**', '**Light**, **water**'],
                ['**Calvin cycle**', '**G3P** (**glucose**)'],
              ],
            }),
          ],
        },
      ],
    });
    expect(summary?.topics.map((t) => t.title)).toEqual(['Light-dependent reactions', 'Calvin cycle']);
    expect(summary?.topics[0].content.content?.map((n) => n.type)).toEqual(['paragraph', 'orderedList']);
    const cell = summary?.topics[1].content.content?.[1].content?.[2].content?.[1].content?.[0].content;
    expect(cell).toEqual([
      { type: 'text', text: 'G3P', marks: [{ type: 'bold' }] },
      { type: 'text', text: ' (' },
      { type: 'text', text: 'glucose', marks: [{ type: 'bold' }] },
      { type: 'text', text: ')' },
    ]);
  });

  it('is null when nothing is usable', () => {
    expect(toSummary(null)).toBeNull();
    expect(toSummary({ title: 'x', topics: [{ title: 'y', blocks: [block('video', { text: 'z' })] }] })).toBeNull();
  });
});
