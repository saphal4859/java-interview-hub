import type { Question } from '../types.js';

const TS = '2026-12-29T23:46:00.000Z';
const BATCH = 'SB-ACBF-15';
const CONCEPT = 'spring.spring-core.applicationcontext-vs-beanfactory';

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
    tags: ['Spring Core', 'ApplicationContext', 'BeanFactory'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const APPLICATION_CONTEXT_VS_BEAN_FACTORY_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-ACBF-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between BeanFactory and ApplicationContext in Spring?',
    hint: '**`BeanFactory`** = the **minimal root IoC container** (lazy loading only). **`ApplicationContext`** extends `BeanFactory` and adds **eager singleton creation, events, i18n, AOP auto-registration, `Environment`/profiles, and resource loading**!',
    mentalModel:
      'Think of **`BeanFactory`** as a **bare-bones engine**, and **`ApplicationContext`** as the **complete car**:\n- `BeanFactory` is the root interface (`getBean`, `containsBean`). It loads beans **lazily** — it doesn’t create a bean until you call `getBean()`.\n- `ApplicationContext` **extends `BeanFactory`** and is what **99.9% of Spring & Spring Boot apps use**. It eagerly initializes singletons at startup (**fail-fast!**), auto-registers `BeanPostProcessor`s (so `@Autowired` and `@Transactional` work out of the box!), publishes `ApplicationEvent`s, handles i18n (`MessageSource`), and manages `Environment`/profiles!',
    answerMarkdown: [
      '| Feature | `BeanFactory` | `ApplicationContext` |',
      '| --- | --- | --- |',
      '| **Role** | Root/basic IoC container | Enterprise sub-interface (`extends BeanFactory`) |',
      '| **Singleton loading** | **Lazy** (on `getBean()`) | **Eager** at startup (fail-fast!) |',
      '| **`BeanPostProcessor` / AOP** | Manual registration required | **Auto-registered** |',
      '| **Events (`ApplicationEvent`)** | No | **Yes** (`ApplicationEventPublisher`) |',
      '| **i18n (`MessageSource`)** | No | **Yes** |',
      '| **Profiles / `Environment`** | No | **Yes** |',
      '| **Resource loading** | Basic | Rich (`ResourcePatternResolver`) |',
    ].join('\n'),
    codeSnippet: `// 1. Bare BeanFactory (rarely used directly — lazy, no auto BPP, no events):
DefaultListableBeanFactory bf = new DefaultListableBeanFactory();
// Singletons are NOT created until bf.getBean(OrderService.class) is called!

// 2. ApplicationContext (standard in ALL Spring & Spring Boot apps!):
ApplicationContext ctx = new AnnotationConfigApplicationContext(AppConfig.class);
// Automatically:
//  - Eagerly creates non-lazy singletons (catches config errors at startup!)
//  - Auto-registers BeanPostProcessors (@Autowired, @PostConstruct, @Transactional proxies)
//  - Supports @EventListener, Environment/profiles, MessageSource i18n, Resource loading!`,
    rubric: [
      'States ApplicationContext extends BeanFactory',
      'Contrasts lazy vs eager instantiation',
      'Lists at least 3 extra ApplicationContext features (events, i18n, auto-BPP/AOP, Environment)',
    ],
  }),
  q({
    questionId: 'SB-ACBF-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why does ApplicationContext create singleton beans eagerly while BeanFactory creates them lazily?',
    hint: '**Fail-fast at startup!** Catching a missing `@Value` property, broken constructor, or bad bean wiring **during deployment startup** is way safer than discovering it when the **first real user request hits production**!',
    mentalModel:
      'Imagine deploying to Kubernetes with a typo in your DB URL:\n- **Lazy (`BeanFactory`):** App starts in 1 second, passes health check, takes live traffic — **then crashes at 2:00 AM** when the first customer hits checkout!\n- **Eager (`ApplicationContext`):** App immediately instantiates all singletons during startup, spots the broken config right away, and **refuses to boot** (so Kubernetes keeps the old healthy pod serving traffic!).\n\n(And if you *do* have one genuinely heavy, rarely used bean in `ApplicationContext`, you can selectively annotate it with **`@Lazy`**!)',
    answerMarkdown: [
      '- **`ApplicationContext` (eager by default):** Catches configuration, wiring, and `@PostConstruct` errors **immediately at startup (fail-fast)**, and avoids latency spikes on the first request.',
      '- **`BeanFactory` (lazy by default):** Defers bean creation until first `getBean()`, saving RAM on tiny constrained devices at the cost of **runtime surprise failures**.',
    ].join('\n'),
    codeSnippet: `// Eager (ApplicationContext default): broken @Value fails STARTUP immediately!
@Service
class PaymentClient {
    PaymentClient(@Value("\${stripe.api-key}") String apiKey) {
        if (apiKey.isBlank()) throw new IllegalStateException("Missing stripe.api-key!");
    }
}
// -> Startup FAILS immediately instead of passing readiness checks & crashing on user #1!`,
    rubric: [
      'Explains fail-fast startup detection and zero first-request latency spike',
      'Notes @Lazy can opt out selectively in ApplicationContext',
    ],
  }),
  q({
    questionId: 'SB-ACBF-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Which concrete ApplicationContext implementation does Spring Boot use for web apps vs non-web apps?',
    hint: 'Web MVC → **`AnnotationConfigServletWebServerApplicationContext`**. WebFlux → **`AnnotationConfigReactiveWebServerApplicationContext`**. Non-web CLI/batch → **`AnnotationConfigApplicationContext`**!',
    mentalModel:
      'When `SpringApplication.run(...)` boots, Spring Boot inspects your **classpath** to choose the right `WebApplicationType`:\n- **Spring MVC (`spring-boot-starter-web` on classpath):** Boots **`AnnotationConfigServletWebServerApplicationContext`** (with embedded Tomcat/Jetty/Undertow!).\n- **Spring WebFlux (`spring-boot-starter-webflux` only):** Boots **`AnnotationConfigReactiveWebServerApplicationContext`** (with embedded Netty!).\n- **Plain batch/CLI (neither web starter):** Boots **`AnnotationConfigApplicationContext`** (no HTTP server!).',
    answerMarkdown: [
      '- **Servlet web app (MVC):** `AnnotationConfigServletWebServerApplicationContext` (embedded Tomcat/Jetty/Undertow).',
      '- **Reactive web app (WebFlux):** `AnnotationConfigReactiveWebServerApplicationContext` (embedded Netty).',
      '- **Non-web app (CLI/batch):** `AnnotationConfigApplicationContext`.',
    ].join('\n'),
    codeSnippet: `// Print the exact ApplicationContext class Spring Boot selected at runtime:
ConfigurableApplicationContext ctx = SpringApplication.run(MyApp.class, args);
System.out.println("Context type: " + ctx.getClass().getSimpleName());

// Output (Spring MVC):    AnnotationConfigServletWebServerApplicationContext
// Output (Spring WebFlux): AnnotationConfigReactiveWebServerApplicationContext
// Output (Non-web CLI):   AnnotationConfigApplicationContext`,
    rubric: [
      'Names Servlet, Reactive, and Non-web ApplicationContext implementations',
    ],
  }),
  q({
    questionId: 'SB-ACBF-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What extra interfaces does ApplicationContext extend beyond BeanFactory?',
    hint: 'Remember the **4 superpower interfaces**: **`EnvironmentCapable`**, **`ListableBeanFactory`**, **`MessageSource`**, **`ApplicationEventPublisher`**, plus **`ResourcePatternResolver`**!',
    mentalModel:
      'Think of `ApplicationContext` as a **bundle of 5 interfaces** glued together on top of `BeanFactory`:\n1. **`ListableBeanFactory` / `HierarchicalBeanFactory`:** Query all beans of a type (`getBeansOfType()`), parent-child contexts.\n2. **`EnvironmentCapable`:** Read active `@Profile`s and properties (`application.yml`, env vars).\n3. **`MessageSource`:** Internationalization (i18n) message bundles (`messages_en.properties`).\n4. **`ApplicationEventPublisher`:** Publish decoupled domain/lifecycle events (`publishEvent()`).\n5. **`ResourcePatternResolver`:** Load files via `classpath*:`, `file:`, or URL patterns!',
    answerMarkdown: [
      '- **`EnvironmentCapable`** — profiles & property resolution.',
      '- **`MessageSource`** — internationalization (i18n).',
      '- **`ApplicationEventPublisher`** — event-driven in-process pub/sub.',
      '- **`ResourcePatternResolver`** — `classpath:` / `file:` / wildcard loading.',
      '- **`ListableBeanFactory` & `HierarchicalBeanFactory`** — list beans by type/annotation & support parent-child contexts.',
    ].join('\n'),
    codeSnippet: `// All of these work directly via ApplicationContext (NOT plain BeanFactory!):
String active = Arrays.toString(ctx.getEnvironment().getActiveProfiles());
String msg = ctx.getMessage("welcome.title", null, Locale.ENGLISH);
ctx.publishEvent(new OrderCreatedEvent(orderId));
Resource[] sqlFiles = ctx.getResources("classpath*:db/migration/*.sql");
Map<String, PaymentGateway> gateways = ctx.getBeansOfType(PaymentGateway.class);`,
    rubric: [
      'Names at least 4 of: EnvironmentCapable, MessageSource, ApplicationEventPublisher, ResourcePatternResolver, ListableBeanFactory',
    ],
  }),
  q({
    questionId: 'SB-ACBF-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does ApplicationContext itself actually store the beans, or does it delegate to a BeanFactory internally?',
    hint: '**It delegates!** `AbstractApplicationContext` wraps a **`DefaultListableBeanFactory`** internally (composition!) — you can even inspect it via **`ctx.getAutowireCapableBeanFactory()`** or `ConfigurableApplicationContext.getBeanFactory()`!',
    mentalModel:
      'Great senior-level detail! `ApplicationContext` doesn’t re-implement bean storage or dependency resolution from scratch — **it composes/delegates to a `DefaultListableBeanFactory` instance under the hood**, and layers events, i18n, profiles, and auto-registered post-processors right on top of it!',
    answerMarkdown: [
      '- **It delegates.** `GenericApplicationContext` (used by Spring Boot) holds a private **`final DefaultListableBeanFactory beanFactory`**.',
      '- All `getBean()`, `BeanDefinition` storage, and singleton caching (`singletonObjects`) actually live inside that `DefaultListableBeanFactory`.',
    ].join('\n'),
    codeSnippet: `// Inside Spring Boot, ApplicationContext wraps DefaultListableBeanFactory:
ConfigurableApplicationContext ctx = SpringApplication.run(MyApp.class, args);
ConfigurableListableBeanFactory underlying = ctx.getBeanFactory();

System.out.println(underlying.getClass().getSimpleName()); // DefaultListableBeanFactory
System.out.println("Total bean definitions: " + underlying.getBeanDefinitionCount());`,
    rubric: [
      'Identifies delegation to DefaultListableBeanFactory',
    ],
  }),
  q({
    questionId: 'SB-ACBF-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ApplicationContext handle ApplicationEvents compared to BeanFactory?',
    hint: 'Only **`ApplicationContext`** implements **`ApplicationEventPublisher`** and auto-discovers **`@EventListener`** beans! `BeanFactory` has **zero built-in event support**.',
    mentalModel:
      'Publishing events inside Spring decouples components cleanly: when `OrderService` finishes creating an order, it calls `publisher.publishEvent(new OrderCreatedEvent(orderId))`. Separate `@EventListener` beans (email sender, loyalty points, analytics) react **without `OrderService` importing any of them**! (Bonus: by default, events run **synchronously on the caller’s thread** unless you add `@Async` — or use **`@TransactionalEventListener(phase = AFTER_COMMIT)`** so emails only send *after* the DB commits!)',
    answerMarkdown: [
      '- **`ApplicationContext`** implements `ApplicationEventPublisher` and auto-registers `@EventListener` / `ApplicationListener` beans.',
      '- **`BeanFactory`** does **not** support event publishing.',
      '- **Important default:** Listeners execute **synchronously** in the publisher’s thread unless annotated with `@Async`.',
      '- Use **`@TransactionalEventListener(phase = AFTER_COMMIT)`** to avoid firing side effects before a DB transaction commits!',
    ].join('\n'),
    codeSnippet: `record OrderPlacedEvent(String orderId) {}

@Service
class OrderService {
    private final ApplicationEventPublisher publisher;
    OrderService(ApplicationEventPublisher publisher) { this.publisher = publisher; }

    @Transactional
    void placeOrder(String orderId) {
        // save order to DB...
        publisher.publishEvent(new OrderPlacedEvent(orderId));
    }
}

@Component
class OrderEmailListener {
    // Runs ONLY AFTER the DB transaction commits successfully!
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    void sendReceipt(OrderPlacedEvent event) {
        System.out.println("Sending email receipt for " + event.orderId());
    }
}`,
    rubric: [
      'Notes ApplicationEventPublisher and synchronous default',
      'Mentions @TransactionalEventListener(AFTER_COMMIT) or @Async',
    ],
  }),
  q({
    questionId: 'SB-ACBF-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you call ApplicationContext.close() vs registerShutdownHook()?',
    hint: '**`close()`** shuts down the container **immediately right now** (fires `@PreDestroy`, closes DB pools). **`registerShutdownHook()`** registers a **JVM shutdown hook** so the container closes automatically when the JVM receives **`SIGTERM`**!',
    mentalModel:
      'Think of turning off a computer:\n- **`ctx.close()`:** Press the Shut Down button **right this second** — destroys singletons, runs `@PreDestroy`, closes HikariCP pool.\n- **`ctx.registerShutdownHook()`:** Tell the OS *“Whenever this JVM exits normally or gets `SIGTERM`, call `close()` cleanly first!”* Spring Boot automatically calls `registerShutdownHook()` on startup (configurable via `spring.main.register-shutdown-hook`).',
    answerMarkdown: [
      '- **`ctx.close()`:** Immediately triggers container shutdown (`@PreDestroy`, `DisposableBean.destroy()`, `SmartLifecycle.stop()`).',
      '- **`ctx.registerShutdownHook()`:** Defers `close()` until JVM shutdown (`SIGTERM` / normal exit).',
      '- Spring Boot registers the shutdown hook automatically.',
    ].join('\n'),
    codeSnippet: `// Try-with-resources calls ctx.close() automatically when block exits:
try (var ctx = new AnnotationConfigApplicationContext(AppConfig.class)) {
    ctx.getBean(OrderService.class).process();
} // <- ctx.close() runs here -> @PreDestroy callbacks execute!

// Long-running server (Spring Boot does this automatically):
// ctx.registerShutdownHook(); // Runs close() gracefully on SIGTERM`,
    rubric: [
      'Contrasts immediate close() vs deferred JVM shutdown hook',
    ],
  }),
  q({
    questionId: 'SB-ACBF-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When would you ever choose BeanFactory over ApplicationContext in real life?',
    hint: 'Almost **never** in modern Spring Boot apps! Only on **severely memory-constrained embedded/mobile environments** where eager singleton initialization and enterprise features are too heavy.',
    mentalModel:
      'In real backend engineering, you **always use `ApplicationContext`** (Spring Boot doesn’t even give you a bare `BeanFactory` option for normal apps!). `BeanFactory` exists mostly as the clean architectural root interface and for rare ultra-tiny footprint / low-level framework extensions.',
    answerMarkdown: [
      '- **Default answer:** **Always prefer `ApplicationContext`** in real-world Spring / Spring Boot applications.',
      '- **Rare exception:** Extremely memory-constrained environments where lazy loading and minimal container overhead outweigh fail-fast startup, events, and auto-AOP.',
    ].join('\n'),
    codeSnippet: `// Real-world rule:
//   Standard backend / microservice / CLI -> ApplicationContext (SpringApplication.run)
//   Ultra-low-RAM embedded device (rare) -> BeanFactory (manual BPP registration)
//   Need lazy loading of ONE heavy bean? -> Keep ApplicationContext + add @Lazy!`,
    rubric: [
      'Recommends ApplicationContext in modern apps',
      'Notes @Lazy as better alternative to bare BeanFactory',
    ],
  }),
  // Scenario-based questions (4)
  q({
    questionId: 'SB-ACBF-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to dynamically fetch a bean by its runtime String name inside a service. Should you inject ApplicationContext and call getBean(name), or is there a cleaner design?',
    hint: '**Prefer `Map<String, StrategyInterface>` or `ObjectProvider<T>`** instead of injecting `ApplicationContext`! Calling `ctx.getBean()` is the **Service Locator anti-pattern** — it hides dependencies and couples your code to Spring.',
    mentalModel:
      'Every time someone injects `ApplicationContext` just to call `ctx.getBean(beanName)`, two bad things happen: (1) unit tests now have to mock the entire `ApplicationContext`, and (2) you can accidentally fetch the wrong bean type at runtime! **Clean Spring way:** inject **`Map<String, PaymentStrategy>`** — Spring automatically gives you `{beanName -> bean}` with full compile-time type safety!',
    answerMarkdown: [
      '- **Avoid** injecting `ApplicationContext` solely for `getBean(name)` (**Service Locator anti-pattern**).',
      '- **Preferred fix:** Inject **`Map<String, MyInterface>`** (type-safe, easy to unit test with `Map.of(...)`, zero Spring coupling!).',
      '- **Alternative:** **`ObjectProvider<MyBean>`** for lazy/optional lookup.',
    ].join('\n'),
    codeSnippet: `// WITHOUT Service Locator (CLEAN — pure Java Map in unit tests!):
@Service
class ReportDispatcher {
    private final Map<String, ReportExporter> exporters; // "pdf" -> PdfExporter, "csv" -> CsvExporter

    ReportDispatcher(Map<String, ReportExporter> exporters) {
        this.exporters = exporters;
    }

    void export(String format, Data data) {
        ReportExporter exporter = exporters.get(format);
        if (exporter == null) throw new IllegalArgumentException("Unsupported: " + format);
        exporter.export(data);
    }
}`,
    rubric: [
      'Identifies ctx.getBean() as Service Locator anti-pattern',
      'Shows Map<String, Strategy> or ObjectProvider alternative',
    ],
  }),
  q({
    questionId: 'SB-ACBF-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your team accidentally created a second AnnotationConfigApplicationContext manually inside a Spring Boot service and got duplicate database pools & schedulers. Why?',
    hint: 'Every **`ApplicationContext` is an independent container** with its own **`singletonObjects` cache, HikariDataSource, and `@Scheduled` threads**! Never spin up a second context inside an already-running Boot app!',
    mentalModel:
      'Spinning up `new AnnotationConfigApplicationContext(AppConfig.class)` inside a running Spring Boot service creates a **brand-new duplicate world**: a second set of singleton beans, a **second HikariCP DB pool** (doubling connections!), and **duplicate `@Scheduled` cron jobs** firing twice! Always reuse the single application context via constructor injection.',
    answerMarkdown: [
      '- **Why:** Each `ApplicationContext` owns its own isolated singleton cache, connection pools, and background tasks.',
      '- **Fix:** Remove the manual `new AnnotationConfigApplicationContext(...)` and inject needed beans directly via Spring DI.',
    ].join('\n'),
    codeSnippet: `// BUG: creates a SECOND container, SECOND DB pool, SECOND scheduler!
// var ctx = new AnnotationConfigApplicationContext(AppConfig.class);
// ctx.getBean(MyService.class).run();

// FIX: simply inject MyService from the existing single Spring Boot context!
@Service
class CallerService {
    private final MyService myService;
    CallerService(MyService myService) { this.myService = myService; }
}`,
    rubric: [
      'Explains each ApplicationContext maintains its own singleton instances and resources',
    ],
  }),
  q({
    questionId: 'SB-ACBF-011',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: In a standalone app using DefaultListableBeanFactory directly, @Autowired and @Transactional stopped working completely. Why?',
    hint: 'Bare **`BeanFactory` does NOT auto-register `BeanPostProcessor`s!** (`AutowiredAnnotationBeanPostProcessor`, `CommonAnnotationBeanPostProcessor`, AOP proxy creators) — **`ApplicationContext` registers them automatically**!',
    mentalModel:
      'Annotations like `@Autowired`, `@PostConstruct`, and `@Transactional` don’t work by magic — they are powered by **`BeanPostProcessor`s**. `ApplicationContext` auto-registers all of them during `refresh()`. A bare `DefaultListableBeanFactory` skips all of that unless you manually register each post-processor — which is why real apps always use `ApplicationContext`!',
    answerMarkdown: [
      '- **Root cause:** Bare `BeanFactory` does **not** automatically detect or register `BeanPostProcessor`s.',
      '- **Fix:** Switch to **`AnnotationConfigApplicationContext`** (or Spring Boot’s `SpringApplication.run(...)`).',
    ].join('\n'),
    codeSnippet: `// Bare DefaultListableBeanFactory: @Autowired & @Transactional are silently ignored!
// ApplicationContext: auto-registers AutowiredAnnotationBeanPostProcessor,
// CommonAnnotationBeanPostProcessor (@PostConstruct), and AOP proxy creators!
ApplicationContext ctx = new AnnotationConfigApplicationContext(AppConfig.class);
OrderService svc = ctx.getBean(OrderService.class); // Fully wired + proxied!`,
    rubric: [
      'Explains BeanFactory lacks automatic BeanPostProcessor registration',
    ],
  }),
  q({
    questionId: 'SB-ACBF-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to list every bean in your app annotated with a custom @Plugin annotation at startup. How does ApplicationContext make this easy?',
    hint: 'Call **`ctx.getBeansWithAnnotation(Plugin.class)`** (inherited from **`ListableBeanFactory`**)! Returns `Map<String, Object>` of all matching beans instantly!',
    mentalModel:
      'Because `ApplicationContext` extends `ListableBeanFactory`, discovering plugins or custom-annotated handlers is a 1-liner: `ctx.getBeansWithAnnotation(Plugin.class)`. (Or even cleaner when they share an interface: constructor-inject `List<PluginHandler>`!)',
    answerMarkdown: [
      '- Use **`applicationContext.getBeansWithAnnotation(MyAnnotation.class)`** to discover annotated beans dynamically.',
      '- If they share a common interface, prefer injecting **`List<MyPlugin>`** directly.',
    ].join('\n'),
    codeSnippet: `@Component
class PluginRegistry {
    PluginRegistry(ApplicationContext ctx) {
        Map<String, Object> plugins = ctx.getBeansWithAnnotation(CustomPlugin.class);
        plugins.forEach((name, bean) ->
            System.out.println("Loaded plugin: " + name + " -> " + bean.getClass().getSimpleName()));
    }
}`,
    rubric: [
      'Uses getBeansWithAnnotation() or List<Plugin> injection',
    ],
  }),
  // MCQs (3)
  q({
    questionId: 'SB-ACBF-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'By default, when does ApplicationContext instantiate singleton beans compared to BeanFactory?',
    hint: 'Eager vs lazy!',
    mentalModel:
      '`ApplicationContext` instantiates non-lazy singletons **eagerly at startup** (fail-fast!). `BeanFactory` instantiates them **lazily on first `getBean()`**.',
    answerMarkdown: '`ApplicationContext` creates singletons **eagerly at startup**; `BeanFactory` creates them **lazily on demand**.',
    codeSnippet: `// ApplicationContext: eager at startup (catches errors early!)
// BeanFactory:        lazy on first getBean() call`,
    options: [
      { id: 'A', text: 'Both load singletons lazily' },
      { id: 'B', text: 'ApplicationContext loads eagerly at startup; BeanFactory loads lazily' },
      { id: 'C', text: 'BeanFactory loads eagerly; ApplicationContext loads lazily' },
      { id: 'D', text: 'Both load singletons only when @Lazy is added' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows eager vs lazy default difference'],
    tags: ['Spring Core', 'ApplicationContext', 'MCQ'],
  }),
  q({
    questionId: 'SB-ACBF-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which concrete class does ApplicationContext delegate bean storage and dependency injection to internally?',
    hint: 'Check Spring’s primary concrete `BeanFactory`!',
    mentalModel:
      '`GenericApplicationContext` (the base class used by Spring Boot) holds an internal **`DefaultListableBeanFactory`** and delegates bean definitions, caching, and DI to it.',
    answerMarkdown: '**`DefaultListableBeanFactory`**.',
    codeSnippet: `// Inside GenericApplicationContext:
// private final DefaultListableBeanFactory beanFactory;`,
    options: [
      { id: 'A', text: 'ConcurrentHashMapBeanFactory' },
      { id: 'B', text: 'DefaultListableBeanFactory' },
      { id: 'C', text: 'SimpleApplicationContextFactory' },
      { id: 'D', text: 'AnnotationBeanRegistry' },
    ],
    correctAnswers: ['B'],
    rubric: ['Names DefaultListableBeanFactory'],
    tags: ['Spring Core', 'BeanFactory', 'MCQ'],
  }),
  q({
    questionId: 'SB-ACBF-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Spring Boot ApplicationContext is created when spring-boot-starter-web (Spring MVC) is on the classpath?',
    hint: 'Servlet web server!',
    mentalModel:
      'Spring MVC uses **`AnnotationConfigServletWebServerApplicationContext`** (managing embedded Tomcat/Jetty/Undertow).',
    answerMarkdown: '**`AnnotationConfigServletWebServerApplicationContext`**.',
    codeSnippet: `// spring-boot-starter-web     -> AnnotationConfigServletWebServerApplicationContext
// spring-boot-starter-webflux -> AnnotationConfigReactiveWebServerApplicationContext
// no web starter              -> AnnotationConfigApplicationContext`,
    options: [
      { id: 'A', text: 'AnnotationConfigApplicationContext' },
      { id: 'B', text: 'AnnotationConfigServletWebServerApplicationContext' },
      { id: 'C', text: 'XmlWebApplicationContext' },
      { id: 'D', text: 'DefaultListableBeanFactory' },
    ],
    correctAnswers: ['B'],
    rubric: ['Identifies AnnotationConfigServletWebServerApplicationContext'],
    tags: ['Spring Boot', 'ApplicationContext', 'MCQ'],
  }),
];
