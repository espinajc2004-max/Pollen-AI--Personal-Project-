import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsDefined, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { DECIMALS, TEXT_MAX } from '../constants.js';

type FieldOptions = { optional?: boolean };

export function IsText({ max = TEXT_MAX, optional = false }: FieldOptions & { max?: number } = {}) {
  return applyDecorators(
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    optional ? IsOptional() : IsNotEmpty(),
    IsString(),
    MaxLength(max),
  );
}

export function IsDecimalNumber({
  decimals = DECIMALS,
  min = -Number.MAX_SAFE_INTEGER,
  max = Number.MAX_SAFE_INTEGER,
  optional = false,
}: FieldOptions & { decimals?: number; min?: number; max?: number } = {}) {
  return applyDecorators(
    optional ? IsOptional() : IsDefined(),
    IsNumber(
      { allowNaN: false, allowInfinity: false, maxDecimalPlaces: decimals },
      { message: `$property must be a number with at most ${decimals} decimal places` },
    ),
    Min(min),
    Max(max),
  );
}
