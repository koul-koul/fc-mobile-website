import {
  type ChangeEvent,
  type DragEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { PlayerCard } from '../types/player';
import {
  type ImportResult,
  buildSampleCsv,
  buildSampleJson,
  parseImportedCards,
  triggerDownload,
} from '../utils/importExport';
import './DataImportModal.css';

interface DataImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (cards: PlayerCard[], mode: 'merge' | 'replace') => void;
  onResetStarter: () => void;
  currentCardCount: number;
}

type ImportMode = 'merge' | 'replace';
type ImportFormat = 'json' | 'csv';

function detectFormat(fileName: string): ImportFormat | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.csv')) return 'csv';
  return null;
}

export function DataImportModal({
  isOpen,
  onClose,
  onImport,
  onResetStarter,
  currentCardCount,
}: DataImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<ImportMode>('merge');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<ImportFormat | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setIsDragging(false);
      setConfirmingReset(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const processFile = (file: File) => {
    const format = detectFormat(file.name);
    if (!format) {
      setSelectedFileName(file.name);
      setSelectedFormat(null);
      setResult({
        cards: [],
        warnings: [],
        error: 'Unsupported file type. Please upload a .json or .csv file.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseImportedCards(content, format);
      setSelectedFileName(file.name);
      setSelectedFormat(format);
      setResult(parsed);
      setConfirmingReset(false);
    };
    reader.onerror = () => {
      setSelectedFileName(file.name);
      setSelectedFormat(format);
      setResult({
        cards: [],
        warnings: [],
        error: 'Could not read the selected file. Please try again.',
      });
    };
    reader.readAsText(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDownloadJson = () => {
    triggerDownload(
      'fc-mobile-cards-sample.json',
      buildSampleJson(),
      'application/json',
    );
  };

  const handleDownloadCsv = () => {
    triggerDownload(
      'fc-mobile-cards-sample.csv',
      buildSampleCsv(),
      'text/csv;charset=utf-8',
    );
  };

  const handleConfirmImport = () => {
    if (!result || result.error || result.cards.length === 0) return;
    onImport(result.cards, mode);
    setSelectedFileName(null);
    setSelectedFormat(null);
    setResult(null);
    onClose();
  };

  const handleReset = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    onResetStarter();
    setSelectedFileName(null);
    setSelectedFormat(null);
    setResult(null);
    setConfirmingReset(false);
    onClose();
  };

  const canImport = Boolean(result && !result.error && result.cards.length > 0);

  return (
    <div
      className="import-modal__backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="import-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-import-title"
      >
        <header className="import-modal__header">
          <div className="import-modal__title-wrap">
            <span className="import-modal__icon-box" aria-hidden="true">
              <Database size={18} />
            </span>
            <div>
              <h2 id="data-import-title" className="import-modal__title">
                Import &amp; Manage Card Data
              </h2>
              <p className="import-modal__subtitle">
                Currently loaded:{' '}
                <strong>
                  {currentCardCount} {currentCardCount === 1 ? 'card' : 'cards'}
                </strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            className="import-modal__close"
            onClick={onClose}
            aria-label="Close data import modal"
          >
            <X size={19} />
          </button>
        </header>

        <div className="import-modal__body">
          {/* Dropzone */}
          <div
            className={`import-modal__dropzone ${
              isDragging ? 'import-modal__dropzone--dragging' : ''
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              className="import-modal__file-input"
              onChange={handleFileChange}
              aria-label="Choose JSON or CSV card file"
            />
            <span className="import-modal__drop-icon" aria-hidden="true">
              <Upload size={22} />
            </span>
            <p className="import-modal__drop-title">
              Drop a <strong>.json</strong> or <strong>.csv</strong> file here
            </p>
            <p className="import-modal__drop-sub">
              Required fields: name, baseOvr, primaryPosition, event, year
            </p>
            <button
              type="button"
              className="import-modal__browse-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </button>
          </div>

          {/* Sample templates */}
          <div className="import-modal__templates">
            <span className="import-modal__templates-label">
              Need a template?
            </span>
            <div className="import-modal__template-actions">
              <button
                type="button"
                className="import-modal__template-btn"
                onClick={handleDownloadJson}
              >
                <FileJson size={14} aria-hidden="true" />
                JSON Sample
                <Download size={12} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="import-modal__template-btn"
                onClick={handleDownloadCsv}
              >
                <FileSpreadsheet size={14} aria-hidden="true" />
                CSV Sample
                <Download size={12} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Validation feedback */}
          {result && (
            <div className="import-modal__feedback" role="status">
              {selectedFileName && (
                <div className="import-modal__file-meta">
                  <span>
                    File: <strong>{selectedFileName}</strong>
                  </span>
                  {selectedFormat && (
                    <span className="import-modal__format-chip">
                      {selectedFormat.toUpperCase()}
                    </span>
                  )}
                </div>
              )}

              {result.error ? (
                <div className="import-modal__alert import-modal__alert--error">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{result.error}</span>
                </div>
              ) : (
                <div className="import-modal__alert import-modal__alert--success">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>
                    Ready to import{' '}
                    <strong>
                      {result.cards.length}{' '}
                      {result.cards.length === 1 ? 'card' : 'cards'}
                    </strong>
                    {result.warnings.length > 0
                      ? ` (${result.warnings.length} ${
                          result.warnings.length === 1 ? 'warning' : 'warnings'
                        })`
                      : ' with no warnings.'}
                  </span>
                </div>
              )}

              {result.warnings.length > 0 && (
                <div className="import-modal__warnings">
                  <div className="import-modal__warnings-head">
                    <AlertTriangle size={14} aria-hidden="true" />
                    <span>Validation warnings ({result.warnings.length})</span>
                  </div>
                  <ul className="import-modal__warnings-list">
                    {result.warnings.map((warning, idx) => (
                      <li key={`${idx}-${warning.slice(0, 16)}`}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Import mode radio */}
          <fieldset className="import-modal__mode-group">
            <legend className="import-modal__mode-legend">Import Mode</legend>
            <label
              className={`import-modal__mode-card ${
                mode === 'merge' ? 'import-modal__mode-card--active' : ''
              }`}
            >
              <input
                type="radio"
                name="import-mode"
                value="merge"
                checked={mode === 'merge'}
                onChange={() => setMode('merge')}
              />
              <div>
                <span className="import-modal__mode-title">
                  Merge with existing
                </span>
                <span className="import-modal__mode-desc">
                  Add new cards and update matching IDs while keeping current
                  entries.
                </span>
              </div>
            </label>

            <label
              className={`import-modal__mode-card ${
                mode === 'replace' ? 'import-modal__mode-card--active' : ''
              }`}
            >
              <input
                type="radio"
                name="import-mode"
                value="replace"
                checked={mode === 'replace'}
                onChange={() => setMode('replace')}
              />
              <div>
                <span className="import-modal__mode-title">
                  Replace dataset
                </span>
                <span className="import-modal__mode-desc">
                  Replace all {currentCardCount} loaded cards with the imported
                  file.
                </span>
              </div>
            </label>
          </fieldset>
        </div>

        <footer className="import-modal__footer">
          <button
            type="button"
            className={`import-modal__reset-btn ${
              confirmingReset ? 'import-modal__reset-btn--confirm' : ''
            }`}
            onClick={handleReset}
          >
            <RotateCcw size={14} aria-hidden="true" />
            {confirmingReset ? 'Click again to confirm reset' : 'Reset to Starter Dataset'}
          </button>

          <div className="import-modal__footer-actions">
            <button
              type="button"
              className="import-modal__cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="import-modal__submit-btn"
              disabled={!canImport}
              onClick={handleConfirmImport}
            >
              {canImport && result
                ? `Import ${result.cards.length} ${
                    result.cards.length === 1 ? 'Card' : 'Cards'
                  }`
                : 'Import Cards'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
