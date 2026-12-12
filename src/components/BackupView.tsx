import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Moon,
  RefreshCw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { MechPrepStore, ThemeMode } from '../types/mechprep';
import { formatDisplayDate } from '../utils/date';
import { validateImportedStore } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface BackupViewProps {
  store: MechPrepStore;
  onExportBackup: () => void;
  onImportStore: (restored: MechPrepStore) => void;
  onResetEmpty: () => void;
  onLoadSampleData: () => void;
  onSetTheme: (theme: ThemeMode) => void;
}

export const BackupView: React.FC<BackupViewProps> = ({
  store,
  onExportBackup,
  onImportStore,
  onResetEmpty,
  onLoadSampleData,
  onSetTheme,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importPreview, setImportPreview] = useState<MechPrepStore | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportPreview(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const result = validateImportedStore(parsed);
        if (!result.valid || !result.store) {
          setImportError(result.error || 'Could not validate backup file.');
          return;
        }
        setImportPreview(result.store);
      } catch {
        setImportError('Selected file is not valid JSON.');
      }
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (!importPreview) return;
    onImportStore(importPreview);
    setImportPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Local Storage, JSON Backup &amp; Preferences
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Data Management &amp; Settings
        </h1>
      </div>

      {/* Storage Overview */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Browser Storage Summary
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                {store.studyEntries.length} study topics · {store.revisions.length} scheduled revisions · {store.mcqLogs.length} MCQ logs
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Last backup:{' '}
                {store.backupMeta.lastBackupAt
                  ? formatDisplayDate(store.backupMeta.lastBackupAt.slice(0, 10))
                  : 'Never exported'}
              </p>
            </div>
          </div>

          <PWAInstallButton />
        </div>
      </section>

      {/* Export & Import Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Export JSON Backup
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Download a portable JSON snapshot containing all 17 subject logs, spaced-repetition schedules, MCQ practice sessions, and custom targets.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.98] transition-all self-start cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON Backup</span>
          </button>
        </section>

        {/* Import */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Restore from JSON Backup
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Select a previously exported MechPrep JSON file to restore your preparation records on this device.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="block w-full text-xs sm:text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:min-h-[40px] file:rounded-xl file:border file:border-slate-200 dark:file:border-slate-700 file:bg-slate-50 dark:file:bg-slate-800 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-slate-700 dark:file:text-slate-200 hover:file:bg-slate-100 dark:hover:file:bg-slate-700 cursor-pointer"
          />

          {importError && (
            <p className="text-xs text-red-600 dark:text-red-400">{importError}</p>
          )}

          {importPreview && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 space-y-3">
              <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 tabular-nums">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <span>
                  Ready to restore: <strong>{importPreview.studyEntries.length}</strong> study entries,{' '}
                  <strong>{importPreview.revisions.length}</strong> revisions,{' '}
                  <strong>{importPreview.mcqLogs.length}</strong> MCQ logs.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={confirmImport}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Confirm Restore</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImportPreview(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Appearance & Reset Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Display Theme
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Switch between high-contrast daylight and low-glare night modes.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => onSetTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                store.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                store.theme === 'dark'
                  ? 'bg-slate-900 text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Reset Workspace
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Clear all records to start a clean exam cycle or load sample Mechanical Engineering data.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onLoadSampleData}
              className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Load Sample Data</span>
            </button>

            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetEmpty();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                >
                  Yes, Clear All Data
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-red-200 dark:border-red-900/60 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All Data</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
