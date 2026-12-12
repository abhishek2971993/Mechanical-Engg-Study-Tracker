import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { MECHANICAL_SUBJECTS, SUBJECT_MAP } from '../data/subjects';
import { MechPrepStore, StudyEntry, StudyStatus } from '../types/mechprep';
import { formatDisplayDate, getTodayISO } from '../utils/date';
import { generateId } from '../utils/spacedRepetition';

interface StudyPlannerViewProps {
  store: MechPrepStore;
  onAddEntry: (entry: StudyEntry) => void;
  onUpdateEntry: (entry: StudyEntry) => void;
  onDeleteEntry: (entryId: string) => void;
  externalOpenModalSignal?: number;
}

interface EntryFormState {
  id?: string;
  subjectId: string;
  studyDate: string;
  pageNo: string;
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  store,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  externalOpenModalSignal,
}) => {
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const entry of store.studyEntries) {
      initial[entry.subjectId] = true;
    }
    if (Object.keys(initial).length === 0) {
      initial['thermo'] = true;
    }
    return initial;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState<EntryFormState>({
    subjectId: MECHANICAL_SUBJECTS[0].id,
    studyDate: getTodayISO(),
    pageNo: '1',
  });

  React.useEffect(() => {
    if (externalOpenModalSignal && externalOpenModalSignal > 0) {
      openAddModal(MECHANICAL_SUBJECTS[0].id);
    }
  }, [externalOpenModalSignal]);

  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [subjectId]: !prev[subjectId],
    }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    for (const s of MECHANICAL_SUBJECTS) next[s.id] = true;
    setExpandedSubjects(next);
  };

  const collapseAll = () => {
    setExpandedSubjects({});
  };

  const openAddModal = (subjectId: string) => {
    setFormError(null);
    const subjectEntries = store.studyEntries.filter((e) => e.subjectId === subjectId);
    const maxPage = subjectEntries.reduce((m, e) => Math.max(m, e.pageNo), 0);
    setForm({
      subjectId,
      studyDate: getTodayISO(),
      pageNo: String(maxPage > 0 ? maxPage : 1),
    });
    setModalOpen(true);
  };

  const openEditModal = (entry: StudyEntry) => {
    setFormError(null);
    setForm({
      id: entry.id,
      subjectId: entry.subjectId,
      studyDate: entry.studyDate,
      pageNo: String(entry.pageNo),
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNo = parseInt(form.pageNo, 10);
    if (Number.isNaN(pageNo) || pageNo < 1) {
      setFormError('Please enter a valid page number (1 or greater).');
      return;
    }
    if (!form.studyDate) {
      setFormError('Please select a date.');
      return;
    }
    const nowISO = new Date().toISOString();

    if (form.id) {
      const existing = store.studyEntries.find((item) => item.id === form.id);
      if (!existing) return;
      onUpdateEntry({
        ...existing,
        subjectId: form.subjectId,
        studyDate: form.studyDate,
        pageNo,
        updatedAt: nowISO,
      });
    } else {
      const newEntry: StudyEntry = {
        id: generateId('study'),
        subjectId: form.subjectId,
        studyDate: form.studyDate,
        pageNo,
        status: 'in_progress',
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      onAddEntry(newEntry);
    }

    setExpandedSubjects((prev) => ({ ...prev, [form.subjectId]: true }));
    setModalOpen(false);
  };

  const handleToggleStatus = (entry: StudyEntry) => {
    const nextStatus: StudyStatus = entry.status === 'completed' ? 'in_progress' : 'completed';
    onUpdateEntry({
      ...entry,
      status: nextStatus,
      completedDate: nextStatus === 'completed' ? getTodayISO() : undefined,
      updatedAt: new Date().toISOString(),
    });
  };

  const entriesBySubject = useMemo(() => {
    const map: Record<string, StudyEntry[]> = {};
    for (const s of MECHANICAL_SUBJECTS) map[s.id] = [];

    for (const entry of store.studyEntries) {
      if (!map[entry.subjectId]) map[entry.subjectId] = [];
      map[entry.subjectId].push(entry);
    }

    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => b.studyDate.localeCompare(a.studyDate) || b.pageNo - a.pageNo);
    }
    return map;
  }, [store.studyEntries]);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MECHANICAL_SUBJECTS;
    return MECHANICAL_SUBJECTS.filter((s) => s.name.toLowerCase().includes(q));
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            17 Mechanical Subjects · {store.studyEntries.length} logged session{store.studyEntries.length === 1 ? '' : 's'}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Subject-Wise Study Planner
          </h1>
        </div>

        <button
          type="button"
          onClick={() => openAddModal(MECHANICAL_SUBJECTS[0].id)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Log Study Session</span>
        </button>
      </div>

      {/* Search & Controls Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter subjects..."
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={expandAll}
            className="px-3 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="px-3 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Expandable 17-Subject Accordion List */}
      <div className="space-y-3">
        {filteredSubjects.map((subject) => {
          const entries = entriesBySubject[subject.id] || [];
          const latestPage = entries.reduce((max, e) => Math.max(max, e.pageNo), 0);
          const isExpanded = !!expandedSubjects[subject.id];

          return (
            <section
              key={subject.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              {/* Dropdown Header */}
              <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => toggleSubject(subject.id)}
                  aria-expanded={isExpanded}
                  className="flex-1 flex items-center gap-3 text-left min-h-[44px] min-w-0 cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {String(subject.order).padStart(2, '0')}. {subject.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {latestPage > 0 ? `Progressed up to Page ${latestPage}` : 'No progress logged'} · {entries.length} log{entries.length === 1 ? '' : 's'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openAddModal(subject.id)}
                  aria-label={`Log study progress for ${subject.name}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Log Progress</span>
                </button>
              </div>

              {/* Expanded Entries Body */}
              {isExpanded && (
                <div className="border-t border-slate-200 dark:border-slate-800 px-4 sm:px-5 py-4 bg-slate-50/60 dark:bg-slate-950/30">
                  {entries.length === 0 ? (
                    <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
                      <span>No study progress logged for {subject.name} yet.</span>
                      <button
                        type="button"
                        onClick={() => openAddModal(subject.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline self-start sm:self-auto cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Log page progress</span>
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {entries.map((entry) => {
                        const isCompleted = entry.status === 'completed';

                        return (
                          <div
                            key={entry.id}
                            className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(entry)}
                                aria-label={
                                  isCompleted
                                    ? 'Marked completed for revision (click to mark in progress)'
                                    : 'Mark completed to schedule spaced-repetition revisions'
                                }
                                title={
                                  isCompleted
                                    ? 'Completed (revisions scheduled)'
                                    : 'Mark completed to schedule 1/3/7/14/30d revisions'
                                }
                                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                              >
                                {isCompleted ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                                )}
                              </button>

                              <div className="min-w-0">
                                <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                                  Up to Page {entry.pageNo}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                  {formatDisplayDate(entry.studyDate)} · {isCompleted ? 'Revision scheduled' : 'In progress'}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditModal(entry)}
                                aria-label={`Edit ${SUBJECT_MAP[entry.subjectId]?.shortName} page ${entry.pageNo}`}
                                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {confirmDeleteId === entry.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeleteEntry(entry.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="min-h-[40px] px-2.5 rounded-lg bg-red-600 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(entry.id)}
                                  aria-label={`Delete page ${entry.pageNo} entry`}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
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
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Log Study Session Modal — Strictly Subject, Date, and Page No. progressed up to */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {form.id ? 'Edit Study Session' : 'Log Study Session'}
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
                  Date
                </span>
                <input
                  type="date"
                  required
                  value={form.studyDate}
                  onChange={(e) => setForm((f) => ({ ...f, studyDate: e.target.value }))}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Page No. (Progressed Up To)
                </span>
                <input
                  type="number"
                  min={1}
                  required
                  placeholder="e.g. 146"
                  value={form.pageNo}
                  onChange={(e) => setForm((f) => ({ ...f, pageNo: e.target.value }))}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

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
                  {form.id ? 'Save Changes' : 'Save Progress'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
