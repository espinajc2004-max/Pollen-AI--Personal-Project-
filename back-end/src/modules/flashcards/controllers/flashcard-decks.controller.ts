import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ActivityService } from '../../activity/services/activity.service.js';
import type { User } from '../../users/user.js';
import { RecordStudyDto } from '../dto/record-study.dto.js';
import { SaveDeckDto } from '../dto/save-deck.dto.js';
import { FlashcardDecksService } from '../services/flashcard-decks.service.js';

@Controller('flashcard-decks')
export class FlashcardDecksController {
  constructor(
    private readonly decks: FlashcardDecksService,
    private readonly activity: ActivityService,
  ) {}

  @Get()
  list(@CurrentUser() user: User) {
    return this.decks.list(user.id);
  }

  @Post()
  async save(@CurrentUser() user: User, @Body() body: SaveDeckDto) {
    const saved = await this.decks.save(user.id, body);
    await this.activity.record(user.id, 'cards_made', saved.id);
    return saved;
  }

  @Post(':id/attempts')
  @HttpCode(200)
  async recordStudy(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string, @Body() body: RecordStudyDto) {
    const result = await this.decks.recordStudy(user.id, id, body);
    await this.activity.record(user.id, 'cards_studied', id);
    return result;
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.decks.remove(user.id, id);
  }
}
