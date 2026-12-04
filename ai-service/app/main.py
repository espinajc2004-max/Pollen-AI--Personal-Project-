import logging
import os
import secrets
import time
from contextlib import asynccontextmanager
from typing import Annotated, Literal

import httpx
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import JSONResponse

from app import flashcards, ocr, questions, schedule, summary
from app.constants import (
    CARD_COUNTS,
    DIFFICULTIES,
    MAX_BODY_BYTES,
    MAX_FILE_BYTES,
    MAX_FILES,
    MAX_PAGES,
    MIN_TEXT_CHARS,
    PUBLIC_PATHS,
    QUESTION_COUNTS,
    QUESTION_TYPES,
    SCHEDULE_MAX_PAGES,
    SUMMARY_MAX_PAGES,
    SUMMARY_MAX_SCANS,
)

API_KEY = os.environ.get("AI_SERVICE_KEY", "")
log = logging.getLogger("uvicorn.error")

Difficulty = Literal[DIFFICULTIES]
QuestionType = Literal[QUESTION_TYPES]
QuestionCount = Literal[tuple(str(n) for n in QUESTION_COUNTS)]
CardCount = Literal[tuple(str(n) for n in CARD_COUNTS)]

models = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    if len(API_KEY) < 32:
        raise RuntimeError("Set AI_SERVICE_KEY (at least 32 characters).")
    models["ocr"] = ocr.load()
    models["http"] = httpx.Client()
    yield
    models["http"].close()
    models.clear()


app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)


@app.middleware("http")
async def guard(request: Request, call_next):
    if request.url.path not in PUBLIC_PATHS:
        key = request.headers.get("x-api-key", "")
        if not API_KEY or not secrets.compare_digest(key.encode(), API_KEY.encode()):
            return JSONResponse({"detail": "UNAUTHORIZED"}, status_code=401)
        if request.method == "POST":
            length = request.headers.get("content-length", "")
            if not length.isdigit():
                return JSONResponse({"detail": "LENGTH_REQUIRED"}, status_code=411)
            if int(length) > MAX_BODY_BYTES:
                return JSONResponse({"detail": "TOO_LARGE"}, status_code=413)
    return await call_next(request)


@app.get("/health")
def health():
    return {"status": "ok"}


def _read_files(
    files: list[UploadFile], picked: list[int] | None = None, max_pages: int = MAX_PAGES, max_scans: int = MAX_PAGES
) -> list[list[str]]:
    per_file = _load_pages(files, picked, max_pages)
    if sum(not isinstance(page, str) for pages in per_file for page in pages) > max_scans:
        raise HTTPException(422, "TOO_MANY_SCANS")
    return [ocr.read(models["ocr"], pages) for pages in per_file]


def _load_pages(
    files: list[UploadFile], picked: list[int] | None = None, max_pages: int = MAX_PAGES, images: bool = False
) -> list[list]:
    if len(files) > MAX_FILES:
        raise HTTPException(422, "TOO_MANY_FILES")
    per_file, total = [], 0
    for file in files:
        data = file.file.read(MAX_FILE_BYTES + 1)
        if len(data) > MAX_FILE_BYTES:
            raise HTTPException(413, "TOO_LARGE")
        try:
            pages = ocr.to_pages(data, picked, images, max_pages)
        except ocr.BadFile:
            raise HTTPException(415, "UNSUPPORTED_FILE") from None
        except ocr.BadPages:
            raise HTTPException(422, "BAD_PAGES") from None
        except ocr.TooManyPages:
            raise HTTPException(422, "TOO_MANY_PAGES") from None
        total += len(pages)
        if total > max_pages:
            raise HTTPException(422, "TOO_MANY_PAGES")
        per_file.append(pages)
    return per_file


@app.post("/v1/ocr")
def read_text(files: Annotated[list[UploadFile], File()]):
    return {"pages": [page for pages in _read_files(files) for page in pages]}


@app.post("/v1/practice/generate")
def generate_practice(
    files: Annotated[list[UploadFile], File()],
    difficulty: Annotated[Difficulty, Form()],
    questionCount: Annotated[QuestionCount, Form()],
    types: Annotated[list[QuestionType], Form()],
    pages: Annotated[list[int] | None, Form()] = None,
):
    readable = _readable_pages(files, pages)
    try:
        written = questions.write(
            models["http"], readable, difficulty, int(questionCount), list(dict.fromkeys(types))
        )
    except questions.NotConfigured:
        raise HTTPException(503, "AI_NOT_CONFIGURED") from None
    except questions.Failed:
        raise HTTPException(502, "AI_FAILED") from None
    return {"questions": written}


@app.post("/v1/flashcards/generate")
def generate_flashcards(
    files: Annotated[list[UploadFile], File()],
    cardCount: Annotated[CardCount, Form()],
    pages: Annotated[list[int] | None, Form()] = None,
):
    readable = _readable_pages(files, pages)
    try:
        written = flashcards.write(models["http"], readable, int(cardCount))
    except questions.NotConfigured:
        raise HTTPException(503, "AI_NOT_CONFIGURED") from None
    except questions.Failed:
        raise HTTPException(502, "AI_FAILED") from None
    return {"cards": written}


@app.post("/v1/notes/summarize")
def summarize(
    files: Annotated[list[UploadFile], File()],
    pages: Annotated[list[int] | None, Form()] = None,
):
    if len(files) != 1:
        raise HTTPException(422, "TOO_MANY_FILES")
    readable = _readable_pages(files, pages, SUMMARY_MAX_PAGES, SUMMARY_MAX_SCANS)
    started = time.monotonic()
    try:
        written = summary.write(models["http"], readable)
        log.info("summary: %d page(s), %.1f s, %d topics", len(readable), time.monotonic() - started, len(written["topics"]))
    except questions.NotConfigured:
        raise HTTPException(503, "AI_NOT_CONFIGURED") from None
    except questions.Failed:
        raise HTTPException(502, "AI_FAILED") from None
    return {"summary": written}


@app.post("/v1/schedule/read")
def read_schedule(files: Annotated[list[UploadFile], File()]):
    if len(files) != 1:
        raise HTTPException(422, "TOO_MANY_FILES")
    started = time.monotonic()
    pages = _load_pages(files, max_pages=SCHEDULE_MAX_PAGES, images=True)[0]
    if all(isinstance(page, str) for page in pages) and len("".join(pages).strip()) < MIN_TEXT_CHARS:
        raise HTTPException(422, "NO_TEXT")
    try:
        classes = schedule.read(models["http"], pages)
        log.info("schedule: %d page(s), %.1f s, %d classes", len(pages), time.monotonic() - started, len(classes))
    except schedule.NotASchedule:
        raise HTTPException(422, "NOT_A_SCHEDULE") from None
    except questions.NotConfigured:
        raise HTTPException(503, "AI_NOT_CONFIGURED") from None
    except questions.Failed:
        raise HTTPException(502, "AI_FAILED") from None
    if not classes:
        raise HTTPException(422, "NO_CLASSES")
    return {"classes": classes}


def _readable_pages(
    files: list[UploadFile], pages: list[int] | None, max_pages: int = MAX_PAGES, max_scans: int = MAX_PAGES
) -> list[questions.Page]:
    if pages:
        head = files[0].file.read(5)
        files[0].file.seek(0)
        if len(files) != 1 or not ocr.is_pdf(head):
            raise HTTPException(422, "PAGES_NEED_ONE_PDF")
    texts = _read_files(files, pages, max_pages, max_scans)
    numbers = sorted(set(pages)) if pages else None
    readable = [
        questions.Page(file.filename or "document", numbers[i] if numbers else i + 1, text.strip())
        for file, file_texts in zip(files, texts)
        for i, text in enumerate(file_texts)
        if len(text.strip()) >= MIN_TEXT_CHARS
    ]
    if not readable:
        raise HTTPException(422, "NO_TEXT")
    return readable
