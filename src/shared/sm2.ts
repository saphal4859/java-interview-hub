import type { ProgressRow, QuestionStatus, Rating } from './types.js';

export const DEFAULT_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const RATING_CONFIDENCE: Record<Rating, number> = {
  AGAIN: 1,
  HARD: 2,
  GOOD: 3,
  EASY: 4,
};

function computeStep(
  easeFactor: number,
  intervalDays: number,
  repetitions: number,
  rating: Rating,
): { easeFactor: number; intervalDays: number; repetitions: number; dueOffsetMs: number } {
  if (rating === 'AGAIN') {
    return {
      easeFactor: Math.max(MIN_EASE_FACTOR, Number((easeFactor - 0.2).toFixed(4))),
      intervalDays: 0,
      repetitions: 0,
      dueOffsetMs: 10 * MINUTE_MS,
    };
  }

  if (rating === 'HARD') {
    const nextInterval = repetitions === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
    return {
      easeFactor: Math.max(MIN_EASE_FACTOR, Number((easeFactor - 0.15).toFixed(4))),
      intervalDays: nextInterval,
      repetitions: repetitions + 1,
      dueOffsetMs: nextInterval * DAY_MS,
    };
  }

  if (rating === 'GOOD') {
    const nextInterval =
      repetitions === 0 ? 1 : repetitions === 1 ? 6 : Math.round(intervalDays * easeFactor);
    return {
      easeFactor,
      intervalDays: nextInterval,
      repetitions: repetitions + 1,
      dueOffsetMs: nextInterval * DAY_MS,
    };
  }

  // EASY
  const nextInterval =
    repetitions === 0 ? 4 : repetitions === 1 ? 10 : Math.round(intervalDays * easeFactor * 1.3);
  return {
    easeFactor: Number((easeFactor + 0.15).toFixed(4)),
    intervalDays: nextInterval,
    repetitions: repetitions + 1,
    dueOffsetMs: nextInterval * DAY_MS,
  };
}

function deriveStatus(repetitions: number, intervalDays: number): QuestionStatus {
  if (repetitions >= 3 && intervalDays >= 14) return 'MASTERED';
  return 'REVIEW';
}

export function reviewCard(
  current: Partial<ProgressRow> | undefined,
  itemKey: string,
  rating: Rating,
  nowIso: string = new Date().toISOString(),
): ProgressRow {
  const ease = current?.easeFactor && current.easeFactor > 0 ? current.easeFactor : DEFAULT_EASE_FACTOR;
  const interval = current?.intervalDays ?? 0;
  const reps = current?.repetitions ?? 0;

  const next = computeStep(ease, interval, reps, rating);
  const dueAt = new Date(Date.parse(nowIso) + next.dueOffsetMs).toISOString();

  return {
    itemKey,
    itemType: 'QUESTION',
    status: deriveStatus(next.repetitions, next.intervalDays),
    confidence: RATING_CONFIDENCE[rating],
    easeFactor: next.easeFactor,
    intervalDays: next.intervalDays,
    repetitions: next.repetitions,
    dueAt,
    lastReviewedAt: nowIso,
    bookmarked: Boolean(current?.bookmarked),
    updatedAt: nowIso,
  };
}

export function previewIntervals(current: Partial<ProgressRow> | undefined): Record<Rating, string> {
  const ease = current?.easeFactor && current.easeFactor > 0 ? current.easeFactor : DEFAULT_EASE_FACTOR;
  const interval = current?.intervalDays ?? 0;
  const reps = current?.repetitions ?? 0;

  const fmt = (rating: Rating): string => {
    const step = computeStep(ease, interval, reps, rating);
    if (step.intervalDays === 0) return '10m';
    return `${step.intervalDays}d`;
  };

  return {
    AGAIN: fmt('AGAIN'),
    HARD: fmt('HARD'),
    GOOD: fmt('GOOD'),
    EASY: fmt('EASY'),
  };
}

export function resetSchedule(
  itemKey: string,
  bookmarked: boolean = false,
  nowIso: string = new Date().toISOString(),
): ProgressRow {
  return {
    itemKey,
    itemType: 'QUESTION',
    status: 'NEW',
    confidence: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    intervalDays: 0,
    repetitions: 0,
    dueAt: '',
    lastReviewedAt: '',
    bookmarked,
    updatedAt: nowIso,
  };
}

export function isQuestionDue(
  progress: ProgressRow | undefined,
  nowMs: number = Date.now(),
): boolean {
  if (!progress || progress.status === 'NEW' || !progress.dueAt) return true;
  const dueMs = Date.parse(progress.dueAt);
  if (Number.isNaN(dueMs)) return true;
  return dueMs <= nowMs;
}
