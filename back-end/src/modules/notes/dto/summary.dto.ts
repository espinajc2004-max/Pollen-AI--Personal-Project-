import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsInt,
  IsObject,
  IsOptional,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { NOTE_SUMMARY, NOTES } from '../../../common/constants.js';
import { IsText } from '../../../common/validation/validators.js';

const many = ({ value }: { value: unknown }) => (value == null ? [] : [value].flat());

export class SummarizeDto {
  @IsOptional()
  @Transform(({ value }) => many({ value }).map(Number))
  @ArrayMaxSize(NOTE_SUMMARY.maxPages, { message: `Pick up to ${NOTE_SUMMARY.maxPages} pages.` })
  @ArrayUnique({ message: 'Pick each page once.' })
  @IsInt({ each: true, message: 'Pick at least 1 page.' })
  @Min(1, { each: true, message: 'Pick at least 1 page.' })
  pages?: number[];
}

export class SummaryTopicDto {
  @IsText({ max: NOTES.titleMax })
  title: string;

  @IsObject({ message: 'Make the notes again, then add them.' })
  content: Record<string, unknown>;
}

export class SaveSummaryDto {
  @IsUUID('all', { message: 'Open a notebook first, then add the notes.' })
  notebookId: string;

  @IsText({ max: NOTES.titleMax })
  title: string;

  @IsText({ max: NOTE_SUMMARY.overviewMax, optional: true })
  overview?: string;

  @IsArray({ message: 'Pick at least 1 topic.' })
  @ArrayNotEmpty({ message: 'Pick at least 1 topic.' })
  @ArrayMaxSize(NOTE_SUMMARY.maxTopics, { message: `Pick up to ${NOTE_SUMMARY.maxTopics} topics.` })
  @ValidateNested({ each: true })
  @Type(() => SummaryTopicDto)
  topics: SummaryTopicDto[];
}
