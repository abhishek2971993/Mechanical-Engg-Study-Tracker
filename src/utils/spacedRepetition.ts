import { SUBJECT_MAP } from '../data/subjects';
import { RevisionItem, StudyEntry } from '../types/mechprep';
import { addDaysISO, getTodayISO } from './date';

export const STANDARD_REVISION_OFFSETS = [1, 3, 7, 14, 30] as const;

export const REVISION_STAGE_LABELS: Record<number, string> = {
  1: '1st Revision (Day 1)',
  2: '2nd Revision (Day 3)',
  3: '3rd Revision (Day 7)',
  4: '4th Revision (Day 14)',
  5: '5th Revision (Day 30)',
};

export function getStageLabel(stage: number): string {
  return REVISION_STAGE_LABELS[stage] || `Reinforcement Revision #${stage}`;
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 10)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatEntryRevisionLabel(entry: StudyEntry): string {
  const subj = SUBJECT_MAP[entry.subjectId]?.shortName || entry.subjectId;
  return `${subj} — Up to Page ${entry.pageNo}`;
}

/**
 * Creates the standard 5-stage spaced-repetition schedule (1, 3, 7, 14, 30 days after completion).
 */
export function buildInitialRevisionsForEntry(entry: StudyEntry): RevisionItem[] {
  const baseDate = entry.completedDate || entry.studyDate || getTodayISO();
  const nowISO = new Date().toISOString();
  const label = formatEntryRevisionLabel(entry);

  return STANDARD_REVISION_OFFSETS.map((offset, idx) => ({
    id: generateId('rev'),
    studyEntryId: entry.id,
    subjectId: entry.subjectId,
    topic: label,
    stage: idx + 1,
    scheduledDaysFromBase: offset,
    dueDate: addDaysISO(baseDate, offset),
    status: 'pending',
    createdAt: nowISO,
  }));
}

function getStandardStepDays(currentStage: number): number {
  if (currentStage >= 1 && currentStage < STANDARD_REVISION_OFFSETS.length) {
    return STANDARD_REVISION_OFFSETS[currentStage] - STANDARD_REVISION_OFFSETS[currentStage - 1];
  }
  return 14;
}

export function applyRecallScoreToRevisions(
  allRevisions: RevisionItem[],
  revisionId: string,
  recallScore: number,
  reviewDate: string = getTodayISO()
): RevisionItem[] {
  const target = allRevisions.find((r) => r.id === revisionId);
  if (!target) return allRevisions;

  const clampedScore = Math.max(1, Math.min(5, Math.round(recallScore)));

  let multiplier = 1;
  let adjustmentLabel = 'Normal schedule maintained';
  if (clampedScore === 1) {
    multiplier = 0.35;
    adjustmentLabel = 'Score 1/5 — Scheduled urgent repeat sooner';
  } else if (clampedScore === 2) {
    multiplier = 0.6;
    adjustmentLabel = 'Score 2/5 — Shortened next interval';
  } else if (clampedScore === 3) {
    multiplier = 1;
    adjustmentLabel = 'Score 3/5 — Following standard schedule';
  } else if (clampedScore === 4) {
    multiplier = 1.4;
    adjustmentLabel = 'Score 4/5 — Extended next interval (+40%)';
  } else {
    multiplier = 1.75;
    adjustmentLabel = 'Score 5/5 — Extended next interval (+75%)';
  }

  const subsequentPending = allRevisions
    .filter(
      (r) =>
        r.studyEntryId === target.studyEntryId &&
        r.id !== target.id &&
        r.status === 'pending' &&
        r.stage > target.stage
    )
    .sort((a, b) => a.stage - b.stage);

  const updatedDates = new Map<string, { dueDate: string; note?: string }>();
  let anchorDate = reviewDate;
  let prevStage = target.stage;

  subsequentPending.forEach((rev, index) => {
    const standardStep = getStandardStepDays(prevStage);
    let stepDays: number;
    if (index === 0) {
      if (clampedScore === 1) {
        stepDays = 1;
      } else if (clampedScore === 2) {
        stepDays = Math.max(1, Math.round(standardStep * multiplier));
      } else if (clampedScore === 3) {
        stepDays = standardStep;
      } else {
        stepDays = Math.max(standardStep + 1, Math.round(standardStep * multiplier));
      }
    } else {
      stepDays = standardStep;
    }

    const nextDue = addDaysISO(anchorDate, stepDays);
    updatedDates.set(rev.id, {
      dueDate: nextDue,
      note: index === 0 ? adjustmentLabel : rev.adjustmentNote,
    });
    anchorDate = nextDue;
    prevStage = rev.stage;
  });

  const updated = allRevisions.map((rev) => {
    if (rev.id === target.id) {
      return {
        ...rev,
        status: 'completed' as const,
        completedDate: reviewDate,
        recallScore: clampedScore,
        adjustmentNote: adjustmentLabel,
      };
    }
    const patch = updatedDates.get(rev.id);
    if (patch) {
      return {
        ...rev,
        dueDate: patch.dueDate,
        adjustmentNote: patch.note,
      };
    }
    return rev;
  });

  if (subsequentPending.length === 0 && clampedScore <= 2) {
    const bonusDays = clampedScore === 1 ? 1 : 2;
    updated.push({
      id: generateId('rev'),
      studyEntryId: target.studyEntryId,
      subjectId: target.subjectId,
      topic: target.topic,
      stage: target.stage + 1,
      scheduledDaysFromBase: target.scheduledDaysFromBase + bonusDays,
      dueDate: addDaysISO(reviewDate, bonusDays),
      status: 'pending',
      adjustmentNote: `Score ${clampedScore}/5 — Added repeat revision in ${bonusDays}d`,
      createdAt: new Date().toISOString(),
    });
  }

  return updated;
}
