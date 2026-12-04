import { OmitType, PartialType } from '@nestjs/mapped-types';
import { ArrayMaxSize, ArrayUnique, IsArray, IsIn, IsObject, IsOptional, IsUUID } from 'class-validator';
import { NOTEBOOKS, NOTES } from '../../../common/constants.js';
import { IsText } from '../../../common/validation/validators.js';

export class CreateNoteDto {
  @IsUUID('all', { message: 'Open a notebook first, then make the note.' })
  notebookId: string;

  @IsOptional()
  @IsUUID('all', { message: "That note couldn't be found. Refresh the page and try again." })
  parentId?: string;

  @IsText({ max: NOTES.titleMax, optional: true })
  title?: string;

  @IsOptional()
  @IsObject({ message: "This note couldn't be saved. Refresh the page and try again." })
  content?: Record<string, unknown>;
}

export class UpdateNoteDto extends PartialType(OmitType(CreateNoteDto, ['notebookId', 'parentId'] as const)) {
  @IsOptional()
  @IsIn(NOTEBOOKS.colors, { message: 'Pick one of the colours.' })
  color?: (typeof NOTEBOOKS.colors)[number] | null;
}

export class ReorderNotesDto {
  @IsArray()
  @ArrayMaxSize(NOTES.maxNotes)
  @ArrayUnique()
  @IsUUID('all', { each: true, message: "Those notes couldn't be moved. Refresh the page and try again." })
  ids: string[];
}

export class NotebookQueryDto {
  @IsUUID('all', { message: 'Open a notebook first.' })
  notebookId: string;
}
