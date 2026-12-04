import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../../users/user.js';
import { CreateNotebookDto, UpdateNotebookDto } from '../dto/save-notebook.dto.js';
import { NotebooksService } from '../services/notebooks.service.js';

@Controller('notebooks')
export class NotebooksController {
  constructor(private readonly notebooks: NotebooksService) {}

  @Get()
  list(@CurrentUser() user: User) {
    return this.notebooks.list(user.id);
  }

  @Post()
  create(@CurrentUser() user: User, @Body() body: CreateNotebookDto) {
    return this.notebooks.create(user.id, body);
  }

  @Get(':id')
  get(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.notebooks.get(user.id, id);
  }

  @Patch(':id')
  update(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateNotebookDto) {
    return this.notebooks.update(user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.notebooks.remove(user.id, id);
  }
}
