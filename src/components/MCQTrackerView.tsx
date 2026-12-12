import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { MECHANICAL_SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { MCQLog, MechPrepStore } from '../types/mechprep';
import { computeSubjectStats, getDailyMcqRating } from '../utils/analytics';
import { formatDisplayDate, getTodayISO } from '../utils/date';
import { generateId } from '../utils/spacedRepetition';

interface MCQTrackerViewProps {
  store: MechPrepStore;
  onAddMcqLog: (log: MCQLog) => void;
  onUpdateMcqLog: (log: MCQLog) => void;
  onDeleteMcqLog: (logId: string) => void;
  externalOpenModalSignal?: number;
}

interface McqFormState {
  id?: string;
  date: string;
  subjectId: string;
  totalAttempted: number;
}

export const MCQTrackerView: React.FC<MCQTrackerViewProps> = ({
  store,
  onAddMcqLog,
  onUpdateMcqLog,
  onDeleteMcqLog,
  externalOpenModalSignal,
}) => {
  const today = getTodayISO();
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState<McqFormState>({
    date: today,
    subjectId: MECHANICAL_SUBJECTS[6].id,
    totalAttempted: 100,
  });

  React.useEffect(() => {
    if (externalOpenModalSignal && externalOpenModalSignal > 0) {
      openAddModal();
    }
  }, [externalOpenModalSignal]);

  const openAddModal = () => {
    setFormError(null);
    setForm({
      date: today,
      subjectId: subjectFilter === 'all' ? MECHANICAL_SUBJECTS[6].id : subjectFilter,
      totalAttempted: 100,
    });
    setModalOpen(true);
  };

  const openEditModal = (log: MCQLog) => {
    setFormError(null);
    setForm({
      id: log.id,
      date: log.date,
      subjectId: log.subjectId,
      totalAttempted: log.totalAttempted,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const count = Math.round(form.totalAttempted);
    if (Number.isNaN(count) || count <= 0) {
      setFormError('Please enter an MCQ count greater than 0.');
      return;
    }

    if (form.id) {
      const existing = store.mcqLogs.find((l) => l.id === form.id);
      if (!existing) return;
      onUpdateMcqLog({
        ...existing,
        date: form.date,
        subjectId: form.subjectId,
        totalAttempted: count,
      });
    } else {
      onAddMcqLog({
        id: generateId('mcq'),
        date: form.date,
        subjectId: form.subjectId,
        totalAttempted: count,
        createdAt: new Date().toISOString(),
      });
    }

    setModalOpen(false);
  };

  const filteredLogs = useMemo(() => {
    return store.mcqLogs
      .filter((l) => (subjectFilter === 'all' ? true : l.subjectId === subjectFilter))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [store.mcqLogs, subjectFilter]);

  const stats = useMemo(() => {
    const totalAttempted = filteredLogs.reduce((s, l) => s + l.totalAttempted, 0);
    const todayMcqs = filteredLogs
      .filter((l) => l.date === today)
      .reduce((s, l) => s + l.totalAttempted, 0);

    const byDay = new Map<string, number>();
    for (const l of filteredLogs) {
      byDay.set(l.date, (byDay.get(l.date) || 0) + l.totalAttempted);
    }
    let goodDays = 0;
    let excellentDays = 0;
    byDay.forEach((count) => {
      if (count >= 200) excellentDays += 1;
      else if (count >= 100) goodDays += 1;
    });

    return {
      totalAttempted,
      todayMcqs,
      todayRating: getDailyMcqRating(todayMcqs),
      goodDays,
      excellentDays,
    };
  }, [filteredLogs, today]);

  const subjectStats = useMemo(() => {
    return computeSubjectStats(store)
      .filter((s) => s.mcqAttempted > 0)
      .sort((a, b) => b.mcqAttempted - a.mcqAttempted);
  }, [store]);

  const maxSubjectMcqs = Math.max(...subjectStats.map((s) => s.mcqAttempted), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Daily Target Standard · 100 MCQs Good · 200+ MCQs Excellent
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            MCQ Practice Tracker
          </h1>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Log MCQs</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Today&apos;s MCQs</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {stats.todayMcqs}
            </span>
            <span
              className={`text-xs font-semibold ${
                stats.todayRating.tier === 'excellent'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : stats.todayRating.tier === 'good'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {stats.todayRating.shortLabel}
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.todayRating.label}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total MCQs</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {stats.totalAttempted.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {filteredLogs.length} practice log{filteredLogs.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Good Days (100–199)</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
            {stats.goodDays}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            100+ daily standard
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Excellent Days (200+)</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {stats.excellentDays}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            200+ daily benchmark
          </div>
        </div>
      </div>

      {/* Main Split: Logs List + Subject Totals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Practice Logs */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              MCQ Logs
            </h2>
            <select
              aria-label="Filter MCQ sessions by subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All Subjects</option>
              {MECHANICAL_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.order}. {s.name}
                </option>
              ))}
            </select>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No MCQ sessions logged yet. Tap &ldquo;Log MCQs&rdquo; to record your daily count.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredLogs.map((log) => {
                const subj = SUBJECT_MAP[log.subjectId];
                return (
                  <div
                    key={log.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {subj?.name || log.subjectId}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {formatDisplayDate(log.date)} ·{' '}
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {log.totalAttempted} MCQs
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(log)}
                        aria-label={`Edit ${subj?.shortName} MCQ log`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {confirmDeleteId === log.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteMcqLog(log.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[40px] px-2.5 rounded-lg bg-red-600 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(log.id)}
                          aria-label={`Delete ${subj?.shortName} MCQ log`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Subject-Wise Volume */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Subject-Wise MCQ Volume
          </h2>

          {subjectStats.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Subject breakdown will appear once you log MCQs.
            </div>
          ) : (
            <div className="space-y-4">
              {subjectStats.map((stat) => {
                const pct = (stat.mcqAttempted / maxSubjectMcqs) * 100;
                return (
                  <div key={stat.subjectId}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {stat.subjectName}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100 shrink-0">
                        {stat.mcqAttempted.toLocaleString()} MCQs
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit MCQ Session Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {form.id ? 'Edit MCQ Log' : 'Log MCQs Practiced'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Subject
                </span>
                <select
                  value={form.subjectId}
                  onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {MECHANICAL_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.order}. {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Practice Date
                </span>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <div>
                <label className="block">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    MCQs Practiced
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    required
                    value={form.totalAttempted}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, totalAttempted: Number(e.target.value) }))
                    }
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[50, 100, 150, 200, 250].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, totalAttempted: preset }))}
                      className={`px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-mono font-medium tabular-nums cursor-pointer ${
                        form.totalAttempted === preset
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-xs text-red-600 dark:text-red-400">{formError}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  {form.id ? 'Update Log' : 'Save MCQs'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
