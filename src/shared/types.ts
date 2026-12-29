export type Priority = 'HIGHEST' | 'HIGH';
export type DefaultMode = 'STUDY' | 'RECALL' | 'DESIGN' | 'DSA';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type QuestionType =
  | 'OPEN_ENDED'
  | 'SINGLE_CHOICE'
  | 'MULTI_CHOICE'
  | 'SYSTEM_DESIGN'
  | 'DSA_PATTERN';
export type ConceptStatus = 'TODO' | 'LEARNING' | 'MASTERED';
export type QuestionStatus = 'NEW' | 'REVIEW' | 'MASTERED';
export type Rating = 'AGAIN' | 'HARD' | 'GOOD' | 'EASY';
export type StudyMode = 'STUDY' | 'RECALL' | 'QUIZ' | 'MOCK';
export type RecordStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
export type ItemType = 'CONCEPT' | 'QUESTION';
export type CodeLang = 'java' | 'sql' | 'yaml' | 'json' | 'bash' | 'text';

export interface PipelineDiagram {
  source: string;
  topic: string;
  consumers: string[];
}

export interface FollowUpItem {
  q: string;
  a: string;
}

export interface McqOption {
  id: string;
  text: string;
}

export interface DesignStage {
  name: string;
  tip: string;
  points: string[];
}

export interface Track {
  trackId: string;
  shortName: string;
  title: string;
  subtitle: string;
  priority: Priority;
  sortOrder: number;
  highlight?: string;
  pipeline?: PipelineDiagram;
  status: RecordStatus;
}

export interface Concept {
  conceptId: string;
  trackId: string;
  groupName: string;
  groupOrder: number;
  itemOrder: number;
  title: string;
  defaultMode: DefaultMode;
  status: RecordStatus;
}

export interface Question {
  questionId: string;
  conceptId: string;
  trackId: string;
  groupName: string;
  difficulty: Difficulty;
  questionType: QuestionType;
  question: string;
  hint: string;
  mentalModel: string;
  answerMarkdown: string;
  codeSnippet: string;
  codeLang: CodeLang;
  followUps: FollowUpItem[];
  rubric: string[];
  options: McqOption[];
  correctAnswers: string[];
  designStages: DesignStage[];
  tags: string[];
  sourceBatch: string;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressRow {
  itemKey: string;
  itemType: ItemType;
  status: ConceptStatus | QuestionStatus;
  confidence: number;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: string;
  lastReviewedAt: string;
  bookmarked: boolean;
  updatedAt: string;
}

export interface NoteRow {
  itemKey: string;
  itemType: ItemType;
  contentMarkdown: string;
  checklist: number[];
  updatedAt: string;
}

export interface SessionRow {
  sessionId: string;
  itemKey: string;
  mode: StudyMode;
  rating: Rating | '';
  durationSec: number;
  selectedAnswers: string[];
  isCorrect: boolean | null;
  notesSnapshot: string;
  createdAt: string;
}

export interface DailyActivity {
  date: string;
  count: number;
}

export interface DashboardStats {
  streak: number;
  todayCount: number;
  dueCount: number;
  last14Days: DailyActivity[];
}

export interface BootstrapPayload {
  tracks: Track[];
  concepts: Concept[];
  questions: Question[];
  progress: ProgressRow[];
  notes: NoteRow[];
  recentSessions: SessionRow[];
  stats: DashboardStats;
  syncedAt: string;
}

export interface SyncPayload {
  progress?: ProgressRow[];
  notes?: NoteRow[];
  sessions?: SessionRow[];
}

export interface SyncResponse {
  applied: {
    progress: number;
    notes: number;
    sessions: number;
  };
  skippedStale: {
    progress: string[];
    notes: string[];
  };
  syncedAt: string;
}

export interface ImportErrorItem {
  index: number;
  questionId?: string;
  message: string;
}

export interface ImportResult {
  valid: number;
  errors: ImportErrorItem[];
  inserted: number;
  updated: number;
  skipped: number;
}

export interface HealthResponse {
  configured: boolean;
  authRequired: boolean;
  authenticated: boolean;
  version: string;
}
