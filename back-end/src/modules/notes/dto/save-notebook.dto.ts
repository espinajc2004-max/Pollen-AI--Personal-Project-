import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { NOTEBOOKS } from '../../../common/constants.js';
import { IsText } from '../../../common/validation/validators.js';

export class CreateNotebookDto {
  @IsText({ max: NOTEBOOKS.titleMax })
  title: string;

  @IsOptional()
  @IsIn(NOTEBOOKS.colors, { message: 'Pick one of the colours.' })
  color?: (typeof NOTEBOOKS.colors)[number];

  @IsOptional()
  @IsUUID('all', { message: 'Pick one of your categories.' })
  categoryId?: string | null;
}

export class UpdateNotebookDto extends PartialType(CreateNotebookDto) {}
