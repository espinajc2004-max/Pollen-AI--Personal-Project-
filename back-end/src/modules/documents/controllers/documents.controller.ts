import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  StreamableFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Throttle, hours } from '@nestjs/throttler';
import { PRACTICE } from '../../../common/constants.js';
import type { User } from '../../users/user.js';
import { documentFilesPipe } from '../../practices/services/document-files.js';
import { DocumentsService } from '../services/documents.service.js';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Get()
  list(@CurrentUser() user: User) {
    return this.documents.list(user.id);
  }

  @Throttle({ default: { limit: 60, ttl: hours(1) } })
  @Post()
  @UseInterceptors(
    FilesInterceptor('files', 1, {
      limits: { fileSize: PRACTICE.fileMaxMB * 1024 * 1024, fields: 0 },
      defParamCharset: 'utf8',
    }),
  )
  save(
    @CurrentUser() user: User,
    @UploadedFiles(documentFilesPipe())
    files: Express.Multer.File[],
  ) {
    return this.documents.save(user.id, files[0]);
  }

  @Get(':id/file')
  async file(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    const doc = await this.documents.file(user.id, id);
    return new StreamableFile(doc.data, {
      type: doc.type,
      disposition: `attachment; filename*=UTF-8''${encodeURIComponent(doc.name)}`,
    });
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.documents.remove(user.id, id);
  }
}
