import { isQuestionDue } from './sm2.js';
import type {
  CodeLang,
  Concept,
  ConceptStatus,
  DashboardStats,
  DefaultMode,
  DesignStage,
  Difficulty,
  FollowUpItem,
  ItemType,
  McqOption,
  NoteRow,
  PipelineDiagram,
  Priority,
  ProgressRow,
  Question,
  QuestionStatus,
  QuestionType,
  Rating,
  RecordStatus,
  SessionRow,
  StudyMode,
  Track,
} from './types.js';

export const SHEET_TABS = [
  'Tracks',
  'Concepts',
  'Questions',
  'Progress',
  'Notes',
  'Sessions',
] as const;

export type SheetTab = (typeof SHEET_TABS)[number];

export const SHEET_HEADERS: Record<SheetTab, readonly string[]> = {
  Tracks: [
    'track_id',
    'short_name',
    'title',
    'subtitle',
    'priority',
    'sort_order',
    'highlight',
    'pipeline_json',
    'status',
  ],
  Concepts: [
    'concept_id',
    'track_id',
    'group_name',
    'group_order',
    'item_order',
    'title',
    'default_mode',
    'status',
  ],
  Questions: [
    'question_id',
    'concept_id',
    'track_id',
    'group_name',
    'difficulty',
    'question_type',
    'question',
    'hint',
    'mental_model',
    'answer_markdown',
    'code_snippet',
    'code_lang',
    'follow_ups_json',
    'rubric_json',
    'options_json',
    'correct_answers_json',
    'design_stages_json',
    'tags_json',
    'source_batch',
    'status',
    'created_at',
    'updated_at',
  ],
  Progress: [
    'item_key',
    'item_type',
    'status',
    'confidence',
    'ease_factor',
    'interval_days',
    'repetitions',
    'due_at',
    'last_reviewed_at',
    'bookmarked',
    'updated_at',
  ],
  Notes: ['item_key', 'item_type', 'content_markdown', 'checklist_json', 'updated_at'],
  Sessions: [
    'session_id',
    'item_key',
    'mode',
    'rating',
    'duration_sec',
    'selected_answers_json',
    'is_correct',
    'notes_snapshot',
    'created_at',
  ],
};

export function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function str(v: unknown): string {
  return v == null ? '' : String(v);
}

function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function bool(v: unknown): boolean {
  if (typeof v === 'boolean') return v;
  return String(v).trim().toUpperCase() === 'TRUE';
}

export function serializeTrackRow(t: Track): string[] {
  return [
    t.trackId,
    t.shortName,
    t.title,
    t.subtitle,
    t.priority,
    String(t.sortOrder),
    t.highlight ?? '',
    t.pipeline ? JSON.stringify(t.pipeline) : '',
    t.status,
  ];
}

export function parseTrackRow(row: unknown[]): Track | null {
  const trackId = str(row[0]).trim();
  if (!trackId) return null;
  const highlight = str(row[6]);
  const rawPipeline = safeJsonParse<unknown>(str(row[7]), undefined);
  const pipeline =
    rawPipeline &&
    typeof rawPipeline === 'object' &&
    typeof (rawPipeline as PipelineDiagram).source === 'string' &&
    typeof (rawPipeline as PipelineDiagram).topic === 'string' &&
    Array.isArray((rawPipeline as PipelineDiagram).consumers) &&
    (rawPipeline as PipelineDiagram).consumers.every((c: unknown) => typeof c === 'string')
      ? (rawPipeline as PipelineDiagram)
      : undefined;
  return {
    trackId,
    shortName: str(row[1]),
    title: str(row[2]),
    subtitle: str(row[3]),
    priority: (str(row[4]).toUpperCase() === 'HIGH' ? 'HIGH' : 'HIGHEST') as Priority,
    sortOrder: num(row[5], 0),
    ...(highlight ? { highlight } : {}),
    ...(pipeline ? { pipeline } : {}),
    status: (str(row[8]).toUpperCase() || 'ACTIVE') as RecordStatus,
  };
}

export function serializeConceptRow(c: Concept): string[] {
  return [
    c.conceptId,
    c.trackId,
    c.groupName,
    String(c.groupOrder),
    String(c.itemOrder),
    c.title,
    c.defaultMode,
    c.status,
  ];
}

export function parseConceptRow(row: unknown[]): Concept | null {
  const conceptId = str(row[0]).trim();
  if (!conceptId) return null;
  return {
    conceptId,
    trackId: str(row[1]).trim(),
    groupName: str(row[2]),
    groupOrder: num(row[3], 1),
    itemOrder: num(row[4], 1),
    title: str(row[5]),
    defaultMode: (str(row[6]).toUpperCase() || 'STUDY') as DefaultMode,
    status: (str(row[7]).toUpperCase() || 'ACTIVE') as RecordStatus,
  };
}

export function serializeQuestionRow(q: Question): string[] {
  return [
    q.questionId,
    q.conceptId,
    q.trackId,
    q.groupName,
    q.difficulty,
    q.questionType,
    q.question,
    q.hint,
    q.mentalModel,
    q.answerMarkdown,
    q.codeSnippet,
    q.codeLang,
    JSON.stringify(q.followUps ?? []),
    JSON.stringify(q.rubric ?? []),
    JSON.stringify(q.options ?? []),
    JSON.stringify(q.correctAnswers ?? []),
    JSON.stringify(q.designStages ?? []),
    JSON.stringify(q.tags ?? []),
    q.sourceBatch,
    q.status,
    q.createdAt,
    q.updatedAt,
  ];
}

export function parseQuestionRow(row: unknown[]): Question | null {
  const questionId = str(row[0]).trim();
  if (!questionId) return null;
  const followUps = safeJsonParse<FollowUpItem[]>(str(row[12]), []);
  const rubric = safeJsonParse<string[]>(str(row[13]), []);
  const options = safeJsonParse<McqOption[]>(str(row[14]), []);
  const correctAnswers = safeJsonParse<string[]>(str(row[15]), []);
  const designStages = safeJsonParse<DesignStage[]>(str(row[16]), []);
  const tags = safeJsonParse<string[]>(str(row[17]), []);

  return {
    questionId,
    conceptId: str(row[1]).trim(),
    trackId: str(row[2]).trim(),
    groupName: str(row[3]),
    difficulty: (str(row[4]).toUpperCase() || 'MEDIUM') as Difficulty,
    questionType: (str(row[5]).toUpperCase() || 'OPEN_ENDED') as QuestionType,
    question: str(row[6]),
    hint: str(row[7]),
    mentalModel: str(row[8]),
    answerMarkdown: str(row[9]),
    codeSnippet: str(row[10]),
    codeLang: (str(row[11]).toLowerCase() || 'java') as CodeLang,
    followUps: Array.isArray(followUps) ? followUps : [],
    rubric: Array.isArray(rubric) ? rubric : [],
    options: Array.isArray(options) ? options : [],
    correctAnswers: Array.isArray(correctAnswers) ? correctAnswers : [],
    designStages: Array.isArray(designStages) ? designStages : [],
    tags: Array.isArray(tags) ? tags : [],
    sourceBatch: str(row[18]),
    status: (str(row[19]).toUpperCase() || 'ACTIVE') as RecordStatus,
    createdAt: str(row[20]),
    updatedAt: str(row[21]),
  };
}

export function serializeProgressRow(p: ProgressRow): string[] {
  return [
    p.itemKey,
    p.itemType,
    p.status,
    String(p.confidence),
    String(p.easeFactor),
    String(p.intervalDays),
    String(p.repetitions),
    p.dueAt,
    p.lastReviewedAt,
    p.bookmarked ? 'TRUE' : 'FALSE',
    p.updatedAt,
  ];
}

export function parseProgressRow(row: unknown[]): ProgressRow | null {
  const itemKey = str(row[0]).trim();
  if (!itemKey) return null;
  return {
    itemKey,
    itemType: (str(row[1]).toUpperCase() === 'CONCEPT' ? 'CONCEPT' : 'QUESTION') as ItemType,
    status: (str(row[2]).toUpperCase() || 'NEW') as ConceptStatus | QuestionStatus,
    confidence: num(row[3], 0),
    easeFactor: num(row[4], 2.5),
    intervalDays: num(row[5], 0),
    repetitions: num(row[6], 0),
    dueAt: str(row[7]),
    lastReviewedAt: str(row[8]),
    bookmarked: bool(row[9]),
    updatedAt: str(row[10]),
  };
}

export function serializeNoteRow(n: NoteRow): string[] {
  return [
    n.itemKey,
    n.itemType,
    n.contentMarkdown,
    JSON.stringify(n.checklist ?? []),
    n.updatedAt,
  ];
}

export function parseNoteRow(row: unknown[]): NoteRow | null {
  const itemKey = str(row[0]).trim();
  if (!itemKey) return null;
  const checklist = safeJsonParse<number[]>(str(row[3]), []);
  return {
    itemKey,
    itemType: (str(row[1]).toUpperCase() === 'CONCEPT' ? 'CONCEPT' : 'QUESTION') as ItemType,
    contentMarkdown: str(row[2]),
    checklist: Array.isArray(checklist) ? checklist : [],
    updatedAt: str(row[4]),
  };
}

export function serializeSessionRow(s: SessionRow): string[] {
  return [
    s.sessionId,
    s.itemKey,
    s.mode,
    s.rating,
    String(s.durationSec),
    JSON.stringify(s.selectedAnswers ?? []),
    s.isCorrect === null ? '' : s.isCorrect ? 'TRUE' : 'FALSE',
    s.notesSnapshot,
    s.createdAt,
  ];
}

export function parseSessionRow(row: unknown[]): SessionRow | null {
  const sessionId = str(row[0]).trim();
  if (!sessionId) return null;
  const selected = safeJsonParse<string[]>(str(row[5]), []);
  const rawCorrect = str(row[6]).trim().toUpperCase();
  const isCorrect = rawCorrect === '' ? null : rawCorrect === 'TRUE';
  return {
    sessionId,
    itemKey: str(row[1]).trim(),
    mode: (str(row[2]).toUpperCase() || 'STUDY') as StudyMode,
    rating: (str(row[3]).toUpperCase() || '') as Rating | '',
    durationSec: num(row[4], 0),
    selectedAnswers: Array.isArray(selected) ? selected : [],
    isCorrect,
    notesSnapshot: str(row[7]),
    createdAt: str(row[8]),
  };
}

export function pickNewerRecord<T extends { updatedAt: string }>(
  existing: T | undefined,
  incoming: T,
): 'APPLY' | 'SKIP_STALE' {
  if (!existing || !existing.updatedAt) return 'APPLY';
  const existingMs = Date.parse(existing.updatedAt);
  const incomingMs = Date.parse(incoming.updatedAt);
  if (Number.isNaN(existingMs)) return 'APPLY';
  if (Number.isNaN(incomingMs)) return 'SKIP_STALE';
  return incomingMs >= existingMs ? 'APPLY' : 'SKIP_STALE';
}

function toUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function computeStats(
  sessions: SessionRow[],
  progressMap: Record<string, ProgressRow>,
  questions: Question[],
  now: Date = new Date(),
): DashboardStats {
  const dayCounts = new Map<string, number>();
  for (const s of sessions) {
    const dt = new Date(s.createdAt);
    if (Number.isNaN(dt.getTime())) continue;
    const key = toUtcDateKey(dt);
    dayCounts.set(key, (dayCounts.get(key) ?? 0) + 1);
  }

  const last14Days = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    d.setUTCDate(d.getUTCDate() - (13 - idx));
    const date = toUtcDateKey(d);
    return { date, count: dayCounts.get(date) ?? 0 };
  });

  const todayKey = toUtcDateKey(now);
  const todayCount = dayCounts.get(todayKey) ?? 0;

  let streak = 0;
  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (!dayCounts.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  while (dayCounts.has(toUtcDateKey(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  const nowMs = now.getTime();
  const activeQuestions = questions.filter((q) => q.status === 'ACTIVE');
  const dueCount = activeQuestions.filter((q) => isQuestionDue(progressMap[q.questionId], nowMs)).length;

  return {
    streak,
    todayCount,
    dueCount,
    last14Days,
  };
}
