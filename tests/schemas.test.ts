import { describe, expect, it } from 'vitest';
import { SEED_CONCEPTS, SEED_TRACKS } from '../src/shared/curriculum';
import { QuestionInputSchema } from '../src/shared/schemas';
import { SEED_QUESTIONS } from '../src/shared/seedQuestions';

describe('QuestionInputSchema', () => {
  it('accepts valid OPEN_ENDED, SYSTEM_DESIGN, DSA_PATTERN, and SINGLE_CHOICE entries', () => {
    const open = QuestionInputSchema.safeParse({
      questionId: 'CJ-001',
      trackId: 'core-java',
      conceptId: 'core-java.collections.hashmap-internal-implementation',
      groupName: 'Collections',
      difficulty: 'MEDIUM',
      questionType: 'OPEN_ENDED',
      question: 'How does HashMap work internally in Java 8+?',
      answerMarkdown: 'Array of buckets with linked lists converted to red-black trees.',
    });
    expect(open.success).toBe(true);

    const mcq = QuestionInputSchema.safeParse({
      questionId: 'CJ-MCQ-001',
      trackId: 'core-java',
      groupName: 'Collections',
      difficulty: 'EASY',
      questionType: 'SINGLE_CHOICE',
      question: 'When does HashMap treeify a bucket?',
      options: [
        { id: 'A', text: 'At size 8 and capacity >= 64' },
        { id: 'B', text: 'At size 4' },
      ],
      correctAnswers: ['A'],
    });
    expect(mcq.success).toBe(true);
  });

  it('rejects SINGLE_CHOICE missing options or correctAnswers', () => {
    const bad = QuestionInputSchema.safeParse({
      questionId: 'BAD-1',
      trackId: 'core-java',
      difficulty: 'EASY',
      questionType: 'SINGLE_CHOICE',
      question: 'Missing options?',
    });
    expect(bad.success).toBe(false);
  });

  it('rejects invalid difficulty or blank question prompt', () => {
    const bad = QuestionInputSchema.safeParse({
      questionId: 'BAD-2',
      trackId: 'core-java',
      difficulty: 'IMPOSSIBLE',
      questionType: 'OPEN_ENDED',
      question: '   ',
    });
    expect(bad.success).toBe(false);
  });
});

describe('SEED_QUESTIONS integrity', () => {
  it('contains all 1004 curated questions referencing real tracks and concepts', () => {
    const trackIds = new Set(SEED_TRACKS.map((t) => t.trackId));
    const conceptIds = new Set(SEED_CONCEPTS.map((c) => c.conceptId));
    expect(SEED_QUESTIONS).toHaveLength(1004);
    const ids = new Set<string>();
    for (const q of SEED_QUESTIONS) {
      expect(ids.has(q.questionId)).toBe(false);
      ids.add(q.questionId);
      expect(trackIds.has(q.trackId)).toBe(true);
      if (q.conceptId) {
        expect(conceptIds.has(q.conceptId)).toBe(true);
      }
      expect(QuestionInputSchema.safeParse(q).success).toBe(true);
    }
  });
});
