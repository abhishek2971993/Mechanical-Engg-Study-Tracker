import React from 'react';
import { Download, ShieldAlert, X } from 'lucide-react';
import { MechPrepStore } from '../types/mechprep';

interface BackupReminderBannerProps {
  store: MechPrepStore;
  onExportBackup: () => void;
  onDismiss: () => void;
}

export const BackupReminderBanner: React.FC<BackupReminderBannerProps> = ({
  store,
  onExportBackup,
  onDismiss,
}) => {
  const totalRecords = store.studyEntries.length + store.mcqLogs.length;
  if (totalRecords === 0) return null;

  const now = Date.now();
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  if (store.backupMeta.dismissedReminderAt) {
    const dismissedAt = new Date(store.backupMeta.dismissedReminderAt).getTime();
    if (!Number.isNaN(dismissedAt) && now - dismissedAt < ONE_DAY_MS) {
      return null;
    }
  }

  const lastBackupMs = store.backupMeta.lastBackupAt
    ? new Date(store.backupMeta.lastBackupAt).getTime()
    : null;
  const needsBackup = lastBackupMs === null || now - lastBackupMs > SEVEN_DAYS_MS;

  if (!needsBackup) return null;

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
        <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
          <span className="font-semibold">Local browser backup reminder:</span>{' '}
          {lastBackupMs === null
            ? 'Your data is stored locally in this browser. Export a JSON backup to prevent accidental loss.'
            : 'It has been over 7 days since your last JSON backup.'}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        <button
          type="button"
          onClick={onExportBackup}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 min-h-[40px] text-xs font-semibold text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Backup</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss backup reminder"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
