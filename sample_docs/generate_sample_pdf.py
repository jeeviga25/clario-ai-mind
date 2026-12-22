"""Generate a realistic 3-page text-based scholarship notification PDF for testing and demos."""

from pathlib import Path


def _escape_pdf_text(text: str) -> str:
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def build_simple_multipage_pdf(pages_lines: list[list[str]]) -> bytes:
    """Create a valid, dependency-free multi-page text PDF (PDF 1.4)."""
    objects: list[bytes] = []

    def add_obj(content: bytes) -> int:
        objects.append(content)
        return len(objects)

    # 1: Catalog (placeholder, filled after pages)
    catalog_id = add_obj(b"")
    # 2: Pages (placeholder)
    pages_id = add_obj(b"")
    # 3: Font Helvetica
    font_regular_id = add_obj(
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
    )
    # 4: Font Helvetica-Bold
    font_bold_id = add_obj(
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"
    )

    page_ids: list[int] = []
    for lines in pages_lines:
        stream_cmds = ["BT", "/F2 14 Tf", "50 750 Td", "18 TL"]
        for idx, line in enumerate(lines):
            escaped = _escape_pdf_text(line)
            if idx == 0:
                stream_cmds.append(f"({escaped}) Tj")
                stream_cmds.append("/F1 11 Tf")
                stream_cmds.append("16 TL")
            else:
                stream_cmds.append(f"T* ({escaped}) Tj")
        stream_cmds.append("ET")
        stream_bytes = "\n".join(stream_cmds).encode("latin-1")

        content_id = add_obj(
            f"<< /Length {len(stream_bytes)} >>\nstream\n".encode("latin-1")
            + stream_bytes
            + b"\nendstream"
        )
        page_id = add_obj(
            f"<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 612 792] "
            f"/Resources << /Font << /F1 {font_regular_id} 0 R /F2 {font_bold_id} 0 R >> >> "
            f"/Contents {content_id} 0 R >>".encode("latin-1")
        )
        page_ids.append(page_id)

    kids = " ".join(f"{pid} 0 R" for pid in page_ids)
    objects[catalog_id - 1] = f"<< /Type /Catalog /Pages {pages_id} 0 R >>".encode("latin-1")
    objects[pages_id - 1] = f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>".encode(
        "latin-1"
    )

    out = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for idx, obj in enumerate(objects, start=1):
        offsets.append(len(out))
        out.extend(f"{idx} 0 obj\n".encode("latin-1"))
        out.extend(obj)
        out.extend(b"\nendobj\n")

    xref_pos = len(out)
    out.extend(f"xref\n0 {len(objects) + 1}\n".encode("latin-1"))
    out.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        out.extend(f"{offset:010d} 00000 n \n".encode("latin-1"))

    out.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root {catalog_id} 0 R >>\n"
        f"startxref\n{xref_pos}\n%%EOF\n".encode("latin-1")
    )
    return bytes(out)


SAMPLE_PAGES = [
    [
        "NATIONAL MERIT & INNOVATION SCHOLARSHIP 2026 - OFFICIAL NOTIFICATION",
        "Issuing Authority: Directorate of Higher Education, Government Scholarship Portal",
        "Notification No: DHE/NMIS/2026-27/041",
        "",
        "1. PURPOSE OF THE SCHEME",
        "This notification invites online applications for the National Merit & Innovation",
        "Scholarship 2026 to support full-time undergraduate engineering, science, and",
        "technology students from low- and middle-income households across India.",
        "",
        "2. IMPORTANT DATES AND DEADLINES",
        "- Online Application Portal Opens: January 15, 2026",
        "- Last Date for Online Submission: March 31, 2026 (11:59 PM IST)",
        "- Institutional Verification Deadline: April 15, 2026",
        "- Merit List Announcement: May 10, 2026",
        "- Annual Renewal Window: August 1, 2026 to August 31, 2026",
        "",
        "3. ELIGIBILITY CRITERIA",
        "- Applicant must be an Indian citizen enrolled in a recognized full-time UG degree.",
        "- Age Limit: Applicant must be between 17 and 24 years of age as of July 1, 2026.",
        "- Academic Requirement: Minimum 80% marks in Class 12 or 8.0 CGPA in prior semester.",
        "- Family Income Limit: Annual gross family income must not exceed INR 6,00,000.",
    ],
    [
        "SECTION 4: REQUIRED DOCUMENTS & FINANCIAL DETAILS",
        "",
        "4. MANDATORY DOCUMENTS FOR UPLOAD (PDF FORMAT)",
        "1. Valid Aadhaar Card or Government-issued Photo Identity Proof.",
        "2. Recent Family Income Certificate issued by a Tahsildar or competent revenue authority.",
        "3. Class 12 Marksheet and latest semester grade card attested by the Head of Institution.",
        "4. Bonafide Student Certificate from the current college or university.",
        "5. Active Aadhaar-seeded Bank Passbook first page (joint accounts are not accepted).",
        "",
        "5. FINANCIAL BENEFITS & APPLICATION FEE",
        "- Application Processing Fee: INR 250 (non-refundable), payable online via UPI or NetBanking.",
        "- Scholarship Stipend: INR 50,000 per academic year for tuition and academic expenses.",
        "- Book & Equipment Allowance: INR 8,000 one-time grant in the first year.",
        "- Disbursement Mode: Direct Benefit Transfer (DBT) directly to the student bank account.",
        "",
        "6. SUBMISSION PROCEDURE",
        "Applications must be submitted exclusively at https://scholarships.example.gov.in.",
        "Offline or postal applications will be summarily rejected without correspondence.",
    ],
    [
        "SECTION 7: STRICT CONDITIONS, PENALTIES & CONTACT INFORMATION",
        "",
        "7. IMPORTANT CLAUSES & RESTRICTIONS",
        "- No Dual Scholarship Clause: Students receiving any other central or state government",
        "  tuition scholarship exceeding INR 15,000 per year are strictly ineligible.",
        "- Attendance & Performance Mandate: Recipients must maintain at least 75% attendance",
        "  and a minimum 7.5 CGPA each academic year to qualify for renewal.",
        "- Cancellation & Recovery Penalty: Submission of forged income or academic documents",
        "  will result in immediate cancellation, blacklisting for 5 years, and full recovery of",
        "  disbursed scholarship funds with 12% annual interest.",
        "- Late Submission Policy: No grace period or late fee extension will be granted after",
        "  March 31, 2026 under any circumstances.",
        "",
        "8. OFFICIAL CONTACT & HELPDESK",
        "- Email: helpdesk-nmis@example.gov.in",
        "- Toll-Free Helpline: 1800-11-2026 (Monday to Friday, 9:30 AM to 5:30 PM IST)",
    ],
]


def main() -> None:
    out_path = Path(__file__).resolve().parent / "national_merit_scholarship_2026.pdf"
    pdf_bytes = build_simple_multipage_pdf(SAMPLE_PAGES)
    out_path.write_bytes(pdf_bytes)
    print(f"Generated {out_path} ({len(pdf_bytes)} bytes, {len(SAMPLE_PAGES)} pages)")


if __name__ == "__main__":
    main()
