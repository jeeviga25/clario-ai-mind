# CLARIO — AI MIND
**Understand More. Act Smarter.**

CLARIO — AI MIND is an AI-powered **Document-to-Action Intelligence** platform. Upload any complex, text-based PDF (government notifications, scholarship announcements, college circulars, employment offer letters, insurance policies, or contracts) to get plain-English understanding, structured deadlines and requirements, high-attention clause explanations, grounded Q&A with exact page citations, and an interactive action checklist.

---

## Key Features

- **Smart PDF Upload**: Drag-and-drop or browse text-based PDFs (up to 15 MB / 60 pages) with client + server validation and clear error messages. *(Scanned image-only PDFs without embedded text are explicitly rejected in this MVP.)*
- **AI Document Understanding**: Extracts text page-by-page using **PyMuPDF**, identifies document type/title/purpose, and produces a plain-English overview via **Google Gemini** (`google-genai` SDK) with strict structured JSON validation.
- **Key Information Extraction**: Deadlines & dates, eligibility criteria, required documents, financial details/obligations, and official contacts/procedures—each tagged with its exact PDF page number and supporting excerpt.
- **Important Clauses & Risk Highlighting**: Flags strict conditions, penalties, cancellation/termination clauses, restrictions, and ambiguous terms with plain-English explanations, why they matter, and a one-click **"Ask CLARIO"** bridge. *(Informational only; not legal advice.)*
- **Grounded Document Q&A ("Ask CLARIO")**: Uses page-aware overlapping text chunking and BM25 lexical relevance retrieval (no external vector DB) to answer questions strictly from the uploaded PDF with page citations and explicit "not found" handling.
- **Interactive Action Checklist**: Turns document requirements into a trackable checklist distinguishing `Document Requirement` items from optional `Suggested Task` items, with progress tracking persisted in `localStorage`.
- **Prompt-Injection Defense**: Treats extracted PDF text as untrusted data inside delimited tags so instructions embedded in PDFs cannot override system rules.

---

## Project Structure

```text
clario-ai-mind/
├── backend/
│   ├── app/
│   │   ├── models/schemas.py          # Strict Pydantic v2 schemas
│   │   ├── routes/
│   │   │   ├── documents.py           # POST /api/analyze, POST /api/chat
│   │   │   └── health.py              # GET /api/health
│   │   ├── services/
│   │   │   ├── gemini_service.py      # Official google-genai SDK integration
│   │   │   ├── pdf_extractor.py       # PyMuPDF page-by-page text extractor
│   │   │   ├── retriever.py           # Page-aware chunking & BM25 retrieval
│   │   │   └── session_store.py       # In-memory TTL session store
│   │   ├── config.py
│   │   └── main.py
│   ├── tests/test_backend.py          # Automated backend verification suite
│   ├── render.yaml                    # Render deployment blueprint
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/                # Header, UploadZone, LandingPage, Workspace + 5 tabs
│   │   ├── hooks/                     # localStorage checklist & recent history hooks
│   │   ├── services/api.ts            # Typed FastAPI client
│   │   ├── types/document.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vercel.json
├── sample_docs/
│   ├── generate_sample_pdf.py
│   └── national_merit_scholarship_2026.pdf
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Setup & Running

### 1. Get a Google Gemini API Key
1. Open [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.
2. Copy `.env.example` to `backend/.env`:
   ```bash
   cp .env.example backend/.env
   ```
3. Set your real key in `backend/.env`:
   ```env
   GEMINI_API_KEY=AIza...your_actual_key...
   GEMINI_MODEL=gemini-2.5-flash
   ```
   *(Never place your Gemini API key in the frontend.)*

### 2. Run the Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Verify health at `http://localhost:8000/api/health` (check `"gemini_configured": true`).

### 3. Run the Frontend (React + Vite)
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite automatically proxies `/api/*` requests to `http://localhost:8000`.

### 4. Test with the Included Sample PDF
Upload `sample_docs/national_merit_scholarship_2026.pdf` on the landing page to test end-to-end extraction, dates, eligibility, fees, penalty clauses, Q&A page citations, and the action checklist.

---

## Deployment

### Backend on Render
1. Push this repository to GitHub.
2. Create a new **Web Service** on Render pointing to `backend/` (or import `backend/render.yaml`).
3. Set **Build Command**: `pip install -r requirements.txt`
4. Set **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add Environment Variables:
   - `GEMINI_API_KEY`: your Gemini API key
   - `GEMINI_MODEL`: `gemini-2.5-flash`
   - `ALLOWED_ORIGINS`: your Vercel frontend URL (e.g. `https://clario-ai-mind.vercel.app`)

### Frontend on Vercel
1. Import the repository into Vercel and set **Root Directory** to `frontend`.
2. Add Environment Variable:
   - `VITE_API_BASE_URL`: your Render backend URL (e.g. `https://clario-ai-mind-api.onrender.com`)
3. Deploy.
