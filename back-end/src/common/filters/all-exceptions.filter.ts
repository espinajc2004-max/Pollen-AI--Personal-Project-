import { ArgumentsHost, Catch, HttpException, Logger } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Request } from 'express';

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof HttpException && exception.getStatus() >= 500) {
      const request = host.switchToHttp().getRequest<Request>();
      const cause = exception.cause instanceof Error ? exception.cause.stack : undefined;
      this.logger.error(
        `${request.method} ${request.url} → ${exception.getStatus()} ${exception.message}`,
        cause ?? exception.stack,
      );
    }
    super.catch(exception, host);
  }
}
