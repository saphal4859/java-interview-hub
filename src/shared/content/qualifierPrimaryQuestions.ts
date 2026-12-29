import type { Question } from '../types.js';

const TS = '2026-12-29T23:49:00.000Z';
const BATCH = 'SB-QP-15';
const CONCEPT = 'spring.spring-core.qualifier-vs-primary';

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
    tags: ['Spring Core', '@Qualifier', '@Primary'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const QUALIFIER_VS_PRIMARY_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-QP-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between @Qualifier and @Primary in Spring?',
    hint: '**`@Primary`** = **producer-side DEFAULT** (“use me when nobody specifies which one”). **`@Qualifier`** = **consumer-side EXPLICIT pick** (“give me *this exact* bean!”) — and **`@Qualifier` ALWAYS wins over `@Primary`!**',
    mentalModel:
      'Think of choosing a credit card:\n- **`@Primary`:** Your **default card** on file — used automatically everywhere unless you say otherwise.\n- **`@Qualifier("amex")`:** Telling the cashier **explicitly** *“Charge my Amex for this purchase!”* — **always overrides the default card!**',
    answerMarkdown: [
      '| Feature | `@Primary` | `@Qualifier` |',
      '| --- | --- | --- |',
      '| **Purpose** | Marks the **default** candidate bean | Selects an **explicit** bean by name/qualifier |',
      '| **Where placed** | On the **bean definition** (`@Component` / `@Bean`) | On the **injection point** (and optionally on the bean) |',
      '| **Precedence** | Lower (fallback default) | **Higher (always overrides `@Primary`!)** |',
      '| **Multiple allowed?** | Only **1** `@Primary` per type (else error!) | Unlimited unique qualifiers |',
    ].join('\n'),
    codeSnippet: `@Component("stripe") @Primary
class StripeGateway implements PaymentGateway {}

@Component("razorpay")
class RazorpayGateway implements PaymentGateway {}

@Service
class CheckoutService {
    // defaultGw -> StripeGateway (@Primary)
    // indiaGw   -> RazorpayGateway (@Qualifier overrides @Primary!)
    CheckoutService(PaymentGateway defaultGw,
                    @Qualifier("razorpay") PaymentGateway indiaGw) {}
}`,
    rubric: [
      'Contrasts default vs explicit selection',
      'States @Qualifier overrides @Primary',
      'Notes only one @Primary allowed per type',
    ],
  }),
  q({
    questionId: 'SB-QP-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if two beans of the same type are BOTH annotated with @Primary?',
    hint: 'Startup **fails immediately with `NoUniqueBeanDefinitionException`** — *"more than one primary bean found!"*',
    mentalModel:
      '`@Primary` only breaks ties when there is **exactly one** winner. Marking *two* `DataSource` beans `@Primary` puts Spring right back at square one — it refuses to guess and fails fast on startup!',
    answerMarkdown: [
      '- Startup **fails** with **`NoUniqueBeanDefinitionException`** (*“No qualifying bean ... available: more than one primary bean found”*).',
      '- **Fix:** Keep `@Primary` on **at most one** bean per type, and select the other with `@Qualifier`.',
    ].join('\n'),
    codeSnippet: `// BROKEN: two @Primary beans of the same type!
@Bean @Primary DataSource primaryDb() { return ...; }
@Bean @Primary DataSource analyticsDb() { return ...; }
// -> NoUniqueBeanDefinitionException: more than one 'primary' bean found!`,
    rubric: [
      'Names NoUniqueBeanDefinitionException',
    ],
  }),
  q({
    questionId: 'SB-QP-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'If you have @Primary on Bean A AND a constructor parameter named `beanB` (matching Bean B’s name) with NO @Qualifier, which bean does Spring inject?',
    hint: '**Bean A (`@Primary`) wins!** Exact priority order is: **`@Qualifier` → `@Primary` → `@Priority` → parameter/field name fallback**!',
    mentalModel:
      'Parameter-name matching is the **last-resort fallback** before throwing `NoUniqueBeanDefinitionException` — so `@Primary` always beats variable-name matching!',
    answerMarkdown: [
      '- **Winner: Bean A (`@Primary`).**',
      '- **Spring’s exact tie-breaking order:**',
      '  1. `@Qualifier`',
      '  2. **`@Primary`**',
      '  3. `@Priority` (Jakarta)',
      '  4. **Parameter / field name match**',
      '  5. Fail with `NoUniqueBeanDefinitionException`',
    ].join('\n'),
    codeSnippet: `@Component("beanA") @Primary class BeanA implements MyApi {}
@Component("beanB") class BeanB implements MyApi {}

@Service
class Consumer {
    // Even though parameter is named "beanB", @Primary wins -> injects BeanA!
    Consumer(MyApi beanB) {}
}`,
    rubric: [
      'States @Primary beats parameter name fallback',
      'Lists full tie-breaking order',
    ],
  }),
  q({
    questionId: 'SB-QP-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you create a type-safe custom @Qualifier annotation to avoid typo-prone string names like @Qualifier("primryDb")?',
    hint: 'Create a custom annotation **meta-annotated with `@Qualifier`** (e.g., **`@PrimaryDb`**, **`@ReadReplica`**) — **compile-time safe & refactor-friendly!**',
    mentalModel:
      'String literals like `@Qualifier("stripeGateway")` silently break during class renames and only fail at startup! Custom qualifier annotations give you **compile-time checks, IDE auto-complete, and instant Find Usages**!',
    answerMarkdown: [
      '- Annotate your custom `@interface` with **`@Qualifier`**, **`@Target({FIELD, PARAMETER, METHOD, TYPE})`**, and **`@Retention(RUNTIME)`**.',
      '- Apply it on both the **bean** and the **injection point** — zero magic strings!',
    ].join('\n'),
    codeSnippet: `@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Qualifier
public @interface ReadReplica {}

@Bean @ReadReplica DataSource replicaDataSource() { return ...; }

@Repository
class ReportingDao {
    // Compile-time safe! Zero string typos possible!
    ReportingDao(@ReadReplica DataSource ds) {}
}`,
    rubric: [
      'Shows custom annotation meta-annotated with @Qualifier',
      'Explains compile-time safety vs magic strings',
    ],
  }),
  q({
    questionId: 'SB-QP-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you use @Qualifier with Lombok @RequiredArgsConstructor?',
    hint: '**GOTCHA!** Lombok does **NOT** copy `@Qualifier` onto generated constructor parameters unless you configure **`lombok.config`** (`lombok.copyableAnnotations += org.springframework.beans.factory.annotation.Qualifier`) — otherwise write the explicit constructor!',
    mentalModel:
      'Classic real-world Spring + Lombok bug! Putting `@Qualifier("readDb")` on a `private final DataSource ds;` field with `@RequiredArgsConstructor` silently **drops the annotation** from the generated constructor parameter, causing `NoUniqueBeanDefinitionException`! Fix it with `lombok.config` OR just write the clean explicit constructor!',
    answerMarkdown: [
      '- By default, Lombok does **not** copy `@Qualifier` from `final` fields to the generated constructor.',
      '- **Fix 1 *(Best/Explicit)*:** Write the constructor manually for classes needing `@Qualifier`.',
      '- **Fix 2:** Add `lombok.copyableAnnotations += org.springframework.beans.factory.annotation.Qualifier` to `lombok.config`.',
    ].join('\n'),
    codeSnippet: `// lombok.config (in project root):
// lombok.copyableAnnotations += org.springframework.beans.factory.annotation.Qualifier

// Without lombok.config, ALWAYS write explicit constructor when using @Qualifier:
@Service
class ReportService {
    private final DataSource readDs;
    ReportService(@Qualifier("readDs") DataSource readDs) {
        this.readDs = readDs;
    }
}`,
    rubric: [
      'Identifies Lombok dropping @Qualifier by default',
      'Gives both explicit constructor and lombok.config fixes',
    ],
  }),
  q({
    questionId: 'SB-QP-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does @Qualifier work when injecting a List<T>?',
    hint: 'It **filters the injected `List<T>`** to include **ONLY beans carrying that exact `@Qualifier`!** (Super clean for grouping plugins or validators!)',
    mentalModel:
      'You can tag 3 beans with `@Qualifier("fast")` and 2 beans with `@Qualifier("heavy")` — injecting **`@Qualifier("fast") List<Job>`** automatically gives you **only the 3 fast jobs**!',
    answerMarkdown: [
      '- `@Qualifier("groupName")` on a `List<T>` injection point acts as a **filter**, injecting only matching beans carrying that qualifier.',
    ].join('\n'),
    codeSnippet: `@Component @Qualifier("fast") class FastCheckA implements HealthCheck {}
@Component @Qualifier("fast") class FastCheckB implements HealthCheck {}
@Component @Qualifier("slow") class DeepDbCheck implements HealthCheck {}

@Service
class ReadinessEndpoint {
    // Receives ONLY [FastCheckA, FastCheckB] — skips DeepDbCheck!
    ReadinessEndpoint(@Qualifier("fast") List<HealthCheck> fastChecks) {}
}`,
    rubric: [
      'Explains @Qualifier filters List<T> injection to tagged beans only',
    ],
  }),
  q({
    questionId: 'SB-QP-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is @Fallback (introduced in Spring Framework 6.2 / Spring Boot 3.4)?',
    hint: 'The **exact opposite of `@Primary`!** Marks a bean as the **last-resort default** — used **ONLY if NO other normal bean of that type exists**!',
    mentalModel:
      'Spring 6.2 introduced **`@Fallback`** as the mirror twin of `@Primary`:\n- **`@Primary`:** *“Pick ME when there are multiple normal beans.”*\n- **`@Fallback`:** *“Only pick ME if there are NO other non-fallback beans!”* (Perfect for default/stub implementations!)',
    answerMarkdown: [
      '- **`@Fallback` (Spring 6.2+):** Opposite of `@Primary` — excluded from autowiring whenever at least one normal (non-fallback) bean exists.',
      '- Ideal for mock/noop/default beans without forcing every consumer to use `@Qualifier`.',
    ].join('\n'),
    codeSnippet: `@Component @Fallback
class NoOpEmailSender implements EmailSender {} // Used ONLY if no real EmailSender exists!

@Component
class SesEmailSender implements EmailSender {}  // Wins automatically over @Fallback!`,
    rubric: [
      'Explains @Fallback as opposite of @Primary (last-resort bean)',
    ],
  }),
  // Scenario-based (4)
  q({
    questionId: 'SB-QP-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your microservice connects to TWO PostgreSQL databases (primary write DB + read replica). How do you wire both DataSources cleanly with @Primary and @Qualifier?',
    hint: 'Mark the **primary write `DataSource` with `@Primary`**, name the second **`@Bean("readReplicaDataSource")`**, and inject it explicitly with **`@Qualifier("readReplicaDataSource")`** inside reporting DAOs!',
    mentalModel:
      'Classic Spring Boot multi-datasource pattern: JPA/Flyway/default repositories automatically pick the `@Primary` write DB, while read-heavy analytics repositories opt in explicitly with `@Qualifier("readReplicaDataSource")`!',
    answerMarkdown: [
      '- Define two `@Bean` methods returning `DataSource` (with separate `@ConfigurationProperties` prefixes).',
      '- Mark the **write DB** `@Primary` so default Spring Data JPA / Actuator / Flyway use it seamlessly.',
      '- Select the **read replica** explicitly with `@Qualifier("readReplicaDataSource")`.',
    ].join('\n'),
    codeSnippet: `@Configuration
class MultiDbConfig {
    @Bean @Primary
    @ConfigurationProperties("spring.datasource.writer")
    DataSource writerDataSource() { return DataSourceBuilder.create().build(); }

    @Bean("readerDataSource")
    @ConfigurationProperties("spring.datasource.reader")
    DataSource readerDataSource() { return DataSourceBuilder.create().build(); }
}

@Repository
class AnalyticsRepository {
    AnalyticsRepository(@Qualifier("readerDataSource") DataSource reader) {}
}`,
    rubric: [
      'Marks writer @Primary and reader with explicit @Qualifier',
    ],
  }),
  q({
    questionId: 'SB-QP-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You put @Qualifier("stripe") on a constructor parameter, and Spring throws NoSuchBeanDefinitionException even though StripeGateway exists. Why?',
    hint: 'Check the **exact bean name**! Without an explicit name, `StripeGateway` is registered as **`"stripeGateway"`** — NOT `"stripe"`!',
    mentalModel:
      'Either add `@Component("stripe")` on `StripeGateway`, OR change the injection site to **`@Qualifier("stripeGateway")`**!',
    answerMarkdown: [
      '- **Cause:** Mismatched qualifier/bean name (`StripeGateway` defaults to `"stripeGateway"`, not `"stripe"`).',
      '- **Fix:** Match the exact bean name or add `@Component("stripe")` / `@Qualifier("stripe")` on the class.',
    ].join('\n'),
    codeSnippet: `@Component("stripe") // Now matches @Qualifier("stripe")!
class StripeGateway implements PaymentGateway {}`,
    rubric: [
      'Identifies bean name mismatch between "stripe" and default "stripeGateway"',
    ],
  }),
  q({
    questionId: 'SB-QP-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: 9 out of 10 services should use StripeGateway, and only 1 legacy service should use LegacySoapGateway. Which combination of @Primary and @Qualifier is cleanest?',
    hint: 'Put **`@Primary` on `StripeGateway`** (zero annotations needed in 9 services!) and **`@Qualifier("legacySoapGateway")` only on the 1 legacy service**!',
    mentalModel:
      'Minimizes boilerplate across the entire codebase: default wins for the 90% majority, explicit `@Qualifier` handles the 10% exception!',
    answerMarkdown: [
      '- Annotate **`StripeGateway`** with **`@Primary`** → the 9 standard services need zero qualifiers.',
      '- Annotate the 1 exception service’s constructor parameter with **`@Qualifier("legacySoapGateway")`**.',
    ].join('\n'),
    codeSnippet: `@Component @Primary class StripeGateway implements PaymentGateway {}
@Component("legacySoapGateway") class LegacySoapGateway implements PaymentGateway {}

@Service class ModernService { ModernService(PaymentGateway gw) {} } // Gets Stripe!
@Service class LegacyService { LegacyService(@Qualifier("legacySoapGateway") PaymentGateway gw) {} } // Gets SOAP!`,
    rubric: [
      'Uses @Primary for majority default and @Qualifier for single exception',
    ],
  }),
  q({
    questionId: 'SB-QP-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to inject a specific bean based on a property in application.yml rather than hardcoding @Qualifier. How would you do it?',
    hint: 'Use **`@ConditionalOnProperty`** on each implementation bean — OR inject **`Map<String, PaymentGateway>`** and look up `@Value("${payment.provider}")` at runtime!',
    mentalModel:
      '`@Qualifier` requires a **compile-time constant string** (cannot write `@Qualifier("${payment.provider}")`!). Use `@ConditionalOnProperty` to register only the chosen bean at startup, or a `Map<String, Strategy>` for dynamic runtime selection!',
    answerMarkdown: [
      '- `@Qualifier` does **not** resolve `${...}` placeholders directly.',
      '- **Option 1 (Startup selection):** **`@ConditionalOnProperty(name = "payment.provider", havingValue = "stripe")`**.',
      '- **Option 2 (Runtime switching):** Inject **`Map<String, PaymentGateway>`** + `@Value("${payment.provider}")`.',
    ].join('\n'),
    codeSnippet: `@Component
@ConditionalOnProperty(name = "payment.provider", havingValue = "stripe", matchIfMissing = true)
class StripeGateway implements PaymentGateway {}

@Component
@ConditionalOnProperty(name = "payment.provider", havingValue = "razorpay")
class RazorpayGateway implements PaymentGateway {}`,
    rubric: [
      'Notes @Qualifier requires compile-time constant string',
      'Uses @ConditionalOnProperty or Map<String, Strategy> lookup',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-QP-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Between @Qualifier and @Primary, which takes higher precedence when resolving a bean?',
    hint: 'Explicit vs default!',
    mentalModel: '**`@Qualifier`** always overrides **`@Primary`**!',
    answerMarkdown: '**`@Qualifier`** always takes higher precedence than `@Primary`.',
    codeSnippet: `@Component @Primary class A implements Api {}
@Component("b")     class B implements Api {}
// Injects B:
MyService(@Qualifier("b") Api api) {}`,
    options: [
      { id: 'A', text: '@Primary' },
      { id: 'B', text: '@Qualifier' },
      { id: 'C', text: 'Whichever class is scanned first' },
      { id: 'D', text: 'Startup fails because both are present' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Qualifier beats @Primary'],
    tags: ['Spring Core', 'Qualifier', 'Primary', 'MCQ'],
  }),
  q({
    questionId: 'SB-QP-013',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if two beans of the same interface are both marked @Primary and a service injects the interface with no @Qualifier?',
    hint: 'Can Spring pick between two “primary” beans?',
    mentalModel: 'Spring throws **`NoUniqueBeanDefinitionException`** — only **one** `@Primary` bean is allowed per type.',
    answerMarkdown: 'Startup fails with **`NoUniqueBeanDefinitionException`**.',
    codeSnippet: `// Two @Primary beans of the same type -> NoUniqueBeanDefinitionException!`,
    options: [
      { id: 'A', text: 'Picks the first bean alphabetically' },
      { id: 'B', text: 'Throws NoUniqueBeanDefinitionException' },
      { id: 'C', text: 'Injects null' },
      { id: 'D', text: 'Picks the bean created last' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows multiple @Primary beans fail startup'],
    tags: ['Spring Core', 'Primary', 'MCQ'],
  }),
  q({
    questionId: 'SB-QP-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the main benefit of defining a custom annotation meta-annotated with @Qualifier instead of using @Qualifier("someName")?',
    hint: 'Strings vs annotations!',
    mentalModel: 'Custom qualifier annotations give **compile-time type safety, IDE refactoring support, and zero typo bugs**.',
    answerMarkdown: 'It provides **compile-time safety** and avoids typo-prone magic strings.',
    codeSnippet: `@Qualifier @interface WriterDb {}
// Safer than @Qualifier("writterDb") typo!`,
    options: [
      { id: 'A', text: 'Makes bean creation 10x faster' },
      { id: 'B', text: 'Provides compile-time safety and avoids typo-prone strings' },
      { id: 'C', text: 'Automatically enables @Transactional' },
      { id: 'D', text: 'Converts singleton beans to prototype scope' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands compile-time safety benefit of custom @Qualifier'],
    tags: ['Spring Core', 'Qualifier', 'MCQ'],
  }),
  q({
    questionId: 'SB-QP-015',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you place `@Qualifier("readerDb") private final DataSource ds;` on a class using Lombok @RequiredArgsConstructor WITHOUT configuring lombok.config?',
    hint: 'Does Lombok copy `@Qualifier` onto the generated constructor parameter by default?',
    mentalModel: 'By default, Lombok **drops `@Qualifier`** from the generated constructor parameter — causing **`NoUniqueBeanDefinitionException`** at startup!',
    answerMarkdown: 'Lombok **does not copy `@Qualifier` by default**, so startup may fail with `NoUniqueBeanDefinitionException`.',
    codeSnippet: `// Fix in lombok.config:
// lombok.copyableAnnotations += org.springframework.beans.factory.annotation.Qualifier`,
    options: [
      { id: 'A', text: 'Works identically to writing the constructor manually' },
      { id: 'B', text: 'Lombok omits @Qualifier on the generated constructor parameter by default' },
      { id: 'C', text: 'Causes a compile-time error in Lombok' },
      { id: 'D', text: 'Creates a prototype bean instead' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Lombok @Qualifier copyableAnnotations gotcha'],
    tags: ['Spring Core', 'Lombok', 'Qualifier', 'Trap', 'MCQ'],
  }),
];
