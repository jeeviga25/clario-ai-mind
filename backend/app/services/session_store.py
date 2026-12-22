"""In-memory document session store with automatic TTL expiration."""

from __future__ import annotations

import threading
import time
import uuid
from dataclasses import dataclass, field
from typing import Dict, List, Optional

from app.models.schemas import DocumentAnalysis, DocumentMetadata
from app.services.pdf_extractor import PageContent
from app.services.retriever import TextChunk


@dataclass
class DocumentSession:
    document_id: str
    metadata: DocumentMetadata
    pages: List[PageContent]
    chunks: List[TextChunk]
    analysis: DocumentAnalysis
    created_at_ts: float = field(default_factory=time.time)
    last_accessed_ts: float = field(default_factory=time.time)


class SessionStore:
    """Thread-safe in-memory session storage for the MVP (no external DB required)."""

    def __init__(self, ttl_minutes: int = 120, max_sessions: int = 50):
        self._ttl_seconds = ttl_minutes * 60
        self._max_sessions = max_sessions
        self._sessions: Dict[str, DocumentSession] = {}
        self._lock = threading.Lock()

    def _cleanup_locked(self) -> None:
        now = time.time()
        expired = [
            doc_id
            for doc_id, session in self._sessions.items()
            if (now - session.last_accessed_ts) > self._ttl_seconds
        ]
        for doc_id in expired:
            del self._sessions[doc_id]

        # Evict oldest sessions if over capacity
        if len(self._sessions) > self._max_sessions:
            sorted_ids = sorted(
                self._sessions.keys(),
                key=lambda k: self._sessions[k].last_accessed_ts,
            )
            for doc_id in sorted_ids[: len(self._sessions) - self._max_sessions]:
                del self._sessions[doc_id]

    def create(
        self,
        metadata: DocumentMetadata,
        pages: List[PageContent],
        chunks: List[TextChunk],
        analysis: DocumentAnalysis,
    ) -> DocumentSession:
        with self._lock:
            self._cleanup_locked()
            session = DocumentSession(
                document_id=metadata.document_id,
                metadata=metadata,
                pages=pages,
                chunks=chunks,
                analysis=analysis,
            )
            self._sessions[metadata.document_id] = session
            return session

    def get(self, document_id: str) -> Optional[DocumentSession]:
        with self._lock:
            self._cleanup_locked()
            session = self._sessions.get(document_id)
            if session is not None:
                session.last_accessed_ts = time.time()
            return session

    def count(self) -> int:
        with self._lock:
            self._cleanup_locked()
            return len(self._sessions)

    @staticmethod
    def new_id() -> str:
        return uuid.uuid4().hex[:16]


session_store = SessionStore()
