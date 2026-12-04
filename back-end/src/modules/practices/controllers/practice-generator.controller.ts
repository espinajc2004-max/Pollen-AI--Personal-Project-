import { BadGatewayException, Body, Controller, HttpCode, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Throttle, hours } from '@nestjs/throttler';
import { PRACTICE } from '../../../common/constants.js';
import { GeneratePracticeDto } from '../dto/generate-practice.dto.js';
import { AiServiceClient } from '../services/ai-service.client.js';
import { cleanQuestions } from '../services/clean-questions.js';
import { documentFilesPipe } from '../services/document-files.js';

@Controller('practice')
export class PracticeGeneratorController {
  constructor(private readonly aiService: AiServiceClient) {}

  @Throttle({ default: { limit: 20, ttl: hours(1) } })
  @Post('generate')
  @HttpCode(200)
  @UseInterceptors(
    FilesInterceptor('files', PRACTICE.maxFiles, {
      limits: { fileSize: PRACTICE.fileMaxMB * 1024 * 1024, fields: 20, fieldSize: 100 },
    }),
  )
  async generate(
    @Body() body: GeneratePracticeDto,
    @UploadedFiles(documentFilesPipe())
    files: Express.Multer.File[],
  ) {
    const raw = await this.aiService.generate(files, {
      pages: body.pages,
      difficulty: body.difficulty,
      questionCount: body.questionCount,
      types: body.types,
    });
    const questions = cleanQuestions(raw, body.types).slice(0, body.questionCount);
    if (questions.length < body.questionCount) {
      throw new BadGatewayException("Couldn't write the questions. Try again.", {
        cause: new Error(`Only ${questions.length} of ${body.questionCount} questions were usable`),
        errorCode: 'AI_FAILED',
      });
    }
    return { questions };
  }
}
