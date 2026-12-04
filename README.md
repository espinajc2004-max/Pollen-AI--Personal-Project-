# Pollen

**An AI study app that works only from your own files.** Upload a lecture PDF, slides saved as PDF, a
photo or a text file, and Pollen writes a quiz, flashcards or study notes from it. Every quiz answer
and flashcard comes with the page it came from and a word-for-word quote. Pollen also reads a photo
of your class schedule into a weekly calendar, and keeps your to-dos and notebooks in one place.

**Docs:** [User guide](docs/USER-GUIDE.md) · [Security](docs/SECURITY.md)

> Status: built and running locally. Nothing is deployed yet. The front end has a Vercel deploy job
> in CI that waits for its secrets, the API has a Docker image that CI builds and starts, and the AI
> service has a Dockerfile for Hugging Face Spaces.

> **This repository holds three separate projects.** Each one has its own folder, its own
> dependencies, its own `.env` file, its own tests and its own README. They only talk to each other
> over HTTP. You run all three to use the app.
>
> | Folder | What it is | Language | Port |
> |---|---|---|---|
> | [`my-app/`](my-app/README.md) | The website students use (front end) | Next.js 16, React 19, TypeScript | 3000 |
> | [`back-end/`](back-end/README.md) | The API: accounts, saved data, rate limits, file checks | NestJS 12, TypeScript, PostgreSQL | 3001 |
> | [`ai-service/`](ai-service/README.md) | Reads files (text layer or OCR) and calls the AI model | Python 3.13, FastAPI | 8000 |
>
> The browser talks only to `back-end`. Only `back-end` talks to `ai-service`, with a shared key.

---

## What it does

**Practice from your own documents**
- Upload documents (PDF, PNG, JPEG, WEBP or text, up to 20 MB each) and pick one to practise
  from. For a PDF, you pick up to 5 pages to use.
- Make a **quiz**: easy, medium or hard; true or false, identification and multiple choice; 10, 15,
  20 or 30 questions; a time limit per question (none, or 1 to 5 minutes); answers locked when
  checked, or changeable until you submit.
- Or make **flashcards**: 5, 10 or 15 cards that flip.
- **Each answer quotes its page.** The AI must return a word-for-word quote for every question and
  card. If the quote is not on that page, the question is dropped before you see it.
- Uploads are kept as **your documents** (up to 20 files, 200 MB in all), so you can reuse them.

**My practices**
- Every quiz and deck is saved, with its latest score, number of tries and time taken.
- Retake a quiz, review its last result, study a deck again, or file quizzes in categories.

**Notebooks and notes**
- Notebooks with a colour and an optional category (for example by semester or subject).
- A rich-text editor: headings, lists, tables, code blocks, fonts and colours. Notes save
  themselves about a second after you stop typing.
- Notes can have sub-notes, be reordered, archived, restored or deleted.
- **Notes from a PDF**: the AI outlines the document (up to 30 pages) into up to 8 topics and writes
  a note for each. You choose which topics to keep.

**Schedule and to-dos**
- Upload a photo, PDF or text file of your class schedule (a COR, study load or timetable). The AI
  reads the classes, you check and fix them, and they appear on a week calendar.
- A to-do board by day, with your own categories, a "No day yet" list and a history of finished and
  deleted tasks.

**Dashboard**
- Greeting, today's classes and to-dos, your latest quiz, recent notebooks, and an activity graph
  with a streak.

---

## Architecture

```mermaid
flowchart LR
  Student((Student)) --> Web[my-app<br/>Next.js website]
  Web -- "fetch, session cookie" --> API[back-end<br/>NestJS API /api]
  API -- "SQL (Drizzle)" --> DB[(PostgreSQL)]
  API -. "cache (optional)" .-> Redis[(Redis)]
  API -- "multipart + X-API-Key" --> AI[ai-service<br/>FastAPI]
  AI -- "text layer / RapidOCR" --> AI
  AI -- "strict JSON schema" --> OR[OpenRouter<br/>AI model]
  API -- "verify and reset emails" --> Mail[SMTP or Resend]
```

- **Three services, each with one job.** The website has no secrets and no database access. The
  API owns accounts and data. The AI service stores nothing and has no database.
- **The browser never calls the AI service.** Only the API can, with a shared key of at least 32
  characters, checked before the upload is read.
- **The AI's output is never trusted.** The AI service drops questions whose quote is not on the
  page. The API then checks the result again (`cleanQuestions`, `cleanCards`, `cleanClasses`,
  `toSummary`) before anything reaches the browser or the database.
- **Every limit lives in one file per service:** `my-app/src/lib/constants.ts`,
  `back-end/src/common/constants.ts` and `ai-service/app/constants.py`. Many must match.

### How a quiz is made
1. **Pick the document and settings** in `my-app/src/app/(protected)/practice/create/` (form rules in
   `schema.ts`). The browser sends the file and settings as multipart to `POST /api/practice/generate`.
2. **The API checks the upload**: file type from its content (magic number), size, count and
   settings (`back-end/src/modules/practices/controllers/practice-generator.controller.ts`), and a
   limit of 20 calls an hour.
3. **The API forwards it** to the AI service with `X-API-Key`
   (`back-end/src/modules/practices/services/ai-service.client.ts`).
4. **The AI service reads the pages** (`ai-service/app/ocr.py`): the PDF's own text when it has one,
   RapidOCR for scans and photos.
5. **One model call per page, in parallel** (`ai-service/app/questions.py`). Each page gets its share
   of the questions. A question whose quote is not on its page is dropped.
6. **The API cleans the answer** (`back-end/src/modules/practices/services/clean-questions.ts`) and
   returns it. When you start or save the quiz, it is stored with `POST /api/practices`.

### Data model (PostgreSQL, `back-end/drizzle/`, 21 migrations)
| Table | Holds |
|---|---|
| `users`, `user_identities` | name, email, password hash (scrypt), email verified |
| `documents` | your saved uploads: name, type, size and the file bytes |
| `practice_categories`, `practices` | quizzes: questions, settings, latest score, answers, tries, time |
| `flashcard_decks` | decks: cards, latest score, tries, time |
| `notebook_categories`, `notebooks`, `notes` | notebooks and notes (editor JSON plus plain text, parent, position, archived) |
| `schedules` | one row per user: the class list |
| `schedule_todos` | one row per user: to-dos, categories and history |
| `activity` | which items you made, edited or took on each day, for the dashboard graph and streak |

Every table except `users` has a `user_id` that is deleted with the user (`ON DELETE CASCADE`).

---

## Security

Details and the latest review are in [docs/SECURITY.md](docs/SECURITY.md). In short:
- Email and password sign-in. The website uses an HttpOnly session cookie; passwords are hashed
  with scrypt.
- Every API route needs a signed-in user unless marked public, and every query is filtered by that
  user's id. Tests check that one user gets 404 for another user's data.
- Cross-site writes are refused (CSRF check). CORS allows only the website's origin.
- Rate limits on sign-in, password reset, uploads and every AI call.
- The website sends a Content-Security-Policy, no framing, `nosniff`, a strict referrer policy and
  HSTS. The API sends Helmet's default headers.
- The AI service needs a shared key and keeps nothing.

---

## Tech stack

| Area | Tools |
|---|---|
| Website | Next.js 16 (App Router, Cache Components, React Compiler), React 19, TypeScript, styled-components 6, TanStack Query, react-hook-form, zod, Tiptap, KaTeX, pdf.js, GSAP |
| API | NestJS 12 (`@nestjs/authentication`, throttler, cache-manager, Terminus), Drizzle ORM, PostgreSQL, Nodemailer, optional Redis |
| AI service | Python 3.13, FastAPI, httpx, pypdfium2, RapidOCR on ONNX Runtime, Pillow |
| AI model | `deepseek/deepseek-v4.1-flash-1017` through OpenRouter, with strict JSON schemas |
| Checks | Biome (website), oxlint and Prettier (API), Vitest and supertest on PGlite (API), pytest (AI service), GitHub Actions |
| Icons and fonts | Google Material Symbols Rounded, Nunito, Geist Mono and note fonts from Google Fonts |

---

## Numbers from real use

From the checks run for this snapshot (4 December 2026):
- **AI service:** 59 tests pass (`pytest`), with a fake OCR engine and a fake OpenRouter.
- **API:** 80 unit tests and 111 end-to-end tests pass, on an in-process PostgreSQL (PGlite).
- **Website:** `next build` and `biome ci` pass.

Measured during development and recorded in [ai-service/README.md](ai-service/README.md):
- A digital PDF's text is read in about **0.02 s for 2 pages**; OCR of a scanned page or photo takes
  about **6 s a page** on an 8-CPU laptop.
- Reading a class schedule photo: **11 of 11 classes right** in every recorded run, in about 3 to 4 s
  and about **$0.0005** per upload.

---

## Project layout

```
.
├─ README.md
├─ docs/                       # USER-GUIDE.md, SECURITY.md
├─ my-app/                     # website (Next.js)
│  ├─ src/app/                 # pages: landing, (auth) sign-in pages, (protected) app pages, /components catalog
│  ├─ src/components/ui/       # shared UI: buttons, forms, overlays, feedback, typography
│  ├─ src/lib/                 # API client, theme, limits, providers
│  └─ src/proxy.ts             # sends signed-out visitors to /login
├─ back-end/                   # API (NestJS)
│  ├─ src/modules/             # auth, users, practices, flashcards, documents, notes, schedule, activity, health
│  ├─ src/db/schema/           # every table
│  ├─ drizzle/                 # SQL migrations
│  └─ test/                    # end-to-end tests on PGlite
└─ ai-service/                 # AI service (FastAPI)
   ├─ app/                     # main.py (routes, key check), ocr.py, questions.py, flashcards.py, summary.py, schedule.py
   └─ tests/                   # API tests with fakes
```

---

## Running it

Start the three projects in this order, each in its own terminal. You need Python 3.13, Node 22, a
PostgreSQL database and an OpenRouter key.

```bash
# 1. AI service on :8000
cd ai-service
python -m venv .venv && .venv/Scripts/activate   # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env                              # set AI_SERVICE_KEY and OPEN_ROUTER_API_KEY
uvicorn app.main:app --env-file .env --port 8000

# 2. API on :3001
cd back-end
npm install
cp .env.example .env                              # set DATABASE_URL, JWT_SECRET and the same AI_SERVICE_KEY
npm run db:migrate                                # apply the migrations to DATABASE_URL
npm run start:dev                                 # check: GET http://localhost:3001/api/health

# 3. Website on :3000
cd my-app
npm install
cp .env.example .env.local
npm run dev                                       # open http://localhost:3000
```

Tests and checks. The API's end-to-end tests run on an in-process database, never read
`back-end/.env` and never send email (the mailer only logs when `NODE_ENV=test`):

```bash
cd ai-service && pip install pytest && python -m pytest
cd back-end && npm run lint && npx tsc --noEmit -p tsconfig.json && npm test && npm run test:e2e && npm run build
cd my-app && npx biome ci . && npm run build
```

### Environment variables
| Project | Variable | What it is | Where it may be read |
|---|---|---|---|
| ai-service | `AI_SERVICE_KEY` | Shared key, at least 32 characters; the API must send the same value | Server only (secret) |
| ai-service | `OPEN_ROUTER_API_KEY` | OpenRouter key. Without it the AI routes answer 503 | Server only (secret) |
| back-end | `DATABASE_URL` | PostgreSQL connection string (pooled). Required | Server only (secret) |
| back-end | `DATABASE_URL_DIRECT` | Direct connection for migrations (optional) | Server only (secret) |
| back-end | `JWT_SECRET` | Signs mobile access tokens, at least 32 characters. Required | Server only (secret) |
| back-end | `AI_SERVICE_URL`, `AI_SERVICE_KEY` | Where the AI service is, and its key | Server only (key is secret) |
| back-end | `FRONTEND_URL`, `API_URL` | The website's origin (CORS and CSRF) and the API's own URL | Server only |
| back-end | `SMTP_URL` or `RESEND_API_KEY`, `MAIL_FROM` | Sends the verify and reset emails. Required in production | Server only (secret) |
| back-end | `REDIS_URL` | Optional cache; empty means an in-memory cache | Server only (secret) |
| back-end | `NODE_ENV`, `PORT` | Mode and port (default 3001) | Server only |
| my-app | `NEXT_PUBLIC_API_URL` | The API's URL (default `http://localhost:3001`) | Sent to the browser (not secret) |

Without `SMTP_URL` in development, the API prints the verify and reset links to its log instead of
mailing them.

### Production
In this combined repository the CI workflow files sit inside each project's folder
(`my-app/.github/`, `back-end/.github/`), so GitHub does not run them here; they are written for
each project's own repository.

- **Website:** `my-app/.github/workflows/ci.yml` deploys to Vercel after lint and build pass, once
  the repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` are set.
- **API:** `back-end/Dockerfile` (Node 22, port 3001). Run `npm run db:migrate` as a release step,
  not on startup. Set `NODE_ENV=production` and a mail setting.
- **AI service:** `ai-service/Dockerfile` (Python 3.13, user 1000, port 7860, the Hugging Face
  Spaces layout). Set `AI_SERVICE_URL` in the API to its URL.
- The website and the API must be on the same site, because the website's sign-in check reads the
  API's session cookie (see [docs/SECURITY.md](docs/SECURITY.md)).

---

## What's next
- Pick hosts and deploy the three projects.
- Keep sessions, refresh tokens and email-link tokens in a shared store. Today they live in the
  API's memory, so a restart signs everyone out.
- Read Word and PowerPoint files. The upload accepts `.docx` and `.pptx`, but the API answers that
  they must be saved as PDF first.
- Wire up "Remember me" on the login page. It is shown, but the session lasts the same either way.
- The items in [docs/SECURITY.md](docs/SECURITY.md#before-other-people-use-it): rate limits behind a
  proxy, a per-account sign-in limit, per-user AI limits and account deletion.
