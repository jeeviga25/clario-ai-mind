import { AlertTriangle, HelpCircle, MessageSquarePlus, ShieldAlert } from 'lucide-react';
import type { ImportantClause } from '../types/document';
import { SourceBadge } from './SourceBadge';

interface ClausesTabProps {
  clauses: ImportantClause[];
  onAskAboutClause: (question: string) => void;
}

function getCategoryStyle(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('penalty') || lower.includes('termination') || lower.includes('cancel')) {
    return 'border-rose-200 bg-rose-50 text-rose-700';
  }
  if (lower.includes('financial') || lower.includes('strict') || lower.includes('restriction')) {
    return 'border-amber-200 bg-amber-50 text-amber-800';
  }
  return 'border-indigo-200 bg-indigo-50 text-indigo-700';
}

export function ClausesTab({ clauses, onAskAboutClause }: ClausesTabProps) {
  return (
    <div className="space-y-5">
      {/* Responsible disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200/90 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Informational Highlighting Only:</strong> CLARIO surfaces clauses that merit
          closer attention based on the document text. This is not legal verification or a
          substitute for advice from a qualified legal or financial professional.
        </p>
      </div>

      {clauses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            No high-attention clauses flagged
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            No unusual penalties, termination terms, or strict restrictions were detected in this
            document.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {clauses.map((clause, idx) => (
            <article
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${getCategoryStyle(
                      clause.category,
                    )}`}
                  >
                    {clause.category || 'Important Clause'}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">{clause.title}</h3>
                </div>
                <SourceBadge page={clause.page} compact />
              </div>

              {clause.source_text && (
                <blockquote className="mt-3 rounded-lg border-l-2 border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Original Supporting Text
                  </span>
                  “{clause.source_text}”
                </blockquote>
              )}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    In Simple English
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {clause.explanation}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Why It Matters
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {clause.importance}
                  </p>
                </div>
              </div>

              {clause.suggested_action && (
                <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-lg border border-indigo-100 bg-indigo-50/40 px-4 py-3 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-2 text-sm text-indigo-950">
                    <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>
                      <strong className="font-semibold">Suggested next step:</strong>{' '}
                      {clause.suggested_action}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onAskAboutClause(
                        `Explain the clause "${clause.title}" on page ${clause.page} in simple English and tell me what I should watch out for.`,
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-indigo-200 transition-colors hover:bg-indigo-50"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    Ask CLARIO
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
