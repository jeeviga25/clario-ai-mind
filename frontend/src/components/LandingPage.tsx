import {
  ArrowRight,
  CalendarClock,
  CheckSquare,
  Clock,
  Cpu,
  FileCheck2,
  FileSearch,
  Layers,
  MessageSquareText,
  SearchCheck,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AnalyzeResponse, HistoryEntry } from '../types/document';
import { UploadZone, formatFileSize } from './UploadZone';

interface LandingPageProps {
  isAnalyzing: boolean;
  error: string | null;
  history: HistoryEntry[];
  geminiModel?: string;
  onAnalyze: (file: File) => void;
  onClearError: () => void;
  onSelectHistory: (data: AnalyzeResponse) => void;
  onRemoveHistory: (documentId: string) => void;
  onClearHistory: () => void;
}

const FEATURES = [
  {
    icon: FileSearch,
    title: 'Plain-English Understanding',
    description:
      'Turns dense circulars, contracts, and notices into clear summaries and key obligations.',
  },
  {
    icon: CalendarClock,
    title: 'Deadlines & Eligibility',
    description:
      'Extracts dates, age/income criteria, required documents, and fees with exact page citations.',
  },
  {
    icon: ShieldAlert,
    title: 'Clause & Risk Highlighting',
    description:
      'Flags strict conditions, penalties, termination rules, and ambiguous terms before you sign.',
  },
  {
    icon: MessageSquareText,
    title: 'Grounded Document Q&A',
    description:
      'Ask questions and get source-backed answers pulled strictly from your uploaded PDF.',
  },
  {
    icon: CheckSquare,
    title: 'Interactive Action Checklist',
    description:
      'Converts requirements into a trackable step-by-step checklist saved automatically in your browser.',
  },
  {
    icon: FileCheck2,
    title: 'Verifiable Page References',
    description:
      'Every extracted fact links back to its actual PDF page number and supporting excerpt.',
  },
];

const SAMPLE_CATEGORIES = [
  'Government Notifications',
  'Scholarship Announcements',
  'College Circulars',
  'Employment Offer Letters',
  'Insurance Policies',
  'Contracts & Agreements',
  'Application Guidelines',
];

export function LandingPage({
  isAnalyzing,
  error,
  history,
  geminiModel,
  onAnalyze,
  onClearError,
  onSelectHistory,
  onRemoveHistory,
  onClearHistory,
}: LandingPageProps) {
  const modelLabel = geminiModel || 'Gemini';

  const pipelineSteps = [
    {
      step: '01',
      icon: Layers,
      title: 'Page-Aware Extraction',
      engine: 'PyMuPDF',
      description: 'Reads embedded PDF text page by page while preserving exact page numbers.',
    },
    {
      step: '02',
      icon: Cpu,
      title: 'Structured AI Analysis',
      engine: modelLabel,
      description:
        'Extracts deadlines, eligibility, clauses, and checklist items into validated JSON.',
    },
    {
      step: '03',
      icon: SearchCheck,
      title: 'Grounded Q&A Retrieval',
      engine: 'BM25 + Gemini',
      description:
        'Finds the most relevant excerpts before answering so replies cite real PDF pages.',
    },
  ];

  return (
    <div className="hero-glow">
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <section className="animate-fade-up mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>Document-to-Action Intelligence</span>
            {geminiModel ? (
              <>
                <span className="h-3 w-px bg-indigo-200" />
                <span className="font-mono text-[11px] font-medium text-slate-600">
                  {geminiModel}
                </span>
              </>
            ) : null}
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Understand complex PDFs.
            <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Know exactly what to do next.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Upload any text-based PDF—from scholarship notices to offer letters and contracts.
            CLARIO extracts deadlines, eligibility, financial obligations, critical clauses, and
            generates a source-backed action checklist.
          </p>
        </section>

        {/* Primary Upload Action */}
        <section className="animate-fade-up mx-auto mt-8 max-w-3xl">
          <UploadZone
            isAnalyzing={isAnalyzing}
            error={error}
            geminiModel={geminiModel}
            onAnalyze={onAnalyze}
            onClearError={onClearError}
          />

          {/* Supported document category suggestions */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-medium text-slate-500">Works well with:</span>
            {SAMPLE_CATEGORIES.map((category) => (
              <span
                key={category}
                className="rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-600 shadow-sm"
              >
                {category}
              </span>
            ))}
          </div>
        </section>

        {/* AI Pipeline Strip */}
        <section className="mx-auto mt-12 max-w-4xl">
          <div className="mb-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-600">
              How the AI works
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              Three transparent steps from PDF to action
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {pipelineSteps.map(({ step, icon: Icon, title, engine, description }, idx) => (
              <div
                key={step}
                className="relative flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                    {engine}
                  </span>
                </div>
                <div className="mt-3.5 flex items-baseline gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-500">{step}</span>
                  <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{description}</p>
                {idx < pipelineSteps.length - 1 && (
                  <ArrowRight className="absolute -right-2.5 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-white p-0.5 text-indigo-400 shadow-sm ring-1 ring-slate-200 md:block" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Recent Document History */}
        {history.length > 0 && (
          <section className="mx-auto mt-12 max-w-3xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-500" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
                  Recent Documents
                </h2>
              </div>
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs font-medium text-slate-500 transition-colors hover:text-rose-600"
              >
                Clear history
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {history.map((entry) => (
                <div
                  key={entry.document_id}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-indigo-300 hover:shadow"
                >
                  <button
                    type="button"
                    onClick={() => onSelectHistory(entry.data)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                      {entry.document_type}
                    </span>
                    <p className="mt-1.5 truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                      {entry.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {entry.filename} · {entry.page_count}{' '}
                      {entry.page_count === 1 ? 'page' : 'pages'} ·{' '}
                      {formatFileSize(entry.file_size_bytes)}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveHistory(entry.document_id)}
                    className="rounded-lg p-1.5 text-slate-400 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                    aria-label={`Remove ${entry.title} from history`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              History is stored locally in your browser. Re-upload a PDF if its backend Q&amp;A
              session has expired.
            </p>
          </section>
        )}

        {/* Feature Highlights */}
        <section className="mt-16">
          <div className="mb-6 text-center">
            <h2 className="text-xl font-semibold text-slate-900">
              Built for clarity, transparency, and action
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Not a generic summarizer—every insight is structured, source-cited, and actionable.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all hover:border-indigo-200 hover:shadow"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
