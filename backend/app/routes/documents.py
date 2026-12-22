"""Document analysis and grounded Q&A endpoints."""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.config import get_settings
from app.models.schemas import AnalyzeResponse, ChatRequest, ChatResponse, DocumentMetadata
from app.services.gemini_service import GeminiAPIError, GeminiConfigError, GeminiService
from app.services.pdf_extractor import PDFExtractionError, extract_pdf_pages
from app.services.retriever import chunk_pages, retrieve_relevant_chunks
from app.services.session_store import session_store

router = APIRouter(prefix="/api", tags=["documents"])

ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "application/x-pdf",
    "application/octet-stream",  # Some browsers send generic binary MIME for PDFs
}


def get_gemini_service() -> GeminiService:
    return GeminiService(get_settings())


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_document(file: UploadFile = File(...)) -> AnalyzeResponse:
    settings = get_settings()

    filename = (file.filename or "document.pdf").strip()
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files (.pdf) are supported. Please upload a text-based PDF.",
        )

    if file.content_type and file.content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{file.content_type}'. Please upload a PDF document.",
        )

    file_bytes = await file.read()
    file_size = len(file_bytes)

    if file_size == 0:
        raise HTTPException(status_code=400, detail="The uploaded PDF file is empty.")

    if file_size > settings.max_file_size_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File size exceeds the {settings.max_file_size_mb} MB limit.",
        )

    try:
        pages = extract_pdf_pages(file_bytes, max_pages=settings.max_pages)
    except PDFExtractionError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    chunks = chunk_pages(pages)
    gemini = get_gemini_service()

    try:
        analysis = gemini.analyze_document(pages=pages, filename=filename)
    except GeminiConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except GeminiAPIError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    doc_id = session_store.new_id()
    metadata = DocumentMetadata(
        document_id=doc_id,
        filename=filename,
        file_size_bytes=file_size,
        page_count=len(pages),
        extracted_characters=sum(p.char_count for p in pages),
        analyzed_at=datetime.now(timezone.utc).isoformat(),
    )

    session_store.create(
        metadata=metadata,
        pages=pages,
        chunks=chunks,
        analysis=analysis,
    )

    return AnalyzeResponse(
        document_id=doc_id,
        metadata=metadata,
        analysis=analysis,
    )


@router.post("/chat", response_model=ChatResponse)
async def chat_with_document(payload: ChatRequest) -> ChatResponse:
    session = session_store.get(payload.document_id)
    if session is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "This document session has expired or was not found on the server. "
                "Please re-upload the PDF to ask questions."
            ),
        )

    relevant_chunks = retrieve_relevant_chunks(
        question=payload.question,
        chunks=session.chunks,
        top_k=6,
    )

    gemini = get_gemini_service()
    try:
        answer, found, citations = gemini.answer_question(
            question=payload.question,
            relevant_chunks=relevant_chunks,
            document_title=session.analysis.document_title,
            max_page=session.metadata.page_count,
        )
    except GeminiConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except GeminiAPIError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return ChatResponse(
        document_id=session.document_id,
        answer=answer,
        found_in_document=found,
        citations=citations,
    )
