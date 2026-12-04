import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { pageOffset, toPage } from './page.js';
import { PAGE_SIZE, PAGE_SIZE_MAX } from '../constants.js';
import { PaginationQueryDto } from './pagination-query.dto.js';

const query = (plain: Record<string, unknown>) => plainToInstance(PaginationQueryDto, plain);

describe('PaginationQueryDto', () => {
  it('defaults to page 1 and the table page size', async () => {
    const q = query({});
    expect(q).toMatchObject({ page: 1, limit: PAGE_SIZE });
    expect(await validate(q)).toEqual([]);
  });

  it('converts query strings to numbers', async () => {
    const q = query({ page: '3', limit: '25' });
    expect(q).toMatchObject({ page: 3, limit: 25 });
    expect(await validate(q)).toEqual([]);
  });

  it.each([{ page: '0' }, { page: 'abc' }, { page: '1.5' }, { limit: '0' }, { limit: String(PAGE_SIZE_MAX + 1) }])(
    'rejects %o',
    async (plain) => {
      expect(await validate(query(plain))).not.toEqual([]);
    },
  );
});

describe('toPage / pageOffset', () => {
  it('builds the page shape', () => {
    expect(toPage(['a', 'b'], 25, { page: 3, limit: 10 })).toEqual({
      items: ['a', 'b'],
      total: 25,
      page: 3,
      limit: 10,
      pageCount: 3,
    });
  });

  it('has 0 pages when there are no rows', () => {
    expect(toPage([], 0, { page: 1, limit: 10 }).pageCount).toBe(0);
  });

  it('skips the rows of earlier pages', () => {
    expect(pageOffset({ page: 1, limit: 10 })).toBe(0);
    expect(pageOffset({ page: 3, limit: 10 })).toBe(20);
  });
});
