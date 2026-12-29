import type { Question } from '../types.js';

const TS = '2026-12-29T23:53:00.000Z';
const BATCH = 'SB-AOP-18';
const CONCEPT = 'spring.spring-core.spring-aop';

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
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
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
    groupName: 'Spring Core',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Core', 'AOP', 'AspectJ'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SPRING_AOP_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-AOP-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Spring AOP (Aspect-Oriented Programming), and what problem does it solve?',
    hint: 'Modularizes **cross-cutting concerns** (logging, transactions, security, caching, metrics, retries) so you **don’t copy-paste boilerplate** into every single `@Service` method!',
    mentalModel:
      'Think of **cross-cutting concerns** as features that slice horizontally across *every* layer — logging, `@Transactional`, `@Cacheable`, `@PreAuthorize`, execution timing! Without AOP, every service method is buried under `try { startTx(); log(); ... commit(); } catch { rollback(); }`. **With Spring AOP**, your business method stays pure, while Spring wraps your bean in a **runtime proxy** that automatically runs the extra behavior around matching methods!',
    answerMarkdown: [
      '- **AOP** separates **cross-cutting concerns** (logging, security, transactions, metrics, retries) from core business logic.',
      '- **How Spring AOP works:** **Proxy-based runtime weaving** (JDK dynamic proxy or CGLIB subclass proxy) applied inside `BeanPostProcessor.postProcessAfterInitialization()`.',
      '- **Powered by AOP in Spring:** **`@Transactional`**, **`@Async`**, **`@Cacheable`**, **`@PreAuthorize`**, **`@Retryable`**!',
    ].join('\n'),
    codeSnippet: `@Aspect
@Component
class ExecutionTimeAspect {
    @Around("@annotation(TrackTime)") // Runs around any method marked @TrackTime!
    public Object measure(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try {
            return pjp.proceed(); // Executes the real target method!
        } finally {
            long ms = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
            System.out.println(pjp.getSignature().toShortString() + " took " + ms + " ms");
        }
    }
}`,
    rubric: [
      'Explains cross-cutting concerns with real examples',
      'Identifies runtime proxy-based weaving',
    ],
  }),
  q({
    questionId: 'SB-AOP-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Explain the core AOP terminology: Aspect, Advice, Pointcut, JoinPoint, Target, and Weaving.',
    hint: 'Think of a **security guard**: **Aspect** = the security policy; **Advice** = *what* to do (`@Before`/`@After`/`@Around`); **Pointcut** = *where* to apply it; **JoinPoint** = the *exact method call* happening right now!',
    mentalModel:
      'Keep these **6 words** crystal clear:\n- **Aspect:** The modular class holding the cross-cutting logic (`@Aspect`).\n- **JoinPoint:** A specific execution point in the app (in Spring AOP, **always a method execution**!).\n- **Pointcut:** The expression selecting *which* JoinPoints match (e.g., `execution(* com.acme.service.*.*(..))`).\n- **Advice:** The action executed at a matched JoinPoint (`@Before`, `@After`, `@AfterReturning`, `@AfterThrowing`, `@Around`).\n- **Target:** The real underlying bean being proxied.\n- **Weaving:** Linking aspects with target objects (**runtime proxying** in Spring AOP vs compile/load-time bytecode weaving in full AspectJ).',
    answerMarkdown: [
      '- **Aspect:** Class encapsulating cross-cutting logic (`@Aspect`).',
      '- **JoinPoint:** Point during execution (Spring AOP supports **method executions only**).',
      '- **Pointcut:** Predicate expression matching JoinPoints.',
      '- **Advice:** Code running at matched JoinPoints (`@Before`, `@After`, `@AfterReturning`, `@AfterThrowing`, `@Around`).',
      '- **Target:** Actual bean object wrapped by the proxy.',
      '- **Weaving:** Applying the aspect (Spring AOP = **runtime proxy**).',
    ].join('\n'),
    codeSnippet: `@Aspect // Aspect
@Component
class AuditAspect {
    // Pointcut: matches every method inside com.acme.service.*
    @Pointcut("execution(* com.acme.service.*.*(..))")
    void serviceMethods() {}

    // Advice: runs before every matched JoinPoint
    @Before("serviceMethods()")
    void audit(JoinPoint jp) {
        System.out.println("Calling: " + jp.getSignature().getName());
    }
}`,
    rubric: [
      'Accurately defines Aspect, JoinPoint, Pointcut, Advice, Target, and Weaving',
      'Notes Spring AOP supports method-execution JoinPoints only',
    ],
  }),
  q({
    questionId: 'SB-AOP-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 5 types of Advice in Spring AOP, and when does each run?',
    hint: '**`@Before`**, **`@AfterReturning`**, **`@AfterThrowing`**, **`@After` (`finally`)**, and the **most powerful one: `@Around`** (controls whether/when the target runs AND can modify args/return value/exceptions!).',
    mentalModel:
      'Think of wrapping a method in a `try/catch/finally`:\n- **`@Before`:** Runs *before* the method (cannot stop it unless throwing an exception).\n- **`@AfterReturning`:** Runs *only if* the method returns normally (can inspect `returning = "result"`).\n- **`@AfterThrowing`:** Runs *only if* the method throws (can inspect `throwing = "ex"`).\n- **`@After`:** Runs *always* like a `finally` block (success OR exception!).\n- **`@Around`:** Wraps the entire call — receives **`ProceedingJoinPoint`** and must call **`pjp.proceed()`**! Can measure time, cache/skip execution, retry on failure, or modify arguments/return value!',
    answerMarkdown: [
      '- **`@Before`:** Runs before target method.',
      '- **`@AfterReturning`:** Runs after normal completion (access return value).',
      '- **`@AfterThrowing`:** Runs if target throws an exception (access thrown exception).',
      '- **`@After`:** Always runs after method exits (`finally` semantics).',
      '- **`@Around`:** Full control via `ProceedingJoinPoint.proceed()` — timing, caching, retries, modifying args/return value.',
    ].join('\n'),
    codeSnippet: `@Aspect
@Component
class AllAdvicesDemo {
    @Before("execution(* com.acme.OrderService.place*(..))")
    void before(JoinPoint jp) { System.out.println("1. @Before"); }

    @Around("execution(* com.acme.OrderService.place*(..))")
    Object around(ProceedingJoinPoint pjp) throws Throwable {
        System.out.println("2. @Around (before proceed)");
        Object ret = pjp.proceed(); // MUST call proceed(), else target NEVER executes!
        System.out.println("3. @Around (after proceed)");
        return ret;
    }

    @AfterReturning(pointcut = "execution(* com.acme.OrderService.place*(..))", returning = "res")
    void afterReturn(Object res) { System.out.println("4. @AfterReturning: " + res); }

    @AfterThrowing(pointcut = "execution(* com.acme.OrderService.place*(..))", throwing = "ex")
    void afterThrow(Exception ex) { System.out.println("4. @AfterThrowing: " + ex.getMessage()); }

    @After("execution(* com.acme.OrderService.place*(..))")
    void afterFinally() { System.out.println("5. @After (finally)"); }
}`,
    rubric: [
      'Describes all 5 advice types and ProceedingJoinPoint.proceed()',
    ],
  }),
  q({
    questionId: 'SB-AOP-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Spring AOP and full AspectJ?',
    hint: '**Spring AOP** = **proxy-based, runtime weaving, Spring beans only, method executions only** (simple & covers 95% of apps). **AspectJ** = **bytecode weaving (compile/load-time), works on ANY object (`new`), constructors/fields/private/static methods**!',
    mentalModel:
      'Think of Spring AOP as the **80/20 lightweight subset**: zero extra compiler plugins, works out of the box with Spring Boot, uses AspectJ *annotation syntax* (`@Aspect`, `@Around`) — **just not AspectJ’s bytecode weaver!** Only reach for full AspectJ if you need to intercept **private methods, static methods, constructors, field access, or self-invocation**.',
    answerMarkdown: [
      '| Feature | Spring AOP | Full AspectJ |',
      '| --- | --- | --- |',
      '| **Weaving** | **Runtime proxy** (JDK/CGLIB) | Compile-time / Load-time bytecode weaving |',
      '| **Target objects** | **Spring beans only** | Any Java object (even `new`) |',
      '| **JoinPoints** | **Method executions only** (non-private) | Methods, constructors, fields, static, private |',
      '| **Self-invocation?** | **Bypassed!** | **Intercepted!** |',
      '| **Setup complexity** | Zero (built into Spring) | Needs AspectJ compiler / Java agent |',
    ].join('\n'),
    codeSnippet: `// Spring AOP CANNOT intercept:
//   - private methods
//   - static methods
//   - final methods (with CGLIB)
//   - self-invocation (this.otherMethod())
//   - objects created with new MyService()
// Full AspectJ CAN intercept all of the above via bytecode weaving!`,
    rubric: [
      'Contrasts runtime proxy vs bytecode weaving, supported join points, and self-invocation',
    ],
  }),
  q({
    questionId: 'SB-AOP-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the self-invocation problem in Spring AOP, and how do you fix it?',
    hint: 'Calling **`this.transactionalMethod()`** inside the **same bean** calls the **raw `this` object directly — completely BYPASSING the Spring proxy!** So `@Transactional`, `@Async`, `@Cacheable`, and custom `@Aspect` **silently DO NOT RUN**!',
    mentalModel:
      'Picture the proxy as a **security checkpoint standing in front of a building**:\n- **External call (`controller → service.methodB()`):** Walks **through the front gate (Proxy)** → AOP / `@Transactional` **RUNS!**\n- **Internal call (`service.methodA() → this.methodB()`):** Walks down an **internal hallway inside the building** → **never passes the gate (Proxy)!** `@Transactional` / `@Async` / `@Cacheable` is **completely skipped!**\n\n**Best fix:** Move `methodB()` into a **separate Spring bean** (cleanest, follows SRP!) and inject it!',
    answerMarkdown: [
      '- **Why:** Internal `this.methodB()` invokes the raw target object directly, **bypassing the AOP proxy**.',
      '- **Affects:** `@Transactional`, `@Async`, `@Cacheable`, `@Retryable`, and all custom `@Aspect` advices.',
      '- **Fix 1 *(Recommended)*:** Extract `methodB()` into a **separate `@Service` bean** and call it through the injected proxy.',
      '- **Fix 2:** Restructure so the caller invokes the proxied method directly (or use `TransactionTemplate` for programmatic transactions).',
    ].join('\n'),
    codeSnippet: `// BROKEN (self-invocation bypasses proxy -> NO transaction starts!):
@Service
class OrderService {
    void outer() {
        this.innerTx(); // Calls raw 'this', SKIPS Spring proxy!
    }
    @Transactional
    void innerTx() { /* SILENTLY runs WITHOUT a transaction! */ }
}

// FIXED (separate bean -> call goes THROUGH Spring proxy!):
@Service
class OrderTxHelper {
    @Transactional
    void innerTx() { /* Real transaction STARTS! */ }
}
@Service
class FixedOrderService {
    private final OrderTxHelper txHelper;
    FixedOrderService(OrderTxHelper txHelper) { this.txHelper = txHelper; }
    void outer() { txHelper.innerTx(); } // Goes through proxy!
}`,
    rubric: [
      'Explains internal this.method() bypasses proxy',
      'Lists affected annotations (@Transactional, @Async, @Cacheable)',
      'Fixes cleanly by extracting separate bean',
    ],
  }),
  q({
    questionId: 'SB-AOP-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the most common Pointcut designators in Spring AOP?',
    hint: 'Know **`execution()`**, **`within()`**, **`@annotation()`**, **`@within()`**, and **`args()`** — and combine them with `&&`, `||`, `!`!',
    mentalModel:
      'Memorize these **5 go-to pointcut designators**:\n- **`execution(...)`:** Most common — matches method signature (`execution(* com.acme.service.*.*(..))`).\n- **`within(...)`:** Matches all methods inside a type/package.\n- **`@annotation(...)`:** Matches methods carrying a custom annotation (`@annotation(TrackTime)`).\n- **`@within(...)`:** Matches all methods inside classes annotated with `@Service` / `@RestController`.\n- **`args(...)`:** Matches runtime argument types.',
    answerMarkdown: [
      '- **`execution(* pkg.Class.method(..))`:** Matches method signatures.',
      '- **`within(pkg..*)`:** Matches all join points inside package/class.',
      '- **`@annotation(MyAnno)`:** Matches methods annotated with `@MyAnno`.',
      '- **`@within(Service)`:** Matches all methods inside classes annotated with `@Service`.',
      '- **`bean(*Service)`:** Spring-only designator matching by bean name.',
    ].join('\n'),
    codeSnippet: `// Match any public method in service package annotated with @Audited:
@Pointcut("execution(public * com.acme.service..*(..)) && @annotation(Audited)")
void auditedServiceMethods() {}

// Match by Spring bean name:
@Pointcut("bean(*Controller)")
void allControllers() {}`,
    rubric: [
      'Covers execution, within, @annotation, @within, and bean',
    ],
  }),
  q({
    questionId: 'SB-AOP-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you forget to call pjp.proceed() inside an @Around advice?',
    hint: 'The **target method NEVER executes!** `@Around` returns whatever your advice returned (often `null` if you returned `null`), silently skipping business logic!',
    mentalModel:
      '`@Around` has **total control** over execution — if you don’t call `pjp.proceed()`, the target method is simply skipped! (Which is *actually useful* for caching — returning a cached value without calling the DB method — and *a nasty bug* if done accidentally!)',
    answerMarkdown: [
      '- The **target method is never invoked**.',
      '- The caller receives whatever value the `@Around` method returns instead (e.g., cached object or `null`).',
    ].join('\n'),
    codeSnippet: `@Around("@annotation(SimpleCache)")
Object cache(ProceedingJoinPoint pjp) throws Throwable {
    Object cached = lookupCache(pjp);
    if (cached != null) return cached; // Deliberately skips pjp.proceed()! (Cache HIT)
    return pjp.proceed();              // Cache MISS -> runs target method!
}`,
    rubric: [
      'States target method is skipped and shows intentional caching example',
    ],
  }),
  q({
    questionId: 'SB-AOP-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you control the execution order when MULTIPLE @Aspect classes match the same method?',
    hint: 'Annotate each aspect with **`@Order(1)`, `@Order(2)`** (or implement `Ordered`)! **Lower number = outer wrapper** (its `@Before` runs **FIRST**, its `@After` runs **LAST**)!',
    mentalModel:
      'Think of **Russian nesting dolls** around your target method: `@Order(1)` is the **outermost shell** (e.g., Logging/Tracing), `@Order(2)` is inside it (e.g., Security), `@Order(3)` is innermost (e.g., `@Transactional`). On the way **in**: `1 → 2 → 3 → Target`. On the way **out**: `Target → 3 → 2 → 1`!',
    answerMarkdown: [
      '- Use **`@Order(int)`** on each `@Aspect` class (**lower value = higher precedence = outermost proxy layer**).',
      '- Entry order: `Order(1)` → `Order(2)` → Target.',
      '- Exit order: Target → `Order(2)` → `Order(1)`.',
    ].join('\n'),
    codeSnippet: `@Aspect @Component @Order(1) class LoggingAspect {}   // Outermost: enters FIRST, exits LAST
@Aspect @Component @Order(2) class SecurityAspect {}  // Middle
@Aspect @Component @Order(3) class MetricsAspect {}   // Innermost: closest to target`,
    rubric: [
      'Explains @Order lower-number = outermost wrapper (LIFO exit)',
    ],
  }),
  q({
    questionId: 'SB-AOP-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why does Spring AOP NOT intercept `private` methods?',
    hint: 'Because **proxies (both JDK and CGLIB) can only override/intercept methods visible outside the class** (`public`, and `protected`/package-private with CGLIB)! `private` methods are statically bound and invisible to subclasses/interfaces.',
    mentalModel:
      'Neither a JDK interface proxy (interfaces only have `public` methods) nor a CGLIB subclass (subclasses can’t override `private` or `final` methods!) can intercept a `private` method.',
    answerMarkdown: [
      '- **JDK proxy:** Only intercepts `public` interface methods.',
      '- **CGLIB proxy:** Subclass cannot override **`private`**, **`static`**, or **`final`** methods.',
    ].join('\n'),
    codeSnippet: `// NEVER intercepted by Spring AOP (CGLIB cannot override!):
// private void save() {}
// final void save() {}
// static void save() {}`,
    rubric: [
      'Explains JDK/CGLIB visibility restrictions on private/final/static methods',
    ],
  }),
  // Scenario-based (5)
  q({
    questionId: 'SB-AOP-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You wrote a custom @LogExecutionTime annotation and an @Aspect with @Around("@annotation(LogExecutionTime)"), applied it to a method, and nothing logs! What are the top 4 reasons?',
    hint: 'Check: **(1) Self-invocation** (`this.foo()`), **(2) Missing `@Component` on the `@Aspect` class**, **(3) Method is `private`/`final`/`static`**, **(4) Wrong `@Retention` (missing `RUNTIME`) or AOP starter not on classpath!**',
    mentalModel:
      'The #1 real-world Spring AOP debugging checklist — 99% of “my aspect never fires!” bugs are one of these exact 4!',
    answerMarkdown: [
      '- **1. Missing `@Component` on the `@Aspect` class** (`@Aspect` alone is NOT picked up by `@ComponentScan`!).',
      '- **2. Self-invocation:** Called via `this.method()` inside the same class.',
      '- **3. Method modifier:** Method is `private`, `final`, or `static`.',
      '- **4. Missing `@Retention(RetentionPolicy.RUNTIME)`** on `@LogExecutionTime` (or missing `spring-boot-starter-aop`!).',
    ].join('\n'),
    codeSnippet: `// Checklist:
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME) // Must be RUNTIME!
@interface LogExecutionTime {}

@Aspect
@Component // Must ALSO have @Component!
class TimingAspect {
    @Around("@annotation(LogExecutionTime)")
    Object time(ProceedingJoinPoint pjp) throws Throwable { return pjp.proceed(); }
}`,
    rubric: [
      'Lists missing @Component, self-invocation, private/final/static, and RUNTIME retention',
    ],
  }),
  q({
    questionId: 'SB-AOP-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to log the user, method name, duration, and exception of every @RestController endpoint without editing 40 controllers. How?',
    hint: 'Write a single **`@Aspect` with `@Around("@within(org.springframework.web.bind.annotation.RestController)")`** (or a Spring MVC `HandlerInterceptor` / Filter if you also need HTTP status codes & headers!).',
    mentalModel:
      'One 15-line `@Aspect` automatically instruments all 40 controllers cleanly — zero boilerplate duplicated across endpoints!',
    answerMarkdown: [
      '- Use **`@Around("@within(org.springframework.web.bind.annotation.RestController)")`** to time and log every controller method invocation + exception.',
      '- Note: if you need raw **HTTP status codes, headers, or request body size**, prefer a **Servlet `Filter`** or **`HandlerInterceptor`**.',
    ].join('\n'),
    codeSnippet: `@Aspect
@Component
class ControllerAuditAspect {
    @Around("@within(org.springframework.web.bind.annotation.RestController)")
    Object audit(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try {
            return pjp.proceed();
        } catch (Throwable ex) {
            System.err.println("Failed " + pjp.getSignature().toShortString() + ": " + ex.getMessage());
            throw ex; // Always rethrow so @RestControllerAdvice handles HTTP status!
        } finally {
            long ms = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
            System.out.println(pjp.getSignature().toShortString() + " (" + ms + " ms)");
        }
    }
}`,
    rubric: [
      'Uses @within(RestController) and rethrows exception',
      'Notes Filter/HandlerInterceptor alternative for HTTP-level details',
    ],
  }),
  q({
    questionId: 'SB-AOP-012',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your @Around aspect catches an exception, logs it, and returns `null` instead of rethrowing — and suddenly @Transactional stops rolling back! Why?',
    hint: '**Because `@Transactional` is itself an AOP aspect!** If your outer `@Around` **swallows the exception**, `@Transactional` never sees it (or if inner, caller thinks it succeeded!) — **ALWAYS rethrow exceptions** inside logging/timing aspects!',
    mentalModel:
      'Never swallow exceptions inside cross-cutting aspects unless you intentionally want to suppress them (like a `@Fallback` or `@Retryable` aspect)!',
    answerMarkdown: [
      '- **Cause:** Swallowing the exception hides the failure from `@Transactional` (and `@RestControllerAdvice`), preventing rollback.',
      '- **Fix:** Always **`throw ex;`** after logging in `@Around` (or use **`@AfterThrowing`** which cannot swallow exceptions!).',
    ].join('\n'),
    codeSnippet: `// BROKEN: swallows ex -> caller/tx thinks method succeeded!
// catch (Exception ex) { log.error(ex); return null; }

// FIXED: log AND rethrow!
// catch (Throwable ex) { log.error(ex); throw ex; }`,
    rubric: [
      'Explains swallowed exception prevents rollback and advises rethrowing / @AfterThrowing',
    ],
  }),
  q({
    questionId: 'SB-AOP-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to implement a custom @Retry(times = 3) annotation for flaky external API calls using Spring AOP. Sketch it cleanly.',
    hint: 'Define **`@Retry(int times() default 3)`** (`RUNTIME`), then write an **`@Around("@annotation(retry)")`** loop catching transient exceptions and calling `pjp.proceed()` up to `retry.times()`!',
    mentalModel:
      'Notice how Spring binds the annotation instance right into the advice parameter (`@annotation(retry)` matching parameter `Retry retry`) — giving you zero-reflection access to `retry.times()`! *(In production, note **Resilience4j `@Retry`** or **Spring Retry** adds backoff, jitter, and exception filtering.)*',
    answerMarkdown: [
      '- Bind the annotation instance directly via **`@Around("@annotation(retry)")`**.',
      '- Loop up to `retry.times()`, rethrowing the last exception if all attempts fail.',
      '- Mention **Resilience4j** / **Spring Retry** for production backoff + jitter.',
    ].join('\n'),
    codeSnippet: `@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@interface Retry { int times() default 3; }

@Aspect @Component
class RetryAspect {
    @Around("@annotation(retry)")
    Object doRetry(ProceedingJoinPoint pjp, Retry retry) throws Throwable {
        Throwable last = null;
        for (int attempt = 1; attempt <= retry.times(); attempt++) {
            try {
                return pjp.proceed();
            } catch (Throwable ex) {
                last = ex;
            }
        }
        throw last;
    }
}`,
    rubric: [
      'Shows clean annotation binding and retry loop rethrowing last failure',
      'Mentions Resilience4j / Spring Retry for production use',
    ],
  }),
  q({
    questionId: 'SB-AOP-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have @Around advice that should ONLY apply to methods returning a `ResponseEntity`. How do you write the pointcut?',
    hint: 'Specify the return type right inside **`execution(org.springframework.http.ResponseEntity *(..))`**!',
    mentalModel:
      'Pointcut syntax is **`execution(<modifiers> <return-type> <declaring-type>.<method-name>(<params>))`** — swapping `*` for `ResponseEntity` narrows cleanly!',
    answerMarkdown: [
      '- Specify `ResponseEntity` (or `ResponseEntity+` for subclasses) as the return type in `execution(...)`.',
    ].join('\n'),
    codeSnippet: `@Around("execution(org.springframework.http.ResponseEntity *(..))")
Object wrapResponseEntity(ProceedingJoinPoint pjp) throws Throwable {
    return pjp.proceed();
}`,
    rubric: [
      'Uses execution() with explicit return type',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-AOP-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Spring AOP advice gives you full control to skip execution, retry, or modify the return value of a target method?',
    hint: 'Receives `ProceedingJoinPoint`!',
    mentalModel: '**`@Around`** wraps the entire invocation and controls `pjp.proceed()`.',
    answerMarkdown: '**`@Around`**.',
    codeSnippet: `@Around("...") Object wrap(ProceedingJoinPoint pjp) throws Throwable { return pjp.proceed(); }`,
    options: [
      { id: 'A', text: '@Before' },
      { id: 'B', text: '@After' },
      { id: 'C', text: '@AfterReturning' },
      { id: 'D', text: '@Around' },
    ],
    correctAnswers: ['D'],
    rubric: ['Identifies @Around advice'],
    tags: ['Spring Core', 'AOP', 'MCQ'],
  }),
  q({
    questionId: 'SB-AOP-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which types of JoinPoints does Spring AOP support?',
    hint: 'Compare Spring AOP vs full AspectJ!',
    mentalModel: 'Spring AOP is proxy-based, so it supports **method execution JoinPoints only** (no constructor or field access weaving).',
    answerMarkdown: '**Method executions only** (on Spring-managed beans).',
    codeSnippet: `// Spring AOP -> method executions on Spring beans only
// Full AspectJ -> methods, constructors, fields, static initializers`,
    options: [
      { id: 'A', text: 'Constructors, fields, and methods' },
      { id: 'B', text: 'Method executions on Spring beans only' },
      { id: 'C', text: 'Static methods and field reads only' },
      { id: 'D', text: 'Private methods only' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Spring AOP only supports method execution JoinPoints'],
    tags: ['Spring Core', 'AOP', 'MCQ'],
  }),
  q({
    questionId: 'SB-AOP-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Two aspects match the same method: LoggingAspect (@Order(1)) and SecurityAspect (@Order(2)). Which @Before runs FIRST?',
    hint: 'Lower `@Order` number = higher precedence!',
    mentalModel: '`@Order(1)` is the **outermost** wrapper — its `@Before` runs **first** and its `@After` runs **last**!',
    answerMarkdown: '**`LoggingAspect` (`@Order(1)`)** runs first (and exits last).',
    codeSnippet: `// Entry: @Order(1) -> @Order(2) -> Target
// Exit:  Target -> @Order(2) -> @Order(1)`,
    options: [
      { id: 'A', text: 'LoggingAspect (@Order(1))' },
      { id: 'B', text: 'SecurityAspect (@Order(2))' },
      { id: 'C', text: 'Random order' },
      { id: 'D', text: 'Startup fails with conflict' },
    ],
    correctAnswers: ['A'],
    rubric: ['Knows lower @Order runs first on entry'],
    tags: ['Spring Core', 'AOP', 'Order', 'MCQ'],
  }),
  q({
    questionId: 'SB-AOP-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'You annotate a class with `@Aspect` (WITHOUT `@Component` or `@Bean`). Will Spring Boot register it as an aspect?',
    hint: 'Is `@Aspect` meta-annotated with `@Component`?',
    mentalModel: '**No!** `@Aspect` comes from `org.aspectj.lang.annotation` — it is **NOT** a Spring stereotype! You **must** also add **`@Component`** (or declare it via `@Bean`).',
    answerMarkdown: '**No** — `@Aspect` is not meta-annotated with `@Component`; add **`@Component`** so Spring scans it.',
    codeSnippet: `@Aspect
@Component // REQUIRED! @Aspect alone is NOT component-scanned!
class MyAspect {}`,
    options: [
      { id: 'A', text: 'Yes — @Aspect includes @Component' },
      { id: 'B', text: 'No — you must also add @Component or declare it as a @Bean' },
      { id: 'C', text: 'Only if @EnableAspectJAutoProxy is absent' },
      { id: 'D', text: 'Yes, for @Before only' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Aspect requires @Component / @Bean'],
    tags: ['Spring Core', 'AOP', 'Trap', 'MCQ'],
  }),
];
