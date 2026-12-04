import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { User } from '../../users/user.js';
import { ActivityService } from '../services/activity.service.js';

@Controller('activity')
export class ActivityController {
  constructor(private readonly activity: ActivityService) {}

  @Get()
  summary(@CurrentUser() user: User) {
    return this.activity.summary(user.id);
  }
}
