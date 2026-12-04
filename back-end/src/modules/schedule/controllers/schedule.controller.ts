import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  ParseFilePipeBuilder,
  Post,
  Put,
  UnprocessableEntityException,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Throttle, hours } from '@nestjs/throttler';
import { SCHEDULE, SCHEDULE_FILE_TYPES } from '../../../common/constants.js';
import type { User } from '../../users/user.js';
import { AiServiceClient } from '../../practices/services/ai-service.client.js';
import { SaveScheduleDto } from '../dto/save-schedule.dto.js';
import { SaveTodosDto } from '../dto/save-todos.dto.js';
import { cleanClasses } from '../services/clean-classes.js';
import { ScheduleService } from '../services/schedule.service.js';

const fileError = (message: string) =>
  new BadRequestException({
    statusCode: 400,
    error: 'Bad Request',
    message: {
      files: [
        message === 'File is required'
          ? 'Upload a photo or PDF of your schedule.'
          : 'Upload a photo (PNG, JPEG, WEBP), a PDF or a text file.',
      ],
    },
  });

@Controller('schedule')
export class ScheduleController {
  constructor(
    private readonly aiService: AiServiceClient,
    private readonly schedule: ScheduleService,
  ) {}

  @Get()
  get(@CurrentUser() user: User) {
    return this.schedule.get(user.id);
  }

  @Put()
  save(@CurrentUser() user: User, @Body() body: SaveScheduleDto) {
    return this.schedule.save(user.id, body);
  }

  @Get('todos')
  getTodos(@CurrentUser() user: User) {
    return this.schedule.getTodos(user.id);
  }

  @Put('todos')
  saveTodos(@CurrentUser() user: User, @Body() body: SaveTodosDto) {
    return this.schedule.saveTodos(user.id, body);
  }

  @Throttle({ default: { limit: 20, ttl: hours(1) } })
  @Post('read')
  @HttpCode(200)
  @UseInterceptors(FilesInterceptor('files', 1, { limits: { fileSize: SCHEDULE.fileMaxMB * 1024 * 1024, fields: 0 } }))
  async read(
    @UploadedFiles(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({ fileType: SCHEDULE_FILE_TYPES, fallbackToMimetype: true, overrideMimeType: true })
        .build({ exceptionFactory: fileError }),
    )
    files: Express.Multer.File[],
  ) {
    const classes = cleanClasses(await this.aiService.readSchedule(files[0])).slice(0, SCHEDULE.maxClasses);
    if (!classes.length) {
      throw new UnprocessableEntityException("We couldn't find any classes in your schedule. Try a clearer photo.", {
        errorCode: 'NO_CLASSES',
      });
    }
    return { classes };
  }
}
