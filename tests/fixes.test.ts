import { describe, expect, it } from 'vitest';
import { parseCookies } from '../api/_lib/auth';
import { coalesceSyncRows, filterNewSessions } from '../api/_lib/syncHelpers';
import { QuestionInputSchema } from '../src/shared/schemas';
import { parseTrackRow } from '../src/shared/sheetsCodec';
import { createEmptyOutbox, subtractOutbox } from '../src/lib/storage';
import type { NoteRow, ProgressRow, SessionRow } from '../src/shared/types';

describe('regression tests for code review findings', () => {
  it('parseCookies survives malformed percent-encoding without throwing', () => {
    expect(() => parseCookies('bad=%E0%A4%A; jih_session=tok.sig')).not.toThrow();
    expect(parseCookies('bad=%E0%A4%A; jih_session=tok.sig').jih_session).toBe('tok.sig');
  });

  it('parseTrackRow drops malformed pipeline_json shapes cleanly', () => {
    const missingFields = parseTrackRow([
      'kafka',
      'Kafka',
      'Apache Kafka',
      'Sub',
      'HIGH',
      '4',
      '',
      '{"source":"Order Service"}',
      'ACTIVE',
    ]);
    expect(missingFields?.pipeline).toBeUndefined();

    const badConsumers = parseTrackRow([
      'kafka',
      'Kafka',
      'Apache Kafka',
      'Sub',
      'HIGH',
      '4',
      '',
      '{"source":"A","topic":"B","consumers":"not-an-array"}',
      'ACTIVE',
    ]);
    expect(badConsumers?.pipeline).toBeUndefined();
  });

  it('coalesceSyncRows deduplicates duplicate itemKeys keeping newest updatedAt', () => {
    const older: ProgressRow = {
      itemKey: 'Q1',
      itemType: 'QUESTION',
      status: 'REVIEW',
      confidence: 2,
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 1,
      dueAt: '2026-12-30T00:00:00.000Z',
      lastReviewedAt: '2026-12-29T00:00:00.000Z',
      bookmarked: false,
      updatedAt: '2026-12-29T00:00:00.000Z',
    };
    const newer: ProgressRow = { ...older, confidence: 4, updatedAt: '2026-12-29T01:00:00.000Z' };
    const result = coalesceSyncRows([older, newer, older]);
    expect(result).toHaveLength(1);
    expect(result[0].confidence).toBe(4);
  });

  it('filterNewSessions drops already-persisted sessionIds and in-batch duplicates', () => {
    const s1: SessionRow = {
      sessionId: 's-1',
      itemKey: 'Q1',
      mode: 'MOCK',
      rating: '',
      durationSec: 10,
      selectedAnswers: [],
      isCorrect: null,
      notesSnapshot: '',
      createdAt: '2026-12-29T00:00:00.000Z',
    };
    const s2: SessionRow = { ...s1, sessionId: 's-2' };
    const out = filterNewSessions([s1, s2, s2], new Set(['s-1']));
    expect(out.map((s) => s.sessionId)).toEqual(['s-2']);
  });

  it('subtractOutbox preserves same-millisecond newer edits by object reference', () => {
    const ts = '2026-12-29T10:00:00.000Z';
    const noteFlushed: NoteRow = {
      itemKey: 'Q1',
      itemType: 'QUESTION',
      contentMarkdown: 'v1',
      checklist: [],
      updatedAt: ts,
    };
    const noteNewerSameMs: NoteRow = { ...noteFlushed, contentMarkdown: 'v2' };

    const flushed = { ...createEmptyOutbox(), notes: { Q1: noteFlushed } };
    const current = { ...createEmptyOutbox(), notes: { Q1: noteNewerSameMs } };
    const remaining = subtractOutbox(current, flushed);
    expect(remaining.notes.Q1?.contentMarkdown).toBe('v2');
  });

  it('QuestionInputSchema rejects duplicate option IDs and unknown correctAnswers', () => {
    const dupOpt = QuestionInputSchema.safeParse({
      questionId: 'MCQ-DUP',
      trackId: 'core-java',
      difficulty: 'EASY',
      questionType: 'SINGLE_CHOICE',
      question: 'Dup?',
      options: [
        { id: 'A', text: 'One' },
        { id: 'A', text: 'Two' },
      ],
      correctAnswers: ['A'],
    });
    expect(dupOpt.success).toBe(false);

    const badCorrect = QuestionInputSchema.safeParse({
      questionId: 'MCQ-BAD',
      trackId: 'core-java',
      difficulty: 'EASY',
      questionType: 'SINGLE_CHOICE',
      question: 'Bad?',
      options: [
        { id: 'A', text: 'One' },
        { id: 'B', text: 'Two' },
      ],
      correctAnswers: ['Z'],
    });
    expect(badCorrect.success).toBe(false);
  });
});
