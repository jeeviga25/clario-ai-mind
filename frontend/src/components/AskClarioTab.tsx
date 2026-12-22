import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Bot,
  Cpu,
  Loader2,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import type { ChatMessage } from '../types/document';
import { SourceBadge } from './SourceBadge';

interface AskClarioTabProps {
  messages: ChatMessage[];
  suggestedQuestions: string[];
  isSending: boolean;
  prefilledQuestion: string;
  geminiModel?: string;
  onClearPrefill: () => void;
  onSendQuestion: (question: string) => void;
}

const DEFAULT_SUGGESTIONS = [
  'What is this document about?',
  'What is the last date to apply or submit?',
  'What documents or proofs do I need?',
  'Are there any fees, penalties, or strict conditions?',
];

export function AskClarioTab({
  messages,
  suggestedQuestions,
  isSending,
  prefilledQuestion,
  geminiModel,
  onClearPrefill,
  onSendQuestion,
}: AskClarioTabProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefilledQuestion) {
      setInput(prefilledQuestion);
      onClearPrefill();
    }
  }, [prefilledQuestion, onClearPrefill]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    onSendQuestion(trimmed);
  };

  const suggestions =
    suggestedQuestions.length > 0 ? suggestedQuestions : DEFAULT_SUGGESTIONS;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Chat Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-900">Ask CLARIO</h3>
          {geminiModel && (
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200/80 bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
              <Cpu className="h-3 w-3" />
              {geminiModel}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
          <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
          BM25 retrieval · Cited from uploaded PDF
        </span>
      </div>

      {/* Messages Area */}
      <div className="min-h-[380px] max-h-[540px] flex-1 space-y-4 overflow-y-auto p-5">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-lg flex-col items-center py-8 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Bot className="h-5 w-5" />
            </div>
            <h4 className="mt-3 text-base font-semibold text-slate-900">
              Ask anything about this document
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              CLARIO retrieves the most relevant pages before answering and cites exact page
              numbers. If something isn&apos;t in the PDF, it will tell you directly.
            </p>

            <div className="mt-6 flex w-full flex-wrap justify-center gap-2">
              {suggestions.map((question, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isSending}
                  onClick={() => onSendQuestion(question)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : msg.isError
                      ? 'bg-rose-100 text-rose-600'
                      : 'bg-slate-100 text-indigo-600'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="h-4 w-4" />
                ) : msg.isError ? (
                  <AlertCircle className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : msg.isError
                      ? 'border border-rose-200 bg-rose-50 text-rose-800'
                      : 'border border-slate-200 bg-slate-50/70 text-slate-800'
                }`}
              >
                <p className="whitespace-pre-line">{msg.content}</p>

                {msg.role === 'assistant' && msg.foundInDocument === false && !msg.isError && (
                  <p className="mt-2 inline-block rounded-md bg-amber-100/80 px-2 py-0.5 text-xs font-medium text-amber-800">
                    Not found in uploaded document
                  </p>
                )}

                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-slate-200/80 pt-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Supporting Sources
                    </p>
                    <div className="space-y-1">
                      {msg.citations.map((cite, cIdx) => (
                        <SourceBadge key={cIdx} page={cite.page} excerpt={cite.excerpt} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {isSending && (
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-indigo-600">
              <Bot className="h-4 w-4" />
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              Searching document pages and drafting grounded answer...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick follow-up chips when conversation has started */}
      {messages.length > 0 && (
        <div className="flex gap-2 overflow-x-auto border-t border-slate-100 bg-slate-50/50 px-4 py-2">
          {suggestions.slice(0, 3).map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isSending}
              onClick={() => onSendQuestion(q)}
              className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-700"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Message Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-200 bg-white p-3.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about deadlines, eligibility, fees, or any clause..."
          disabled={isSending}
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        <button
          type="submit"
          disabled={isSending || input.trim().length < 2}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
}
