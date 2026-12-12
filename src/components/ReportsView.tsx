import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SUBJECT_MAP } from '../data/subjects';
import { MechPrepStore } from '../types/mechprep';
import {
  computeDailyReport,
  computeMonthlyReport,
  computeWeeklyReport,
  DailyRatingTier,
} from '../utils/analytics';
import {
  addDaysISO,
  formatDisplayDate,
  formatMonthLabel,
  formatShortDate,
  getMonthKey,
  getTodayISO,
  shiftMonthKey,
} from '../utils/date';
import { InteractiveBarChart } from './Charts';

interface ReportsViewProps {
  store: MechPrepStore;
}

function getRatingClass(tier: DailyRatingTier): string {
  if (tier === 'excellent') return 'text-emerald-600 dark:text-emerald-400 font-semibold';
  if (tier === 'good') return 'text-blue-600 dark:text-blue-400 font-semibold';
  if (tier === 'below') return 'text-amber-600 dark:text-amber-400';
  return 'text-slate-400';
}

export const ReportsView: React.FC<ReportsViewProps> = ({ store }) => {
  const today = getTodayISO();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [selectedDay, setSelectedDay] = useState<string>(today);
  const [weeklyAnchor, setWeeklyAnchor] = useState<string>(today);
  const [selectedMonth, setSelectedMonth] = useState<string>(getMonthKey(today));

  const daily = computeDailyReport(store, selectedDay);
  const weekly = computeWeeklyReport(store, weeklyAnchor);
  const monthly = computeMonthlyReport(store, selectedMonth);

  return (
    <div className="space-y-6">
      {/* Header & Period Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            100 MCQs Good · 200+ MCQs Excellent
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Reports &amp; Statistics
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 self-start">
          {(['daily', 'weekly', 'monthly'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPeriod(tab)}
              className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                period === tab
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* DAILY REPORT */}
      {period === 'daily' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDay((d) => addDaysISO(d, -1))}
                aria-label="Previous day"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="date"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value || today)}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setSelectedDay((d) => addDaysISO(d, 1))}
                aria-label="Next day"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDay(today)}
              className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Today
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Total MCQs</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {daily.totalMcqs}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Target: {store.targets.dailyMcqs}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Daily Rating</div>
              <div className={`mt-2 text-2xl font-bold ${getRatingClass(daily.rating.tier)}`}>
                {daily.rating.shortLabel}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {daily.rating.label}
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Study Logs</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {daily.studyEntries.length}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {daily.revisionsCompleted.length} revision{daily.revisionsCompleted.length === 1 ? '' : 's'} completed
              </div>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Activity · {formatDisplayDate(selectedDay)}
            </h2>
            {daily.mcqLogs.length === 0 && daily.studyEntries.length === 0 && daily.revisionsCompleted.length === 0 ? (
              <p className="py-6 text-sm text-slate-500 dark:text-slate-400 text-center">
                No study sessions, MCQs, or revisions recorded on {formatDisplayDate(selectedDay)}.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {daily.studyEntries.map((entry) => (
                  <div key={entry.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400">Study Progress</div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {SUBJECT_MAP[entry.subjectId]?.name}
                      </div>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 shrink-0">
                      Up to Page {entry.pageNo}
                    </div>
                  </div>
                ))}
                {daily.mcqLogs.map((log) => (
                  <div key={log.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400">MCQ Practice</div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {SUBJECT_MAP[log.subjectId]?.name}
                      </div>
                    </div>
                    <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 shrink-0">
                      {log.totalAttempted} MCQs
                    </div>
                  </div>
                ))}
                {daily.revisionsCompleted.map((rev) => (
                  <div key={rev.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs text-emerald-600 dark:text-emerald-400">
                        Revision Completed
                      </div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {rev.topic}
                      </div>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                      Recall {rev.recallScore ?? '-'}/5
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* WEEKLY REPORT (Monday to Sunday) */}
      {period === 'weekly' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWeeklyAnchor((d) => addDaysISO(d, -7))}
                aria-label="Previous week"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="px-2 text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatShortDate(weekly.start)} – {formatShortDate(weekly.end)} (Mon–Sun)
              </div>
              <button
                type="button"
                onClick={() => setWeeklyAnchor((d) => addDaysISO(d, 7))}
                aria-label="Next week"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setWeeklyAnchor(today)}
              className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Current Week
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Monday to Sunday MCQs
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {weekly.totalMcqs.toLocaleString()} / {weekly.targetMcqs.toLocaleString()} MCQs
                </span>
              </div>

              <InteractiveBarChart
                data={weekly.days.map((d) => ({
                  label: d.shortLabel,
                  subLabel: `${d.label} (${formatShortDate(d.date)})`,
                  value: d.mcqs,
                  tooltipDetail: d.rating.label,
                }))}
                height={200}
              />
            </section>

            <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Weekly Target Achievement
                </h2>
                <div className="mt-4 flex items-baseline justify-between">
                  <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {weekly.targetAchievementPct.toFixed(1)}%
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {weekly.totalMcqs.toLocaleString()} / {weekly.targetMcqs.toLocaleString()} MCQs
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      weekly.targetAchievementPct >= 100 ? 'bg-emerald-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${Math.min(100, weekly.targetAchievementPct)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Good Days (100–199)</div>
                  <div className="mt-1 text-xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                    {weekly.goodDaysCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Excellent Days (200+)</div>
                  <div className="mt-1 text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    {weekly.excellentDaysCount}
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Daily Statistics (Mon–Sun)
              </h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2 text-left font-medium">Day</th>
                    <th className="py-2 text-right font-medium">MCQs</th>
                    <th className="py-2 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums text-xs sm:text-sm">
                  {weekly.days.map((d) => (
                    <tr key={d.date}>
                      <td className="py-2.5 font-sans text-slate-900 dark:text-slate-100">
                        {d.shortLabel} <span className="text-slate-400 text-xs">{formatShortDate(d.date)}</span>
                      </td>
                      <td className="py-2.5 text-right text-slate-900 dark:text-slate-100">{d.mcqs}</td>
                      <td className={`py-2.5 text-right font-sans text-xs ${getRatingClass(d.rating.tier)}`}>
                        {d.rating.shortLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Subject Summary
              </h2>
              {weekly.subjectBreakdown.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No subject activity logged during this week.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      <th className="py-2 text-left font-medium">Subject</th>
                      <th className="py-2 text-right font-medium">MCQs</th>
                      <th className="py-2 text-right font-medium">Page Reached</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums text-xs sm:text-sm">
                    {weekly.subjectBreakdown.map((s) => (
                      <tr key={s.subjectId}>
                        <td className="py-2.5 font-sans font-medium text-slate-900 dark:text-slate-100">
                          {s.shortName}
                        </td>
                        <td className="py-2.5 text-right text-slate-900 dark:text-slate-100">{s.mcqAttempted}</td>
                        <td className="py-2.5 text-right text-slate-600 dark:text-slate-300">
                          {s.latestPageNo > 0 ? `p. ${s.latestPageNo}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </div>
      )}

      {/* MONTHLY REPORT */}
      {period === 'monthly' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                aria-label="Previous month"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="px-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatMonthLabel(selectedMonth)}
              </div>
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                aria-label="Next month"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMonth(getMonthKey(today))}
              className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Current Month
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Monthly MCQs</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {monthly.totalMcqs.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Target: {monthly.targetMcqs.toLocaleString()}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Target Achievement</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {monthly.targetAchievementPct.toFixed(1)}%
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {monthly.activeDaysCount} active MCQ days
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Good Days (100–199)</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {monthly.goodDaysCount}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                100+ daily MCQs
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Excellent Days (200+)</div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {monthly.excellentDaysCount}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                200+ daily MCQs
              </div>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Daily MCQ Volume ({formatMonthLabel(selectedMonth)})
            </h2>
            <InteractiveBarChart
              data={monthly.days.map((d) => ({
                label: d.dayNum % 5 === 1 || d.dayNum === monthly.days.length ? String(d.dayNum) : '',
                subLabel: formatDisplayDate(d.date),
                value: d.mcqs,
                tooltipDetail: d.rating.label,
              }))}
              height={200}
            />
          </section>

          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Subject-Wise Monthly Progress
            </h2>
            {monthly.subjectBreakdown.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No study or MCQ activity recorded in {formatMonthLabel(selectedMonth)}.
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2 text-left font-medium">Subject</th>
                    <th className="py-2 text-right font-medium">Page Reached</th>
                    <th className="py-2 text-right font-medium">MCQs Practiced</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums text-xs sm:text-sm">
                  {monthly.subjectBreakdown.map((s) => (
                    <tr key={s.subjectId}>
                      <td className="py-2.5 font-sans font-medium text-slate-900 dark:text-slate-100">
                        {s.subjectName}
                      </td>
                      <td className="py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {s.latestPageNo > 0 ? `Up to Page ${s.latestPageNo}` : '—'}
                      </td>
                      <td className="py-2.5 text-right text-slate-900 dark:text-slate-100">
                        {s.mcqAttempted.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
