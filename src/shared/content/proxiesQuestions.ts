import type { Question } from '../types.js';

const TS = '2026-12-29T23:54:00.000Z';
const BATCH = 'SB-PRX-18';
const CONCEPT = 'spring.spring-core.proxies';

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
    tags: ['Spring Core', 'Proxies', 'JDK Proxy', 'CGLIB'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const PROXIES_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-PRX-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Proxy in Spring, and why does Spring rely heavily on proxies?',
    hint: 'A **wrapper object** generated at runtime that stands in front of your real bean — intercepting method calls to add **`@Transactional`, `@Async`, `@Cacheable`, `@PreAuthorize`, `@Configuration` singletons, `@Lazy`, and `@RequestScope`**!',
    mentalModel:
      'Think of a Spring Proxy as a **bodyguard / receptionist** standing between the caller and your real bean: when `OrderController` calls `orderService.placeOrder()`, it is *actually* calling **`orderServiceProxy.placeOrder()`**! The proxy starts the DB transaction, delegates to the real `OrderService`, and commits (or rolls back on exception) — all **without modifying your business code**!',
    answerMarkdown: [
      '- **Spring Proxy:** A runtime-generated wrapper object standing in front of a target bean to intercept calls and add cross-cutting behavior.',
      '- **Powered by proxies in Spring:** `@Transactional`, `@Async`, `@Cacheable`, `@PreAuthorize`, `@Retryable`, `@Aspect`, `@Configuration` (Full Mode), `@Lazy`, `@RequestScope`/`@SessionScope`.',
    ].join('\n'),
    codeSnippet: `// Caller invokes the PROXY, which wraps the real target bean:
//   Controller -> [ OrderService$$SpringCGLIB Proxy ] -> real OrderService
//                       |-- begins DB transaction
//                       |-- calls real.placeOrder()
//                       |-- commits (or rolls back on RuntimeException)

System.out.println(orderService.getClass().getName());
// Prints: com.acme.OrderService$$SpringCGLIB$$0`,
    rubric: [
      'Defines proxy wrapper pattern and lists key Spring features powered by proxies',
    ],
  }),
  q({
    questionId: 'SB-PRX-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a JDK Dynamic Proxy and a CGLIB Proxy?',
    hint: '**JDK Dynamic Proxy** = **implements the bean’s INTERFACE** (`java.lang.reflect.Proxy`, standard JDK, **cannot proxy classes without interfaces**). **CGLIB Proxy** = **generates a runtime SUBCLASS** (`extends MyService`, **cannot proxy `final` classes/methods!**).',
    mentalModel:
      'Compare them side by side in 5 seconds:\n- **JDK Dynamic Proxy:** Generates a *sibling class implementing the same interface* (`implements PaymentService`). Built into the JDK! Downside: if your bean has **no interface**, it can’t be used — and casting to the concrete class (`(StripePaymentService) bean`) throws **`ClassCastException`**!\n- **CGLIB Proxy:** Generates a *child subclass* (`class OrderService$$SpringCGLIB$$0 extends OrderService`). Works **even without an interface**! Downside: **cannot subclass `final` classes** or **override `final` / `private` / `static` methods**!',
    answerMarkdown: [
      '| Feature | JDK Dynamic Proxy | CGLIB Proxy |',
      '| --- | --- | --- |',
      '| **Mechanism** | **Implements interface** (`Proxy.newProxyInstance`) | **Extends target class** (bytecode subclass) |',
      '| **Requires interface?** | **Yes** | No |',
      '| **Works on `final` class?** | Yes (via interface) | **No** (cannot subclass `final`!) |',
      '| **Overrides `final` method?** | Yes (interface method isn’t final) | **No** (silently bypasses advice!) |',
      '| **Spring Boot default** | Only when `proxy-target-class=false` | **Default (`true`) since Spring Boot 2.0!** |',
    ].join('\n'),
    codeSnippet: `// 1. JDK Dynamic Proxy: implements interface ONLY
//    class $Proxy12 implements OrderService { ... }
//    -> Casting to (OrderServiceImpl) throws ClassCastException!

// 2. CGLIB Proxy (Spring Boot 2.0+ / 3.x DEFAULT!): extends concrete class
//    class OrderServiceImpl$$SpringCGLIB$$0 extends OrderServiceImpl { ... }
//    -> Works with OR without interface; CANNOT override final/private/static methods!`,
    rubric: [
      'Contrasts interface implementation vs bytecode subclassing',
      'Notes final class/method limitation on CGLIB and Spring Boot default',
    ],
  }),
  q({
    questionId: 'SB-PRX-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Which proxy type does Spring Boot use by default — JDK Dynamic Proxy or CGLIB?',
    hint: '**CGLIB (`spring.aop.proxy-target-class=true`)** has been the **default since Spring Boot 2.0** (even when the bean implements an interface!)!',
    mentalModel:
      'In old plain Spring (4.x / Boot 1.x), JDK proxy was default when an interface existed — which caused endless `ClassCastException` and `BeanNotOfRequiredTypeException` errors whenever someone injected the concrete class (`OrderServiceImpl`)! **Spring Boot 2.0+ switched the default to CGLIB** (`proxy-target-class=true`) to eliminate those surprises!',
    answerMarkdown: [
      '- **Spring Boot 2.0+ / 3.x default:** **CGLIB** (`spring.aop.proxy-target-class=true`).',
      '- **Why:** Prevents `ClassCastException` / injection failures when injecting concrete classes instead of interfaces.',
      '- To opt back into JDK proxies when interfaces exist, set **`spring.aop.proxy-target-class=false`**.',
    ].join('\n'),
    codeSnippet: `# application.properties:
# Default in Spring Boot 2.0+ and 3.x (CGLIB):
spring.aop.proxy-target-class=true

# Switch to JDK Dynamic Proxies (when beans implement interfaces):
# spring.aop.proxy-target-class=false`,
    rubric: [
      'States CGLIB is default since Spring Boot 2.0',
      'Names spring.aop.proxy-target-class property',
    ],
  }),
  q({
    questionId: 'SB-PRX-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does marking a `@Transactional` method as `final` silently break transactions with CGLIB?',
    hint: 'CGLIB generates a **subclass** to override the method and add transaction begin/commit/rollback — **`final` prevents overriding**, so the **proxy cannot wrap it** and the method executes **directly on the un-intercepted bytecode**!',
    mentalModel:
      'No compile error, no startup error — just a **completely missing database transaction** in production! Always keep `@Transactional`, `@Async`, `@Cacheable`, and AOP-advised methods **non-`final` and `public`** (and check Kotlin classes, which are `final` by default — requiring the `kotlin-spring` `all-open` plugin!).',
    answerMarkdown: [
      '- CGLIB intercepts methods by **overriding** them in a generated subclass.',
      '- A **`final` method cannot be overridden**, so CGLIB silently skips adding the interceptor — **`@Transactional` never starts!**',
      '- *(Bonus: in Kotlin, all classes/methods are `final` by default — Spring Boot enables the `all-open` plugin automatically.)*',
    ].join('\n'),
    codeSnippet: `// BROKEN with CGLIB: compiles & starts with NO error, but NO transaction runs!
@Service
class PaymentService {
    @Transactional
    public final void charge() { // final prevents CGLIB subclass override!
        // Runs WITHOUT a transaction!
    }
}

// FIXED: remove 'final'!
@Service
class SafePaymentService {
    @Transactional
    public void charge() { /* Proxied properly! */ }
}`,
    rubric: [
      'Explains CGLIB cannot override final methods and transaction silently skips',
    ],
  }),
  q({
    questionId: 'SB-PRX-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can you check at runtime whether a Spring bean is a JDK Dynamic Proxy or a CGLIB Proxy?',
    hint: 'Use Spring’s **`AopUtils`** helper: **`AopUtils.isAopProxy(bean)`**, **`AopUtils.isJdkDynamicProxy(bean)`**, and **`AopUtils.isCglibProxy(bean)`** — plus `AopUtils.getTargetClass(bean)`!',
    mentalModel:
      'Instead of brittle `getName().contains("CGLIB")` string checks, Spring gives you the clean built-in utility class `org.springframework.aop.support.AopUtils`!',
    answerMarkdown: [
      '- **`AopUtils.isAopProxy(bean)`** → `true` if proxied at all.',
      '- **`AopUtils.isJdkDynamicProxy(bean)`** → `true` if JDK interface proxy.',
      '- **`AopUtils.isCglibProxy(bean)`** → `true` if CGLIB subclass proxy.',
      '- **`AopUtils.getTargetClass(bean)`** → unwraps the real target class behind the proxy.',
    ].join('\n'),
    codeSnippet: `System.out.println("isProxy:     " + AopUtils.isAopProxy(orderService));
System.out.println("isJdkProxy:  " + AopUtils.isJdkDynamicProxy(orderService));
System.out.println("isCglib:     " + AopUtils.isCglibProxy(orderService));
System.out.println("targetClass: " + AopUtils.getTargetClass(orderService).getSimpleName());`,
    rubric: [
      'Names AopUtils helper methods',
    ],
  }),
  q({
    questionId: 'SB-PRX-006',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'How does JDK Dynamic Proxy work under the hood with Proxy.newProxyInstance() and InvocationHandler?',
    hint: 'You pass **3 arguments** — `(ClassLoader, interfaces[], InvocationHandler)` — and the JDK generates bytecode implementing those interfaces where **every method call funnels into `invoke(proxy, method, args)`**!',
    mentalModel:
      'Knowing how to write a 10-line JDK proxy **without Spring** proves you truly understand what Spring does under the hood!',
    answerMarkdown: [
      '- `Proxy.newProxyInstance(classLoader, interfaces, handler)` dynamically generates a class extending `java.lang.reflect.Proxy` and implementing `interfaces`.',
      '- Every call on the proxy dispatches to **`InvocationHandler.invoke(Object proxy, Method method, Object[] args)`**.',
    ].join('\n'),
    codeSnippet: `interface Greeting { String hello(String name); }

Greeting target = name -> "Hello, " + name;

Greeting proxy = (Greeting) Proxy.newProxyInstance(
    Greeting.class.getClassLoader(),
    new Class<?>[]{Greeting.class},
    (p, method, args) -> {
        System.out.println("BEFORE: " + method.getName());
        Object result = method.invoke(target, args); // Delegate to real target
        System.out.println("AFTER:  " + method.getName());
        return result;
    }
);

System.out.println(proxy.hello("Spring"));
// Output: BEFORE: hello -> AFTER: hello -> Hello, Spring`,
    rubric: [
      'Explains Proxy.newProxyInstance + InvocationHandler.invoke() mechanics',
    ],
  }),
  q({
    questionId: 'SB-PRX-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does CGLIB NOT require a no-arg constructor in modern Spring (Spring 4+)?',
    hint: 'Spring bundles **Objenesis** (`org.springframework.objenesis`), which allocates a proxy subclass instance **without invoking its constructor at all**!',
    mentalModel:
      'In old Spring, CGLIB proxies forced you to add a dummy protected no-arg constructor to every constructor-injected `@Service`! Since **Spring 4.0**, Spring uses **Objenesis** to bypass constructor invocation completely when instantiating the CGLIB proxy — meaning **pure constructor injection + CGLIB works seamlessly!**',
    answerMarkdown: [
      '- Spring uses **Objenesis** internally to instantiate CGLIB proxy subclasses **without calling the target constructor**.',
      '- Also prevents constructor logic from running **twice** (once for real bean, once for proxy!).',
    ].join('\n'),
    codeSnippet: `// Works seamlessly with CGLIB even with NO no-arg constructor (thanks to Objenesis!):
@Service
@Transactional
class InvoiceService {
    private final InvoiceRepo repo;
    InvoiceService(InvoiceRepo repo) { this.repo = repo; } // Only 1 constructor, runs ONCE!
}`,
    rubric: [
      'Names Objenesis and notes constructor is not called twice',
    ],
  }),
  q({
    questionId: 'SB-PRX-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Where else does Spring use proxies besides AOP / @Transactional?',
    hint: 'Name **5+ places**: **`@Async`**, **`@Cacheable`**, **`@Configuration` (Full Mode)**, **`@Lazy`**, **`@RequestScope` / `@SessionScope`**, and **Spring Data JPA Repositories**!',
    mentalModel:
      'Once you see proxies, you see them *everywhere* in Spring! Every magic annotation in Spring Boot is usually a runtime proxy quietly intercepting calls.',
    answerMarkdown: [
      '- **`@Transactional`** (transaction begin/commit/rollback)',
      '- **`@Async`** (dispatches call to executor thread pool)',
      '- **`@Cacheable` / `@CacheEvict`** (Redis/Caffeine cache lookup)',
      '- **`@PreAuthorize`** (Spring Security method auth)',
      '- **`@Configuration`** (Full Mode singleton `@Bean` interception)',
      '- **`@Lazy`** & **`@RequestScope` / `@SessionScope`** (lazy/scoped proxies)',
      '- **Spring Data JPA `JpaRepository`** (dynamic proxy backed by `SimpleJpaRepository`)',
    ].join('\n'),
    codeSnippet: `// All of these are Spring proxies under the hood:
// 1. @Transactional  -> TransactionInterceptor
// 2. @Async          -> AsyncExecutionInterceptor
// 3. @Cacheable      -> CacheInterceptor
// 4. @Configuration  -> CGLIB BeanMethodInterceptor
// 5. JpaRepository   -> JDK Dynamic Proxy -> SimpleJpaRepository`,
    rubric: [
      'Names at least 5 distinct proxy-powered Spring features',
    ],
  }),
  // Scenario-based (5)
  q({
    questionId: 'SB-PRX-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You switch spring.aop.proxy-target-class=false, and startup crashes with BeanNotOfRequiredTypeException when injecting OrderServiceImpl. Why?',
    hint: '**JDK Dynamic Proxy only implements the *interface* (`OrderService`), NOT the concrete class (`OrderServiceImpl`)!** So Spring cannot assign `$Proxy42` to a field/param typed as `OrderServiceImpl`!',
    mentalModel:
      'Classic JDK proxy pitfall: when `proxy-target-class=false` and `OrderServiceImpl implements OrderService`, the bean stored in Spring is a `$Proxy` implementing `OrderService` — it is **NOT** an `instanceof OrderServiceImpl`! Fix: **inject by interface (`OrderService`)** or switch back to **CGLIB (`proxy-target-class=true`)**.',
    answerMarkdown: [
      '- **Cause:** JDK proxy implements only the interface (`OrderService`), so it cannot be cast to concrete `OrderServiceImpl`.',
      '- **Fix 1 *(Best)*:** Inject by **interface** (`OrderService`).',
      '- **Fix 2:** Keep Spring Boot’s default **CGLIB** (`spring.aop.proxy-target-class=true`).',
    ].join('\n'),
    codeSnippet: `// BROKEN with JDK proxy (proxy-target-class=false):
// MyController(OrderServiceImpl impl) {} // BeanNotOfRequiredTypeException!

// FIXED: always depend on the interface!
MyController(OrderService service) {} // Works with BOTH JDK and CGLIB proxies!`,
    rubric: [
      'Explains JDK proxy implements interface only and cannot cast to concrete class',
    ],
  }),
  q({
    questionId: 'SB-PRX-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A field inside a CGLIB-proxied `@Service` appears to be `null` when accessed directly via `proxiedBean.someField` from another class (even though `proxiedBean.getSomeField()` works!). Why?',
    hint: '**CGLIB proxy fields are uninitialized shells!** Method calls (`getSomeField()`) are **intercepted and routed to the real target object**, whereas **direct field access (`proxy.someField`) reads the proxy’s own empty field (`null`)**!',
    mentalModel:
      'Never access `public`/package-private fields directly on Spring beans — **always go through methods/getters!**',
    answerMarkdown: [
      '- **Cause:** CGLIB proxy does **not** copy target field values into the proxy subclass (allocated via Objenesis). Only **method calls** delegate to the real target.',
      '- **Fix:** Make bean fields `private` and always access them via **methods**.',
    ].join('\n'),
    codeSnippet: `// BROKEN: reads CGLIB proxy's uninitialized shell field -> NULL!
// String x = myProxiedService.publicField;

// FIXED: method call is intercepted and delegated to real target -> works!
String x = myProxiedService.getValue();`,
    rubric: [
      'Explains CGLIB proxy shell fields are null and only method calls delegate',
    ],
  }),
  q({
    questionId: 'SB-PRX-011',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your @Service method calls `this.asyncMethod()` annotated with @Async, and it runs synchronously on the HTTP thread instead of the thread pool! Why and how do you fix it?',
    hint: '**Self-invocation bypassed the `@Async` proxy!** Calling `this.asyncMethod()` never passes through Spring’s proxy wrapper — **move `asyncMethod()` into a separate `@Service` bean** and call it through the injected proxy!',
    mentalModel:
      'Same exact root cause as `@Transactional` self-invocation — every proxy-based annotation (`@Async`, `@Transactional`, `@Cacheable`, `@PreAuthorize`, `@Retryable`) fails on `this.method()`!',
    answerMarkdown: [
      '- **Cause:** `this.asyncMethod()` bypasses the Spring `@Async` proxy, executing synchronously on the caller thread.',
      '- **Fix:** Extract `asyncMethod()` into a **separate Spring bean** (e.g., `NotificationAsyncService`) and inject it.',
    ].join('\n'),
    codeSnippet: `// FIXED: call goes through injected Spring proxy -> runs on @Async thread pool!
@Service
class NotificationAsyncService {
    @Async
    void sendEmailAsync(String to) {
        System.out.println("Running on async pool: " + Thread.currentThread().getName());
    }
}

@Service
class SignupService {
    private final NotificationAsyncService notifier;
    SignupService(NotificationAsyncService notifier) { this.notifier = notifier; }
    void signup(String email) { notifier.sendEmailAsync(email); } // Proxied!
}`,
    rubric: [
      'Identifies self-invocation bypassing @Async proxy and fixes via separate bean',
    ],
  }),
  q({
    questionId: 'SB-PRX-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An `@Async` or `@Transactional` bean is tested with reflection and `bean.getClass().getAnnotation(Transactional.class)` returns `null`! Why?',
    hint: 'Because **`bean` is the *proxy class* (`MyService$$SpringCGLIB$$0`)**, not the real target class! Use **`AopUtils.getTargetClass(bean)`** or **`AnnotationUtils.findAnnotation(...)`**!',
    mentalModel:
      'Annotations without `@Inherited` aren’t copied directly onto generated CGLIB/JDK proxy classes — so raw `getClass().getAnnotation(...)` misses them!',
    answerMarkdown: [
      '- **Cause:** `bean.getClass()` returns the generated proxy class, not the target class.',
      '- **Fix:** Unwrap using **`AopUtils.getTargetClass(bean)`** or use Spring’s **`AnnotationUtils.findAnnotation(cls, Transactional.class)`**.',
    ].join('\n'),
    codeSnippet: `Class<?> realClass = AopUtils.getTargetClass(serviceBean);
Transactional tx = AnnotationUtils.findAnnotation(realClass, Transactional.class);`,
    rubric: [
      'Explains proxy class hides target annotations and uses AopUtils.getTargetClass()',
    ],
  }),
  q({
    questionId: 'SB-PRX-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring Boot microservice is moving to GraalVM Native Image (AOT). How do dynamic runtime proxies affect it?',
    hint: 'Native Image **forbids arbitrary runtime bytecode generation!** Spring AOT (Spring Boot 3+) **pre-computes CGLIB/JDK proxy hints & classes at *build time*** — keeping proxy rules clean (no reflection tricks) is key!',
    mentalModel:
      'Because GraalVM compiles bytecode ahead of time (closed-world assumption), Spring Boot 3’s **AOT engine** analyzes your beans at build time and emits exact proxy definitions + `RuntimeHints` so `@Transactional` and `@Configuration` proxies work natively!',
    answerMarkdown: [
      '- GraalVM Native Image uses closed-world AOT compilation (cannot generate arbitrary bytecode at runtime).',
      '- **Spring Boot 3 AOT** pre-generates proxy classes and `RuntimeHints` at **build time**.',
    ].join('\n'),
    codeSnippet: `// Spring Boot 3 AOT pre-generates proxy metadata during:
// ./mvnw -Pnative native:compile`,
    rubric: [
      'Mentions closed-world constraint and Spring Boot 3 AOT build-time proxy hints',
    ],
  }),
  // MCQs (5)
  q({
    questionId: 'SB-PRX-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which proxy mechanism does Spring Boot 3 use by default even when a @Service implements an interface?',
    hint: 'Default value of `spring.aop.proxy-target-class`!',
    mentalModel: 'Since Spring Boot 2.0, **CGLIB** (`proxy-target-class=true`) is the default.',
    answerMarkdown: '**CGLIB** (`spring.aop.proxy-target-class=true`).',
    codeSnippet: `// Spring Boot 2.0+ / 3.x default: CGLIB`,
    options: [
      { id: 'A', text: 'JDK Dynamic Proxy' },
      { id: 'B', text: 'CGLIB subclass proxy' },
      { id: 'C', text: 'Compile-time AspectJ weaving' },
      { id: 'D', text: 'No proxy is used' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows CGLIB is Spring Boot default'],
    tags: ['Spring Core', 'Proxies', 'CGLIB', 'MCQ'],
  }),
  q({
    questionId: 'SB-PRX-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of the following CANNOT be proxied by CGLIB?',
    hint: 'CGLIB works by **extending** a class and **overriding** its methods!',
    mentalModel: 'A **`final` class** (or `final` / `private` / `static` method) cannot be subclassed/overridden by CGLIB.',
    answerMarkdown: 'A **`final` class** (cannot be subclassed by CGLIB).',
    codeSnippet: `// CGLIB cannot extend final classes or override final/private/static methods!`,
    options: [
      { id: 'A', text: 'A class without any interface' },
      { id: 'B', text: 'A class with constructor injection only' },
      { id: 'C', text: 'A final class' },
      { id: 'D', text: 'A class with @Service' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows final classes cannot be subclassed by CGLIB'],
    tags: ['Spring Core', 'CGLIB', 'MCQ'],
  }),
  q({
    questionId: 'SB-PRX-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens with JDK Dynamic Proxy if you inject a bean by its CONCRETE class `OrderServiceImpl` instead of its interface `OrderService`?',
    hint: 'Does a JDK proxy extend `OrderServiceImpl`?',
    mentalModel: 'A JDK proxy only **implements `OrderService`** (not `OrderServiceImpl`) — so injecting by concrete class throws **`BeanNotOfRequiredTypeException`**!',
    answerMarkdown: 'Startup fails with **`BeanNotOfRequiredTypeException`** (proxy implements interface only).',
    codeSnippet: `// JDK proxy implements OrderService interface ONLY — NOT instanceof OrderServiceImpl!`,
    options: [
      { id: 'A', text: 'Works identically to CGLIB' },
      { id: 'B', text: 'Throws BeanNotOfRequiredTypeException' },
      { id: 'C', text: 'Automatically converts to CGLIB at runtime' },
      { id: 'D', text: 'Injects null' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows JDK proxy only implements interface'],
    tags: ['Spring Core', 'JDK Proxy', 'MCQ'],
  }),
  q({
    questionId: 'SB-PRX-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which utility method safely returns the real target class behind ANY Spring JDK or CGLIB proxy?',
    hint: '`org.springframework.aop.support.AopUtils`!',
    mentalModel: '**`AopUtils.getTargetClass(bean)`** cleanly unwraps both JDK and CGLIB proxies.',
    answerMarkdown: '**`AopUtils.getTargetClass(bean)`**.',
    codeSnippet: `Class<?> realClass = AopUtils.getTargetClass(proxiedBean);`,
    options: [
      { id: 'A', text: 'bean.getClass().getSuperclass()' },
      { id: 'B', text: 'AopUtils.getTargetClass(bean)' },
      { id: 'C', text: 'Proxy.unwrap(bean)' },
      { id: 'D', text: 'Class.forName(bean.toString())' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows AopUtils.getTargetClass'],
    tags: ['Spring Core', 'AopUtils', 'MCQ'],
  }),
  q({
    questionId: 'SB-PRX-018',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'How does Spring allow CGLIB proxies to wrap classes that have NO no-arg constructor?',
    hint: 'Library bundled inside Spring Framework!',
    mentalModel: 'Spring uses **Objenesis** to allocate the CGLIB subclass instance **without invoking any constructor**!',
    answerMarkdown: 'Using **Objenesis** to allocate the proxy instance without calling the constructor.',
    codeSnippet: `// Spring 4+ bundles Objenesis -> no dummy no-arg constructor needed!`,
    options: [
      { id: 'A', text: 'By generating a fake null argument for every constructor parameter' },
      { id: 'B', text: 'Using Objenesis to allocate the proxy without invoking the constructor' },
      { id: 'C', text: 'By falling back to JDK dynamic proxies automatically' },
      { id: 'D', text: 'It cannot — a no-arg constructor is always mandatory' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Objenesis enables CGLIB without no-arg constructor'],
    tags: ['Spring Core', 'CGLIB', 'Objenesis', 'MCQ'],
  }),
];
