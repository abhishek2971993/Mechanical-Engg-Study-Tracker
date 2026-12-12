import { MCQLog, MechPrepStore, StudyEntry, StudyTargets } from '../types/mechprep';
import { addDaysISO, getTodayISO } from './date';

export const STORAGE_KEY = 'mechprep_store_v1';

export const DEFAULT_TARGETS: StudyTargets = {
  dailyMcqs: 100,
  weeklyMcqs: 700,
  monthlyMcqs: 3000,
};

export function createEmptyStore(theme: 'light' | 'dark' = 'light'): MechPrepStore {
  return {
    schemaVersion: 2,
    studyEntries: [],
    revisions: [],
    mcqLogs: [],
    targets: { ...DEFAULT_TARGETS },
    theme,
    backupMeta: {
      lastBackupAt: null,
      dismissedReminderAt: null,
    },
    seeded: true,
  };
}

export function createInitialSeedStore(): MechPrepStore {
  const today = getTodayISO();
  const dMinus1 = addDaysISO(today, -1);
  const dMinus2 = addDaysISO(today, -2);
  const dMinus3 = addDaysISO(today, -3);
  const dMinus5 = addDaysISO(today, -5);
  const dMinus7 = addDaysISO(today, -7);
  const nowISO = new Date().toISOString();

  const studyEntries: StudyEntry[] = [
    {
      id: 'entry_seed_1',
      subjectId: 'thermo',
      studyDate: dMinus7,
      pageNo: 88,
      status: 'completed',
      completedDate: dMinus7,
      createdAt: nowISO,
      updatedAt: nowISO,
    },
    {
      id: 'entry_seed_2',
      subjectId: 'som',
      studyDate: dMinus3,
      pageNo: 146,
      status: 'completed',
      completedDate: dMinus3,
      createdAt: nowISO,
      updatedAt: nowISO,
    },
    {
      id: 'entry_seed_3',
      subjectId: 'fluid-mech',
      studyDate: dMinus1,
      pageNo: 214,
      status: 'completed',
      completedDate: dMinus1,
      createdAt: nowISO,
      updatedAt: nowISO,
    },
    {
      id: 'entry_seed_4',
      subjectId: 'eng-math',
      studyDate: today,
      pageNo: 46,
      status: 'in_progress',
      createdAt: nowISO,
      updatedAt: nowISO,
    },
  ];

  const revisions = [
    {
      id: 'rev_seed_1_1',
      studyEntryId: 'entry_seed_1',
      subjectId: 'thermo',
      topic: 'Thermo — Up to Page 88',
      stage: 1,
      scheduledDaysFromBase: 1,
      dueDate: addDaysISO(dMinus7, 1),
      status: 'completed' as const,
      completedDate: addDaysISO(dMinus7, 1),
      recallScore: 4,
      adjustmentNote: 'Score 4/5 — Extended next interval (+40%)',
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_1_2',
      studyEntryId: 'entry_seed_1',
      subjectId: 'thermo',
      topic: 'Thermo — Up to Page 88',
      stage: 2,
      scheduledDaysFromBase: 3,
      dueDate: addDaysISO(dMinus7, 4),
      status: 'completed' as const,
      completedDate: addDaysISO(dMinus7, 4),
      recallScore: 3,
      adjustmentNote: 'Score 3/5 — Following standard schedule',
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_1_3',
      studyEntryId: 'entry_seed_1',
      subjectId: 'thermo',
      topic: 'Thermo — Up to Page 88',
      stage: 3,
      scheduledDaysFromBase: 7,
      dueDate: today,
      status: 'pending' as const,
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_1_4',
      studyEntryId: 'entry_seed_1',
      subjectId: 'thermo',
      topic: 'Thermo — Up to Page 88',
      stage: 4,
      scheduledDaysFromBase: 14,
      dueDate: addDaysISO(today, 7),
      status: 'pending' as const,
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_1_5',
      studyEntryId: 'entry_seed_1',
      subjectId: 'thermo',
      topic: 'Thermo — Up to Page 88',
      stage: 5,
      scheduledDaysFromBase: 30,
      dueDate: addDaysISO(today, 23),
      status: 'pending' as const,
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_2_1',
      studyEntryId: 'entry_seed_2',
      subjectId: 'som',
      topic: 'SOM — Up to Page 146',
      stage: 1,
      scheduledDaysFromBase: 1,
      dueDate: dMinus2,
      status: 'completed' as const,
      completedDate: dMinus2,
      recallScore: 3,
      adjustmentNote: 'Score 3/5 — Following standard schedule',
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_2_2',
      studyEntryId: 'entry_seed_2',
      subjectId: 'som',
      topic: 'SOM — Up to Page 146',
      stage: 2,
      scheduledDaysFromBase: 3,
      dueDate: today,
      status: 'pending' as const,
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_2_3',
      studyEntryId: 'entry_seed_2',
      subjectId: 'som',
      topic: 'SOM — Up to Page 146',
      stage: 3,
      scheduledDaysFromBase: 7,
      dueDate: addDaysISO(today, 4),
      status: 'pending' as const,
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_3_1',
      studyEntryId: 'entry_seed_3',
      subjectId: 'fluid-mech',
      topic: 'Fluid Mech — Up to Page 214',
      stage: 1,
      scheduledDaysFromBase: 1,
      dueDate: today,
      status: 'pending' as const,
      createdAt: nowISO,
    },
    {
      id: 'rev_seed_3_2',
      studyEntryId: 'entry_seed_3',
      subjectId: 'fluid-mech',
      topic: 'Fluid Mech — Up to Page 214',
      stage: 2,
      scheduledDaysFromBase: 3,
      dueDate: addDaysISO(dMinus1, 3),
      status: 'pending' as const,
      createdAt: nowISO,
    },
  ];

  const mcqLogs: MCQLog[] = [
    {
      id: 'mcq_seed_1',
      date: dMinus5,
      subjectId: 'thermo',
      totalAttempted: 120,
      createdAt: nowISO,
    },
    {
      id: 'mcq_seed_2',
      date: dMinus3,
      subjectId: 'som',
      totalAttempted: 210,
      createdAt: nowISO,
    },
    {
      id: 'mcq_seed_3',
      date: dMinus2,
      subjectId: 'manufacturing',
      totalAttempted: 85,
      createdAt: nowISO,
    },
    {
      id: 'mcq_seed_4',
      date: dMinus1,
      subjectId: 'fluid-mech',
      totalAttempted: 140,
      createdAt: nowISO,
    },
    {
      id: 'mcq_seed_5',
      date: today,
      subjectId: 'eng-math',
      totalAttempted: 115,
      createdAt: nowISO,
    },
  ];

  return {
    schemaVersion: 2,
    studyEntries,
    revisions,
    mcqLogs,
    targets: { ...DEFAULT_TARGETS },
    theme: 'light',
    backupMeta: {
      lastBackupAt: null,
      dismissedReminderAt: null,
    },
    seeded: true,
  };
}

function normalizeStudyEntry(raw: Record<string, unknown>): StudyEntry {
  const pageNo =
    typeof raw.pageNo === 'number'
      ? raw.pageNo
      : typeof raw.endPage === 'number'
        ? raw.endPage
        : Number(raw.pageNo ?? raw.endPage ?? 1) || 1;
  return {
    id: String(raw.id || ''),
    subjectId: String(raw.subjectId || 'thermo'),
    studyDate: String(raw.studyDate || getTodayISO()),
    pageNo,
    status: raw.status === 'completed' ? 'completed' : 'in_progress',
    completedDate: typeof raw.completedDate === 'string' ? raw.completedDate : undefined,
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

function normalizeMcqLog(raw: Record<string, unknown>): MCQLog {
  return {
    id: String(raw.id || ''),
    date: String(raw.date || getTodayISO()),
    subjectId: String(raw.subjectId || 'thermo'),
    totalAttempted: Math.max(0, Number(raw.totalAttempted) || 0),
    createdAt: String(raw.createdAt || new Date().toISOString()),
  };
}

export function loadStore(): MechPrepStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialSeedStore();
      saveStore(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<MechPrepStore>;
    const studyEntries = Array.isArray(parsed.studyEntries)
      ? parsed.studyEntries.map((e) => normalizeStudyEntry(e as unknown as Record<string, unknown>))
      : [];
    const mcqLogs = Array.isArray(parsed.mcqLogs)
      ? parsed.mcqLogs.map((l) => normalizeMcqLog(l as unknown as Record<string, unknown>))
      : [];

    // Migrate old v1 default target 40 -> 100 if user never customized away from 40
    const rawDaily = Number(parsed.targets?.dailyMcqs);
    const dailyMcqs = !rawDaily || (parsed.schemaVersion === 1 && rawDaily === 40) ? DEFAULT_TARGETS.dailyMcqs : rawDaily;
    const rawWeekly = Number(parsed.targets?.weeklyMcqs);
    const weeklyMcqs = !rawWeekly || (parsed.schemaVersion === 1 && rawWeekly === 280) ? DEFAULT_TARGETS.weeklyMcqs : rawWeekly;
    const rawMonthly = Number(parsed.targets?.monthlyMcqs);
    const monthlyMcqs = !rawMonthly || (parsed.schemaVersion === 1 && rawMonthly === 1200) ? DEFAULT_TARGETS.monthlyMcqs : rawMonthly;

    return {
      schemaVersion: 2,
      studyEntries,
      revisions: Array.isArray(parsed.revisions) ? parsed.revisions : [],
      mcqLogs,
      targets: {
        dailyMcqs,
        weeklyMcqs,
        monthlyMcqs,
      },
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      backupMeta: {
        lastBackupAt: parsed.backupMeta?.lastBackupAt ?? null,
        dismissedReminderAt: parsed.backupMeta?.dismissedReminderAt ?? null,
      },
      seeded: true,
    };
  } catch {
    return createInitialSeedStore();
  }
}

export function saveStore(store: MechPrepStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.error('Failed to persist MechPrep store to localStorage:', err);
  }
}

export function validateImportedStore(data: unknown): {
  valid: boolean;
  store?: MechPrepStore;
  error?: string;
} {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid JSON file format.' };
  }
  const obj = data as Record<string, unknown>;
  if (!Array.isArray(obj.studyEntries) || !Array.isArray(obj.revisions) || !Array.isArray(obj.mcqLogs)) {
    return {
      valid: false,
      error: 'Missing required MechPrep arrays (studyEntries, revisions, mcqLogs).',
    };
  }
  const targetsObj = (obj.targets && typeof obj.targets === 'object' ? obj.targets : {}) as Record<string, unknown>;
  const restored: MechPrepStore = {
    schemaVersion: 2,
    studyEntries: obj.studyEntries.map((e) => normalizeStudyEntry(e as Record<string, unknown>)),
    revisions: obj.revisions as MechPrepStore['revisions'],
    mcqLogs: obj.mcqLogs.map((l) => normalizeMcqLog(l as Record<string, unknown>)),
    targets: {
      dailyMcqs: Number(targetsObj.dailyMcqs) > 0 ? Number(targetsObj.dailyMcqs) : DEFAULT_TARGETS.dailyMcqs,
      weeklyMcqs: Number(targetsObj.weeklyMcqs) > 0 ? Number(targetsObj.weeklyMcqs) : DEFAULT_TARGETS.weeklyMcqs,
      monthlyMcqs: Number(targetsObj.monthlyMcqs) > 0 ? Number(targetsObj.monthlyMcqs) : DEFAULT_TARGETS.monthlyMcqs,
    },
    theme: obj.theme === 'dark' ? 'dark' : 'light',
    backupMeta: {
      lastBackupAt: new Date().toISOString(),
      dismissedReminderAt: null,
    },
    seeded: true,
  };
  return { valid: true, store: restored };
}
