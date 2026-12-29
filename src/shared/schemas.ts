import { z } from 'zod';

export const DifficultySchema = z.enum(['EASY', 'MEDIUM', 'HARD']);
export const QuestionTypeSchema = z.enum([
  'OPEN_ENDED',
  'SINGLE_CHOICE',
  'MULTI_CHOICE',
  'SYSTEM_DESIGN',
  'DSA_PATTERN',
]);
export const CodeLangSchema = z.enum(['java', 'sql', 'yaml', 'json', 'bash', 'text']);
export const RecordStatusSchema = z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']);
export const ItemTypeSchema = z.enum(['CONCEPT', 'QUESTION']);
export const RatingSchema = z.enum(['AGAIN', 'HARD', 'GOOD', 'EASY']);
export const StudyModeSchema = z.enum(['STUDY', 'RECALL', 'QUIZ', 'MOCK']);

export const FollowUpItemSchema = z.object({
  q: z.string().min(1),
  a: z.string().min(1),
});

export const McqOptionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
});

export const DesignStageSchema = z.object({
  name: z.string().min(1),
  tip: z.string().default(''),
  points: z.array(z.string()).default([]),
});

export const QuestionInputSchema = z
  .object({
    questionId: z.string().trim().min(1, 'questionId is required'),
    conceptId: z.string().trim().default(''),
    trackId: z.string().trim().min(1, 'trackId is required'),
    groupName: z.string().trim().default(''),
    difficulty: DifficultySchema,
    questionType: QuestionTypeSchema,
    question: z.string().trim().min(1, 'question prompt is required'),
    hint: z.string().default(''),
    mentalModel: z.string().default(''),
    answerMarkdown: z.string().default(''),
    codeSnippet: z.string().default(''),
    codeLang: CodeLangSchema.default('java'),
    followUps: z.array(FollowUpItemSchema).default([]),
    rubric: z.array(z.string()).default([]),
    options: z.array(McqOptionSchema).default([]),
    correctAnswers: z.array(z.string()).default([]),
    designStages: z.array(DesignStageSchema).default([]),
    tags: z.array(z.string()).default([]),
    sourceBatch: z.string().default('IMPORT'),
    status: RecordStatusSchema.default('ACTIVE'),
  })
  .superRefine((val, ctx) => {
    if (val.questionType === 'SINGLE_CHOICE' || val.questionType === 'MULTI_CHOICE') {
      if (val.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'MCQ questions require at least 2 options',
        });
      }
      const optionIds = new Set<string>();
      for (const opt of val.options) {
        if (optionIds.has(opt.id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['options'],
            message: `Duplicate option id "${opt.id}"`,
          });
        }
        optionIds.add(opt.id);
      }
      if (val.correctAnswers.length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['correctAnswers'],
          message: 'MCQ questions require at least 1 correct answer id',
        });
      }
      for (const ans of val.correctAnswers) {
        if (optionIds.size > 0 && !optionIds.has(ans)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['correctAnswers'],
            message: `Correct answer "${ans}" does not match any option id`,
          });
        }
      }
    }
  });

export type QuestionInput = z.infer<typeof QuestionInputSchema>;

export const ProgressRowSchema = z.object({
  itemKey: z.string().min(1),
  itemType: ItemTypeSchema,
  status: z.enum(['TODO', 'LEARNING', 'MASTERED', 'NEW', 'REVIEW']),
  confidence: z.number().int().min(0).max(4),
  easeFactor: z.number().min(1.0).max(10),
  intervalDays: z.number().int().min(0),
  repetitions: z.number().int().min(0),
  dueAt: z.string(),
  lastReviewedAt: z.string(),
  bookmarked: z.boolean(),
  updatedAt: z.string().min(1),
});

export const NoteRowSchema = z.object({
  itemKey: z.string().min(1),
  itemType: ItemTypeSchema,
  contentMarkdown: z.string(),
  checklist: z.array(z.number().int().min(0)),
  updatedAt: z.string().min(1),
});

export const SessionRowSchema = z.object({
  sessionId: z.string().min(1),
  itemKey: z.string().min(1),
  mode: StudyModeSchema,
  rating: z.union([RatingSchema, z.literal('')]),
  durationSec: z.number().int().min(0),
  selectedAnswers: z.array(z.string()),
  isCorrect: z.boolean().nullable(),
  notesSnapshot: z.string(),
  createdAt: z.string().min(1),
});

export const SyncPayloadSchema = z.object({
  progress: z.array(ProgressRowSchema).optional(),
  notes: z.array(NoteRowSchema).optional(),
  sessions: z.array(SessionRowSchema).optional(),
});

export const ImportPayloadSchema = z.object({
  questions: z.array(z.unknown()),
  dryRun: z.boolean().optional().default(false),
  mode: z.enum(['skip', 'upsert']).optional().default('skip'),
});

export const AuthPayloadSchema = z.object({
  key: z.string().min(1),
});
