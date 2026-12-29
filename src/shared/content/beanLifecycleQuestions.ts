import type { Question } from '../types.js';

const TS = '2026-12-29T20:35:00.000Z';
const BATCH = 'SB-BLC-18';
const CONCEPT = 'spring.spring-core.bean-lifecycle';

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
    tags: ['Spring Core', 'Bean Lifecycle', 'BeanPostProcessor'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const BEAN_LIFECYCLE_QUESTIONS: Question[] = [
  // ==================== CORE THEORY QUESTIONS (8) ====================
  q({
    questionId: 'SB-BLC-001',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain the complete Spring Bean lifecycle from instantiation to destruction.',
    hint: 'Memorize the **5-stage pipeline**: **1. Instantiation → 2. Populate Properties (DI) → 3. Aware Hooks → 4. Initialization (`BPP before` → `@PostConstruct` → `afterPropertiesSet` → `initMethod` → `BPP after` [Proxies!]) → 5. Ready → 6. Destruction (`@PreDestroy` → `destroy()` → `destroyMethod`)**!',
    mentalModel:
      'Think of hiring a new employee:\n1. **Instantiation (`new`):** Spring creates the raw object via constructor.\n2. **Populate Properties (DI):** Spring hands over dependencies (`@Autowired` fields/setters, `@Value`).\n3. **Aware Callbacks:** `BeanNameAware`, `BeanFactoryAware`, `ApplicationContextAware` — the bean learns its name & container.\n4. **`BeanPostProcessor.postProcessBeforeInitialization()`:** Runs *before* init (note: **`@PostConstruct`** is literally processed here by `CommonAnnotationBeanPostProcessor`!).\n5. **Initialization:** `InitializingBean.afterPropertiesSet()`, then custom `@Bean(initMethod = "...")`.\n6. **`BeanPostProcessor.postProcessAfterInitialization()`:** Runs *after* init — **this is where Spring wraps your bean in an AOP / `@Transactional` / `@Async` proxy!**\n7. **In Use:** Cached in `singletonObjects`, serving traffic.\n8. **Destruction (on container close):** **`@PreDestroy`** → `DisposableBean.destroy()` → custom `@Bean(destroyMethod = "...")`!',
    answerMarkdown: [
      '- **1. Instantiate:** Container invokes constructor.',
      '- **2. Populate properties:** Injects dependencies & `@Value` properties.',
      '- **3. `Aware` interfaces:** `BeanNameAware` → `BeanFactoryAware` → `ApplicationContextAware`.',
      '- **4. `postProcessBeforeInitialization()`:** Handles `@PostConstruct` (via `CommonAnnotationBeanPostProcessor`).',
      '- **5. Init callbacks:** `InitializingBean.afterPropertiesSet()` → custom `initMethod`.',
      '- **6. `postProcessAfterInitialization()`:** Wraps bean in **AOP / `@Transactional` / `@Async` proxy**.',
      '- **7. Ready:** Bean serves application requests.',
      '- **8. Destroy (on graceful shutdown):** `@PreDestroy` → `DisposableBean.destroy()` → custom `destroyMethod`.',
    ].join('\n'),
    codeSnippet: `@Component
class DemoBean implements BeanNameAware, InitializingBean, DisposableBean {

    DemoBean() {
        System.out.println("1. Constructor (Instantiation)");
    }

    @Override
    public void setBeanName(String name) {
        System.out.println("2. BeanNameAware: " + name);
    }

    @PostConstruct
    void postConstruct() {
        System.out.println("3. @PostConstruct (BPP beforeInit)");
    }

    @Override
    public void afterPropertiesSet() {
        System.out.println("4. InitializingBean.afterPropertiesSet()");
    }

    @PreDestroy
    void preDestroy() {
        System.out.println("5. @PreDestroy (on shutdown)");
    }

    @Override
    public void destroy() {
        System.out.println("6. DisposableBean.destroy()");
    }
}
// Expected output order: 1 -> 2 -> 3 -> 4 -> (app runs) -> 5 -> 6`,
    rubric: [
      'Recites instantiation -> DI -> Aware -> BPP before -> init -> BPP after (proxies) -> destroy',
      'Places @PostConstruct before afterPropertiesSet and initMethod',
    ],
  }),
  q({
    questionId: 'SB-BLC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the exact execution order of @PostConstruct, InitializingBean.afterPropertiesSet(), and @Bean(initMethod)?',
    hint: '**1. `@PostConstruct` → 2. `afterPropertiesSet()` → 3. custom `initMethod`**! (And on shutdown: **`@PreDestroy` → `destroy()` → custom `destroyMethod`**!)',
    mentalModel:
      'Think **most modern/standard → Spring interface → XML/external config**:\n- **Init order:** `@PostConstruct` (Jakarta annotation, processed inside `BPP.postProcessBeforeInitialization`) → `InitializingBean.afterPropertiesSet()` → `@Bean(initMethod = "init")`.\n- **Destroy order:** `@PreDestroy` → `DisposableBean.destroy()` → `@Bean(destroyMethod = "close")`.\n\n**Interview tip:** In modern code, **always prefer `@PostConstruct` / `@PreDestroy`** (decoupled from Spring interfaces!), or **`@Bean(initMethod, destroyMethod)`** for third-party classes you don’t own.',
    answerMarkdown: [
      '- **Initialization order:**',
      '  1. **`@PostConstruct`** *(Recommended for your own classes)*',
      '  2. **`InitializingBean.afterPropertiesSet()`** *(Couples class to Spring)*',
      '  3. **`@Bean(initMethod = "...")`** *(Best for third-party classes)*',
      '- **Destruction order:**',
      '  1. **`@PreDestroy`**',
      '  2. **`DisposableBean.destroy()`**',
      '  3. **`@Bean(destroyMethod = "...")`**',
    ].join('\n'),
    codeSnippet: `// All three defined on one bean:
class CacheClient implements InitializingBean, DisposableBean {
    @PostConstruct
    void init1() { System.out.println("Init 1: @PostConstruct"); }

    @Override
    public void afterPropertiesSet() { System.out.println("Init 2: afterPropertiesSet()"); }

    void customInit() { System.out.println("Init 3: @Bean(initMethod)"); }

    @PreDestroy
    void preDestroy() { System.out.println("Destroy 1: @PreDestroy"); }

    @Override
    public void destroy() { System.out.println("Destroy 2: DisposableBean.destroy()"); }

    void customClose() { System.out.println("Destroy 3: @Bean(destroyMethod)"); }
}
// Output: Init 1 -> Init 2 -> Init 3 -> ... -> Destroy 1 -> Destroy 2 -> Destroy 3`,
    rubric: [
      'States exact init order: @PostConstruct -> afterPropertiesSet -> initMethod',
      'States exact destroy order: @PreDestroy -> destroy -> destroyMethod',
    ],
  }),
  q({
    questionId: 'SB-BLC-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a BeanPostProcessor, and how is it different from a BeanFactoryPostProcessor?',
    hint: '**`BeanFactoryPostProcessor`** runs **BEFORE beans exist** (edits **`BeanDefinition` blueprints**!). **`BeanPostProcessor`** runs **ON every bean instance** around initialization (**wraps beans in AOP / `@Transactional` proxies!**).',
    mentalModel:
      'Think of a **house builder analogy**:\n- **`BeanFactoryPostProcessor` (Architect):** Reviews and modifies the **blueprints (`BeanDefinition`)** *before a single brick is laid* — e.g., `PropertySourcesPlaceholderConfigurer` replaces `${db.url}` placeholders with real URLs!\n- **`BeanPostProcessor` (Inspector / Decorator):** Inspects and wraps **each finished bean instance** right before and after initialization — e.g., Spring’s AOP creator wraps your `@Service` in a dynamic **JDK/CGLIB proxy** inside `postProcessAfterInitialization()`!',
    answerMarkdown: [
      '| Feature | `BeanFactoryPostProcessor` | `BeanPostProcessor` |',
      '| --- | --- | --- |',
      '| **When it runs** | **Before** bean instantiation | **Before & after** each bean’s initialization |',
      '| **Operates on** | **`BeanDefinition`** metadata (blueprints) | Actual **bean instances** |',
      '| **Real-world examples** | Resolving `${...}` placeholders, `@Configuration` parsing | **`@PostConstruct`**, **`@Autowired`**, **AOP / `@Transactional` proxying** |',
      '| **Can replace the bean?** | Edits its definition | **Yes** — can return a **wrapped proxy**! |',
    ].join('\n'),
    codeSnippet: `// Custom BeanPostProcessor: logs every bean's initialization timing
@Component
class TimingBeanPostProcessor implements BeanPostProcessor {

    @Override
    public Object postProcessBeforeInitialization(Object bean, String beanName) {
        // Runs BEFORE @PostConstruct / afterPropertiesSet
        return bean;
    }

    @Override
    public Object postProcessAfterInitialization(Object bean, String beanName) {
        // Runs AFTER init -> Spring wraps @Transactional / @Async proxies right HERE!
        if (beanName.endsWith("Service")) {
            System.out.println("Initialized service bean: " + beanName);
        }
        return bean; // Returning a proxy here replaces the bean in the container!
    }
}`,
    rubric: [
      'Contrasts BeanDefinition timing vs bean instance timing',
      'Gives real-world examples (placeholders vs @PostConstruct / AOP proxies)',
    ],
  }),
  q({
    questionId: 'SB-BLC-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does Spring call @PreDestroy (or destroy callbacks) for prototype-scoped beans?',
    hint: '**NO! Huge interview trap!** For **`prototype`** beans, Spring **creates, injects, initializes (`@PostConstruct`), and hands the bean off** — then **completely forgets about it** (never caches it, never calls `@PreDestroy`!)!',
    mentalModel:
      'Think of buying a coffee cup:\n- **Singleton bean:** Spring owns the cup for the whole day — it washes and puts it away (`@PreDestroy`) at closing time.\n- **Prototype bean:** Spring hands you a **fresh disposable cup** every time you ask — once it leaves the counter, **you are 100% responsible for closing/disposing it!** Spring does **not** track prototype instances (that would cause a massive memory leak!), so `@PreDestroy` and `DisposableBean.destroy()` are **never called**!',
    answerMarkdown: [
      '- **No.** Spring executes **instantiation, DI, and initialization (`@PostConstruct`)** for prototype beans, then hands ownership to the caller.',
      '- **Why:** Tracking every prototype instance until shutdown would cause a **memory leak**.',
      '- **Fix:** The caller must explicitly invoke cleanup (e.g., `close()` / `try-with-resources`) — or use a `BeanPostProcessor` only if you really manage custom lifecycle tracking.',
    ].join('\n'),
    codeSnippet: `@Component
@Scope("prototype")
class TempFileWorker implements AutoCloseable {

    @PostConstruct
    void init() {
        System.out.println("CALLED: @PostConstruct runs for prototype!");
    }

    @PreDestroy
    void cleanup() {
        System.out.println("NEVER CALLED by Spring for prototype beans!");
    }

    @Override
    public void close() {
        System.out.println("Caller explicitly cleaned up TempFileWorker!");
    }
}
// Usage: caller MUST call worker.close() or use try-with-resources!`,
    rubric: [
      'Answers No clearly',
      'Explains memory-leak reason (container does not retain prototype references)',
      'States @PostConstruct DOES run and caller must handle cleanup',
    ],
  }),
  q({
    questionId: 'SB-BLC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should you use @PostConstruct instead of putting initialization logic inside the constructor?',
    hint: 'Inside the constructor, **field/setter injections haven’t happened yet**, **proxies aren’t applied yet**, and **`@Value` properties aren’t populated yet** — inside `@PostConstruct`, **all dependencies are 100% injected**!',
    mentalModel:
      'While a Java constructor runs, Spring hasn’t finished wiring `@Autowired` fields, `@Value` properties, or setter injections — accessing them throws **`NullPointerException`**! By contrast, **`@PostConstruct`** runs **after** all dependency injection completes, making it the clean, safe place to warm caches, validate configuration, or register listeners. *(Caveat: if you use constructor injection exclusively, simple validation can run in the constructor — **just avoid slow I/O or calling `@Transactional`/`@Async` methods**, since proxies are added AFTER `@PostConstruct`!)*',
    answerMarkdown: [
      '- **Inside constructor:** `@Autowired` fields, setter dependencies, and `@Value` fields are still **`null`** (unless passed as constructor args).',
      '- **Inside `@PostConstruct`:** **All dependencies are guaranteed injected** — safe for config validation, warmup, and setup.',
      '- **Important caveat:** Spring AOP proxies (`@Transactional`, `@Async`) are created **after** `@PostConstruct`, so don’t expect `@Transactional` on a `@PostConstruct` method to work!',
    ].join('\n'),
    codeSnippet: `@Service
class CacheWarmer {
    @Value("\${cache.max-size}")
    private int maxSize;

    CacheWarmer() {
        // maxSize is STILL 0 here! @Value hasn't been injected yet!
        System.out.println("In constructor, maxSize=" + maxSize); // 0
    }

    @PostConstruct
    void warmUp() {
        // Now maxSize is populated (e.g., 500)!
        System.out.println("In @PostConstruct, maxSize=" + maxSize); // 500
    }
}`,
    rubric: [
      'Explains DI/@Value complete before @PostConstruct runs',
      'Notes @Transactional proxy is not yet wrapped during @PostConstruct',
    ],
  }),
  q({
    questionId: 'SB-BLC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does @Lazy affect the Spring Bean lifecycle?',
    hint: '**Defers instantiation until the bean is first requested or used!** For eager singletons (default), Spring creates them at startup; with **`@Lazy`**, Spring skips creation at startup and only runs the lifecycle on **first `getBean()` or first method call**!',
    mentalModel:
      'Normally, `ApplicationContext` creates **all singleton beans eagerly during startup** — great for **fail-fast** error detection! Marking a bean with **`@Lazy`**:\n- **On a `@Component`/`@Bean`:** Spring does **not** instantiate it at startup; it waits until another non-lazy bean injects it (or you request it explicitly).\n- **On an injection point (`@Lazy PaymentClient client`):** Spring injects a **lightweight lazy proxy** immediately, and only runs the real bean’s constructor + `@PostConstruct` the first time you actually call a method on `client`!\n- **Trade-off:** Faster startup time, **but** hides misconfiguration errors until the first runtime request hits that bean!',
    answerMarkdown: [
      '- **Default (`eager`):** All non-lazy singletons are instantiated & initialized at startup (**fail-fast**).',
      '- **With `@Lazy`:** Delays bean creation and `@PostConstruct` until **first actual use**.',
      '- **Pros:** Faster startup, saves memory for rarely used heavy beans, can break circular dependencies.',
      '- **Cons:** Delays config/creation errors from startup to **runtime**!',
    ].join('\n'),
    codeSnippet: `@Component
@Lazy // NOT created at startup!
class HeavyReportEngine {
    HeavyReportEngine() {
        System.out.println("HeavyReportEngine created ONLY on first use!");
    }
}

@Service
class ReportController {
    private final HeavyReportEngine engine;

    // @Lazy at injection point injects a lightweight proxy now!
    ReportController(@Lazy HeavyReportEngine engine) {
        this.engine = engine;
        System.out.println("ReportController started fast!");
    }
}
// Output at startup: "ReportController started fast!"
// Only when a user calls engine.generate(): "HeavyReportEngine created ONLY on first use!"`,
    rubric: [
      'Contrasts eager startup vs lazy first-use creation',
      'Explains @Lazy proxy on injection point and fail-fast trade-off',
    ],
  }),
  q({
    questionId: 'SB-BLC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are Aware interfaces in Spring (e.g., ApplicationContextAware, BeanNameAware), and when should you avoid them?',
    hint: 'Callback interfaces that **let a bean access Spring container internals** (its own name, `BeanFactory`, `ApplicationContext`, `Environment`) — **avoid in normal business code** because they **couple your class tightly to Spring**!',
    mentalModel:
      'Normally, a Spring bean should be a **pure POJO** that doesn’t even know Spring exists! `Aware` interfaces are escape hatches invoked **right after DI and before `@PostConstruct`** when framework/infrastructure code genuinely needs container metadata:\n- **`BeanNameAware`:** Learn your bean ID in the container.\n- **`ApplicationContextAware`:** Access the `ApplicationContext` (e.g., dynamic bean lookup by name).\n- **`EnvironmentAware`:** Access active profiles/properties.\n\n**Modern tip:** Instead of implementing `ApplicationContextAware`, you can just **constructor-inject `ApplicationContext` (or `Environment`, or `ObjectProvider<T>`)** directly!',
    answerMarkdown: [
      '- **`Aware` interfaces** pass Spring infrastructure objects into a bean right after property population and before initialization.',
      '- Common ones: `BeanNameAware`, `BeanFactoryAware`, `ApplicationContextAware`, `EnvironmentAware`.',
      '- **When to avoid:** In regular business services — they **couple code to Spring APIs** (hurting unit testability). Prefer constructor injection of `Map<String, Strategy>` or `ObjectProvider<T>`.',
    ].join('\n'),
    codeSnippet: `// Old style (couples class to Spring interface):
@Component
class LegacyAwareHelper implements BeanNameAware {
    private String beanName;

    @Override
    public void setBeanName(String name) {
        this.beanName = name; // Called right after DI, before @PostConstruct
    }
}

// Modern preferred style: constructor-inject Environment or ObjectProvider<T>!
@Component
class ModernHelper {
    private final Environment env;
    ModernHelper(Environment env) { this.env = env; }
}`,
    rubric: [
      'Defines Aware interfaces and their lifecycle timing',
      'Explains why to avoid in business logic and modern alternatives',
    ],
  }),
  q({
    questionId: 'SB-BLC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of SmartLifecycle and @DependsOn in the Spring Bean lifecycle?',
    hint: '**`@DependsOn("beanA")`** forces **creation order** when there’s no direct injection link. **`SmartLifecycle`** gives you **ordered, phase-aware start/stop hooks** for background workers (Kafka consumers, schedulers, graceful shutdown)!',
    mentalModel:
      'Two killer senior-level lifecycle tools:\n1. **`@DependsOn("cacheWarmer")`:** Normally Spring computes creation order from constructor parameters. If Bean B relies on a **side effect** of Bean A (e.g., Bean A registers a JDBC driver or initializes a global registry) without injecting Bean A directly, `@DependsOn` guarantees **A initializes before B** (and **B destroys before A**!).\n2. **`SmartLifecycle`:** Unlike `@PostConstruct` (which runs *mid-startup* before all beans exist!), `SmartLifecycle.start()` runs **after the entire `ApplicationContext` is completely initialized**, in exact **`getPhase()` integer order** (lowest starts first, highest stops first — ideal for draining Kafka listeners before closing DB pools!).',
    answerMarkdown: [
      '- **`@DependsOn`:** Enforces explicit **bean creation order** (and reverse destruction order) when no direct DI reference exists.',
      '- **`SmartLifecycle`:** Provides container-wide **`start()` / `stop()`** callbacks running **after all singletons are ready**, ordered by **`getPhase()`** (lowest starts first, stops last).',
      '- **Use cases:** Starting/draining Kafka listeners, Netty servers, and background schedulers safely during Kubernetes graceful shutdown.',
    ].join('\n'),
    codeSnippet: `@Component
@DependsOn("schemaMigrator") // Forces schemaMigrator bean to init BEFORE this bean!
class CacheInitializer {
    @PostConstruct
    void loadFromDb() { /* Safe: schemaMigrator already ran! */ }
}

@Component
class KafkaConsumerLifecycle implements SmartLifecycle {
    private volatile boolean running = false;

    @Override public void start() { running = true; /* Start polling AFTER full startup */ }
    @Override public void stop()  { running = false; /* Drain in-flight messages on shutdown */ }
    @Override public boolean isRunning() { return running; }
    @Override public int getPhase() { return Integer.MAX_VALUE; } // Starts last, stops FIRST!
}`,
    rubric: [
      'Explains @DependsOn for implicit ordering and reverse destruction',
      'Explains SmartLifecycle phase ordering after full context startup',
    ],
  }),

  // ==================== SCENARIO-BASED QUESTIONS (6) ====================
  q({
    questionId: 'SB-BLC-009',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You annotate a @PostConstruct method with @Transactional to seed initial database rows on startup, but the transaction never starts / rolls back! Why?',
    hint: '**Proxy timing trap!** **`@PostConstruct` runs *BEFORE* `BeanPostProcessor.postProcessAfterInitialization()`** — meaning the **`@Transactional` proxy does NOT exist yet** when `@PostConstruct` executes!',
    mentalModel:
      'Look at the exact Spring Bean lifecycle order:\n1. Constructor runs.\n2. Dependencies injected.\n3. **`@PostConstruct` runs** (on the **raw target object — NO proxy yet!**).\n4. **`BeanPostProcessor.postProcessAfterInitialization()` wraps the bean in a `@Transactional` proxy!**\n\nSo putting `@Transactional` on `@PostConstruct` is completely ignored! **Clean fix:** Move the startup DB logic into an **`@EventListener(ApplicationReadyEvent.class)`** (or `ApplicationRunner` / `CommandLineRunner`) calling a `@Transactional` method on a separate bean (through its proxy!).',
    answerMarkdown: [
      '- **Why:** `@PostConstruct` executes inside `postProcessBeforeInitialization()`, **before** Spring AOP wraps the bean in a **`@Transactional` proxy** (during `postProcessAfterInitialization()`).',
      '- **Fix:** Trigger the logic via **`@EventListener(ApplicationReadyEvent.class)`** or **`ApplicationRunner`**, calling the `@Transactional` method on the injected Spring proxy bean.',
    ].join('\n'),
    codeSnippet: `// WITHOUT proxy (BUG): @Transactional on @PostConstruct is SILENTLY IGNORED!
@Service
class BrokenSeeder {
    @PostConstruct
    @Transactional // NO proxy yet at this lifecycle phase!
    void seed() { /* runs WITHOUT a transaction! */ }
}

// WITH proxy (FIX): run on ApplicationReadyEvent calling an injected @Transactional service!
@Component
class StartupSeeder {
    private final DataSeedService seedService; // Injected PROXY bean!
    StartupSeeder(DataSeedService seedService) { this.seedService = seedService; }

    @EventListener(ApplicationReadyEvent.class)
    void onReady() {
        seedService.seed(); // Goes THROUGH proxy -> real transaction starts!
    }
}`,
    rubric: [
      'Identifies @PostConstruct runs BEFORE AOP proxy wrapping in postProcessAfterInitialization',
      'Fixes with ApplicationReadyEvent / ApplicationRunner calling proxied bean',
    ],
  }),
  q({
    questionId: 'SB-BLC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You created a @Bean method returning a DataSource or custom HTTP client that holds open sockets. How do you guarantee Spring closes it on shutdown?',
    hint: 'Declare **`@Bean(destroyMethod = "close")`** — and know Spring Boot’s **automatic `"inferred"` close detection** for public zero-arg **`close()`** or **`shutdown()`** methods!',
    mentalModel:
      'For third-party classes you can’t edit to add `@PreDestroy`, declare **`@Bean(destroyMethod = "close")`** (or `"shutdown"`). Bonus Spring flex: by default, `@Bean` sets **`destroyMethod = "(inferred)"`**, so if the returned class has a public no-arg **`close()`** or **`shutdown()`** method (like `HikariDataSource`, `ExecutorService`, or `AutoCloseable`), **Spring automatically invokes it on graceful shutdown!** (To opt *out*, pass `destroyMethod = ""`.)',
    answerMarkdown: [
      '- Use **`@Bean(destroyMethod = "close")`** (or `"shutdown"` / custom method name) for third-party classes.',
      '- **Spring magic:** Default `destroyMethod = "(inferred)"` **auto-calls** any public no-arg `close()` or `shutdown()` method on graceful container exit.',
      '- Use `destroyMethod = ""` if you specifically want to disable automatic shutdown.',
    ].join('\n'),
    codeSnippet: `@Configuration
class ClientConfig {

    // Explicit destroyMethod (best clarity for non-standard method names like "dispose")
    @Bean(destroyMethod = "dispose")
    LegacySocketClient socketClient() {
        return new LegacySocketClient();
    }

    // Automatic inferred close(): ExecutorService implements AutoCloseable (close())
    @Bean(destroyMethod = "shutdown") // Explicit shutdown overrides inferred close if preferred
    ExecutorService workerPool() {
        return Executors.newFixedThreadPool(4);
    }
}`,
    rubric: [
      'Uses @Bean(destroyMethod = "...") for third-party beans',
      'Mentions default inferred close()/shutdown() behavior',
    ],
  }),
  q({
    questionId: 'SB-BLC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your @PreDestroy method NEVER executes when you kill your Spring Boot app. What are the possible reasons?',
    hint: 'Check **3 classic culprits**: **(1) Hard kill (`kill -9` / `SIGKILL`)** instead of `SIGTERM`, **(2) Bean is `prototype`-scoped** (Spring never calls `@PreDestroy`!), **(3) Standalone `ApplicationContext` wasn’t closed** (missing `ctx.close()` / `registerShutdownHook()`)!',
    mentalModel:
      'Whenever `@PreDestroy` silently disappears, check these 3 causes in order:\n1. **Process killed with `SIGKILL` (`kill -9`):** The OS terminates the JVM instantly — zero shutdown hooks or `@PreDestroy` callbacks can run! Always stop with **`SIGTERM`** (`kill -15` / Kubernetes graceful stop).\n2. **Bean is `@Scope("prototype")`:** Spring does **not** track prototype instances or call `@PreDestroy` on them.\n3. **Context never closed:** In standalone non-Boot apps (`new AnnotationConfigApplicationContext(...)`), you must call `ctx.close()` or `ctx.registerShutdownHook()` (Spring Boot registers this hook automatically!).',
    answerMarkdown: [
      '- **1. `SIGKILL` (`kill -9`):** OS kills the JVM immediately — no shutdown hook runs. Use **`SIGTERM`**.',
      '- **2. `prototype` scope:** Spring never invokes destruction callbacks on prototype beans.',
      '- **3. Unclosed context:** Plain `AnnotationConfigApplicationContext` requires `close()` or `registerShutdownHook()`.',
    ].join('\n'),
    codeSnippet: `// Standalone Spring context (non-Boot):
var ctx = new AnnotationConfigApplicationContext(AppConfig.class);
ctx.registerShutdownHook(); // REQUIRED so @PreDestroy runs on JVM SIGTERM!
// (Spring Boot registers this shutdown hook automatically.)

// Check: is the bean singleton?
// @Scope("prototype") -> @PreDestroy is NEVER called by Spring!`,
    rubric: [
      'Lists SIGKILL vs SIGTERM, prototype scope, and unclosed standalone context',
    ],
  }),
  q({
    questionId: 'SB-BLC-012',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An exception is thrown inside a singleton bean’s @PostConstruct method. What happens to the Spring Boot application startup?',
    hint: '**Startup fails fast!** Spring wraps the exception in **`BeanCreationException`**, aborts container initialization, **destroys already-initialized singletons**, and exits the app!',
    mentalModel:
      'Because non-lazy singletons initialize eagerly during startup, an uncaught exception in `@PostConstruct` causes Spring to:\n1. Wrap it inside **`BeanCreationException`**.\n2. **Abort** `ApplicationContext.refresh()`.\n3. Invoke destroy callbacks on **already-initialized singleton beans** to clean up resources.\n4. Shut down the Spring Boot application immediately (**fail-fast** — which is actually *great* so broken pods never pass Kubernetes readiness probes!).',
    answerMarkdown: [
      '- Spring wraps the error in **`BeanCreationException`** and **aborts startup**.',
      '- Already-created singleton beans are **destroyed cleanly** during rollback.',
      '- Prevents deploying a half-broken service into production (fail-fast).',
    ].join('\n'),
    codeSnippet: `@Component
class ConfigValidator {
    @Value("\${payment.api-key:}")
    private String apiKey;

    @PostConstruct
    void validate() {
        if (apiKey.isBlank()) {
            // Fails startup fast with BeanCreationException instead of failing on first customer checkout!
            throw new IllegalStateException("Missing required property: payment.api-key");
        }
    }
}`,
    rubric: [
      'States startup aborts with BeanCreationException',
      'Notes cleanup of already-initialized singletons and fail-fast benefit',
    ],
  }),
  q({
    questionId: 'SB-BLC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your startup takes 8 seconds because a rarely used PDFExportService initializes a heavy font cache during @PostConstruct. How would you optimize startup without breaking other services?',
    hint: 'Mark **`PDFExportService` with `@Lazy`** (or defer heavy loading with `ApplicationReadyEvent` / async executor) — so startup skips it until a user actually clicks “Export PDF”!',
    mentalModel:
      'You have two great options:\n1. **`@Lazy` on `PDFExportService` (and `@Lazy` at injection points):** Startup skips creating the bean completely; the font cache loads only on the first PDF export request.\n2. **Background warmup via `@Async` + `@EventListener(ApplicationReadyEvent.class)`:** Startup finishes instantly AND the font cache warms up in the background so even the *first* user doesn’t wait 8 seconds!',
    answerMarkdown: [
      '- **Option 1 — `@Lazy`:** Put `@Lazy` on the heavy bean (and injection site) so it initializes only on first use.',
      '- **Option 2 — Async warmup:** Keep bean lightweight and trigger font loading asynchronously on **`ApplicationReadyEvent`**.',
      '- **Trade-off with `@Lazy`:** Errors inside the heavy init surface on the **first request** instead of startup.',
    ].join('\n'),
    codeSnippet: `@Service
@Lazy // Skips 8s initialization during Spring Boot startup!
class PdfExportService {
    @PostConstruct
    void loadFonts() {
        System.out.println("Loading heavy PDF fonts on first export...");
    }
}

@RestController
class ExportController {
    private final PdfExportService pdfService;
    // @Lazy here injects a proxy so ExportController doesn't force eager creation!
    ExportController(@Lazy PdfExportService pdfService) {
        this.pdfService = pdfService;
    }
}`,
    rubric: [
      'Uses @Lazy on BOTH heavy bean and injection point (otherwise eager consumer forces creation!)',
      'Mentions async warmup alternative and deferred-error trade-off',
    ],
  }),
  q({
    questionId: 'SB-BLC-014',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to automatically measure and log initialization time of EVERY bean in your Spring Boot app during startup to find slow beans. How would you implement it?',
    hint: 'Implement a custom **`BeanPostProcessor`**: record `System.nanoTime()` in **`postProcessBeforeInitialization`** (in a `ConcurrentHashMap<String, Long>`), compute elapsed ms in **`postProcessAfterInitialization`**, and log beans exceeding a threshold (e.g., `> 100ms`)!',
    mentalModel:
      'A custom `BeanPostProcessor` intercepts **every single bean** created by Spring — making it the cleanest possible hook for startup profiling! Store start times keyed by `beanName` in `postProcessBeforeInitialization()`, then subtract in `postProcessAfterInitialization()` and log slow beans! (Also mention Spring Boot’s built-in **`--startup`** / `BufferingApplicationStartup` Actuator endpoint as the zero-code production tool!)',
    answerMarkdown: [
      '- Implement **`BeanPostProcessor`** and record start time in **`postProcessBeforeInitialization()`**.',
      '- Compute elapsed time in **`postProcessAfterInitialization()`** and warn on slow beans.',
      '- **Built-in alternative:** Spring Boot Actuator’s **`/actuator/startup`** with **`BufferingApplicationStartup`**.',
    ].join('\n'),
    codeSnippet: `@Component
class SlowBeanProfiler implements BeanPostProcessor {
    private final Map<String, Long> startTimes = new ConcurrentHashMap<>();

    @Override
    public Object postProcessBeforeInitialization(Object bean, String beanName) {
        startTimes.put(beanName, System.nanoTime());
        return bean;
    }

    @Override
    public Object postProcessAfterInitialization(Object bean, String beanName) {
        Long start = startTimes.remove(beanName);
        if (start != null) {
            long ms = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
            if (ms > 100) {
                System.out.printf("[SLOW BEAN] %s init took %d ms%n", beanName, ms);
            }
        }
        return bean;
    }
}`,
    rubric: [
      'Uses BeanPostProcessor before/after hooks with ConcurrentHashMap',
      'Mentions built-in BufferingApplicationStartup / Actuator startup endpoint',
    ],
  }),

  // ==================== INTERVIEW-TRAP MCQs (4) ====================
  q({
    questionId: 'SB-BLC-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In which exact order do these three initialization callbacks execute for a Spring Bean?',
    hint: 'Annotation → Spring Interface → `@Bean` attribute!',
    mentalModel:
      '`@PostConstruct` runs first (via `CommonAnnotationBeanPostProcessor` inside `postProcessBeforeInitialization`), then `InitializingBean.afterPropertiesSet()`, then custom `@Bean(initMethod = "...")`.',
    answerMarkdown: '**`@PostConstruct` → `afterPropertiesSet()` → custom `initMethod`**.',
    codeSnippet: `// Exact execution sequence:
// 1. @PostConstruct                       (Jakarta annotation)
// 2. InitializingBean.afterPropertiesSet() (Spring interface)
// 3. @Bean(initMethod = "...")             (custom config method)`,
    options: [
      { id: 'A', text: 'initMethod -> afterPropertiesSet() -> @PostConstruct' },
      { id: 'B', text: '@PostConstruct -> afterPropertiesSet() -> initMethod' },
      { id: 'C', text: 'afterPropertiesSet() -> @PostConstruct -> initMethod' },
      { id: 'D', text: '@PostConstruct -> initMethod -> afterPropertiesSet()' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows exact init callback order'],
    tags: ['Spring Core', 'Bean Lifecycle', 'MCQ'],
  }),
  q({
    questionId: 'SB-BLC-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which lifecycle callback does Spring invoke on a prototype-scoped bean?',
    hint: 'Remember: Spring creates and initializes prototype beans, then **does NOT manage their destruction**!',
    mentalModel:
      'Spring calls **`@PostConstruct`** (and `afterPropertiesSet()` / `initMethod`) on prototype beans, **but NEVER calls `@PreDestroy` or `DisposableBean.destroy()`**!',
    answerMarkdown: 'Spring invokes **`@PostConstruct`**, but **never** invokes `@PreDestroy` for prototype beans.',
    codeSnippet: `@Scope("prototype")
@Component
class JobWorker {
    @PostConstruct void start() {}   // CALLED by Spring!
    @PreDestroy    void cleanup() {} // NEVER called by Spring!
}`,
    options: [
      { id: 'A', text: 'Both @PostConstruct and @PreDestroy' },
      { id: 'B', text: 'Only @PostConstruct (NOT @PreDestroy)' },
      { id: 'C', text: 'Only @PreDestroy (NOT @PostConstruct)' },
      { id: 'D', text: 'Neither callback is invoked' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Spring skips @PreDestroy on prototype beans'],
    tags: ['Spring Core', 'Prototype', 'PreDestroy', 'MCQ'],
  }),
  q({
    questionId: 'SB-BLC-017',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'At which step in the Spring Bean lifecycle does Spring wrap a @Transactional bean in an AOP proxy?',
    hint: 'Before or after initialization callbacks?',
    mentalModel:
      'Spring wraps beans in AOP / `@Transactional` / `@Async` proxies inside **`BeanPostProcessor.postProcessAfterInitialization()`** — *after* `@PostConstruct` and `afterPropertiesSet()` have already run!',
    answerMarkdown: 'Inside **`BeanPostProcessor.postProcessAfterInitialization()`**.',
    codeSnippet: `// BeanPostProcessor.postProcessBeforeInitialization() -> @PostConstruct runs (NO proxy yet!)
// InitializingBean.afterPropertiesSet()               -> runs (NO proxy yet!)
// BeanPostProcessor.postProcessAfterInitialization()  -> AOP / @Transactional PROXY created!`,
    options: [
      { id: 'A', text: 'During BeanFactoryPostProcessor execution' },
      { id: 'B', text: 'Immediately after the constructor, before DI' },
      { id: 'C', text: 'Inside BeanPostProcessor.postProcessAfterInitialization()' },
      { id: 'D', text: 'Just before @PreDestroy runs on shutdown' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows AOP proxies are created in postProcessAfterInitialization'],
    tags: ['Spring Core', 'BeanPostProcessor', 'AOP', 'MCQ'],
  }),
  q({
    questionId: 'SB-BLC-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if a @Service bean is marked @Lazy, AND an eager @RestController injects it WITHOUT @Lazy on the constructor parameter?',
    hint: 'What does the eager controller need right now during startup?',
    mentalModel:
      'Classic trap! Because the eager `@RestController` requires the dependency **during startup**, Spring **ignores `@Lazy` on the `@Service` and instantiates it eagerly anyway!** To actually defer creation, you **must also put `@Lazy` on the injection point** in `@RestController`!',
    answerMarkdown: 'The `@Service` is **still created eagerly at startup** because the eager controller requires it. Add **`@Lazy` at the injection point** to truly defer it.',
    codeSnippet: `@Service @Lazy class HeavyService {}

@RestController
class MyController {
    // NO @Lazy here -> forces HeavyService to be created EAGERLY at startup!
    MyController(HeavyService s) {}
    // FIX: MyController(@Lazy HeavyService s) {}
}`,
    options: [
      { id: 'A', text: 'HeavyService remains lazy until first HTTP request' },
      { id: 'B', text: 'HeavyService is created eagerly at startup because the controller needs it' },
      { id: 'C', text: 'Throws NoSuchBeanDefinitionException' },
      { id: 'D', text: 'Spring injects null into the controller' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Lazy on bean alone is defeated by an eager consumer'],
    tags: ['Spring Core', 'Lazy', 'Trap', 'MCQ'],
  }),
];
