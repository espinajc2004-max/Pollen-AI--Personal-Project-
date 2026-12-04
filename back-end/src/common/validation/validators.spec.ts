import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LONG_TEXT_MAX, TEXT_MAX } from '../constants.js';
import { IsDecimalNumber, IsText } from './validators.js';

class Dto {
  @IsText()
  name: string;

  @IsText({ max: LONG_TEXT_MAX, optional: true })
  note?: string;

  @IsDecimalNumber({ min: 0, max: 100 })
  grade: number;

  @IsDecimalNumber({ decimals: 0, optional: true })
  age?: number;
}

async function check(body: Record<string, unknown>) {
  const dto = plainToInstance(Dto, body);
  const errors = await validate(dto);
  return { dto, failed: errors.map((e) => e.property) };
}

describe('IsText', () => {
  it('trims the value', async () => {
    const { dto, failed } = await check({ name: '  Juan  ', grade: 90 });
    expect(failed).toEqual([]);
    expect(dto.name).toBe('Juan');
  });

  it.each([
    ['missing', undefined],
    ['empty after trim', '   '],
    ['not a string', 42],
    ['too long', 'x'.repeat(TEXT_MAX + 1)],
  ])('rejects %s', async (_, name) => {
    expect((await check({ name, grade: 90 })).failed).toEqual(['name']);
  });

  it('allows TEXT_MAX characters, and a custom max', async () => {
    expect((await check({ name: 'x'.repeat(TEXT_MAX), grade: 90 })).failed).toEqual([]);
    expect((await check({ name: 'a', note: 'x'.repeat(LONG_TEXT_MAX), grade: 90 })).failed).toEqual([]);
    expect((await check({ name: 'a', note: 'x'.repeat(LONG_TEXT_MAX + 1), grade: 90 })).failed).toEqual(['note']);
  });
});

describe('IsDecimalNumber', () => {
  it.each([95, 95.5, 95.55, 0, 100])('accepts %s', async (grade) => {
    expect((await check({ name: 'a', grade })).failed).toEqual([]);
  });

  it.each([
    ['3 decimals', 95.555],
    ['a numeric string', '95.5'],
    ['below min', -1],
    ['above max', 100.01],
    ['missing', undefined],
  ])('rejects %s', async (_, grade) => {
    expect((await check({ name: 'a', grade })).failed).toEqual(['grade']);
  });

  it('decimals: 0 takes whole numbers only', async () => {
    expect((await check({ name: 'a', grade: 1, age: 12 })).failed).toEqual([]);
    expect((await check({ name: 'a', grade: 1, age: 12.5 })).failed).toEqual(['age']);
  });

  it('explains the decimal rule', async () => {
    const errors = await validate(plainToInstance(Dto, { name: 'a', grade: 1.234 }));
    expect(Object.values(errors[0].constraints ?? {})).toContain(
      'grade must be a number with at most 2 decimal places',
    );
  });
});
