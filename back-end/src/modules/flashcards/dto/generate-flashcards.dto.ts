import { PickType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsIn } from 'class-validator';
import { FLASHCARDS } from '../../../common/constants.js';
import { GeneratePracticeDto } from '../../practices/dto/generate-practice.dto.js';

export class GenerateFlashcardsDto extends PickType(GeneratePracticeDto, ['pages'] as const) {
  @Type(() => Number)
  @IsIn(FLASHCARDS.cardCounts, { message: 'Choose how many cards.' })
  cardCount: number;
}
