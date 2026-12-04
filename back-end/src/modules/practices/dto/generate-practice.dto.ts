import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsIn, IsInt, IsOptional, Min } from 'class-validator';
import {
  ANSWER_MODES,
  type AnswerMode,
  DIFFICULTIES,
  type Difficulty,
  PRACTICE,
  QUESTION_TYPES,
  type QuestionType,
} from '../../../common/constants.js';
import { IsText } from '../../../common/validation/validators.js';

const many = ({ value }: { value: unknown }) => (value == null ? [] : [value].flat());

export class GeneratePracticeDto {
  @IsIn(DIFFICULTIES, { message: 'Choose a difficulty.' })
  difficulty: Difficulty;

  @Type(() => Number)
  @IsIn(PRACTICE.questionCounts, { message: 'Choose how many questions.' })
  questionCount: number;

  @Transform(many)
  @ArrayMinSize(1, { message: 'Choose at least 1 question type.' })
  @ArrayUnique({ message: 'Choose each question type once.' })
  @IsIn(QUESTION_TYPES, { each: true, message: 'Choose at least 1 question type.' })
  types: QuestionType[];

  @Type(() => Number)
  @IsIn(PRACTICE.timeLimits, { message: 'Choose a time per question.' })
  timePerQuestion: number;

  @IsIn(ANSWER_MODES, { message: 'Choose how to answer.' })
  answerMode: AnswerMode;

  @IsText({ max: PRACTICE.categoryMaxLength, optional: true })
  category?: string;

  @IsOptional()
  @Transform(({ value }) => many({ value }).map(Number))
  @ArrayMaxSize(PRACTICE.maxPages, { message: `Pick up to ${PRACTICE.maxPages} pages.` })
  @ArrayUnique({ message: 'Pick each page once.' })
  @IsInt({ each: true, message: 'Pick at least 1 page.' })
  @Min(1, { each: true, message: 'Pick at least 1 page.' })
  pages?: number[];
}
