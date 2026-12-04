import { BadGatewayException, Body, Controller, HttpCode, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Throttle, hours } from '@nestjs/throttler';
import { NOTE_SUMMARY, PRACTICE } from '../../../common/constants.js';
import { AiServiceClient } from '../../practices/services/ai-service.client.js';
import { documentFilesPipe } from '../../practices/services/document-files.js';
import type { User } from '../../users/user.js';
import { SaveSummaryDto, SummarizeDto } from '../dto/summary.dto.js';
import { NotesService } from '../services/notes.service.js';
import { toSummary } from '../services/summary-content.js';

@Controller('notes')
export class NoteSummaryController {
  constructor(
    private readonly aiService: AiServiceClient,
    private readonly notes: NotesService,
  ) {}

  @Throttle({ default: { limit: 20, ttl: hours(1) } })
  @Post('summarize')
  @HttpCode(200)
  @UseInterceptors(
    FilesInterceptor('files', 1, {
      limits: { fileSize: PRACTICE.fileMaxMB * 1024 * 1024, fields: NOTE_SUMMARY.maxPages + 5, fieldSize: 100 },
    }),
  )
  async summarize(
    @Body() body: SummarizeDto,
    @UploadedFiles(documentFilesPipe())
    files: Express.Multer.File[],
  ) {
    const summary = toSummary(await this.aiService.summarize(files[0], body.pages));
    if (!summary) {
      throw new BadGatewayException("Couldn't write your notes. Try again.", {
        cause: new Error('No usable topic in the summary'),
        errorCode: 'AI_FAILED',
      });
    }
    return summary;
  }

  @Post('summary')
  saveSummary(@CurrentUser() user: User, @Body() body: SaveSummaryDto) {
    return this.notes.createSummary(user.id, body);
  }
}
