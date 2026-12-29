import type { Question } from '../types.js';

const TS = '2026-12-29T23:50:00.000Z';
const BATCH = 'SB-CI-15';
const CONCEPT = 'spring.spring-core.constructor-injection';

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
    tags: ['Spring Core', 'Constructor Injection', 'Best Practice'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CONSTRUCTOR_INJECTION_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-CI-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is Constructor Injection the officially recommended DI style by the Spring team?',
    hint: '**5 killer reasons:** **(1) `final` immutability & thread-safety**, **(2) Non-null valid state guaranteed**, **(3) Pure Java unit testing (no Spring/reflection!)**, **(4) Explicit dependency contract (exposes God classes!)**, **(5) Fail-fast circular dependency detection**!',
    mentalModel:
      'In Spring’s official documentation, **constructor injection is #1** because it enforces a simple contract: *“You literally cannot construct this object without giving it every required collaborator.”* That prevents `NullPointerException`s, makes singleton beans immutable & thread-safe under the JMM, and lets JUnit instantiate your services in 1 line with zero container overhead!',
    answerMarkdown: [
      '- **Immutability:** Fields can be **`private final`** (safe publication under JMM).',
      '- **Guaranteed valid state:** Object cannot exist in a half-initialized state with `null` dependencies.',
      '- **Fast unit testing:** `new OrderService(mockRepo)` — zero Spring context, zero Mockito reflection.',
      '- **Clear design signal:** Too many constructor params immediately flag a bloated class violating SRP.',
      '- **Fail-fast cycles:** Circular dependencies fail loudly at startup.',
    ].join('\n'),
    codeSnippet: `@Service
class OrderService {
    private final OrderRepository repo;    // Immutable!
    private final PaymentGateway gateway;  // Guaranteed non-null!

    // No @Autowired needed (single constructor since Spring 4.3)!
    OrderService(OrderRepository repo, PaymentGateway gateway) {
        this.repo = repo;
        this.gateway = gateway;
    }
}`,
    rubric: [
      'Covers immutability/final, non-null contract, plain-Java testing, SRP code-smell visibility, and circular dependency detection',
    ],
  }),
  q({
    questionId: 'SB-CI-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When can you omit @Autowired on a constructor, and when MUST you include it?',
    hint: '**1 constructor → OMIT it** (Spring 4.3+). **2+ constructors → MUST add `@Autowired`** on the target constructor so Spring knows which one to invoke!',
    mentalModel:
      'Spring checks how many constructors your bean has: if there is **only one**, there is zero ambiguity so `@Autowired` is redundant. If there are **two or more**, Spring can’t guess — so you must mark the preferred one with `@Autowired` (otherwise Spring tries the no-arg default constructor).',
    answerMarkdown: [
      '- **Single constructor:** `@Autowired` is **optional** (auto-detected since Spring 4.3).',
      '- **Multiple constructors:** `@Autowired` is **required** on the constructor Spring should call.',
    ].join('\n'),
    codeSnippet: `// 1 constructor -> @Autowired omitted cleanly!
@Service
class BillingService {
    private final TaxClient tax;
    BillingService(TaxClient tax) { this.tax = tax; }
}

// 2 constructors -> @Autowired REQUIRED!
@Service
class MailService {
    private final MailSender sender;
    private final String from;

    @Autowired
    MailService(MailSender sender) { this(sender, "noreply@acme.com"); }
    MailService(MailSender sender, String from) { this.sender = sender; this.from = from; }
}`,
    rubric: [
      'States single-constructor auto-detection (Spring 4.3+) vs multiple-constructor requirement',
    ],
  }),
  q({
    questionId: 'SB-CI-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Lombok @RequiredArgsConstructor work with Spring constructor injection?',
    hint: 'It generates a **single constructor containing every `final` (and `@NonNull`) field** at compile time — eliminating boilerplate while keeping **clean constructor injection**!',
    mentalModel:
      'With `@RequiredArgsConstructor`, you just write `private final UserRepo repo;` and Lombok generates `public UserService(UserRepo repo) { this.repo = repo; }` during compilation. Because it’s the **only constructor**, Spring auto-injects every `final` field cleanly! *(Gotcha: remember `@Qualifier` needs `lombok.config` `copyableAnnotations` or an explicit constructor!)*',
    answerMarkdown: [
      '- Generates a constructor for all **uninitialized `final`** and `@NonNull` fields at compile time.',
      '- Zero runtime overhead; Spring sees a normal single constructor and autowires it.',
      '- **Gotcha:** `@Qualifier` and `@Value` on fields are **not** copied to constructor params unless configured in `lombok.config`.',
    ].join('\n'),
    codeSnippet: `@Service
@RequiredArgsConstructor // Generates UserService(UserRepo, EmailSender) automatically!
class UserService {
    private final UserRepo repo;
    private final EmailSender emailSender;
    private final List<String> temp = new ArrayList<>(); // Already initialized -> skipped!
}`,
    rubric: [
      'Explains compile-time generation for final fields and notes @Qualifier/@Value copy gotcha',
    ],
  }),
  q({
    questionId: 'SB-CI-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is constructor injection’s relationship with the Single Responsibility Principle (SRP)?',
    hint: 'It acts as an **automatic architectural alarm**! When a constructor hits **6–10 parameters**, it screams *"this class is doing too much — split it up!"* (unlike hidden field injection).',
    mentalModel:
      'With `@Autowired` fields scattered across a 600-line service, developers easily keep adding *just one more dependency*. With constructor injection, the giant parameter list sits right at the top of the file (and breaks every unit test call!) — forcing teams to refactor cleanly into focused collaborators.',
    answerMarkdown: [
      '- Makes dependency count **painfully visible** at the top of the class and in every unit test.',
      '- A constructor with **> 5–6 dependencies** signals a **God class / SRP violation** ready to be decomposed (or wrapped in a Facade).',
    ].join('\n'),
    codeSnippet: `// Code smell immediately visible with constructor injection:
// OrderService(repo, pay, inv, email, sms, pdf, tax, audit, kafka, redis)
// -> 10 params! Refactor into OrderPlacementFacade / domain event listeners!`,
    rubric: [
      'Explains how constructor parameter count surfaces SRP violations',
    ],
  }),
  q({
    questionId: 'SB-CI-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does constructor injection guarantee thread-safe publication of dependencies in singleton beans?',
    hint: 'Under the **Java Memory Model (JMM)**, **`final` fields initialized inside a constructor** are guaranteed **safely published and visible to all threads** once the constructor finishes — zero extra locking!',
    mentalModel:
      'Remember the **JMM final-field freeze rule** from Concurrency! Because constructor injection assigns `private final Repo repo` inside the constructor, once the object finishes constructing, **every HTTP thread** is guaranteed by the JVM to see the fully initialized `repo` reference immediately — with zero race conditions or stale `null` reads!',
    answerMarkdown: [
      '- `final` fields set in a constructor enjoy the **JMM safe-publication guarantee** (no reordering past constructor exit).',
      '- Prevents accidental reassignment (`this.repo = null;`) anywhere in the class.',
    ].join('\n'),
    codeSnippet: `@Service
class ThreadSafeSingleton {
    private final PricingClient pricing; // JMM guarantees visibility once constructed!
    ThreadSafeSingleton(PricingClient pricing) {
        this.pricing = pricing;
    }
}`,
    rubric: [
      'Connects constructor-assigned final fields to JMM safe publication',
    ],
  }),
  q({
    questionId: 'SB-CI-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you inject @Value properties inside a constructor?',
    hint: '**YES!** Just annotate the constructor parameter with **`@Value("${...}")`** — keeps the field **`private final`** and allows immediate validation inside the constructor!',
    mentalModel:
      'Many devs think `@Value` only works on fields! Putting `@Value("${api.timeout-ms:3000}") int timeoutMs` right on the constructor parameter keeps your bean **100% immutable** AND makes it trivial to pass `3000` directly in JUnit tests (`new ApiClient(http, 3000)`) without Mockito `ReflectionTestUtils`!',
    answerMarkdown: [
      '- **Yes.** Place `@Value("${prop:default}")` directly on the constructor parameter.',
      '- Benefits: keeps fields **`final`**, enables immediate fail-fast validation, and makes unit testing trivial.',
    ].join('\n'),
    codeSnippet: `@Service
class ExternalApiClient {
    private final String baseUrl;
    private final int timeoutMs;

    ExternalApiClient(@Value("\${api.base-url}") String baseUrl,
                      @Value("\${api.timeout-ms:3000}") int timeoutMs) {
        if (baseUrl.isBlank()) throw new IllegalArgumentException("baseUrl required");
        this.baseUrl = baseUrl;
        this.timeoutMs = timeoutMs;
    }
}`,
    rubric: [
      'Shows @Value on constructor parameter enabling final field and easy testing',
    ],
  }),
  q({
    questionId: 'SB-CI-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle an optional dependency with constructor injection?',
    hint: 'Wrap the parameter in **`Optional<T>`** or **`ObjectProvider<T>`** (preferred!) — keeps the field `final` and avoids `NoSuchBeanDefinitionException`!',
    mentalModel:
      'Constructor injection doesn’t force you to abandon optional dependencies — `Optional<MetricsClient>` makes optionality **part of the type signature** (impossible to forget a null check!), and `ObjectProvider<T>` adds clean lazy lookup!',
    answerMarkdown: [
      '- **`Optional<T>`:** Present if bean exists, `Optional.empty()` if missing.',
      '- **`ObjectProvider<T>`:** Lazy/conditional lookup via `ifAvailable(bean -> ...)`.',
    ].join('\n'),
    codeSnippet: `@Service
class SearchService {
    private final Optional<AuditClient> audit;

    SearchService(Optional<AuditClient> audit) {
        this.audit = audit; // Never null!
    }

    void search(String q) {
        audit.ifPresent(a -> a.log("search:" + q));
    }
}`,
    rubric: [
      'Uses Optional<T> or ObjectProvider<T> in constructor',
    ],
  }),
  // Scenario-based (4)
  q({
    questionId: 'SB-CI-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your constructor-injected @Service needs to validate that `maxRetries > 0` before the app starts serving traffic. Where should you validate it?',
    hint: 'Right **inside the constructor**! Since all dependencies & `@Value` args are already passed in, throwing `IllegalArgumentException` fails startup immediately (**fail-fast**)!',
    mentalModel:
      'Unlike field injection (where fields are `null` inside the constructor!), constructor injection lets you validate invariants **right inside the constructor body** using `Objects.requireNonNull(...)` or range checks — guaranteeing an invalid bean can *never* exist!',
    answerMarkdown: [
      '- Validate invariants **directly inside the constructor** (e.g., `Objects.requireNonNull`, range checks).',
      '- Invalid values fail startup immediately with `BeanCreationException`.',
    ].join('\n'),
    codeSnippet: `@Service
class RetryService {
    private final int maxRetries;
    private final OrderClient client;

    RetryService(OrderClient client, @Value("\${retry.max:3}") int maxRetries) {
        this.client = Objects.requireNonNull(client, "client must not be null");
        if (maxRetries <= 0) throw new IllegalArgumentException("maxRetries must be > 0");
        this.maxRetries = maxRetries;
    }
}`,
    rubric: [
      'Validates right in constructor using requireNonNull / range checks',
    ],
  }),
  q({
    questionId: 'SB-CI-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You added a second constructor to an existing @Service for unit testing convenience, and suddenly Spring Boot fails to start with "No default constructor found"! Why?',
    hint: 'With **2 constructors** and **no `@Autowired`**, Spring stops auto-detecting the constructor and looks for a **no-arg default constructor**!',
    mentalModel:
      'Spring’s auto-constructor rule only applies when there is **exactly 1 constructor**. Adding a second convenience constructor immediately makes it ambiguous — fix by either adding **`@Autowired`** on the main constructor or using static factory methods / keeping just 1 constructor!',
    answerMarkdown: [
      '- **Cause:** Multiple constructors without `@Autowired` cause Spring to search for a no-arg default constructor.',
      '- **Fix:** Add **`@Autowired`** to the primary constructor (or remove the extra test-only constructor!).',
    ].join('\n'),
    codeSnippet: `@Service
class TaxService {
    private final TaxClient client;

    @Autowired // REQUIRED now that there are 2 constructors!
    TaxService(TaxClient client) { this.client = client; }

    TaxService() { this(new DefaultTaxClient()); } // Secondary constructor
}`,
    rubric: [
      'Explains why adding a 2nd constructor breaks Spring 4.3 single-constructor detection',
    ],
  }),
  q({
    questionId: 'SB-CI-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A @Service constructor takes 10 dependencies and feels painful to maintain and test. How would you refactor it?',
    hint: 'Apply **decomposition**: group related concerns into **domain services/facades**, replace notification chains with **Spring `ApplicationEvent`s**, and group config props into a **`@ConfigurationProperties` record**!',
    mentalModel:
      'Treat a 10-arg constructor as a gift — it just caught a God class! Look for 3 quick wins: (1) group 4–5 `@Value` params into **1 `@ConfigurationProperties` object**, (2) turn side-effects (email, SMS, audit, analytics) into **1 `ApplicationEventPublisher`** publishing an event, (3) extract cohesive sub-services!',
    answerMarkdown: [
      '- **1. Replace scattered `@Value` args** with one **`@ConfigurationProperties` record**.',
      '- **2. Replace side-effect beans** (email, audit, metrics) with **`ApplicationEventPublisher`**.',
      '- **3. Split cohesive responsibilities** into focused sub-services (SRP).',
    ].join('\n'),
    codeSnippet: `// BEFORE: OrderService(repo, pay, inv, email, sms, audit, url, timeout, retries, currency)
// AFTER:  OrderService(repo, pay, inv, ApplicationEventPublisher, OrderProperties) -> 5 clean args!`,
    rubric: [
      'Suggests @ConfigurationProperties, ApplicationEventPublisher, and splitting into focused services',
    ],
  }),
  q({
    questionId: 'SB-CI-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You are testing a constructor-injected service in JUnit 5. Show how to test both happy path and exception path with zero Spring context.',
    hint: 'Just call **`new OrderService(mockRepo, mockGateway)`** in `@BeforeEach` — runs in **milliseconds**!',
    mentalModel:
      'No `@SpringBootTest`, no `@MockBean`, no slow context boot — pure JUnit 5 + Mockito executes in ~5ms!',
    answerMarkdown: [
      '- Instantiate the service directly with Mockito mocks via its constructor.',
      '- Zero Spring context startup → fast, isolated, deterministic unit tests.',
    ].join('\n'),
    codeSnippet: `class OrderServiceTest {
    private OrderRepository repo;
    private PaymentGateway gateway;
    private OrderService service;

    @BeforeEach
    void setUp() {
        repo = mock(OrderRepository.class);
        gateway = mock(PaymentGateway.class);
        service = new OrderService(repo, gateway); // Zero Spring!
    }

    @Test
    void rejectsNegativeAmount() {
        assertThrows(IllegalArgumentException.class, () -> service.checkout(-10));
        verifyNoInteractions(gateway, repo);
    }
}`,
    rubric: [
      'Demonstrates direct constructor instantiation with mocks and zero Spring context',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-CI-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which DI style is the ONLY one that allows declaring injected dependency fields as `private final`?',
    hint: 'Where must a `final` field be initialized in Java?',
    mentalModel: 'Only **constructor injection** initializes `private final` fields safely.',
    answerMarkdown: '**Constructor injection**.',
    codeSnippet: `private final OrderRepo repo;
OrderService(OrderRepo repo) { this.repo = repo; } // Only constructor allows final!`,
    options: [
      { id: 'A', text: 'Field injection' },
      { id: 'B', text: 'Setter injection' },
      { id: 'C', text: 'Constructor injection' },
      { id: 'D', text: 'Static injection' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows constructor injection uniquely supports final fields'],
    tags: ['Spring Core', 'Constructor Injection', 'MCQ'],
  }),
  q({
    questionId: 'SB-CI-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Since which Spring Framework version did @Autowired become optional on a bean with a single constructor?',
    hint: 'Classic Spring version trivia!',
    mentalModel: 'Since **Spring 4.3**, a single constructor is automatically used for DI without `@Autowired`.',
    answerMarkdown: '**Spring 4.3**.',
    codeSnippet: `// Spring 4.3+: single constructor is auto-injected without @Autowired!`,
    options: [
      { id: 'A', text: 'Spring 2.5' },
      { id: 'B', text: 'Spring 3.0' },
      { id: 'C', text: 'Spring 4.3' },
      { id: 'D', text: 'Spring 6.0' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Spring 4.3 rule'],
    tags: ['Spring Core', 'Constructor Injection', 'MCQ'],
  }),
  q({
    questionId: 'SB-CI-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A bean has 2 constructors (one 1-arg, one 2-arg), neither annotated with @Autowired, and NO default no-arg constructor. What happens on startup?',
    hint: 'Can Spring pick between two unannotated constructors?',
    mentalModel: 'Without `@Autowired` or a no-arg constructor, Spring cannot decide which constructor to invoke — **startup fails (`BeanInstantiationException`)**!',
    answerMarkdown: 'Startup fails because Spring cannot find a default no-arg constructor or `@Autowired` constructor.',
    codeSnippet: `// Fix: annotate the intended constructor with @Autowired!`,
    options: [
      { id: 'A', text: 'Spring picks the constructor with the fewest parameters' },
      { id: 'B', text: 'Spring picks the constructor with the most parameters' },
      { id: 'C', text: 'Startup fails (No default constructor found)' },
      { id: 'D', text: 'Spring calls both constructors in order' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows ambiguous multi-constructor startup failure'],
    tags: ['Spring Core', 'Constructor Injection', 'MCQ'],
  }),
  q({
    questionId: 'SB-CI-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the cleanest way to pass an optional bean into a constructor while keeping the field `final`?',
    hint: 'Standard Java 8+ wrapper type!',
    mentalModel: '**`Optional<T>`** (or `ObjectProvider<T>`) keeps the field `final` and cleanly avoids `NoSuchBeanDefinitionException` when the bean is absent.',
    answerMarkdown: 'Wrap the parameter in **`Optional<T>`** (or `ObjectProvider<T>`).',
    codeSnippet: `MyService(Optional<MetricsClient> metrics) { this.metrics = metrics; }`,
    options: [
      { id: 'A', text: '@Autowired(required = false) on the constructor parameter only' },
      { id: 'B', text: 'Optional<T> or ObjectProvider<T>' },
      { id: 'C', text: 'Make the field static' },
      { id: 'D', text: 'Use @Primary on the missing bean' },
    ],
    correctAnswers: ['B'],
    rubric: ['Selects Optional<T> / ObjectProvider<T> for optional constructor deps'],
    tags: ['Spring Core', 'Constructor Injection', 'MCQ'],
  }),
];
