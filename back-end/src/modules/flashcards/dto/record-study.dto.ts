import { ArrayMaxSize, IsArray, IsBoolean, IsInt, Max, Min } from 'class-validator';
import { FLASHCARDS } from '../../../common/constants.js';

export class RecordStudyDto {
  @IsArray({ message: 'Send one mark per card.' })
  @ArrayMaxSize(Math.max(...FLASHCARDS.cardCounts), { message: 'Send one mark per card.' })
  @IsBoolean({ each: true, message: 'Send one mark per card.' })
  marks: boolean[];

  @IsInt({ message: 'Send the time in whole seconds.' })
  @Min(0, { message: 'Send the time in whole seconds.' })
  @Max(86_400, { message: 'Send the time in whole seconds.' })
  seconds: number;
}
