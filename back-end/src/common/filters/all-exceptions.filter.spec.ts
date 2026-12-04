import { type ArgumentsHost, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import type { AbstractHttpAdapter } from '@nestjs/core';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

function setup() {
  const adapter = { reply: vi.fn(), isHeadersSent: () => false, end: vi.fn() };
  const filter = new AllExceptionsFilter(adapter as unknown as AbstractHttpAdapter);
  const host = {
    switchToHttp: () => ({ getRequest: () => ({ method: 'POST', url: '/api/things' }) }),
    getArgByIndex: () => ({}),
  } as unknown as ArgumentsHost;
  const logError = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  return { adapter, filter, host, logError };
}

describe('AllExceptionsFilter', () => {
  afterEach(() => vi.restoreAllMocks());

  it('sends the built-in body, with errorCode, and does not log a 4xx', () => {
    const { adapter, filter, host, logError } = setup();
    filter.catch(new BadRequestException('Password is too weak', { errorCode: 'WEAK_PASSWORD' }), host);

    expect(adapter.reply).toHaveBeenCalledWith(
      {},
      { statusCode: 400, message: 'Password is too weak', error: 'Bad Request', errorCode: 'WEAK_PASSWORD' },
      400,
    );
    expect(logError).not.toHaveBeenCalled();
  });

  it('logs a 5xx HttpException with its cause, and still hides the cause from the client', () => {
    const { adapter, filter, host, logError } = setup();
    const cause = new Error('connection refused');
    filter.catch(new InternalServerErrorException('Could not save', { cause }), host);

    expect(logError).toHaveBeenCalledWith('POST /api/things → 500 Could not save', cause.stack);
    const body = adapter.reply.mock.calls[0][1];
    expect(JSON.stringify(body)).not.toContain('connection refused');
  });

  it('turns an unknown error into a plain 500 without its message', () => {
    const { adapter, filter, host } = setup();
    filter.catch(new Error('db password is hunter2'), host);

    expect(adapter.reply).toHaveBeenCalledWith({}, { statusCode: 500, message: 'Internal server error' }, 500);
  });
});
