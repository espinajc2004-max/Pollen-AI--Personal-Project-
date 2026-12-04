import { BadGatewayException, Body, Controller, HttpCode, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Throttle, hours } from '@nestjs/throttler';
import { PRACTICE } from '../../../common/constants.js';
import { AiServiceClient } from '../../practices/services/ai-service.client.js';
import { documentFilesPipe } from '../../practices/services/document-files.js';
import { GenerateFlashcardsDto } from '../dto/generate-flashcards.dto.js';
import { cleanCards } from '../services/clean-cards.js';

@Controller('flashcards')
export class FlashcardGeneratorController {
  constructor(private readonly aiService: AiServiceClient) {}

  @Throttle({ default: { limit: 20, ttl: hours(1) } })
  @Post('generate')
  @HttpCode(200)
  @UseInterceptors(
    FilesInterceptor('files', PRACTICE.maxFiles, {
      limits: { fileSize: PRACTICE.fileMaxMB * 1024 * 1024, fields: 10, fieldSize: 100 },
    }),
  )
  async generate(
    @Body() body: GenerateFlashcardsDto,
    @UploadedFiles(documentFilesPipe())
    files: Express.Multer.File[],
  ) {
    const raw = await this.aiService.generateFlashcards(files, { pages: body.pages, cardCount: body.cardCount });
    const cards = cleanCards(raw).slice(0, body.cardCount);
    if (cards.length < body.cardCount) {
      throw new BadGatewayException("Couldn't make the flashcards. Try again.", {
        cause: new Error(`Only ${cards.length} of ${body.cardCount} cards were usable`),
        errorCode: 'AI_FAILED',
      });
    }
    return { cards };
  }
}
