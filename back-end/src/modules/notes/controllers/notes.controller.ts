import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ActivityService } from '../../activity/services/activity.service.js';
import type { User } from '../../users/user.js';
import { CreateNoteDto, NotebookQueryDto, ReorderNotesDto, UpdateNoteDto } from '../dto/save-note.dto.js';
import { NotesService } from '../services/notes.service.js';

@Controller('notes')
export class NotesController {
  constructor(
    private readonly notes: NotesService,
    private readonly activity: ActivityService,
  ) {}

  @Get()
  list(@CurrentUser() user: User, @Query() query: NotebookQueryDto) {
    return this.notes.list(user.id, query.notebookId);
  }

  @Get('archived')
  listArchived(@CurrentUser() user: User, @Query() query: NotebookQueryDto) {
    return this.notes.listArchived(user.id, query.notebookId);
  }

  @Put('order')
  @HttpCode(204)
  reorder(@CurrentUser() user: User, @Body() body: ReorderNotesDto) {
    return this.notes.reorder(user.id, body);
  }

  @Post()
  async create(@CurrentUser() user: User, @Body() body: CreateNoteDto) {
    const note = await this.notes.create(user.id, body);
    await this.activity.record(user.id, 'note', note.id);
    return note;
  }

  @Get(':id')
  get(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.notes.get(user.id, id);
  }

  @Patch(':id')
  async update(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateNoteDto) {
    const saved = await this.notes.update(user.id, id, body);
    if (body.title !== undefined || body.content !== undefined) await this.activity.record(user.id, 'note', id);
    return saved;
  }

  @Post(':id/archive')
  @HttpCode(200)
  archive(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.notes.setArchived(user.id, id, true);
  }

  @Post(':id/restore')
  @HttpCode(200)
  restore(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.notes.setArchived(user.id, id, false);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.notes.remove(user.id, id);
  }
}
