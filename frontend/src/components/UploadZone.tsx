import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';

const MAX_SIZE_MB = 15;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

interface UploadZoneProps {
  isAnalyzing: boolean;
  error: string | null;
  geminiModel?: string;
  onAnalyze: (file: File) => void;
  onClearError: () => void;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadZone({
  isAnalyzing,
  error,
  geminiModel,
  onAnalyze,
  onClearError,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState(0);

  const analysisStages = [
    'Reading PDF text page by page with PyMuPDF',
    `Analyzing clauses, dates & tasks with ${geminiModel || 'Gemini'}`,
    'Validating page citations & building checklist',
  ];

  useEffect(() => {
    if (!isAnalyzing) {
      setStageIndex(0);
      return;
    }
    const timer1 = window.setTimeout(() => setStageIndex(1), 1600);
    const timer2 = window.setTimeout(() => setStageIndex(2), 5000);
    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, [isAnalyzing]);

  const validateAndSetFile = (file: File | undefined) => {
    setLocalError(null);
    onClearError();

    if (!file) return;

    const isPdfName = file.name.toLowerCase().endsWith('.pdf');
    const isPdfMime =
      !file.type || file.type === 'application/pdf' || file.type === 'application/x-pdf';

    if (!isPdfName || !isPdfMime) {
      setSelectedFile(null);
      setLocalError('Please select a valid PDF document (.pdf).');
      return;
    }

    if (file.size === 0) {
      setSelectedFile(null);
      setLocalError('The selected PDF file is empty.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setSelectedFile(null);
      setLocalError(`File exceeds the ${MAX_SIZE_MB} MB limit (${formatFileSize(file.size)}).`);
      return;
    }

    setSelectedFile(file);
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (isAnalyzing) return;
    const file = e.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
    e.target.value = '';
  };

  const handleSubmit = () => {
    if (!selectedFile || isAnalyzing) return;
    onAnalyze(selectedFile);
  };

  const displayError = localError || error;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragActive
            ? 'border-indigo-500 bg-indigo-50/60'
            : 'border-slate-300 bg-slate-50/50 hover:border-indigo-400 hover:bg-slate-50'
        } ${isAnalyzing ? 'pointer-events-none opacity-75' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="hidden"
          disabled={isAnalyzing}
        />

        {isAnalyzing ? (
          <div className="mx-auto flex max-w-md flex-col items-center py-3">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Analyzing your document with CLARIO
            </h3>
            {geminiModel && (
              <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-700">
                <Cpu className="h-3 w-3" />
                {geminiModel}
              </span>
            )}

            <div className="mt-5 w-full space-y-2 text-left">
              {analysisStages.map((stage, idx) => {
                const isDone = idx < stageIndex;
                const isCurrent = idx === stageIndex;
                return (
                  <div
                    key={stage}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition-all ${
                      isCurrent
                        ? 'border-indigo-200 bg-white font-medium text-indigo-900 shadow-sm'
                        : isDone
                          ? 'border-emerald-100 bg-emerald-50/70 text-emerald-800'
                          : 'border-transparent bg-slate-100/60 text-slate-400'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : isCurrent ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
                    ) : (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
                    )}
                    <span>{stage}</span>
                  </div>
                );
              })}
            </div>

            {selectedFile && (
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-slate-200">
                <FileText className="h-3.5 w-3.5 text-indigo-600" />
                {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </span>
            )}
          </div>
        ) : (
          <div className="mx-auto flex max-w-md flex-col items-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <UploadCloud className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Drop your PDF here, or browse files
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Text-based PDFs up to {MAX_SIZE_MB} MB (up to 60 pages). Scanned image-only PDFs are
              not supported in this version.
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700"
            >
              Browse PDF
            </button>
          </div>
        )}
      </div>

      {selectedFile && !isAnalyzing && (
        <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/40 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{selectedFile.name}</p>
              <p className="text-xs text-slate-500">
                PDF Document · {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>

          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                setLocalError(null);
                onClearError();
              }}
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white hover:text-slate-600"
              aria-label="Remove selected file"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 sm:flex-none"
            >
              <Sparkles className="h-4 w-4" />
              Analyze Document
            </button>
          </div>
        </div>
      )}

      {displayError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div className="flex-1">
            <p className="font-medium">Unable to process document</p>
            <p className="mt-0.5 text-rose-700">{displayError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
