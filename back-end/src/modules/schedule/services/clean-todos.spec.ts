import { cleanCategories, cleanHistory, cleanTodos } from './clean-todos.js';

const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;

describe('cleanCategories', () => {
  const hw = { id: id(1), name: 'Assignment', color: 'blue' };
  const at = (more: object) => ({ ...hw, ...more });

  it('keeps good categories, trimmed, and drops the rest', () => {
    expect(
      cleanCategories([
        at({ name: '  Assignment ' }),
        at({}),
        at({ id: id(2), name: 'ASSIGNMENT' }),
        at({ id: id(3), name: '' }),
        at({ id: id(4), name: 'x'.repeat(31) }),
        at({ id: id(5), name: 'Quiz', color: 'black' }),
        at({ id: 'nope', name: 'Lab' }),
        at({ id: id(6), name: 'Project', color: 'purple' }),
      ]),
    ).toEqual([hw, { id: id(6), name: 'Project', color: 'purple' }]);
    expect(cleanCategories('x')).toEqual([]);
  });
});

describe('cleanTodos', () => {
  const read = {
    id: '7f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b',
    categoryId: id(9),
    description: 'Chapter 3',
    done: false,
    day: 'tuesday',
  };
  const at = (more: object) => ({ ...read, ...more });
  const mine = new Set([id(9)]);

  it('keeps good tasks in their order, trimmed, and drops the rest', () => {
    const todos = cleanTodos(
      [
        at({ id: id(2), categoryId: null, description: '  Math p. 42 ', day: null, done: true }),
        read,
        at({}),
        at({ id: 'not-a-uuid' }),
        at({ id: undefined }),
        at({ id: id(3), description: '   ' }),
        at({ id: id(4), description: 'x'.repeat(201) }),
        at({ id: id(5), done: 'yes' }),
        at({ id: id(6), day: 'someday' }),
        at({ id: id(7), day: undefined }),
        at({ id: id(8), categoryId: id(1) }),
        'not a task',
      ],
      mine,
    );
    expect(todos).toEqual([{ id: id(2), categoryId: null, description: 'Math p. 42', done: true, day: null }, read]);
  });

  it('reads a task saved before categories (title, no categoryId) with no category', () => {
    expect(cleanTodos([{ id: id(1), title: 'Old task', done: false, day: null }], mine)).toEqual([
      { id: id(1), categoryId: null, description: 'Old task', done: false, day: null },
    ]);
  });

  it('answers [] for anything but an array', () => {
    expect(cleanTodos({ todos: [] }, mine)).toEqual([]);
    expect(cleanTodos(undefined, mine)).toEqual([]);
  });
});

describe('cleanHistory', () => {
  const task = { id: id(1), categoryId: id(9), description: 'Essay', done: false, day: null };
  const at = (more: object) => ({ ...task, status: 'done', at: '2026-10-29T08:00:00Z', ...more });

  it('keeps good items newest first, a category gone = none, and drops the rest', () => {
    expect(
      cleanHistory(
        [
          at({}),
          at({ id: id(2), status: 'deleted', at: '2026-10-29T10:00:00Z', categoryId: id(5) }),
          at({}),
          at({ id: id(3), status: 'lost' }),
          at({ id: id(4), at: 'yesterday' }),
          at({ id: id(6), description: '' }),
        ],
        new Set([id(9)]),
      ),
    ).toEqual([
      { ...task, id: id(2), categoryId: null, status: 'deleted', at: '2026-10-29T10:00:00.000Z' },
      { ...task, status: 'done', at: '2026-10-29T08:00:00.000Z' },
    ]);
    expect(cleanHistory(undefined, new Set())).toEqual([]);
  });
});
