import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  FileText,
  MessageSquareText,
  ShieldAlert,
  Target,
} from 'lucide-react';
import type { DocumentAnalysis, WorkspaceTab } from '../types/document';

interface OverviewTabProps {
  analysis: DocumentAnalysis;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

export function OverviewTab({ analysis, onNavigateTab }: OverviewTabProps) {
  const stats = [
    {
      label: 'Key Dates',
      value: analysis.important_dates.length,
      icon: CalendarClock,
      tab: 'key-info' as WorkspaceTab,
      accent: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Requirements',
      value: analysis.requirements.length,
      icon: FileText,
      tab: 'key-info' as WorkspaceTab,
      accent: 'text-violet-600 bg-violet-50',
    },
    {
      label: 'Key Clauses',
      value: analysis.important_clauses.length,
      icon: ShieldAlert,
      tab: 'clauses' as WorkspaceTab,
      accent: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Action Steps',
      value: analysis.action_items.length,
      icon: CheckSquare,
      tab: 'checklist' as WorkspaceTab,
      accent: 'text-emerald-600 bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Quick Metric Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tab, accent }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigateTab(tab)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:border-indigo-300 hover:shadow"
          >
            <div className="flex items-center justify-between">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent}`}>
                <Icon className="h-4 w-4" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500" />
            </div>
            <div className="mt-3">
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-xs font-medium text-slate-500">{label}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Main Purpose */}
      <section className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-5">
        <div className="flex items-center gap-2 text-indigo-700">
          <Target className="h-4 w-4" />
          <h3 className="text-xs font-semibold uppercase tracking-wider">Main Purpose</h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-800 sm:text-base">
          {analysis.purpose || 'No explicit purpose was stated in the document.'}
        </p>
      </section>

      {/* Plain-English Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900">Plain-English Summary</h3>
        <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {analysis.summary}
        </p>
      </section>

      {/* Key Points */}
      {analysis.key_points.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">Important Takeaways</h3>
          <ul className="mt-3 space-y-2.5">
            {analysis.key_points.map((point, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Missing / Unspecified Information */}
      {analysis.missing_information.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-2 text-slate-700">
            <AlertCircle className="h-4 w-4 text-slate-500" />
            <h3 className="text-sm font-semibold">Not Specified in This Document</h3>
          </div>
          <ul className="mt-2.5 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {analysis.missing_information.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Next Step Shortcuts */}
      <section className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50/80 to-violet-50/60 p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Ready to take action?</h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Ask grounded follow-up questions or work through your step-by-step checklist.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('ask')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            Ask CLARIO
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('checklist')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-indigo-300 hover:text-indigo-700"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            Open Checklist
          </button>
        </div>
      </section>
    </div>
  );
}
