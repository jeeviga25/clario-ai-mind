import { useCallback, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Cpu,
  FileText,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
  ShieldAlert,
} from 'lucide-react';
import type { AnalyzeResponse, ChatMessage, WorkspaceTab } from '../types/document';
import { chatWithDocument } from '../services/api';
import { formatFileSize } from './UploadZone';
import { OverviewTab } from './OverviewTab';
import { KeyInfoTab } from './KeyInfoTab';
import { ClausesTab } from './ClausesTab';
import { AskClarioTab } from './AskClarioTab';
import { ChecklistTab } from './ChecklistTab';

interface WorkspaceProps {
  documentData: AnalyzeResponse;
  geminiModel?: string;
}

export function Workspace({ documentData, geminiModel }: WorkspaceProps) {
  const { document_id, metadata, analysis } = documentData;
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [prefilledQuestion, setPrefilledQuestion] = useState('');

  const handleSendQuestion = useCallback(
    async (question: string) => {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: question,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsSending(true);

      try {
        const res = await chatWithDocument(document_id, question);
        const aiMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.answer,
          citations: res.citations,
          foundInDocument: res.found_in_document,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        const errMessage =
          err instanceof Error
            ? err.message
            : 'Unable to reach the backend. Please verify the server is running.';
        const errorMsg: ChatMessage = {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: errMessage,
          timestamp: new Date().toISOString(),
          isError: true,
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsSending(false);
      }
    },
    [document_id],
  );

  const handleAskAboutClause = useCallback((question: string) => {
    setPrefilledQuestion(question);
    setActiveTab('ask');
  }, []);

  const clearPrefill = useCallback(() => {
    setPrefilledQuestion('');
  }, []);

  const tabs: {
    id: WorkspaceTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'key-info',
      label: 'Key Info',
      icon: ListChecks,
      badge:
        analysis.important_dates.length +
        analysis.eligibility.length +
        analysis.requirements.length +
        analysis.financial_details.length,
    },
    {
      id: 'clauses',
      label: 'Clauses',
      icon: ShieldAlert,
      badge: analysis.important_clauses.length,
    },
    {
      id: 'ask',
      label: 'Ask CLARIO',
      icon: MessageSquareText,
      badge: messages.filter((m) => m.role === 'user').length || undefined,
    },
    {
      id: 'checklist',
      label: 'Checklist',
      icon: CheckSquare,
      badge: analysis.action_items.length,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      {/* Document Summary Header */}
      <section className="animate-fade-up rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {analysis.document_type || 'Analyzed Document'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Analysis Ready
              </span>
              {geminiModel && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                  <Cpu className="h-3 w-3 text-indigo-500" />
                  {geminiModel}
                </span>
              )}
            </div>

            <h1 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {analysis.document_title || metadata.filename}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                {metadata.filename}
              </span>
              <span>
                {metadata.page_count} {metadata.page_count === 1 ? 'page' : 'pages'}
              </span>
              <span>{formatFileSize(metadata.file_size_bytes)}</span>
              <span>{metadata.extracted_characters.toLocaleString()} characters extracted</span>
            </div>
          </div>
        </div>

        {/* Workspace Tab Bar */}
        <nav
          aria-label="Document analysis sections"
          className="mt-5 flex gap-1.5 overflow-x-auto rounded-xl bg-slate-100/80 p-1.5"
        >
          {tabs.map(({ id, label, icon: Icon, badge }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all sm:flex-1 sm:justify-center ${
                  isActive
                    ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{label}</span>
                {typeof badge === 'number' && badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                      isActive
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </section>

      {/* Active Tab Content */}
      <section key={activeTab} className="animate-fade-up mt-6">
        {activeTab === 'overview' && (
          <OverviewTab analysis={analysis} onNavigateTab={setActiveTab} />
        )}
        {activeTab === 'key-info' && <KeyInfoTab analysis={analysis} />}
        {activeTab === 'clauses' && (
          <ClausesTab
            clauses={analysis.important_clauses}
            onAskAboutClause={handleAskAboutClause}
          />
        )}
        {activeTab === 'ask' && (
          <AskClarioTab
            messages={messages}
            suggestedQuestions={analysis.suggested_questions}
            isSending={isSending}
            prefilledQuestion={prefilledQuestion}
            geminiModel={geminiModel}
            onClearPrefill={clearPrefill}
            onSendQuestion={handleSendQuestion}
          />
        )}
        {activeTab === 'checklist' && (
          <ChecklistTab documentId={document_id} baseItems={analysis.action_items} />
        )}
      </section>
    </main>
  );
}
