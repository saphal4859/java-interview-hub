import { describe, expect, it } from 'vitest';
import {
  CACHE_KEY,
  OUTBOX_KEY,
  coalesceOutbox,
  createEmptyOutbox,
  loadCache,
  loadOutbox,
  type OutboxQueue,
} from '../src/lib/storage';
import type { NoteRow, ProgressRow, SessionRow } from '../src/shared/types';

function makeStorage(seed: Record<string, string>): Storage {
  const map = new Map(Object.entries(seed));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => Array.from(map.keys())[i] ?? null,
    removeItem: (k) => {
      map.delete(k);
    },
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

const p1: ProgressRow = {
  itemKey: 'Q1',
  itemType: 'QUESTION',
  status: 'REVIEW',
  confidence: 2,
  easeFactor: 2.35,
  intervalDays: 1,
  repetitions: 1,
  dueAt: '2026-12-30T00:00:00.000Z',
  lastReviewedAt: '2026-12-29T00:00:00.000Z',
  bookmarked: false,
  updatedAt: '2026-12-29T00:00:00.000Z',
};

const p1Newer: ProgressRow = {
  ...p1,
  confidence: 4,
  intervalDays: 4,
  updatedAt: '2026-12-29T00:05:00.000Z',
};

const n1: NoteRow = {
  itemKey: 'Q1',
  itemType: 'QUESTION',
  contentMarkdown: 'Draft 1',
  checklist: [0],
  updatedAt: '2026-12-29T00:00:00.000Z',
};

const n1Newer: NoteRow = {
  ...n1,
  contentMarkdown: 'Draft 2',
  checklist: [0, 1],
  updatedAt: '2026-12-29T00:02:00.000Z',
};

const s1: SessionRow = {
  sessionId: 'sess-1',
  itemKey: 'Q1',
  mode: 'RECALL',
  rating: 'GOOD',
  durationSec: 30,
  selectedAnswers: [],
  isCorrect: null,
  notesSnapshot: '',
  createdAt: '2026-12-29T00:00:00.000Z',
};

describe('coalesceOutbox', () => {
  it('collapses multiple rapid updates to the same Progress and Note itemKey', () => {
    let q: OutboxQueue = createEmptyOutbox();
    q = coalesceOutbox(q, { progress: [p1], notes: [n1], sessions: [s1] });
    q = coalesceOutbox(q, { progress: [p1Newer], notes: [n1Newer], sessions: [s1] });

    expect(Object.keys(q.progress)).toEqual(['Q1']);
    expect(q.progress.Q1.confidence).toBe(4);
    expect(q.notes.Q1.contentMarkdown).toBe('Draft 2');
    expect(q.sessions).toHaveLength(1);
  });

  it('ignores older out-of-order patches for the same itemKey', () => {
    let q = coalesceOutbox(createEmptyOutbox(), { progress: [p1Newer], notes: [n1Newer] });
    q = coalesceOutbox(q, { progress: [p1], notes: [n1] });

    expect(q.progress.Q1.confidence).toBe(4);
    expect(q.notes.Q1.contentMarkdown).toBe('Draft 2');
  });

  it('keeps distinct keys independently', () => {
    const p2: ProgressRow = { ...p1, itemKey: 'Q2' };
    const q = coalesceOutbox(createEmptyOutbox(), { progress: [p1, p2] });
    expect(Object.keys(q.progress).sort()).toEqual(['Q1', 'Q2']);
  });
});

describe('storage resilience', () => {
  it('returns null / empty outbox when localStorage contains corrupted JSON', () => {
    const store = makeStorage({
      [CACHE_KEY]: '{not-valid-json',
      [OUTBOX_KEY]: '[broken',
    });
    expect(loadCache(store)).toBeNull();
    expect(loadOutbox(store)).toEqual(createEmptyOutbox());
  });
});
