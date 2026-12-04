import { Module } from '@nestjs/common';
import { PracticeCategoriesController } from './controllers/practice-categories.controller.js';
import { PracticeGeneratorController } from './controllers/practice-generator.controller.js';
import { PracticesController } from './controllers/practices.controller.js';
import { AiServiceClient } from './services/ai-service.client.js';
import { PracticesService } from './services/practices.service.js';

@Module({
  controllers: [PracticeGeneratorController, PracticesController, PracticeCategoriesController],
  providers: [AiServiceClient, PracticesService],
  exports: [AiServiceClient],
})
export class PracticesModule {}
