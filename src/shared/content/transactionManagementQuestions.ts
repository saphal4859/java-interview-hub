import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-TX-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.transaction-management';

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
    tags: ['JPA', 'Spring', 'Transactions'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const TRANSACTION_MANAGEMENT_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-TX-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **database transaction**, and what does **ACID** stand for?',
    answerMarkdown: `### Foundation: All-or-Nothing Unit of Work

A **transaction** groups multiple SQL operations so they either **all succeed together (COMMIT)** or **all undo together (ROLLBACK)**.

- **A — Atomicity**: All-or-nothing (debit + credit both happen, or neither!).
- **C — Consistency**: Database stays valid against all constraints & rules.
- **I — Isolation**: Concurrent transactions don't corrupt each other's view.
- **D — Durability**: Once committed, data survives crashes/restarts.`,
    codeSnippet: `// Debit Alice $100 AND credit Bob $100 inside ONE transaction
@Transactional
public void transfer(Long fromId, Long toId, BigDecimal amount) {
    accountRepo.debit(fromId, amount);
    accountRepo.credit(toId, amount); // if this fails -> debit is ROLLED BACK!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TX-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between **Declarative** (`@Transactional`) and **Programmatic** (`TransactionTemplate`) transaction management in Spring?',
    answerMarkdown: `### Annotation vs Explicit Control

- **Declarative (\`@Transactional\`)**: Spring AOP automatically wraps the whole method in a transaction. Clean, readable, used in 95% of code!
- **Programmatic (\`TransactionTemplate\`)**: You wrap **only a tiny block** of code in a transaction. Ideal when you need an external HTTP call in the middle without holding a DB connection open!`,
    codeSnippet: `// Programmatic: keeps DB transaction tiny around ONLY the DB lines!
PaymentResult pay = stripeClient.charge(req); // OUTSIDE transaction!

transactionTemplate.executeWithoutResult(status -> {
    orderRepo.save(Order.paid(req, pay));
    invoiceRepo.save(Invoice.forOrder(req));
});`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TX-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `PlatformTransactionManager` in Spring, and which implementation does Spring Boot use with JPA?',
    answerMarkdown: `### One Interface, Many Backends

\`PlatformTransactionManager\` is Spring's core abstraction (\`getTransaction\`, \`commit\`, \`rollback\`).
- **With Spring Data JPA / Hibernate**: Spring Boot auto-configures **\`JpaTransactionManager\`**.
- **With plain JDBC / MyBatis**: \`DataSourceTransactionManager\`.
- **With JTA (distributed)**: \`JtaTransactionManager\`.`,
    codeSnippet: `// Spring Boot auto-registers JpaTransactionManager when spring-boot-starter-data-jpa is present`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Transactions', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TX-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which layer should `@Transactional` be placed on — **Controller**, **Service**, or **Repository**?',
    answerMarkdown: `### Always on the **Service** Layer!

- **Repository**: Already has short-lived \`@Transactional\` per single DB call (too narrow for multi-step business logic!).
- **Controller**: Too wide (keeps DB connections open during validation, JSON parsing, error mapping).
- **Service** (**RIGHT**): Defines the exact **business unit of work** (e.g., save order + deduct inventory + record ledger entry together)!`,
    codeSnippet: `@Service
class OrderService {
    @Transactional // Right layer: groups business unit of work!
    public OrderDto placeOrder(CreateOrderReq req) { ... }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TX-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'By default, Spring `@Transactional` rolls back on which type of exceptions?',
    options: [
      { id: 'A', text: 'Only checked exceptions' },
      { id: 'B', text: 'All Throwable types including IOException' },
      { id: 'C', text: 'Only unchecked exceptions (RuntimeException and Error)' },
      { id: 'D', text: 'No exceptions unless rollbackFor is specified' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Unchecked Only by Default!

Checked exceptions (like \`IOException\`, \`SQLException\`, custom \`extends Exception\`) do **NOT** trigger rollback unless you add \`rollbackFor = Exception.class\`.`,
    codeSnippet: `@Transactional(rollbackFor = Exception.class)
public void importFile() throws IOException { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions', 'MCQ'],
  }),
  q({
    questionId: 'JPA-TX-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `jakarta.transaction.Transactional` and `org.springframework.transaction.annotation.Transactional`?',
    answerMarkdown: `### Spring's Version Is Richer

Both work in Spring Boot, **but always prefer Spring's** \`org.springframework.transaction.annotation.Transactional\` because it adds:
- \`readOnly = true\` (Hibernate & replica optimization)
- \`isolation = Isolation.*\`
- \`timeout = ...\`
- Full Spring \`Propagation\` options (\`NESTED\`, etc.)`,
    codeSnippet: `// Prefer: org.springframework.transaction.annotation.Transactional`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does `timeout = 5` do on `@Transactional(timeout = 5)`?',
    answerMarkdown: `### Fail Fast Instead of Hanging Forever

If the transaction takes longer than **5 seconds**, Spring aborts and rolls it back (\`TransactionTimedOutException\`) — protecting HikariCP connections from slow runaway queries!`,
    codeSnippet: `@Transactional(timeout = 5) // seconds
public ReportDto generateSummary() { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `noRollbackFor` in `@Transactional`?',
    answerMarkdown: `### Commit Even When a Specific Exception Is Thrown

Useful when you want to **save an audit/failure log** (e.g., \`failedLoginAttempts++\`) and still throw \`InvalidCredentialsException\` to the caller!`,
    codeSnippet: `@Transactional(noRollbackFor = InvalidCredentialsException.class)
public void login(String email, String pass) {
    user.incrementFailedAttempts(); // MUST COMMIT even when throwing!
    if (!matches(pass)) throw new InvalidCredentialsException();
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` prevent inconsistent notifications?',
    answerMarkdown: `### Publish Emails / Kafka Only After DB Commits!

Normal \`@EventListener\` runs **immediately** inside the transaction (even if the DB rolls back 1ms later — sending a *"Your order is confirmed!"* email for a failed order!).

\`@TransactionalEventListener(phase = AFTER_COMMIT)\` waits until the DB **actually commits** before firing!`,
    codeSnippet: `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void sendOrderEmail(OrderPlacedEvent event) {
    emailService.sendConfirmation(event.orderId());
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **class-level** `@Transactional(readOnly = true)` pattern?',
    answerMarkdown: `### Clean Service Convention

Annotate the **entire service class** with \`@Transactional(readOnly = true)\`, then override **only** write methods with plain \`@Transactional\` (which sets \`readOnly = false\`). Zero forgotten read-only optimizations!`,
    codeSnippet: `@Service
@Transactional(readOnly = true)
class OrderService {
    public OrderDto getById(Long id) { ... }      // inherits readOnly = true!

    @Transactional                                 // overrides to readOnly = false!
    public OrderDto create(CreateOrderReq r) { ... }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you catch an exception inside a `@Transactional` method and swallow it?',
    answerMarkdown: `### Silent Partial Failure (No Rollback!)

If the exception never escapes the \`@Transactional\` proxy boundary, Spring thinks the method succeeded and **commits**! If you must catch and log, either **rethrow** or manually call \`TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()\`.`,
    codeSnippet: `try {
    paymentRepo.save(payment);
} catch (RuntimeException ex) {
    log.error("Failed", ex);
    // Explicitly mark rollback so partial state never commits!
    TransactionAspectSupport.currentTransactionStatus().setRollbackOnly();
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does `@Transactional` NOT work across **multiple microservices** (distributed transactions)?',
    answerMarkdown: `### One DB Connection Per Local Transaction

Spring's \`JpaTransactionManager\` only controls **one** database. If Order Service calls Payment Service over HTTP and Payment fails after committing, Order Service's rollback **cannot** undo Payment Service's DB!

Use the **Saga Pattern** (compensating transactions) + **Transactional Outbox** instead of 2-phase commit (2PC).`,
    codeSnippet: `// Across microservices: use Saga Pattern + Idempotency + Outbox!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `TransactionSynchronizationManager`, and how does Spring bind a DB connection to the current thread?',
    answerMarkdown: `### ThreadLocal Transaction State

\`TransactionSynchronizationManager\` stores the current thread's active \`EntityManager\` / JDBC \`Connection\` in a **\`ThreadLocal\`**.

That's why spawning a new thread (\`CompletableFuture.supplyAsync()\`, \`@Async\`) **does NOT join** the caller's transaction!`,
    codeSnippet: `boolean inTx = TransactionSynchronizationManager.isActualTransactionActive();`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does `spring.jpa.open-in-view=false` change about transaction boundaries?',
    answerMarkdown: `### Strict Service-Layer Boundaries

With \`open-in-view=false\`, the Hibernate session lives **strictly** inside \`@Transactional\` service methods and closes immediately when the service returns — releasing DB connections back to HikariCP ASAP!`,
    codeSnippet: `spring:
  jpa:
    open-in-view: false`,
    codeLang: 'yaml',
    tags: ['JPA', 'Spring', 'Transactions'],
  }),
  q({
    questionId: 'JPA-TX-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `@Transactional` method saves an `Order`, sends a confirmation email via SMTP, and then throws `RuntimeException` on the last line. The `Order` rolls back — **but the customer still received the email!** How do you fix it?',
    answerMarkdown: `### Non-Transactional Side Effects Cannot Roll Back

DB transactions cannot un-send an email or un-publish a Kafka message!

### Fix
Publish an internal Spring event (\`eventPublisher.publishEvent(...)\`) and send the email inside **\`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\`**.`,
    codeSnippet: `// Inside @Transactional:
orderRepo.save(order);
eventPublisher.publishEvent(new OrderConfirmedEvent(order.getId()));

// Only runs if DB actually COMMITS:
@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
void handle(OrderConfirmedEvent e) {
    emailClient.send(e.orderId());
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TX-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `transfer()` method debits Alice, credits Bob, and throws a checked `InsufficientBalanceException extends Exception`. Alice\'s balance was STILL debited! Why?',
    answerMarkdown: `### Checked Exception Did Not Roll Back

Spring ignores checked exceptions by default! Add **\`rollbackFor = Exception.class\`** (or make domain exceptions extend \`RuntimeException\`!).`,
    codeSnippet: `@Transactional(rollbackFor = Exception.class)
public void transfer(...) throws InsufficientBalanceException { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TX-017',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app freezes with `HikariPool-1 - Connection is not available, request timed out after 30000ms` under just 15 concurrent users. Investigation shows a `@Transactional` method calls an external REST API taking 10s. Why?',
    answerMarkdown: `### Holding HikariCP Connection During Slow HTTP Call

Each active \`@Transactional\` method pins 1 DB connection (default pool = 10!). Move the REST call **outside** the transaction using \`TransactionTemplate\` or separate service methods.`,
    codeSnippet: `// Keep DB transactions short (ms), HTTP calls outside!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Transactions', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TX-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Inside a `@Transactional` method you spawn `CompletableFuture.runAsync(() -> auditRepo.save(log))`. The main method rolls back, yet the `audit` row is **committed**! Why?',
    answerMarkdown: `### Transactions Are \`ThreadLocal\`

The async task ran on a **different thread** (\`ForkJoinPool\`), which started its **own independent repository transaction** and committed immediately — completely unaffected by the main thread's rollback!`,
    codeSnippet: `// Save audit log synchronously inside the same transaction (if it must roll back together)!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Transactions', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TX-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to save a `failedAttempts` counter inside `login()` AND throw `BadCredentialsException` to the user — without rolling back the counter! How?',
    answerMarkdown: `### \`noRollbackFor\`

Annotate with \`@Transactional(noRollbackFor = BadCredentialsException.class)\` so the increment commits while still returning 401 to the client!`,
    codeSnippet: `@Transactional(noRollbackFor = BadCredentialsException.class)
public void login(String email, String pwd) { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', 'Transactions', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TX-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `@Transactional` method catches a `DataIntegrityViolationException` from `userRepo.save()`, returns `false`, and then Spring throws **`UnexpectedRollbackException: Transaction silently rolled back because it has been marked as rollback-only`**! Why?',
    answerMarkdown: `### Inner Repository Marked the Shared Tx \`rollback-only\`

The repository threw an unchecked exception inside the same shared transaction, marking it **\`rollback-only\`**. When your outer method swallowed the exception and returned normally, Spring tried to commit — and threw **\`UnexpectedRollbackException\`**!

### Fix
Don't catch & continue inside the same transaction; validate first (or run the risky write in a separate \`REQUIRES_NEW\` transaction if appropriate).`,
    codeSnippet: `// Better: check existsByEmail() or let exception bubble to @RestControllerAdvice!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', 'Transactions', 'Scenario'],
  }),
];
