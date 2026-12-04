import { Global, Module } from '@nestjs/common';
import { ActivityController } from './controllers/activity.controller.js';
import { ActivityService } from './services/activity.service.js';

@Global()
@Module({
  controllers: [ActivityController],
  providers: [ActivityService],
  exports: [ActivityService],
})
export class ActivityModule {}
