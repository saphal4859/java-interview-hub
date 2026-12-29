import { describe, expect, it } from 'vitest';
import { SEED_CONCEPTS, SEED_TRACKS } from '../src/shared/curriculum';
import { SEED_QUESTIONS } from '../src/shared/seedQuestions';
import {
  SHEET_HEADERS,
  SHEET_TABS,
  computeStats,
  parseConceptRow,
  parseNoteRow,
  parseProgressRow,
  parseQuestionRow,
  parseSessionRow,
  parseTrackRow,
  pickNewerRecord,
  safeJsonParse,
  serializeConceptRow,
  serializeNoteRow,
  serializeProgressRow,
  serializeQuestionRow,
  serializeSessionRow,
  serializeTrackRow,
} from '../src/shared/sheetsCodec';
import type { NoteRow, ProgressRow, SessionRow } from '../src/shared/types';

describe('SHEET_HEADERS', () => {
  it('defines the 6 tabs with exact spec column counts', () => {
    expect(SHEET_TABS).toEqual(['Tracks', 'Concepts', 'Questions', 'Progress', 'Notes', 'Sessions']);
    expect(SHEET_HEADERS.Tracks).toHaveLength(9);
    expect(SHEET_HEADERS.Concepts).toHaveLength(8);
    expect(SHEET_HEADERS.Questions).toHaveLength(22);
    expect(SHEET_HEADERS.Progress).toHaveLength(11);
    expect(SHEET_HEADERS.Notes).toHaveLength(5);
    expect(SHEET_HEADERS.Sessions).toHaveLength(9);
  });
});

describe('row codec round-trips', () => {
  it('round-trips Track including Kafka pipeline JSON', () => {
    const kafka = SEED_TRACKS.find((t) => t.trackId === 'kafka')!;
    const row = serializeTrackRow(kafka);
    expect(row).toHaveLength(9);
    expect(parseTrackRow(row)).toEqual(kafka);
  });

  it('round-trips Concept', () => {
    const concept = SEED_CONCEPTS[0];
    const row = serializeConceptRow(concept);
    expect(row).toHaveLength(8);
    expect(parseConceptRow(row)).toEqual(concept);
  });

  it('round-trips Question including multiline markdown and JSON fields', () => {
    const q = SEED_QUESTIONS[0];
    const row = serializeQuestionRow(q);
    expect(row).toHaveLength(22);
    expect(parseQuestionRow(row)).toEqual(q);
  });

  it('round-trips ProgressRow booleans and numbers', () => {
    const p: ProgressRow = {
      itemKey: 'CJ-COL-001',
      itemType: 'QUESTION',
      status: 'REVIEW',
      confidence: 3,
      easeFactor: 2.5,
      intervalDays: 6,
      repetitions: 2,
      dueAt: '2026-12-30T10:00:00.000Z',
      lastReviewedAt: '2026-12-29T10:00:00.000Z',
      bookmarked: true,
      updatedAt: '2026-12-29T10:00:00.000Z',
    };
    const row = serializeProgressRow(p);
    expect(row).toHaveLength(11);
    expect(parseProgressRow(row)).toEqual(p);
  });

  it('round-trips NoteRow and SessionRow', () => {
    const n: NoteRow = {
      itemKey: 'CJ-COL-001',
      itemType: 'QUESTION',
      contentMarkdown: 'Line 1\nLine 2',
      checklist: [0, 2],
      updatedAt: '2026-12-29T10:00:00.000Z',
    };
    expect(parseNoteRow(serializeNoteRow(n))).toEqual(n);

    const s: SessionRow = {
      sessionId: 'sess-1',
      itemKey: 'CJ-COL-001',
      mode: 'MOCK',
      rating: 'GOOD',
      durationSec: 185,
      selectedAnswers: ['B'],
      isCorrect: true,
      notesSnapshot: 'Discussed cache stampede',
      createdAt: '2026-12-29T10:00:00.000Z',
    };
    expect(parseSessionRow(serializeSessionRow(s))).toEqual(s);
  });

  it('survives malformed JSON inside Sheet cells without throwing', () => {
    expect(safeJsonParse('{broken', [])).toEqual([]);
    expect(safeJsonParse('', ['fallback'])).toEqual(['fallback']);

    const badTrack = parseTrackRow([
      'kafka',
      'Kafka',
      'Apache Kafka',
      'Sub',
      'HIGH',
      '4',
      '',
      '{not-json',
      'ACTIVE',
    ]);
    expect(badTrack?.pipeline).toBeUndefined();

    const badQ = parseQuestionRow([
      'Q1',
      '',
      'core-java',
      'Collections',
      'EASY',
      'OPEN_ENDED',
      'Prompt?',
      '',
      '',
      '',
      '',
      'java',
      '{bad',
      '{bad',
      '{bad',
      '{bad',
      '{bad',
      '{bad',
      'BATCH',
      'ACTIVE',
      '2026-12-29T00:00:00.000Z',
      '2026-12-29T00:00:00.000Z',
    ]);
    expect(badQ?.followUps).toEqual([]);
    expect(badQ?.rubric).toEqual([]);
    expect(badQ?.options).toEqual([]);
    expect(badQ?.correctAnswers).toEqual([]);
    expect(badQ?.designStages).toEqual([]);
    expect(badQ?.tags).toEqual([]);

    const badNote = parseNoteRow(['Q1', 'QUESTION', 'note', '[bad', '2026-12-29T00:00:00.000Z']);
    expect(badNote?.checklist).toEqual([]);
  });
});

describe('pickNewerRecord', () => {
  it('applies newer or missing records and skips stale timestamps', () => {
    expect(pickNewerRecord(undefined, { updatedAt: '2026-12-29T10:00:00.000Z' })).toBe('APPLY');
    expect(
      pickNewerRecord(
        { updatedAt: '2026-12-29T11:00:00.000Z' },
        { updatedAt: '2026-12-29T10:00:00.000Z' },
      ),
    ).toBe('SKIP_STALE');
    expect(
      pickNewerRecord(
        { updatedAt: '2026-12-29T10:00:00.000Z' },
        { updatedAt: '2026-12-29T12:00:00.000Z' },
      ),
    ).toBe('APPLY');
  });
});

describe('computeStats', () => {
  it('computes streak, todayCount, dueCount, and 14-day window', () => {
    const now = new Date('2026-12-29T12:00:00.000Z');
    const sessions: SessionRow[] = [
      {
        sessionId: '1',
        itemKey: 'CJ-COL-001',
        mode: 'RECALL',
        rating: 'GOOD',
        durationSec: 60,
        selectedAnswers: [],
        isCorrect: null,
        notesSnapshot: '',
        createdAt: '2026-12-29T09:00:00.000Z',
      },
      {
        sessionId: '2',
        itemKey: 'SB-JPA-001',
        mode: 'RECALL',
        rating: 'EASY',
        durationSec: 40,
        selectedAnswers: [],
        isCorrect: null,
        notesSnapshot: '',
        createdAt: '2026-12-29T10:00:00.000Z',
      },
      {
        sessionId: '3',
        itemKey: 'CJ-COL-001',
        mode: 'RECALL',
        rating: 'GOOD',
        durationSec: 45,
        selectedAnswers: [],
        isCorrect: null,
        notesSnapshot: '',
        createdAt: '2026-12-28T15:00:00.000Z',
      },
      {
        sessionId: '4',
        itemKey: 'CJ-COL-001',
        mode: 'RECALL',
        rating: 'GOOD',
        durationSec: 45,
        selectedAnswers: [],
        isCorrect: null,
        notesSnapshot: '',
        createdAt: '2026-12-27T15:00:00.000Z',
      },
    ];
    const firstId = SEED_QUESTIONS[0].questionId;
    const progressMap: Record<string, ProgressRow> = {
      [firstId]: {
        itemKey: firstId,
        itemType: 'QUESTION',
        status: 'REVIEW',
        confidence: 3,
        easeFactor: 2.5,
        intervalDays: 6,
        repetitions: 2,
        dueAt: '2027-01-04T10:00:00.000Z',
        lastReviewedAt: '2026-12-29T10:00:00.000Z',
        bookmarked: false,
        updatedAt: '2026-12-29T10:00:00.000Z',
      },
    };
    const stats = computeStats(sessions, progressMap, SEED_QUESTIONS.slice(0, 3), now);
    expect(stats.todayCount).toBe(2);
    expect(stats.streak).toBe(3);
    expect(stats.dueCount).toBe(2);
    expect(stats.last14Days).toHaveLength(14);
    expect(stats.last14Days[13]).toEqual({ date: '2026-12-29', count: 2 });
  });
});
