import base64
import io
import threading

import numpy as np
import pypdfium2 as pdfium
from PIL import Image, ImageOps

from app.constants import IMAGE_FORMATS, MAX_PAGES, MIN_LAYER_CHARS, PDF_SCALE

_lock = threading.Lock()


class BadFile(ValueError):
    pass


class TooManyPages(ValueError):
    pass


class BadPages(ValueError):
    pass


def load():
    from rapidocr import RapidOCR

    return RapidOCR(params={"Global.log_level": "warning"})


def _bgr(image: Image.Image) -> np.ndarray:
    return np.ascontiguousarray(np.asarray(image.convert("RGB"))[:, :, ::-1])


def is_pdf(data: bytes) -> bool:
    return data.startswith(b"%PDF-")


def to_pages(
    data: bytes, picked: list[int] | None = None, images: bool = False, max_pages: int = MAX_PAGES
) -> list[str | np.ndarray]:
    if is_pdf(data):
        try:
            pdf = pdfium.PdfDocument(data)
        except pdfium.PdfiumError as error:
            raise BadFile from error
        numbers = sorted(set(picked)) if picked else range(1, len(pdf) + 1)
        if any(n < 1 or n > len(pdf) for n in numbers):
            raise BadPages
        if len(numbers) > max_pages:
            raise TooManyPages
        pages = []
        for page in (pdf[n - 1] for n in numbers):
            text = page.get_textpage().get_text_range().replace("\r\n", "\n").replace("￾", "-").strip()
            scan = images or len(text) < MIN_LAYER_CHARS
            pages.append(_bgr(page.render(scale=PDF_SCALE).to_pil()) if scan else text)
        return pages
    try:
        image = Image.open(io.BytesIO(data))
        if image.format not in IMAGE_FORMATS:
            raise BadFile
        return [_bgr(ImageOps.exif_transpose(image))]
    except (OSError, Image.DecompressionBombError):
        return [_text(data)]


def _text(data: bytes) -> str:
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError as error:
        raise BadFile from error
    if any(ord(c) < 32 and c not in "\t\n\r\f" for c in text):
        raise BadFile
    return text.replace("\r\n", "\n").strip()


def to_jpeg_url(image: np.ndarray, max_side: int) -> str:
    picture = Image.fromarray(np.ascontiguousarray(image[:, :, ::-1]))
    picture.thumbnail((max_side, max_side))
    buffer = io.BytesIO()
    picture.save(buffer, "JPEG", quality=85)
    return "data:image/jpeg;base64," + base64.b64encode(buffer.getvalue()).decode()


def read(engine, pages: list[str | np.ndarray]) -> list[str]:
    return [page if isinstance(page, str) else _ocr(engine, page) for page in pages]


def _ocr(engine, image: np.ndarray) -> str:
    with _lock:
        result = engine(image)
    return "\n".join(result.txts or ())
