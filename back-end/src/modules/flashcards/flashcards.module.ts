import { Module } from '@nestjs/common';
import { PracticesModule } from '../practices/practices.module.js';
import { FlashcardDecksController } from './controllers/flashcard-decks.controller.js';
import { FlashcardGeneratorController } from './controllers/flashcard-generator.controller.js';
import { FlashcardDecksService } from './services/flashcard-decks.service.js';

@Module({
  imports: [PracticesModule],
  controllers: [FlashcardGeneratorController, FlashcardDecksController],
  providers: [FlashcardDecksService],
})
export class FlashcardsModule {}
