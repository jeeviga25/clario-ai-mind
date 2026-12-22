"""End-to-end backend verification tests for CLARIO — AI MIND."""

from __future__ import annotations

import sys
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402
from app.models.schemas import (  # noqa: E402
    ActionItem,
    ChatCitation,
    DocumentAnalysis,
    EligibilityItem,
    FinancialDetail,
    ImportantClause,
    ImportantDate,
    OtherInfoItem,
    RequirementItem,
)
from app.services.pdf_extractor import extract_pdf_pages  # noqa: E402
from app.services.retriever import chunk_pages, retrieve_relevant_chunks  # noqa: E402

client = TestClient(app)


def _sample_pdf_bytes() -> bytes:
    pdf_path = PROJECT_ROOT / "sample_docs" / "national_merit_scholarship_2026.pdf"
    assert pdf_path.exists(), f"Missing sample PDF at {pdf_path}"
    return pdf_path.read_bytes()


def test_health_endpoint() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["service"] == "CLARIO — AI MIND API"
    assert "gemini_configured" in body


def test_pdf_extraction_and_retrieval() -> None:
    pages = extract_pdf_pages(_sample_pdf_bytes())
    assert len(pages) == 3
    assert "March 31, 2026" in pages[0].text
    assert "INR 250" in pages[1].text
    assert "12% annual interest" in pages[2].text

    chunks = chunk_pages(pages)
    assert len(chunks) >= 3

    fee_chunks = retrieve_relevant_chunks("What is the application fee?", chunks, top_k=2)
    assert any(c.page_number == 2 for c in fee_chunks), "Expected page 2 for fee question"

    penalty_chunks = retrieve_relevant_chunks("What happens if forged documents are submitted?", chunks, top_k=2)
    assert any(c.page_number == 3 for c in penalty_chunks), "Expected page 3 for penalty question"


def test_invalid_file_and_empty_file_rejected() -> None:
    res = client.post(
        "/api/analyze",
        files={"file": ("notes.txt", b"hello world", "text/plain")},
    )
    assert res.status_code == 400

    res_empty = client.post(
        "/api/analyze",
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )
    assert res_empty.status_code == 400

    res_corrupt = client.post(
        "/api/analyze",
        files={"file": ("bad.pdf", b"not a real pdf header", "application/pdf")},
    )
    assert res_corrupt.status_code == 400


def test_missing_api_key_returns_503() -> None:
    res = client.post(
        "/api/analyze",
        files={"file": ("scholarship.pdf", _sample_pdf_bytes(), "application/pdf")},
    )
    assert res.status_code == 503
    assert "GEMINI_API_KEY" in res.json()["detail"]


def test_end_to_end_analyze_and_chat_with_mocked_gemini() -> None:
    mock_analysis = DocumentAnalysis(
        document_type="Scholarship Notification",
        document_title="National Merit & Innovation Scholarship 2026",
        purpose="Invites online applications from undergraduate STEM students from low- and middle-income households.",
        summary="Offers INR 50,000/year plus an INR 8,000 first-year allowance to eligible Indian UG students.",
        key_points=[
            "Deadline is March 31, 2026 (no late extensions).",
            "Family income must not exceed INR 6,00,000.",
        ],
        important_dates=[
            ImportantDate(
                event="Last Date for Online Submission",
                date="March 31, 2026 (11:59 PM IST)",
                page=1,
                source_text="Last Date for Online Submission: March 31, 2026 (11:59 PM IST)",
            )
        ],
        eligibility=[
            EligibilityItem(
                condition="Annual gross family income must not exceed INR 6,00,000.",
                category="Income",
                page=1,
                source_text="Family Income Limit: Annual gross family income must not exceed INR 6,00,000.",
            )
        ],
        requirements=[
            RequirementItem(
                requirement="Family Income Certificate",
                description="Issued by a Tahsildar or competent revenue authority.",
                page=2,
                source_text="Recent Family Income Certificate issued by a Tahsildar or competent revenue authority.",
            )
        ],
        financial_details=[
            FinancialDetail(
                item="Application Processing Fee",
                amount="INR 250",
                details="Non-refundable, payable online via UPI or NetBanking.",
                page=2,
                source_text="Application Processing Fee: INR 250 (non-refundable)",
            )
        ],
        other_information=[
            OtherInfoItem(
                label="Official Helpdesk",
                value="helpdesk-nmis@example.gov.in | 1800-11-2026",
                page=3,
                source_text="Email: helpdesk-nmis@example.gov.in",
            )
        ],
        important_clauses=[
            ImportantClause(
                title="Cancellation & Recovery Penalty",
                category="Penalty",
                explanation="Submitting fake documents cancels the award, blacklists you for 5 years, and requires repayment with 12% annual interest.",
                importance="Severe financial and academic consequences for inaccurate records.",
                page=3,
                source_text="will result in immediate cancellation, blacklisting for 5 years, and full recovery of disbursed scholarship funds with 12% annual interest.",
                suggested_action="Double-check that your income certificate and marksheets are officially attested before uploading.",
            )
        ],
        action_items=[
            ActionItem(
                id="task-1",
                task="Obtain official Family Income Certificate",
                description="Get a recent certificate from a Tahsildar or competent revenue authority.",
                page=2,
                source_type="document_derived",
                source_text="Recent Family Income Certificate issued by a Tahsildar",
            ),
            ActionItem(
                id="task-2",
                task="Submit online application before March 31, 2026",
                description="Complete submission on the portal and pay the INR 250 fee.",
                page=1,
                source_type="document_derived",
                source_text="Last Date for Online Submission: March 31, 2026",
            ),
        ],
        missing_information=["Hostel fee coverage details are not mentioned."],
        suggested_questions=["What is the last date to apply?", "Is the application fee refundable?"],
    )

    with (
        patch("app.services.gemini_service.GeminiService.analyze_document", return_value=mock_analysis),
        patch(
            "app.services.gemini_service.GeminiService.answer_question",
            return_value=(
                "The application processing fee is INR 250 and it is non-refundable.",
                True,
                [ChatCitation(page=2, excerpt="Application Processing Fee: INR 250 (non-refundable)")],
            ),
        ),
    ):
        analyze_res = client.post(
            "/api/analyze",
            files={"file": ("national_merit_scholarship_2026.pdf", _sample_pdf_bytes(), "application/pdf")},
        )
        assert analyze_res.status_code == 200
        data = analyze_res.json()
        doc_id = data["document_id"]
        assert data["metadata"]["page_count"] == 3
        assert data["analysis"]["important_dates"][0]["page"] == 1
        assert len(data["analysis"]["action_items"]) == 2

        chat_res = client.post(
            "/api/chat",
            json={"document_id": doc_id, "question": "Is there an application fee?"},
        )
        assert chat_res.status_code == 200
        chat_data = chat_res.json()
        assert chat_data["found_in_document"] is True
        assert "INR 250" in chat_data["answer"]
        assert chat_data["citations"][0]["page"] == 2

        missing_session = client.post(
            "/api/chat",
            json={"document_id": "nonexistent-id", "question": "Hello?"},
        )
        assert missing_session.status_code == 404


if __name__ == "__main__":
    test_health_endpoint()
    test_pdf_extraction_and_retrieval()
    test_invalid_file_and_empty_file_rejected()
    test_missing_api_key_returns_503()
    test_end_to_end_analyze_and_chat_with_mocked_gemini()
    print("ALL BACKEND TESTS PASSED!")
