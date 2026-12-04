import { ArrayNotEmpty, IsArray } from 'class-validator';
import { FLASHCARD_LIMITS } from '../../../common/constants.js';
import { IsText } from '../../../common/validation/validators.js';

export class SaveDeckDto {
  @IsText({ max: FLASHCARD_LIMITS.title })
  title: string;

  @IsArray({ message: 'Make the flashcards again, then save them.' })
  @ArrayNotEmpty({ message: 'Make the flashcards again, then save them.' })
  cards: unknown[];
}
