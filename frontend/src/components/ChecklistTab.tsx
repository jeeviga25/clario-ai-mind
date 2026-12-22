import { useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Edit3,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { ActionItem } from '../types/document';
import { useChecklist } from '../hooks/useChecklist';
import { SourceBadge } from './SourceBadge';

interface ChecklistTabProps {
  documentId: string;
  baseItems: ActionItem[];
}

type FilterMode = 'all' | 'document_derived' | 'suggested' | 'pending';

export function ChecklistTab({ documentId, baseItems }: ChecklistTabProps) {
  const {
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
  } = useChecklist(documentId, baseItems);

  const [filter, setFilter] = useState<FilterMode>('all');
  const [newTask, setNewTask] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');

  const filteredItems = items.filter((item) => {
    if (filter === 'document_derived') return item.source_type === 'document_derived';
    if (filter === 'suggested') return item.source_type === 'suggested';
    if (filter === 'pending') return !completedSet.has(item.id);
    return true;
  });

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addCustomItem(newTask, newDesc);
    setNewTask('');
    setNewDesc('');
    setShowAddForm(false);
  };

  const startEditing = (item: ActionItem) => {
    setEditingId(item.id);
    setEditingValue(item.task);
  };

  const saveEdit = (id: string) => {
    if (editingValue.trim()) {
      updateTaskTitle(id, editingValue);
    }
    setEditingId(null);
    setEditingValue('');
  };

  return (
    <div className="space-y-5">
      {/* Progress Summary Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Action Checklist Progress</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Progress is saved automatically in your browser for this document.
            </p>
          </div>
          <span className="text-2xl font-bold text-indigo-600">{progressPercent}%</span>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center sm:text-left">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Tasks</p>
            <p className="text-lg font-bold text-slate-900">{totalCount}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Completed</p>
            <p className="text-lg font-bold text-emerald-600">{completedCount}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Remaining</p>
            <p className="text-lg font-bold text-indigo-600">{remainingCount}</p>
          </div>
        </div>
      </section>

      {/* Filter Bar + Add Custom Task */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'All Tasks'],
              ['document_derived', 'Document-Derived'],
              ['suggested', 'Suggested / Personal'],
              ['pending', 'Remaining'],
            ] as [FilterMode, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Personal Task
        </button>
      </div>

      {/* Optional Add Task Form */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Add a Personal Reminder Task
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Task title (e.g., Email admissions office)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              required
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Optional notes or details"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Add Task
            </button>
          </div>
        </form>
      )}

      {/* Checklist Items */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
          <p className="mt-2 text-sm font-medium text-slate-700">No tasks in this view.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const isCompleted = completedSet.has(item.id);
            const isCustom = item.id.startsWith('custom-');
            const isEditable = item.source_type === 'suggested' || isCustom;
            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 transition-colors ${
                  isCompleted
                    ? 'border-emerald-200/80 bg-emerald-50/30'
                    : 'border-slate-200 bg-white shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-label={isCompleted ? `Mark "${item.task}" incomplete` : `Mark "${item.task}" complete`}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      isCompleted
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white hover:border-indigo-500'
                    }`}
                  >
                    {isCompleted && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {isEditing ? (
                        <div className="flex flex-1 items-center gap-2">
                          <input
                            type="text"
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            className="flex-1 rounded-md border border-indigo-300 bg-white px-2.5 py-1 text-sm text-slate-900 focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => saveEdit(item.id)}
                            className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-md p-1 text-slate-400 hover:text-slate-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <p
                          className={`text-sm font-semibold ${
                            isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'
                          }`}
                        >
                          {item.task}
                        </p>
                      )}

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                            item.source_type === 'document_derived'
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.source_type === 'document_derived'
                            ? 'Document Requirement'
                            : 'Suggested Task'}
                        </span>

                        {isEditable && !isEditing && (
                          <button
                            type="button"
                            onClick={() => startEditing(item)}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            title="Edit task title"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => removeCustomItem(item.id)}
                            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete custom task"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {item.description && (
                      <p
                        className={`mt-1 text-sm leading-relaxed ${
                          isCompleted ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        {item.description}
                      </p>
                    )}

                    <SourceBadge page={item.page} excerpt={item.source_text} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
