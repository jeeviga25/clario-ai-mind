import { ArrowLeft, BrainCircuit, AlertCircle, Cpu, Upload } from 'lucide-react';
import type { HealthResponse } from '../types/document';

interface HeaderProps {
  hasActiveDocument: boolean;
  health: HealthResponse | null;
  healthError: boolean;
  onGoHome: () => void;
}

export function Header({ hasActiveDocument, health, healthError, onGoHome }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900">CLARIO</span>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-indigo-600">
                AI MIND
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-500 sm:block">
              Understand More. Act Smarter.
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          {healthError ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700"
              title="Backend API is unreachable"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">API Offline</span>
            </span>
          ) : health ? (
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                health.gemini_configured
                  ? 'border-emerald-200/80 bg-emerald-50/80 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
              title={
                health.gemini_configured
                  ? `Active AI model: ${health.gemini_model}`
                  : 'Backend running, but GEMINI_API_KEY is not configured'
              }
            >
              {health.gemini_configured ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  <Cpu className="hidden h-3.5 w-3.5 text-emerald-600 sm:inline" />
                  <span className="font-mono text-[11px] font-semibold tracking-tight sm:inline">
                    {health.gemini_model}
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">API Key Needed</span>
                </>
              )}
            </span>
          ) : null}

          {hasActiveDocument && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 sm:hidden" />
              <Upload className="hidden h-4 w-4 sm:block" />
              <span>New PDF</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
