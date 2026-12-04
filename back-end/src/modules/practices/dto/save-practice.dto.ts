import { ArrayNotEmpty, IsArray, IsIn } from 'class-validator';
import {
  ANSWER_MODES,
  type AnswerMode,
  DIFFICULTIES,
  type Difficulty,
  PRACTICE,
  PRACTICE_LIMITS,
} from '../../../common/constants.js';
import { IsText } from '../../../common/validation/validators.js';

export class SavePracticeDto {
  @IsText({ max: PRACTICE_LIMITS.title })
  title: string;

  @IsArray({ message: 'Make the test again, then save it.' })
  @ArrayNotEmpty({ message: 'Make the test again, then save it.' })
  questions: unknown[];

  @IsIn(DIFFICULTIES, { message: 'Choose a difficulty.' })
  difficulty: Difficulty;

  @IsIn(ANSWER_MODES, { message: 'Choose how to answer.' })
  answerMode: AnswerMode;

  @IsIn(PRACTICE.timeLimits, { message: 'Choose a time per question.' })
  timePerQuestion: number;

  @IsText({ max: PRACTICE.categoryMaxLength, optional: true })
  category?: string;
}
