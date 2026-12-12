import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar as CalendarIcon,
  Edit3,
  ListChecks,
  Plus,
  RotateCw,
  Target,
  X,
} from 'lucide-react';
import { SUBJECT_MAP } from '../data/subjects';
import { AppView, MechPrepStore, StudyTargets } from '../types/mechprep';
import {
  computeOverallSummary,
  computeSubjectStats,
  computeWeeklyReport,
} from '../utils/analytics';
import { formatShortDate, getTodayISO } from '../utils/date';
import { getStageLabel } from '../utils/spacedRepetition';
import { InteractiveBarChart, ProgressRing } from './Charts';

interface DashboardViewProps {
  store: MechPrepStore;
  onUpdateTargets: (targets: StudyTargets) => void;
  onNavigate: (view: AppView) => void;
  onQuickLogMcq: () => void;
  onQuickLogStudy: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  store,
  onUpdateTargets,
  onNavigate,
  onQuickLogMcq,
  onQuickLogStudy,
}) => {
  const today = getTodayISO();
  const summary = computeOverallSummary(store, today);
  const weekly = computeWeeklyReport(store, today);
  const subjectStats = computeSubjectStats(store)
    .filter((s) => s.mcqAttempted > 0 || s.studyEntriesCount > 0)
    .sort((a, b) => b.mcqAttempted - a.mcqAttempted || b.latestPageNo - a.latestPageNo)
    .slice(0, 6);

  const [editingTargets, setEditingTargets] = useState(false);
  const [draftTargets, setDraftTargets] = useState<StudyTargets>(store.targets);
  const [targetError, setTargetError] = useState<string | null>(null);

  const openTargetsModal = () => {
    setDraftTargets({ ...store.targets });
    setTargetError(null);
    setEditingTargets(true);
  };

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      draftTargets.dailyMcqs < 1 ||
      draftTargets.weeklyMcqs < 1 ||
      draftTargets.monthlyMcqs < 1
    ) {
      setTargetError('Enter valid positive numbers for all MCQ targets.');
      return;
    }
    onUpdateTargets({
      dailyMcqs: Math.round(draftTargets.dailyMcqs),
      weeklyMcqs: Math.round(draftTargets.weeklyMcqs),
      monthlyMcqs: Math.round(draftTargets.monthlyMcqs),
    });
    setEditingTargets(false);
  };

  const ratingColor =
    summary.todayRating.tier === 'excellent'
      ? 'text-emerald-600 dark:text-emerald-400'
      : summary.todayRating.tier === 'good'
        ? 'text-blue-600 dark:text-blue-400'
        : summary.todayRating.tier === 'below'
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-slate-500 dark:text-slate-400';

  return (
    <div className="space-y-6">
      {/* Header Row with Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Preparation Overview · {formatShortDate(today)}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            Mechanical Engineering Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onQuickLogStudy}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 min-h-[44px] text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Log Study</span>
          </button>
          <button
            type="button"
            onClick={onQuickLogMcq}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log MCQs</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Today&apos;s MCQs</span>
            <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {summary.todayMcqs}
            </span>
            <span className={`text-xs font-semibold ${ratingColor}`}>
              {summary.todayRating.shortLabel}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            100 Good · 200+ Excellent
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total MCQs</span>
            <ListChecks className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {summary.totalMcqsAttempted.toLocaleString()}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Across {summary.activeDaysCount} active day{summary.activeDaysCount === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Subjects Studied</span>
            <Target className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {summary.subjectsWithProgressCount}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">/ 17</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {store.studyEntries.length} study log{store.studyEntries.length === 1 ? '' : 's'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('revisions')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Pending Revisions</span>
            <RotateCw className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {summary.pendingRevisions.length}
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              due · {summary.upcomingRevisions.length} upcoming
            </span>
          </div>
          <p className="mt-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 inline-flex items-center gap-1">
            <span>
              {summary.overdueRevisions.length > 0
                ? `${summary.overdueRevisions.length} overdue`
                : 'Open revision queue'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </button>
      </div>

      {/* Daily, Weekly, Monthly Targets Section */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
              MCQ Targets
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Daily standard: 100 MCQs Good · 200+ MCQs Excellent
            </p>
          </div>
          <button
            type="button"
            onClick={openTargetsModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Targets</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
          {/* Daily */}
          <div className="flex items-center gap-4">
            <ProgressRing
              value={summary.dailyProgressPct}
              size={60}
              colorClass={
                summary.todayMcqs >= 200
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : summary.todayMcqs >= 100
                    ? 'text-blue-600 dark:text-blue-500'
                    : 'text-amber-600 dark:text-amber-400'
              }
            />
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Target</div>
              <div className="mt-0.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summary.todayMcqs} / {store.targets.dailyMcqs}
              </div>
              <div className={`text-xs font-medium ${ratingColor}`}>
                {summary.todayRating.label}
              </div>
            </div>
          </div>

          {/* Weekly */}
          <div className="flex items-center gap-4">
            <ProgressRing
              value={summary.weeklyProgressPct}
              size={60}
              colorClass={
                summary.weeklyProgressPct >= 100
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-blue-600 dark:text-blue-500'
              }
            />
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Weekly Target</div>
              <div className="mt-0.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summary.weeklyMcqs.toLocaleString()} / {store.targets.weeklyMcqs.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Mon–Sun · {Math.max(0, store.targets.weeklyMcqs - summary.weeklyMcqs)} left
              </div>
            </div>
          </div>

          {/* Monthly */}
          <div className="flex items-center gap-4">
            <ProgressRing
              value={summary.monthlyProgressPct}
              size={60}
              colorClass={
                summary.monthlyProgressPct >= 100
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-blue-600 dark:text-blue-500'
              }
            />
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Monthly Target</div>
              <div className="mt-0.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summary.monthlyMcqs.toLocaleString()} / {store.targets.monthlyMcqs.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {Math.max(0, store.targets.monthlyMcqs - summary.monthlyMcqs).toLocaleString()} remaining
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Analytics + Revisions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Weekly Chart & Subject Progress */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                  This Week&apos;s MCQ Practice
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatShortDate(weekly.start)} – {formatShortDate(weekly.end)} · {weekly.totalMcqs.toLocaleString()} MCQs
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Full Reports
              </button>
            </div>

            <InteractiveBarChart
              data={weekly.days.map((d) => ({
                label: d.shortLabel,
                subLabel: `${d.label} (${formatShortDate(d.date)})`,
                value: d.mcqs,
                tooltipDetail: d.rating.label,
              }))}
              height={185}
            />
          </section>

          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                Subject Progress Summary
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                All 17 Subjects
              </button>
            </div>

            {subjectStats.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No study progress or MCQs logged yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {subjectStats.map((stat) => (
                  <div key={stat.subjectId} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {stat.subjectName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {stat.latestPageNo > 0 ? `Up to Page ${stat.latestPageNo}` : 'No pages logged'}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {stat.mcqAttempted.toLocaleString()} MCQs
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right 5 Cols: Pending & Upcoming Revisions */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Revision Queue
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {summary.pendingRevisions.length} due now · {summary.upcomingRevisions.length} upcoming
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('revisions')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Review All
              </button>
            </div>

            {summary.pendingRevisions.length === 0 && summary.upcomingRevisions.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Mark a study session as completed in the Planner to generate 1 / 3 / 7 / 14 / 30 day revisions.
              </div>
            ) : (
              <div className="space-y-5">
                {summary.pendingRevisions.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2">
                      Pending Revisions ({summary.pendingRevisions.length})
                    </h3>
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {summary.pendingRevisions.slice(0, 4).map((rev) => {
                        const subj = SUBJECT_MAP[rev.subjectId];
                        const isOverdue = rev.dueDate < today;
                        return (
                          <div key={rev.id} className="py-2.5 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {rev.topic}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {subj?.shortName || rev.subjectId} · {getStageLabel(rev.stage)}
                              </div>
                            </div>
                            <span
                              className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
                                isOverdue
                                  ? 'text-red-600 dark:text-red-400 font-semibold'
                                  : 'text-amber-600 dark:text-amber-400 font-medium'
                              }`}
                            >
                              {isOverdue ? `Overdue (${formatShortDate(rev.dueDate)})` : 'Due today'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {summary.upcomingRevisions.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Upcoming Schedule
                    </h3>
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {summary.upcomingRevisions.slice(0, 4).map((rev) => {
                        const subj = SUBJECT_MAP[rev.subjectId];
                        return (
                          <div key={rev.id} className="py-2.5 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                                {rev.topic}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {subj?.shortName || rev.subjectId} · Stage {rev.stage}
                              </div>
                            </div>
                            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                              {formatShortDate(rev.dueDate)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('revisions')}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Open Spaced-Repetition Queue
                </button>
              </div>
            )}
          </section>

          {/* Quick Calendar Link Card */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Monthly Study Calendar
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Check daily MCQ ratings, study logs, and due revisions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-white dark:text-slate-900 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Calendar</span>
            </button>
          </section>
        </div>
      </div>

      {/* Edit Targets Modal */}
      {editingTargets && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Edit MCQ Targets
              </h3>
              <button
                type="button"
                onClick={() => setEditingTargets(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTargets} className="space-y-4">
              <label className="block">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Daily MCQs Target (100 Good · 200+ Excellent)
                </span>
                <input
                  type="number"
                  min={1}
                  max={2000}
                  required
                  value={draftTargets.dailyMcqs}
                  onChange={(e) =>
                    setDraftTargets((prev) => ({ ...prev, dailyMcqs: Number(e.target.value) }))
                  }
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Weekly MCQs Target (Mon–Sun)
                </span>
                <input
                  type="number"
                  min={1}
                  max={20000}
                  required
                  value={draftTargets.weeklyMcqs}
                  onChange={(e) =>
                    setDraftTargets((prev) => ({ ...prev, weeklyMcqs: Number(e.target.value) }))
                  }
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Monthly MCQs Target
                </span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  required
                  value={draftTargets.monthlyMcqs}
                  onChange={(e) =>
                    setDraftTargets((prev) => ({ ...prev, monthlyMcqs: Number(e.target.value) }))
                  }
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              {targetError && (
                <p className="text-xs text-red-600 dark:text-red-400">{targetError}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTargets(false)}
                  className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Save Targets
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
