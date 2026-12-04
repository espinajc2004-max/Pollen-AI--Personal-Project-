import { ArrayMaxSize, IsArray, IsOptional } from 'class-validator';
import { TODOS } from '../../../common/constants.js';

export class SaveTodosDto {
  @IsArray({ message: 'Send the list of tasks.' })
  @ArrayMaxSize(TODOS.max, { message: `You can have up to ${TODOS.max} tasks.` })
  todos: unknown[];

  @IsArray({ message: 'Send the list of categories.' })
  @ArrayMaxSize(TODOS.maxCategories, { message: `You can have up to ${TODOS.maxCategories} categories.` })
  categories: unknown[];

  @IsOptional()
  @IsArray({ message: 'Send the history as a list.' })
  @ArrayMaxSize(TODOS.maxHistory, { message: `History keeps up to ${TODOS.maxHistory} tasks.` })
  history?: unknown[];
}
