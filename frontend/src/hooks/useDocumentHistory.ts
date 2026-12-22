import { useCallback, useEffect, useState } from 'react';
import type { AnalyzeResponse, HistoryEntry } from '../types/document';

const STORAGE_KEY = 'clario_recent_documents_v1';
const MAX_HISTORY_ITEMS = 8;

function readStorage(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useDocumentHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => readStorage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore quota errors on very large analyses
    }
  }, [history]);

  const addEntry = useCallback((result: AnalyzeResponse) => {
    const entry: HistoryEntry = {
      document_id: result.document_id,
      title: result.analysis.document_title || result.metadata.filename,
      document_type: result.analysis.document_type || 'Document',
      filename: result.metadata.filename,
      page_count: result.metadata.page_count,
      file_size_bytes: result.metadata.file_size_bytes,
      analyzed_at: result.metadata.analyzed_at,
      data: result,
    };

    setHistory((prev) => {
      const filtered = prev.filter((item) => item.document_id !== entry.document_id);
      return [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
    });
  }, []);

  const removeEntry = useCallback((documentId: string) => {
    setHistory((prev) => prev.filter((item) => item.document_id !== documentId));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return { history, addEntry, removeEntry, clearHistory };
}
