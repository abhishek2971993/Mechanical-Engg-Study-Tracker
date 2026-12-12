import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  Database,
  LayoutDashboard,
  ListChecks,
  Moon,
  RotateCw,
  Sun,
  WifiOff,
} from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { BackupReminderBanner } from './components/BackupReminderBanner';
import { BackupView } from './components/BackupView';
import { CalendarView } from './components/CalendarView';
import { DashboardView } from './components/DashboardView';
import { MCQTrackerView } from './components/MCQTrackerView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReportsView } from './components/ReportsView';
import { RevisionPlannerView } from './components/RevisionPlannerView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  AppView,
  MCQLog,
  MechPrepStore,
  StudyEntry,
  StudyTargets,
  ThemeMode,
} from './types/mechprep';
import { getTodayISO } from './utils/date';
import {
  applyRecallScoreToRevisions,
  buildInitialRevisionsForEntry,
  formatEntryRevisionLabel,
} from './utils/spacedRepetition';
import {
  createEmptyStore,
  createInitialSeedStore,
  loadStore,
  saveStore,
} from './utils/storage';

export default function App() {
  const [store, setStore] = useState<MechPrepStore>(() => loadStore());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [toast, setToast] = useState<string | null>(null);
  const [studyModalSignal, setStudyModalSignal] = useState(0);
  const [mcqModalSignal, setMcqModalSignal] = useState(0);
  const isOnline = useOnlineStatus();

  // Register PWA service worker for offline caching & updates
  useEffect(() => {
    registerSW({ immediate: true });
  }, []);

  // Persist store automatically on every change
  useEffect(() => {
    saveStore(store);
  }, [store]);

  // Sync Tailwind dark class & browser theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (store.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', store.theme === 'dark' ? '#020617' : '#F8FAFC');
    }
  }, [store.theme]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const today = getTodayISO();
  const pendingRevisionsCount = useMemo(
    () => store.revisions.filter((r) => r.status === 'pending' && r.dueDate <= today).length,
    [store.revisions, today]
  );

  // Study Entry Handlers (automatically schedule 1, 3, 7, 14, 30 day revisions when completed)
  const handleAddStudyEntry = (entry: StudyEntry) => {
    setStore((prev) => {
      const nextRevisions = [...prev.revisions];
      if (entry.status === 'completed') {
        nextRevisions.push(...buildInitialRevisionsForEntry(entry));
      }
      return {
        ...prev,
        studyEntries: [entry, ...prev.studyEntries],
        revisions: nextRevisions,
      };
    });
    showToast(
      entry.status === 'completed'
        ? 'Study completed — 5 spaced-repetition revisions scheduled.'
        : 'Study progress saved.'
    );
  };

  const handleUpdateStudyEntry = (updated: StudyEntry) => {
    const nextLabel = formatEntryRevisionLabel(updated);
    setStore((prev) => {
      const existing = prev.studyEntries.find((e) => e.id === updated.id);
      let nextRevisions = prev.revisions.map((r) =>
        r.studyEntryId === updated.id
          ? { ...r, topic: nextLabel, subjectId: updated.subjectId }
          : r
      );

      if (existing?.status !== 'completed' && updated.status === 'completed') {
        const alreadyHasPending = nextRevisions.some(
          (r) => r.studyEntryId === updated.id && r.status === 'pending'
        );
        if (!alreadyHasPending) {
          nextRevisions = [...nextRevisions, ...buildInitialRevisionsForEntry(updated)];
        }
        showToast('Completed — 1, 3, 7, 14, and 30 day revisions scheduled.');
      } else if (existing?.status === 'completed' && updated.status === 'in_progress') {
        nextRevisions = nextRevisions.filter(
          (r) => !(r.studyEntryId === updated.id && r.status === 'pending')
        );
        showToast('Moved back to In Progress.');
      } else {
        showToast('Study progress updated.');
      }

      return {
        ...prev,
        studyEntries: prev.studyEntries.map((e) => (e.id === updated.id ? updated : e)),
        revisions: nextRevisions,
      };
    });
  };

  const handleDeleteStudyEntry = (entryId: string) => {
    setStore((prev) => ({
      ...prev,
      studyEntries: prev.studyEntries.filter((e) => e.id !== entryId),
      revisions: prev.revisions.filter((r) => r.studyEntryId !== entryId),
    }));
    showToast('Study entry and its pending revisions removed.');
  };

  // Spaced Repetition Handler
  const handleCompleteRevision = (revisionId: string, recallScore: number) => {
    setStore((prev) => ({
      ...prev,
      revisions: applyRecallScoreToRevisions(prev.revisions, revisionId, recallScore, getTodayISO()),
    }));
    const effect =
      recallScore <= 2
        ? 'Next revision moved sooner.'
        : recallScore === 3
          ? 'Standard schedule maintained.'
          : 'Next revision interval extended.';
    showToast(`Revision scored ${recallScore}/5 — ${effect}`);
  };

  // MCQ Handlers
  const handleAddMcqLog = (log: MCQLog) => {
    setStore((prev) => ({
      ...prev,
      mcqLogs: [log, ...prev.mcqLogs],
    }));
    showToast(`Logged ${log.totalAttempted} MCQs.`);
  };

  const handleUpdateMcqLog = (updated: MCQLog) => {
    setStore((prev) => ({
      ...prev,
      mcqLogs: prev.mcqLogs.map((l) => (l.id === updated.id ? updated : l)),
    }));
    showToast('MCQ session updated.');
  };

  const handleDeleteMcqLog = (logId: string) => {
    setStore((prev) => ({
      ...prev,
      mcqLogs: prev.mcqLogs.filter((l) => l.id !== logId),
    }));
    showToast('MCQ session deleted.');
  };

  // Targets & Theme
  const handleUpdateTargets = (targets: StudyTargets) => {
    setStore((prev) => ({ ...prev, targets }));
    showToast('Preparation targets updated.');
  };

  const handleSetTheme = (theme: ThemeMode) => {
    setStore((prev) => ({ ...prev, theme }));
  };

  const toggleTheme = () => {
    handleSetTheme(store.theme === 'dark' ? 'light' : 'dark');
  };

  // Backup Export / Import / Reset
  const handleExportBackup = () => {
    const payload = {
      ...store,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mechprep-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setStore((prev) => ({
      ...prev,
      backupMeta: {
        ...prev.backupMeta,
        lastBackupAt: new Date().toISOString(),
      },
    }));
    showToast('JSON backup downloaded.');
  };

  const handleDismissBackupReminder = () => {
    setStore((prev) => ({
      ...prev,
      backupMeta: {
        ...prev.backupMeta,
        dismissedReminderAt: new Date().toISOString(),
      },
    }));
  };

  const handleImportStore = (restored: MechPrepStore) => {
    setStore(restored);
    showToast('Backup restored successfully.');
  };

  const handleResetEmpty = () => {
    setStore(createEmptyStore(store.theme));
    showToast('Workspace cleared.');
  };

  const handleLoadSampleData = () => {
    const sample = createInitialSeedStore();
    setStore({ ...sample, theme: store.theme });
    showToast('Sample Mechanical Engineering data loaded.');
  };

  const navItems: { id: AppView; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'planner', label: 'Study Planner', icon: BookOpen },
    {
      id: 'revisions',
      label: 'Revisions',
      icon: RotateCw,
      badge: pendingRevisionsCount > 0 ? pendingRevisionsCount : undefined,
    },
    { id: 'mcqs', label: 'MCQ Tracker', icon: ListChecks },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'backup', label: 'Backup & Data', icon: Database },
  ];

  const mobileTabs: { id: AppView; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'planner', label: 'Subjects', icon: BookOpen },
    {
      id: 'revisions',
      label: 'Revise',
      icon: RotateCw,
      badge: pendingRevisionsCount > 0 ? pendingRevisionsCount : undefined,
    },
    { id: 'mcqs', label: 'MCQs', icon: ListChecks },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-5 justify-between">
        <div className="space-y-6">
          <div className="px-2">
            <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
              MechPrep
            </span>
          </div>

          <nav className="space-y-1" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-xs font-mono tabular-nums font-semibold ${
                        isActive ? 'text-blue-100' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <PWAInstallButton />
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              {store.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
              <span>{store.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar (non-sticky so fixed surface stays strictly <= 15% cap) */}
      <header className="lg:hidden flex items-center justify-between gap-4 px-4 h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setActiveView('dashboard')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          MechPrep
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={() => setActiveView('calendar')}
            aria-label="Open Calendar"
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              activeView === 'calendar'
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CalendarIcon className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveView('backup')}
            aria-label="Open Backup and Settings"
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              activeView === 'backup'
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Database className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Light or Dark mode"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {store.theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
          <BackupReminderBanner
            store={store}
            onExportBackup={handleExportBackup}
            onDismiss={handleDismissBackupReminder}
          />

          {activeView === 'dashboard' && (
            <DashboardView
              store={store}
              onUpdateTargets={handleUpdateTargets}
              onNavigate={setActiveView}
              onQuickLogStudy={() => {
                setActiveView('planner');
                setStudyModalSignal((n) => n + 1);
              }}
              onQuickLogMcq={() => {
                setActiveView('mcqs');
                setMcqModalSignal((n) => n + 1);
              }}
            />
          )}

          {activeView === 'planner' && (
            <StudyPlannerView
              store={store}
              onAddEntry={handleAddStudyEntry}
              onUpdateEntry={handleUpdateStudyEntry}
              onDeleteEntry={handleDeleteStudyEntry}
              externalOpenModalSignal={studyModalSignal}
            />
          )}

          {activeView === 'revisions' && (
            <RevisionPlannerView
              store={store}
              onCompleteRevision={handleCompleteRevision}
            />
          )}

          {activeView === 'mcqs' && (
            <MCQTrackerView
              store={store}
              onAddMcqLog={handleAddMcqLog}
              onUpdateMcqLog={handleUpdateMcqLog}
              onDeleteMcqLog={handleDeleteMcqLog}
              externalOpenModalSignal={mcqModalSignal}
            />
          )}

          {activeView === 'reports' && <ReportsView store={store} />}

          {activeView === 'calendar' && (
            <CalendarView store={store} onNavigate={setActiveView} />
          )}

          {activeView === 'backup' && (
            <BackupView
              store={store}
              onExportBackup={handleExportBackup}
              onImportStore={handleImportStore}
              onResetEmpty={handleResetEmpty}
              onLoadSampleData={handleLoadSampleData}
              onSetTheme={handleSetTheme}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px]">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`relative flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 rounded-full bg-amber-500 text-[10px] font-mono font-bold text-white flex items-center justify-center tabular-nums">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className="mt-0.5 tracking-tight whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Offline Mode — Local data active</span>
        </div>
      )}

      {/* Action Feedback Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-5 right-4 z-50 flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2.5 text-xs sm:text-sm font-medium text-white dark:text-slate-900 shadow-lg max-w-[calc(100vw-2rem)]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
