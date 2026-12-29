import type { Question } from '../types.js';

const TS = '2026-12-29T20:36:00.000Z';
const BATCH = 'SB-BSC-16';
const CONCEPT = 'spring.spring-core.bean-scopes';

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
    tags: ['Spring Core', 'Bean Scopes', 'Singleton', 'Prototype'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const BEAN_SCOPES_QUESTIONS: Question[] = [
  // ==================== CORE THEORY QUESTIONS (7) ====================
  q({
    questionId: 'SB-BSC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 6 built-in Bean scopes in Spring?',
    hint: '**2 core scopes** (`singleton`, `prototype`) + **4 web-aware scopes** (`request`, `session`, `application`, `websocket`)!',
    mentalModel:
      'Think of **how long a bean lives**:\n- **`singleton` (DEFAULT):** 1 shared instance per **Spring IoC container (`ApplicationContext`)**.\n- **`prototype`:** Brand-new instance **every single time** it is requested from the container.\n- **`request` *(web)*:** 1 instance per **HTTP request** (created at start, destroyed when response finishes).\n- **`session` *(web)*:** 1 instance per **HTTP session** (e.g., logged-in user’s cart).\n- **`application` *(web)*:** 1 instance per **`ServletContext`** (shared across multiple Spring contexts in the same web app).\n- **`websocket` *(web)*:** 1 instance per **WebSocket session**.',
    answerMarkdown: [
      '| Scope | Lifetime | Available In |',
      '| --- | --- | --- |',
      '| **`singleton`** *(default)* | 1 per Spring `ApplicationContext` | All Spring apps |',
      '| **`prototype`** | New instance per request (`getBean`/injection) | All Spring apps |',
      '| **`request`** | 1 per HTTP request | Web apps only |',
      '| **`session`** | 1 per HTTP session | Web apps only |',
      '| **`application`** | 1 per `ServletContext` | Web apps only |',
      '| **`websocket`** | 1 per WebSocket session | WebSocket apps |',
    ].join('\n'),
    codeSnippet: `@Service
class DefaultSingletonService {} // singleton (default — no @Scope needed!)

@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE) // New instance every time requested
class TaskBuilder {}

@Component
@RequestScope // Shorthand for @Scope(value = "request", proxyMode = TARGET_CLASS)
class RequestTraceContext {}

@Component
@SessionScope // Shorthand for @Scope(value = "session", proxyMode = TARGET_CLASS)
class ShoppingCart {}`,
    rubric: [
      'Names all 6 scopes: singleton, prototype, request, session, application, websocket',
      'Distinguishes core vs web-only scopes',
    ],
  }),
  q({
    questionId: 'SB-BSC-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a Spring Singleton and the GoF Singleton Design Pattern?',
    hint: '**Spring Singleton = 1 instance *per `ApplicationContext`*** (no private constructor!). **GoF Singleton = 1 instance *per ClassLoader / JVM*** (private constructor + `getInstance()`).',
    mentalModel:
      'Huge classic interview question! Don’t mix them up:\n- **GoF Singleton:** Enforced by Java code (`private` constructor + `static getInstance()`). Guarantees **1 instance per ClassLoader** (usually 1 per JVM). Hard to mock/test!\n- **Spring Singleton:** Managed purely by the **IoC container’s `singletonObjects` cache (`ConcurrentHashMap`)**. The class itself has a **normal `public` constructor**, so you can still create extra instances with `new` in unit tests — and if your app starts **2 separate `ApplicationContext`s**, each container gets its **own** singleton instance!',
    answerMarkdown: [
      '| Feature | Spring `singleton` Scope | GoF Singleton Pattern |',
      '| --- | --- | --- |',
      '| **Uniqueness** | **1 per `ApplicationContext`** | **1 per ClassLoader** |',
      '| **Constructor** | Normal `public` / package-private | `private` |',
      '| **Access** | Injected by Spring DI | Static `getInstance()` |',
      '| **Testability** | **Easy** (just call `new` with mocks) | Harder (global static state) |',
    ].join('\n'),
    codeSnippet: `// Spring Singleton: plain class, normal constructor, cached inside ApplicationContext!
@Service
class PricingService {
    public PricingService() {} // Public — easy to instantiate directly in unit tests!
}

// In Context A: PricingService bean #1
// In Context B: PricingService bean #2  (DIFFERENT instance from Context A!)
// GoF Singleton: private constructor -> strictly 1 instance per ClassLoader.`,
    rubric: [
      'States 1 per ApplicationContext vs 1 per ClassLoader',
      'Notes constructor visibility and unit testability difference',
    ],
  }),
  q({
    questionId: 'SB-BSC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Are Spring singleton beans thread-safe?',
    hint: '**NO! A huge interview myth!** Spring does **NOT** synchronize access to singleton beans — if a singleton has **mutable instance fields**, concurrent HTTP requests **WILL corrupt state**! Make singletons **stateless**!',
    mentalModel:
      'Spring’s `singletonObjects` map is thread-safe **only for *creating and retrieving* the bean instance**. Once 100 Tomcat HTTP threads call `orderService.process(...)` simultaneously, **Spring adds zero locking**! So:\n- **Stateless singleton** (only `final` injected dependencies, all request data in local variables/method params) → **Thread-safe!**\n- **Stateful singleton** (mutable instance field like `private int count;` or `private User currentUser;`) → **NOT thread-safe!** (Race condition / data leak between users!)',
    answerMarkdown: [
      '- **No — Spring does NOT make singleton beans thread-safe.**',
      '- Spring only makes **singleton creation/lookup** thread-safe inside the container.',
      '- **Rule:** Keep singleton `@Service`/`@Controller`/`@Repository` beans **stateless**. If mutable state is unavoidable, use **`Atomic*`**, **`ConcurrentHashMap`**, locks, or a narrower scope (`request`/`prototype`).',
    ].join('\n'),
    codeSnippet: `// NOT thread-safe singleton (shared mutable field across ALL requests!):
@Service
class UnsafeCounter {
    private int count = 0; // Race condition! Concurrent threads lose updates!
    int next() { return ++count; }
}

// Thread-safe singleton (either stateless OR uses thread-safe types):
@Service
class SafeCounter {
    private final AtomicInteger count = new AtomicInteger(0);
    int next() { return count.incrementAndGet(); } // Atomic CAS — safe!
}`,
    rubric: [
      'Clearly answers No — Spring does not synchronize bean method calls',
      'Recommends stateless design or explicit concurrency primitives',
    ],
  }),
  q({
    questionId: 'SB-BSC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between singleton and prototype bean scopes?',
    hint: 'Compare **4 things**: **(1) Instance count** (1 vs new each time), **(2) Creation timing** (eager at startup vs lazy on request), **(3) Cached in container?** (YES vs NO), **(4) `@PreDestroy` called?** (**YES vs NO**)!',
    mentalModel:
      'Keep this 4-row mental card ready:\n- **`singleton`:** **1 shared instance**, created **eagerly at startup**, cached in `singletonObjects`, **full lifecycle including `@PreDestroy`**.\n- **`prototype`:** **New instance every time requested**, created **lazily on demand**, **NOT cached**, **`@PostConstruct` runs but `@PreDestroy` is NEVER called by Spring**!',
    answerMarkdown: [
      '| Feature | `singleton` | `prototype` |',
      '| --- | --- | --- |',
      '| **Instances** | 1 per `ApplicationContext` | New instance on every lookup/injection |',
      '| **Creation timing** | Eager at startup (unless `@Lazy`) | **Lazy** (on demand only) |',
      '| **Cached by Spring?** | **Yes** | **No** |',
      '| **`@PostConstruct` called?** | Yes | Yes |',
      '| **`@PreDestroy` called?** | **Yes** | **No** (caller owns cleanup!) |',
    ].join('\n'),
    codeSnippet: `// Singleton: same object reference every time
OrderService s1 = ctx.getBean(OrderService.class);
OrderService s2 = ctx.getBean(OrderService.class);
System.out.println("Singleton same? " + (s1 == s2)); // true!

// Prototype: brand-new object reference every time
TempWorker p1 = ctx.getBean(TempWorker.class);
TempWorker p2 = ctx.getBean(TempWorker.class);
System.out.println("Prototype same? " + (p1 == p2)); // false!`,
    rubric: [
      'Contrasts instance count, eager vs lazy, caching, and @PreDestroy behavior',
    ],
  }),
  q({
    questionId: 'SB-BSC-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you inject a prototype bean directly into a singleton bean?',
    hint: '**Classic Spring trap!** The singleton is created **only ONCE**, so the prototype bean is injected **only ONCE** — it **silently behaves like a singleton** inside that singleton!',
    mentalModel:
      'Think about the timing: `OrderService` (`singleton`) is constructed **once at startup**. Spring asks the container for one `OrderTask` (`prototype`) and assigns it to `OrderService`’s field. From then on, `OrderService` **never asks Spring again** — every single HTTP request reuses that **exact same `OrderTask` instance!**\n\n**3 clean fixes to get a fresh prototype on every call:**\n1. **`ObjectProvider<OrderTask>`** *(Recommended!)* → call `provider.getObject()` per method call.\n2. **`@Scope(value = "prototype", proxyMode = ScopedProxyMode.TARGET_CLASS)`** → injects a CGLIB proxy that fetches a new instance on every method call *(careful: calls 2 methods in a row = 2 different instances!)*.\n3. **`@Lookup`** method injection.',
    answerMarkdown: [
      '- **What happens:** Dependency injection runs **once** when the singleton is created — so the prototype bean is **reused forever** (behaves like a singleton inside that bean!).',
      '- **Fix 1 *(Recommended)*:** Inject **`ObjectProvider<MyPrototype>`** and call **`getObject()`** inside the method.',
      '- **Fix 2:** Use **`proxyMode = ScopedProxyMode.TARGET_CLASS`** (careful: each method call on the proxy creates a *new* prototype!).',
      '- **Fix 3:** Use **`@Lookup`** on a method (Spring overrides it via CGLIB).',
    ].join('\n'),
    codeSnippet: `// WITHOUT fix (BUG): prototype injected once into singleton -> reused forever!
@Service
class BrokenOrderService {
    private final OrderTask task; // Created ONCE at startup!
    BrokenOrderService(OrderTask task) { this.task = task; }
    void process() { task.run(); } // ALWAYS the same OrderTask instance!
}

// WITH ObjectProvider<T> (BEST FIX): fresh prototype instance on EVERY call!
@Service
class FixedOrderService {
    private final ObjectProvider<OrderTask> taskProvider;

    FixedOrderService(ObjectProvider<OrderTask> taskProvider) {
        this.taskProvider = taskProvider;
    }

    void process() {
        OrderTask freshTask = taskProvider.getObject(); // Brand-new prototype every time!
        freshTask.run();
    }
}`,
    rubric: [
      'Explains why prototype is injected only once into a singleton',
      'Shows ObjectProvider<T>.getObject() fix (plus mentions ScopedProxyMode or @Lookup)',
    ],
  }),
  q({
    questionId: 'SB-BSC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between @RequestScope, @SessionScope, and @ApplicationScope?',
    hint: '**`request`** = 1 per HTTP request. **`session`** = 1 per user HTTP session. **`application`** = 1 per `ServletContext` — and all three **automatically include `proxyMode = TARGET_CLASS`** so you can inject them safely into singleton `@Service`s!',
    mentalModel:
      'Think of a shopping site:\n- **`@RequestScope`:** A **Correlation ID / Request Trace** created when an HTTP request arrives and thrown away when the response is sent.\n- **`@SessionScope`:** A **Shopping Cart** kept across multiple requests from the *same* logged-in browser session (warning: hurts horizontal scaling unless backed by **Redis Spring Session**!).\n- **`@ApplicationScope`:** A **global `ServletContext` counter/cache** shared by all users and all Spring contexts in the same web app (rare in Spring Boot where there’s usually just 1 `ApplicationContext` = `singleton`!).',
    answerMarkdown: [
      '- **`@RequestScope`:** 1 instance per HTTP request. Auto-enables `proxyMode = ScopedProxyMode.TARGET_CLASS`.',
      '- **`@SessionScope`:** 1 instance per HTTP session (avoid in stateless REST microservices; prefer Redis/JWT).',
      '- **`@ApplicationScope`:** 1 instance per `ServletContext` (wider than `singleton` only if multiple `ApplicationContext`s share one servlet container).',
    ].join('\n'),
    codeSnippet: `@Component
@RequestScope // Lives for 1 HTTP request; safely injectable into singleton @RestController/@Service!
class CorrelationContext {
    private final String requestId = UUID.randomUUID().toString();
    String getRequestId() { return requestId; }
}

@Service // Singleton — receives a CGLIB scoped proxy pointing to the CURRENT request's bean!
class AuditService {
    private final CorrelationContext ctx;
    AuditService(CorrelationContext ctx) { this.ctx = ctx; }

    void log(String action) {
        System.out.println("[" + ctx.getRequestId() + "] " + action);
    }
}`,
    rubric: [
      'Distinguishes HTTP request, HTTP session, and ServletContext lifetimes',
      'Notes built-in ScopedProxyMode.TARGET_CLASS convenience annotations',
    ],
  }),
  q({
    questionId: 'SB-BSC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is ScopedProxyMode, and how does Spring inject a request-scoped bean into a singleton controller or service?',
    hint: 'At startup **no HTTP request exists yet!** So **`proxyMode = ScopedProxyMode.TARGET_CLASS`** (CGLIB) or **`INTERFACES`** (JDK proxy) injects a **placeholder proxy** that dynamically looks up the **real request-scoped bean from the current thread** on every method call!',
    mentalModel:
      'If you inject a `@Scope("request")` bean (WITHOUT a proxy) into a singleton `@RestController`, Spring crashes at startup with: **`Scope "request" is not active for the current thread`**! Why? Because there’s **no HTTP request during `main()` startup**!\n\n**How `ScopedProxyMode` solves it:** Spring injects a lightweight **proxy** into the singleton instead. When a real HTTP request arrives and calls `ctx.getRequestId()`, the proxy intercepts the call, checks `RequestContextHolder` on the **current thread**, finds/creates the exact `CorrelationContext` bound to *that* HTTP request, and delegates the call!',
    answerMarkdown: [
      '- **Problem:** Singleton beans are created at startup when **no HTTP request/session exists**.',
      '- **Solution:** **`ScopedProxyMode.TARGET_CLASS`** (CGLIB subclass proxy) or **`ScopedProxyMode.INTERFACES`** (JDK dynamic proxy).',
      '- At runtime, every method call on the proxy delegates to the **real scoped bean bound to the current request/session thread**.',
      '- Note: `@RequestScope` and `@SessionScope` automatically default to **`proxyMode = ScopedProxyMode.TARGET_CLASS`**.',
    ].join('\n'),
    codeSnippet: `// WITHOUT proxyMode: startup crashes!
//   @Scope("request") -> Error: Scope 'request' is not active for the current thread!

// WITH proxyMode (explicit):
@Component
@Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)
class RequestUserInfo {
    private String tenantId;
    void setTenantId(String t) { this.tenantId = t; }
    String getTenantId() { return tenantId; }
}
// Even cleaner shorthand (includes proxyMode = TARGET_CLASS automatically!):
// @RequestScope`,
    rubric: [
      'Explains why no HTTP request exists at startup',
      'Explains proxy delegates via RequestContextHolder per thread',
      'Names TARGET_CLASS (CGLIB) vs INTERFACES (JDK proxy)',
    ],
  }),

  // ==================== SCENARIO-BASED QUESTIONS (5) ====================
  q({
    questionId: 'SB-BSC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You annotate a class with @Scope("request") and inject it into a singleton @Service. When you start the app, it throws ScopeNotActiveException (No thread-bound request found). Why and how do you fix it?',
    hint: 'Plain **`@Scope("request")` does NOT enable `proxyMode`!** Fix it with **`@RequestScope`** (which sets `proxyMode = ScopedProxyMode.TARGET_CLASS` automatically!) or **`ObjectProvider<T>`**!',
    mentalModel:
      'Because `@Scope("request")` defaults to `proxyMode = ScopedProxyMode.DEFAULT` (**NO proxy!**), Spring tries to instantiate the real request-scoped bean during singleton creation at startup — when **no HTTP request exists on the main thread**! Replace `@Scope("request")` with **`@RequestScope`** (or add `proxyMode = ScopedProxyMode.TARGET_CLASS`).',
    answerMarkdown: [
      '- **Cause:** `@Scope("request")` has **no scoped proxy** by default, so Spring attempts to resolve a request-scoped bean at startup when no HTTP request is active.',
      '- **Fix 1 *(Cleanest)*:** Use **`@RequestScope`** instead of `@Scope("request")`.',
      '- **Fix 2:** Add **`proxyMode = ScopedProxyMode.TARGET_CLASS`** to `@Scope`.',
      '- **Fix 3:** Inject **`ObjectProvider<MyRequestBean>`** and call `getObject()` inside request-handling methods.',
    ].join('\n'),
    codeSnippet: `// BROKEN: plain @Scope("request") has NO proxy!
// @Component
// @Scope("request")
// class RequestMeta {}

// FIXED: @RequestScope automatically sets proxyMode = ScopedProxyMode.TARGET_CLASS!
@Component
@RequestScope
class RequestMeta {
    private String traceId;
    String getTraceId() { return traceId; }
}`,
    rubric: [
      'Identifies missing ScopedProxyMode on plain @Scope("request")',
      'Fixes with @RequestScope, explicit proxyMode, or ObjectProvider',
    ],
  }),
  q({
    questionId: 'SB-BSC-009',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You access a @RequestScope bean inside an @Async method or a separate CompletableFuture thread spawned from your controller, and it crashes with ScopeNotActiveException! Why?',
    hint: '**`RequestContextHolder` stores request scope in a `ThreadLocal`!** Spawning a **child/@Async thread** loses the HTTP thread’s `ThreadLocal`! **Fix:** extract needed values **before** going async (pass as immutable DTO/parameters)!',
    mentalModel:
      'Remember **Java `ThreadLocal`** from our Concurrency track? Spring Web binds the HTTP request (and all `@RequestScope` beans) to the **Tomcat worker thread’s `ThreadLocal`** via `RequestContextHolder`. The instant you hand work off to an **`@Async` thread pool** or **`CompletableFuture.supplyAsync(...)`**, that worker thread has **no HTTP request bound** → calling any method on the `@RequestScope` proxy immediately throws **`IllegalStateException: No thread-bound request found`**!\n\n**Cleanest fix:** Never pass `@RequestScope` proxies into async threads! Extract the plain values (`String requestId = ctx.getRequestId(); String tenantId = ctx.getTenantId();`) **on the HTTP thread** and pass them as immutable method parameters!',
    answerMarkdown: [
      '- **Why:** Request-scoped beans are stored in a **`ThreadLocal`** (`RequestContextHolder`) bound to the HTTP thread. Async worker threads do **not** inherit it.',
      '- **Best fix:** Copy plain immutable values (e.g., `traceId`, `userId`, `tenantId`) on the HTTP thread **before** calling `@Async` / `CompletableFuture`.',
      '- **Alternative:** Use a `TaskDecorator` on your `ThreadPoolTaskExecutor` (be careful: request objects may already be recycled once the HTTP response finishes!).',
    ].join('\n'),
    codeSnippet: `// BROKEN: @Async runs on a pool thread with NO HTTP request ThreadLocal!
// @Async void auditAsync() { log(requestCtx.getTraceId()); } // ScopeNotActiveException!

// FIXED: extract immutable data on the HTTP thread BEFORE going async!
@RestController
class OrderController {
    private final RequestMeta meta;
    private final AuditAsyncService audit;

    OrderController(RequestMeta meta, AuditAsyncService audit) {
        this.meta = meta;
        this.audit = audit;
    }

    @PostMapping("/orders")
    void create() {
        String traceId = meta.getTraceId(); // Read on HTTP thread!
        audit.logOrderAsync(traceId);       // Pass plain String to @Async thread!
    }
}`,
    rubric: [
      'Identifies ThreadLocal/RequestContextHolder loss across threads',
      'Recommends extracting immutable data before async handoff',
      'Notes HTTP request recycling danger if sharing raw RequestAttributes',
    ],
  }),
  q({
    questionId: 'SB-BSC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You use @SessionScope for a shopping cart in a microservice, then scale to 4 pods behind a load balancer without sticky sessions. Users’ carts randomly disappear! Why and how do you fix it?',
    hint: '**`@SessionScope` lives in local JVM RAM of ONE pod!** Without sticky sessions, Request 2 hits Pod B (empty session!). **Fix:** make the service **stateless** and store the cart in **Redis** (or use **Spring Session Data Redis** / DB)!',
    mentalModel:
      'In-memory HTTP sessions (`@SessionScope`) break horizontally scaled cloud/Kubernetes deployments because **Pod A’s RAM is invisible to Pod B**! The cleanest modern microservice fix is to **drop in-memory sessions entirely**: store cart state in **Redis** (fast TTL-based key-value store) or **PostgreSQL**, keyed by `userId`/`cartId` from a **JWT** — so any pod can serve any request seamlessly!',
    answerMarkdown: [
      '- **Cause:** `@SessionScope` stores state inside **one JVM pod’s memory**; load balancer sends subsequent requests to a different pod.',
      '- **Fix 1 *(Recommended)*:** Store cart state externally in **Redis** or **DB** (true stateless microservices).',
      '- **Fix 2:** Use **Spring Session Data Redis** to externalize HTTP sessions transparently across all pods.',
      '- **Avoid:** Sticky sessions as a long-term fix (uneven load, loses sessions on pod restart/deploy).',
    ].join('\n'),
    codeSnippet: `// Stateless microservice alternative to @SessionScope ShoppingCart:
@Service
class CartService {
    private final RedisTemplate<String, Cart> redis;
    CartService(RedisTemplate<String, Cart> redis) { this.redis = redis; }

    Cart getCart(String userId) {
        Cart cart = redis.opsForValue().get("cart:" + userId);
        return (cart != null) ? cart : new Cart(); // Same cart across ALL 4 pods!
    }
}`,
    rubric: [
      'Identifies per-JVM memory loss across load-balanced pods',
      'Fixes with Redis/DB or Spring Session Data Redis',
    ],
  }),
  q({
    questionId: 'SB-BSC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You configured a prototype bean with ScopedProxyMode.TARGET_CLASS inside a singleton service, and inside one method you call proxy.setName("A") then proxy.getName() — and get null! Why?',
    hint: '**Subtle proxy trap!** With a **scoped proxy on a `prototype`**, **EVERY single method call on the proxy asks Spring for a *brand-new prototype instance***! So `setName("A")` ran on **Instance #1**, and `getName()` ran on **Instance #2**!',
    mentalModel:
      'Huge gotcha that separates senior devs from juniors! When `proxyMode = TARGET_CLASS` is put on a **`prototype`** bean:\n- `proxy.setName("A")` → creates **Instance #1**, sets name `"A"`, **throws Instance #1 away!**\n- `proxy.getName()` → creates **Instance #2** (fresh, `name == null`!), returns **`null`!**\n\n**Clean fix:** Inject **`ObjectProvider<MyPrototype>`**, call **`MyPrototype p = provider.getObject();`** ONCE into a local variable, and call both `p.setName("A")` and `p.getName()` on that **same local instance**!',
    answerMarkdown: [
      '- **Why:** A prototype scoped proxy creates a **new target instance on every single method invocation**.',
      '- `setName("A")` mutated Instance #1; `getName()` queried fresh Instance #2 (`null`).',
      '- **Fix:** Inject **`ObjectProvider<MyPrototype>`**, call **`getObject()` once** into a local variable, and reuse that instance for all calls inside the method.',
    ].join('\n'),
    codeSnippet: `// BROKEN with prototype ScopedProxyMode.TARGET_CLASS:
//   proxy.setName("A");              // -> creates instance #1, sets "A", discarded!
//   String n = proxy.getName();      // -> creates instance #2 -> returns NULL!

// FIXED with ObjectProvider<T>:
@Service
class SafeService {
    private final ObjectProvider<MyPrototype> provider;
    SafeService(ObjectProvider<MyPrototype> provider) { this.provider = provider; }

    void work() {
        MyPrototype instance = provider.getObject(); // Grab ONE fresh instance!
        instance.setName("A");                       // Instance #1
        System.out.println(instance.getName());      // Instance #1 -> prints "A"!
    }
}`,
    rubric: [
      'Explains scoped proxy on prototype creates a new bean per method invocation',
      'Fixes with ObjectProvider.getObject() stored in a local variable',
    ],
  }),
  q({
    questionId: 'SB-BSC-012',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need a custom bean scope (e.g., "tenant" scope — one bean instance per multi-tenant customer). How would you implement and register it in Spring?',
    hint: 'Implement **`org.springframework.beans.factory.config.Scope`** (with `get(name, objectFactory)` + `remove(name)` backed by a `ConcurrentHashMap`), then register it via a **`BeanFactoryPostProcessor`** calling **`beanFactory.registerScope("tenant", new TenantScope())`**!',
    mentalModel:
      'Spring’s scoping system is completely extensible! To add a custom `"tenant"` scope:\n1. Implement **`Scope`** (key methods: `get(String name, ObjectFactory<?> factory)` checks your cache map for the current tenant ID and creates via `factory.getObject()` if missing; `remove()` deletes it).\n2. Register it **before beans instantiate** inside a **`BeanFactoryPostProcessor`** (`beanFactory.registerScope("tenant", new TenantScope())`).\n3. Use **`@Scope(value = "tenant", proxyMode = ScopedProxyMode.TARGET_CLASS)`** anywhere in your app!',
    answerMarkdown: [
      '- **Step 1:** Implement **`org.springframework.beans.factory.config.Scope`** storing beans per tenant key.',
      '- **Step 2:** Register it using **`BeanFactoryPostProcessor`** → `configurableListableBeanFactory.registerScope("tenant", new TenantScope())`.',
      '- **Step 3:** Annotate beans with **`@Scope(value = "tenant", proxyMode = ScopedProxyMode.TARGET_CLASS)`**.',
    ].join('\n'),
    codeSnippet: `class TenantScope implements Scope {
    private final Map<String, Map<String, Object>> store = new ConcurrentHashMap<>();

    @Override
    public Object get(String name, ObjectFactory<?> factory) {
        String tenant = TenantContext.currentTenant(); // ThreadLocal tenant ID
        return store
            .computeIfAbsent(tenant, t -> new ConcurrentHashMap<>())
            .computeIfAbsent(name, k -> factory.getObject());
    }

    @Override
    public Object remove(String name) {
        String tenant = TenantContext.currentTenant();
        Map<String, Object> beans = store.get(tenant);
        return (beans != null) ? beans.remove(name) : null;
    }

    @Override public void registerDestructionCallback(String name, Runnable cb) {}
    @Override public Object resolveContextualObject(String key) { return null; }
    @Override public String getConversationId() { return TenantContext.currentTenant(); }
}

// Register BEFORE beans are instantiated:
@Component
class TenantScopeRegistrar implements BeanFactoryPostProcessor {
    @Override
    public void postProcessBeanFactory(ConfigurableListableBeanFactory bf) {
        bf.registerScope("tenant", new TenantScope());
    }
}`,
    rubric: [
      'Implements Scope interface (get/remove)',
      'Registers via BeanFactoryPostProcessor.registerScope()',
    ],
  }),

  // ==================== INTERVIEW-TRAP MCQs (4) ====================
  q({
    questionId: 'SB-BSC-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'A prototype bean P is constructor-injected into a singleton bean S. Your app calls s.doWork() 5 times. How many instances of P were created?',
    hint: 'How many times was singleton `S` constructed?',
    mentalModel:
      'Singleton `S` is created **once**, so Spring resolves and injects **1 single instance of `P`** at startup! Calling `s.doWork()` 5 times reuses that exact same `P` instance unless you use `ObjectProvider<P>`, `@Lookup`, or `ScopedProxyMode`.',
    answerMarkdown: 'Only **1** instance of `P` was created (injected once when singleton `S` was constructed).',
    codeSnippet: `@Scope("prototype") @Component class P {}
@Service class S {
    private final P p;
    S(P p) { this.p = p; } // Injected ONCE at startup!
}`,
    options: [
      { id: 'A', text: '5 instances (one per method call)' },
      { id: 'B', text: '1 instance (injected once when singleton S was constructed)' },
      { id: 'C', text: '0 instances until doWork() throws an exception' },
      { id: 'D', text: '6 instances' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows direct prototype injection into singleton yields 1 instance'],
    tags: ['Spring Core', 'Prototype', 'Singleton', 'MCQ'],
  }),
  q({
    questionId: 'SB-BSC-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'How many instances of a Spring singleton bean exist if an application manually creates TWO separate ApplicationContext instances?',
    hint: 'Spring Singleton ≠ GoF Singleton!',
    mentalModel:
      'Spring’s `singleton` scope means **1 instance *per `ApplicationContext`***. Two separate containers = **2 separate instances**!',
    answerMarkdown: '**2** instances — one per `ApplicationContext`.',
    codeSnippet: `var ctx1 = new AnnotationConfigApplicationContext(AppConfig.class);
var ctx2 = new AnnotationConfigApplicationContext(AppConfig.class);
System.out.println(ctx1.getBean(MyBean.class) == ctx2.getBean(MyBean.class)); // FALSE!`,
    options: [
      { id: 'A', text: '1 (shared across the entire JVM)' },
      { id: 'B', text: '2 (one per ApplicationContext)' },
      { id: 'C', text: '0 (throws duplicate bean exception)' },
      { id: 'D', text: 'Depends on CPU core count' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes per-container Spring singleton from per-ClassLoader GoF singleton'],
    tags: ['Spring Core', 'Singleton', 'MCQ'],
  }),
  q({
    questionId: 'SB-BSC-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation automatically configures proxyMode = ScopedProxyMode.TARGET_CLASS under the hood?',
    hint: 'Shortcut web-scope annotation!',
    mentalModel:
      '**`@RequestScope`** (and `@SessionScope` / `@ApplicationScope`) is a composed annotation that **automatically sets `proxyMode = ScopedProxyMode.TARGET_CLASS`** so you can inject it cleanly into singletons!',
    answerMarkdown: '**`@RequestScope`** automatically sets `proxyMode = ScopedProxyMode.TARGET_CLASS`.',
    codeSnippet: `// Equivalent:
@RequestScope
// == @Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = ScopedProxyMode.TARGET_CLASS)`,
    options: [
      { id: 'A', text: '@Scope("request")' },
      { id: 'B', text: '@RequestScope' },
      { id: 'C', text: '@Lazy' },
      { id: 'D', text: '@Scope("prototype")' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @RequestScope includes TARGET_CLASS proxyMode'],
    tags: ['Spring Core', 'RequestScope', 'MCQ'],
  }),
  q({
    questionId: 'SB-BSC-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the cleanest way to obtain a single fresh prototype bean per method call inside a singleton service (and call multiple methods on that SAME fresh instance)?',
    hint: 'Compare `ObjectProvider<T>` vs `ScopedProxyMode.TARGET_CLASS` on a prototype!',
    mentalModel:
      'With **`ObjectProvider<T>`**, you call **`T instance = provider.getObject()`** once inside your method, so multiple calls (`instance.setA()`, `instance.setB()`) hit the **exact same fresh prototype instance** — and it avoids CGLIB proxy overhead!',
    answerMarkdown: 'Inject **`ObjectProvider<T>`** and call `getObject()` once into a local variable per method call.',
    codeSnippet: `MyPrototype p = provider.getObject(); // 1 fresh instance!
p.setStep1("done");
p.executeStep2(); // Uses the SAME fresh instance!`,
    options: [
      { id: 'A', text: 'Direct constructor injection of MyPrototype' },
      { id: 'B', text: 'ObjectProvider<MyPrototype> calling getObject() once per method' },
      { id: 'C', text: 'Marking MyPrototype with @Primary' },
      { id: 'D', text: 'Making the singleton service @Lazy' },
    ],
    correctAnswers: ['B'],
    rubric: ['Selects ObjectProvider<T> as cleanest per-call prototype pattern'],
    tags: ['Spring Core', 'ObjectProvider', 'Prototype', 'MCQ'],
  }),
];
