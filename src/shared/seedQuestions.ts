import type { Question } from './types.js';

const TS = '2026-12-29T00:00:00.000Z';

export const SEED_QUESTIONS: Question[] = [
  {
    questionId: 'CJ-COL-001',
    conceptId: 'core-java.collections.hashmap-internal-implementation',
    trackId: 'core-java',
    groupName: 'Collections',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain how HashMap works internally in Java 8+, including collision handling and resizing.',
    hint: 'Walk through hash spreading, bucket array indexing, treeification thresholds, and load factor.',
    mentalModel:
      'Think of HashMap as an array of labeled drawers (buckets). A key’s hash picks the drawer; if too many keys land in the same drawer, Java switches that drawer from a linked list to a balanced red-black tree for fast lookup.',
    answerMarkdown: [
      '- **Backing array:** `Node<K,V>[] table`, default initial capacity `16`, load factor `0.75` (resizes at `12` entries by doubling capacity).',
      '- **Hashing:** Calls `key.hashCode()` and spreads upper bits (`h ^ (h >>> 16)`) to reduce collisions on small tables, then computes bucket index with `(n - 1) & hash`.',
      '- **Collisions (Java 8+):** Entries chain in a linked list. Once a bucket hits `TREEIFY_THRESHOLD = 8` **and** table capacity is at least `MIN_TREEIFY_CAPACITY = 64`, it converts to a Red-Black Tree (`O(log n)` lookup instead of `O(n)`). It shrinks back at `6`.',
      '- **Equality check:** On lookup, Java checks `hash` first, then `==` or `equals()`. Always override `equals()` and `hashCode()` together for custom keys.',
    ].join('\n'),
    codeSnippet: `static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}

// Bucket index when table.length is always a power of 2
int index = (n - 1) & hash;`,
    codeLang: 'java',
    followUps: [
      {
        q: 'Why must table capacity be a power of 2?',
        a: 'So `(n - 1) & hash` works as a fast bitwise modulo and keeps bucket distribution uniform across resize steps.',
      },
      {
        q: 'Why is HashMap not thread-safe?',
        a: 'Concurrent writes can cause lost updates, corrupted counts, or inconsistent visibility. Use `ConcurrentHashMap` for concurrent access.',
      },
    ],
    rubric: [
      'Mentions power-of-2 capacity, load factor 0.75, and bit spreading',
      'States both treeify conditions: bucket size >= 8 AND capacity >= 64',
      'Explains equals()/hashCode() contract for lookups',
    ],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['HashMap', 'Collections', 'Internals'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'SB-JPA-001',
    conceptId: 'spring.spring-data-jpa-hibernate.n-1-problem',
    trackId: 'spring',
    groupName: 'Spring Data JPA / Hibernate',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the Hibernate N+1 query problem and how do you fix it cleanly in Spring Data JPA?',
    hint: 'Compare what SQL executes when fetching a list of parent entities and iterating over a lazy collection.',
    mentalModel:
      'You ask the database for 1 list of orders, then Hibernate quietly runs 1 extra query *per order* to fetch its items — turning 1 round-trip into 1 + N.',
    answerMarkdown: [
      '- **Cause:** Fetching `N` parent rows (1 query) and then accessing a lazy `@OneToMany` or `@ManyToOne` association inside a loop triggers `N` additional `SELECT` statements.',
      '- **Fix 1 — `JOIN FETCH`:** Load parent and child rows in a single SQL join using JPQL.',
      '- **Fix 2 — `@EntityGraph`:** Declaratively specify fetch attributes on repository methods without writing custom JPQL.',
      '- **Fix 3 — Batch fetching:** `@BatchSize(size = 50)` or `hibernate.default_batch_fetch_size` turns `N` queries into `N/50` `WHERE id IN (...)` queries — ideal when paginating!',
      '- **Pitfall:** Combining `JOIN FETCH` on collections with `Pageable` forces Hibernate to paginate **in memory** (`HHH90003004`).',
    ].join('\n'),
    codeSnippet: `@EntityGraph(attributePaths = {"items"})
@Query("SELECT o FROM Order o WHERE o.status = :status")
List<Order> findWithItemsByStatus(@Param("status") OrderStatus status);`,
    codeLang: 'java',
    followUps: [
      {
        q: 'How do you fix N+1 when you also need database-level pagination?',
        a: 'Fetch paginated parent IDs first, then fetch the entities with `JOIN FETCH` using `WHERE o.id IN :ids` — or use `@BatchSize`.',
      },
    ],
    rubric: [
      'Clearly explains 1 parent query + N child queries',
      'Names at least two fixes (JOIN FETCH, @EntityGraph, @BatchSize)',
      'Calls out the collection JOIN FETCH + pagination warning',
    ],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['JPA', 'Hibernate', 'Performance'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'MS-RES-001',
    conceptId: 'microservices.resilience-and-distributed-data.outbox-pattern',
    trackId: 'microservices',
    groupName: 'Resilience and distributed data',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question:
      'Your Order Service commits a new order to PostgreSQL and then publishes `OrderCreated` to Kafka. What problem does the Transactional Outbox pattern solve?',
    hint: 'Think about what happens if the database commit succeeds and the broker call fails (or vice versa).',
    mentalModel:
      'Never talk to two separate systems (DB + Kafka) and hope both succeed. Write the business row and the event row in the **same** local DB transaction, then relay it asynchronously.',
    answerMarkdown:
      'The **dual-write problem**: saving to PostgreSQL and publishing to Kafka cannot share a single atomic commit without fragile 2PC. By storing the event in an `outbox` table inside the same DB transaction, a relay (polling worker or Debezium CDC) reliably publishes it with **at-least-once** delivery — paired with idempotent consumers.',
    codeSnippet: `-- Same local PostgreSQL transaction:
INSERT INTO orders (id, status) VALUES ('ord_1', 'CREATED');
INSERT INTO outbox (id, aggregate_id, event_type, payload, published)
VALUES ('evt_1', 'ord_1', 'OrderCreated', '{"id":"ord_1"}', false);`,
    codeLang: 'sql',
    followUps: [
      {
        q: 'Why must downstream consumers still be idempotent?',
        a: 'If the relay publishes to Kafka and crashes before marking the outbox row published, it will re-send the event on restart.',
      },
    ],
    rubric: [
      'Identifies the dual-write failure mode between DB and broker',
      'Explains atomic local commit + async relay (polling or CDC)',
      'Notes idempotent consumer requirement',
    ],
    options: [
      { id: 'A', text: 'Replaces Kafka partitions for higher throughput' },
      { id: 'B', text: 'Eliminates the dual-write inconsistency between database commits and event publishing' },
      { id: 'C', text: 'Guarantees zero network latency between microservices' },
      { id: 'D', text: 'Encrypts event payloads automatically before storage' },
    ],
    correctAnswers: ['B'],
    designStages: [],
    tags: ['Microservices', 'Outbox', 'Kafka', 'Transactions'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'KFK-CORE-001',
    conceptId: 'kafka.architecture-and-core-concepts.consumer-groups',
    trackId: 'kafka',
    groupName: 'Architecture and core concepts',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question:
      'A Kafka topic has 4 partitions and a single consumer group has 6 running consumer instances. How many consumers actively read messages?',
    hint: 'Within one consumer group, a single partition can only be assigned to one consumer at a time.',
    mentalModel:
      'Partitions are checkout lanes; consumers in one group are cashiers. One cashier can watch multiple lanes, but two cashiers in the same group never share the same lane.',
    answerMarkdown:
      'At most **4** consumers are active (1 partition each), and **2 remain idle** as hot standbys. To scale beyond 4 active consumers, you must increase the topic’s partition count (or use multiple independent consumer groups for different services).',
    codeSnippet: `# Check partition lag and consumer assignments
kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group payment-service`,
    codeLang: 'bash',
    followUps: [
      {
        q: 'What happens if one of the 4 active consumers crashes?',
        a: 'A consumer group rebalance reassigns its partition to one of the idle consumers.',
      },
    ],
    rubric: [
      'States max active consumers equals partition count (4)',
      'Explains idle consumers act as failover standbys',
    ],
    options: [
      { id: 'A', text: 'All 6 share the 4 partitions concurrently' },
      { id: 'B', text: '4 consumers read (1 partition each) and 2 stay idle' },
      { id: 'C', text: 'Only 1 leader consumer reads and forwards to the rest' },
      { id: 'D', text: 'Kafka throws a PartitionAssignmentException on startup' },
    ],
    correctAnswers: ['B'],
    designStages: [],
    tags: ['Kafka', 'Consumer Groups', 'Partitions'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'RDS-PAT-001',
    conceptId: 'redis.data-and-caching-patterns.cache-stampede',
    trackId: 'redis',
    groupName: 'Data and caching patterns',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain cache stampede vs cache penetration vs cache avalanche, and one mitigation for each.',
    hint: 'Distinguish between: one hot key expiring, keys that never exist, and many keys expiring together.',
    mentalModel:
      'All three hammer your database when Redis fails to absorb reads — they just differ in *why* Redis missed.',
    answerMarkdown: [
      '- **Cache Stampede (Thundering Herd):** One ultra-hot key expires and thousands of concurrent requests miss and recompute it simultaneously. *Fix:* mutex/distributed lock (only one thread rebuilds) or request coalescing / probabilistic early refresh.',
      '- **Cache Penetration:** Requests query IDs that **do not exist** in Redis *or* the DB, bypassing cache every time. *Fix:* cache short-lived null/empty markers or put a Bloom Filter in front.',
      '- **Cache Avalanche:** Huge batches of keys expire at the exact same moment (or Redis restarts), flooding the DB. *Fix:* add random TTL jitter (e.g., `baseTtl + random(0..300s)`), multi-level local caching, and circuit breakers.',
    ].join('\n'),
    codeSnippet: `// Add jitter so keys loaded during a batch job don't expire together
Duration ttl = Duration.ofMinutes(30)
    .plusSeconds(ThreadLocalRandom.current().nextInt(0, 300));
redisTemplate.opsForValue().set(key, value, ttl);`,
    codeLang: 'java',
    followUps: [],
    rubric: [
      'Separates hot-key expiry (stampede), missing-key lookups (penetration), and mass expiry (avalanche)',
      'Gives one concrete mitigation for each',
    ],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Redis', 'Caching', 'Production'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'SQL-INT-001',
    conceptId: 'sql.database-internals.mvcc',
    trackId: 'sql',
    groupName: 'Database internals',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does MVCC in PostgreSQL let readers avoid blocking writers (and vice versa)?',
    hint: 'Think about row versioning (`xmin` / `xmax`) and snapshot visibility instead of overwriting rows in place.',
    mentalModel:
      'Instead of erasing a row and locking everyone out, PostgreSQL appends a new version of the row and lets each transaction read the snapshot that existed when it started.',
    answerMarkdown: [
      '- Each row version (tuple) carries hidden system columns like `xmin` (creating transaction ID) and `xmax` (deleting/updating transaction ID).',
      '- `UPDATE` creates a **new** tuple version rather than mutating the old one in place; readers compare tuple metadata against their transaction snapshot.',
      '- **Result:** Readers never block writers and writers never block readers (only write-write conflicts on the same row lock).',
      '- **Trade-off:** Dead tuples accumulate over time, requiring **`VACUUM` / autovacuum** to reclaim space and prevent transaction ID wraparound.',
    ].join('\n'),
    codeSnippet: `SELECT xmin, xmax, id, status
FROM orders
WHERE id = 42;`,
    codeLang: 'sql',
    followUps: [
      {
        q: 'Why can table bloat happen under heavy UPDATE traffic in PostgreSQL?',
        a: 'Because every UPDATE creates a dead tuple; if autovacuum falls behind or long-running transactions hold old snapshots open, space cannot be reused.',
      },
    ],
    rubric: [
      'Mentions row versions with xmin/xmax snapshot visibility',
      'Explains readers do not block writers',
      'Calls out dead tuples and VACUUM trade-off',
    ],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['PostgreSQL', 'MVCC', 'Internals'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'DSA-ARR-001',
    conceptId: 'dsa.pattern-practice-targets.arrays-strings-15-problems',
    trackId: 'dsa',
    groupName: 'Pattern practice targets',
    difficulty: 'MEDIUM',
    questionType: 'DSA_PATTERN',
    question: 'Product of Array Except Self (LeetCode 238) — solve in O(n) time without division.',
    hint: 'Every index `i` only needs two numbers: the product of everything left of `i`, and everything right of `i`.',
    mentalModel:
      'Sweep left-to-right to store prefix products directly inside the output array, then sweep right-to-left multiplying by a running suffix product.',
    answerMarkdown: [
      '- **Brute force:** For each index `i`, loop over all `j != i` (`O(n²)` time, `O(1)` extra space).',
      '- **Optimized prefix + suffix:** First pass writes `res[i] = product(nums[0..i-1])`. Second pass multiplies `res[i]` by a single running `rightProduct` variable.',
      '- **Complexity:** `O(n)` time, `O(1)` auxiliary space (excluding the returned output array).',
      '- **Edge cases:** One zero (only that index gets non-zero product), two or more zeros (all zeros), negative numbers, length 2.',
    ].join('\n'),
    codeSnippet: `public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] res = new int[n];
    int prefix = 1;
    for (int i = 0; i < n; i++) {
        res[i] = prefix;
        prefix *= nums[i];
    }
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) {
        res[i] *= suffix;
        suffix *= nums[i];
    }
    return res;
}`,
    codeLang: 'java',
    followUps: [
      {
        q: 'Why can’t you just multiply all elements and divide by nums[i]?',
        a: 'Zeros cause division-by-zero errors, and the problem explicitly forbids division.',
      },
    ],
    rubric: [
      'States brute force before optimizing',
      'Uses prefix pass + right-to-left suffix accumulator in O(1) extra space',
      'Handles single-zero and multi-zero edge cases',
    ],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Arrays', 'Prefix Sum', 'DSA'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'SD-HLD-001',
    conceptId: 'system-design.hld-design-practice.design-a-url-shortener',
    trackId: 'system-design',
    groupName: 'HLD design practice',
    difficulty: 'MEDIUM',
    questionType: 'SYSTEM_DESIGN',
    question: 'Design a scalable URL Shortener (like bit.ly) supporting 100M new URLs/month and 10B redirects/month.',
    hint: 'Clarify read/write ratio (100:1!), short-code generation without collisions, redirect code (301 vs 302), and caching.',
    mentalModel:
      'A URL shortener is an extremely read-heavy key-value store: generate a unique Base62 code on write, cache hot slugs in Redis, and return HTTP 301/302 quickly on read.',
    answerMarkdown: [
      '- **Scale:** ~40 writes/sec, ~4,000 reads/sec (100:1 read-heavy). 7-char Base62 yields `62^7 ≈ 3.5 trillion` unique slugs.',
      '- **ID generation:** Pre-allocated counter ranges (ZooKeeper/Redis/DB sequence) encoded in Base62 — guarantees zero collisions without retry loops.',
      '- **Storage & Cache:** Partitioned key-value/PostgreSQL table `(short_code PK, long_url, user_id, expires_at)`. Hot redirects served from Redis cache-aside with TTL.',
      '- **301 vs 302:** `301 Moved Permanently` lets browsers cache and reduces server load; `302 Found` routes through your server so you can capture click analytics.',
    ].join('\n'),
    codeSnippet: `// Base62 encoding turns a unique numeric ID into a short slug
private static final String ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
String toBase62(long id) {
    StringBuilder sb = new StringBuilder();
    while (id > 0) {
        sb.append(ALPHABET.charAt((int) (id % 62)));
        id /= 62;
    }
    return sb.reverse().toString();
}`,
    codeLang: 'java',
    followUps: [
      {
        q: 'How do you handle custom aliases and rate limiting?',
        a: 'Enforce a unique constraint on `short_code` for custom slugs (reject collisions with 409 Conflict) and apply a Redis token-bucket limiter per API key/IP.',
      },
    ],
    rubric: [
      'Clarifies read-heavy ratio and capacity math',
      'Explains collision-free Base62 ID generation',
      'Addresses 301 vs 302 trade-off for caching vs analytics',
      'Includes Redis caching and rate limiting / abuse protection',
    ],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['HLD', 'URL Shortener', 'Caching', 'Base62'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
];
