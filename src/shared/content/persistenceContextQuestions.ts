import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-PC-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.persistence-context';

function q(
  partial: Omit<
    Question,
    | 'conceptId'
    | 'trackId'
    | 'groupName'
    | 'sourceBatch'
    | 'status'
    | 'createdAt'
    | 'updatedAt'
    | 'options'
    | 'correctAnswers'
    | 'designStages'
    | 'followUps'
    | 'rubric'
    | 'tags'
    | 'codeSnippet'
    | 'codeLang'
    | 'hint'
    | 'mentalModel'
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
    hint?: string;
    mentalModel?: string;
    followUps?: Question['followUps'];
    rubric?: string[];
    tags?: string[];
    options?: Question['options'];
    correctAnswers?: string[];
  },
): Question {
  return {
    conceptId: CONCEPT,
    trackId: 'spring',
    groupName: 'Spring Data JPA / Hibernate',
    codeSnippet: '',
    codeLang: 'java',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const PERSISTENCE_CONTEXT_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-PC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Persistence Context** in JPA/Hibernate?',
    answerMarkdown: `### Foundation: The Transaction's In-Memory Shopping Cart

The **Persistence Context** is an in-memory map (\`Map<EntityKey, EntityInstance>\`) managed by \`EntityManager\` that tracks every **Managed** entity during a transaction.

It gives you **4 superpowers** automatically:
1. **Identity guarantee**: Loading ID \`10\` twice returns the **exact same Java object (\`==\`)**.
2. **First-level cache**: Second \`findById(10)\` skips the database completely.
3. **Dirty checking**: Tracks field changes and generates \`UPDATE\` SQL on commit.
4. **Write-behind**: Batches SQL and sends it at flush/commit time.`,
    codeSnippet: `@Transactional
void demo() {
    User a = userRepo.findById(10L).orElseThrow(); // hits DB (1 SELECT)
    User b = userRepo.findById(10L).orElseThrow(); // served from Persistence Context (0 SQL!)
    System.out.println(a == b); // true! Exact same Java reference!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'Foundation'],
  }),
  q({
    questionId: 'JPA-PC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the relationship between `EntityManager`, `Session`, and Persistence Context?',
    answerMarkdown: `### JPA Standard vs Hibernate Implementation

- **\`EntityManager\`** (JPA interface) — the API you interact with.
- **\`Session\`** (Hibernate class) — Hibernate's implementation of \`EntityManager\`.
- **Persistence Context** — the internal state/cache living **inside** that \`EntityManager\` / \`Session\`.`,
    codeSnippet: `EntityManager em -> Hibernate SessionImpl -> PersistenceContext (L1 cache + action queue)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'Foundation'],
  }),
  q({
    questionId: 'JPA-PC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between **Transaction-scoped** and **Extended** Persistence Context?',
    answerMarkdown: `### Lifetime of the Context

- **Transaction-scoped** (default in Spring Boot via \`@PersistenceContext\`): Created when \`@Transactional\` begins, **closed when the transaction commits/rolls back**. Thread-safe proxy per request!
- **Extended** (\`PersistenceContextType.EXTENDED\`): Spans **multiple transactions** until explicitly closed. Mostly used in stateful desktop/Jakarta EE apps, rarely in stateless REST APIs.`,
    codeSnippet: `// Default in Spring Boot: Transaction-scoped
@PersistenceContext
private EntityManager em; // safe proxy bound to current thread's transaction!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is `EntityManager` thread-safe? Why can we safely inject it into a singleton Spring `@Service`?',
    answerMarkdown: `### Shared Proxy, Thread-Local Target

- A **real** \`EntityManager\` is **NOT thread-safe**.
- Spring injects a **thread-safe dynamic proxy** (\`SharedEntityManagerCreator\`) that delegates every call to the **current thread's** transaction-bound \`EntityManager\` stored in \`TransactionSynchronizationManager\`.`,
    codeSnippet: `// Singleton @Service is called by 100 concurrent threads safely:
// Thread 1 -> proxy -> Thread 1's EntityManager (Tx 1)
// Thread 2 -> proxy -> Thread 2's EntityManager (Tx 2)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside a single `@Transactional` method, what does `repo.findById(1L).get() == repo.findById(1L).get()` evaluate to?',
    options: [
      { id: 'A', text: 'false — two separate SELECT queries create two objects' },
      { id: 'B', text: 'true — the Persistence Context guarantees one Java instance per DB row' },
      { id: 'C', text: 'Throws NonUniqueResultException' },
      { id: 'D', text: 'Depends on whether equals() is overridden' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Identity Map Pattern

The Persistence Context maintains a map keyed by \`(EntityClass, PrimaryKey)\`. Repeated lookups inside the same context return the **exact same Java object reference (\`==\`)** without querying the DB again.`,
    codeSnippet: `User u1 = repo.findById(1L).orElseThrow(); // SELECT
User u2 = repo.findById(1L).orElseThrow(); // cache hit (0 SQL)
// u1 == u2 is TRUE`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'MCQ'],
  }),
  q({
    questionId: 'JPA-PC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Write-Behind** (Transactional Write-Behind) in the Persistence Context?',
    answerMarkdown: `### Delaying SQL Until Necessary

Instead of firing SQL on every setter or \`persist()\`, Hibernate records operations in an **Action Queue** inside the Persistence Context and executes them together at **flush/commit time**.

**Benefits:**
- Multiple edits to the same entity merge into **one** \`UPDATE\`.
- Enables **JDBC batching** for inserts/updates.
- Keeps database row locks held for the **shortest** possible time.`,
    codeSnippet: `@Transactional
void updateUser(Long id) {
    User u = repo.findById(id).orElseThrow();
    u.setFirstName("A");
    u.setLastName("B");
    u.setPhone("999");
    // Sends ONE UPDATE at commit, NOT three!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the two `FlushModeType` values in JPA (`AUTO` vs `COMMIT`)?',
    answerMarkdown: `### Controlling When Hibernate Flushes

- **\`FlushModeType.AUTO\`** (default): Flushes **before commit** AND **before running JPQL/HQL queries** that might read stale data from the same table.
- **\`FlushModeType.COMMIT\`**: Flushes **only on transaction commit** — queries won't trigger a flush (slightly faster, but queries may miss your uncommitted in-memory edits!).`,
    codeSnippet: `em.setFlushMode(FlushModeType.COMMIT); // skip auto-flush before queries (careful!)`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Open Session In View (OSIV)** (`spring.jpa.open-in-view`), and why do senior engineers usually disable it?',
    answerMarkdown: `### Keeping the DB Connection Open During JSON Rendering

Spring Boot enables \`spring.jpa.open-in-view=true\` **by default**! It keeps the Persistence Context (and often the DB connection) open **all the way through the Controller and JSON serialization**.

**Why teams disable it (\`false\`):**
- Hides **N+1** and lazy-loading bugs in controllers instead of catching them in tests.
- Holds scarce HikariCP **DB connections** open while waiting for slow clients/external HTTP calls — killing throughput under load!`,
    codeSnippet: `# Recommended in production microservices:
spring:
  jpa:
    open-in-view: false`,
    codeLang: 'yaml',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does a JPQL query (`findByEmail(...)`) STILL execute a SQL `SELECT` even if the entity is already inside the Persistence Context?',
    answerMarkdown: `### Queries Go to the DB First

- Only **primary-key lookups** (\`findById()\`) check the first-level cache **before** hitting the DB.
- A JPQL query like \`findByEmail("a@x.com")\` **always hits the DB**, because Hibernate cannot know whether another row matches.
- **However**, when mapping the returned rows, if ID \`10\` is **already** in the Persistence Context, Hibernate **discards the DB row's fields** and returns your **existing Managed Java object** (preserving uncommitted edits)!`,
    codeSnippet: `User u = userRepo.findById(10L).orElseThrow();
u.setName("Dirty Name");
// Runs SELECT * FROM users WHERE email = ?, but returns 'u' with "Dirty Name"!
User found = userRepo.findByEmail(u.getEmail()).orElseThrow();
// u == found is TRUE!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `em.contains(entity)` work, and what does it return for each lifecycle state?',
    answerMarkdown: `### Checking If an Entity Is Managed

- **Managed** -> \`true\`
- **Transient** -> \`false\`
- **Detached** -> \`false\`
- **Removed** -> \`false\``,
    codeSnippet: `boolean isManaged = em.contains(order);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `@Transactional(readOnly = true)` optimize the Persistence Context in Hibernate?',
    answerMarkdown: `### Zero Snapshot Overhead

For normal write transactions, Hibernate keeps a **snapshot copy** of every loaded entity's fields in memory so it can diff them during dirty checking.

With \`readOnly = true\`:
- Hibernate sets flush mode to **\`MANUAL\`** — skips dirty checking snapshots completely!
- Uses **less memory and CPU** on large read queries.
- Signals the JDBC driver / database router to use a **read replica**.`,
    codeSnippet: `@Transactional(readOnly = true)
public List<OrderDto> listOrders() {
    // No dirty-checking snapshots created, no auto-flush!
    return orderRepo.findAll().stream().map(OrderDto::from).toList();
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the Hibernate **Action Queue** inside the Persistence Context, and what exact order does it execute SQL on flush?',
    answerMarkdown: `### Fixed Flush Execution Order

1. **Orphan removals / entity insertions** (\`INSERT\`)
2. **Entity updates** (\`UPDATE\`)
3. **Collection removals / updates / insertions**
4. **Entity deletions** (\`DELETE\`)

Knowing this explains why calling \`delete()\` followed by \`insert()\` with the same unique key can fail unless you call \`flush()\` in between!`,
    codeSnippet: `// Action queue order on flush:
// 1. Inserts  -> 2. Updates -> 3. Collection ops -> 4. Deletes`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `entityManager.getReference()` and `entityManager.find()` regarding the Persistence Context?',
    answerMarkdown: `### Proxy vs Hydrated Entity

- **\`find()\`**: Hits the Persistence Context; if missing, runs \`SELECT\`, puts the **real entity** in the cache, and returns it.
- **\`getReference()\`**: Checks the cache; if missing, puts a **lazy proxy** (containing only the ID) in the Persistence Context with **zero SQL** until a non-ID property is accessed.`,
    codeSnippet: `// Both store an entry in the Persistence Context,
// but getReference() avoids the SELECT when you only need a FK reference.`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens to the Persistence Context if a `RuntimeException` (e.g., `ConstraintViolationException`) occurs during a flush?',
    answerMarkdown: `### The Context Is Now Corrupt — Never Reuse It!

After a flush failure, the Hibernate \`Session\` / Persistence Context is in an **undefined/inconsistent state**. Spring rolls back the transaction and closes the context. You must **never** catch a Hibernate exception and keep using the same \`EntityManager\` in that transaction!`,
    codeSnippet: `// NEVER catch DataIntegrityViolationException and keep calling repo.save()
// inside the SAME @Transactional method — the session is broken!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Persistence Context'],
  }),
  q({
    questionId: 'JPA-PC-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: After setting `spring.jpa.open-in-view=false`, your endpoints suddenly throw `LazyInitializationException: could not initialize proxy - no Session`. Why, and what is the proper fix?',
    answerMarkdown: `### OSIV Was Masking Lazy Queries in Controllers

With OSIV off, the Persistence Context closes when the \`@Transactional\` **service** method returns. When Jackson serializes an entity in the controller and touches a lazy collection, there is no open session!

### Proper Fixes
1. **Map to DTOs inside the \`@Transactional\` service** (never return entities from controllers!).
2. Fetch needed associations explicitly with **\`JOIN FETCH\`** or **\`@EntityGraph\`**.`,
    codeSnippet: `@Transactional(readOnly = true)
public OrderDto getOrder(Long id) {
    // JOIN FETCH loads items inside the transaction
    Order order = orderRepo.findWithItemsById(id).orElseThrow();
    return OrderDto.from(order); // mapped while session is open!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'Scenario'],
  }),
  q({
    questionId: 'JPA-PC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two concurrent requests load `Account(id=1)` (balance=100), both add 50, and save. The final balance is 150 instead of 200. Why didn\'t the Persistence Context prevent this?',
    answerMarkdown: `### Separate Persistence Contexts Per Request

Each HTTP request runs in its own thread with its **own isolated Persistence Context** (and transaction). Neither knows what the other read or modified!

### Fix
Use **Optimistic locking (\`@Version\`)**, **Pessimistic locking (\`SELECT ... FOR UPDATE\`)**, or an atomic DB update (\`UPDATE account SET balance = balance + 50 WHERE id = 1\`).`,
    codeSnippet: `@Modifying
@Query("UPDATE Account a SET a.balance = a.balance + :amt WHERE a.id = :id")
int addBalance(@Param("id") Long id, @Param("amt") BigDecimal amt);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'Scenario'],
  }),
  q({
    questionId: 'JPA-PC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer calls `user.setName("Updated")` inside a `@Transactional` method, followed by a native SQL query `SELECT name FROM users WHERE id = 1` using `JdbcTemplate`, and sees the **OLD** name! Why?',
    answerMarkdown: `### \`JdbcTemplate\` Bypasses Hibernate Auto-Flush

Hibernate auto-flushes before **JPQL** queries, **not** before \`JdbcTemplate\` calls! Because of write-behind, the \`UPDATE\` is still sitting in the Persistence Context's action queue.

### Fix
Call \`em.flush()\` (or \`userRepo.flush()\`) before running \`JdbcTemplate\` SQL on the same table.`,
    codeSnippet: `user.setName("Updated");
userRepo.flush(); // push UPDATE to DB connection
String name = jdbcTemplate.queryForObject(
    "SELECT name FROM users WHERE id = ?", String.class, user.getId()
); // now sees "Updated"!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'Scenario'],
  }),
  q({
    questionId: 'JPA-PC-018',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Inside a `@Transactional` method, you create a new `Order`, persist it, and **outside** Hibernate another microservice reads it over Kafka before the method finishes — it gets `404 Not Found`! Why?',
    answerMarkdown: `### Publishing Events Before Commit

The Persistence Context doesn't commit until the \`@Transactional\` method **exits**. Publishing a Kafka/RabbitMQ message **inside** the transaction sends the event before the DB row is committed (or even if the transaction later rolls back!).

### Fix
Use **\`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\`** (or the **Transactional Outbox Pattern**).`,
    codeSnippet: `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void onOrderCreated(OrderCreatedEvent event) {
    // Runs ONLY after DB transaction commits safely!
    kafkaTemplate.send("orders", event.orderId().toString(), event);
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'Scenario'],
  }),
  q({
    questionId: 'JPA-PC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring `@Service` method calls `orderRepo.save(order)` and is NOT annotated with `@Transactional`. Does a Persistence Context still exist?',
    answerMarkdown: `### Short-Lived Repo-Level Transaction

Yes, **only for that single repository call**! \`SimpleJpaRepository\` is already annotated with \`@Transactional\`, so each repo call creates and immediately closes its own tiny Persistence Context.

The moment \`save()\` or \`findById()\` returns, the entity is **Detached** and dirty checking won't work across multiple lines!`,
    codeSnippet: `// No @Transactional on service method:
Order o = orderRepo.findById(1L).orElseThrow(); // Tx 1 opens & CLOSES here
o.setStatus("PAID"); // o is DETACHED -> NOT saved!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'Scenario'],
  }),
  q({
    questionId: 'JPA-PC-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app runs out of HikariCP DB connections under light traffic whenever an endpoint calls a slow third-party Stripe API after a DB query. How is the Persistence Context involved?',
    answerMarkdown: `### Holding a DB Connection During Network I/O

If the \`@Transactional\` method (or \`open-in-view=true\`) wraps both the DB query **and** the 3-second Stripe HTTP call, the Persistence Context holds onto a **HikariCP connection** the entire time (pool size is only 10 by default!). Just 10 concurrent users exhaust the entire pool!

### Fix
1. Set \`spring.jpa.open-in-view=false\`.
2. **Never** make external HTTP calls inside \`@Transactional\` — move Stripe outside the transaction boundary.`,
    codeSnippet: `// GOOD: keep transaction short, HTTP call outside!
OrderDraft draft = orderTxService.createDraft(req);     // Tx 1 (5ms)
PaymentResult pay = stripeClient.charge(draft);         // NO DB connection held!
return orderTxService.confirmOrder(draft.id(), pay);    // Tx 2 (5ms)`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Persistence Context', 'Scenario'],
  }),
];
