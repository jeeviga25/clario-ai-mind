"""Pydantic schemas for document analysis, Q&A, and API responses."""

from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator


class ImportantDate(BaseModel):
    event: str = Field(..., description="Name or description of the deadline or date.")
    date: str = Field(..., description="Exact date, deadline, or timeframe from the document.")
    page: int = Field(..., ge=1, description="1-indexed PDF page number where this date appears.")
    source_text: str = Field(default="", description="Short verbatim excerpt supporting this date.")


class EligibilityItem(BaseModel):
    condition: str = Field(..., description="Clear statement of the eligibility criterion.")
    category: str = Field(default="General", description="Category such as Age, Academic, Income, or General.")
    page: int = Field(..., ge=1, description="1-indexed PDF page number.")
    source_text: str = Field(default="", description="Short verbatim excerpt supporting this condition.")


class RequirementItem(BaseModel):
    requirement: str = Field(..., description="Required document, form, certificate, or step.")
    description: str = Field(default="", description="Details or format required.")
    page: int = Field(..., ge=1, description="1-indexed PDF page number.")
    source_text: str = Field(default="", description="Short verbatim excerpt supporting this requirement.")


class FinancialDetail(BaseModel):
    item: str = Field(..., description="Fee, deposit, stipend, penalty, or financial obligation.")
    amount: str = Field(default="Not specified", description="Exact amount or rate from the document.")
    details: str = Field(default="", description="Payment terms, refundability, or conditions.")
    page: int = Field(..., ge=1, description="1-indexed PDF page number.")
    source_text: str = Field(default="", description="Short verbatim excerpt supporting this financial detail.")


class OtherInfoItem(BaseModel):
    label: str = Field(..., description="Topic such as Contact, Submission Procedure, Restriction, or Instruction.")
    value: str = Field(..., description="Extracted detail in clear English.")
    page: int = Field(..., ge=1, description="1-indexed PDF page number.")
    source_text: str = Field(default="", description="Short verbatim excerpt.")


class ImportantClause(BaseModel):
    title: str = Field(..., description="Short descriptive title of the clause.")
    category: str = Field(
        default="Condition",
        description="Category such as Strict Condition, Financial Obligation, Penalty, Cancellation, Termination, Restriction, or Ambiguity.",
    )
    explanation: str = Field(..., description="Plain-English explanation of what this clause means.")
    importance: str = Field(..., description="Why this clause matters to the reader.")
    page: int = Field(..., ge=1, description="1-indexed PDF page number.")
    source_text: str = Field(default="", description="Original supporting text from the document.")
    suggested_action: str = Field(default="", description="Suggested question to ask or action to take.")


class ActionItem(BaseModel):
    id: str = Field(default="", description="Stable client-side identifier for the checklist task.")
    task: str = Field(..., description="Concise actionable task title.")
    description: str = Field(default="", description="Clear next-step instructions.")
    page: Optional[int] = Field(default=None, ge=1, description="1-indexed PDF page number if derived from the document.")
    source_type: Literal["document_derived", "suggested"] = Field(
        default="document_derived",
        description="Distinguishes explicit document requirements from optional suggested tasks.",
    )
    source_text: str = Field(default="", description="Short supporting excerpt when document-derived.")


class DocumentAnalysis(BaseModel):
    document_type: str = Field(..., description="Detected category, e.g., Scholarship Notification, Employment Offer Letter, Insurance Policy.")
    document_title: str = Field(..., description="Document title if available, otherwise a clear inferred title.")
    purpose: str = Field(..., description="Main purpose of the document in 1-2 plain-English sentences.")
    summary: str = Field(..., description="Concise, plain-English overview covering main purpose, key conditions, obligations, and conclusions.")
    key_points: List[str] = Field(default_factory=list, description="Most important takeaways in simple English.")
    important_dates: List[ImportantDate] = Field(default_factory=list)
    eligibility: List[EligibilityItem] = Field(default_factory=list)
    requirements: List[RequirementItem] = Field(default_factory=list)
    financial_details: List[FinancialDetail] = Field(default_factory=list)
    other_information: List[OtherInfoItem] = Field(default_factory=list)
    important_clauses: List[ImportantClause] = Field(default_factory=list)
    action_items: List[ActionItem] = Field(default_factory=list)
    missing_information: List[str] = Field(default_factory=list)
    suggested_questions: List[str] = Field(default_factory=list)


class DocumentMetadata(BaseModel):
    document_id: str
    filename: str
    file_size_bytes: int
    page_count: int
    extracted_characters: int
    analyzed_at: str


class AnalyzeResponse(BaseModel):
    document_id: str
    metadata: DocumentMetadata
    analysis: DocumentAnalysis


class ChatRequest(BaseModel):
    document_id: str = Field(..., min_length=1)
    question: str = Field(..., min_length=2, max_length=1500)

    @field_validator("question")
    @classmethod
    def strip_question(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Question must be at least 2 characters long.")
        return cleaned


class ChatCitation(BaseModel):
    page: int = Field(..., ge=1)
    excerpt: str = Field(default="")


class ChatResponse(BaseModel):
    document_id: str
    answer: str
    found_in_document: bool = True
    citations: List[ChatCitation] = Field(default_factory=list)


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    gemini_configured: bool
    gemini_model: str
    active_sessions: int
