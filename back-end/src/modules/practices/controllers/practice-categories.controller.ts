import { Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../../users/user.js';
import { PracticesService } from '../services/practices.service.js';

@Controller('practice-categories')
export class PracticeCategoriesController {
  constructor(private readonly practices: PracticesService) {}

  @Get()
  list(@CurrentUser() user: User) {
    return this.practices.listCategories(user.id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.practices.removeCategory(user.id, id);
  }
}
