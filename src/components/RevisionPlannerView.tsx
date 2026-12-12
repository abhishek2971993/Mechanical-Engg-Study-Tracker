import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, RotateCw } from 'lucide-react';
import { MECHANICAL_SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { MechPrepStore, RevisionItem } from '../types/mechprep';
import { diffDaysISO, formatDisplayDate, getTodayISO } from '../utils/date';
import { getStageLabel } from '../utils/spacedRepetition';

interface RevisionPlannerViewProps {
  store: MechPrepStore;
  onCompleteRevision: (revisionId: string, recallScore: number) => void;
}

const RECALL_DESCRIPTIONS: Record<number, { title: string; effect: string }> = {
  1: { title: '1 · Blank', effect: 'Repeat urgently (1 day)' },
  2: { title: '2 · Hard', effect: 'Repeat sooner (shortened)' },
  3: { title: '3 · Good', effect: 'Normal 1/3/7/14/30 schedule' },
  4: { title: '4 · Easy', effect: 'Extend interval (+40%)' },
  5: { title: '5 · Mastered', effect: 'Extend interval (+75%)' },
};

export const RevisionPlannerView: React.FC<RevisionPlannerViewProps> = ({
  store,
  onCompleteRevision,
}) => {
  const today = getTodayISO();
  const [activeTab, setActiveTab] = useState<'pending' | 'upcoming' | 'completed'>('pending');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [selectedScores, setSelectedScores] = useState<Record<string, number>>({});

  const categorized = useMemo(() => {
    const filterFn = (r: RevisionItem) =>
      subjectFilter === 'all' ? true : r.subjectId === subjectFilter;

    const pending = store.revisions
      .filter((r) => r.status === 'pending' && r.dueDate <= today && filterFn(r))
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.stage - b.stage);

    const upcoming = store.revisions
      .filter((r) => r.status === 'pending' && r.dueDate > today && filterFn(r))
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.stage - b.stage);

    const completed = store.revisions
      .filter((r) => r.status === 'completed' && filterFn(r))
      .sort((a, b) => (b.completedDate || b.dueDate).localeCompare(a.completedDate || a.dueDate));

    return { pending, upcoming, completed };
  }, [store.revisions, today, subjectFilter]);

  const handleScoreSelect = (revisionId: string, score: number) => {
    setSelectedScores((prev) => ({ ...prev, [revisionId]: score }));
  };

  const handleSubmitReview = (revisionId: string) => {
    const score = selectedScores[revisionId] ?? 3;
    onCompleteRevision(revisionId, score);
  };

  const activeList =
    activeTab === 'pending'
      ? categorized.pending
      : activeTab === 'upcoming'
        ? categorized.upcoming
        : categorized.completed;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Spaced Repetition · Intervals: 1d → 3d → 7d → 14d → 30d
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Automatic Revision Planner
          </h1>
        </div>

        <select
          aria-label="Filter revisions by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="all">All 17 Subjects</option>
          {MECHANICAL_SUBJECTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.order}. {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Summary Bar + Segmented Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              activeTab === 'pending'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Pending ({categorized.pending.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              activeTab === 'upcoming'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Upcoming ({categorized.upcoming.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              activeTab === 'completed'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Completed ({categorized.completed.length})
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Recall 1–2 repeats sooner · Recall 3 keeps schedule · Recall 4–5 extends interval
        </p>
      </div>

      {/* Revision Cards */}
      {activeList.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <RotateCw className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {activeTab === 'pending'
              ? 'No pending revisions due right now.'
              : activeTab === 'upcoming'
                ? 'No upcoming revisions scheduled yet.'
                : 'No completed revisions recorded yet.'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Mark any topic as Completed in the Subject Planner to trigger automatic 1, 3, 7, 14, and 30 day revision intervals.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((rev) => {
            const subject = SUBJECT_MAP[rev.subjectId];
            const daysDiff = diffDaysISO(today, rev.dueDate);
            const selectedScore = selectedScores[rev.id] ?? 3;

            return (
              <article
                key={rev.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {subject?.name || rev.subjectId} · {getStageLabel(rev.stage)}
                    </div>
                    <h2 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                      {rev.topic}
                    </h2>
                  </div>

                  <div className="text-xs font-mono tabular-nums shrink-0">
                    {rev.status === 'completed' ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        Done {formatDisplayDate(rev.completedDate || rev.dueDate)}
                      </span>
                    ) : daysDiff < 0 ? (
                      <span className="text-red-600 dark:text-red-400 font-semibold">
                        Overdue by {Math.abs(daysDiff)} day{Math.abs(daysDiff) === 1 ? '' : 's'} ({formatDisplayDate(rev.dueDate)})
                      </span>
                    ) : daysDiff === 0 ? (
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                        Due Today ({formatDisplayDate(rev.dueDate)})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        In {daysDiff} day{daysDiff === 1 ? '' : 's'} ({formatDisplayDate(rev.dueDate)})
                      </span>
                    )}
                  </div>
                </div>

                {rev.adjustmentNote && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {rev.adjustmentNote}
                  </p>
                )}

                {activeTab === 'pending' && (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                        Rate Recall Strength (1–5)
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((score) => {
                          const isSelected = selectedScore === score;
                          return (
                            <button
                              key={score}
                              type="button"
                              onClick={() => handleScoreSelect(rev.id, score)}
                              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-sm font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                                isSelected
                                  ? score <= 2
                                    ? 'bg-red-600 border-red-600 text-white'
                                    : score === 3
                                      ? 'bg-blue-600 border-blue-600 text-white'
                                      : 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              {score}
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {RECALL_DESCRIPTIONS[selectedScore].title} — {RECALL_DESCRIPTIONS[selectedScore].effect}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSubmitReview(rev.id)}
                      className="min-h-[44px] rounded-xl bg-slate-900 dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Complete Revision
                    </button>
                  </div>
                )}

                {activeTab === 'completed' && rev.recallScore !== undefined && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      Recall Score: <strong className="font-mono text-slate-900 dark:text-slate-100">{rev.recallScore} / 5</strong>
                    </span>
                    <span>Scheduled Date: {formatDisplayDate(rev.dueDate)}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
