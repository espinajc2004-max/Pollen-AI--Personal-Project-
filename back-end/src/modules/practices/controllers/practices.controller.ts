import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ActivityService } from '../../activity/services/activity.service.js';
import type { User } from '../../users/user.js';
import { MovePracticeDto } from '../dto/move-practice.dto.js';
import { RecordScoreDto } from '../dto/record-score.dto.js';
import { SavePracticeDto } from '../dto/save-practice.dto.js';
import { PracticesService } from '../services/practices.service.js';

@Controller('practices')
export class PracticesController {
  constructor(
    private readonly practices: PracticesService,
    private readonly activity: ActivityService,
  ) {}

  @Get()
  list(@CurrentUser() user: User) {
    return this.practices.list(user.id);
  }

  @Post()
  async save(@CurrentUser() user: User, @Body() body: SavePracticeDto) {
    const saved = await this.practices.save(user.id, body);
    await this.activity.record(user.id, 'quiz_made', saved.id);
    return saved;
  }

  @Patch(':id')
  @HttpCode(204)
  move(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string, @Body() body: MovePracticeDto) {
    return this.practices.move(user.id, id, body.categoryId);
  }

  @Post(':id/attempts')
  @HttpCode(200)
  async recordScore(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string, @Body() body: RecordScoreDto) {
    const result = await this.practices.recordScore(user.id, id, body);
    await this.activity.record(user.id, 'quiz_taken', id);
    return result;
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.practices.remove(user.id, id);
  }
}
