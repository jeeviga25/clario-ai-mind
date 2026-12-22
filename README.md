# CLARIO — AI MIND

**Understand More. Act Smarter.**

CLARIO — AI MIND turns complex, text-based PDFs (scholarship notifications, government circulars, offer letters, insurance policies, and contracts) into plain-English summaries, extracted deadlines and requirements, highlighted clauses, grounded Q&A with exact page citations, and an interactive action checklist.

---

## Features

- **Smart PDF Upload**: Drag-and-drop text-based PDFs (up to 15 MB / 60 pages) with validation and clear error messages. *(Scanned image-only PDFs are not supported in this version.)*
- **AI Document Analysis**: Extracts text page-by-page using **PyMuPDF**, structures insights with **Google Gemini** (`gemini-3.5-flash-lite` by default) and strict Pydantic JSON validation, plus automatic retries on transient `503`/`429` spikes.
- **Key Information & Clauses**: Pulls deadlines, eligibility criteria, required documents, financial details, and high-attention clauses (penalties, restrictions, strict conditions) with exact page citations and verbatim excerpts.
- **Ask CLARIO (Grounded Q&A)**: Uses page-aware overlapping chunking and **BM25** lexical retrieval to answer questions strictly from the uploaded PDF with page citations and explicit "not found" handling.
- **Interactive Action Checklist**: Converts requirements into a trackable checklist persisted in `localStorage`.
- **Prompt-Injection Defense**: Treats extracted PDF text strictly as untrusted data inside delimited tags.

---

## Tech Stack

- **Backend**: Python 3.11, FastAPI, PyMuPDF, Pydantic v2, Google GenAI SDK (`google-genai`), BM25 retrieval
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Hosting**: Render (backend) + Vercel (frontend)

---

## Run Locally

### Prerequisites
- **Python 3.11** (recommended for prebuilt wheels like `pydantic-core` and `pymupdf`)
- **Node.js 18+** and npm
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Configure Environment Variables
Copy `.env.example` to `backend/.env` and add your API key:

```bash
cp .env.example backend/.env
```

Edit `backend/.env`:
```env
GEMINI_API_KEY=AIza...your_actual_key...
GEMINI_MODEL=gemini-3.5-flash-lite
MAX_FILE_SIZE_MB=15
MAX_PAGES=60
SESSION_TTL_MINUTES=120
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

> Never put your Gemini API key in the frontend.

### 2. Start the Backend (FastAPI)
```bash
cd backend
python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Verify health at `http://localhost:8000/api/health` — confirm `"gemini_configured": true`.

### 3. Start the Frontend (React + Vite)
In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite automatically proxies `/api/*` requests to `http://localhost:8000`.

### 4. Try the Sample PDF
Upload `sample_docs/national_merit_scholarship_2026.pdf` to test the full pipeline end-to-end.

---

## Run Tests & Build

```bash
# Backend verification suite
cd backend
python tests/test_backend.py

# Frontend typecheck & production build
cd frontend
npm run build
```

---

## Deployment

### Backend on Render
1. Create a new **Web Service** on [Render](https://dashboard.render.com/) connected to this repo (or import `backend/render.yaml`).
2. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/api/health`
3. Environment Variables:
   - `PYTHON_VERSION`: `3.11.9` *(also pinned in `backend/.python-version`)*
   - `GEMINI_API_KEY`: your Gemini API key
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite`
   - `ALLOWED_ORIGINS`: your exact Vercel URL(s), comma-separated, **no trailing slash** (e.g. `https://clario-ai-mind.vercel.app`)

### Frontend on Vercel
1. Import this repo into [Vercel](https://vercel.com/new) with **Root Directory** set to `frontend`.
2. Add Environment Variable (Config):
   - `VITE_API_BASE_URL`: your Render backend URL, **no trailing slash** (e.g. `https://clario-ai-mind-api.onrender.com`)
3. Deploy (or **Redeploy** after updating environment variables so Vite bakes them into the build).

---

## Project Structure

```text
clario-ai-mind/
├── backend/
│   ├── app/
│   │   ├── models/schemas.py          # Pydantic v2 schemas
│   │   ├── routes/
│   │   │   ├── documents.py           # POST /api/analyze, POST /api/chat
│   │   │   └── health.py              # GET /api/health
│   │   ├── services/
│   │   │   ├── gemini_service.py      # Gemini SDK, schema cleaner & retry logic
│   │   │   ├── pdf_extractor.py       # PyMuPDF page-by-page extraction
│   │   │   ├── retriever.py           # Page-aware chunking & BM25 retrieval
│   │   │   └── session_store.py       # In-memory TTL session store
│   │   ├── config.py
│   │   └── main.py
│   ├── tests/test_backend.py
│   ├── .python-version                # Pins Python 3.11.9 for Render
│   ├── render.yaml
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/                # Header, LandingPage, UploadZone, Workspace & 5 tabs
│   │   ├── hooks/                     # localStorage checklist & history hooks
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

## Disclaimer
CLARIO — AI MIND provides informational document analysis only and is not legal, financial, or official advisory. Free-tier Gemini API requests may be reviewed by Google to improve its models — avoid uploading sensitive personal documents on a free key.
