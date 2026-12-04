import { Module } from '@nestjs/common';
import { PracticesModule } from '../practices/practices.module.js';
import { ScheduleController } from './controllers/schedule.controller.js';
import { ScheduleService } from './services/schedule.service.js';

@Module({
  imports: [PracticesModule],
  controllers: [ScheduleController],
  providers: [ScheduleService],
})
export class ScheduleModule {}
