import { describe, expect, it } from 'vitest';
import { SEED_CONCEPTS, SEED_TRACKS } from '../src/shared/curriculum';
import { makeConceptId, slugify } from '../src/shared/slug';

describe('slug helpers', () => {
  it('collapses punctuation and parentheses cleanly', () => {
    expect(slugify('equals() and hashCode()')).toBe('equals-and-hashcode');
    expect(slugify('ROW_NUMBER, RANK, and DENSE_RANK')).toBe('row-number-rank-and-dense-rank');
    expect(slugify('map() vs flatMap()')).toBe('map-vs-flatmap');
  });

  it('builds deterministic 3-segment concept IDs', () => {
    expect(makeConceptId('core-java', 'Collections', 'HashMap internal implementation')).toBe(
      'core-java.collections.hashmap-internal-implementation',
    );
  });
});

describe('curriculum manifest', () => {
  it('contains the exact 9 tracks in order', () => {
    expect(SEED_TRACKS).toHaveLength(9);
    expect(SEED_TRACKS.map((t) => t.trackId)).toEqual([
      'core-java',
      'concurrency',
      'spring',
      'microservices',
      'kafka',
      'redis',
      'sql',
      'dsa',
      'system-design',
    ]);
  });

  it('contains all 281 concepts with exact per-track counts', () => {
    expect(SEED_CONCEPTS).toHaveLength(281);
    const counts = SEED_CONCEPTS.reduce<Record<string, number>>((acc, c) => {
      acc[c.trackId] = (acc[c.trackId] ?? 0) + 1;
      return acc;
    }, {});
    expect(counts).toEqual({
      'core-java': 35,
      concurrency: 40,
      spring: 46,
      microservices: 30,
      kafka: 24,
      redis: 22,
      sql: 25,
      dsa: 17,
      'system-design': 42,
    });
  });

  it('assigns strictly unique slug conceptIds matching track.group.item format', () => {
    const ids = SEED_CONCEPTS.map((c) => c.conceptId);
    expect(new Set(ids).size).toBe(281);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+){2}$/);
    }
  });

  it('assigns default learning modes per spec', () => {
    const modeCounts = SEED_CONCEPTS.reduce<Record<string, number>>((acc, c) => {
      acc[c.defaultMode] = (acc[c.defaultMode] ?? 0) + 1;
      return acc;
    }, {});
    expect(modeCounts).toEqual({
      DESIGN: 22,
      DSA: 17,
      STUDY: 242,
    });
    const dsaAll = SEED_CONCEPTS.filter((c) => c.trackId === 'dsa');
    expect(dsaAll.every((c) => c.defaultMode === 'DSA')).toBe(true);
    const msPractice = SEED_CONCEPTS.filter(
      (c) => c.trackId === 'microservices' && c.groupName === 'Practical architecture exercises',
    );
    expect(msPractice).toHaveLength(5);
    expect(msPractice.every((c) => c.defaultMode === 'DESIGN')).toBe(true);
  });

  it('preserves Kafka pipeline, SQL highlight, and DSA highlight', () => {
    const kafka = SEED_TRACKS.find((t) => t.trackId === 'kafka');
    expect(kafka?.pipeline).toEqual({
      source: 'Order Service',
      topic: 'Kafka · Order Topic',
      consumers: ['Payment Service', 'Inventory Service', 'Notification Service'],
    });
    const sql = SEED_TRACKS.find((t) => t.trackId === 'sql');
    expect(sql?.highlight).toBe('Focus on PostgreSQL for hands-on practice.');
    const dsa = SEED_TRACKS.find((t) => t.trackId === 'dsa');
    expect(dsa?.highlight).toBe(
      'You have already covered Two Sum, Contains Duplicate, Valid Anagram, Group Anagrams, and Top K Frequent Elements. Next: Product of Array Except Self.',
    );
  });
});
