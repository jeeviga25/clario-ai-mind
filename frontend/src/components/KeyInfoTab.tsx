import {
  CalendarClock,
  ClipboardList,
  IndianRupee,
  Info,
  UserCheck,
} from 'lucide-react';
import type { DocumentAnalysis } from '../types/document';
import { SourceBadge } from './SourceBadge';

interface KeyInfoTabProps {
  analysis: DocumentAnalysis;
}

function EmptySection({ message }: { message: string }) {
  return (
    <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
      {message}
    </p>
  );
}

export function KeyInfoTab({ analysis }: KeyInfoTabProps) {
  return (
    <div className="space-y-6">
      {/* Deadlines & Important Dates */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <CalendarClock className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">Deadlines &amp; Important Dates</h3>
            <p className="text-xs text-slate-500">
              Application cutoffs, submission dates, renewals, and key events
            </p>
          </div>
        </div>

        {analysis.important_dates.length === 0 ? (
          <EmptySection message="No specific dates or deadlines were found in this document." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.important_dates.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{item.event}</p>
                </div>
                <p className="mt-1 text-sm font-medium text-indigo-700">{item.date}</p>
                <SourceBadge page={item.page} excerpt={item.source_text} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Eligibility Criteria */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <UserCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">Eligibility Criteria</h3>
            <p className="text-xs text-slate-500">
              Age, academic, income, and qualification conditions
            </p>
          </div>
        </div>

        {analysis.eligibility.length === 0 ? (
          <EmptySection message="No explicit eligibility criteria were found in this document." />
        ) : (
          <div className="space-y-3">
            {analysis.eligibility.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/90 bg-white p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {item.category && (
                    <span className="rounded-md bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">
                      {item.category}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-800">{item.condition}</p>
                <SourceBadge page={item.page} excerpt={item.source_text} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Required Documents & Steps */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <ClipboardList className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Required Documents &amp; Submissions
            </h3>
            <p className="text-xs text-slate-500">
              Certificates, IDs, application forms, and supporting proofs
            </p>
          </div>
        </div>

        {analysis.requirements.length === 0 ? (
          <EmptySection message="No specific document requirements were listed." />
        ) : (
          <div className="space-y-3">
            {analysis.requirements.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/90 bg-white p-4"
              >
                <p className="text-sm font-semibold text-slate-900">{item.requirement}</p>
                {item.description && (
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.description}</p>
                )}
                <SourceBadge page={item.page} excerpt={item.source_text} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Financial Details */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <IndianRupee className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Financial Details &amp; Obligations
            </h3>
            <p className="text-xs text-slate-500">
              Fees, deposits, stipends, payments, and refund terms
            </p>
          </div>
        </div>

        {analysis.financial_details.length === 0 ? (
          <EmptySection message="No fees, payments, or financial obligations were found in this document." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.financial_details.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{item.item}</p>
                  <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                    {item.amount}
                  </span>
                </div>
                {item.details && (
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.details}</p>
                )}
                <SourceBadge page={item.page} excerpt={item.source_text} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Other Information */}
      {analysis.other_information.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Info className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Contacts, Procedures &amp; Restrictions
              </h3>
              <p className="text-xs text-slate-500">
                Submission instructions, official contacts, and key rules
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {analysis.other_information.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200/90 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-800">{item.value}</p>
                <SourceBadge page={item.page} excerpt={item.source_text} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
