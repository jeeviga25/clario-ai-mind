"""Page-by-page PDF text extraction using PyMuPDF (fitz) with pypdf fallback."""

from __future__ import annotations

import io
import re
from dataclasses import dataclass
from typing import List


@dataclass
class PageContent:
    page_number: int  # 1-indexed
    text: str
    char_count: int


class PDFExtractionError(Exception):
    """Raised when a PDF cannot be opened, is encrypted, or has no extractable text."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _clean_page_text(raw: str) -> str:
    """Normalize whitespace while preserving paragraph structure."""
    if not raw:
        return ""
    text = raw.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def extract_pdf_pages(file_bytes: bytes, max_pages: int = 60) -> List[PageContent]:
    """Extract text page by page from a text-based PDF.

    Uses PyMuPDF (fitz) as the primary extractor. Falls back to pypdf only if
    PyMuPDF is not installed in the current runtime environment.
    """
    if not file_bytes or len(file_bytes) < 5:
        raise PDFExtractionError("The uploaded file is empty.", status_code=400)

    if not file_bytes[:1024].lstrip().startswith(b"%PDF-"):
        raise PDFExtractionError(
            "Invalid PDF file. Please upload a valid text-based PDF document.",
            status_code=400,
        )

    try:
        import fitz  # PyMuPDF

        return _extract_with_pymupdf(fitz, file_bytes, max_pages)
    except ImportError:
        try:
            from pypdf import PdfReader

            return _extract_with_pypdf(PdfReader, file_bytes, max_pages)
        except ImportError as exc:
            raise PDFExtractionError(
                "PDF extraction library (PyMuPDF) is not installed on the server.",
                status_code=500,
            ) from exc


def _extract_with_pymupdf(fitz_mod, file_bytes: bytes, max_pages: int) -> List[PageContent]:
    try:
        doc = fitz_mod.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        raise PDFExtractionError(
            "Unable to open this PDF. The file may be corrupted or unsupported.",
            status_code=400,
        ) from exc

    try:
        if doc.is_encrypted:
            raise PDFExtractionError(
                "This PDF is password-protected. Please unlock it before uploading.",
                status_code=400,
            )

        page_count = len(doc)
        if page_count == 0:
            raise PDFExtractionError("The uploaded PDF contains no pages.", status_code=400)

        if page_count > max_pages:
            raise PDFExtractionError(
                f"This PDF has {page_count} pages, exceeding the MVP limit of {max_pages} pages.",
                status_code=413,
            )

        pages: List[PageContent] = []
        total_chars = 0
        for idx in range(page_count):
            raw_text = doc[idx].get_text("text") or ""
            cleaned = _clean_page_text(raw_text)
            total_chars += len(cleaned)
            pages.append(PageContent(page_number=idx + 1, text=cleaned, char_count=len(cleaned)))

        if total_chars < 25:
            raise PDFExtractionError(
                "No readable text was found in this PDF. CLARIO currently supports text-based PDFs only (scanned image PDFs without OCR text are not supported in this version).",
                status_code=422,
            )

        return pages
    finally:
        doc.close()


def _extract_with_pypdf(pdf_reader_cls, file_bytes: bytes, max_pages: int) -> List[PageContent]:
    try:
        reader = pdf_reader_cls(io.BytesIO(file_bytes))
    except Exception as exc:
        raise PDFExtractionError(
            "Unable to open this PDF. The file may be corrupted or unsupported.",
            status_code=400,
        ) from exc

    if reader.is_encrypted:
        raise PDFExtractionError(
            "This PDF is password-protected. Please unlock it before uploading.",
            status_code=400,
        )

    page_count = len(reader.pages)
    if page_count == 0:
        raise PDFExtractionError("The uploaded PDF contains no pages.", status_code=400)

    if page_count > max_pages:
        raise PDFExtractionError(
            f"This PDF has {page_count} pages, exceeding the MVP limit of {max_pages} pages.",
            status_code=413,
        )

    pages: List[PageContent] = []
    total_chars = 0
    for idx, page in enumerate(reader.pages):
        raw_text = page.extract_text() or ""
        cleaned = _clean_page_text(raw_text)
        total_chars += len(cleaned)
        pages.append(PageContent(page_number=idx + 1, text=cleaned, char_count=len(cleaned)))

    if total_chars < 25:
        raise PDFExtractionError(
            "No readable text was found in this PDF. CLARIO currently supports text-based PDFs only (scanned image PDFs without OCR text are not supported in this version).",
            status_code=422,
        )

    return pages
