import { BadRequestException, ParseFilePipeBuilder } from '@nestjs/common';
import { FILE_TYPES } from '../../../common/constants.js';

export const filesError = (message: string) =>
  new BadRequestException({
    statusCode: 400,
    error: 'Bad Request',
    message: {
      files: [
        message === 'File is required'
          ? 'Upload at least 1 document.'
          : 'Upload PDF, Word (.docx), PowerPoint (.pptx) or text (.txt) files only.',
      ],
    },
  });

export const documentFilesPipe = () =>
  new ParseFilePipeBuilder()
    .addFileTypeValidator({ fileType: FILE_TYPES, fallbackToMimetype: true, overrideMimeType: true })
    .build({ exceptionFactory: filesError });
