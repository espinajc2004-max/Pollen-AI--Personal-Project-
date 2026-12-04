import { IsUUID, ValidateIf } from 'class-validator';

export class MovePracticeDto {
  @ValidateIf((body: MovePracticeDto) => body.categoryId !== null)
  @IsUUID('all', { message: 'Pick a category.' })
  categoryId: string | null;
}
