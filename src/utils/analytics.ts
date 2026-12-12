import { MECHANICAL_SUBJECTS } from '../data/subjects';
import { MCQLog, MechPrepStore, RevisionItem, StudyEntry } from '../types/mechprep';
import {
  getMonthDays,
  getMonthKey,
  getTodayISO,
  getWeekRangeMonToSun,
} from './date';

export type DailyRatingTier = 'excellent' | 'good' | 'below' | 'none';

export interface DailyRatingInfo {
  tier: DailyRatingTier;
  label: string;
  shortLabel: string;
}

/**
 * Daily statistics benchmark:
 * - >= 200 MCQs: Excellent
 * - >= 100 MCQs: Good
 * - 1..99 MCQs: Below 100
 * - 0 MCQs: No MCQs
 */
export function getDailyMcqRating(mcqs: number): DailyRatingInfo {
  if (mcqs >= 200) {
    return { tier: 'excellent', label: 'Excellent (200+)', shortLabel: 'Excellent' };
  }
  if (mcqs >= 100) {
    return { tier: 'good', label: 'Good (100+)', shortLabel: 'Good' };
  }
  if (mcqs > 0) {
    return { tier: 'below', label: 'Below 100', shortLabel: '< 100' };
  }
  return { tier: 'none', label: 'No MCQs', shortLabel: '—' };
}

export interface SubjectStats {
  subjectId: string;
  subjectName: string;
  shortName: string;
  studyEntriesCount: number;
  completedEntriesCount: number;
  latestPageNo: number;
  mcqAttempted: number;
}

export interface DashboardSummary {
  todayDate: string;
  todayMcqs: number;
  todayRating: DailyRatingInfo;
  todayStudyCount: number;
  totalMcqsAttempted: number;
  activeDaysCount: number;
  pendingRevisions: RevisionItem[];
  overdueRevisions: RevisionItem[];
  dueTodayRevisions: RevisionItem[];
  upcomingRevisions: RevisionItem[];
  completedRevisions: RevisionItem[];
  weeklyMcqs: number;
  monthlyMcqs: number;
  dailyProgressPct: number;
  weeklyProgressPct: number;
  monthlyProgressPct: number;
  subjectsWithProgressCount: number;
}

export function computeOverallSummary(store: MechPrepStore, today: string = getTodayISO()): DashboardSummary {
  const weekRange = getWeekRangeMonToSun(today);
  const currentMonth = getMonthKey(today);

  let todayMcqs = 0;
  let totalMcqsAttempted = 0;
  let weeklyMcqs = 0;
  let monthlyMcqs = 0;
  const activeDateSet = new Set<string>();

  for (const log of store.mcqLogs) {
    totalMcqsAttempted += log.totalAttempted;
    activeDateSet.add(log.date);

    if (log.date === today) {
      todayMcqs += log.totalAttempted;
    }
    if (log.date >= weekRange.start && log.date <= weekRange.end) {
      weeklyMcqs += log.totalAttempted;
    }
    if (log.date.startsWith(currentMonth)) {
      monthlyMcqs += log.totalAttempted;
    }
  }

  let todayStudyCount = 0;
  const studiedSubjects = new Set<string>();
  for (const entry of store.studyEntries) {
    activeDateSet.add(entry.studyDate);
    studiedSubjects.add(entry.subjectId);
    if (entry.studyDate === today) {
      todayStudyCount += 1;
    }
  }

  const pendingRevisions = store.revisions
    .filter((r) => r.status === 'pending' && r.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.stage - b.stage);

  const overdueRevisions = pendingRevisions.filter((r) => r.dueDate < today);
  const dueTodayRevisions = pendingRevisions.filter((r) => r.dueDate === today);

  const upcomingRevisions = store.revisions
    .filter((r) => r.status === 'pending' && r.dueDate > today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.stage - b.stage);

  const completedRevisions = store.revisions
    .filter((r) => r.status === 'completed')
    .sort((a, b) => (b.completedDate || b.dueDate).localeCompare(a.completedDate || a.dueDate));

  return {
    todayDate: today,
    todayMcqs,
    todayRating: getDailyMcqRating(todayMcqs),
    todayStudyCount,
    totalMcqsAttempted,
    activeDaysCount: activeDateSet.size,
    pendingRevisions,
    overdueRevisions,
    dueTodayRevisions,
    upcomingRevisions,
    completedRevisions,
    weeklyMcqs,
    monthlyMcqs,
    dailyProgressPct: store.targets.dailyMcqs > 0 ? Math.min(100, (todayMcqs / store.targets.dailyMcqs) * 100) : 0,
    weeklyProgressPct: store.targets.weeklyMcqs > 0 ? Math.min(100, (weeklyMcqs / store.targets.weeklyMcqs) * 100) : 0,
    monthlyProgressPct: store.targets.monthlyMcqs > 0 ? Math.min(100, (monthlyMcqs / store.targets.monthlyMcqs) * 100) : 0,
    subjectsWithProgressCount: studiedSubjects.size,
  };
}

export function computeSubjectStats(
  store: MechPrepStore,
  filterStartDate?: string,
  filterEndDate?: string
): SubjectStats[] {
  const inRange = (d: string) => {
    if (filterStartDate && d < filterStartDate) return false;
    if (filterEndDate && d > filterEndDate) return false;
    return true;
  };

  const map = new Map<string, SubjectStats>();
  for (const subj of MECHANICAL_SUBJECTS) {
    map.set(subj.id, {
      subjectId: subj.id,
      subjectName: subj.name,
      shortName: subj.shortName,
      studyEntriesCount: 0,
      completedEntriesCount: 0,
      latestPageNo: 0,
      mcqAttempted: 0,
    });
  }

  for (const entry of store.studyEntries) {
    if (!inRange(entry.studyDate)) continue;
    const stat = map.get(entry.subjectId);
    if (!stat) continue;
    stat.studyEntriesCount += 1;
    if (entry.status === 'completed') stat.completedEntriesCount += 1;
    if (entry.pageNo > stat.latestPageNo) {
      stat.latestPageNo = entry.pageNo;
    }
  }

  for (const log of store.mcqLogs) {
    if (!inRange(log.date)) continue;
    const stat = map.get(log.subjectId);
    if (!stat) continue;
    stat.mcqAttempted += log.totalAttempted;
  }

  return Array.from(map.values());
}

export interface DailyReportData {
  date: string;
  totalMcqs: number;
  rating: DailyRatingInfo;
  studyEntries: StudyEntry[];
  mcqLogs: MCQLog[];
  revisionsCompleted: RevisionItem[];
  revisionsDue: RevisionItem[];
}

export function computeDailyReport(store: MechPrepStore, dateISO: string): DailyReportData {
  const mcqLogs = store.mcqLogs.filter((l) => l.date === dateISO);
  const studyEntries = store.studyEntries.filter((e) => e.studyDate === dateISO);
  const revisionsCompleted = store.revisions.filter(
    (r) => r.status === 'completed' && (r.completedDate || r.dueDate) === dateISO
  );
  const revisionsDue = store.revisions.filter(
    (r) => r.status === 'pending' && r.dueDate === dateISO
  );

  const totalMcqs = mcqLogs.reduce((sum, l) => sum + l.totalAttempted, 0);

  return {
    date: dateISO,
    totalMcqs,
    rating: getDailyMcqRating(totalMcqs),
    studyEntries,
    mcqLogs,
    revisionsCompleted,
    revisionsDue,
  };
}

export interface WeeklyDayPoint {
  date: string;
  label: string;
  shortLabel: string;
  mcqs: number;
  rating: DailyRatingInfo;
}

export interface WeeklyReportData {
  start: string;
  end: string;
  days: WeeklyDayPoint[];
  totalMcqs: number;
  goodDaysCount: number;
  excellentDaysCount: number;
  targetMcqs: number;
  targetAchievementPct: number;
  subjectBreakdown: SubjectStats[];
}

export function computeWeeklyReport(store: MechPrepStore, anchorISO: string): WeeklyReportData {
  const range = getWeekRangeMonToSun(anchorISO);
  const days: WeeklyDayPoint[] = range.days.map((d) => {
    const dayLogs = store.mcqLogs.filter((l) => l.date === d.date);
    const mcqs = dayLogs.reduce((s, l) => s + l.totalAttempted, 0);
    return {
      date: d.date,
      label: d.label,
      shortLabel: d.shortLabel,
      mcqs,
      rating: getDailyMcqRating(mcqs),
    };
  });

  const totalMcqs = days.reduce((s, d) => s + d.mcqs, 0);
  const goodDaysCount = days.filter((d) => d.mcqs >= 100 && d.mcqs < 200).length;
  const excellentDaysCount = days.filter((d) => d.mcqs >= 200).length;
  const subjectBreakdown = computeSubjectStats(store, range.start, range.end).filter(
    (s) => s.mcqAttempted > 0 || s.studyEntriesCount > 0
  );

  return {
    start: range.start,
    end: range.end,
    days,
    totalMcqs,
    goodDaysCount,
    excellentDaysCount,
    targetMcqs: store.targets.weeklyMcqs,
    targetAchievementPct:
      store.targets.weeklyMcqs > 0 ? (totalMcqs / store.targets.weeklyMcqs) * 100 : 0,
    subjectBreakdown,
  };
}

export interface MonthlyDayPoint {
  date: string;
  dayNum: number;
  mcqs: number;
  rating: DailyRatingInfo;
}

export interface MonthlyReportData {
  monthKey: string;
  days: MonthlyDayPoint[];
  totalMcqs: number;
  activeDaysCount: number;
  goodDaysCount: number;
  excellentDaysCount: number;
  targetMcqs: number;
  targetAchievementPct: number;
  subjectBreakdown: SubjectStats[];
}

export function computeMonthlyReport(store: MechPrepStore, monthKey: string): MonthlyReportData {
  const monthDates = getMonthDays(monthKey);
  const start = monthDates[0];
  const end = monthDates[monthDates.length - 1];

  const days: MonthlyDayPoint[] = monthDates.map((date, idx) => {
    const dayLogs = store.mcqLogs.filter((l) => l.date === date);
    const mcqs = dayLogs.reduce((s, l) => s + l.totalAttempted, 0);
    return {
      date,
      dayNum: idx + 1,
      mcqs,
      rating: getDailyMcqRating(mcqs),
    };
  });

  const totalMcqs = days.reduce((s, d) => s + d.mcqs, 0);
  const activeDaysCount = days.filter((d) => d.mcqs > 0).length;
  const goodDaysCount = days.filter((d) => d.mcqs >= 100 && d.mcqs < 200).length;
  const excellentDaysCount = days.filter((d) => d.mcqs >= 200).length;

  const subjectBreakdown = computeSubjectStats(store, start, end).filter(
    (s) => s.mcqAttempted > 0 || s.studyEntriesCount > 0
  );

  return {
    monthKey,
    days,
    totalMcqs,
    activeDaysCount,
    goodDaysCount,
    excellentDaysCount,
    targetMcqs: store.targets.monthlyMcqs,
    targetAchievementPct:
      store.targets.monthlyMcqs > 0 ? (totalMcqs / store.targets.monthlyMcqs) * 100 : 0,
    subjectBreakdown,
  };
}

export interface CalendarDayStatus {
  date: string;
  hasStudy: boolean;
  hasMcq: boolean;
  hasRevisionDue: boolean;
  hasRevisionCompleted: boolean;
  missedTarget: boolean;
  mcqsCount: number;
  rating: DailyRatingInfo;
  studyCount: number;
  revisionsDueCount: number;
  revisionsCompletedCount: number;
}

export function getEarliestActivityDate(store: MechPrepStore): string | null {
  const dates: string[] = [];
  for (const e of store.studyEntries) dates.push(e.studyDate);
  for (const l of store.mcqLogs) dates.push(l.date);
  if (dates.length === 0) return null;
  dates.sort();
  return dates[0];
}

export function computeCalendarMonthMap(
  store: MechPrepStore,
  monthKey: string,
  today: string = getTodayISO()
): Record<string, CalendarDayStatus> {
  const monthDates = getMonthDays(monthKey);
  const earliest = getEarliestActivityDate(store);
  const map: Record<string, CalendarDayStatus> = {};

  for (const date of monthDates) {
    const studies = store.studyEntries.filter((e) => e.studyDate === date);
    const mcqs = store.mcqLogs.filter((l) => l.date === date);
    const revsDue = store.revisions.filter((r) => r.status === 'pending' && r.dueDate === date);
    const revsDone = store.revisions.filter(
      (r) => r.status === 'completed' && (r.completedDate || r.dueDate) === date
    );

    const mcqsCount = mcqs.reduce((s, l) => s + l.totalAttempted, 0);
    const isPastActiveWindow = earliest !== null && date >= earliest && date < today;
    const missedTarget = isPastActiveWindow && mcqsCount < store.targets.dailyMcqs;

    map[date] = {
      date,
      hasStudy: studies.length > 0,
      hasMcq: mcqs.length > 0,
      hasRevisionDue: revsDue.length > 0,
      hasRevisionCompleted: revsDone.length > 0,
      missedTarget,
      mcqsCount,
      rating: getDailyMcqRating(mcqsCount),
      studyCount: studies.length,
      revisionsDueCount: revsDue.length,
      revisionsCompletedCount: revsDone.length,
    };
  }

  return map;
}
