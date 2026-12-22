import { useCallback, useEffect, useState } from 'react';
import type { AnalyzeResponse, HealthResponse } from './types/document';
import { analyzeDocument, checkHealth } from './services/api';
import { useDocumentHistory } from './hooks/useDocumentHistory';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { Workspace } from './components/Workspace';

export default function App() {
  const [activeDoc, setActiveDoc] = useState<AnalyzeResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState(false);

  const { history, addEntry, removeEntry, clearHistory } = useDocumentHistory();

  useEffect(() => {
    let mounted = true;
    checkHealth()
      .then((data) => {
        if (mounted) {
          setHealth(data);
          setHealthError(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setHealthError(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleAnalyze = useCallback(
    async (file: File) => {
      setIsAnalyzing(true);
      setUploadError(null);
      try {
        const result = await analyzeDocument(file);
        setActiveDoc(result);
        addEntry(result);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to analyze this document. Please check that the backend is running.';
        setUploadError(message);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [addEntry],
  );

  const handleClearError = useCallback(() => {
    setUploadError(null);
  }, []);

  const handleGoHome = useCallback(() => {
    setActiveDoc(null);
    setUploadError(null);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        hasActiveDocument={Boolean(activeDoc)}
        health={health}
        healthError={healthError}
        onGoHome={handleGoHome}
      />

      {activeDoc ? (
        <Workspace
          key={activeDoc.document_id}
          documentData={activeDoc}
          geminiModel={health?.gemini_model}
        />
      ) : (
        <LandingPage
          isAnalyzing={isAnalyzing}
          error={uploadError}
          history={history}
          geminiModel={health?.gemini_model}
          onAnalyze={handleAnalyze}
          onClearError={handleClearError}
          onSelectHistory={(data) => setActiveDoc(data)}
          onRemoveHistory={removeEntry}
          onClearHistory={clearHistory}
        />
      )}

      <footer className="mt-16 border-t border-slate-200/80 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            <strong className="font-semibold text-slate-700">CLARIO — AI MIND</strong> · Understand
            More. Act Smarter.
            {health?.gemini_model ? (
              <span className="ml-2 font-mono text-[11px] text-slate-400">
                ({health.gemini_model})
              </span>
            ) : null}
          </p>
          <p>
            Informational document intelligence only — not legal, financial, or official advisory.
          </p>
        </div>
      </footer>
    </div>
  );
}
