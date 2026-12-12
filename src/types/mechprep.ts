export type ExamCategory =
  | 'Core Mechanical'
  | 'Thermal & Fluids'
  | 'Manufacturing & Industrial'
  | 'Foundation & General';

export interface Subject {
  id: string;
  order: number;
  name: string;
  shortName: string;
  category: ExamCategory;
}

export type StudyStatus = 'in_progress' | 'completed';

export interface StudyEntry {
  id: string;
  subjectId: string;
  studyDate: string; // YYYY-MM-DD
  pageNo: number; // Page number progressed up to
  status: StudyStatus;
  completedDate?: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export type RevisionStatus = 'pending' | 'completed';

export interface RevisionItem {
  id: string;
  studyEntryId: string;
  subjectId: string;
  topic: string;
  stage: number; // 1..5 (and 6+ for extra low-recall repeats)
  scheduledDaysFromBase: number;
  dueDate: string; // YYYY-MM-DD
  status: RevisionStatus;
  completedDate?: string; // YYYY-MM-DD
  recallScore?: number; // 1..5
  adjustmentNote?: string;
  createdAt: string;
}

export interface MCQLog {
  id: string;
  date: string; // YYYY-MM-DD
  subjectId: string;
  totalAttempted: number;
  createdAt: string;
}

export interface StudyTargets {
  dailyMcqs: number;
  weeklyMcqs: number;
  monthlyMcqs: number;
}

export type ThemeMode = 'light' | 'dark';

export interface BackupMeta {
  lastBackupAt: string | null;
  dismissedReminderAt: string | null;
}

export interface MechPrepStore {
  schemaVersion: number;
  studyEntries: StudyEntry[];
  revisions: RevisionItem[];
  mcqLogs: MCQLog[];
  targets: StudyTargets;
  theme: ThemeMode;
  backupMeta: BackupMeta;
  seeded: boolean;
}

export type AppView =
  | 'dashboard'
  | 'planner'
  | 'revisions'
  | 'mcqs'
  | 'reports'
  | 'calendar'
  | 'backup';
