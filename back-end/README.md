# Pollen: back end

NestJS 12 API for Pollen (ESM, TypeScript, Vitest). The front end is `../my-app` (Next.js on :3000); this runs on **:3001**. Every route starts with **`/api`**.

**Rule: build it the way the NestJS docs say** (docs.nestjs.com, source: github.com/nestjs/docs.nestjs.com). Each piece below names the docs page it comes from.

## Run

```bash
npm run start:dev    # watch mode on http://localhost:3001  (check: GET /api/health)
npm test             # unit tests (src/**/*.spec.ts)
npm run test:e2e     # e2e tests (test/**/*.e2e-spec.ts), real HTTP via supertest
npm run test:cov     # unit tests + coverage
npm run lint         # oxlint
npm run format       # Prettier: fixes formatting (CI fails on unformatted files)
```

Docker (needs Docker installed): `docker build -t edu-platform-back-end .` then `docker run -p 3001:3001 edu-platform-back-end`.

Installing packages: `npm install --save <pkg>`. `.npmrc` sets `legacy-peer-deps=true` (npm 10.9.3 crashes without it), so no flag is needed, here, in CI or in Docker.

## CI (GitHub Actions)

`.github/workflows/ci.yml` runs on every push to `main` and every pull request:

1. **check**: `npm ci` → `npm run lint` (oxlint) → Prettier check → `tsc --noEmit` (src + tests) → `npm test` → `npm run test:e2e` → `npm run build`.
2. **docker** (after check passes): builds the `Dockerfile` (NestJS docs: Deployment → Dockerizing) and starts it; fails unless `GET /api/health` answers within 30 s. Nothing is pushed.

No secrets and **no deploy yet** (host not chosen). Run the same checks locally before pushing: `npm run lint`, `npx prettier --check "src/**/*.ts" "test/**/*.ts"` (or `npm run format` to fix), `npx tsc --noEmit -p tsconfig.json`, `npm test`, `npm run test:e2e`.

## Folder structure

```
.github/workflows/ci.yml    CI (see above)
Dockerfile, .dockerignore   container image (NestJS docs: Deployment → Dockerizing), Node 22, port 3001
.env.example                every env variable with its default; copy to .env for local overrides
.npmrc                      legacy-peer-deps=true (npm 10.9.3 bug)
.nvmrc                      Node 22 (CI uses it)
.prettierrc, oxlint.json    format + lint rules
nest-cli.json, tsconfig*.json, vitest.config*.ts   build + test config
drizzle.config.ts           drizzle-kit settings (schema file, ./drizzle migrations, DATABASE_URL)
drizzle/                    generated SQL migrations (created by npm run db:generate; commit them)
src/
  main.ts                   starts the server: PORT from config, JSON logs in production, shutdown hooks
  setup.ts                  app-level settings: security headers, CSRF, /api prefix, CORS. Shared with e2e tests
  app.module.ts             root module: ConfigModule, DatabaseModule, AppCacheModule, rate limit, AuthenticationModule, features
  cache/
    app-cache.module.ts     the cache (global): Redis from REDIS_URL, else in memory; inject with @Inject(CACHE_MANAGER)
  config/
    env.validation.ts       every env variable, its default and its rules (checked at startup)
  db/
    database.module.ts      Drizzle (node-postgres) from DATABASE_URL; inject with @InjectDrizzle()
    schema/                 EVERY table lives here: one <feature>.schema.ts each
      index.ts              lists them all; drizzle-kit reads this file
      users.schema.ts       users (password + Google ready) + user_identities (provider, subject)
      schedules.schema.ts   schedules: one row per user, classes jsonb
      documents.schema.ts   documents: each student's saved uploads (bytes in a bytea column)
      notes.schema.ts       notebook_categories, notebooks, notes (editor JSON in jsonb + plain text, parent note, position, archived)
      practices.schema.ts   practice_categories + practices (questions jsonb, last score, attempts)
      flashcards.schema.ts  flashcard_decks (cards jsonb, last score, attempts)
      schedule-todos.schema.ts  schedule_todos: one row per user, to-dos + history jsonb
      activity.schema.ts    activity: one row per thing a student did, for the dashboard graph
  common/                   reused by every feature
    common.module.ts        global ValidationPipe + AllExceptionsFilter (APP_* tokens)
    filters/all-exceptions.filter.ts   built-in error JSON + logs 5xx HttpExceptions
    constants.ts            EVERY limit + fixed list: text sizes, page size, user/practice/flashcard
                            limits, enum lists, FILE_TYPES. Schema, DTOs and services import from here
    validation/validators.ts  @IsText(), @IsDecimalNumber()
    pagination/pagination-query.dto.ts  ?page=&limit= (default 10, max 100)
    pagination/page.ts      Page<T>, toPage(), pageOffset()
  modules/                  one folder per feature; inside, one folder per kind of file
    health/
      health.module.ts
      controllers/health.controller.ts   GET /api/health (Terminus, @Public)
    auth/                   our side of @nestjs/authentication
      auth.module.ts        wires it all up
      controllers/          the routes. web-* = website (cookie), mobile-* = mobile app (JWT)
        web-auth.controller.ts       POST /api/auth/sign-up, /sign-in, /sign-out, /password; GET + PATCH /api/auth/me (session cookie)
        email-verification.controller.ts  POST /api/auth/email/verify, /verification (resend)
        password-reset.controller.ts      POST /api/auth/password/forgot, /reset
        mobile-tokens.controller.ts  POST /api/auth/token, /token/refresh, /token/revoke (JWT + refresh token, logout)
      dto/                  what each route accepts (checked before the controller runs)
        sign-up.dto.ts      the front end's sign-up form rules
        sign-in.dto.ts      used by web sign-in and mobile token
        refresh-token.dto.ts
      services/
        credentials.service.ts   register() (scrypt hash, 409 EMAIL_TAKEN), verify() (password check), changePassword()
        mailer.service.ts        Nodemailer (SMTP_URL) or Resend (RESEND_API_KEY); logs the link when neither is set in development
        email-verification.mailer.ts, password-reset.mailer.ts   the two emails
      providers/            how a request proves who it is (run on every request)
        session-auth.provider.ts  web: HttpOnly session cookie
        jwt-auth.provider.ts      mobile: Authorization: Bearer <JWT>
      guards/
        auth-throttler.guard.ts   rate limit per IP, per email + IP when the body names an account
    users/
      users.module.ts
      user.ts               the User the app sees: never the password hash
      users.repository.ts   Drizzle queries for users; only User objects leave it
    practices/              practice tests, one module: making one (quiz generator, nothing saved) + the saved
                            ones (database, every query filtered by the signed-in user)
      controllers/practice-generator.controller.ts  POST /api/practice/generate (multipart, files checked by ParseFilePipe)
      controllers/practices.controller.ts            GET/POST /api/practices, PATCH/DELETE /api/practices/:id, POST /:id/attempts
      controllers/practice-categories.controller.ts  GET /api/practice-categories, DELETE /:id
      dto/generate-practice.dto.ts        difficulty, questionCount, types (the form's rules)
      dto/save-practice.dto.ts, dto/move-practice.dto.ts, dto/record-score.dto.ts
      services/ai-service.client.ts       files + settings → our ai-service (reads + OpenRouter), one call; its codes → our errors
      services/clean-questions.ts         cleanQuestions(): the trust boundary for the model's output
      services/practices.service.ts       Drizzle queries (save = find-or-make category + insert, in one transaction; latest score)
      services/document-files.ts          FILE_TYPES + filesError: the upload check both generators use
    flashcards/             flashcards, one module: making them (nothing saved) + saved decks (database, per user).
                            Imports PracticesModule for AiServiceClient (shared module)
      controllers/flashcard-generator.controller.ts  POST /api/flashcards/generate (multipart, same upload rules as practice)
      controllers/flashcard-decks.controller.ts      GET/POST /api/flashcard-decks, POST /:id/attempts, DELETE /:id
      dto/generate-flashcards.dto.ts      cardCount (5/10/15) + pages (PickType of GeneratePracticeDto)
      dto/save-deck.dto.ts                title + cards
      services/clean-cards.ts             cleanCards(): the trust boundary for the model's cards
      services/flashcard-decks.service.ts Drizzle queries for decks
    schedule/               a student's class schedule, one module: reading an upload (ai-service, nothing saved) +
                            the saved schedule (one row per user). Imports PracticesModule for AiServiceClient
      controllers/schedule.controller.ts  POST /api/schedule/read (multipart, 1 photo/PDF/text), GET + PUT /api/schedule, GET + PUT /api/schedule/todos
      dto/save-schedule.dto.ts            classes (array, max 60), re-checked by cleanClasses()
      services/clean-classes.ts           cleanClasses(): the trust boundary for the model's (and the browser's) classes
      services/schedule.service.ts        Drizzle queries: get, save = one upsert on user_id
    documents/              a student's saved uploads (database), reused by Create practice: max 20 files / 200 MB
      controllers/documents.controller.ts  GET/POST /api/documents, GET /:id/file (StreamableFile), DELETE /:id
      services/documents.service.ts        Drizzle queries; save = limit check + insert in one transaction (user row locked)
    notes/                  a student's notes (database); content = the editor's Tiptap JSON
      controllers/notes.controller.ts  GET/POST /api/notes, GET /archived, PUT /order, GET/PATCH/DELETE /:id, POST /:id/archive, /:id/restore
      controllers/notebooks.controller.ts   GET/POST /api/notebooks, GET/PATCH/DELETE /:id
      controllers/categories.controller.ts  GET/POST /api/notebook-categories, PATCH/DELETE /:id
      controllers/note-summary.controller.ts  POST /api/notes/summarize (PDF → topics via ai-service, nothing saved), POST /api/notes/summary (save)
      dto/save-note.dto.ts             title?, content? (PartialType for PATCH)
      services/note-content.ts         cleanContent(): the trust boundary (same Tiptap schema as the editor)
      services/notes.service.ts        Drizzle queries; create = limit check + insert in one transaction
    activity/               GET /api/activity: the dashboard's activity graph and streak (cached per user and day)
test/
  create-test-app.ts        the real AppModule on PGlite (in-process Postgres) + cheap scrypt
  health.e2e-spec.ts
  api.e2e-spec.ts           validation, errors, pagination, rate limit, headers, sign-in guard, CSRF
  database.e2e-spec.ts      migrations on PGlite, UsersRepository
  auth.e2e-spec.ts          sign-up, sign-in (cookie, 401, 429), mobile tokens (bearer, refresh, reuse)
  practice-generator.e2e-spec.ts  create practice with fetch mocked (never calls ai-service/OpenRouter)
  practices.e2e-spec.ts     saved practices, categories, latest score; another user's → 404
  flashcards.e2e-spec.ts    flashcards generate (fetch mocked) + saved decks; another user's → 404
  schedule.e2e-spec.ts      schedule read (fetch mocked, photos allowed) + save/replace/clear, one per user
  notes.e2e-spec.ts         notes: CRUD, autosave PATCH, schema check (script node, javascript: link, size); another user's → 404
  documents.e2e-spec.ts     saved documents: upload, list, download, delete, 20-file limit; another user's → 404
  note-summary.e2e-spec.ts  notes from a PDF (fetch mocked) and saving the picked topics
  activity.e2e-spec.ts      activity graph, cached until a new record
  account-email.e2e-spec.ts verify email, forgot and reset password (mailer spied on)
```

Unit tests (`*.spec.ts`) sit next to the file they test.

## Where each piece comes from (NestJS docs)

| Piece | Docs page | Notes |
| :--- | :--- | :--- |
| `ConfigModule.forRoot({ isGlobal, validate })` | Configuration → Custom validate function | class-validator class + `plainToInstance` + `validateSync`, as in the docs |
| Global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`, `errorFormat: 'grouped'`) | Validation; Pipes → global binding with `APP_PIPE` | |
| `AllExceptionsFilter extends BaseExceptionFilter` via `APP_FILTER` | Exception filters → Inheritance, Binding filters | Built-in JSON kept; adds logging for 5xx `HttpException`s |
| `errorCode` on exceptions | Exception filters → Machine-readable error codes | `throw new NotFoundException('Lesson not found', { errorCode: 'LESSON_NOT_FOUND' })` |
| `ThrottlerModule` + `AuthThrottlerGuard` via `APP_GUARD` in the root module | Authentication → Rate-limit sign-in; Security → Rate limiting | 100 requests / minute, per IP, or per email + IP; runs before the auth guard |
| `AuthenticationModule.forRootAsync` (session cookie 14d / idle 3d, `trustedOrigins`, `accessToken` HS256 15m) | Authentication → Register the authentication module, Issue tokens to the mobile app | Global guard: every route needs sign-in unless `@Public()` |
| `SessionAuth` (`SessionCookieProvider`), `JwtAuth` (`JwtBearerProvider`) | Authentication | Web uses the cookie, mobile the bearer token |
| `PasswordHasher` (scrypt, OWASP cost) | Encryption and hashing; Authentication | `hash()` on sign-up, `verify()` + `needsRehash()` on sign-in |
| Sign-in + `CredentialsService.verify()` + `@Throttle` 5 / 15 min | Authentication → Add sign-up and sign-in, Rate-limit sign-in | Returns the User (docs return `{ mfaRequired }`; no MFA yet) |
| `MobileTokensController` (`TokenService.issue()` / `refresh()` / `revoke()`) | Authentication → Issue tokens to the mobile app; Let customers manage their sessions (revoke = logout) | Refresh tokens in memory until the store |
| `WebAuthController` sign-up + `CredentialsService.register()` + `SignInService.signIn()` | Authentication → Add sign-up and sign-in | DTO uses our front end's rules instead of the docs' 12–128; race on the same email → `onConflictDoNothing()` → 409 |
| `EmailVerificationController` + `EmailVerificationMailer`, `PasswordResetController` + `PasswordResetMailer`, `emailVerification` / `passwordReset` options | Authentication → Verify email addresses, Reset forgotten passwords | Mail via **Nodemailer** (`MailerService`, `SMTP_URL`) instead of the docs' `@nestjs/mail`; no SMTP_URL in development = link printed to the log. Sign-up's link is not awaited (mail down ≠ 500). Tokens in memory until the store |
| `app.enableCsrfProtection({ trustedOrigins })` | Authentication; Security → CSRF | 403 for cross-origin writes, except from `FRONTEND_URL` |
| e2e on PGlite with real migrations, cheap `PasswordHasher` | Authentication → Testing | `test/create-test-app.ts` |
| `app.useSecurityHeaders()` | Security → Security headers | Built into Nest 12.1+, Helmet 8 defaults, no package |
| `app.enableCors({ origin, credentials: true })` | Security → CORS | Only `FRONTEND_URL`, with cookies |
| `app.setGlobalPrefix('api')` | FAQ → Global prefix | |
| `TerminusModule` + `HealthCheckService` + `MemoryHealthIndicator` | Health checks (Terminus) | Heap limit 150 MB (docs example) |
| `@IsText()` / `@IsDecimalNumber()` via `applyDecorators()` | Custom decorators → Decorator composition | Over class-validator decorators |
| `ConsoleLogger({ json: true })` in production | Logger → Logging in production | |
| `enableShutdownHooks()` | Lifecycle events; Terminus hint | |
| Unit + e2e tests with `Test.createTestingModule` | Testing | Vitest + supertest |
| `CacheModule.registerAsync({ isGlobal })` + `@keyv/redis` `createKeyv()` (pinned to v5: `cache-manager` 7 uses `keyv` 5) | Caching → Using alternative Cache stores, Async configuration, Adjust tracking | No `CacheInterceptor`: it keys by URL, and our routes are per student. Services cache by hand (cache-aside), user id in the key, `del()` on writes, TTL `CACHE.ttl`. Redis down after startup = misses (the database answers) |
| `@nestjs/drizzle` + `drizzle-orm@rc` (v1) + `pg`, `DrizzleModule.forRootAsync` with `ConfigService` | Drizzle → Registering the database, Async configuration | One pg pool per app, closed on shutdown |
| `FilesInterceptor('files', 5, { limits })` + `ParseFilePipeBuilder().addFileTypeValidator({ fallbackToMimetype })` | File upload → Array of files, Validating an array of files, File size limit | Magic-number check; .txt has none, so it falls back to the MIME type and must decode as UTF-8. Types: `@types/multer` (in tsconfig `types`) |
| `StreamableFile(buffer, { type, disposition })` for `GET /api/documents/:id/file` | File upload → Streaming files → Streamable file class, Response headers | Bytes from the `documents.data` bytea column |
| `app.useBodyParser('json', { limit })` (needs `NestExpressApplication`) | FAQ → Raw body → Body parser size limit | 516 KB so a long note fits (default 100 KB) |
| `PracticesModule` `exports: [AiServiceClient]`, imported by `FlashcardsModule` | Modules → Shared modules | One client instance for both generators |
| `GenerateFlashcardsDto extends PickType(GeneratePracticeDto, ['pages'])` | Mapped types → Pick | Same `pages` rules + messages as Create practice |
| `src/db/schema/` (`index.ts` + one file per feature), `drizzle.config.ts`, `drizzle-kit generate` / `migrate` | Drizzle → Schema, Migrations | Run migrations as a release step, not on startup (docs warning) |

Not from the docs (our own, small): `Page<T>` / `toPage()` / `pageOffset()`, and the shared limits in `src/common/constants.ts`.

## Add a feature module

1. `src/modules/<feature>/` with `<feature>.module.ts` at the top and one folder per kind of file: `controllers/<feature>.controller.ts`, `services/<feature>.service.ts`, `dto/` (`create-<feature>.dto.ts`, `update-<feature>.dto.ts`), plus `providers/` / `guards/` when needed. One class per file. Something only the website or only the mobile app uses gets a `web-` / `mobile-` prefix. Docs: Modules, Controllers, Providers.
2. DTOs are **classes** (not interfaces or `import type`, docs: Validation) using `@IsText()`, `@IsDecimalNumber()` and other class-validator decorators. Update DTO: `export class UpdateXDto extends PartialType(CreateXDto) {}` from `@nestjs/mapped-types`.
3. List routes take `@Query() query: PaginationQueryDto` (or a DTO built with `IntersectionType(PaginationQueryDto, ...)`) and return `toPage(items, total, query)`.
4. Errors: throw Nest's built-in exceptions; add `{ errorCode: 'UPPER_SNAKE' }` when the front end needs to tell cases apart. Wrap unexpected failures as `new InternalServerErrorException('…', { cause: err })`, which gets logged.
5. Tests: `*.spec.ts` next to the controller and service, plus `test/<feature>.e2e-spec.ts` that builds the app with `createTestApp()` (PGlite, never the real database).
5b. Sign-in: every route needs a signed-in user by default. Mark open routes (or a whole controller) with `@Public()` from `@nestjs/authentication`; read the user with `@CurrentUser()`.
6. Import the module in `app.module.ts`. Imports end in `.js` (ESM), e.g. `import { X } from './x.js'`.
7. Rate limit: `@SkipThrottle()` or `@Throttle({ default: { limit, ttl } })` on a controller or route that needs a different limit (login: stricter).
8. Tables: `src/db/schema/<feature>.schema.ts` with `pgTable(...)`, then add its line to `src/db/schema/index.ts` (all tables in one folder, never inside a feature); row types via `$inferSelect` / `$inferInsert` (no model classes). Then `npm run db:generate`, check the SQL in `drizzle/`, `npm run db:migrate`. In services: `constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}` (docs: Drizzle → Queries).

## Environment variables

Checked at startup by `src/config/env.validation.ts`; a bad value stops the server. Put local overrides in `.env` (see `.env.example`); real values are set on the host.

| Name | Default | What |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` | `development`, `production` or `test`. `production` switches logs to JSON |
| `PORT` | `3001` | Port to listen on (1–65535) |
| `FRONTEND_URL` | `http://localhost:3000` | The only browser origin allowed by CORS (http/https URL) |
| `API_URL` | `http://localhost:3001` | This API's public URL; the issuer (`iss`) of its JWTs |
| `DATABASE_URL` | **required** | PostgreSQL connection string (`postgres://` or `postgresql://`), pooled. Secret |
| `DATABASE_URL_DIRECT` | (none) | Direct (non-pooled) connection, used only by drizzle-kit for migrations. Secret |
| `AI_SERVICE_URL` | `http://localhost:8000` | Our ai-service (`../ai-service`): reads the uploads + writes the questions (http/https URL) |
| `AI_SERVICE_KEY` | (none) | Sent to ai-service as `X-API-Key`, ≥ 32 characters, the same value as `ai-service/.env`. Missing → create practice answers 503. Secret |
| `REDIS_URL` | (none) | Redis for the cache (`redis://` or `rediss://` for TLS). Empty = in-memory cache per process. Set = must answer at startup, or the server doesn't start. Secret |
| `SMTP_URL` | (none) | `smtp://` or `smtps://` URL for the verify and reset emails. Production needs it or `RESEND_API_KEY`. Secret |
| `RESEND_API_KEY` | (none) | Resend key (`re_...`), used when `SMTP_URL` is empty. Secret |
| `MAIL_FROM` | `Pollen <no-reply@localhost>` | Sender of those emails |
| `JWT_SECRET` | **required** | Signs JWT access tokens (HS256), ≥ 32 characters (`openssl rand -base64 32`). Secret; each environment its own |

The e2e tests set `NODE_ENV=test` and their own `DATABASE_URL`, `JWT_SECRET` and `AI_SERVICE_KEY` (`vitest.config.e2e.ts`). With `NODE_ENV=test` the app ignores `.env` and the mailer never sends email, it only logs.

Database commands (drizzle-kit, reads `.env` itself): `npm run db:generate` (migration SQL from schema changes), `npm run db:migrate` (apply to `DATABASE_URL`), `npm run db:studio` (browse the data at https://local.drizzle.studio; the command must keep running).
