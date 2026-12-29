import type { Concept, DesignStage, Question } from './types.js';

export const DEFAULT_DESIGN_STAGES: DesignStage[] = [
  {
    name: '1. Clarify',
    tip: 'Spend ~10% of time confirming functional goals, scale, latency targets, and non-goals.',
    points: [
      'Core user flows & API contract',
      'Read/write ratio & peak QPS estimate',
      'Consistency vs availability expectations',
    ],
  },
  {
    name: '2. Approach',
    tip: 'Lay out service boundaries, data model, sync vs async communication, and storage choices.',
    points: [
      'High-level architecture diagram / request flow',
      'Primary DB schema, partitioning key & caching strategy',
      'Async queues / event contracts (Kafka, outbox)',
    ],
  },
  {
    name: '3. Edge Cases',
    tip: 'Call out distributed failure modes proactively before the interviewer asks.',
    points: [
      'Duplicate requests & idempotency keys',
      'Partial failures, retries, DLQs & timeouts',
      'Hot keys, cache stampede, or split-brain scenarios',
    ],
  },
  {
    name: '4. Trade-offs',
    tip: 'Close strong by explaining why you picked this architecture over simpler alternatives.',
    points: [
      'Eventual consistency vs 2PC / locking latency',
      'SQL vs NoSQL or cache-aside vs write-through',
      'Operational complexity, observability & scaling path',
    ],
  },
];

export const DEFAULT_DSA_STAGES: DesignStage[] = [
  {
    name: '1. Brute Force',
    tip: 'State the simplest working solution first to prove you understand the problem and constraints.',
    points: [
      'Clarify input bounds, duplicates, negatives, nulls',
      'Walk through a tiny example aloud',
      'Give baseline time and space complexity',
    ],
  },
  {
    name: '2. Optimize',
    tip: 'Identify repeated work or wasted scans and match the right pattern (HashMap, Two Pointers, Sliding Window, etc.).',
    points: [
      'Explain the exact invariant or data structure',
      'Show why the bottleneck disappears',
    ],
  },
  {
    name: '3. Complexity',
    tip: 'Derive worst-case and average-case time & auxiliary space clearly.',
    points: ['Time complexity (with justification)', 'Extra space complexity'],
  },
  {
    name: '4. Clean Java Code',
    tip: 'Write readable, idiomatic Java with clear variable names and minimal nesting.',
    points: [
      'Guard clauses for empty/invalid inputs',
      'Standard library methods (`Map.getOrDefault`, `Deque`, etc.)',
    ],
  },
  {
    name: '5. Edge Cases',
    tip: 'Dry-run tricky inputs line by line before finishing.',
    points: ['Empty / single-element input', 'All duplicates / integer overflow', 'Boundary indices'],
  },
];

export function getStagesForItem(
  question: Question | undefined,
  concept: Concept | undefined,
): DesignStage[] {
  if (question && question.designStages.length > 0) return question.designStages;
  if (question?.questionType === 'DSA_PATTERN' || concept?.defaultMode === 'DSA') {
    return DEFAULT_DSA_STAGES;
  }
  return DEFAULT_DESIGN_STAGES;
}
