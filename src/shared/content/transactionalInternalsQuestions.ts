import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-TXI-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.transactional-internals';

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
    tags: ['JPA', 'Spring', '@Transactional Internals'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const TRANSACTIONAL_INTERNALS_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-TXI-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `@Transactional` work internally in Spring?',
    answerMarkdown: `### Spring AOP Dynamic Proxy!

When Spring sees \`@Transactional\` on a bean, it wraps that bean inside a **proxy object** (CGLIB subclass or JDK dynamic proxy).

When a caller invokes \`orderService.placeOrder()\`:
1. The call hits the **proxy**, NOT your real bean!
2. \`TransactionInterceptor\` asks \`JpaTransactionManager\` to **open a transaction** (grab a DB connection, set \`autoCommit = false\`, bind to \`ThreadLocal\`).
3. The proxy calls your **real method**.
4. Normal return -> **\`commit()\`**; matching exception -> **\`rollback()\`**!`,
    codeSnippet: `Controller -> [OrderService$$Proxy] -> TransactionInterceptor (BEGIN)
                                     -> Real OrderService.placeOrder()
                                     -> TransactionInterceptor (COMMIT / ROLLBACK)`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TXI-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **self-invocation trap** with `@Transactional` (the #1 Spring interview question!)?',
    answerMarkdown: `### Calling \`this.methodB()\` Bypasses the Proxy!

If method \`A()\` (non-transactional) inside \`OrderService\` calls \`this.B()\` (\`@Transactional\`), the call goes **straight to \`this\`** — completely **skipping the Spring proxy**! So \`B()\`'s \`@Transactional\` (or \`REQUIRES_NEW\`, \`readOnly\`, etc.) is **silently ignored**!`,
    codeSnippet: `@Service
class OrderService {
    public void process() {
        this.saveOrder(); // BYPASSES proxy -> NO TRANSACTION!
    }

    @Transactional
    public void saveOrder() { ... }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TXI-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you fix the `@Transactional` self-invocation problem cleanly?',
    answerMarkdown: `### Two Clean Fixes

1. **BEST:** Extract \`saveOrder()\` into a **separate Spring bean** (e.g., \`OrderTxService\`) and inject it — calls now pass through its proxy!
2. Alternative: Use **\`TransactionTemplate\`** directly inside \`process()\`.`,
    codeSnippet: `// BEST FIX: separate bean so call passes through Spring proxy!
@Service
class OrderService {
    private final OrderTxService txService;

    public void process() {
        txService.saveOrder(); // GOES THROUGH PROXY -> TRANSACTION STARTS!
    }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TXI-004',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does `@Transactional` on a **`private`** method do nothing in standard Spring AOP?',
    options: [
      { id: 'A', text: 'Java forbids annotations on private methods' },
      { id: 'B', text: 'CGLIB subclass proxies cannot override private methods, so the proxy never intercepts them' },
      { id: 'C', text: 'private methods always run in read-only mode' },
      { id: 'D', text: 'Hibernate throws PrivateMethodException at startup' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Proxies Only Intercept \`public\` (Overridable) Methods

Spring AOP proxies intercept calls by overriding methods in a subclass (CGLIB) or implementing an interface (JDK). \`private\`, \`final\`, and \`static\` methods **cannot** be overridden — so \`@Transactional\` is silently ignored on them!`,
    codeSnippet: `// SILENTLY IGNORED:
@Transactional private void save() {}
@Transactional public final void saveFinal() {}
@Transactional public static void saveStatic() {}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'MCQ'],
  }),
  q({
    questionId: 'JPA-TXI-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between **JDK Dynamic Proxy** and **CGLIB Proxy** in Spring?',
    answerMarkdown: `### Interface Proxy vs Subclass Proxy

- **JDK Dynamic Proxy**: Creates a proxy implementing your class's **interface**.
- **CGLIB Proxy** (**Spring Boot default!**): Creates a **runtime subclass** extending your concrete class (doesn't require an interface, **but** cannot intercept \`final\` classes or \`private\`/\`final\` methods).`,
    codeSnippet: `// Spring Boot 2+ defaults to CGLIB (proxy-target-class=true)`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Foundation'],
  }),
  q({
    questionId: 'JPA-TXI-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you put `@Transactional` on a method called inside a bean\'s `@PostConstruct` or constructor?',
    answerMarkdown: `### Too Early — Proxy Isn't Wired Yet!

Inside the constructor or \`@PostConstruct\`, the call runs directly on the raw bean instance **before** external callers go through the AOP proxy — so \`@Transactional\` does **nothing**! Use \`ApplicationReadyEvent\` listener or \`TransactionTemplate\` for startup DB writes.`,
    codeSnippet: `@EventListener(ApplicationReadyEvent.class)
public void seedData() {
    seedService.insertDefaults(); // goes through proxy cleanly!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What role does `TransactionInterceptor` play inside Spring\'s proxy chain?',
    answerMarkdown: `### The Actual Method Interceptor

\`TransactionInterceptor\` (extending \`TransactionAspectSupport\`) intercepts every call to a \`@Transactional\` method and runs this exact lifecycle:
1. Reads metadata from \`@Transactional\` (\`propagation\`, \`isolation\`, \`readOnly\`, \`rollbackFor\`).
2. Calls \`createTransactionIfNecessary(...)\`.
3. Invokes your method (\`invocation.proceed()\`).
4. On exception: calls \`completeTransactionAfterThrowing(...)\` (checks \`rollbackRule\`).
5. On return: calls \`commitTransactionAfterReturning(...)\`.`,
    codeSnippet: `// Conceptual flow inside TransactionInterceptor:
TransactionInfo txInfo = createTransactionIfNecessary(tm, txAttr, joinpointId);
Object retVal;
try {
    retVal = invocation.proceedWithInvocation();
} catch (Throwable ex) {
    completeTransactionAfterThrowing(txInfo, ex);
    throw ex;
} finally {
    cleanupTransactionInfo(txInfo);
}
commitTransactionAfterReturning(txInfo);
return retVal;`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does Spring NOT fetch a real JDBC connection from HikariCP immediately when entering a `@Transactional` method (with `JpaTransactionManager` / lazy connection proxy)?',
    answerMarkdown: `### On-Demand Connection Acquisition

By default, Spring can still acquire a connection when Hibernate prepares a session, OR with **\`LazyConnectionDataSourceProxy\`**, the JDBC connection isn't checked out from HikariCP until the **first actual SQL statement** runs — saving connections on methods that return early from cache!`,
    codeSnippet: `// If a @Transactional method hits Redis cache & returns early,
// LazyConnectionDataSourceProxy avoids checking out ANY DB connection!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when a **custom AOP aspect** (`@Aspect`) AND `@Transactional` are both on the same method? Which runs first?',
    answerMarkdown: `### Controlled by \`@Order\`

Lower \`@Order\` number = **outermost wrapper** (runs **first** on entry, **last** on exit).
- \`@Transactional\` has order **\`Ordered.LOWEST_PRECEDENCE\`** by default.
- So a custom \`@Aspect\` with \`@Order(1)\` wraps **outside** \`@Transactional\` (great for a \`@Retryable\` aspect!).`,
    codeSnippet: `@Aspect
@Order(1) // wraps OUTSIDE @Transactional!
@Component
class RetryAspect { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `AspectJ` weaving mode (`AdviceMode.ASPECTJ`), and when would you ever use it?',
    answerMarkdown: `### Bytecode Weaving vs Proxies

With \`@EnableTransactionManagement(mode = AdviceMode.ASPECTJ)\`, AspectJ weaves transaction code **directly into \`.class\` bytecode** — so even \`private\` methods and self-invocation work! Rare in practice because it complicates builds; separating beans is much simpler.`,
    codeSnippet: `// Rarely needed — extracting a bean is simpler & easier to read`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does `TransactionStatus.isNewTransaction()` return in Spring?',
    answerMarkdown: `### Joined vs Newly Created

- \`true\` if entering this method **created a brand-new** transaction (e.g., first entry or \`REQUIRES_NEW\`).
- \`false\` if this method **joined an existing** outer transaction (default \`REQUIRED\`).`,
    codeSnippet: `boolean isNew = TransactionAspectSupport.currentTransactionStatus().isNewTransaction();`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does Spring\'s `@Transactional` ignore `rollbackFor` if the exception is caught in a `try/catch` inside the method?',
    answerMarkdown: `### The Proxy Only Sees Escaping Exceptions

\`TransactionInterceptor\` wraps the call from **outside**. If your \`try/catch\` swallows the exception and returns normally, \`completeTransactionAfterThrowing()\` is **never called**!`,
    codeSnippet: `// Proxy sees normal return -> COMMITS!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you mark a method `@Transactional(propagation = Propagation.REQUIRES_NEW)` and call it via `this.audit()` from inside the same class?',
    answerMarkdown: `### Self-Invocation Kills \`REQUIRES_NEW\`!

Because \`this.audit()\` bypasses the proxy, **NO new transaction is created** — it silently executes inside the outer transaction and **rolls back with it**! Put \`audit()\` in its own \`AuditService\` bean!`,
    codeSnippet: `// Move audit() to a separate @Service bean so REQUIRES_NEW actually runs!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does `@Transactional` work on **package-private** methods?',
    answerMarkdown: `### Yes in CGLIB — But Still Risky in Review

In modern Spring Boot (CGLIB subclass in the same package), package-private methods can be intercepted, **but** making \`@Transactional\` methods **\`public\`** is the clearest and safest convention (works with both JDK & CGLIB proxies!).`,
    codeSnippet: `// Always make @Transactional methods public for clarity and portability`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals'],
  }),
  q({
    questionId: 'JPA-TXI-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: In `OrderService`, `placeOrder()` (not `@Transactional`) calls `this.saveToDb()` (`@Transactional`). When `saveToDb()` throws `RuntimeException` after the first insert, the first insert is **NOT rolled back**! Why?',
    answerMarkdown: `### Self-Invocation Bypassed the Proxy

\`this.saveToDb()\` ran on the raw \`OrderService\` object — never hitting the proxy! Each repo call committed individually!

### Fix
Move \`saveToDb()\` to a separate \`OrderTxService\` bean (or annotate \`placeOrder()\` with \`@Transactional\`).`,
    codeSnippet: `// FIX: inject OrderTxService and call orderTxService.saveToDb()!`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXI-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You put `@Transactional` on a `private` helper method `persistAll()`. SonarQube flags it and tests confirm no rollback happens. Why?',
    answerMarkdown: `### CGLIB Cannot Override \`private\`

Spring proxies cannot intercept \`private\` methods. Make it a \`public\` method on a separate bean (or use \`TransactionTemplate\`).`,
    codeSnippet: `// Private @Transactional is a no-op!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXI-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer writes a `public final` method annotated with `@Transactional` in a Spring Boot `@Service`. Does it start a transaction?',
    answerMarkdown: `### No! \`final\` Blocks CGLIB Subclassing

CGLIB creates a subclass of your \`@Service\` to override methods. A \`final\` method cannot be overridden — so the proxy passes the call straight through with **no transaction**! Remove \`final\`.`,
    codeSnippet: `// Remove 'final' from @Transactional classes and methods!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXI-018',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: In production, an inner method annotated with `REQUIRES_NEW` runs in the SAME transaction as the outer method instead of its own. You checked it IS in a separate bean — wait, NO, someone called `self.audit()` by injecting the bean into itself? Wait, how do you verify in code whether a **new** transaction actually started?',
    answerMarkdown: `### Verify Inside the Method!

Log \`TransactionSynchronizationManager.getCurrentTransactionName()\` and \`TransactionAspectSupport.currentTransactionStatus().isNewTransaction()\`, or turn on \`logging.level.org.springframework.transaction.interceptor: TRACE\` to see Spring explicitly log \`Suspending current transaction, creating new transaction\`!`,
    codeSnippet: `logging:
  level:
    org.springframework.transaction.interceptor: TRACE`,
    codeLang: 'yaml',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXI-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You wrote a startup `@PostConstruct` method with `@Transactional` to seed roles, and it throws `LazyInitializationException` / commits inconsistently. How do you fix it?',
    answerMarkdown: `### Use \`ApplicationReadyEvent\`

\`@PostConstruct\` runs during bean init before proxies intercept the call. Switch to \`@EventListener(ApplicationReadyEvent.class)\` calling a separate transactional bean.`,
    codeSnippet: `@EventListener(ApplicationReadyEvent.class)
public void init() {
    roleSeedService.seedDefaults();
}`,
    codeLang: 'java',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Scenario'],
  }),
  q({
    questionId: 'JPA-TXI-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer puts `@Transactional` on an `interface` method vs the implementing class. Which one is safer with Spring Boot?',
    answerMarkdown: `### Always Put \`@Transactional\` on the **Concrete Class**!

Spring recommends placing \`@Transactional\` on the **implementation class/method** because interface annotations are **not** guaranteed to be inherited if switching between JDK and CGLIB proxies!`,
    codeSnippet: `// Place @Transactional on @Service class, NOT on the interface!`,
    codeLang: 'text',
    tags: ['JPA', 'Spring', '@Transactional Internals', 'Scenario'],
  }),
];
