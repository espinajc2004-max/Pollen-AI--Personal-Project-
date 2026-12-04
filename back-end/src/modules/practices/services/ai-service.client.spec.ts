import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { EnvironmentVariables } from '../../../config/env.validation.js';
import { AiServiceClient } from './ai-service.client.js';

describe('AiServiceClient', () => {
  const client = (env: Partial<EnvironmentVariables>) =>
    new AiServiceClient({ get: (name: keyof EnvironmentVariables) => env[name] } as ConfigService<
      EnvironmentVariables,
      true
    >);
  const file = (originalname: string, mimetype: string) =>
    ({ originalname, mimetype, buffer: Buffer.from('x') }) as Express.Multer.File;
  const settings = { difficulty: 'easy' as const, questionCount: 10, types: ['true_false' as const] };

  afterEach(() => vi.restoreAllMocks());

  it('asks for a PDF instead of Word / PowerPoint, without calling ai-service', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const docx = file('notes.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    const error = await client({ AI_SERVICE_KEY: 'k'.repeat(32) })
      .generate([docx], settings)
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toMatchObject({
      message: { files: ["Word and PowerPoint files can't be read yet. Save notes.docx as PDF and upload that."] },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('answers 503 when the ai-service key is missing', async () => {
    await expect(client({}).generate([file('a.pdf', 'application/pdf')], settings)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
