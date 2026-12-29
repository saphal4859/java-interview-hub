import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EASE_FACTOR,
  MIN_EASE_FACTOR,
  isQuestionDue,
  previewIntervals,
  resetSchedule,
  reviewCard,
} from '../src/shared/sm2';

const NOW = '2026-12-29T10:00:00.000Z';
const NOW_MS = Date.parse(NOW);

describe('SM-2 spaced repetition scheduler', () => {
  it('advances GOOD ratings 1d -> 6d -> 15d and marks MASTERED at rep 3', () => {
    const r1 = reviewCard(undefined, 'Q1', 'GOOD', NOW);
    expect(r1.intervalDays).toBe(1);
    expect(r1.repetitions).toBe(1);
    expect(r1.easeFactor).toBe(DEFAULT_EASE_FACTOR);
    expect(r1.status).toBe('REVIEW');
    expect(r1.confidence).toBe(3);
    expect(r1.dueAt).toBe('2026-12-30T10:00:00.000Z');

    const r2 = reviewCard(r1, 'Q1', 'GOOD', r1.dueAt);
    expect(r2.intervalDays).toBe(6);
    expect(r2.repetitions).toBe(2);
    expect(r2.status).toBe('REVIEW');

    const r3 = reviewCard(r2, 'Q1', 'GOOD', r2.dueAt);
    expect(r3.intervalDays).toBe(15);
    expect(r3.repetitions).toBe(3);
    expect(r3.status).toBe('MASTERED');
  });

  it('resets repetitions and schedules 10 minutes on AGAIN while clamping ease factor', () => {
    const r = reviewCard(
      { easeFactor: 1.35, intervalDays: 10, repetitions: 3, bookmarked: true },
      'Q1',
      'AGAIN',
      NOW,
    );
    expect(r.repetitions).toBe(0);
    expect(r.intervalDays).toBe(0);
    expect(r.easeFactor).toBe(MIN_EASE_FACTOR);
    expect(r.status).toBe('REVIEW');
    expect(r.confidence).toBe(1);
    expect(r.bookmarked).toBe(true);
    expect(r.dueAt).toBe('2026-12-29T10:10:00.000Z');
  });

  it('handles HARD on new and existing cards and clamps ease factor', () => {
    const rNew = reviewCard(undefined, 'Q1', 'HARD', NOW);
    expect(rNew.intervalDays).toBe(1);
    expect(rNew.repetitions).toBe(1);
    expect(rNew.easeFactor).toBeCloseTo(2.35, 5);

    const rExisting = reviewCard(
      { easeFactor: 1.35, intervalDays: 10, repetitions: 2 },
      'Q1',
      'HARD',
      NOW,
    );
    expect(rExisting.intervalDays).toBe(12);
    expect(rExisting.easeFactor).toBe(MIN_EASE_FACTOR);
  });

  it('handles EASY on first and second reviews and increases ease factor', () => {
    const r1 = reviewCard(undefined, 'Q1', 'EASY', NOW);
    expect(r1.intervalDays).toBe(4);
    expect(r1.repetitions).toBe(1);
    expect(r1.easeFactor).toBeCloseTo(2.65, 5);

    const r2 = reviewCard(r1, 'Q1', 'EASY', r1.dueAt);
    expect(r2.intervalDays).toBe(10);
    expect(r2.repetitions).toBe(2);
    expect(r2.easeFactor).toBeCloseTo(2.8, 5);
  });

  it('resets schedule back to NEW while preserving bookmark state', () => {
    const r = resetSchedule('Q1', true, NOW);
    expect(r.status).toBe('NEW');
    expect(r.confidence).toBe(0);
    expect(r.repetitions).toBe(0);
    expect(r.intervalDays).toBe(0);
    expect(r.dueAt).toBe('');
    expect(r.easeFactor).toBe(DEFAULT_EASE_FACTOR);
    expect(r.bookmarked).toBe(true);
  });

  it('evaluates due state accurately', () => {
    expect(isQuestionDue(undefined, NOW_MS)).toBe(true);
    expect(isQuestionDue(resetSchedule('Q1', false, NOW), NOW_MS)).toBe(true);
    expect(
      isQuestionDue(
        {
          ...resetSchedule('Q1', false, NOW),
          status: 'REVIEW',
          dueAt: '2026-12-29T09:59:59.000Z',
        },
        NOW_MS,
      ),
    ).toBe(true);
    expect(
      isQuestionDue(
        {
          ...resetSchedule('Q1', false, NOW),
          status: 'REVIEW',
          dueAt: '2026-12-29T12:00:00.000Z',
        },
        NOW_MS,
      ),
    ).toBe(false);
  });

  it('previews readable next-interval labels', () => {
    expect(previewIntervals(undefined)).toEqual({
      AGAIN: '10m',
      HARD: '1d',
      GOOD: '1d',
      EASY: '4d',
    });
    expect(previewIntervals({ repetitions: 2, intervalDays: 6, easeFactor: 2.5 })).toEqual({
      AGAIN: '10m',
      HARD: '7d',
      GOOD: '15d',
      EASY: '20d',
    });
  });
});
