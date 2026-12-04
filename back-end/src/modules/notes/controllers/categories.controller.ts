import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../../users/user.js';
import { SaveCategoryDto } from '../dto/save-category.dto.js';
import { CategoriesService } from '../services/categories.service.js';

@Controller('notebook-categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  list(@CurrentUser() user: User) {
    return this.categories.list(user.id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() body: SaveCategoryDto) {
    return this.categories.create(user.id, body);
  }

  @Patch(':id')
  rename(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string, @Body() body: SaveCategoryDto) {
    return this.categories.rename(user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.categories.remove(user.id, id);
  }
}
