import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-TXPI-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.transaction-propagation-and-isolation';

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
    tags: ['JPA', 'Spring', 'Propagation', 'Isolation'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const TX_PROPAGATION_ISOLATION_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-TXPI-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Transaction Propagation** in Spring?',
    answerMarkdown: `### "Method A Calls Method B — Should B Join A's Transaction?"

Propagation defines what happens when a \`@Transactional\` method calls **another** \`@Transactional\` method (on a different bean):
- Should B **join** A's transaction?
- Should B **pause A** and start a **brand-new** transaction?
- Should B throw an error if no transaction exists?`,
    codeSnippet: `@Transactional(propagation = Propagation.REQUIRED) // default!
public void methodA() {
    otherBean.methodB(); // joins methodA's transaction!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Propagation', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TXPI-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Explain all 7 Spring `Propagation` levels clearly.',
    answerMarkdown: `### Complete Propagation Reference

| Propagation | If Transaction Exists | If NO Transaction Exists |
|---|---|---|
| **\`REQUIRED\`** (default) | **Joins** existing | Creates new |
| **\`REQUIRES_NEW\`** | **Suspends** existing, creates **new** | Creates new |
| **\`SUPPORTS\`** | Joins existing | Runs **without** tx |
| **\`NOT_SUPPORTED\`** | Suspends existing, runs **without** tx | Runs without tx |
| **\`MANDATORY\`** | Joins existing | **Throws exception!** |
| **\`NEVER\`** | **Throws exception!** | Runs without tx |
| **\`NESTED\`** | Creates a DB **savepoint** | Creates new |`,
    codeSnippet: `// Top 3 you'll use in real life: REQUIRED (default), REQUIRES_NEW, MANDATORY`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TXPI-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `REQUIRED` and `REQUIRES_NEW`?',
    answerMarkdown: `### Shared Fate vs Independent Fate

- **\`REQUIRED\`**: Method A and Method B share **one single DB connection & transaction**. If **either** rolls back, **both** roll back!
- **\`REQUIRES_NEW\`**: Method A is **paused**, Method B grabs a **2nd DB connection** and starts its **own transaction**.
  - B commits **even if A later rolls back** (perfect for **audit logs**!).
  - Uses **2 HikariCP connections** simultaneously!`,
    codeSnippet: `@Service
class AuditService {
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordAttempt(String msg) {
        auditRepo.save(new AuditLog(msg)); // commits even if caller rolls back!
    }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Propagation', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TXPI-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the three classic **concurrency read anomalies** that Isolation Levels prevent?',
    answerMarkdown: `### The 3 Anomalies Explained Simply

1. **Dirty Read**: Reading another transaction's **uncommitted** data (which might be rolled back 1ms later!).
2. **Non-Repeatable Read**: Reading the **same row twice** inside one transaction and getting **different values** because someone committed an \`UPDATE\` in between.
3. **Phantom Read**: Running the **same \`WHERE\` query twice** and seeing **new/deleted rows** appear because someone committed an \`INSERT/DELETE\` in between.`,
    codeSnippet: `// Dirty Read          -> uncommitted UPDATE/INSERT seen by another Tx
// Non-Repeatable Read -> committed UPDATE changes a row you already read
// Phantom Read        -> committed INSERT adds a new row to your query`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Isolation', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TXPI-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the **default** isolation level in PostgreSQL (and most REST apps)?',
    options: [
      { id: 'A', text: 'READ_UNCOMMITTED' },
      { id: 'B', text: 'READ_COMMITTED' },
      { id: 'C', text: 'REPEATABLE_READ' },
      { id: 'D', text: 'SERIALIZABLE' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### PostgreSQL = \`READ_COMMITTED\`, MySQL InnoDB = \`REPEATABLE_READ\`

Spring's \`Isolation.DEFAULT\` uses whatever the **underlying database's default** is — **\`READ_COMMITTED\`** in Postgres/Oracle/SQL Server, and **\`REPEATABLE_READ\`** in MySQL InnoDB!`,
    codeSnippet: `// Postgres / Oracle / SQL Server default -> READ_COMMITTED
// MySQL InnoDB default                   -> REPEATABLE_READ`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Isolation', 'MCQ'],
  }),
  q({
    questionId: 'JPA-TXPI-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Show the matrix of all four SQL **Isolation Levels** vs the three anomalies.',
    answerMarkdown: `### Memorize This Matrix!

| Isolation Level | Dirty Read | Non-Repeatable Read | Phantom Read |
|---|---|---|---|
| **\`READ_UNCOMMITTED\`** | Possible | Possible | Possible |
| **\`READ_COMMITTED\`** | **Prevented** | Possible | Possible |
| **\`REPEATABLE_READ\`** | **Prevented** | **Prevented** | Possible* |
| **\`SERIALIZABLE\`** | **Prevented** | **Prevented** | **Prevented** |

*PostgreSQL & MySQL InnoDB MVCC also prevent most phantom reads under \`REPEATABLE_READ\`.`,
    codeSnippet: `@Transactional(isolation = Isolation.REPEATABLE_READ)
public BigDecimal calculateMonthlyAudit() { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Isolation'],
  }),
  q({
    questionId: 'JPA-TXPI-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **hidden connection pool deadlock risk** of `Propagation.REQUIRES_NEW`?',
    answerMarkdown: `### 2x Connections Per Request!

Because \`REQUIRES_NEW\` **keeps the outer connection open** while borrowing a **second** HikariCP connection:
- If pool size = **10**, and **10** concurrent requests all enter method A and then call \`REQUIRES_NEW\` method B...
- **ALL 10 threads wait forever for an 11th connection that doesn't exist!** -> Total **connection pool deadlock!**

**Mitigation:** Use \`REQUIRES_NEW\` sparingly (keep pool size > max concurrent callers, or use \`AFTER_COMMIT\` events instead!).`,
    codeSnippet: `// 10 threads hold 1 connection each -> all 10 request a 2nd connection -> DEADLOCK!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation'],
  }),
  q({
    questionId: 'JPA-TXPI-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `REQUIRES_NEW` and `NESTED`?',
    answerMarkdown: `### New Connection vs Savepoint

- **\`REQUIRES_NEW\`**: Uses a **brand-new DB connection**. Inner commit is permanent even if outer rolls back.
- **\`NESTED\`**: Uses the **same DB connection** with a SQL **\`SAVEPOINT\`**. If inner fails, only inner rolls back to the savepoint — **but if outer fails, both roll back!** (Note: standard \`JpaTransactionManager\` does **not** support \`NESTED\` with Hibernate out of the box!)`,
    codeSnippet: `// REQUIRED     -> 1 tx, shared fate
// REQUIRES_NEW -> 2 tx (2 connections!), fully independent commits
// NESTED       -> 1 tx + SAVEPOINT (JDBC only, not default JpaTransactionManager)`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation'],
  }),
  q({
    questionId: 'JPA-TXPI-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does `Propagation.MANDATORY` protect against?',
    answerMarkdown: `### Enforcing Caller Discipline

\`MANDATORY\` says: *"This internal helper must ONLY be called inside an existing transaction!"* If someone calls it directly without an active transaction, Spring immediately throws \`IllegalTransactionStateException\`.`,
    codeSnippet: `@Transactional(propagation = Propagation.MANDATORY)
public void deductLedgerBalance(Long id, BigDecimal amt) { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Propagation'],
  }),
  q({
    questionId: 'JPA-TXPI-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When should you use `Propagation.NOT_SUPPORTED`?',
    answerMarkdown: `### Suspending a Transaction Around Slow Non-DB Work

When an outer transactional method calls a helper that shouldn't participate in the transaction (e.g., reading a huge non-transactional cache or calling a slow external service without risking transaction timeout rollback). Note: it still keeps the suspended outer DB connection checked out!`,
    codeSnippet: `@Transactional(propagation = Propagation.NOT_SUPPORTED)
public String fetchExternalStatus(String id) { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Propagation'],
  }),
  q({
    questionId: 'JPA-TXPI-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you use `Isolation.SERIALIZABLE` on a high-traffic web API?',
    answerMarkdown: `### Serialization Failures & Low Throughput

\`SERIALIZABLE\` gives the strongest guarantee (as if transactions ran one by one), **but** causes heavy lock contention / serialization conflict errors (\`40001: could not serialize access\`) under concurrency. Reserve it for rare critical financial batches **with retry logic**.`,
    codeSnippet: `// Always wrap SERIALIZABLE endpoints in retry logic for SQL state 40001!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Isolation'],
  }),
  q({
    questionId: 'JPA-TXPI-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **MVCC** (Multi-Version Concurrency Control) in Postgres/MySQL, and why doesn\'t a `SELECT` block an `UPDATE`?',
    answerMarkdown: `### Readers Don't Block Writers!

Instead of locking rows for readers, Postgres/MySQL keep **older row versions** (snapshots).
- Readers read the committed snapshot from when their query/tx started.
- Writers create a new row version without blocking readers!`,
    codeSnippet: `// MVCC benefit: Readers NEVER block writers, writers NEVER block readers!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Isolation'],
  }),
  q({
    questionId: 'JPA-TXPI-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When Method A (`REQUIRED`) calls Method B (`REQUIRED`), and Method B throws a `RuntimeException` that Method A **catches and ignores**, what happens?',
    answerMarkdown: `### \`UnexpectedRollbackException\`!

Because both share the **same** transaction, Method B's exception marks the shared transaction **\`rollback-only\`**. When Method A swallows it and finishes normally, Spring tries to commit and throws **\`UnexpectedRollbackException\`**!`,
    codeSnippet: `// A catches B's RuntimeException -> STILL rolls back (UnexpectedRollbackException)!
// Use REQUIRES_NEW on B only if B genuinely must fail independently.`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation'],
  }),
  q({
    questionId: 'JPA-TXPI-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does a `REQUIRES_NEW` inner method share the **outer** method\'s Hibernate Persistence Context (L1 cache)?',
    answerMarkdown: `### NO — Completely Separate L1 Cache!

Because \`REQUIRES_NEW\` opens a brand-new transaction and \`EntityManager\`, changes made in the outer transaction (uncommitted) are **invisible** to the inner \`REQUIRES_NEW\` transaction!`,
    codeSnippet: `// Outer inserts Order(id=1) (UNCOMMITTED)
// Inner REQUIRES_NEW calls orderRepo.findById(1) -> EMPTY! (cannot see uncommitted row!)`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation'],
  }),
  q({
    questionId: 'JPA-TXPI-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `OrderService.createOrder()` saves an order (`REQUIRED`), calls `auditService.logOrder(orderId)` (`REQUIRES_NEW`), and `auditService` throws `DataIntegrityViolationException: foreign key violation (order_id=99 not found)`! Why?',
    answerMarkdown: `### Uncommitted Row Invisible to \`REQUIRES_NEW\`!

\`orderRepo.save(order)\` has **NOT committed yet** in the outer transaction! When \`auditService\` opens a **separate** \`REQUIRES_NEW\` transaction, it cannot see uncommitted row \`order_id = 99\` — so the FK constraint fails!

### Fix
Either save the audit log in the **same \`REQUIRED\` tx**, remove the FK constraint on audit logs, or log it inside \`AFTER_COMMIT\`.`,
    codeSnippet: `// REQUIRES_NEW cannot see uncommitted inserts from the outer transaction!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXPI-016',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app hangs completely every time 10 users simultaneously hit `POST /checkout` (which calls a `REQUIRES_NEW` audit logger). HikariCP pool size is 10. Explain the deadlock and fix it!',
    answerMarkdown: `### \`REQUIRES_NEW\` Pool Exhaustion Deadlock

All 10 threads grabbed 1 connection for \`checkout()\`, then blocked waiting for a **2nd** connection for \`auditLogger()\`. Pool is full -> permanent deadlock until timeout!

### Fix
Replace \`REQUIRES_NEW\` with a **\`@TransactionalEventListener\`** or async audit queue (or keep in the same transaction!).`,
    codeSnippet: `// 10 threads x 2 connections needed = 20, pool size = 10 -> DEADLOCK!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXPI-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `OrderService.placeOrder()` saves the order (`REQUIRED`) and calls `paymentService.charge()` (`REQUIRED`). Payment fails with a `RuntimeException`. OrderService catches it to return a friendly `"Payment failed"` DTO — and Spring throws `UnexpectedRollbackException`! Why?',
    answerMarkdown: `### Shared Transaction Marked \`rollback-only\`

\`paymentService\` marked the shared transaction \`rollback-only\` when it threw. Calling \`charge()\` in \`REQUIRES_NEW\` (if order draft must stay saved) or **not** catching inside the transaction fixes it!`,
    codeSnippet: `// Option A: Save order draft in Tx 1, charge outside/in Tx 2!
// Option B: Let exception propagate and handle in @RestControllerAdvice`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXPI-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A financial reconciliation report runs 3 `SELECT SUM(...)` queries inside one Postgres `@Transactional(readOnly = true)` method. Between query 1 and query 3, a user makes a payment, causing the report totals NOT to balance! Which isolation level fixes it?',
    answerMarkdown: `### \`REPEATABLE_READ\`!

Under Postgres's default \`READ_COMMITTED\`, **each query** sees a fresh snapshot — so query 3 includes the new payment while query 1 didn't! Switching the report to **\`Isolation.REPEATABLE_READ\`** gives all 3 queries **one consistent snapshot**.`,
    codeSnippet: `@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
public ReconciliationReport runReport() {
    // All 3 SELECTs see the exact same point-in-time snapshot!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Isolation', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXPI-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need a `LedgerService.appendEntry()` method to **fail immediately** if any developer accidentally calls it outside an active `@Transactional` workflow. Which propagation should you use?',
    answerMarkdown: `### \`Propagation.MANDATORY\`

It enforces that a caller **must** already have an active transaction — throwing \`IllegalTransactionStateException\` otherwise.`,
    codeSnippet: `@Transactional(propagation = Propagation.MANDATORY)
public void appendEntry(LedgerEntry entry) { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Propagation', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXPI-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An outer `REQUIRED` transaction updates `Account(id=1)` (acquiring a row lock), then calls a `REQUIRES_NEW` method that **also tries to update `Account(id=1)`**. What happens?',
    answerMarkdown: `### Self-Deadlock!

The **outer** transaction holds the Postgres row lock on \`Account(id=1)\` and is **paused** waiting for the inner method to finish. The **inner** \`REQUIRES_NEW\` method waits forever for the outer transaction to release that row lock! Instant **permanent hang** until lock timeout!`,
    codeSnippet: `// NEVER update the same row in both outer Tx and inner REQUIRES_NEW Tx!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Propagation', 'Scenario'],
  }),
];
