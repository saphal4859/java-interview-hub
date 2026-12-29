import type { Question } from '../types.js';

const TS = '2026-12-29T05:30:00.000Z';

/**
 * High-signal cards for the remaining 9 Core Java fundamentals concepts
 * plus 1 starter card per other track so every track feels alive immediately.
 */
export const STARTER_AND_FUNDAMENTAL_QUESTIONS: Question[] = [
  {
    questionId: 'CJ-FND-004',
    conceptId: 'core-java.java-fundamentals.string-stringbuilder-and-stringbuffer',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Compare `String`, `StringBuilder`, and `StringBuffer` — and explain the String Pool.',
    hint: 'Hit mutability, thread safety, loop performance, and why literals share Heap memory.',
    mentalModel:
      'Think of `String` as a sealed envelope (immutable and safely shared in the String Pool), `StringBuilder` as a fast single-threaded scratchpad, and `StringBuffer` as the same scratchpad with a lock on every write.',
    answerMarkdown: [
      '- **`String`:** Immutable. Literals live in the **String Pool** (on the Heap since Java 7) so `"java"` written twice shares one object — which also makes `hashCode()` safe to cache in `HashMap`.',
      '- **`StringBuilder`:** Mutable, **not thread-safe**, best choice when building strings inside a loop.',
      '- **`StringBuffer`:** Mutable, **thread-safe** (`synchronized` methods), slightly slower; rarely needed today.',
    ].join('\n'),
    codeSnippet: `String a = "java";
String b = "java";
String c = new String("java");
System.out.println(a == b);      // true  (same String Pool reference)
System.out.println(a == c);      // false (new Heap object)
System.out.println(a.equals(c)); // true  (same text)`,
    codeLang: 'java',
    followUps: [
      {
        q: 'Why was `String` designed to be immutable in Java?',
        a: 'String Pool memory sharing, thread safety, cached `hashCode()` for fast map lookups, and security (file paths, URLs, and SQL strings can’t mutate after validation).',
      },
    ],
    rubric: ['Compares mutability & thread safety across all 3', 'Explains String Pool + == vs equals()'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['String', 'Memory'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'CJ-FND-005',
    conceptId: 'core-java.java-fundamentals.immutable-classes',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you design a truly immutable class in Java — especially with mutable fields like `List`?',
    hint: 'Cover `final` class, `private final` fields, AND defensive copies on BOTH input and output.',
    mentalModel:
      'Making fields `private final` isn’t enough if a field points to a mutable `List`. I make the class `final`, remove all setters, and defensively copy mutable objects both going **into** the constructor and coming **out** of getters.',
    answerMarkdown: [
      '1. Mark the class **`final`** so subclasses can’t override getters to return changing values.',
      '2. Make all fields **`private final`** with **no setters**.',
      '3. Copy mutable arguments in the constructor (`List.copyOf(tags)`).',
      '4. Return unmodifiable/copied values from getters.',
      '5. **Java 16+ tip:** `record` saves boilerplate, but is only *shallowly* immutable — still call `List.copyOf()` in the compact constructor!',
    ].join('\n'),
    codeSnippet: `public final class AuditEvent {
    private final String actor;
    private final List<String> tags;

    public AuditEvent(String actor, List<String> tags) {
        this.actor = Objects.requireNonNull(actor);
        this.tags = List.copyOf(tags); // Defensive unmodifiable copy
    }
    public List<String> getTags() { return tags; }
}`,
    codeLang: 'java',
    followUps: [],
    rubric: ['final class + private final fields + no setters', 'Defensive copies on both input and output'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Immutability', 'Java17'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'CJ-FND-006',
    conceptId: 'core-java.java-fundamentals.equals-and-hashcode',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain the `equals()` and `hashCode()` contract and what breaks if you override only one.',
    hint: '`hashCode()` picks the bucket; `equals()` confirms the exact match inside it.',
    mentalModel:
      '`hashCode()` picks the bucket street, and `equals()` knocks on the right door. If two equal objects have different hash codes, a `HashMap` looks on the wrong street and says "not found"!',
    answerMarkdown: [
      '- **Contract:** If `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` **must** be `true` (the reverse isn’t required — collisions are legal).',
      '- **Override `equals()` only:** Equal keys land in different buckets → `map.get(key2)` returns `null` and `HashSet` stores duplicates.',
      '- **Override `hashCode()` only:** Both keys land in the same bucket, then `equals()` falls back to `==` → still returns `false`.',
    ].join('\n'),
    codeSnippet: `@Override
public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof UserKey other)) return false;
    return Objects.equals(tenantId, other.tenantId)
        && Objects.equals(userId, other.userId);
}
@Override
public int hashCode() { return Objects.hash(tenantId, userId); }`,
    codeLang: 'java',
    followUps: [
      {
        q: 'Why is putting a mutable field in `hashCode()` risky?',
        a: 'If you mutate it after inserting the key into a `HashMap`, the object stays in the old bucket and becomes unreachable via `get()`.',
      },
    ],
    rubric: ['States one-way contract', 'Explains exact HashMap failure when only one is overridden'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['HashMap', 'Contract'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'CJ-FND-007',
    conceptId: 'core-java.java-fundamentals.object-class-methods',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which methods live on `java.lang.Object`, and why are `wait()`/`notify()` there instead of on `Thread`?',
    hint: 'Every object owns an intrinsic monitor lock.',
    mentalModel:
      '`Object` provides the baseline every Java object needs — including its built-in monitor lock. Threads coordinate by waiting on a *shared lock object*, which is why `wait()` and `notify()` belong on `Object`, not `Thread`.',
    answerMarkdown: [
      '- **Identity & debug:** `equals()`, `hashCode()`, `toString()`, `getClass()`.',
      '- **Thread coordination:** `wait()` (3 overloads), `notify()`, `notifyAll()`.',
      '- **Legacy:** `clone()` and deprecated `finalize()` (always use `try-with-resources` instead).',
    ].join('\n'),
    codeSnippet: `synchronized (queue) {
    while (queue.isEmpty()) queue.wait(); // Always use while() against spurious wakeups
    queue.notifyAll();
}`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Lists core Object methods', 'Explains intrinsic monitor lock reason'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Object', 'Concurrency'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'CJ-FND-008',
    conceptId: 'core-java.java-fundamentals.wrapper-classes-and-autoboxing',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does `Integer a = 127, b = 127, c = 128, d = 128; System.out.println((a == b) + " " + (c == d));` print?',
    hint: 'Remember `Integer.valueOf()` caches `-128..127`.',
    mentalModel:
      'It prints **`true false`**. Autoboxing uses `Integer.valueOf()`, which caches values from `-128` to `127` so `a` and `b` share the exact same object, whereas `128` allocates two separate objects. Always compare wrappers with `.equals()`.',
    answerMarkdown: 'Also watch for hidden `NullPointerException` when unboxing a `null` wrapper from a database row!',
    codeSnippet: `Integer a = 127, b = 127; // Cached (-128..127)
Integer c = 128, d = 128; // New objects on Heap
System.out.println((a == b) + " " + (c == d)); // true false`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Knows -128..127 IntegerCache', 'Uses .equals() for wrappers'],
    options: [
      { id: 'A', text: 'true true' },
      { id: 'B', text: 'false false' },
      { id: 'C', text: 'true false' },
      { id: 'D', text: 'false true' },
    ],
    correctAnswers: ['C'],
    designStages: [],
    tags: ['Autoboxing', 'Gotcha'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'CJ-FND-009',
    conceptId: 'core-java.java-fundamentals.exception-handling',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain Java’s exception hierarchy and how `try-with-resources` protects your primary exception.',
    hint: 'Cover `Error` vs `Exception`, `AutoCloseable`, and suppressed exceptions.',
    mentalModel:
      '`Throwable` splits into `Error` (serious JVM trouble you shouldn’t catch) and `Exception` (recoverable app issues). `try-with-resources` closes resources automatically in reverse order and preserves your main exception if `close()` also throws.',
    answerMarkdown: [
      '- **`try-with-resources`:** Works with any `AutoCloseable` — attaches secondary close failures via `getSuppressed()` instead of hiding the real error.',
      '- **Never `return` inside `finally`:** It silently swallows exceptions thrown inside `try`!',
      '- **Spring Boot tip:** Map domain exceptions centrally using `@RestControllerAdvice`.',
    ].join('\n'),
    codeSnippet: `try (var conn = dataSource.getConnection();
     var ps = conn.prepareStatement("SELECT 1")) {
    ps.executeQuery();
} // Closes ps first, then conn`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Separates Error vs Exception', 'Mentions AutoCloseable & suppressed exceptions'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Exceptions', 'Fundamentals'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'CJ-FND-010',
    conceptId: 'core-java.java-fundamentals.checked-vs-unchecked-exceptions',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between checked and unchecked exceptions — and what’s the Spring `@Transactional` trap?',
    hint: 'Default rollback only fires on `RuntimeException` and `Error`!',
    mentalModel:
      'Checked exceptions must be caught or declared at compile time; unchecked (`RuntimeException`) do not. The classic Spring interview trap is that **`@Transactional` does NOT roll back on checked exceptions by default** — you need `rollbackFor = Exception.class`.',
    answerMarkdown: [
      '- **Checked:** `IOException`, `SQLException` — good for recoverable external failures.',
      '- **Unchecked:** `IllegalArgumentException`, custom domain exceptions — cleaner with Streams/lambdas.',
      '- **Fix for `@Transactional`:** Add `@Transactional(rollbackFor = Exception.class)` or throw unchecked domain exceptions.',
    ].join('\n'),
    codeSnippet: `@Transactional(rollbackFor = Exception.class)
public void chargeOrder(OrderCmd cmd) throws GatewayException {
    ledger.debit(cmd.amount());
    gateway.charge(cmd); // Rolls back DB even on checked GatewayException
}`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Compile-time vs runtime enforcement', 'Spring @Transactional rollback trap & fix'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Exceptions', 'Spring', 'Transactions'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'CJ-FND-011',
    conceptId: 'core-java.java-fundamentals.generics',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain Java Generics, type erasure, and the PECS rule (`? extends` vs `? super`).',
    hint: 'Producer Extends, Consumer Super.',
    mentalModel:
      'Generics verify types at compile time and then erase them in bytecode for backward compatibility. To remember wildcards, I use **PECS** — Producer Extends (safe to read), Consumer Super (safe to write).',
    answerMarkdown: [
      '- **Type erasure:** Because `T` disappears at runtime, `new T()` and `instanceof List<String>` aren’t allowed.',
      '- **Invariance:** `List<Integer>` is **not** a subtype of `List<Number>`.',
      '- **`? extends T` (Producer):** Safe to **read** as `T`; cannot add items.',
      '- **`? super T` (Consumer):** Safe to **add** `T`; reads come back as `Object`.',
    ].join('\n'),
    codeSnippet: `public static <T> void copy(List<? extends T> src, List<? super T> dest) {
    for (T item : src) dest.add(item); // src produces, dest consumes
}`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Type erasure + runtime consequence', 'PECS rule applied accurately'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Generics', 'PECS'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  {
    questionId: 'CJ-FND-012',
    conceptId: 'core-java.java-fundamentals.java-collections-framework',
    trackId: 'core-java',
    groupName: 'Java fundamentals',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Sketch the Java Collections Framework hierarchy and explain why `Map` doesn’t extend `Collection`.',
    hint: 'Single-element containers vs key→value pairs.',
    mentalModel:
      '`Collection` holds single elements (`List`, `Set`, `Queue`/`Deque`), whereas `Map` holds key-value pairs — so methods like `add(E)` don’t fit. Instead, `Map` exposes collection views via `keySet()`, `values()`, and `entrySet()`.',
    answerMarkdown: [
      '- **`List<E>`:** Ordered, allows duplicates (`ArrayList`, `LinkedList`).',
      '- **`Set<E>`:** Unique elements (`HashSet`, `LinkedHashSet`, `TreeSet`).',
      '- **`Queue<E>` / `Deque<E>`:** FIFO / stack / priority (`ArrayDeque`, `PriorityQueue`).',
      '- **`Map<K, V>` (separate):** Key-value pairs (`HashMap`, `LinkedHashMap`, `TreeMap`, `ConcurrentHashMap`).',
    ].join('\n'),
    codeSnippet: `Set<String> keys = map.keySet();
Collection<Order> vals = map.values();
Set<Map.Entry<String, Order>> entries = map.entrySet();`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Lists List/Set/Queue vs Map', 'Explains why Map sits outside Collection'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Collections', 'Fundamentals'],
    sourceBatch: 'CJ-FND-CORE-V2',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
  // One starter deep card per remaining track
  {
    questionId: 'CJ-COL-001',
    conceptId: 'core-java.collections.hashmap-internal-implementation',
    trackId: 'core-java',
    groupName: 'Collections',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashMap` work internally in Java 8+ (collisions, treeification, resizing)?',
    hint: 'Cover capacity 16, load factor 0.75, bit spreading, and both treeify thresholds (8 & 64).',
    mentalModel:
      'Think of `HashMap` as a power-of-2 array of buckets. It spreads your key’s hash bits to pick a bucket; if too many keys collide in one bucket, Java 8 upgrades that linked list into a Red-Black Tree for `O(log n)` lookup instead of `O(n)`.',
    answerMarkdown: [
      '- Starts at capacity `16` with load factor `0.75` (resizes at `12` entries by doubling capacity).',
      '- Computes `(h = key.hashCode()) ^ (h >>> 16)` and picks bucket index with `(n - 1) & hash`.',
      '- **Treeification:** Converts a bucket to a Red-Black Tree when **bucket size ≥ 8 AND table capacity ≥ 64** (shrinks back at `6`).',
    ].join('\n'),
    codeSnippet: `static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}
int index = (n - 1) & hash;`,
    codeLang: 'java',
    followUps: [
      {
        q: 'Why must capacity be a power of 2?',
        a: 'So `(n - 1) & hash` works as a fast bitwise modulo with uniform bucket distribution.',
      },
    ],
    rubric: ['Power-of-2 array + 0.75 load factor', 'Both treeify thresholds (8 & 64)'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['HashMap', 'Collections'],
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
    question: 'What is the Hibernate N+1 problem and how do you fix it cleanly in Spring Data JPA?',
    hint: '1 parent query + N lazy child queries — and mention the pagination pitfall!',
    mentalModel:
      'You run 1 query to load a list of orders, and then while looping through them Hibernate quietly fires 1 extra query *per order* for its items — turning 1 database round-trip into `1 + N`.',
    answerMarkdown: [
      '- **`JOIN FETCH` / `@EntityGraph`:** Load parent + child rows in a single SQL query.',
      '- **`@BatchSize(size = 50)`:** Ideal when **paginating** — collapses `N` queries into `N/50` `WHERE id IN (...)` queries.',
      '- **Pitfall:** Combining collection `JOIN FETCH` with `Pageable` forces Hibernate to paginate **in memory** (`HHH90003004`).',
    ].join('\n'),
    codeSnippet: `@EntityGraph(attributePaths = {"items"})
@Query("SELECT o FROM Order o WHERE o.status = :status")
List<Order> findWithItemsByStatus(@Param("status") OrderStatus status);`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Explains 1 + N queries', 'Names JOIN FETCH, @EntityGraph, and @BatchSize', 'Warns on pagination'],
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
    question: 'What problem does the Transactional Outbox pattern solve when saving to PostgreSQL and publishing to Kafka?',
    hint: 'Think about dual-write crashes between DB commit and broker publish.',
    mentalModel:
      'Never talk to two separate systems and hope both succeed. Write your business row **and** an `outbox` event row inside the **same local DB transaction**, then let a relay worker or Debezium publish it to Kafka asynchronously.',
    answerMarkdown: 'Because relays give **at-least-once** delivery, consumers still need to be **idempotent**.',
    codeSnippet: `INSERT INTO orders (id, status) VALUES ('ord_1', 'CREATED');
INSERT INTO outbox (id, event_type, payload) VALUES ('evt_1', 'OrderCreated', '{"id":"ord_1"}');`,
    codeLang: 'sql',
    followUps: [],
    rubric: ['Identifies dual-write inconsistency', 'Explains atomic local commit + async relay'],
    options: [
      { id: 'A', text: 'Replaces Kafka partitions for higher throughput' },
      { id: 'B', text: 'Eliminates the dual-write inconsistency between database commits and event publishing' },
      { id: 'C', text: 'Guarantees zero network latency between microservices' },
      { id: 'D', text: 'Encrypts event payloads automatically' },
    ],
    correctAnswers: ['B'],
    designStages: [],
    tags: ['Microservices', 'Outbox', 'Kafka'],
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
    question: 'A Kafka topic has 4 partitions and one consumer group has 6 running consumers. How many actively read messages?',
    hint: 'Within one consumer group, each partition belongs to exactly one consumer.',
    mentalModel:
      'Think of partitions as checkout lanes and consumers as cashiers. One cashier can watch multiple lanes, but two cashiers in the same group never share the same lane — so **4 read and 2 wait idle** as failover standbys.',
    answerMarkdown: 'To utilize all 6 consumers, you must increase the topic’s partition count (or put them in separate consumer groups).',
    codeSnippet: `kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group payment-service`,
    codeLang: 'bash',
    followUps: [],
    rubric: ['4 active, 2 idle standbys'],
    options: [
      { id: 'A', text: 'All 6 share the 4 partitions' },
      { id: 'B', text: '4 read (1 partition each) and 2 stay idle' },
      { id: 'C', text: 'Only 1 leader reads for the group' },
      { id: 'D', text: 'Kafka throws an exception' },
    ],
    correctAnswers: ['B'],
    designStages: [],
    tags: ['Kafka', 'ConsumerGroups'],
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
    question: 'Explain cache stampede vs cache penetration vs cache avalanche, and one fix for each.',
    hint: 'Hot key expiry vs missing keys vs mass expiry.',
    mentalModel:
      'All three hammer your database when Redis fails to absorb reads — they only differ in *why* Redis missed: one hot key expired (stampede), requested keys don’t exist anywhere (penetration), or tons of keys expired together (avalanche).',
    answerMarkdown: [
      '- **Stampede:** 1 hot key expires → *Fix:* mutex/single-flight lock or early refresh.',
      '- **Penetration:** Missing IDs skip cache every time → *Fix:* cache short-lived null markers or a Bloom filter.',
      '- **Avalanche:** Mass expiry hits DB at once → *Fix:* random TTL jitter + circuit breakers.',
    ].join('\n'),
    codeSnippet: `Duration ttl = Duration.ofMinutes(30).plusSeconds(ThreadLocalRandom.current().nextInt(0, 300));
redisTemplate.opsForValue().set(key, value, ttl);`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Distinguishes all 3 failure modes + 1 fix each'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Redis', 'Caching'],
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
    question: 'How does MVCC in PostgreSQL let readers avoid blocking writers?',
    hint: 'Row versioning (`xmin`/`xmax`) + snapshots + `VACUUM`.',
    mentalModel:
      'Instead of overwriting a row in place and locking everyone out, PostgreSQL writes a **new version** of the row and lets each transaction read the snapshot from when it started — so readers never block writers.',
    answerMarkdown: [
      '- Hidden columns `xmin` and `xmax` mark which transactions created/retired each tuple version.',
      '- **Trade-off:** Old dead tuples stay on disk until **`VACUUM` / autovacuum** cleans them up.',
    ].join('\n'),
    codeSnippet: `SELECT xmin, xmax, id, status FROM orders WHERE id = 42;`,
    codeLang: 'sql',
    followUps: [],
    rubric: ['Mentions row versions & snapshot visibility', 'Mentions dead tuples & VACUUM'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['PostgreSQL', 'MVCC'],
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
    hint: 'Prefix product from the left × suffix product from the right.',
    mentalModel:
      'For any index `i`, the answer is just `(everything to its left) × (everything to its right)`. I fill the output array with prefix products left-to-right, then sweep right-to-left multiplying by a single running suffix variable — `O(n)` time and `O(1)` extra space.',
    answerMarkdown: [
      '- **Brute force:** Nested loops (`O(n²)`).',
      '- **Optimized:** 2 linear passes, zero division, handles single and multiple zeros naturally.',
    ].join('\n'),
    codeSnippet: `public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] res = new int[n];
    int prefix = 1;
    for (int i = 0; i < n; i++) { res[i] = prefix; prefix *= nums[i]; }
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) { res[i] *= suffix; suffix *= nums[i]; }
    return res;
}`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Brute force -> prefix/suffix O(n)', 'Handles zero edge cases'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Arrays', 'DSA'],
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
    hint: '100:1 read-heavy, Base62 IDs, Redis cache, 301 vs 302.',
    mentalModel:
      'This is an ultra read-heavy key-value service (~40 writes/sec vs ~4,000 reads/sec). Generate collision-free Base62 slugs from a distributed counter, cache hot mappings in Redis, and explicitly discuss the `301` (caching) vs `302` (analytics) trade-off.',
    answerMarkdown: [
      '- **7-char Base62** yields ~3.5 trillion unique codes.',
      '- **Storage:** `(short_code PK, long_url, user_id, expires_at)` backed by Redis cache-aside.',
      '- **301 vs 302:** `301` lets browsers cache redirects; `302` hits your servers so you can track click analytics.',
    ].join('\n'),
    codeSnippet: `private static final String BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
String toBase62(long id) {
    StringBuilder sb = new StringBuilder();
    while (id > 0) { sb.append(BASE62.charAt((int) (id % 62))); id /= 62; }
    return sb.reverse().toString();
}`,
    codeLang: 'java',
    followUps: [],
    rubric: ['Scale math + Base62', 'Redis caching', '301 vs 302 trade-off'],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['HLD', 'URLShortener'],
    sourceBatch: 'STARTER-SAMPLE',
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
  },
];
