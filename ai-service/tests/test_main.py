import base64
import io
import json
import os
import re

os.environ["AI_SERVICE_KEY"] = "k" * 32

import httpx
import pypdfium2 as pdfium
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app import main, questions

KEY = {"X-API-Key": "k" * 32}
SCAN_LINE = "second line of the scanned page with enough words"


class FakeEngine:

    calls = 0
    widths = []

    def __call__(self, image):
        FakeEngine.calls += 1
        FakeEngine.widths.append(image.shape[1])
        return type("Result", (), {"txts": (f"scan {FakeEngine.calls}", SCAN_LINE)})()


main.models["ocr"] = FakeEngine()
client = TestClient(main.app)


@pytest.fixture(autouse=True)
def reset_calls():
    FakeEngine.calls = 0
    FakeEngine.widths = []


def png():
    buffer = io.BytesIO()
    Image.new("RGB", (40, 20), "white").save(buffer, "PNG")
    return buffer.getvalue()


def pdf(pages):
    document = pdfium.PdfDocument.new()
    for _ in range(pages):
        document.new_page(200, 200)
    buffer = io.BytesIO()
    document.save(buffer)
    return buffer.getvalue()


def text_pdf(text):
    stream = b"BT /F1 12 Tf 10 100 Td (" + text.encode() + b") Tj ET"
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 200] /Contents 4 0 R"
        b" /Resources << /Font << /F1 5 0 R >> >> >>",
        b"<< /Length %d >>\nstream\n%s\nendstream" % (len(stream), stream),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    out, offsets = b"%PDF-1.4\n", []
    for number, body in enumerate(objects, 1):
        offsets.append(len(out))
        out += b"%d 0 obj\n%s\nendobj\n" % (number, body)
    xref = len(out)
    out += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1)
    out += b"".join(b"%010d 00000 n \n" % offset for offset in offsets)
    return out + b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(objects) + 1, xref)


def post(*files, headers=KEY):
    return client.post("/v1/ocr", files=[("files", (name, data)) for name, data in files], headers=headers)


def test_health_is_public():
    assert client.get("/health").json() == {"status": "ok"}


@pytest.mark.parametrize("headers", [{}, {"X-API-Key": "x" * 32}])
def test_ocr_needs_the_key(headers):
    response = post(("a.png", png()), headers=headers)
    assert (response.status_code, response.json()) == (401, {"detail": "UNAUTHORIZED"})


def test_docs_are_hidden():
    assert client.get("/docs", headers=KEY).status_code == 404
    assert client.get("/openapi.json", headers=KEY).status_code == 404


def test_ocrs_images_and_scanned_pdf_pages():
    response = post(("a.png", png()), ("b.pdf", pdf(2)))
    assert response.status_code == 200
    assert response.json() == {"pages": [f"scan {n}\n{SCAN_LINE}" for n in (1, 2, 3)]}


def test_digital_pdf_uses_its_own_text_without_ocr():
    sentence = "Simulation is a safe way to test a system model."
    response = post(("handout.pdf", text_pdf(sentence)))
    assert response.json() == {"pages": [sentence]}
    assert FakeEngine.calls == 0


def test_checks_content_not_file_name():
    response = post(("notes.png", b"\x00\x01 binary, not an image"))
    assert (response.status_code, response.json()) == (415, {"detail": "UNSUPPORTED_FILE"})


@pytest.mark.parametrize("files", [[("a.pdf", pdf(6))], [("a.pdf", pdf(3)), ("b.pdf", pdf(3))]])
def test_max_five_pages(files):
    response = post(*files)
    assert (response.status_code, response.json()) == (422, {"detail": "TOO_MANY_PAGES"})


def test_max_five_files():
    response = post(*[(f"{i}.png", png()) for i in range(6)])
    assert (response.status_code, response.json()) == (422, {"detail": "TOO_MANY_FILES"})


def test_file_too_large(monkeypatch):
    monkeypatch.setattr(main, "MAX_FILE_BYTES", 10)
    assert post(("a.png", png())).status_code == 413


def test_body_too_large_is_refused_before_reading(monkeypatch):
    monkeypatch.setattr(main, "MAX_BODY_BYTES", 10)
    response = post(("a.png", png()))
    assert (response.status_code, response.json()) == (413, {"detail": "TOO_LARGE"})


def test_refuses_to_start_without_a_strong_key(monkeypatch):
    monkeypatch.setattr(main, "API_KEY", "short")
    with pytest.raises(RuntimeError), TestClient(main.app):
        pass


NOTES = b"Photosynthesis turns light, water and carbon dioxide into sugar and oxygen inside the leaf."
QUESTION = {"type": "true_false", "question": "Leaves make sugar.", "choices": [], "answer": "True", "explanation": "."}
SETTINGS = {"difficulty": "medium", "questionCount": "10", "types": ["true_false", "multiple_choice"]}


def page_of(body):
    system, user = (m["content"] for m in body["messages"])
    return user.removeprefix("<document>\n").removesuffix("\n</document>"), int(re.search(r"exactly (\d+)", system)[1])


def answer(questions):
    return httpx.Response(200, json={"choices": [{"message": {"content": json.dumps({"questions": questions})}}]})


def fake_openrouter(monkeypatch, handler):
    monkeypatch.setenv("OPEN_ROUTER_API_KEY", "or-test")
    monkeypatch.setitem(main.models, "http", httpx.Client(transport=httpx.MockTransport(handler)))


@pytest.fixture
def openrouter(monkeypatch):
    sent = []

    def handler(request):
        body = json.loads(request.content)
        sent.append(body)
        page, count = page_of(body)
        quote = " ".join(page.split()[:4])
        return answer([{**QUESTION, "question": f"{page[:7]} #{i}?", "quote": quote} for i in range(count)])

    fake_openrouter(monkeypatch, handler)
    return sent


def sized_pdf(count):
    document = pdfium.PdfDocument.new()
    for n in range(1, count + 1):
        document.new_page(100 + 10 * n, 200)
    buffer = io.BytesIO()
    document.save(buffer)
    return buffer.getvalue()


def generate(*files, data=None, headers=KEY):
    return client.post(
        "/v1/practice/generate",
        files=[("files", (name, body)) for name, body in files],
        data=data or SETTINGS,
        headers=headers,
    )


def test_generate_needs_the_key(openrouter):
    assert generate(("notes.txt", NOTES), headers={}).status_code == 401
    assert openrouter == []


def test_generate_sends_the_text_and_settings(openrouter):
    response = generate(("notes.txt", NOTES))
    assert response.status_code == 200
    written = response.json()["questions"]
    assert len(written) == 13
    assert written[0] == {
        **QUESTION,
        "question": "Photosy #0?",
        "source": {"file": "notes.txt", "page": 1, "quote": "Photosynthesis turns light, water"},
    }
    body = openrouter[0]
    assert body["model"] == "deepseek/deepseek-v4.1-flash-1017"
    assert body["response_format"]["json_schema"]["strict"] is True
    assert "quote" in body["response_format"]["json_schema"]["schema"]["properties"]["questions"]["items"]["required"]
    system, user = (m["content"] for m in body["messages"])
    assert "exactly 13" in system and "medium" in system and "true_false, multiple_choice" in system
    assert user == f"<document>\n{NOTES.decode()}\n</document>"


def test_generate_reads_only_the_picked_pages_and_shares_the_questions(openrouter):
    response = generate(("book.pdf", sized_pdf(8)), data={**SETTINGS, "pages": ["7", "2", "5"]})
    assert response.status_code == 200, response.json()
    assert FakeEngine.widths == [2 * 120, 2 * 150, 2 * 170]
    assert sorted(page_of(body)[1] for body in openrouter) == [4, 4, 5]
    pages = [q["source"]["page"] for q in response.json()["questions"]]
    assert pages[:10] == [2, 2, 2, 2, 5, 5, 5, 7, 7, 7]
    assert sorted(pages[10:]) == [2, 5, 7]


def test_drops_questions_whose_quote_is_not_on_the_page(monkeypatch):
    def handler(request):
        return answer([
            {**QUESTION, "question": "Real?", "quote": "carbon dioxide into   SUGAR"},
            {**QUESTION, "question": "Made up?", "quote": "leaves are blue in winter"},
            {**QUESTION, "question": "Too short?", "quote": "the leaf"},
            {**QUESTION, "question": "No quote?"},
        ])

    fake_openrouter(monkeypatch, handler)
    written = generate(("notes.txt", NOTES)).json()["questions"]
    assert [q["question"] for q in written] == ["Real?"]
    assert written[0]["source"]["quote"] == "carbon dioxide into   SUGAR"


def test_one_failed_page_still_returns_the_others(monkeypatch):
    def handler(request):
        page, count = page_of(json.loads(request.content))
        if page.startswith("scan 1"):
            return httpx.Response(500, text="boom")
        return answer([{**QUESTION, "question": f"{page[:6]} {i}", "quote": SCAN_LINE} for i in range(count)])

    fake_openrouter(monkeypatch, handler)
    response = generate(("book.pdf", sized_pdf(2)))
    assert response.status_code == 200
    assert {q["source"]["page"] for q in response.json()["questions"]} == {2}


@pytest.mark.parametrize(
    ("lengths", "count", "expected"),
    [([100, 100, 100], 10, [4, 3, 3]), ([10, 1000, 1000], 10, [1, 5, 4]), ([500], 30, [30])],
)
def test_shares_follow_the_text_with_at_least_one_each(lengths, count, expected):
    pages = [questions.Page("a.pdf", n, "x" * length) for n, length in enumerate(lengths, 1)]
    assert questions.shares(pages, count) == expected


def test_generate_page_past_the_end(openrouter):
    response = generate(("book.pdf", sized_pdf(3)), data={**SETTINGS, "pages": ["4"]})
    assert (response.status_code, response.json()) == (422, {"detail": "BAD_PAGES"})


@pytest.mark.parametrize("files", [[("a.pdf", sized_pdf(2)), ("b.txt", NOTES)], [("b.txt", NOTES)]])
def test_pages_need_exactly_one_pdf(openrouter, files):
    response = generate(*files, data={**SETTINGS, "pages": ["1"]})
    assert (response.status_code, response.json()) == (422, {"detail": "PAGES_NEED_ONE_PDF"})
    assert openrouter == []


def test_whole_pdf_over_five_pages(openrouter):
    response = generate(("book.pdf", sized_pdf(6)))
    assert (response.status_code, response.json()) == (422, {"detail": "TOO_MANY_PAGES"})


def test_no_text(openrouter):
    response = generate(("notes.txt", b"  too short  "))
    assert (response.status_code, response.json()) == (422, {"detail": "NO_TEXT"})
    assert openrouter == []


def test_binary_renamed_txt(openrouter):
    response = generate(("notes.txt", b"\x00\x01\x02 not text"))
    assert (response.status_code, response.json()) == (415, {"detail": "UNSUPPORTED_FILE"})


@pytest.mark.parametrize(
    "data",
    [
        {**SETTINGS, "difficulty": "extreme"},
        {**SETTINGS, "questionCount": "12"},
        {**SETTINGS, "types": ["essay"]},
        {"difficulty": "easy", "questionCount": "10"},
    ],
)
def test_generate_checks_the_settings(openrouter, data):
    assert generate(("notes.txt", NOTES), data=data).status_code == 422
    assert openrouter == []


def test_openrouter_down_is_502_without_the_reason(monkeypatch, caplog):
    monkeypatch.setenv("OPEN_ROUTER_API_KEY", "or-test")
    failing = httpx.MockTransport(lambda request: httpx.Response(500, text="secret upstream detail"))
    monkeypatch.setitem(main.models, "http", httpx.Client(transport=failing))
    response = generate(("notes.txt", NOTES))
    assert (response.status_code, response.json()) == (502, {"detail": "AI_FAILED"})
    assert "secret upstream detail" in caplog.text


def test_openrouter_bad_json_is_502(monkeypatch):
    monkeypatch.setenv("OPEN_ROUTER_API_KEY", "or-test")
    bad = httpx.MockTransport(lambda r: httpx.Response(200, json={"choices": [{"message": {"content": "not json"}}]}))
    monkeypatch.setitem(main.models, "http", httpx.Client(transport=bad))
    assert generate(("notes.txt", NOTES)).json() == {"detail": "AI_FAILED"}


def test_missing_openrouter_key_is_503(openrouter, monkeypatch):
    monkeypatch.delenv("OPEN_ROUTER_API_KEY")
    response = generate(("notes.txt", NOTES))
    assert (response.status_code, response.json()) == (503, {"detail": "AI_NOT_CONFIGURED"})
    assert openrouter == []


CARD = {"front": "Photosynthesis", "back": "How leaves make sugar from light, water and carbon dioxide."}


def cards_answer(cards):
    return httpx.Response(200, json={"choices": [{"message": {"content": json.dumps({"cards": cards})}}]})


@pytest.fixture
def card_openrouter(monkeypatch):
    sent = []

    def handler(request):
        body = json.loads(request.content)
        sent.append(body)
        page, count = page_of(body)
        quote = " ".join(page.split()[:4])
        return cards_answer([{**CARD, "front": f"{page[:7]} #{i}", "quote": quote} for i in range(count)])

    fake_openrouter(monkeypatch, handler)
    return sent


def flashcards(*files, data=None, headers=KEY):
    return client.post(
        "/v1/flashcards/generate",
        files=[("files", (name, body)) for name, body in files],
        data=data or {"cardCount": "10"},
        headers=headers,
    )


def test_flashcards_need_the_key(card_openrouter):
    assert flashcards(("notes.txt", NOTES), headers={}).status_code == 401
    assert card_openrouter == []


def test_flashcards_send_the_text_and_return_cards_with_their_source(card_openrouter):
    response = flashcards(("notes.txt", NOTES))
    assert response.status_code == 200
    cards = response.json()["cards"]
    assert len(cards) == 13
    assert cards[0] == {
        **CARD,
        "front": "Photosy #0",
        "source": {"file": "notes.txt", "page": 1, "quote": "Photosynthesis turns light, water"},
    }
    body = card_openrouter[0]
    schema = body["response_format"]["json_schema"]
    assert (schema["name"], schema["strict"]) == ("flashcards", True)
    assert schema["schema"]["properties"]["cards"]["items"]["required"] == ["front", "back", "quote"]
    system, user = (m["content"] for m in body["messages"])
    assert "exactly 13 study flashcards" in system
    assert user == f"<document>\n{NOTES.decode()}\n</document>"


def test_flashcards_share_the_picked_pages(card_openrouter):
    response = flashcards(("book.pdf", sized_pdf(8)), data={"cardCount": "10", "pages": ["7", "2", "5"]})
    assert response.status_code == 200, response.json()
    assert FakeEngine.widths == [2 * 120, 2 * 150, 2 * 170]
    pages = [c["source"]["page"] for c in response.json()["cards"]]
    assert pages[:10] == [2, 2, 2, 2, 5, 5, 5, 7, 7, 7]


def test_flashcards_drop_cards_whose_quote_is_not_on_the_page(monkeypatch):
    fake_openrouter(monkeypatch, lambda request: cards_answer([
        {**CARD, "front": "Real", "quote": "carbon dioxide into sugar"},
        {**CARD, "front": "Made up", "quote": "leaves are blue in winter"},
    ]))
    assert [c["front"] for c in flashcards(("notes.txt", NOTES)).json()["cards"]] == ["Real"]


@pytest.mark.parametrize("data", [{"cardCount": "12"}, {"cardCount": "20"}, {}])
def test_flashcards_check_the_count(card_openrouter, data):
    response = client.post("/v1/flashcards/generate", files=[("files", ("notes.txt", NOTES))], data=data, headers=KEY)
    assert response.status_code == 422
    assert card_openrouter == []


def test_flashcards_errors_match_practice(card_openrouter, monkeypatch):
    assert flashcards(("notes.txt", b"  too short  ")).json() == {"detail": "NO_TEXT"}
    assert flashcards(("b.txt", NOTES), data={"cardCount": "10", "pages": ["1"]}).json() == {"detail": "PAGES_NEED_ONE_PDF"}
    monkeypatch.delenv("OPEN_ROUTER_API_KEY")
    assert flashcards(("notes.txt", NOTES)).status_code == 503
    assert card_openrouter == []


def test_flashcards_openrouter_down_is_502(monkeypatch):
    fake_openrouter(monkeypatch, lambda request: httpx.Response(500, text="boom"))
    response = flashcards(("notes.txt", NOTES))
    assert (response.status_code, response.json()) == (502, {"detail": "AI_FAILED"})


SCHEDULE = b"""CODE | SUBJECT | DAYS | TIME | ROOM
IT 101 | Intro to Computing | MW | 8:00-9:30 AM | Rm 204
GE 5 | Purposive Communication | TTh | 1:00-2:30 PM | Rm 310"""
IT101 = {"subject": "Intro to Computing", "code": "IT 101", "day": "monday", "start": "08:00", "end": "09:30",
         "room": "Rm 204", "teacher": ""}


def classes_answer(classes, is_schedule=True):
    content = json.dumps({"is_schedule": is_schedule, "classes": classes})
    return httpx.Response(200, json={"choices": [{"message": {"content": content}}]})


def read_schedule(name, data, headers=KEY):
    return client.post("/v1/schedule/read", files=[("files", (name, data))], headers=headers)


def test_schedule_returns_the_classes_and_drops_broken_or_made_up_ones(monkeypatch):
    sent = []

    def handler(request):
        sent.append(json.loads(request.content))
        return classes_answer([
            {**IT101, "subject": " Intro to Computing "},
            {**IT101, "day": "wednesday"},
            IT101,
            {**IT101, "subject": "Physics", "code": "PHY 1"},
            {**IT101, "day": "wednesday", "start": "9:30"},
            {**IT101, "day": "wednesday", "start": "10:00"},
            {**IT101, "subject": "", "code": "GE 5", "day": "tuesday", "start": "13:00", "end": "14:30"},
        ])

    fake_openrouter(monkeypatch, handler)
    response = read_schedule("cor.txt", SCHEDULE)
    assert response.status_code == 200, response.json()
    assert response.json()["classes"] == [
        IT101,
        {**IT101, "day": "wednesday"},
        {**IT101, "subject": "", "code": "GE 5", "day": "tuesday", "start": "13:00", "end": "14:30"},
    ]
    schema = sent[0]["response_format"]["json_schema"]
    assert (schema["name"], schema["strict"]) == ("class_schedule", True)
    assert schema["schema"]["properties"]["classes"]["items"]["properties"]["day"]["enum"][0] == "monday"
    assert sent[0]["messages"][1]["content"] == f"<document>\n{SCHEDULE.decode()}\n</document>"


def test_schedule_errors(monkeypatch):
    fake_openrouter(monkeypatch, lambda request: classes_answer([]))
    assert read_schedule("cor.txt", SCHEDULE, headers={}).status_code == 401
    assert read_schedule("cor.txt", SCHEDULE).json() == {"detail": "NO_CLASSES"}
    assert read_schedule("cor.txt", b"too short").json() == {"detail": "NO_TEXT"}
    assert read_schedule("cor.pdf", pdf(3)).json() == {"detail": "TOO_MANY_PAGES"}
    two = client.post("/v1/schedule/read", files=[("files", ("a.txt", SCHEDULE)), ("files", ("b.txt", SCHEDULE))], headers=KEY)
    assert two.json() == {"detail": "TOO_MANY_FILES"}
    assert FakeEngine.calls == 0
    monkeypatch.delenv("OPEN_ROUTER_API_KEY")
    assert read_schedule("cor.txt", SCHEDULE).status_code == 503


def test_a_blank_schedule_answer_is_asked_once_more(monkeypatch):
    answers = [classes_answer([]), classes_answer([IT101])]
    fake_openrouter(monkeypatch, lambda request: answers.pop(0))
    response = read_schedule("cor.txt", SCHEDULE)
    assert response.status_code == 200, response.json()
    assert response.json()["classes"] == [IT101]
    assert answers == []


def test_not_a_schedule_is_its_own_error(monkeypatch):
    fake_openrouter(monkeypatch, lambda request: classes_answer([IT101], is_schedule=False))
    response = read_schedule("notes.txt", NOTES)
    assert (response.status_code, response.json()) == (422, {"detail": "NOT_A_SCHEDULE"})


def test_a_slow_answer_is_cut_by_the_clock(monkeypatch):
    import time

    def trickle():
        for _ in range(20):
            time.sleep(0.05)
            yield b" "

    monkeypatch.setattr(questions, "TIMEOUT", 0.2)
    fake_openrouter(monkeypatch, lambda request: httpx.Response(200, content=trickle()))
    started = time.monotonic()
    assert read_schedule("cor.txt", SCHEDULE).json() == {"detail": "AI_FAILED"}
    assert time.monotonic() - started < 0.9


def test_schedule_openrouter_down_is_502(monkeypatch):
    fake_openrouter(monkeypatch, lambda request: httpx.Response(500, text="boom"))
    assert read_schedule("cor.txt", SCHEDULE).json() == {"detail": "AI_FAILED"}


def test_a_schedule_photo_goes_to_the_model_as_an_image(monkeypatch):
    sent = []

    def handler(request):
        sent.append(json.loads(request.content))
        return classes_answer([{**IT101, "subject": "Made up by OCR", "start": "8:30", "end": "9:30"}])

    fake_openrouter(monkeypatch, handler)
    response = read_schedule("cor.png", png())
    assert response.status_code == 200, response.json()
    assert response.json()["classes"] == [{**IT101, "subject": "Made up by OCR", "start": "08:30"}]
    assert FakeEngine.calls == 0
    body = sent[0]
    assert (body["reasoning"], body["temperature"]) == ({"enabled": False}, 0)
    assert body["response_format"]["json_schema"]["schema"]["required"] == ["is_schedule", "table_lines", "classes"]
    (part,) = body["messages"][1]["content"]
    assert part["type"] == "image_url" and part["image_url"]["url"].startswith("data:image/jpeg;base64,")


def test_every_pdf_page_of_a_schedule_is_an_image(monkeypatch):
    sent = []
    fake_openrouter(monkeypatch, lambda request: sent.append(json.loads(request.content)) or classes_answer([IT101]))
    assert read_schedule("cor.pdf", text_pdf("IT 101 Intro to Computing MW 8:00-9:30 AM CL-2 ok")).status_code == 200
    assert [p["type"] for p in sent[0]["messages"][1]["content"]] == ["image_url"]
    assert FakeEngine.calls == 0


def test_a_tall_schedule_photo_also_goes_as_zoomed_halves(monkeypatch):
    sent = []
    fake_openrouter(monkeypatch, lambda request: sent.append(json.loads(request.content)) or classes_answer([IT101]))
    buffer = io.BytesIO()
    Image.new("RGB", (20, 40), "white").save(buffer, "PNG")
    assert read_schedule("cor.png", buffer.getvalue()).status_code == 200
    content = sent[0]["messages"][1]["content"]
    assert [p["type"] for p in content] == ["image_url", "text", "image_url", "image_url"]
    sizes = [Image.open(io.BytesIO(base64.b64decode(p["image_url"]["url"].split(",")[1]))).size for p in content if p["type"] == "image_url"]
    assert sizes == [(20, 40), (20, 22), (20, 22)]


PARAGRAPH = {"type": "paragraph", "text": "Leaves make **sugar**.", "items": [], "rows": []}


def summarize(*files, data=None):
    return client.post(
        "/v1/notes/summarize", files=[("files", (name, body)) for name, body in files], data=data or {}, headers=KEY
    )


def notes_openrouter(monkeypatch, topics, failing=()):
    sent = []

    def handler(request):
        body = json.loads(request.content)
        sent.append(body)
        name = body["response_format"]["json_schema"]["name"]
        system, user = (m["content"] for m in body["messages"])
        if name == "note_outline":
            content = {"title": "Photosynthesis", "overview": "How leaves make food.", "topics": topics}
        else:
            if any(f'"{title}"' in system for title in failing):
                return httpx.Response(500, text="boom")
            content = {"blocks": [{**PARAGRAPH, "text": " ".join(re.findall(r"\[page \d+\]", user))}]}
        return httpx.Response(200, json={"choices": [{"message": {"content": json.dumps(content)}}]})

    fake_openrouter(monkeypatch, handler)
    return sent


def test_summary_outlines_then_writes_each_topic_from_its_pages(monkeypatch):
    sent = notes_openrouter(monkeypatch, [
        {"title": "Light", "first_page": 1, "last_page": 1},
        {"title": "Sugar", "first_page": 2, "last_page": 3},
    ])
    response = summarize(("leaf.pdf", sized_pdf(3)))
    assert response.status_code == 200, response.json()
    assert response.json() == {"summary": {
        "title": "Photosynthesis",
        "overview": "How leaves make food.",
        "topics": [
            {"title": "Light", "blocks": [{**PARAGRAPH, "text": "[page 1]"}]},
            {"title": "Sugar", "blocks": [{**PARAGRAPH, "text": "[page 2] [page 3]"}]},
        ],
    }}
    assert [b["response_format"]["json_schema"]["name"] for b in sent] == ["note_outline", "note_topic", "note_topic"]
    assert "[page 1]" in sent[0]["messages"][1]["content"] and "[page 3]" in sent[0]["messages"][1]["content"]


def test_summary_failed_topic_is_left_out_and_bad_ranges_get_every_page(monkeypatch):
    notes_openrouter(monkeypatch, [
        {"title": "Light", "first_page": 1, "last_page": 1},
        {"title": "Lost", "first_page": 9, "last_page": 9},
    ], failing=["Light"])
    topics = summarize(("leaf.pdf", sized_pdf(2))).json()["summary"]["topics"]
    assert topics == [{"title": "Lost", "blocks": [{**PARAGRAPH, "text": "[page 1] [page 2]"}]}]


def test_summary_without_topics_is_one_topic(monkeypatch):
    notes_openrouter(monkeypatch, [])
    topics = summarize(("notes.txt", NOTES)).json()["summary"]["topics"]
    assert [t["title"] for t in topics] == ["Photosynthesis"]


def test_summary_every_topic_failed_is_502(monkeypatch):
    notes_openrouter(monkeypatch, [{"title": "Light", "first_page": 1, "last_page": 1}], failing=["Light"])
    assert summarize(("notes.txt", NOTES)).json() == {"detail": "AI_FAILED"}


def test_summary_reads_up_to_thirty_pages_but_five_scans(monkeypatch):
    sent = notes_openrouter(monkeypatch, [])
    assert summarize(("book.pdf", sized_pdf(6))).json() == {"detail": "TOO_MANY_SCANS"}
    assert (FakeEngine.calls, sent) == (0, [])
    assert summarize(("book.pdf", sized_pdf(31))).json() == {"detail": "TOO_MANY_PAGES"}
    assert summarize(("book.pdf", sized_pdf(31)), data={"pages": ["30", "31"]}).status_code == 200


def test_summary_takes_one_file(monkeypatch):
    sent = notes_openrouter(monkeypatch, [])
    response = summarize(("a.txt", NOTES), ("b.txt", NOTES))
    assert (response.status_code, response.json(), sent) == (422, {"detail": "TOO_MANY_FILES"}, [])


def test_summary_topics_run_without_reasoning_and_drop_empty_blocks(monkeypatch):
    sent = []

    def handler(request):
        body = json.loads(request.content)
        sent.append(body)
        if body["response_format"]["json_schema"]["name"] == "note_outline":
            content = {"title": "T", "overview": "", "topics": [
                {"title": "Empty", "first_page": 1, "last_page": 1},
                {"title": "Full", "first_page": 1, "last_page": 1},
            ]}
        elif '"Empty"' in body["messages"][0]["content"]:
            content = {"blocks": [{**PARAGRAPH, "text": " "}, {"type": "table", "text": "", "items": [""], "rows": [["", ""]]}]}
        else:
            content = {"blocks": [{**PARAGRAPH, "text": ""}, PARAGRAPH]}
        return httpx.Response(200, json={"choices": [{"message": {"content": json.dumps(content)}}]})

    fake_openrouter(monkeypatch, handler)
    topics = summarize(("notes.txt", NOTES)).json()["summary"]["topics"]
    assert topics == [{"title": "Full", "blocks": [PARAGRAPH]}]
    assert [(b.get("reasoning"), b.get("temperature")) for b in sent[1:]] == [({"enabled": False}, 0)] * 2
