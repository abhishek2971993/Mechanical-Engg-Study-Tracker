import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  RotateCw,
} from 'lucide-react';
import { SUBJECT_MAP } from '../data/subjects';
import { AppView, MechPrepStore } from '../types/mechprep';
import { computeCalendarMonthMap, computeDailyReport } from '../utils/analytics';
import {
  formatDisplayDate,
  formatMonthLabel,
  getMonthDays,
  getMonthKey,
  getTodayISO,
  parseISODate,
  shiftMonthKey,
} from '../utils/date';
import { getStageLabel } from '../utils/spacedRepetition';

interface CalendarViewProps {
  store: MechPrepStore;
  onNavigate: (view: AppView) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ store, onNavigate }) => {
  const today = getTodayISO();
  const [monthKey, setMonthKey] = useState<string>(getMonthKey(today));
  const [selectedDate, setSelectedDate] = useState<string>(today);

  const monthMap = useMemo(
    () => computeCalendarMonthMap(store, monthKey, today),
    [store, monthKey, today]
  );

  const monthDates = useMemo(() => getMonthDays(monthKey), [monthKey]);
  const firstDayOffset = useMemo(() => {
    const dt = parseISODate(monthDates[0]);
    const jsDay = dt.getDay();
    return jsDay === 0 ? 6 : jsDay - 1;
  }, [monthDates]);

  const selectedDayReport = useMemo(
    () => computeDailyReport(store, selectedDate),
    [store, selectedDate]
  );
  const selectedDayStatus = monthMap[selectedDate];

  const ratingColor =
    selectedDayReport.rating.tier === 'excellent'
      ? 'text-emerald-600 dark:text-emerald-400'
      : selectedDayReport.rating.tier === 'good'
        ? 'text-blue-600 dark:text-blue-400'
        : selectedDayReport.rating.tier === 'below'
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-slate-400';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Activity &amp; Revision Schedule
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Preparation Calendar
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMonthKey((m) => shiftMonthKey(m, -1))}
            aria-label="Previous month"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="min-w-[140px] text-center text-sm font-semibold text-slate-900 dark:text-slate-100">
            {formatMonthLabel(monthKey)}
          </div>
          <button
            type="button"
            onClick={() => setMonthKey((m) => shiftMonthKey(m, 1))}
            aria-label="Next month"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMonthKey(getMonthKey(today));
              setSelectedDate(today);
            }}
            className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Today
          </button>
        </div>
      </div>

      {/* Main Split: Calendar Grid + Day Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`pad-${i}`} className="min-h-[54px] sm:min-h-[68px]" />
            ))}

            {monthDates.map((dateISO) => {
              const dayNum = Number(dateISO.slice(-2));
              const status = monthMap[dateISO];
              const isSelected = selectedDate === dateISO;
              const isToday = today === dateISO;

              return (
                <button
                  key={dateISO}
                  type="button"
                  onClick={() => setSelectedDate(dateISO)}
                  aria-label={`${formatDisplayDate(dateISO)}: ${status.mcqsCount} MCQs, ${status.studyCount} studies`}
                  className={`min-h-[54px] sm:min-h-[68px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 dark:border-blue-500'
                      : isToday
                        ? 'border-slate-400 dark:border-slate-500 bg-slate-50 dark:bg-slate-800/40'
                        : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-mono tabular-nums font-semibold ${
                        isToday
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {dayNum}
                    </span>
                    {status.missedTarget && (
                      <span
                        title={`Missed daily target (< ${store.targets.dailyMcqs} MCQs)`}
                        className="text-[10px] font-mono text-red-600 dark:text-red-400 font-bold"
                      >
                        !
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1 mt-1">
                    {status.hasStudy && (
                      <span
                        title="Study session logged"
                        className="w-2 h-2 rounded-xs bg-blue-600 dark:bg-blue-400"
                      />
                    )}
                    {status.hasMcq && (
                      <span
                        title={`${status.mcqsCount} MCQs practiced (${status.rating.label})`}
                        className={`w-2 h-2 rounded-full ${
                          status.mcqsCount >= 200
                            ? 'bg-emerald-500'
                            : status.mcqsCount >= 100
                              ? 'bg-blue-500'
                              : 'bg-amber-500'
                        }`}
                      />
                    )}
                    {status.hasRevisionDue && (
                      <span
                        title={`${status.revisionsDueCount} revision(s) due`}
                        className="w-2 h-2 rotate-45 bg-amber-500"
                      />
                    )}
                    {status.hasRevisionCompleted && (
                      <span
                        title={`${status.revisionsCompletedCount} revision(s) completed`}
                        className="w-2 h-2 rounded-full ring-2 ring-teal-500 bg-transparent"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 dark:bg-blue-400" />
              Study day
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              MCQs 200+ (Excellent)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              MCQs 100+ (Good)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rotate-45 bg-amber-500" />
              Revision due
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full ring-2 ring-teal-500" />
              Revision done
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="font-mono font-bold text-red-600 dark:text-red-400">!</span>
              Below {store.targets.dailyMcqs} MCQs
            </span>
          </div>
        </section>

        {/* Selected Day Details Panel */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Day Activity Inspector
            </div>
            <h2 className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {formatDisplayDate(selectedDate)}
            </h2>
            {selectedDayStatus?.missedTarget && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  Below daily target ({selectedDayReport.totalMcqs} / {store.targets.dailyMcqs} MCQs)
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-200 dark:border-slate-800 text-center">
            <div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {selectedDayReport.totalMcqs}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">MCQs Practiced</div>
            </div>
            <div>
              <div className={`text-lg font-bold ${ratingColor}`}>
                {selectedDayReport.rating.shortLabel}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Daily Rating
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* Study Entries */}
            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-2">
                <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Study Progress ({selectedDayReport.studyEntries.length})
              </h3>
              {selectedDayReport.studyEntries.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">No study progress logged.</p>
              ) : (
                <div className="space-y-2">
                  {selectedDayReport.studyEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {SUBJECT_MAP[entry.subjectId]?.name}
                      </div>
                      <div className="mt-0.5 text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        Up to Page {entry.pageNo} · {entry.status === 'completed' ? 'Completed' : 'In Progress'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* MCQ Logs */}
            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-2">
                <ListChecks className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                MCQ Practice ({selectedDayReport.mcqLogs.length})
              </h3>
              {selectedDayReport.mcqLogs.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">No MCQs logged.</p>
              ) : (
                <div className="space-y-2">
                  {selectedDayReport.mcqLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs flex items-center justify-between gap-2"
                    >
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {SUBJECT_MAP[log.subjectId]?.name}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                        {log.totalAttempted} MCQs
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Revisions Due */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <RotateCw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Revisions Due ({selectedDayReport.revisionsDue.length})
                </h3>
                {selectedDayReport.revisionsDue.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('revisions')}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Review
                  </button>
                )}
              </div>
              {selectedDayReport.revisionsDue.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">No revisions scheduled for this date.</p>
              ) : (
                <div className="space-y-2">
                  {selectedDayReport.revisionsDue.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {rev.topic}
                      </div>
                      <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                        {getStageLabel(rev.stage)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedDayReport.revisionsCompleted.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  Revisions Completed ({selectedDayReport.revisionsCompleted.length})
                </h3>
                <div className="space-y-2">
                  {selectedDayReport.revisionsCompleted.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {rev.topic}
                      </div>
                      <div className="mt-0.5 text-slate-500 dark:text-slate-400 tabular-nums">
                        Recall Score: {rev.recallScore ?? '-'}/5
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
