import type { Question } from '../types.js';

const TS = '2026-12-29T20:30:00.000Z';
const BATCH = 'SB-IOC-22';
const CONCEPT = 'spring.spring-core.ioc-and-dependency-injection';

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
    tags: ['Spring Core', 'IoC', 'Dependency Injection'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const IOC_DEPENDENCY_INJECTION_QUESTIONS: Question[] = [
  // ==================== CORE THEORY QUESTIONS (10) ====================
  q({
    questionId: 'SB-IOC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Inversion of Control (IoC) in Spring, and why do we need it?',
    hint: '**Hollywood Principle:** *“Don’t call us, we’ll call you!”* Instead of your class using `new` to create its own dependencies, **Spring’s container creates, configures, and hands them to you**!',
    mentalModel:
      'Think of ordering food vs farming ingredients:\n- **Traditional code (NO IoC):** Your `OrderService` does `new StripePaymentGateway()`, `new PostgresOrderRepository()`, and `new SmtpEmailSender()`. Your class is **welded** to those exact implementations — hard to swap, impossible to unit test without hitting real Stripe/DB!\n- **With IoC:** You hand control of **object creation, wiring, and lifecycle** over to the **Spring IoC Container (`ApplicationContext`)**. Your `OrderService` simply declares *"I need a `PaymentGateway` interface"* — and Spring creates and delivers the right one at runtime!',
    answerMarkdown: [
      '- **Inversion of Control (IoC):** A design principle where the **control of creating, configuring, and managing objects** is moved *out* of your application code and *into* a framework container (Spring’s **`ApplicationContext`**).',
      '- **Why we need it:**',
      '  1. **Loose coupling:** Classes depend on interfaces, not concrete `new` calls.',
      '  2. **Easy testing:** Swap real services with mocks/fakes in unit tests effortlessly.',
      '  3. **Centralized lifecycle:** Spring manages singleton caching, proxies (`@Transactional`, `@Async`), and clean shutdown.',
    ].join('\n'),
    codeSnippet: `// WITHOUT IoC: OrderService controls creation (tightly coupled to Stripe!)
class TightOrderService {
    private final PaymentGateway gateway = new StripePaymentGateway(); // Hardcoded!
    // Cannot swap to Razorpay or a fake mock in unit tests without editing this class!
}

// WITH IoC: Spring container creates & supplies the dependency!
@Service
class OrderService {
    private final PaymentGateway gateway; // Depends on INTERFACE, not concrete class!

    // Spring sees this constructor and injects the matching @Component bean automatically
    OrderService(PaymentGateway gateway) {
        this.gateway = gateway;
    }

    void checkout(long amount) {
        gateway.charge(amount);
    }
}`,
    rubric: [
      'Defines IoC as transferring object creation/lifecycle control to Spring container',
      'Contrasts hardcoded new() vs interface-based loose coupling',
      'Mentions testability and centralized lifecycle management',
    ],
  }),
  q({
    questionId: 'SB-IOC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Dependency Injection (DI), and how is it different from IoC?',
    hint: '**IoC is the broad principle (the WHAT)** — giving up control to a container. **DI is the specific technique/pattern (the HOW)** Spring uses to **pass dependencies into a class** instead of letting the class look them up or build them!',
    mentalModel:
      'Think of a clean analogy:\n- **IoC = “Outsource your kitchen.”** (Broad architectural concept: you don’t cook/buy ingredients yourself.)\n- **DI = “UberEats delivers the meal right to your constructor.”** (Specific pattern implementing IoC: dependencies are *pushed* in via constructor, setter, or field — rather than your code *pulling* them via `context.getBean(...)`!)\n\nOther forms of IoC include **Event Listeners**, **Template Method / Callbacks**, and **Service Locator** — DI is simply the cleanest and most popular form used by Spring.',
    answerMarkdown: [
      '- **Dependency Injection (DI):** A specific design pattern where an object **receives** its required collaborators (dependencies) from the outside rather than creating or fetching them internally.',
      '- **Key difference:**',
      '  - **IoC (principle / broader):** *“Flip who controls creation and flow.”*',
      '  - **DI (pattern / specific):** *“Inject dependencies into the dependent object (constructor / setter / field).”*',
    ].join('\n'),
    codeSnippet: `// 1. Dependency Creation (NO IoC, NO DI):
//    service creates its own dependency -> tightly coupled!
PaymentGateway g1 = new StripePaymentGateway();

// 2. Service Locator (IoC via PULL — still coupled to Spring API!):
//    PaymentGateway g2 = applicationContext.getBean(PaymentGateway.class);

// 3. Dependency Injection (IoC via PUSH — clean, zero Spring import inside logic!):
@Service
class PaymentService {
    private final PaymentGateway gateway;

    // Container PUSHES the dependency in through the constructor:
    PaymentService(PaymentGateway gateway) {
        this.gateway = gateway;
    }
}`,
    rubric: [
      'States IoC is the broader principle and DI is a specific implementation pattern',
      'Contrasts push (DI) vs pull (Service Locator / getBean)',
    ],
  }),
  q({
    questionId: 'SB-IOC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the three types of Dependency Injection in Spring, and which one is recommended?',
    hint: '**1. Constructor Injection (RECOMMENDED!)**, **2. Setter Injection** (optional dependencies), **3. Field Injection** (`@Autowired` on field — **avoid in production!**).',
    mentalModel:
      'Think of getting dressed for work:\n1. **Constructor Injection (BEST for required dependencies):** You **cannot even exist** without your mandatory dependencies! Supports **`final` immutable fields**, fails fast at startup if a bean is missing, and makes unit testing a pure `new OrderService(mockRepo)` with **zero Spring context needed**!\n2. **Setter Injection (Good for optional/reconfigurable dependencies):** Dependencies can be omitted or swapped later via `setNotifier(...)`, so the field cannot be `final`.\n3. **Field Injection (`@Autowired private Repo repo;` — AVOID!):** Uses reflection magic to inject directly into private fields. Hides dependencies, prevents `final` immutability, makes plain-Java unit testing painful, and allows a class to silently grow 12 dependencies without anyone noticing!',
    answerMarkdown: [
      '- **1. Constructor Injection *(Recommended)*:** Required dependencies passed via constructor. Allows **`final`**, guarantees non-null valid state, detects circular dependencies at startup, easiest to unit test.',
      '- **2. Setter Injection:** Optional or mutable dependencies passed via setter methods (`@Autowired` required).',
      '- **3. Field Injection *(Avoid)*:** `@Autowired` directly on private fields. Cannot be `final`, hides coupling, requires reflection/Spring context in tests.',
    ].join('\n'),
    codeSnippet: `// 1. CONSTRUCTOR INJECTION (RECOMMENDED — immutable, testable, fail-fast!)
@Service
class OrderService {
    private final OrderRepository repo; // final = immutable & guaranteed non-null!

    // Single constructor -> @Autowired is OPTIONAL since Spring 4.3!
    OrderService(OrderRepository repo) {
        this.repo = repo;
    }
}

// 2. SETTER INJECTION (Good ONLY for truly optional dependencies)
@Service
class ReportService {
    private AuditLogger auditLogger;

    @Autowired(required = false) // Spring skips cleanly if no AuditLogger bean exists
    public void setAuditLogger(AuditLogger auditLogger) {
        this.auditLogger = auditLogger;
    }
}

// 3. FIELD INJECTION (AVOID — cannot use final, hides dependencies, painful tests!)
@Service
class LegacyService {
    @Autowired
    private OrderRepository repo; // Uses reflection! Cannot do new LegacyService(mockRepo)
}`,
    rubric: [
      'Names constructor, setter, and field injection',
      'Recommends constructor injection with reasons (final, fail-fast, easy testing)',
      'Explains when setter injection is valid and why field injection is discouraged',
    ],
  }),
  q({
    questionId: 'SB-IOC-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the Spring IoC Container, and how does it work internally at startup?',
    hint: 'It reads your **configuration metadata** (`@ComponentScan`, `@Bean`, `@Configuration`), builds **`BeanDefinition` blueprints**, **instantiates beans**, **injects dependencies**, runs **lifecycle callbacks & `BeanPostProcessor`s (proxies!)**, and caches singletons in memory!',
    mentalModel:
      'Think of the Spring IoC Container (`ApplicationContext` wrapping `DefaultListableBeanFactory`) like a **smart factory**:\n1. **Read blueprints:** Scans your packages (`@ComponentScan`), `@Configuration` classes, and auto-configurations to create **`BeanDefinition` metadata objects** (class name, scope, lazy?, constructor args, dependsOn).\n2. **Modify blueprints:** Runs **`BeanFactoryPostProcessor`s** (e.g., resolving `${...}` placeholders from `application.yml`).\n3. **Instantiate beans:** Calls constructors (`new`) for non-lazy singletons.\n4. **Populate / Inject dependencies:** Wires matching collaborator beans.\n5. **Initialize & Proxy:** Calls `Aware` hooks, `BeanPostProcessor`s (this is where **`@Transactional` / AOP proxies** wrap your bean!), and `@PostConstruct`.\n6. **Store & Serve:** Puts ready singletons inside the container’s **`singletonObjects` cache** (`ConcurrentHashMap`)!',
    answerMarkdown: [
      '- **Two container interfaces:** **`BeanFactory`** (basic lazy container) and **`ApplicationContext`** (full-featured, eager singleton loading, events, i18n, AOP, `Environment`).',
      '- **Internal startup pipeline:**',
      '  1. Load **`BeanDefinition`** metadata (scanning `@Component`, `@Bean`, etc.).',
      '  2. Run **`BeanFactoryPostProcessor`** (placeholder resolution, conditional filtering).',
      '  3. Instantiate singleton beans & inject dependencies (**DI**).',
      '  4. Run **`BeanPostProcessor`s** (`@PostConstruct`, **AOP / `@Transactional` proxy wrapping**).',
      '  5. Cache finished beans in `singletonObjects` (`ConcurrentHashMap`).',
    ].join('\n'),
    codeSnippet: `// Conceptual trace of what SpringApplication.run(...) does with the IoC Container:
//
// 1. Metadata Scan  -> builds BeanDefinition map:
//      "orderService"    -> class=OrderService, scope=singleton, ctor=[OrderRepository]
//      "orderRepository" -> class=OrderRepository, scope=singleton
//
// 2. BeanFactoryPostProcessor -> resolves @Value("\${db.url}"), evaluates @ConditionalOn...
//
// 3. Instantiate & Inject (dependency order):
//      a. new OrderRepository()
//      b. new OrderService(orderRepository)
//
// 4. BeanPostProcessor -> calls @PostConstruct, wraps bean in AOP Proxy if @Transactional!
//
// 5. Ready! Stored in DefaultSingletonBeanRegistry.singletonObjects (ConcurrentHashMap).`,
    rubric: [
      'Mentions BeanDefinition metadata phase before instantiation',
      'Explains BeanFactoryPostProcessor vs BeanPostProcessor (AOP proxies)',
      'Notes singletonObjects cache inside ApplicationContext',
    ],
  }),
  q({
    questionId: 'SB-IOC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Spring Bean, and how is it different from a regular Java object?',
    hint: 'A **Spring Bean** is simply a **regular Java object whose creation, dependency wiring, proxying, and destruction are managed by the Spring IoC container**!',
    mentalModel:
      'There is nothing magical about a bean’s class file — a `UserService` class is just plain Java. The **only difference** is *who manages the instance*:\n- **Regular Java object:** Created by your code via `new UserService()`. Spring knows nothing about it, so `@Autowired`, `@Value`, `@Transactional`, and `@PreDestroy` **do NOT work on it**!\n- **Spring Bean:** Created and registered inside the Spring `ApplicationContext` (via `@Component`/`@Service`/`@Repository`/`@Bean`). Spring injects its dependencies, applies AOP proxies (`@Transactional`, `@Cacheable`), and manages its full lifecycle!',
    answerMarkdown: [
      '- **Spring Bean:** Any Java object instantiated, assembled, proxied, and lifecycle-managed by the **Spring IoC container**.',
      '- **Regular Java object (`new MyClass()`):** Managed purely by your code and the JVM GC — Spring **never** injects dependencies or applies `@Transactional`/`@Async` proxies to it!',
      '- **By default:** Spring Beans are **singleton-scoped** (one shared instance *per Spring container*).',
    ].join('\n'),
    codeSnippet: `// 1. Regular Java object: created with new -> Spring does NOT manage it!
OrderService manual = new OrderService();
// -> @Autowired fields are NULL!
// -> @Value fields are NULL!
// -> @Transactional annotation is COMPLETELY IGNORED (no proxy)!

// 2. Spring Bean: registered with @Service / @Component / @Bean
@Service
class OrderService {
    @Value("\${app.tax-rate}")
    private double taxRate; // Injected by Spring!

    @Transactional
    public void placeOrder() { // Runs inside a Spring AOP transaction proxy!
        // ...
    }
}`,
    rubric: [
      'Defines Spring Bean as container-managed object',
      'Explains why new() objects lose @Autowired, @Value, and @Transactional behavior',
    ],
  }),
  q({
    questionId: 'SB-IOC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring resolve which bean to inject when multiple beans implement the same interface?',
    hint: 'Spring follows a strict **3-step resolution order**: **(1) Match by type**, **(2) Narrow by `@Primary` or `@Qualifier`**, **(3) Match by parameter/field name** — if still ambiguous, it throws **`NoUniqueBeanDefinitionException`**!',
    mentalModel:
      'Imagine asking Spring for a `PaymentGateway` when **both `StripeGateway` and `RazorpayGateway`** implement it! Spring tries to narrow it down in this exact order:\n1. **By Type:** Finds 2 candidates (`stripeGateway`, `razorpayGateway`).\n2. **By `@Qualifier("razorpayGateway")`:** Explicit name wins **immediately** (even over `@Primary`!).\n3. **By `@Primary`:** If no `@Qualifier` is present, the bean marked `@Primary` wins as the default.\n4. **By Variable / Parameter Name fallback:** If the parameter is literally named `stripeGateway`, Spring matches the bean with ID `stripeGateway`!\n5. **Still > 1 candidate?** Spring **fails fast at startup** with **`NoUniqueBeanDefinitionException`**!',
    answerMarkdown: [
      '- **1. By Type:** Collects all beans implementing the required interface/superclass.',
      '- **2. `@Qualifier("beanName")`:** Highest priority — explicitly selects the exact bean.',
      '- **3. `@Primary`:** Default winner when no `@Qualifier` is specified.',
      '- **4. Parameter/Field name match:** Falls back to matching bean name if still ambiguous.',
      '- **5. Failure:** Throws **`NoUniqueBeanDefinitionException`** (if > 1 match) or **`NoSuchBeanDefinitionException`** (if 0 matches).',
    ].join('\n'),
    codeSnippet: `interface PaymentGateway { void pay(long amount); }

@Component("stripe")
@Primary // Default when no @Qualifier is specified!
class StripeGateway implements PaymentGateway { public void pay(long a) {} }

@Component("razorpay")
class RazorpayGateway implements PaymentGateway { public void pay(long a) {} }

@Service
class CheckoutService {
    private final PaymentGateway defaultGw; // Gets StripeGateway (@Primary wins!)
    private final PaymentGateway indiaGw;   // Gets RazorpayGateway (@Qualifier overrides @Primary!)

    CheckoutService(PaymentGateway defaultGw,
                    @Qualifier("razorpay") PaymentGateway indiaGw) {
        this.defaultGw = defaultGw;
        this.indiaGw = indiaGw;
    }
}`,
    rubric: [
      'Explains resolution order: type -> @Qualifier -> @Primary -> name fallback',
      'Notes @Qualifier overrides @Primary',
      'Names NoUniqueBeanDefinitionException and NoSuchBeanDefinitionException',
    ],
  }),
  q({
    questionId: 'SB-IOC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does Spring recommend Constructor Injection over Field Injection?',
    hint: 'Remember the **5 interview gold points**: **(1) Immutability (`final`)**, **(2) Guaranteed valid state (no nulls)**, **(3) Plain-Java unit testing**, **(4) Fast circular-dependency detection**, **(5) Clear visibility of bloated classes (code smell!)**!',
    mentalModel:
      'Interviewers *love* hearing these 5 crisp reasons:\n1. **Immutability & thread-safety:** Only constructor injection allows **`private final`** fields (safe publication under the JMM!).\n2. **Cannot create half-baked objects:** It’s *impossible* to instantiate `OrderService` without its required dependencies — no surprise `NullPointerException` in production!\n3. **Zero-Spring unit testing:** Just call `new OrderService(mockRepo)` in JUnit — executes in **milliseconds** without Mockito reflection hacks or `@SpringBootTest`!\n4. **Surfaces God-class code smells:** Seeing a constructor with 9 parameters immediately screams *"refactor me!"* — whereas 9 `@Autowired` fields quietly hide the mess.\n5. **Catches circular dependencies immediately** at startup instead of hiding them.',
    answerMarkdown: [
      '- **Immutability:** Supports **`private final`** fields (safer in concurrent singleton beans).',
      '- **No partially constructed objects:** Required dependencies are guaranteed non-null.',
      '- **Fast unit tests:** Works with plain `new MyService(mock)` — no reflection or Spring context needed.',
      '- **Design feedback:** Large constructor signatures immediately reveal excessive coupling.',
      '- **Fail-fast circular dependency detection:** Fails cleanly at startup instead of deferring issues.',
    ].join('\n'),
    codeSnippet: `// WITHOUT constructor injection (Field Injection):
@Service
class UserServiceField {
    @Autowired
    private UserRepository repo; // Cannot be final! Hidden dependency!
}
// Unit test requires Mockito @InjectMocks reflection OR booting slow @SpringBootTest!

// WITH constructor injection (BEST PRACTICE):
@Service
class UserService {
    private final UserRepository repo; // Immutable + guaranteed non-null!

    UserService(UserRepository repo) {
        this.repo = repo;
    }
}
// Unit test is pure, blazing-fast Java:
UserRepository mockRepo = mock(UserRepository.class);
UserService service = new UserService(mockRepo); // Zero Spring, zero reflection!`,
    rubric: [
      'Mentions final/immutability, non-null invariant, plain Java testing, code-smell visibility, and circular dependency detection',
    ],
  }),
  q({
    questionId: 'SB-IOC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Do you need @Autowired on a constructor in modern Spring Boot?',
    hint: '**No!** Since **Spring 4.3**, if a bean has **only ONE constructor**, Spring automatically uses it for Dependency Injection without `@Autowired`! You only need `@Autowired` if there are **multiple constructors**.',
    mentalModel:
      'Quick clean rule:\n- **1 constructor:** **`@Autowired` is optional** (Spring auto-detects it since Spring 4.3). Most teams omit it (and use Lombok’s `@RequiredArgsConstructor` to generate it cleanly!).\n- **2+ constructors:** Spring doesn’t know which one to pick — so you **must** mark the target constructor with **`@Autowired`** (or have a no-arg default constructor).',
    answerMarkdown: [
      '- **Single constructor:** **`@Autowired` is NOT required** (since Spring 4.3 / all Spring Boot versions).',
      '- **Multiple constructors:** **`@Autowired` IS required** on the constructor Spring should invoke (otherwise Spring looks for a no-arg default constructor and fails if missing).',
    ].join('\n'),
    codeSnippet: `// Case 1: Single constructor -> @Autowired NOT needed (Spring 4.3+)
@Service
class InvoiceService {
    private final InvoiceRepo repo;

    InvoiceService(InvoiceRepo repo) { // Automatically injected by Spring!
        this.repo = repo;
    }
}

// Case 2: Multiple constructors -> MUST mark which one Spring should use!
@Service
class EmailService {
    private final MailSender sender;
    private final String defaultFrom;

    @Autowired // REQUIRED so Spring knows which constructor to pick!
    EmailService(MailSender sender) {
        this(sender, "noreply@example.com");
    }

    EmailService(MailSender sender, String defaultFrom) {
        this.sender = sender;
        this.defaultFrom = defaultFrom;
    }
}`,
    rubric: [
      'States @Autowired is optional for a single constructor since Spring 4.3',
      'Explains @Autowired is required when multiple constructors exist',
    ],
  }),
  q({
    questionId: 'SB-IOC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is Loose Coupling vs Tight Coupling in Spring, and how do DI and interfaces achieve it?',
    hint: '**Tight coupling** = depending on concrete classes with `new` (changing one class breaks callers). **Loose coupling** = depending on **interfaces/abstractions** while Spring **injects the concrete bean** at runtime (Open/Closed Principle!).',
    mentalModel:
      'Think of a **wall socket (interface)** vs **hardwiring a lamp into the wall (tight coupling)**:\n- With **tight coupling**, switching from MySQL to PostgreSQL or Stripe to Razorpay forces you to **edit and retest business logic classes**.\n- With **loose coupling** (Interface + DI), your `NotificationService` only calls `channel.send(msg)`. Today Spring injects `EmailChannel`; tomorrow (via `@Profile("prod")` or config!) Spring injects `SmsChannel` or a `CompositeChannel` — **`NotificationService` doesn’t change a single line!**',
    answerMarkdown: [
      '- **Tight coupling:** Classes instantiate concrete dependencies with `new` — changes ripple across the codebase and unit testing is painful.',
      '- **Loose coupling:** Classes depend on **interfaces**; concrete implementations are wired **externally by Spring DI**.',
      '- **Benefit:** Satisfies **DIP (Dependency Inversion)** and **OCP (Open/Closed Principle)** — swap implementations via `@Profile`, `@ConditionalOnProperty`, or `@Qualifier` without modifying consumers.',
    ].join('\n'),
    codeSnippet: `interface NotificationChannel { void send(String to, String msg); }

@Component @Profile("dev")
class ConsoleChannel implements NotificationChannel {
    public void send(String to, String msg) { System.out.println("[DEV] " + to + ": " + msg); }
}

@Component @Profile("prod")
class EmailChannel implements NotificationChannel {
    public void send(String to, String msg) { /* real SMTP / SES call */ }
}

// Consumer NEVER changes between dev, prod, and unit tests!
@Service
class NotificationService {
    private final NotificationChannel channel;
    NotificationService(NotificationChannel channel) { this.channel = channel; }

    void alertUser(String user, String text) { channel.send(user, text); }
}`,
    rubric: [
      'Contrasts concrete new() vs interface + DI',
      'Mentions DIP/OCP and swapping implementations via @Profile or config',
    ],
  }),
  q({
    questionId: 'SB-IOC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you inject a List<MyInterface> or Map<String, MyInterface> using Spring DI?',
    hint: '**Powerful Spring trick!** Spring **automatically collects ALL beans implementing `MyInterface`** into that `List` (ordered by `@Order`) — or into that `Map` keyed by each bean’s **name/ID** (perfect **Strategy Pattern** with zero `if/else`!)!',
    mentalModel:
      'One of the **cleanest production Spring patterns** (interviewers *love* this!). Suppose you have 3 discount strategies (`VipDiscount`, `SeasonalDiscount`, `CouponDiscount`) all implementing `DiscountStrategy`. Instead of writing a giant `switch (type)` statement:\n- Inject **`List<DiscountStrategy>`**: Spring injects all 3 beans (sorted by `@Order` if present!).\n- Inject **`Map<String, DiscountStrategy>`**: Spring injects `{"vip": vipBean, "seasonal": seasonalBean, "coupon": couponBean}` — giving you **`O(1)` Strategy lookup by name**! Adding a new strategy tomorrow requires **zero edits** to the service class!',
    answerMarkdown: [
      '- **`List<Strategy>`:** Spring injects **every matching bean** in the context (respecting `@Order` / `Ordered`).',
      '- **`Map<String, Strategy>`:** Spring injects a map where **key = bean name** and **value = bean instance**.',
      '- **Real-world use:** Clean **Strategy Pattern** / **Chain of Validators** — add new rules by adding a new `@Component`, zero changes to existing code!',
    ].join('\n'),
    codeSnippet: `interface PaymentProcessor { void process(long amount); }

@Component("card") class CardProcessor implements PaymentProcessor { public void process(long a) {} }
@Component("upi")  class UpiProcessor  implements PaymentProcessor { public void process(long a) {} }

@Service
class PaymentRouter {
    // Spring auto-populates: {"card" -> CardProcessor, "upi" -> UpiProcessor}!
    private final Map<String, PaymentProcessor> processors;

    PaymentRouter(Map<String, PaymentProcessor> processors) {
        this.processors = processors;
    }

    void pay(String method, long amount) {
        PaymentProcessor processor = processors.get(method);
        if (processor == null) throw new IllegalArgumentException("Unknown method: " + method);
        processor.process(amount); // ZERO if/else or switch statements!
    }
}`,
    rubric: [
      'Explains List<T> collects all beans ordered by @Order',
      'Explains Map<String, T> maps bean name -> bean instance',
      'Highlights Strategy Pattern / zero if-else benefit',
    ],
  }),

  // ==================== SCENARIO-BASED QUESTIONS (8) ====================
  q({
    questionId: 'SB-IOC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You start your Spring Boot app and get NoSuchBeanDefinitionException for PaymentGateway. How do you debug and fix it?',
    hint: 'Check the **4 classic causes**: **(1) Missing stereotype annotation** (`@Component`/`@Service`/`@Bean`), **(2) Class outside `@ComponentScan` base package**, **(3) Disabled by `@Profile` or `@ConditionalOn...`**, **(4) Wrong dependency/starter missing**!',
    mentalModel:
      'Follow this quick 4-step checklist whenever Spring says *"expected at least 1 bean which qualifies as autowire candidate"*: \n1. **Is it actually declared as a bean?** Check for `@Component`, `@Service`, `@Repository`, or a `@Bean` method inside `@Configuration`.\n2. **Package scanning:** Is the class in a **sibling or parent package** outside the package containing `@SpringBootApplication`? (If yes, move it or add `@ComponentScan("com.company")`.)\n3. **Conditional/Profile mismatch:** Is it hidden behind `@Profile("prod")` when you’re running `dev`, or a `@ConditionalOnProperty` whose property is false/missing? Run with **`--debug`** to print the ConditionEvaluationReport!\n4. **Interface vs class mismatch:** Did the implementation forget `implements PaymentGateway`?',
    answerMarkdown: [
      '- **1. Missing annotation:** Add `@Service` / `@Component` / `@Repository`, or expose via `@Bean` in a `@Configuration` class.',
      '- **2. Outside `@ComponentScan`:** `@SpringBootApplication` only scans its own package and sub-packages.',
      '- **3. Blocked by `@Profile` / `@Conditional`:** Check active profile and run with **`--debug`** to inspect matched/unmatched conditions.',
      '- **4. Missing starter / wrong type:** Confirm the class implements the exact interface being injected.',
    ].join('\n'),
    codeSnippet: `// Example: App main class is in com.acme.app,
// but PaymentGateway impl sits in com.acme.payments (SIBLING package — NOT scanned!)
//
// Fix 1 (Preferred): move main class up to com.acme
// Fix 2: explicitly include the extra package:
@SpringBootApplication(scanBasePackages = {"com.acme.app", "com.acme.payments"})
class MyApplication {
    // Now Spring scans BOTH packages and registers StripePaymentGateway!
}

// Tip: start with --debug to see why any @Conditional bean was skipped!`,
    rubric: [
      'Lists missing annotation, package outside @ComponentScan, @Profile/@Conditional, and wrong type/starter',
      'Mentions --debug ConditionEvaluationReport',
    ],
  }),
  q({
    questionId: 'SB-IOC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app fails on startup with NoUniqueBeanDefinitionException because both EmailNotifier and SmsNotifier implement Notifier. How would you fix it in three different ways?',
    hint: '**3 clean fixes:** **(1) `@Qualifier("smsNotifier")`** on injection point, **(2) `@Primary`** on the default bean, **(3) Inject `List<Notifier>` / `Map<String, Notifier>`** if you actually want *all* of them!',
    mentalModel:
      'Pick the fix matching your real intent:\n- **Caller wants one *specific* implementation** → **`@Qualifier("smsNotifier")`** at the constructor parameter.\n- **Most callers want one *default* implementation** → **`@Primary`** on `EmailNotifier` (specific callers can still override with `@Qualifier("smsNotifier")`).\n- **Caller wants to notify via *every* channel (or choose dynamically at runtime)** → Inject **`List<Notifier>`** or **`Map<String, Notifier>`**!\n- *(4th option: **`@Profile("prod")`** when only one implementation should exist in a given environment.)*',
    answerMarkdown: [
      '- **Fix 1 — `@Qualifier("beanName")`:** Explicitly tell Spring which bean to inject at that specific site.',
      '- **Fix 2 — `@Primary`:** Mark one bean as the default across the app (still overridable by `@Qualifier`).',
      '- **Fix 3 — `List<Notifier>` / `Map<String, Notifier>`:** Inject all implementations and route dynamically.',
      '- **Bonus — `@Profile`:** Activate only one implementation per environment (e.g., `dev` vs `prod`).',
    ].join('\n'),
    codeSnippet: `// Fix 1: @Qualifier selects a specific bean explicitly
@Service
class AlertService {
    private final Notifier notifier;
    AlertService(@Qualifier("smsNotifier") Notifier notifier) {
        this.notifier = notifier;
    }
}

// Fix 2: @Primary makes EmailNotifier the app-wide default
@Component
@Primary
class EmailNotifier implements Notifier { public void send(String m) {} }

// Fix 3: Inject ALL Notifiers to broadcast to both Email AND SMS!
@Service
class BroadcastService {
    private final List<Notifier> notifiers;
    BroadcastService(List<Notifier> notifiers) { this.notifiers = notifiers; }
    void sendAll(String msg) { notifiers.forEach(n -> n.send(msg)); }
}`,
    rubric: [
      'Demonstrates @Qualifier, @Primary, and List/Map injection (bonus: @Profile)',
      'Explains when to choose each option',
    ],
  }),
  q({
    questionId: 'SB-IOC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You created a helper class with new OrderHelper() inside an @Service class, and now its @Autowired OrderRepository field is null (NullPointerException). Why did this happen and how do you fix it?',
    hint: '**Calling `new` bypasses the Spring IoC Container!** Spring can only inject `@Autowired` / `@Value` into objects **it creates and manages as Beans**!',
    mentalModel:
      'Classic beginner-to-intermediate trap: annotating `OrderHelper` with `@Component` does **nothing** if you still instantiate it yourself with `new OrderHelper()`! The JVM allocates a plain object that Spring **never sees**, so every `@Autowired` field stays `null` (and `@Transactional` does nothing). **Fix:** Annotate `OrderHelper` with `@Component` (or `@Service`) and **inject it into `OrderService` via the constructor** — never call `new` on Spring-managed collaborators!',
    answerMarkdown: [
      '- **Why:** Calling `new OrderHelper()` creates a plain JVM object completely **outside** the Spring IoC container — Spring never runs DI or post-processors on it.',
      '- **Fix:** Mark `OrderHelper` with `@Component`/`@Service` and **inject it** via constructor injection into `OrderService`.',
      '- **Rule of thumb:** Use `new` **only** for data/value objects (DTOs, entities, records) — **never** for services/helpers needing Spring injection.',
    ].join('\n'),
    codeSnippet: `// WITHOUT DI (BUG): new OrderHelper() bypasses Spring -> repo is NULL -> NPE!
@Service
class BrokenOrderService {
    void process() {
        OrderHelper helper = new OrderHelper(); // Spring never sees this object!
        helper.checkStock(); // NullPointerException: helper.repo is null!
    }
}

// WITH DI (FIX): inject the Spring-managed OrderHelper bean!
@Service
class FixedOrderService {
    private final OrderHelper helper; // Managed bean with all dependencies wired!

    FixedOrderService(OrderHelper helper) {
        this.helper = helper;
    }

    void process() {
        helper.checkStock(); // Works cleanly — helper.repo is injected!
    }
}`,
    rubric: [
      'Explains new() bypasses Spring container so DI never runs',
      'Fixes by declaring bean and injecting it via constructor',
    ],
  }),
  q({
    questionId: 'SB-IOC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have an @Service bean that holds a mutable instance field `private String currentUserId;` set on each request. What happens under concurrent HTTP requests, and how do you fix it?',
    hint: '**Spring Beans are `singleton` by default!** Two concurrent HTTP requests **share the EXACT same instance** — Request B overwrites `currentUserId` while Request A is executing (**race condition / cross-user data leak!**). **Fix: make singleton beans stateless!**',
    mentalModel:
      'One of the **most severe real-world Spring bugs**! Because Spring creates **only 1 instance** of `@Service` per container, every HTTP thread calls methods on that **same object** concurrently. Storing per-request state (`currentUserId`, `ShoppingCart`, `SimpleDateFormat`) in an instance field causes **data leaks between users**!\n\n**Fix hierarchy:**\n1. **Best fix:** Make services **stateless** — pass `userId` as a **method parameter** (lives safely on each thread’s own Stack!).\n2. **If state truly belongs to one HTTP request:** Use **`@RequestScope`** (with proxy) or Spring Security’s **`SecurityContextHolder`** (backed by `ThreadLocal`, auto-cleaned per request!).',
    answerMarkdown: [
      '- **What happens:** Because default bean scope is **`singleton`**, all concurrent HTTP threads share the **same service instance**. Thread B overwrites `currentUserId` mid-request → **race condition & cross-user data leak!**',
      '- **Fix 1 (Recommended):** Keep `@Service` beans **stateless** — pass request data as **method parameters** (thread-safe on each thread’s stack).',
      '- **Fix 2:** Use **`@RequestScope`** for genuinely request-scoped state (or `ThreadLocal` with guaranteed cleanup in `finally`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT statelessness (CRITICAL SECURITY BUG — cross-user leak!):
@Service
class BrokenUserService {
    private String currentUserId; // SHARED across ALL HTTP threads!

    String loadProfile(String userId) {
        this.currentUserId = userId;      // Thread B overwrites Thread A's userId here!
        return repo.findById(currentUserId); // Thread A reads Thread B's profile!
    }
}

// WITH stateless design (THREAD-SAFE singleton!):
@Service
class SafeUserService {
    private final UserRepository repo; // Immutable shared dependency only

    SafeUserService(UserRepository repo) { this.repo = repo; }

    String loadProfile(String userId) { // Parameter lives on each thread's PRIVATE stack!
        return repo.findById(userId);
    }
}`,
    rubric: [
      'Identifies singleton default scope causing shared mutable state race/data leak',
      'Fixes with stateless method parameters (and mentions @RequestScope option)',
    ],
  }),
  q({
    questionId: 'SB-IOC-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: ServiceA injects ServiceB in its constructor, and ServiceB injects ServiceA in its constructor. What happens on startup in Spring Boot 3, and how should you solve it?',
    hint: '**`BeanCurrentlyInCreationException` (Circular Dependency)!** Spring **cannot** solve constructor-to-constructor cycles automatically — **best fix is refactoring** (extract shared logic or use Spring events); quick fallback is **`@Lazy`** on one side!',
    mentalModel:
      'Think of the chicken-and-egg problem: to call `new ServiceA(serviceB)`, Spring needs `ServiceB` *first*; to call `new ServiceB(serviceA)`, Spring needs `ServiceA` *first*! **Neither object can be constructed** — so Spring Boot immediately fails at startup with **`BeanCurrentlyInCreationException`** (and note: **Spring Boot 2.6+ also forbids setter/field cycles by default**!).\n\n**Fix in priority order:**\n1. **Best (Design fix):** Break the cycle by **extracting the shared logic into a third `ServiceC`**, so `A → C` and `B → C` (clean DAG!).\n2. **Event-driven fix:** Publish a Spring **`ApplicationEvent`** (`ApplicationEventPublisher`) instead of calling back directly.\n3. **Pragmatic quick fix:** Annotate one constructor parameter with **`@Lazy`** (Spring injects a lazy proxy first and resolves the real bean later — **avoid masking bad design long-term**!).',
    answerMarkdown: [
      '- **What happens:** Application fails to start with **`BeanCurrentlyInCreationException`** (circular reference detected).',
      '- **Note:** Since **Spring Boot 2.6**, circular references are **disallowed by default** even for setter/field injection.',
      '- **Fix 1 (Best):** **Refactor** — extract shared logic into a third service (`ServiceC`), or invert flow using **`ApplicationEventPublisher`**.',
      '- **Fix 2 (Quick workaround):** Place **`@Lazy`** on one constructor parameter so Spring injects a proxy first.',
    ].join('\n'),
    codeSnippet: `// PROBLEM: Constructor cycle -> BeanCurrentlyInCreationException on startup!
//   ServiceA(ServiceB b)  <-->  ServiceB(ServiceA a)

// FIX 1 (BEST): Extract shared responsibility into ServiceC (no cycle: A -> C, B -> C)
@Service class PricingService { /* shared logic extracted here */ }
@Service class OrderService   { OrderService(PricingService p) {} }
@Service class CartService    { CartService(PricingService p) {} }

// FIX 2 (PRAGMATIC WORKAROUND): @Lazy injects a proxy to break construction deadlock
@Service
class ServiceA {
    private final ServiceB b;
    ServiceA(@Lazy ServiceB b) { // Proxy injected now; real ServiceB resolved on first call!
        this.b = b;
    }
}`,
    rubric: [
      'Names BeanCurrentlyInCreationException',
      'Notes Spring Boot 2.6+ disables circular references by default',
      'Prioritizes refactoring/events over @Lazy proxy workaround',
    ],
  }),
  q({
    questionId: 'SB-IOC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to unit test an @Service class with JUnit 5 and Mockito without starting the Spring Boot context. How does Dependency Injection enable this?',
    hint: 'With **Constructor Injection**, you simply instantiate **`new OrderService(mockRepo, mockGateway)`** — **zero `@SpringBootTest`, runs in < 50ms** instead of 5–10 seconds!',
    mentalModel:
      'Think of test speed across a 1,000-test backend suite:\n- **Booting `@SpringBootTest`:** Starts Tomcat, scans 500 beans, connects to DB → **seconds per test suite**!\n- **Pure JUnit + Constructor Injection:** Pass Mockito mocks straight into the constructor (`new OrderService(repo, gateway)`) — **zero Spring container, zero reflection, ~5ms per test!** That instant feedback loop is one of the biggest everyday payoffs of clean IoC/DI.',
    answerMarkdown: [
      '- Because `OrderService` accepts its dependencies as constructor arguments (interfaces), it has **zero runtime dependency on Spring**.',
      '- In JUnit 5, use **`@ExtendWith(MockitoExtension.class)`** with **`@Mock`** + **`@InjectMocks`** (or just call `new OrderService(mockRepo, mockGateway)` directly!).',
      '- Runs in **milliseconds** — reserve `@SpringBootTest` only for true integration tests.',
    ].join('\n'),
    codeSnippet: `// Plain JUnit 5 + Mockito unit test (NO @SpringBootTest, runs in milliseconds!):
class OrderServiceTest {
    @Test
    void checkoutChargesGatewayAndSavesOrder() {
        // 1. Create pure mocks (zero Spring context!)
        OrderRepository repo = mock(OrderRepository.class);
        PaymentGateway gateway = mock(PaymentGateway.class);

        // 2. Constructor injection makes wiring a 1-liner:
        OrderService service = new OrderService(repo, gateway);

        // 3. Act & Assert:
        service.checkout(500L);
        verify(gateway).charge(500L);
        verify(repo).save(any());
    }
}`,
    rubric: [
      'Demonstrates instantiating service with mocks via constructor without @SpringBootTest',
      'Explains speed and isolation advantage over booting full context',
    ],
  }),
  q({
    questionId: 'SB-IOC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to inject an optional dependency (e.g., MetricsClient) that may NOT be registered in local dev, without crashing startup. How do you do that cleanly?',
    hint: 'Use **`Optional<MetricsClient>`**, **`ObjectProvider<MetricsClient>`** (preferred modern Spring!), or **`@Autowired(required = false)`**!',
    mentalModel:
      'If you inject a plain `MetricsClient` constructor parameter when no bean exists, Spring crashes startup with `NoSuchBeanDefinitionException`. Three clean ways to handle optional dependencies:\n1. **`Optional<MetricsClient>`** in the constructor — keeps the field `final` and explicitly documents optionality!\n2. **`ObjectProvider<MetricsClient>`** — even better for **lazy lookup** or checking `ifAvailable(client -> ...)` without instantiating early!\n3. **`@Autowired(required = false)`** on a setter — classic approach (field can’t be `final`).',
    answerMarkdown: [
      '- **`Optional<MetricsClient>`:** Cleanest for constructor injection; preserves `final` and prevents `NoSuchBeanDefinitionException`.',
      '- **`ObjectProvider<MetricsClient>`:** Supports lazy retrieval and clean **`ifAvailable(m -> ...)`** callback.',
      '- **`@Autowired(required = false)`:** Useful on setter methods (skips call if bean absent).',
    ].join('\n'),
    codeSnippet: `// Option 1: Optional<T> (keeps field final & makes optionality obvious!)
@Service
class SearchService {
    private final Optional<MetricsClient> metrics;

    SearchService(Optional<MetricsClient> metrics) {
        this.metrics = metrics; // Optional.empty() in dev, present in prod!
    }

    void search(String query) {
        metrics.ifPresent(m -> m.increment("search.count"));
    }
}

// Option 2: ObjectProvider<T> (cleanest lazy Spring API!)
@Service
class AnalyticsService {
    private final ObjectProvider<MetricsClient> metricsProvider;

    AnalyticsService(ObjectProvider<MetricsClient> metricsProvider) {
        this.metricsProvider = metricsProvider;
    }

    void track() {
        metricsProvider.ifAvailable(m -> m.increment("analytics.event"));
    }
}`,
    rubric: [
      'Shows Optional<T>, ObjectProvider<T>, and/or @Autowired(required = false)',
      'Notes constructor Optional preserves immutability',
    ],
  }),
  q({
    questionId: 'SB-IOC-018',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to inject a third-party library class (like ObjectMapper or RestClient) that you CANNOT edit to add @Component. How do you register it in the Spring IoC Container?',
    hint: 'Declare a **`@Bean` factory method inside an `@Configuration` class**! Spring invokes your method once, registers the returned object as a managed Bean, and injects it everywhere!',
    mentalModel:
      'You can’t add `@Component` to compiled JAR classes like Jackson’s `ObjectMapper`, AWS `S3Client`, or OkHttp’s `OkHttpClient`. Instead, create a **`@Configuration`** class and write a **`@Bean`** method that constructs and customizes the instance. Spring calls that method once during startup, stores the returned object in `ApplicationContext` (singleton by default!), and lets any service inject it via constructor injection!',
    answerMarkdown: [
      '- Create a **`@Configuration`** class and define a **`@Bean`** method returning the configured third-party object.',
      '- Spring registers the returned instance in the IoC container so any class can inject it.',
      '- **Bonus:** With **`@ConditionalOnMissingBean`**, you can let Spring Boot provide a default unless a user overrides it!',
    ].join('\n'),
    codeSnippet: `@Configuration
class AppConfig {

    // Register a third-party class (cannot add @Component to Jackson's source!)
    @Bean
    public ObjectMapper customObjectMapper() {
        ObjectMapper mapper = new ObjectMapper();
        mapper.findAndRegisterModules(); // Adds Java 8 LocalDate/Instant support
        return mapper;
    }

    // Method parameters of @Bean methods are ALSO auto-injected by Spring!
    @Bean
    public ApiClient apiClient(ObjectMapper mapper, @Value("\${api.base-url}") String baseUrl) {
        return new ApiClient(baseUrl, mapper);
    }
}`,
    rubric: [
      'Uses @Configuration + @Bean method',
      'Notes Spring injects parameters into @Bean methods and manages singleton lifecycle',
    ],
  }),

  // ==================== INTERVIEW-TRAP MCQs (4) ====================
  q({
    questionId: 'SB-IOC-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'You have BOTH @Primary on StripeGateway AND @Qualifier("razorpayGateway") on a constructor parameter. Which bean does Spring inject?',
    hint: 'Specificity wins over default!',
    mentalModel:
      '**`@Qualifier` ALWAYS overrides `@Primary`!** `@Primary` sets the *default* fallback when no qualifier is given; `@Qualifier` expresses the *explicit* choice at that injection point.',
    answerMarkdown: '**`@Qualifier("razorpayGateway")`** wins because explicit qualification always takes precedence over `@Primary`.',
    codeSnippet: `@Component("stripeGateway") @Primary
class StripeGateway implements PaymentGateway {}

@Component("razorpayGateway")
class RazorpayGateway implements PaymentGateway {}

// Result: RazorpayGateway is injected — @Qualifier overrides @Primary!
CheckoutService(@Qualifier("razorpayGateway") PaymentGateway gw) {}`,
    options: [
      { id: 'A', text: 'StripeGateway (@Primary always wins)' },
      { id: 'B', text: 'RazorpayGateway (@Qualifier overrides @Primary)' },
      { id: 'C', text: 'Throws NoUniqueBeanDefinitionException' },
      { id: 'D', text: 'Throws BeanCreationException because both cannot coexist' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Qualifier overrides @Primary'],
    tags: ['Spring Core', 'Primary', 'Qualifier', 'MCQ'],
  }),
  q({
    questionId: 'SB-IOC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the default scope of a Spring Bean registered with @Service or @Bean?',
    hint: 'How many instances does Spring create per `ApplicationContext` by default?',
    mentalModel:
      'Every Spring Bean defaults to **`singleton`** scope — meaning **exactly ONE shared instance per Spring IoC container (`ApplicationContext`)**! (Note: NOT one per JVM like the GoF Singleton pattern — if you create 2 `ApplicationContext`s, each gets its own singleton!)',
    answerMarkdown: 'The default scope is **`singleton`** (one shared instance per Spring `ApplicationContext`).',
    codeSnippet: `// Both controllers receive the EXACT same OrderService instance (same hashCode)!
// controller1.orderService == controller2.orderService  --> TRUE!
// That is why @Service beans MUST be stateless!`,
    options: [
      { id: 'A', text: 'prototype' },
      { id: 'B', text: 'request' },
      { id: 'C', text: 'singleton' },
      { id: 'D', text: 'session' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows default Spring Bean scope is singleton'],
    tags: ['Spring Core', 'Bean Scope', 'MCQ'],
  }),
  q({
    questionId: 'SB-IOC-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A field-injected @Autowired dependency is accessed inside the class’s OWN constructor. What happens?',
    hint: 'Which runs FIRST in Java: the **constructor**, or **field injection via reflection**?',
    mentalModel:
      'Java **must** finish running the constructor *before* an object exists — **only AFTER the constructor finishes** can Spring inject `@Autowired` fields via reflection! So inside the constructor, any field-injected dependency is still **`null`**, causing **`NullPointerException`**! (With **constructor injection**, it’s already populated and safe!)',
    answerMarkdown: 'It throws **`NullPointerException`** because field injection runs **after** the constructor finishes.',
    codeSnippet: `@Service
class TrapService {
    @Autowired
    private ConfigRepo repo;

    TrapService() {
        repo.loadDefaults(); // NullPointerException! Field injection hasn't happened yet!
    }
}
// Fix: use constructor injection -> TrapService(ConfigRepo repo) { this.repo = repo; repo.loadDefaults(); }`,
    options: [
      { id: 'A', text: 'Works normally because Spring injects fields before calling the constructor' },
      { id: 'B', text: 'Throws NullPointerException because field injection runs AFTER the constructor' },
      { id: 'C', text: 'Fails to compile' },
      { id: 'D', text: 'Spring silently skips the constructor body' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands field injection runs after constructor execution'],
    tags: ['Spring Core', 'Autowired', 'Trap', 'MCQ'],
  }),
  q({
    questionId: 'SB-IOC-022',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'When Spring Boot 3 starts with a circular constructor dependency (A → B → A) and default settings, what happens?',
    hint: 'Can Spring inject a constructor argument into an object that hasn’t even been instantiated yet?',
    mentalModel:
      'Without `@Lazy` (or refactoring), Spring cannot instantiate `A` without `B` or `B` without `A` — so startup **fails immediately with `BeanCurrentlyInCreationException`**! (And since Spring Boot 2.6+, circular references are disabled globally by default even for setter/field injection.)',
    answerMarkdown: 'Startup fails immediately with **`BeanCurrentlyInCreationException`**.',
    codeSnippet: `@Service class A { A(B b) {} }
@Service class B { B(A a) {} }
// Startup fails:
//   The dependencies of some of the beans in the application context form a cycle:
//   a -> b -> a  (BeanCurrentlyInCreationException)`,
    options: [
      { id: 'A', text: 'Spring automatically resolves it using a 3-level cache' },
      { id: 'B', text: 'Startup fails with BeanCurrentlyInCreationException' },
      { id: 'C', text: 'Both beans are injected as null' },
      { id: 'D', text: 'Spring creates two prototype instances to break the cycle' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows constructor circular dependencies throw BeanCurrentlyInCreationException'],
    tags: ['Spring Core', 'Circular Dependency', 'MCQ'],
  }),
];
