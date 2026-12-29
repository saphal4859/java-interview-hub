import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-LOCK-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.optimistic-vs-pessimistic-locking';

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
    tags: ['JPA', 'Hibernate', 'Locking'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const JPA_LOCKING_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-LOCK-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Lost Update** problem that database locking solves?',
    answerMarkdown: `### Foundation: Two Users Overwrite Each Other!

1. Thread A reads \`Account(balance = 100)\`.
2. Thread B reads \`Account(balance = 100)\`.
3. Thread A adds 50 -> writes \`150\`.
4. Thread B adds 20 -> writes \`120\`!

Thread A's \`+50\` vanished silently! **Optimistic** and **Pessimistic** locking both stop lost updates.`,
    codeSnippet: `// T1: read(100) -> +50 -> write(150)
// T2: read(100) -> +20 -> write(120)  <-- OVERWROTE T1's update!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Locking', 'Foundation'],
  }),
  q({
    questionId: 'JPA-LOCK-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Optimistic Locking** vs **Pessimistic Locking**?',
    answerMarkdown: `### Trust & Verify vs Lock First

| Feature | Optimistic Locking | Pessimistic Locking |
|---|---|---|
| **Mindset** | *"Conflicts are rare — check at commit!"* | *"Conflicts are common — lock the row now!"* |
| **DB Locks held?** | **No** (lock-free!) | **Yes** (\`SELECT ... FOR UPDATE\`) |
| **How it works** | \`@Version\` column checked in \`WHERE\` clause | Database blocks other transactions until commit |
| **On conflict** | Throws \`OptimisticLockException\` (retry!) | Second transaction **waits** (or times out) |
| **Best for** | Read-heavy, low contention (profiles, CMS, carts) | High contention, critical writes (wallet, seat booking) |`,
    codeSnippet: `// Optimistic: add @Version column
@Version
private Long version;

// Pessimistic: add @Lock on repository method
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT a FROM Account a WHERE a.id = :id")
Optional<Account> findByIdForUpdate(@Param("id") Long id);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking', 'Foundation'],
  }),
  q({
    questionId: 'JPA-LOCK-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `@Version` optimistic locking work internally in SQL?',
    answerMarkdown: `### Automatic Version Check in \`WHERE\` Clause

When an entity has \`@Version private Long version;\`, Hibernate:
1. Initializes \`version = 0\` on \`INSERT\`.
2. On every \`UPDATE\`, increments \`version\` and adds \`AND version = oldVersion\` to \`WHERE\`.
3. Checks **affected row count**: if \`0 rows updated\`, another transaction already bumped the version -> Hibernate throws **\`OptimisticLockException\`** (wrapped as Spring's \`ObjectOptimisticLockingFailureException\`)!`,
    codeSnippet: `UPDATE products
SET price = ?, version = 2
WHERE id = 10 AND version = 1;
-- If 0 rows affected -> OptimisticLockException!`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Locking', 'Foundation'],
  }),
  q({
    questionId: 'JPA-LOCK-004',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which SQL clause does Hibernate typically generate for `LockModeType.PESSIMISTIC_WRITE`?',
    options: [
      { id: 'A', text: 'WHERE version = ?' },
      { id: 'B', text: 'SELECT ... FOR UPDATE' },
      { id: 'C', text: 'LOCK TABLE EXCLUSIVE' },
      { id: 'D', text: 'SELECT ... WITH NOLOCK' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Row-Level Exclusive Lock

\`PESSIMISTIC_WRITE\` generates **\`SELECT ... FOR UPDATE\`** (Postgres/MySQL/Oracle), locking **only that row** until the transaction commits or rolls back.`,
    codeSnippet: `SELECT id, balance FROM accounts WHERE id = 42 FOR UPDATE;`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Locking', 'MCQ'],
  }),
  q({
    questionId: 'JPA-LOCK-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What data types are allowed for the `@Version` field in JPA?',
    answerMarkdown: `### Integer & Timestamp Types

- Recommended: **\`Long\`**, \`long\`, \`Integer\`, \`int\`, \`Short\`.
- Also allowed: \`Timestamp\` / \`Instant\` (**less reliable** due to clock skew and millisecond resolution — always prefer **\`Long\`**!).`,
    codeSnippet: `@Version
private Long version; // Recommended!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking', 'Foundation'],
  }),
  q({
    questionId: 'JPA-LOCK-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Should you manually increment the `@Version` field in your Java code?',
    answerMarkdown: `### NO! Hands Off!

Hibernate manages \`@Version\` **100% automatically**. Manually modifying it can corrupt optimistic locking checks and cause bogus \`OptimisticLockException\`s.`,
    codeSnippet: `// NEVER call entity.setVersion(entity.getVersion() + 1)!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **optimistic locking across HTTP requests** (think-time / Edit Form) work?',
    answerMarkdown: `### Send \`version\` to the Client & Back!

1. \`GET /products/10\` returns \`{ id: 10, price: 50, version: 3 }\`.
2. User edits price in React for 2 minutes.
3. \`PUT /products/10\` sends \`{ id: 10, price: 60, version: 3 }\`.
4. Backend checks \`if (!product.getVersion().equals(req.version())) throw new OptimisticLockException(...)\` — returning **\`409 Conflict\`** so the user sees *"Someone else updated this record — please refresh!"*`,
    codeSnippet: `if (!Objects.equals(product.getVersion(), req.version())) {
    throw new ResponseStatusException(HttpStatus.CONFLICT, "Record was modified concurrently");
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `PESSIMISTIC_READ` and `PESSIMISTIC_WRITE`?',
    answerMarkdown: `### Shared Lock vs Exclusive Lock

- **\`PESSIMISTIC_READ\`** (shared lock, \`FOR SHARE\`): Multiple readers can hold the lock together, **but writers are blocked** until readers finish.
- **\`PESSIMISTIC_WRITE\`** (exclusive lock, \`FOR UPDATE\`): **Only one** transaction can hold the lock — blocks both other writers and locking readers!`,
    codeSnippet: `// PESSIMISTIC_READ  -> SELECT ... FOR SHARE
// PESSIMISTIC_WRITE -> SELECT ... FOR UPDATE`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `LockModeType.PESSIMISTIC_FORCE_INCREMENT` and `OPTIMISTIC_FORCE_INCREMENT`?',
    answerMarkdown: `### Locking a Parent When Only a Child Changes

If you add/modify a **child** (\`OrderItem\`) without changing any column on the **parent** (\`Order\`), Hibernate normally doesn't bump \`Order.version\`.

\`OPTIMISTIC_FORCE_INCREMENT\` / \`PESSIMISTIC_FORCE_INCREMENT\` **forces** Hibernate to increment the parent's \`@Version\` — protecting aggregate consistency across concurrent edits!`,
    codeSnippet: `@Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)
Optional<Order> findLockedById(Long id);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you set a **lock timeout** (or `SKIP LOCKED`) on a pessimistic lock?',
    answerMarkdown: `### Never Wait Forever!

Use \`@QueryHints\` with \`jakarta.persistence.lock.timeout\`:
- \`3000\` -> wait up to 3s, then throw \`PessimisticLockException\`.
- \`0\` -> \`NOWAIT\` (fail immediately if locked!).
- \`-2\` (Hibernate) -> **\`SKIP LOCKED\`** (super useful for **DB-backed job queues** — each worker grabs the next unlocked row!).`,
    codeSnippet: `@Lock(LockModeType.PESSIMISTIC_WRITE)
@QueryHints(@QueryHint(name = "jakarta.persistence.lock.timeout", value = "3000"))
@Query("SELECT a FROM Account a WHERE a.id = :id")
Optional<Account> findByIdForUpdate(@Param("id") Long id);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can two transactions using `PESSIMISTIC_WRITE` cause a **database deadlock**?',
    answerMarkdown: `### Opposite Lock Acquisition Order

- Tx 1 locks Account **A**, then tries to lock Account **B**.
- Tx 2 locks Account **B**, then tries to lock Account **A**.
- **Deadlock!** Both wait forever until the DB kills one!

### Prevention
**Always lock rows in a deterministic sorted order** (e.g., smaller ID first: \`min(fromId, toId)\`, then \`max(fromId, toId)\`)!`,
    codeSnippet: `long first = Math.min(fromId, toId);
long second = Math.max(fromId, toId);
accountRepo.findByIdForUpdate(first);  // ALWAYS same lock order!
accountRepo.findByIdForUpdate(second);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **atomic conditional SQL update** alternative to JPA locking?',
    answerMarkdown: `### Faster Than Both Optimistic & Pessimistic!

For simple counters/inventory/balances, a single atomic \`UPDATE ... WHERE stock >= :qty\` lets the database handle concurrency in **1 round-trip** with **zero retries**! Check the returned updated-row count (\`0\` = out of stock / insufficient balance).`,
    codeSnippet: `@Modifying
@Query("UPDATE Product p SET p.stock = p.stock - :qty WHERE p.id = :id AND p.stock >= :qty")
int decrementStock(@Param("id") Long id, @Param("qty") int qty);
// returns 1 if succeeded, 0 if insufficient stock!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you try to use `@Version` **AND** a bulk JPQL `@Modifying UPDATE` query?',
    answerMarkdown: `### Bulk JPQL Does NOT Auto-Check \`@Version\`!

JPQL \`UPDATE Product p SET p.price = 10 WHERE p.id = 1\` bypasses Hibernate's optimistic lock check and does **not** increment \`version\` (unless you write \`p.version = p.version + 1\` manually in the query!).`,
    codeSnippet: `// Must increment version manually in bulk JPQL if needed:
@Query("UPDATE Product p SET p.price = :p, p.version = p.version + 1 WHERE p.id = :id")`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle `ObjectOptimisticLockingFailureException` cleanly in a Spring Boot REST API?',
    answerMarkdown: `### Retry or Return \`409 Conflict\`

- **Server-side conflict** (brief race on background job/transfer): Retry in a **new transaction** (outside \`@Transactional\`, using \`@Retryable\` from Spring Retry or Resilience4j!).
- **User edit conflict** (stale form): Map to HTTP **\`409 Conflict\`** via \`@RestControllerAdvice\`.`,
    codeSnippet: `@ExceptionHandler(ObjectOptimisticLockingFailureException.class)
public ResponseEntity<String> handleConflict() {
    return ResponseEntity.status(HttpStatus.CONFLICT)
        .body("Data was updated by another user. Please refresh and retry.");
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking'],
  }),
  q({
    questionId: 'JPA-LOCK-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: During a **flash sale**, 500 users simultaneously try to buy the last 10 iPhones. With `@Version` optimistic locking, 490 requests fail with `OptimisticLockException` and cause retry storms! What should you use instead?',
    answerMarkdown: `### High Contention = Atomic Update or Pessimistic Lock!

Optimistic locking shines when conflicts are **rare**. During a flash sale, **98% of requests conflict**!

### Best Fix
Use an **atomic conditional SQL \`UPDATE\`**: \`SET stock = stock - 1 WHERE id = ? AND stock > 0\` (or Redis atomic \`DECR\` in front of the DB for extreme scale!).`,
    codeSnippet: `@Modifying
@Query("UPDATE Product p SET p.stock = p.stock - 1 WHERE p.id = :id AND p.stock > 0")
int reserveOne(@Param("id") Long id); // 1 = reserved, 0 = sold out!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LOCK-016',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your bank transfer endpoint locks `fromAccount` then `toAccount` using `PESSIMISTIC_WRITE`, and under load Postgres throws `ERROR: deadlock detected`. How do you fix it in 3 lines?',
    answerMarkdown: `### Deterministic Lock Ordering

Transfer \`A -> B\` and \`B -> A\` happening concurrently acquire locks in opposite order! Always lock the **smaller account ID first**.`,
    codeSnippet: `Long firstId = Math.min(fromId, toId);
Long secondId = Math.max(fromId, toId);
Account first = accountRepo.findByIdForUpdate(firstId).orElseThrow();
Account second = accountRepo.findByIdForUpdate(secondId).orElseThrow();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LOCK-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two admins open the same `Product` edit form at 10:00 AM. Admin A saves price = $50 at 10:01. Admin B saves price = $40 at 10:02 — and silently overwrites Admin A even though `@Version` is on the entity! Why?',
    answerMarkdown: `### Frontend Didn't Send \`version\` Back!

When Admin B's \`PUT\` arrived, the service loaded the **latest** entity from DB (\`version = 2\`) and copied Admin B's fields onto it — Hibernate saw \`version = 2\` match \`2\` and saved!

### Fix
Include \`version\` in the \`GET\` response AND the \`PUT\` request DTO, and compare them before updating!`,
    codeSnippet: `// Always pass version through the API DTO for user edit screens!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Locking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LOCK-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Multiple worker pods poll a Postgres `jobs` table for `status = PENDING`. Two pods keep picking up the **same job** and processing it twice! What locking hint fixes this cleanly?',
    answerMarkdown: `### \`FOR UPDATE SKIP LOCKED\`

With Postgres/MySQL 8 \`SELECT ... FOR UPDATE SKIP LOCKED\` (Hibernate lock timeout \`-2\`), Pod 1 locks Job #1 and Pod 2 **immediately skips** Job #1 and locks Job #2 — zero blocking, zero duplicate processing!`,
    codeSnippet: `SELECT * FROM jobs WHERE status = 'PENDING' ORDER BY id LIMIT 1
FOR UPDATE SKIP LOCKED;`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Locking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LOCK-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer puts `@Retryable(retryFor = ObjectOptimisticLockingFailureException.class)` on the **same method** as `@Transactional` — and the retry fails because it reuses the old broken transaction! Why?',
    answerMarkdown: `### Proxy Order: Retry Must Wrap Transaction!

If \`@Retryable\` runs *inside* an already-rolled-back transaction, every retry hits the dead session! Put \`@Retryable\` on an **outer non-transactional method** that calls the \`@Transactional\` method so each retry starts a **fresh transaction and fresh read**.`,
    codeSnippet: `// Outer method: NO @Transactional (each retry opens a fresh tx!)
@Retryable(retryFor = ObjectOptimisticLockingFailureException.class, maxAttempts = 3)
public void transferWithRetry(Long from, Long to, BigDecimal amt) {
    txService.transfer(from, to, amt); // @Transactional
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Locking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LOCK-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `PESSIMISTIC_WRITE` method holds a DB row lock while calling a slow 5-second external email API. What happens to all other requests touching that row?',
    answerMarkdown: `### Blocking Pile-Up & Connection Pool Exhaustion

Every other transaction trying to lock that row blocks for 5 seconds — holding open HikariCP connections until the pool runs dry! Move the email API call **outside** the \`@Transactional\` method (or fire an \`AFTER_COMMIT\` event).`,
    codeSnippet: `// Keep pessimistic locks held for milliseconds, NEVER across HTTP calls!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Locking', 'Scenario'],
  }),
];
