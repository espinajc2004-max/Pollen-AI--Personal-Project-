import { NOTEBOOK_CATEGORIES } from '../../../common/constants.js';
import { IsText } from '../../../common/validation/validators.js';

export class SaveCategoryDto {
  @IsText({ max: NOTEBOOK_CATEGORIES.nameMax })
  name: string;
}
