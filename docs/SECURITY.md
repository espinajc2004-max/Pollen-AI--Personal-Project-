# Pollen security

How Pollen protects student accounts and the files and notes they keep in it, what was checked in
the review of 4 December 2026, and what still has to happen before other people use the app. See
the [README](../README.md) for the architecture and the [user guide](USER-GUIDE.md) for the screens.

Pollen is three separate projects: the website (`my-app`), the API (`back-end`) and the AI service
(`ai-service`). The browser talks only to the API.

---

## What there is to protect

| Asset | Where it lives | Who can read it |
|---|---|---|
| Passwords | `users.password_hash` (scrypt) | Nobody in plain text. The API checks a password against the hash |
| Sessions (web) and refresh tokens (mobile routes) | The API's memory | The API only. The browser holds an HttpOnly cookie it cannot read |
| Email-link tokens (verify, reset) | The API's memory, sent by email | The account owner (by email), the API |
| Uploaded documents (file bytes) | `documents.data` | The signed-in owner (download), the API |
| Quizzes, decks, notes, schedule, to-dos, activity | PostgreSQL tables with a `user_id` | The signed-in owner, the API |
| Document text and images during an AI call | In transit to the AI service and OpenRouter; not stored by either service of this repo | The API, the AI service, OpenRouter and its model provider |
| Secrets (`DATABASE_URL`, `JWT_SECRET`, `AI_SERVICE_KEY`, `OPEN_ROUTER_API_KEY`, `SMTP_URL`, `RESEND_API_KEY`, `REDIS_URL`) | `.env` files on each server, host env vars | The servers only. `.env*` files are git-ignored; only `.env.example` files with empty values are committed |

The website holds no secrets. Its only setting, `NEXT_PUBLIC_API_URL`, is public.

---

## Controls

### Sign-in and sessions
- **Email and password**, through `@nestjs/authentication` (`back-end/src/app.module.ts`,
  `back-end/src/modules/auth/`). Passwords are hashed with scrypt and re-hashed when the cost
  changes. The `User` object the API returns never includes the hash
  (`back-end/src/modules/users/user.ts`).
- **The website uses an HttpOnly session cookie** (`__Host-sid`), so page scripts cannot read it.
  A session ends after 14 days, or after 3 days without a request. Sign-out deletes the session on
  the server, so a copied cookie stops working.
- **Changing the password** rotates this session and ends every other session and refresh token.
  A password reset does the same.
- **Mobile routes** (`/api/auth/token`, `/refresh`, `/revoke`) issue 15-minute HS256 access tokens
  signed with `JWT_SECRET`, plus refresh tokens. There is no mobile app in this repository yet.
- **Same answer for an unknown email and a wrong password.** "Forgot password" answers 202 for every
  address, so it does not reveal who has an account.
- **Email links** (verify 24 hours, reset 1 hour) are single use. The pages that open them post the
  token back, so mail scanners that follow links do not use them up.
- **The website's route check** (`my-app/src/proxy.ts`) only looks for the session cookie and sends
  signed-out visitors to `/login`. It does not decide access to data: the API checks every request
  itself. If the session is dead, the first API call answers 401 and the website signs out.

### Rate limits (`@nestjs/throttler`, `back-end/src/modules/auth/guards/auth-throttler.guard.ts`)
| What | Limit | Counted per |
|---|---|---|
| Every route (default) | 100 a minute | IP, or email + IP when the body names an account |
| Sign in (web and mobile) | 5 in 15 minutes | email + IP |
| Change password | 5 in 15 minutes | IP |
| Forgot password, resend verify link | 3 in 15 minutes | email + IP, or IP |
| Make a quiz, flashcards, PDF notes, read a schedule (AI calls) | 20 an hour | IP |
| Upload a document | 60 an hour | IP |

### Database (PostgreSQL)
- Only the API connects to the database, with one database user. There is no row-level security:
  **the API scopes every query itself**. Every service method takes the signed-in user's id and puts
  `user_id = <that id>` in the `WHERE` of each select, update and delete
  (`back-end/src/modules/*/services/`).
- Ids that the browser sends for related rows are checked to belong to the user: a notebook's
  category, a note's notebook and parent note, and the notebook a PDF summary goes into. A wrong id
  answers 400 or 404, never another user's row.
- End-to-end tests sign up two users and check that the second gets 404 for the first one's
  practices, decks, notes, notebooks, documents and schedule (`back-end/test/*.e2e-spec.ts`).
- Every user-owned table has a foreign key to `users` with `ON DELETE CASCADE`.
- Limits are enforced in the same transaction as the insert, with the user row locked (documents,
  notes, notebooks), so two requests at once cannot pass a limit.
- Queries go through Drizzle with parameters. The two raw SQL statements (note reorder, archive
  tree) pass every value as a parameter.

### API routes
Every route starts with `/api`. "Signed in" means a valid session cookie (website) or
`Authorization: Bearer <access token>` (mobile routes), checked by the global guard.

| Route | Who may call it | How it is checked |
|---|---|---|
| `GET /health` | Anyone | Public; reports only the API's own memory check |
| `POST /auth/sign-up`, `/auth/sign-in` | Anyone | Public; DTO validation, rate limits, CSRF origin check |
| `POST /auth/sign-out` | Anyone with a session | 401 without a session cookie |
| `POST /auth/email/verify`, `/auth/password/forgot`, `/auth/password/reset` | Anyone with the emailed token | Public; single-use tokens, rate limits on forgot |
| `POST /auth/token`, `/auth/token/refresh`, `/auth/token/revoke` | Mobile clients | Public; password or refresh token in the body |
| `GET`/`PATCH /auth/me`, `POST /auth/password`, `POST /auth/email/verification` | Signed in | Global guard; current password needed to change it |
| `/practices…`, `/practice-categories…`, `/flashcard-decks…` | Signed in | Global guard; every query filtered by user id; `:id` must be a UUID |
| `POST /practice/generate`, `/flashcards/generate`, `/notes/summarize`, `/schedule/read` | Signed in | Global guard; file type from content, size and count limits; 20 an hour |
| `/documents…` (list, upload, download, delete) | Signed in | Global guard; owner only; 20 files and 200 MB per user |
| `/notebooks…`, `/notebook-categories…`, `/notes…` | Signed in | Global guard; owner only; note content re-checked by `cleanContent()` |
| `/schedule`, `/schedule/todos` | Signed in | Global guard; one row per user; classes re-checked by `cleanClasses()` |
| `GET /activity` | Signed in | Global guard; cached per user and day |

Other API-wide controls (`back-end/src/setup.ts`):
- **CSRF:** cross-origin writes are refused (403) unless they come from `FRONTEND_URL`.
- **CORS:** only `FRONTEND_URL`, with credentials.
- **Validation:** a global `ValidationPipe` with `whitelist` and `forbidNonWhitelisted`, so unknown
  fields are refused. JSON bodies are capped at 516 KB.
- **Errors:** 5xx details are logged, not returned. AI failures reach the browser as a fixed
  message and an `errorCode`.
- **Security headers:** Helmet's defaults (`app.useSecurityHeaders()`).

### The AI service (`ai-service/app/main.py`)
- Every route except `GET /health` needs `X-API-Key`, compared in constant time
  (`secrets.compare_digest`). The service will not start with a key shorter than 32 characters.
- The key and size checks run in a middleware, **before** the upload is read. A POST without
  `Content-Length` gets 411; one over the size limit gets 413.
- `/docs`, `/redoc` and `/openapi.json` are turned off.
- It stores nothing and has no database. Files are read in memory, one OCR job at a time.
- The model must answer with a strict JSON schema. Questions and cards whose quote is not on their
  page are dropped. The API then cleans the answer again before using it.

### The browser
- **Headers** (`my-app/next.config.ts`), on every page:
  - `Content-Security-Policy`: `default-src 'self'`; scripts from the site itself (with
    `'unsafe-inline'`, which Next.js needs without nonces); styles from the site and Google Fonts;
    fonts from the site and `fonts.gstatic.com`; images from the site, `blob:` and `data:`;
    `connect-src` the site and the API's origin; `object-src 'none'`; `base-uri 'self'`;
    `form-action 'self'`; `frame-ancestors 'none'`; `upgrade-insecure-requests` in production.
  - `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
    `Referrer-Policy: strict-origin-when-cross-origin`, a `Permissions-Policy` that turns off camera,
    microphone and geolocation, and HSTS in production.
- **How untrusted content is shown:**
  - Text from the AI (questions, answers, explanations, card text) is rendered as React text, which
    escapes it. Math inside `\( … \)` is rendered by KaTeX with `trust` off, so commands such as
    `\href` are not allowed (`my-app/src/components/ui/typography/MathText.tsx`).
  - Notes are Tiptap JSON. The API checks every note against the same schema as the editor and
    refuses unknown nodes and `javascript:` links (`back-end/src/modules/notes/services/note-content.ts`;
    tested in `notes.e2e-spec.ts`). PDF summaries are turned into the same JSON and checked the same
    way.
  - Downloads of saved documents are sent as attachments (`Content-Disposition: attachment`), with
    the type detected from the file's content, so a file is never shown as a page on the API's
    origin.

### Data minimisation and retention
- The AI service and the API keep no copy of an AI request. A quiz, deck or note is stored only
  when the student saves it. Saved uploads stay until the student deletes them.
- Document text and page images are sent to OpenRouter and its model provider for each AI call.
  Their own retention rules apply.
- Logs record counts and timings (pages, seconds, number of topics or classes, dropped questions),
  not document text. In development without a mail setting, the API logs the email address and the
  verify or reset link instead of mailing it; production refuses to start without a mail setting.
- There is no account deletion yet. Deleting a user row would remove all of the user's data through
  the cascades.

---

## Review of 4 December 2026

| # | Finding | Risk | Fix |
|---|---|---|---|
| 1 | **End-to-end tests sent real email.** `ConfigModule` loaded `back-end/.env` during the tests, so with `SMTP_URL` set, every test sign-up mailed a real "Confirm your email address" message from the owner's Gmail to `@example.com` test addresses, which bounced | High | Tests no longer read `.env` (`ignoreEnvFile` when `NODE_ENV=test`, `back-end/src/app.module.ts`); the mailer never builds a transport when `NODE_ENV=test` (`mailer.service.ts`); `vitest.config.e2e.ts` sets `NODE_ENV=test`. Checked by reading the code; the e2e tests were not rerun. The SMTP credentials were only ever in the git-ignored `.env` |
| 2 | The website sent no security headers: no Content-Security-Policy, and any site could frame it | Medium | Added CSP, `X-Frame-Options: DENY`, `nosniff`, referrer and permissions policies, and HSTS in production (`my-app/next.config.ts`). The production build passes; the headers were not yet checked in a running browser |
| 3 | Rate limits count per IP, and the API does not trust a proxy's `X-Forwarded-For`. Behind a load balancer every student would share one IP and one limit | Medium (at deploy) | Not fixed: depends on the host. See "Before other people use it" |
| 4 | Sessions, refresh tokens and email-link tokens live in the API's memory | Medium | Not fixed. A restart signs everyone out, and two API instances would not share them |
| 5 | Sign-in is limited per email + IP, not per account across IPs | Low | Not fixed. Many IPs could still guess one account's password slowly |
| 6 | AI calls are limited per IP, not per user | Low | Not fixed. One account on many IPs could spend more on the AI model |
| 7 | The website's route check only sees whether the session cookie exists | Low | Kept on purpose: the API checks every data request. A stale cookie shows the page shell, then signs out on the first 401 |
| 8 | No way for a student to delete their account and data | Low | Not fixed. The cascades are in place; the route and screen are missing |

Checked and fine:
- **No secrets in git history** of the three projects: no `.env` file was ever committed; the only
  connection strings are placeholders and test values.
- **Authorization:** every select, update and delete in the API services filters by the user's id;
  related ids (category, notebook, parent note) are checked to be the user's.
- **The AI service key** is compared in constant time and checked before the body is read.
- **Account enumeration:** sign-in and forgot-password answer the same for unknown addresses.
- **Untrusted content:** AI text is escaped, KaTeX runs with `trust` off, notes are schema-checked on
  the server, downloads are attachments.
- **Uploads:** type from the file's content, size and count limits, and multipart field limits on
  every upload route.
- **SQL:** parameterised through Drizzle, including the two raw statements.
- **Mail in tests:** after fix 1, no test can reach a mail server: the tests use only the env values
  set in `vitest.config.e2e.ts`, and the mailer only logs when `NODE_ENV=test`.

---

## Before other people use it

1. **Set up rate limiting for the host.** Tell Express to trust exactly the host's proxy
   (`app.set('trust proxy', <hops>)`) so `req.ip` is the student's address, and store the throttler's
   counters in Redis so every instance shares them.
2. **Move sessions and tokens to a shared store** (Redis or the database), so restarts and several
   API instances keep students signed in.
3. **Add a per-account sign-in limit** across all IPs, and the per-address limit for forgot-password.
4. **Limit AI calls per user** (for example a daily quota in the database), not only per IP.
5. **Add account deletion** (a route and a profile button) and tell students what is sent to the AI
   provider in the privacy terms.
6. **Check the headers in a deployed browser** and tighten the CSP with nonces if inline scripts can
   be avoided.
7. **Use a real mail sender** with SPF and DKIM for the verify and reset emails.

---

## Reporting a problem

Please do not open a public issue for a security problem. Use GitHub's private vulnerability
reporting on this repository (Security tab → Report a vulnerability), with the steps to reproduce
it. You will get an answer as soon as the owner can look at it.
