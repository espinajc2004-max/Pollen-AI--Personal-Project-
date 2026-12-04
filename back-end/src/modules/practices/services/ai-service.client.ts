import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type Difficulty, NOTE_SUMMARY, PRACTICE, type QuestionType, SCHEDULE } from '../../../common/constants.js';
import type { EnvironmentVariables } from '../../../config/env.validation.js';

type Settings = { pages?: number[]; difficulty: Difficulty; questionCount: number; types: QuestionType[] };
type FlashcardSettings = { pages?: number[]; cardCount: number };
type Texts = { failed: string; notSetUp: string; tooManyPages: string };

const TOO_MANY_DOCUMENT_PAGES = `Your documents have more than ${PRACTICE.maxPages} pages. Pick up to ${PRACTICE.maxPages} pages.`;
const PRACTICE_TEXTS: Texts = {
  failed: "Couldn't write the questions. Try again.",
  notSetUp: 'Creating practice tests is not set up yet',
  tooManyPages: TOO_MANY_DOCUMENT_PAGES,
};
const FLASHCARD_TEXTS: Texts = {
  failed: "Couldn't make the flashcards. Try again.",
  notSetUp: 'Making flashcards is not set up yet',
  tooManyPages: TOO_MANY_DOCUMENT_PAGES,
};
const SUMMARY_TEXTS: Texts = {
  failed: "Couldn't write your notes. Try again.",
  notSetUp: 'Making notes from a document is not set up yet',
  tooManyPages: `Your PDF has more than ${NOTE_SUMMARY.maxPages} pages. Upload one with up to ${NOTE_SUMMARY.maxPages} pages (e.g. one chapter).`,
};
const SCHEDULE_TEXTS: Texts = {
  failed: "Couldn't read your schedule. Try again.",
  notSetUp: 'Reading schedules is not set up yet',
  tooManyPages: `Your schedule has more than ${SCHEDULE.maxPages} pages. Upload up to ${SCHEDULE.maxPages} pages.`,
};

const fieldError = (field: 'files' | 'pages', message: string) =>
  new BadRequestException({ statusCode: 400, error: 'Bad Request', message: { [field]: [message] } });

const PROBLEMS: Record<string, (name: string, texts: Texts) => BadRequestException> = {
  UNSUPPORTED_FILE: (name) => fieldError('files', `${name} can't be opened. It may be damaged or password-protected.`),
  TOO_MANY_PAGES: (_, texts) => fieldError('files', texts.tooManyPages),
  BAD_PAGES: () => fieldError('pages', 'Pick pages that are in the PDF.'),
  PAGES_NEED_ONE_PDF: () => fieldError('pages', 'Pages can only be picked for one PDF.'),
  TOO_MANY_SCANS: (name) =>
    fieldError(
      'files',
      `${name} is scanned (photos of pages). Upload up to ${NOTE_SUMMARY.maxScans} scanned pages at a time.`,
    ),
  NOT_A_SCHEDULE: (name) =>
    fieldError('files', `${name} doesn't look like a class schedule. Upload your COR, study load or class timetable.`),
};

const failed = (texts: Texts, cause: unknown) =>
  new BadGatewayException(texts.failed, { cause, errorCode: 'AI_FAILED' });
const notSetUp = (texts: Texts) => new ServiceUnavailableException(texts.notSetUp, { errorCode: 'AI_NOT_CONFIGURED' });

const detailOf = (body: string): unknown => {
  try {
    return (JSON.parse(body) as { detail?: unknown }).detail;
  } catch {
    return undefined;
  }
};

@Injectable()
export class AiServiceClient {
  constructor(private readonly config: ConfigService<EnvironmentVariables, true>) {}

  generate(files: Express.Multer.File[], settings: Settings): Promise<unknown> {
    return this.send('/v1/practice/generate', 'questions', PRACTICE_TEXTS, files, settings.pages, [
      ['difficulty', settings.difficulty],
      ['questionCount', String(settings.questionCount)],
      ...settings.types.map((type) => ['types', type] as [string, string]),
    ]);
  }

  generateFlashcards(files: Express.Multer.File[], settings: FlashcardSettings): Promise<unknown> {
    return this.send('/v1/flashcards/generate', 'cards', FLASHCARD_TEXTS, files, settings.pages, [
      ['cardCount', String(settings.cardCount)],
    ]);
  }

  summarize(file: Express.Multer.File, pages?: number[]): Promise<unknown> {
    return this.send('/v1/notes/summarize', 'summary', SUMMARY_TEXTS, [file], pages, []);
  }

  readSchedule(file: Express.Multer.File): Promise<unknown> {
    return this.send('/v1/schedule/read', 'classes', SCHEDULE_TEXTS, [file], undefined, []);
  }

  private async send(
    path: string,
    field: string,
    texts: Texts,
    files: Express.Multer.File[],
    pages: number[] | undefined,
    fields: [string, string][],
  ): Promise<unknown> {
    const office = files.find((f) => f.mimetype.includes('officedocument'));
    if (office) {
      throw fieldError(
        'files',
        `Word and PowerPoint files can't be read yet. Save ${office.originalname} as PDF and upload that.`,
      );
    }

    const key = this.config.get('AI_SERVICE_KEY', { infer: true })?.trim();
    if (!key) throw notSetUp(texts);

    const form = new FormData();
    for (const file of files) {
      form.append('files', new Blob([new Uint8Array(file.buffer)], { type: file.mimetype }), file.originalname);
    }
    for (const page of pages ?? []) form.append('pages', String(page));
    for (const [name, value] of fields) form.append(name, value);

    const res = await fetch(new URL(path, this.config.get('AI_SERVICE_URL', { infer: true })), {
      method: 'POST',
      headers: { 'X-API-Key': key },
      body: form,
      signal: AbortSignal.timeout(180_000),
    }).catch((err: unknown) => {
      throw failed(texts, err);
    });
    if (!res.ok) {
      const body = await res.text();
      const detail = detailOf(body);
      const problem = typeof detail === 'string' ? PROBLEMS[detail] : undefined;
      if (problem) throw problem(files.length === 1 ? files[0].originalname : 'One of your documents', texts);
      if (detail === 'NO_TEXT') {
        throw new UnprocessableEntityException("We couldn't find enough text in your documents.", {
          errorCode: 'NO_TEXT',
        });
      }
      if (detail === 'NO_CLASSES') {
        throw new UnprocessableEntityException("We couldn't find any classes in your schedule. Try a clearer photo.", {
          errorCode: 'NO_CLASSES',
        });
      }
      if (detail === 'AI_NOT_CONFIGURED') throw notSetUp(texts);
      throw failed(texts, new Error(`ai-service ${res.status}: ${body.slice(0, 500)}`));
    }
    try {
      return ((await res.json()) as Record<string, unknown>)[field];
    } catch (err) {
      throw failed(texts, err);
    }
  }
}
