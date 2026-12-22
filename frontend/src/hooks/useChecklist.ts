import { useCallback, useEffect, useState } from 'react';
import type { ActionItem } from '../types/document';

export interface StoredChecklistState {
  completedIds: string[];
  customItems: ActionItem[];
  editedTitles: Record<string, string>;
}

const DEFAULT_STATE: StoredChecklistState = {
  completedIds: [],
  customItems: [],
  editedTitles: {},
};

function getStorageKey(documentId: string): string {
  return `clario_checklist_${documentId}`;
}

function loadState(documentId: string): StoredChecklistState {
  try {
    const raw = localStorage.getItem(getStorageKey(documentId));
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
      editedTitles:
        parsed.editedTitles && typeof parsed.editedTitles === 'object' ? parsed.editedTitles : {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useChecklist(documentId: string, baseItems: ActionItem[]) {
  const [state, setState] = useState<StoredChecklistState>(() => loadState(documentId));

  useEffect(() => {
    setState(loadState(documentId));
  }, [documentId]);

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(documentId), JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [documentId, state]);

  const items: ActionItem[] = [
    ...baseItems.map((item, idx) => {
      const id = item.id || `task-${idx + 1}`;
      return {
        ...item,
        id,
        task: state.editedTitles[id] ?? item.task,
      };
    }),
    ...state.customItems.map((item) => ({
      ...item,
      task: state.editedTitles[item.id] ?? item.task,
    })),
  ];

  const completedSet = new Set(state.completedIds);

  const toggleItem = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.completedIds.includes(id);
      return {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((itemId) => itemId !== id)
          : [...prev.completedIds, id],
      };
    });
  }, []);

  const addCustomItem = useCallback((task: string, description: string) => {
    const trimmed = task.trim();
    if (!trimmed) return;
    const newItem: ActionItem = {
      id: `custom-${Date.now()}`,
      task: trimmed,
      description: description.trim(),
      page: null,
      source_type: 'suggested',
      source_text: '',
    };
    setState((prev) => ({
      ...prev,
      customItems: [...prev.customItems, newItem],
    }));
  }, []);

  const updateTaskTitle = useCallback((id: string, newTitle: string) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      editedTitles: {
        ...prev.editedTitles,
        [id]: trimmed,
      },
    }));
  }, []);

  const removeCustomItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customItems: prev.customItems.filter((item) => item.id !== id),
      completedIds: prev.completedIds.filter((itemId) => itemId !== id),
    }));
  }, []);

  const totalCount = items.length;
  const completedCount = items.filter((item) => completedSet.has(item.id)).length;
  const remainingCount = Math.max(0, totalCount - completedCount);
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return {
    items,
    completedSet,
    totalCount,
    completedCount,
    remainingCount,
    progressPercent,
    toggleItem,
    addCustomItem,
    updateTaskTitle,
    removeCustomItem,
  };
}
