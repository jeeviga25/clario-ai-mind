import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

interface SourceBadgeProps {
  page: number | null | undefined;
  excerpt?: string;
  compact?: boolean;
}

export function SourceBadge({ page, excerpt, compact = false }: SourceBadgeProps) {
  const [expanded, setExpanded] = useState(false);

  if (!page) return null;

  const hasExcerpt = Boolean(excerpt && excerpt.trim().length > 0);

  return (
    <div className={compact ? 'inline-flex flex-col items-start' : 'mt-2'}>
      <div className="inline-flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
          <BookOpen className="h-3 w-3" />
          Page {page}
        </span>

        {hasExcerpt && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            {expanded ? 'Hide excerpt' : 'View excerpt'}
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        )}
      </div>

      {hasExcerpt && expanded && (
        <blockquote className="mt-2 rounded-lg border-l-2 border-indigo-400 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
          “{excerpt}”
        </blockquote>
      )}
    </div>
  );
}
