"""Page-aware text chunking and relevance-based retrieval without an external vector DB."""

from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass
from typing import List, Set

from app.services.pdf_extractor import PageContent

STOPWORDS: Set[str] = {
    "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for",
    "from", "has", "have", "how", "i", "if", "in", "into", "is", "it", "its",
    "me", "my", "of", "on", "or", "our", "should", "that", "the", "their",
    "them", "there", "these", "they", "this", "to", "us", "was", "we", "what",
    "when", "where", "which", "who", "will", "with", "would", "you", "your",
    "about", "document", "pdf", "page", "please", "explain", "tell",
}

# Lightweight domain synonyms to boost lexical recall on common document Q&A
SYNONYM_GROUPS = [
    {"deadline", "date", "last", "due", "closing", "expire", "expiry", "submit", "submission"},
    {"fee", "cost", "charge", "payment", "amount", "deposit", "price", "rs", "inr", "usd", "stipend", "tuition"},
    {"eligible", "eligibility", "qualify", "criteria", "age", "income", "gpa", "marks", "percentage"},
    {"document", "documents", "certificate", "certificates", "id", "proof", "form", "required", "requirement"},
    {"penalty", "fine", "late", "miss", "cancel", "cancellation", "terminate", "termination", "forfeit", "revoke"},
    {"contact", "email", "phone", "helpline", "address", "office", "portal", "website"},
]

# Keywords indicating high-signal sections when selecting pages for very long PDFs
HIGH_SIGNAL_KEYWORDS = {
    "deadline", "last date", "due date", "eligibility", "criteria", "age", "income",
    "fee", "amount", "payment", "penalty", "termination", "cancellation", "required",
    "documents", "certificate", "apply", "submission", "contact", "terms", "conditions",
    "obligation", "restriction", "refund", "renewal", "schedule", "important",
}


@dataclass
class TextChunk:
    chunk_id: str
    page_number: int
    text: str
    tokens: List[str]


def tokenize(text: str) -> List[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return [w for w in words if len(w) > 1 and w not in STOPWORDS]


def _expand_query_tokens(tokens: List[str]) -> Set[str]:
    expanded = set(tokens)
    for token in tokens:
        for group in SYNONYM_GROUPS:
            if token in group:
                expanded.update(group)
    return expanded


def chunk_pages(
    pages: List[PageContent],
    chunk_size: int = 1100,
    overlap: int = 180,
) -> List[TextChunk]:
    """Split each page into overlapping chunks while preserving exact page numbers."""
    chunks: List[TextChunk] = []
    for page in pages:
        text = page.text.strip()
        if not text:
            continue

        if len(text) <= chunk_size:
            chunks.append(
                TextChunk(
                    chunk_id=f"p{page.page_number}_c0",
                    page_number=page.page_number,
                    text=text,
                    tokens=tokenize(text),
                )
            )
            continue

        start = 0
        chunk_idx = 0
        while start < len(text):
            end = min(start + chunk_size, len(text))
            if end < len(text):
                # Prefer breaking on paragraph or sentence boundary
                newline_pos = text.rfind("\n", start + int(chunk_size * 0.6), end)
                period_pos = text.rfind(". ", start + int(chunk_size * 0.6), end)
                split_pos = max(newline_pos, period_pos + 1 if period_pos != -1 else -1)
                if split_pos > start:
                    end = split_pos

            snippet = text[start:end].strip()
            if snippet:
                chunks.append(
                    TextChunk(
                        chunk_id=f"p{page.page_number}_c{chunk_idx}",
                        page_number=page.page_number,
                        text=snippet,
                        tokens=tokenize(snippet),
                    )
                )
                chunk_idx += 1

            if end >= len(text):
                break
            start = max(end - overlap, start + 1)

    return chunks


def retrieve_relevant_chunks(
    question: str,
    chunks: List[TextChunk],
    top_k: int = 6,
) -> List[TextChunk]:
    """Rank chunks using BM25-style lexical relevance + synonym expansion."""
    if not chunks:
        return []
    if len(chunks) <= top_k:
        return chunks

    q_tokens = tokenize(question)
    if not q_tokens:
        return chunks[:top_k]

    expanded_tokens = _expand_query_tokens(q_tokens)
    q_exact = set(q_tokens)

    # Document frequency across chunks
    num_chunks = len(chunks)
    df: Counter[str] = Counter()
    avg_len = sum(len(c.tokens) for c in chunks) / max(num_chunks, 1)
    for chunk in chunks:
        for term in set(chunk.tokens):
            df[term] += 1

    k1 = 1.5
    b = 0.75
    scored = []
    q_lower = question.lower()

    for idx, chunk in enumerate(chunks):
        tf = Counter(chunk.tokens)
        doc_len = len(chunk.tokens) or 1
        score = 0.0

        for term in expanded_tokens:
            freq = tf.get(term, 0)
            if freq == 0:
                continue
            idf = math.log((num_chunks - df.get(term, 0) + 0.5) / (df.get(term, 0) + 0.5) + 1.0)
            weight = 1.0 if term in q_exact else 0.45
            bm25 = (freq * (k1 + 1)) / (freq + k1 * (1 - b + b * (doc_len / max(avg_len, 1.0))))
            score += weight * idf * bm25

        # Boost exact phrase match
        if len(q_lower) >= 6 and q_lower in chunk.text.lower():
            score += 3.0

        # Slight boost for earlier overview pages when asking general questions
        if any(w in q_lower for w in ("about", "summary", "purpose", "overview")) and chunk.page_number <= 2:
            score += 1.5

        scored.append((score, idx, chunk))

    scored.sort(key=lambda item: (item[0], -item[1]), reverse=True)

    # If no lexical overlap at all, return opening chunks so the AI can confirm absence
    if scored[0][0] <= 0.0:
        return chunks[:top_k]

    selected = [item[2] for item in scored[:top_k]]
    # Preserve reading order by page number
    selected.sort(key=lambda c: (c.page_number, c.chunk_id))
    return selected


def build_analysis_context(pages: List[PageContent], max_chars: int = 45000) -> str:
    """Build page-tagged document context for analysis, filtering out low-signal overflow on huge PDFs."""
    non_empty = [p for p in pages if p.text.strip()]
    if not non_empty:
        return ""

    total_chars = sum(p.char_count for p in non_empty)
    if total_chars <= max_chars:
        return "\n\n".join(f"--- PAGE {p.page_number} ---\n{p.text}" for p in non_empty)

    # For very long documents, always keep first 2 pages and last page, then prioritize high-signal pages
    must_keep = {non_empty[0].page_number}
    if len(non_empty) > 1:
        must_keep.add(non_empty[1].page_number)
    if len(non_empty) > 2:
        must_keep.add(non_empty[-1].page_number)

    scored_pages = []
    for p in non_empty:
        lower = p.text.lower()
        hits = sum(1 for kw in HIGH_SIGNAL_KEYWORDS if kw in lower)
        priority = 1000 if p.page_number in must_keep else hits
        scored_pages.append((priority, p))

    scored_pages.sort(key=lambda item: (item[0], -item[1].page_number), reverse=True)

    chosen: List[PageContent] = []
    used_chars = 0
    for _, page in scored_pages:
        projected = used_chars + len(page.text) + 32
        if projected <= max_chars:
            chosen.append(page)
            used_chars = projected

    chosen.sort(key=lambda p: p.page_number)
    return "\n\n".join(f"--- PAGE {p.page_number} ---\n{p.text}" for p in chosen)
