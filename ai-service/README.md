# ai-service

Pollen's AI in one place: **reading uploaded files** and **writing practice questions** (OpenRouter). Python + FastAPI. Stores nothing, has no database.

```
Browser ──► back-end (NestJS: sign-in, rate limit, file checks) ──► ai-service (X-API-Key)
```

Browsers never call this service. Every route except `/health` needs the `X-API-Key` header, checked **before** the upload is read.

## How a file becomes text
| File | How | Speed (a laptop, 8 CPUs) |
| :--- | :--- | :--- |
| Digital PDF (the text is in the file) | pypdfium2 reads the text layer, no OCR | ~0.02 s for 2 pages |
| Scanned PDF page (< 20 characters of text) | rendered at 144 dpi → RapidOCR | ~6 s / page |
| PNG / JPEG / WEBP | RapidOCR (camera rotation applied first) | ~6 s / page |

RapidOCR = PaddleOCR's PP-OCR models on ONNX Runtime, CPU, models inside the wheel.
**Known limits of the OCR path:** two-column pages come out with the columns' lines mixed, handwriting is weak, math has no LaTeX. Digital PDFs have none of these problems.

Tried and dropped (2026-10-25): PaddleOCR-VL (no page finished in 13 min on CPU), Paddle PP-OCR server models (~60 s / page).

## Run locally (port 8000)
```bash
py -3.13 -m venv .venv && .venv/Scripts/activate
pip install -r requirements.txt
cp .env.example .env                                 # then set AI_SERVICE_KEY + OPEN_ROUTER_API_KEY
uvicorn app.main:app --env-file .env --port 8000
```
Without a key of at least 32 characters the server refuses to start.

## Test
```bash
pip install pytest
python -m pytest
```
Tests use a fake OCR engine and a fake OpenRouter (`httpx.MockTransport`), so they run in about a second and cost nothing.

## API
### `GET /health` (public)
`200 {"status": "ok"}`

### `POST /v1/ocr` (X-API-Key, multipart)
- `files`: 1–5 files, PDF / PNG / JPEG / WEBP (type checked from the content, not the name), each ≤ 20 MB, **≤ 5 pages in all**.
- `200 {"pages": ["<text of page 1>", ...]}`. Nothing is stored.
- Errors `{"detail": "<CODE>"}`: `401 UNAUTHORIZED` · `411 LENGTH_REQUIRED` (no Content-Length) · `413 TOO_LARGE` · `415 UNSUPPORTED_FILE` (incl. password-protected PDFs) · `422 TOO_MANY_FILES` / `TOO_MANY_PAGES` (or FastAPI's own 422 when `files` is missing) · `500` unexpected (logged).
- One OCR job runs at a time (`app/ocr.py` lock); others wait.
- Plain UTF-8 text files are read as one page (a binary file is `415`).

### `POST /v1/practice/generate` (X-API-Key, multipart)
What NestJS calls for **Create practice**: read the files, then OpenRouter writes the questions, in one call.
- `files`: 1–5 files as above (≤ 5 pages read in all).
- `pages`: optional, repeated, 1-based page numbers. **Only with exactly one PDF** (else `422 PAGES_NEED_ONE_PDF`); only those pages are read, so an 8-page PDF with 3 picked pages is fine. A page the PDF doesn't have → `422 BAD_PAGES`.
- `difficulty`: `easy` | `medium` | `hard`. `questionCount`: `10` | `15` | `20` | `30`. `types`: repeated, `true_false` | `identification` | `multiple_choice`. Anything else → FastAPI's own 422.
- **One OpenRouter call per page, in parallel.** Pages with < 50 characters are skipped; each other page gets its share of `questionCount` (at least 1, the rest by how much text it has, `questions.shares()`) plus a few spares. Each call sees only its page (cut at 300,000 characters), model `deepseek/deepseek-v4.1-flash-1017`, strict JSON schema, 120 s timeout (`app/questions.py`).
- The model must give a word-for-word `quote` proving each answer; a question whose quote (≥ 3 words, compared as lowercase words) isn't on that page is **dropped** (logged). One failed page call doesn't fail the test; all failed → 502.
- `200 {"questions": [{type, question, choices, answer, explanation, source: {file, page, quote}}, ...]}`: each page's share first (in page order), then the spares. NestJS's `cleanQuestions()` checks it (trust boundary) and keeps `questionCount`.
- Errors: the file codes above, plus `422 NO_TEXT` (no page with ≥ 50 characters, OpenRouter not called) · `503 AI_NOT_CONFIGURED` (no `OPEN_ROUTER_API_KEY`) · `502 AI_FAILED` (OpenRouter down / unusable answer; the real reason is logged, never returned).

### `POST /v1/flashcards/generate` (X-API-Key, multipart)
What NestJS calls for **flashcards**: same reading, page sharing, spares and quote check as `/v1/practice/generate`.
- `files` + `pages`: as above. `cardCount`: `5` | `10` | `15` (max 15). Anything else → FastAPI's own 422.
- `200 {"cards": [{front, back, source: {file, page, quote}}, ...]}` (each page's share first, then spares). NestJS's `cleanCards()` keeps `cardCount`.
- Errors: the same codes as `/v1/practice/generate`.

### `POST /v1/notes/summarize` (X-API-Key, multipart)
What NestJS calls for **notes from a PDF**: the document becomes a parent note + one sub-note per topic.
- `files`: exactly **one** file (else `422 TOO_MANY_FILES`). `pages`: optional, as above (one PDF only).
- **≤ 30 pages read** (`SUMMARY_MAX_PAGES`, else `422 TOO_MANY_PAGES`), of which **≤ 5 need OCR** (scans / photos, `SUMMARY_MAX_SCANS`, else `422 TOO_MANY_SCANS`, checked before any OCR). A digital PDF's text costs nothing to read; OCR is ~6 s a page.
- **Two steps** (`app/summary.py`): one call outlines the whole document (pages marked `[page N]`) → `title`, `overview`, up to 8 `topics` with their page range; then **one call per topic, at the same time**, sees only that topic's pages (a range that matches none = every page) and writes `blocks`. A failed topic is left out; all failed → 502. No quote check (a summary rewords); notes are in the document's language.
- Blocks: `{type, text, items, rows}`, type `heading` | `paragraph` | `bullets` | `numbered` | `table` (rows: first row = header). Key terms in `**bold**`, math as plain text.
- `200 {"summary": {"title", "overview", "topics": [{"title", "blocks": [...]}]}}`. NestJS turns it into notes and checks it (trust boundary). Logs `summary: N page(s), X s, N topics`.
- Errors: the file codes above, `422 NO_TEXT` · `503 AI_NOT_CONFIGURED` · `502 AI_FAILED`.

### `POST /v1/schedule/read` (X-API-Key, multipart)
What NestJS calls when a student **uploads their class schedule** (COR / study load / timetable).
- `files`: exactly **one** file (else `422 TOO_MANY_FILES`), PDF / PNG / JPEG / WEBP / text, ≤ 20 MB, **≤ 2 pages** (else `422 TOO_MANY_PAGES`, before any OCR).
- **Photos and PDF pages go to the model as images** (JPEG, longest side 1600 px, `SCHEDULE_IMAGE_SIDE`), no OCR; a PDF's text layer isn't used either. Why (2026-10-28, a real COR photo): OCR text loses the table, so the model matched times to the wrong subjects (5–10 of 11 right, different every run). Shown the photo, the same model (it takes images) got 10–11 of 11 in ~3 s. `.txt` files still go as text.
- **A tall page also goes as its top and bottom halves, zoomed in** (`SCHEDULE_ZOOM_HALF` 0.55 each, same call), and the prompt says a course's lines start level with its class number. Why (the same COR photo showed overlapping classes): the whole page alone got 6–11 of 11 right (a 2nd line matched to the next course, `2:00` read as `1:00`); with the halves 11 of 11 in every live run (8 + 6 prototype), same speed. Wide images (already the table) go alone: halves cut their lines. A blank answer (`is_schedule` true, no classes, ~1 in 10) is asked once more.
- **Reasoning off** (`reasoning: { enabled: false }`): with it on (even "low") the same COR took 116 s and was less right. Instead the schema asks for **`table_lines` first** (the class table copied line by line), then `classes`, at **temperature 0**: the full-page photo went from 6–11 of 11 right per run to 11 of 11 in 4 of 4 runs (~3–4 s, ~$0.0005 each). `table_lines` isn't returned.
- **One OpenRouter call** for the whole schedule (same model, strict schema, `app/schedule.py`): one item per class **per day** (MWF = 3), 24-hour times. Logs `schedule: N page(s), X s, N classes` per upload.
- Every OpenRouter call (all routes) stops at 120 s **by the clock** (`questions.chat()` streams the answer): httpx's own timeout restarts on every byte, and OpenRouter keeps a slow answer alive with blank bytes (a schedule upload once took over 3 minutes, 2026-10-28).
- Dropped (not returned): a day outside `DAYS`, a time not `HH:MM`, start ≥ end, a class whose subject *and* code aren't in the file (made up), exact duplicates. At most 60.
- `200 {"classes": [{subject, code, day, start, end, room, teacher}, ...]}` (`code` / `room` / `teacher` may be `""`).
- The schema also has `is_schedule`: the model says whether the file is a class schedule at all; `false` → `422 NOT_A_SCHEDULE` (checked live 2026-10-28: lecture notes and a receipt → `false`, a COR → its classes).
- Errors: the file codes above, `422 NO_TEXT` (< 50 characters read) · `422 NOT_A_SCHEDULE` · `422 NO_CLASSES` (a schedule, but no usable class found) · `503 AI_NOT_CONFIGURED` · `502 AI_FAILED`.

## Files
| File | What |
| :--- | :--- |
| `app/constants.py` | **Every limit and fixed setting** (file/page limits, model, timeouts, difficulty/type lists, question + card counts). Change numbers here only; many must match `back-end/src/common/constants.ts` |
| `app/main.py` | App, key + size guard, routes |
| `app/ocr.py` | Files → text layer or page images → RapidOCR → text (picked PDF pages only; .txt as is) |
| `app/questions.py` | Text → OpenRouter → questions (prompt, schema, model); `spread()` (share per page, parallel) + `ask_page()` (one call + quote check) are shared with flashcards |
| `app/flashcards.py` | Text → OpenRouter → flashcards (prompt, schema), on `spread()` + `ask_page()` |
| `app/summary.py` | Document pages → OpenRouter → an outline, then one call per topic → note blocks |
| `app/schedule.py` | Class schedule text → OpenRouter (`questions.chat()`) → class meetings, broken / made-up ones dropped |
| `tests/test_main.py` | API tests (fake OCR engine, fake OpenRouter) |
| `Dockerfile` | Image for Hugging Face Spaces (port 7860, user 1000) |

## Docs followed
- FastAPI: Lifespan Events (load the engine + one httpx client once), Request Files, Request Forms and Files, Testing, FastAPI in Containers.
- httpx: Clients (reuse one), Timeouts, Transports → `MockTransport` for tests.
- OpenRouter: Structured Outputs (`response_format: json_schema`, `strict`, `provider.require_parameters`). The key check is a middleware instead of the docs' `APIKeyHeader` dependency because FastAPI reads the request body before dependencies run.
- RapidOCR usage (rapidai.github.io/RapidOCRDocs): `RapidOCR()(image)` → `txts` / `boxes` / `scores`, ONNX Runtime CPU (their recommendation).
