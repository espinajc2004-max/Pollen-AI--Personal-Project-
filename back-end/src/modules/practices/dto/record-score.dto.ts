import { ArrayMaxSize, IsArray, IsInt, IsString, Max, MaxLength, Min } from 'class-validator';
import { LONG_TEXT_MAX, PRACTICE } from '../../../common/constants.js';

export class RecordScoreDto {
  @IsInt({ message: 'Send a whole number.' })
  @Min(0, { message: 'Send a whole number.' })
  score: number;

  @IsArray({ message: 'Send one answer per question.' })
  @ArrayMaxSize(Math.max(...PRACTICE.questionCounts), { message: 'Send one answer per question.' })
  @IsString({ each: true, message: 'Each answer must be text.' })
  @MaxLength(LONG_TEXT_MAX, { each: true, message: `Each answer must be ${LONG_TEXT_MAX} characters or fewer.` })
  answers: string[];

  @IsInt({ message: 'Send the time in whole seconds.' })
  @Min(0, { message: 'Send the time in whole seconds.' })
  @Max(86_400, { message: 'Send the time in whole seconds.' })
  seconds: number;
}
