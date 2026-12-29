import type { Question } from '../types.js';

const TS = '2026-12-29T23:48:00.000Z';
const BATCH = 'SB-AW-16';
const CONCEPT = 'spring.spring-core.autowired';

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
    tags: ['Spring Core', '@Autowired', 'DI'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const AUTOWIRED_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-AW-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is @Autowired in Spring, and how does it work internally?',
    hint: 'A **Spring annotation** processed by **`AutowiredAnnotationBeanPostProcessor`** that **injects matching beans BY TYPE** (then `@Qualifier` / `@Primary` / name fallback) into constructors, setters, fields, or arbitrary config methods!',
    mentalModel:
      'Think of `@Autowired` as telling Spring: *"Go find a matching bean in the container and plug it in right here!"* Internally, **`AutowiredAnnotationBeanPostProcessor`** scans every bean class during lifecycle startup, looks for `@Autowired` (or single constructors since Spring 4.3!), resolves candidates via **`DefaultListableBeanFactory.resolveDependency()`** (**by type → `@Qualifier` → `@Primary` → parameter/field name**), and injects the dependency via constructor args or reflection!',
    answerMarkdown: [
      '- **`@Autowired`** enables automatic dependency injection powered by **`AutowiredAnnotationBeanPostProcessor`**.',
      '- **Where it can be placed:** Constructors, setter/config methods, fields, and method parameters.',
      '- **Resolution mode:** Primarily **by type** (narrowed by `@Qualifier`, `@Primary`, or fallback name match).',
      '- **Default:** `required = true` (fails startup if no matching bean exists).',
    ].join('\n'),
    codeSnippet: `@Service
class CheckoutService {
    private final PaymentGateway gateway; // Constructor (best!)

    // @Autowired is OPTIONAL on a single constructor (Spring 4.3+)
    CheckoutService(PaymentGateway gateway) {
        this.gateway = gateway;
    }

    // Can also be placed on ANY method (not just JavaBean setters!)
    @Autowired
    void configureLogger(AuditLogger logger) {
        logger.register(this);
    }
}`,
    rubric: [
      'Names AutowiredAnnotationBeanPostProcessor',
      'Explains by-type resolution and fallback order',
      'Notes required=true default',
    ],
  }),
  q({
    questionId: 'SB-AW-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between @Autowired, @Inject, and @Resource?',
    hint: '**`@Autowired`** = Spring (`byType`). **`@Inject`** = Jakarta/JSR-330 standard (`byType`). **`@Resource`** = Jakarta/JSR-250 standard (**`byName` FIRST**, then `byType`!)!',
    mentalModel:
      'Memorize this crisp 3-row interview comparison:\n- **`@Autowired`** (Spring): **By type** first, supports `required = false`, pairs with `@Qualifier`.\n- **`@Inject`** (Jakarta CDI / JSR-330): **By type** first, portable standard, **no `required = false`**, pairs with `@Named`.\n- **`@Resource`** (Jakarta / JSR-250): **By NAME first** (field/bean name!), falls back to **by type** if no bean matches that name!',
    answerMarkdown: [
      '| Annotation | Package | Default Resolution | `required = false`? | Qualifier Partner |',
      '| --- | --- | --- | --- | --- |',
      '| **`@Autowired`** | Spring | **By Type** | **Yes** | `@Qualifier` |',
      '| **`@Inject`** | `jakarta.inject` (JSR-330) | **By Type** | No | `@Named` |',
      '| **`@Resource`** | `jakarta.annotation` (JSR-250) | **By Name** → By Type | No | `name = "..."` |',
    ].join('\n'),
    codeSnippet: `// 1. @Autowired -> resolves BY TYPE (Spring-specific)
@Autowired @Qualifier("stripe") private PaymentGateway g1;

// 2. @Inject -> resolves BY TYPE (Jakarta standard, portable)
@Inject @Named("stripe") private PaymentGateway g2;

// 3. @Resource -> resolves BY NAME first ("stripe"), then falls back to BY TYPE!
@Resource(name = "stripe") private PaymentGateway g3;`,
    rubric: [
      'Contrasts package, byType vs byName priority, required flag, and qualifier companion',
    ],
  }),
  q({
    questionId: 'SB-AW-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What does @Autowired(required = false) do, and when is it useful?',
    hint: 'Prevents **`NoSuchBeanDefinitionException`** if the bean isn’t registered — Spring simply **skips injecting** (leaving field `null` or not calling the setter)! **Even cleaner modern alternative:** `Optional<T>` or `ObjectProvider<T>`!',
    mentalModel:
      'Use `required = false` when a collaborator is **truly optional** (e.g., an audit logger or metrics emitter disabled in unit/local profiles). Warning: with **field/setter injection**, you **must check `if (dep != null)`** everywhere you use it — which is why **`Optional<T>` in the constructor** is cleaner and safer!',
    answerMarkdown: [
      '- If no matching bean exists, Spring **does not throw `NoSuchBeanDefinitionException`**.',
      '- **Field:** stays `null`. **Setter:** never invoked.',
      '- **Safer modern alternative:** Inject **`Optional<T>`** or **`ObjectProvider<T>`** in the constructor (preserves `final` and prevents forgotten null checks!).',
    ].join('\n'),
    codeSnippet: `// Classic @Autowired(required = false) on setter:
private MetricsClient metrics;

@Autowired(required = false)
public void setMetrics(MetricsClient metrics) {
    this.metrics = metrics; // Skipped silently if no MetricsClient bean exists!
}

// Modern preferred alternative (constructor + Optional):
private final Optional<MetricsClient> optMetrics;
MyService(Optional<MetricsClient> optMetrics) {
    this.optMetrics = optMetrics;
}`,
    rubric: [
      'Explains skipping injection instead of throwing NoSuchBeanDefinitionException',
      'Recommends Optional<T> or ObjectProvider<T> as safer modern alternatives',
    ],
  }),
  q({
    questionId: 'SB-AW-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you use @Autowired on a static field in Spring?',
    hint: '**NO! Classic Spring trap!** Spring **ignores `@Autowired` on `static` fields** (leaves them **`null`**!) because DI injects into **object instances**, not class-level static variables!',
    mentalModel:
      'Spring manages **bean instances** inside the IoC container — `static` fields belong to the **Class**, not an instance! Putting `@Autowired` on `private static UserRepo repo;` **compiles cleanly, logs zero error, and leaves `repo == null`** (instant `NullPointerException` at runtime!). **Fix:** Remove `static` and use normal constructor injection!',
    answerMarkdown: [
      '- **No.** Spring **never injects into `static` fields** — they remain **`null`**.',
      '- **Why:** Dependency Injection operates on **bean instances**, not class-level static state.',
      '- **Fix:** Remove `static` and use constructor injection (never hack around it with static setters in business code!).',
    ].join('\n'),
    codeSnippet: `// BROKEN: compiles with NO error, leaves repo == NULL -> NullPointerException!
@Service
class BrokenUtil {
    @Autowired
    private static UserRepository repo; // SILENTLY IGNORED by Spring!
}

// FIXED: instance field + constructor injection!
@Service
class GoodUtil {
    private final UserRepository repo;
    GoodUtil(UserRepository repo) { this.repo = repo; }
}`,
    rubric: [
      'States @Autowired on static field is ignored and stays null',
      'Explains instance-based DI and clean fix',
    ],
  }),
  q({
    questionId: 'SB-AW-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you use @Autowired on a final field?',
    hint: '**Compile-time error!** Java requires `final` fields to be initialized **in the declaration or constructor** — **field injection** runs *after* the constructor via reflection, so **`@Autowired private final Repo repo;` does NOT compile!**',
    mentalModel:
      'That’s literally one of the **#1 reasons** Spring recommends **Constructor Injection** — it’s the **only** DI style that works with `private final` fields!',
    answerMarkdown: [
      '- **Compile-time error:** `variable repo might not have been initialized`.',
      '- Field injection runs **after** the constructor via reflection — too late for `final`.',
      '- **Fix:** Assign the `final` field inside the **constructor** (or use Lombok `@RequiredArgsConstructor`).',
    ].join('\n'),
    codeSnippet: `// COMPILE ERROR:
// @Autowired private final OrderRepo repo; // might not have been initialized!

// COMPILES & IS IMMUTABLE (Constructor Injection):
@Service
@RequiredArgsConstructor // Generates constructor for all final fields!
class OrderService {
    private final OrderRepo repo;
}`,
    rubric: [
      'States compile-time error and explains why constructor injection is required for final fields',
    ],
  }),
  q({
    questionId: 'SB-AW-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does @Autowired behave when a class has TWO constructors — one with @Autowired and one without?',
    hint: 'Spring invokes **the constructor annotated with `@Autowired`**. If **BOTH** constructors have `@Autowired(required = true)`, startup **fails with an error**! (With `required = false`, Spring picks the greediest satisfiable constructor.)',
    mentalModel:
      'Clear 3-case rule for multiple constructors:\n1. **0 constructors annotated:** Spring tries the **no-arg default constructor** (fails if none exists!).\n2. **1 constructor annotated with `@Autowired`:** Spring uses **that one**.\n3. **2+ constructors annotated with `@Autowired` (default `required = true`):** **Fails at startup!** (Only allowed with `required = false`.)',
    answerMarkdown: [
      '- **1 annotated:** Spring invokes the `@Autowired` constructor.',
      '- **0 annotated (multiple constructors):** Spring falls back to the **no-arg constructor** (fails if missing).',
      '- **2+ annotated with `required = true`:** Startup **fails** (`BeanCreationException`).',
    ].join('\n'),
    codeSnippet: `@Service
class ReportService {
    private final Repo repo;
    private final int timeoutSec;

    @Autowired // Spring picks THIS constructor!
    ReportService(Repo repo) {
        this(repo, 30);
    }

    ReportService(Repo repo, int timeoutSec) {
        this.repo = repo;
        this.timeoutSec = timeoutSec;
    }
}`,
    rubric: [
      'Covers 0, 1, and 2+ @Autowired constructors accurately',
    ],
  }),
  q({
    questionId: 'SB-AW-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does @Autowired work with Spring AOP / @Transactional proxies?',
    hint: '**Yes!** When Bean A autowires Bean B, Spring injects **Bean B’s AOP proxy** (NOT the raw target!) — so calling `b.transactionalMethod()` goes straight through the proxy!',
    mentalModel:
      'Because `BeanPostProcessor.postProcessAfterInitialization()` wraps Bean B in its proxy **before** storing it in `singletonObjects`, every other bean that `@Autowired`s Bean B automatically receives the **proxy reference**! (The only time the proxy is bypassed is **self-invocation** — calling `this.otherMethod()` inside Bean B itself!)',
    answerMarkdown: [
      '- **Yes.** Spring injects the **AOP proxy wrapper** of the target bean whenever `@Transactional`, `@Async`, `@Cacheable`, or custom `@Aspect` applies.',
      '- **Caveat:** Internal calls inside the same class (`this.foo()`) bypass the proxy (**self-invocation trap**).',
    ].join('\n'),
    codeSnippet: `@Service
class OrderService {
    private final PaymentService paymentService; // Actually PaymentService$$SpringCGLIB proxy!

    OrderService(PaymentService paymentService) {
        this.paymentService = paymentService;
        System.out.println(paymentService.getClass().getName());
        // Prints: com.acme.PaymentService$$SpringCGLIB$$0
    }
}`,
    rubric: [
      'Explains injected reference is the AOP proxy and notes self-invocation caveat',
    ],
  }),
  q({
    questionId: 'SB-AW-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between @Autowired and @Value?',
    hint: '**`@Autowired`** injects **Spring Beans** (collaborator objects). **`@Value`** injects **configuration values / literals / SpEL expressions** (strings, ints, booleans from `application.yml` or env vars)!',
    mentalModel:
      'Simple mental split:\n- **`@Autowired`:** *“Give me the `OrderRepository` bean.”*\n- **`@Value("${app.retry-count:3}")`:** *“Give me the integer `3` (or env var / YAML property)!”* (Also supports SpEL like `@Value("#{systemProperties[\x27user.name\x27]}")` — though for grouped typed config, prefer **`@ConfigurationProperties`**!)',
    answerMarkdown: [
      '- **`@Autowired`:** Injects **bean instances** from the IoC container.',
      '- **`@Value`:** Injects **scalar/property values** (`${prop:default}`) or **SpEL expressions** (`#{...}`).',
      '- For many related config properties, prefer **`@ConfigurationProperties`** over scattered `@Value` fields.',
    ].join('\n'),
    codeSnippet: `@Service
class RetryClient {
    private final HttpClient client; // @Autowired (bean)
    private final int maxRetries;    // @Value (property with default :3)

    RetryClient(HttpClient client, @Value("\${http.max-retries:3}") int maxRetries) {
        this.client = client;
        this.maxRetries = maxRetries;
    }
}`,
    rubric: [
      'Contrasts bean injection vs property/SpEL injection',
      'Mentions @ConfigurationProperties for grouped configs',
    ],
  }),
  // Scenario-based questions (4)
  q({
    questionId: 'SB-AW-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You use @Autowired on a List<Validator> field, and you need validators to run in a specific order (e.g., Auth → Schema → Business). How do you guarantee the order?',
    hint: 'Annotate each `Validator` implementation with **`@Order(1)`, `@Order(2)`, `@Order(3)`** (or implement `Ordered`)! Lower number runs **first**!',
    mentalModel:
      'When Spring injects `List<Validator>`, it automatically sorts the injected list using `AnnotationAwareOrderComparator` — so **`@Order(1)`** runs before `@Order(2)`, and unannotated beans default to `Ordered.LOWEST_PRECEDENCE` (run last!).',
    answerMarkdown: [
      '- Annotate each implementation with **`@Order(1)`**, **`@Order(2)`**, **`@Order(3)`** (or implement `Ordered`).',
      '- **Lower integer = higher priority** (runs earlier in the injected `List<T>`).',
    ].join('\n'),
    codeSnippet: `@Component @Order(1) class AuthValidator implements Validator {}
@Component @Order(2) class SchemaValidator implements Validator {}
@Component @Order(3) class BusinessRuleValidator implements Validator {}

@Service
class PipelineService {
    private final List<Validator> validators; // Guaranteed: [Auth, Schema, Business]!
    PipelineService(List<Validator> validators) { this.validators = validators; }
}`,
    rubric: [
      'Uses @Order / Ordered and notes lower value means higher priority',
    ],
  }),
  q({
    questionId: 'SB-AW-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You write a @Bean method that accepts a dependency parameter without @Autowired. Does Spring still inject it?',
    hint: '**YES!** Spring **automatically injects parameters of `@Bean` methods** inside `@Configuration` classes — no `@Autowired` needed!',
    mentalModel:
      'Inside a `@Configuration` class, any parameter you declare on a `@Bean` method is treated just like a constructor injection parameter: Spring resolves it from the container automatically (and you can use `@Qualifier` or `@Value` right on the parameters!).',
    answerMarkdown: [
      '- **Yes.** Method parameters of `@Bean` methods are **automatically autowired** by type (with optional `@Qualifier` / `@Value`).',
    ].join('\n'),
    codeSnippet: `@Configuration
class ClientConfig {
    @Bean // DataSource & ObjectMapper injected automatically — NO @Autowired needed!
    AuditService auditService(DataSource ds, ObjectMapper mapper) {
        return new AuditService(ds, mapper);
    }
}`,
    rubric: [
      'Confirms @Bean method parameters are auto-injected without @Autowired',
    ],
  }),
  q({
    questionId: 'SB-AW-011',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You inject a generic bean `Repository<Order>` and `Repository<User>`, both implementing `Repository<T>`. Will @Autowired confuse them?',
    hint: '**NO! Spring 4+ matches generic type arguments!** `Repository<Order>` and `Repository<User>` are treated as **distinct autowire candidates** using Spring’s `ResolvableType`!',
    mentalModel:
      'Even though Java erases generics inside bytecode method bodies, **generic field/parameter signatures are preserved in class metadata**! Spring’s `ResolvableType` reads that metadata, so `@Autowired Repository<Order>` matches **only** `OrderRepository` (never `UserRepository`) — zero `@Qualifier` needed!',
    answerMarkdown: [
      '- **No.** Since Spring 4, **`ResolvableType`** uses generic signatures preserved in bytecode metadata to disambiguate `Repository<Order>` vs `Repository<User>` automatically.',
    ].join('\n'),
    codeSnippet: `interface Store<T> {}
@Component class OrderStore implements Store<Order> {}
@Component class UserStore  implements Store<User> {}

@Service
class CheckoutService {
    // Spring matches generic types automatically — NO @Qualifier needed!
    CheckoutService(Store<Order> orderStore, Store<User> userStore) {}
}`,
    rubric: [
      'States Spring 4+ ResolvableType distinguishes generic types cleanly',
    ],
  }),
  q({
    questionId: 'SB-AW-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A legacy class uses @Autowired on 4 private fields. How do you refactor it safely for fast JUnit unit testing?',
    hint: 'Convert all 4 fields to **`private final`**, replace field `@Autowired` with **one constructor** (or Lombok `@RequiredArgsConstructor`), and test with **pure `new MyService(mock1, mock2, mock3, mock4)`**!',
    mentalModel:
      'Zero behavior change at runtime — massive win for code quality & test speed: immutability, guaranteed non-null state, and instant JUnit tests with zero Spring context startup!',
    answerMarkdown: [
      '- **Step 1:** Remove `@Autowired` from the 4 fields and mark them **`private final`**.',
      '- **Step 2:** Add a single constructor accepting all 4 dependencies (or `@RequiredArgsConstructor`).',
      '- **Step 3:** Test directly with `new LegacyService(m1, m2, m3, m4)` in JUnit 5.',
    ].join('\n'),
    codeSnippet: `// BEFORE (field injection — slow/fragile tests):
// @Autowired private Repo repo;

// AFTER (constructor injection — immutable & instant JUnit tests!):
@Service
class RefactoredService {
    private final Repo repo;
    RefactoredService(Repo repo) { this.repo = repo; }
}`,
    rubric: [
      'Converts fields to final and adds single constructor',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-AW-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation resolves dependencies by NAME first before falling back to type?',
    hint: 'Jakarta JSR-250 annotation!',
    mentalModel:
      '**`@Resource`** resolves **by name first**, then falls back to by type. Both `@Autowired` and `@Inject` resolve **by type first**.',
    answerMarkdown: '**`@Resource`** resolves by name first, then falls back to type.',
    codeSnippet: `@Resource(name = "stripe") // Looks up bean named "stripe" FIRST!
private PaymentGateway gateway;`,
    options: [
      { id: 'A', text: '@Autowired' },
      { id: 'B', text: '@Inject' },
      { id: 'C', text: '@Resource' },
      { id: 'D', text: '@Value' },
    ],
    correctAnswers: ['C'],
    rubric: ['Distinguishes @Resource (byName) from @Autowired/@Inject (byType)'],
    tags: ['Spring Core', 'Autowired', 'Resource', 'MCQ'],
  }),
  q({
    questionId: 'SB-AW-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when you write `@Autowired private static UserRepository userRepository;` inside an @Service?',
    hint: 'Spring DI targets instances, not static fields!',
    mentalModel:
      'Spring **silently ignores `@Autowired` on `static` fields** — no compile error, no startup error, just **`null`** at runtime!',
    answerMarkdown: 'It compiles and starts, but **`userRepository` remains `null`** (silently ignored by Spring).',
    codeSnippet: `@Autowired
private static UserRepository userRepository; // ALWAYS null!`,
    options: [
      { id: 'A', text: 'Injects the singleton bean globally for all instances' },
      { id: 'B', text: 'Throws BeanCreationException at startup' },
      { id: 'C', text: 'Silently ignored — userRepository remains null' },
      { id: 'D', text: 'Fails to compile' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows @Autowired on static field stays null'],
    tags: ['Spring Core', 'Autowired', 'Trap', 'MCQ'],
  }),
  q({
    questionId: 'SB-AW-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which BeanPostProcessor processes the @Autowired annotation inside Spring?',
    hint: 'Literally named after `@Autowired`!',
    mentalModel:
      '**`AutowiredAnnotationBeanPostProcessor`** processes `@Autowired`, `@Inject`, and `@Value` annotations on Spring beans.',
    answerMarkdown: '**`AutowiredAnnotationBeanPostProcessor`**.',
    codeSnippet: `// Auto-registered by ApplicationContext during refresh():
// AutowiredAnnotationBeanPostProcessor -> handles @Autowired, @Inject, @Value`,
    options: [
      { id: 'A', text: 'CommonAnnotationBeanPostProcessor' },
      { id: 'B', text: 'AutowiredAnnotationBeanPostProcessor' },
      { id: 'C', text: 'PersistenceExceptionTranslationPostProcessor' },
      { id: 'D', text: 'AnnotationAwareOrderComparator' },
    ],
    correctAnswers: ['B'],
    rubric: ['Names AutowiredAnnotationBeanPostProcessor'],
    tags: ['Spring Core', 'Autowired', 'Internals', 'MCQ'],
  }),
  q({
    questionId: 'SB-AW-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you inject `@Autowired private final Repo repo;` in Java?',
    hint: 'When does field injection run relative to the constructor?',
    mentalModel:
      'Java requires `final` fields to be assigned at declaration or in the constructor — field injection happens *after* construction, so it is a **compile-time error**!',
    answerMarkdown: 'It causes a **compile-time error** (`variable repo might not have been initialized`).',
    codeSnippet: `// @Autowired private final Repo repo; // COMPILE ERROR!
// Use constructor injection: OrderService(Repo repo) { this.repo = repo; }`,
    options: [
      { id: 'A', text: 'Works normally via reflection' },
      { id: 'B', text: 'Compile-time error: variable might not have been initialized' },
      { id: 'C', text: 'Throws NullPointerException at runtime' },
      { id: 'D', text: 'Throws BeanCreationException at startup' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows field injection cannot initialize final fields'],
    tags: ['Spring Core', 'Autowired', 'final', 'MCQ'],
  }),
];
