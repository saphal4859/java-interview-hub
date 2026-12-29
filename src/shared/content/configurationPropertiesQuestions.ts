import type { Question } from '../types.js';

const TS = '2026-12-30T00:01:00.000Z';
const BATCH = 'SB-CP-15';
const CONCEPT = 'spring.spring-boot.configuration-properties';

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
    groupName: 'Spring Boot',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Boot', '@ConfigurationProperties', 'Validation'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CONFIGURATION_PROPERTIES_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-CP-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `@ConfigurationProperties` in Spring Boot, and why is it better than scattered `@Value` annotations?',
    hint: '**Type-safe, grouped, validated, immutable (Java `record`!) binding** of an entire YAML prefix (`payment.*`) — vs scattered `@Value` strings with **no JSR-303 validation, no relaxed binding, and no nested lists/maps**!',
    mentalModel:
      'Think of `@Value` as grabbing 10 loose sticky notes scattered across 5 classes, whereas **`@ConfigurationProperties(prefix = "payment")`** gives you **one clean, validated, immutable Java `record`** representing the entire `payment.*` config block!',
    answerMarkdown: [
      '| Feature | `@ConfigurationProperties` | `@Value` |',
      '| --- | --- | --- |',
      '| **Grouped / Nested objects** | **Yes** (objects, `List`, `Map`, `Duration`) | No (flat single value) |',
      '| **Relaxed binding** | **Yes** (`max-retries` / `MAX_RETRIES`) | Limited |',
      '| **Validation (`@Validated`)** | **Yes** (JSR-303 `@NotBlank`, `@Min`) | No |',
      '| **Immutable Java `record`** | **Yes** (constructor binding!) | No |',
      '| **SpEL expressions (`#{...}`)** | No | **Yes** |',
    ].join('\n'),
    codeSnippet: `@ConfigurationProperties(prefix = "payment")
@Validated // Validates on startup — fails fast if misconfigured!
public record PaymentProperties(
    @NotBlank String baseUrl,
    @Min(1) int maxRetries,
    @NotNull Duration timeout
) {}

// YAML:
// payment:
//   base-url: https://api.stripe.com
//   max-retries: 3
//   timeout: 5s  <-- Auto-converted to java.time.Duration!`,
    rubric: [
      'Contrasts @ConfigurationProperties vs @Value across nesting, relaxed binding, validation, immutability, and SpEL',
    ],
  }),
  q({
    questionId: 'SB-CP-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you register a `@ConfigurationProperties` class/record as a Spring Bean?',
    hint: '**3 ways:** **(1) `@ConfigurationPropertiesScan`** on `@SpringBootApplication` *(cleanest in Boot 3!)*, **(2) `@EnableConfigurationProperties(PaymentProps.class)`**, or **(3) `@Component`** *(mutable classes only — NOT Java `record`s!)*',
    mentalModel:
      'In Spring Boot 3, adding **`@ConfigurationPropertiesScan`** to your main class automatically discovers every `@ConfigurationProperties` record in your packages — zero boilerplate!',
    answerMarkdown: [
      '- **1. *(Cleanest for records)* `@ConfigurationPropertiesScan`** on `@SpringBootApplication`.',
      '- **2. `@EnableConfigurationProperties(PaymentProps.class)`** on a `@Configuration` class.',
      '- **3. `@Component`** (works for classic mutable getter/setter classes only; **cannot** use `@Component` on Java `record`s without constructor binding rules!).',
    ].join('\n'),
    codeSnippet: `@SpringBootApplication
@ConfigurationPropertiesScan // Auto-registers all @ConfigurationProperties records!
public class OrderApp {}`,
    rubric: [
      'Names @ConfigurationPropertiesScan, @EnableConfigurationProperties, and @Component',
    ],
  }),
  q({
    questionId: 'SB-CP-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you make `@ConfigurationProperties` validate values at startup and fail fast if invalid?',
    hint: 'Add **`spring-boot-starter-validation`**, annotate the class/record with **`@Validated`**, and put Jakarta constraints (`@NotBlank`, `@Min`, `@Max`, `@NotNull`, **`@Valid`** on nested objects!) on its fields!',
    mentalModel:
      'Catching `timeout = -5` or missing `api-key` during **startup** (before K8s sends a single user request!) prevents hours of production debugging!',
    answerMarkdown: [
      '- Include **`spring-boot-starter-validation`** dependency.',
      '- Annotate the `@ConfigurationProperties` class/record with **`@Validated`**.',
      '- Add `@NotBlank`, `@Min`, `@Max`, `@NotNull` — and **`@Valid`** on nested sub-objects (otherwise nested fields are NOT validated!).',
    ].join('\n'),
    codeSnippet: `@ConfigurationProperties(prefix = "mail")
@Validated
public record MailProperties(
    @NotBlank String host,
    @Min(1) @Max(65535) int port,
    @Valid RetryConfig retry // @Valid REQUIRED to cascade into nested record!
) {
    public record RetryConfig(@Min(0) int attempts, @NotNull Duration backoff) {}
}`,
    rubric: [
      'Uses @Validated + Jakarta constraints + @Valid for nested objects',
    ],
  }),
  q({
    questionId: 'SB-CP-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Boot handle `Duration` and `DataSize` conversion in `@ConfigurationProperties`?',
    hint: 'Built-in automatic conversion! **`5s` → `Duration.ofSeconds(5)`**, **`250ms` → `Duration.ofMillis(250)`**, **`10MB` → `DataSize.ofMegabytes(10)`**!',
    mentalModel:
      'Stop naming properties `timeoutMs` or `maxSizeBytes` with magic numbers! Use **`Duration`** (`5s`, `2m`) and **`DataSize`** (`10MB`, `512KB`) so YAML is self-documenting and impossible to misread!',
    answerMarkdown: [
      '- **`Duration`:** Supports `ns`, `us`, `ms`, `s`, `m`, `h`, `d` (e.g., `timeout: 5s`).',
      '- **`DataSize`:** Supports `B`, `KB`, `MB`, `GB`, `TB` (e.g., `max-upload: 10MB`).',
    ].join('\n'),
    codeSnippet: `@ConfigurationProperties(prefix = "upload")
public record UploadProps(Duration connectTimeout, DataSize maxFileSize) {}
// YAML:
// upload:
//   connect-timeout: 3s
//   max-file-size: 10MB`,
    rubric: [
      'Shows Duration and DataSize auto-conversion',
    ],
  }),
  q({
    questionId: 'SB-CP-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle default values in an immutable Java `record` used with `@ConfigurationProperties`?',
    hint: 'Use **`@DefaultValue("3")`** directly on the record component (or a compact constructor setting defaults if `null`)!',
    mentalModel:
      'With plain classes, you just wrote `private int maxRetries = 3;`. With immutable Java `record`s, **`@DefaultValue("3")`** gives you clean, declarative defaults right in the record signature!',
    answerMarkdown: [
      '- Use **`@DefaultValue("...")`** from `org.springframework.boot.context.properties.bind.DefaultValue`.',
      '- Also supports nested defaults (`@DefaultValue`).',
    ].join('\n'),
    codeSnippet: `@ConfigurationProperties(prefix = "client")
public record ClientProps(
    @DefaultValue("https://api.example.com") String url,
    @DefaultValue("3") int maxRetries,
    @DefaultValue("5s") Duration timeout
) {}`,
    rubric: [
      'Uses @DefaultValue on record components',
    ],
  }),
  q({
    questionId: 'SB-CP-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `spring-boot-configuration-processor`?',
    hint: 'An optional compile-time annotation processor that generates **`META-INF/spring-configuration-metadata.json`** — giving your team **IDE autocomplete, hover descriptions, and typo warnings** inside `application.yml`!',
    mentalModel:
      'Add it as `<optional>true</optional>` in Maven and every teammate gets IntelliJ autocomplete for your custom `payment.*` YAML keys automatically!',
    answerMarkdown: [
      '- Generates `META-INF/spring-configuration-metadata.json` at compile time from `@ConfigurationProperties` Javadoc & fields.',
      '- Powers **IDE autocomplete and documentation** in `application.yml` / `.properties`.',
    ].join('\n'),
    codeSnippet: `// Record Javadoc becomes IDE hover tooltip in application.yml!
@ConfigurationProperties(prefix = "payment")
public record PaymentProps(
    /** Maximum retry attempts for transient gateway errors. */
    @DefaultValue("3") int maxRetries
) {}`,
    rubric: [
      'Explains compile-time generation of spring-configuration-metadata.json for IDE autocomplete',
    ],
  }),
  q({
    questionId: 'SB-CP-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When should you STILL use `@Value` instead of `@ConfigurationProperties`?',
    hint: 'For **1 single quick property** or when you need a **SpEL expression (`#{...}`)** (which `@ConfigurationProperties` does NOT evaluate)!',
    mentalModel:
      'Don’t create a full `@ConfigurationProperties` record just for one `@Value("${app.version}")`! Use `@ConfigurationProperties` whenever you have **2+ related settings**, nested objects, lists/maps, or validation.',
    answerMarkdown: [
      '- Single isolated property (`@Value("${spring.application.name}")`).',
      '- **SpEL expressions** (`@Value("#{24 * 60 * 60}")`) — not supported in `@ConfigurationProperties`.',
    ].join('\n'),
    codeSnippet: `@Value("\${spring.application.name}")
private String appName; // Fine for 1 standalone property!

@Value("#{T(java.lang.Runtime).getRuntime().availableProcessors() * 2}")
private int workerCount; // SpEL — only @Value supports this!`,
    rubric: [
      'Notes single standalone property and SpEL expressions',
    ],
  }),
  q({
    questionId: 'SB-CP-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `@ConfigurationProperties` bind `List` and `Map` values from YAML?',
    hint: 'Directly and natively — no manual string splitting! Just declare `List<String>` or `Map<String, EndpointConfig>` on your record!',
    mentalModel:
      'You can even bind a **`Map<String, DownstreamService>`** where each key is a service name (`payments`, `inventory`) and each value is a typed nested record (`url`, `timeout`, `retries`)!',
    answerMarkdown: [
      '- Natively binds YAML sequences to `List<T>` and mappings to `Map<String, T>` (including nested objects).',
    ].join('\n'),
    codeSnippet: `@ConfigurationProperties(prefix = "clients")
public record ClientsProps(Map<String, ServiceEndpoint> services) {
    public record ServiceEndpoint(String url, Duration timeout) {}
}
// YAML:
// clients:
//   services:
//     payments:  { url: https://pay.internal, timeout: 3s }
//     inventory: { url: https://inv.internal, timeout: 2s }`,
    rubric: [
      'Shows typed List<T> and Map<String, Record> binding',
    ],
  }),
  // Scenario-based (3)
  q({
    questionId: 'SB-CP-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You added `@NotBlank` to a field inside `@ConfigurationProperties`, left it blank in YAML, and the app started cleanly without failing! Why?',
    hint: '**2 classic causes:** **(1) Forgot `@Validated`** on the `@ConfigurationProperties` class/record, OR **(2) Missing `spring-boot-starter-validation`** on the classpath!',
    mentalModel:
      'Without `@Validated`, Jakarta constraint annotations are silently ignored!',
    answerMarkdown: [
      '- **Cause 1:** Missing **`@Validated`** on the `@ConfigurationProperties` class/record.',
      '- **Cause 2:** Missing `spring-boot-starter-validation` dependency.',
      '- **Cause 3:** Nested object missing **`@Valid`**.',
    ].join('\n'),
    codeSnippet: `@ConfigurationProperties(prefix = "stripe")
@Validated // REQUIRED to trigger @NotBlank on startup!
public record StripeProps(@NotBlank String apiKey) {}`,
    rubric: [
      'Checks @Validated, validation starter, and @Valid for nested objects',
    ],
  }),
  q({
    questionId: 'SB-CP-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You wrote a `@ConfigurationProperties` class with nested field `Retry retry`, put `@Min(1)` on `retry.attempts`, and invalid value `-1` slipped through! Why?',
    hint: '**Forgot `@Valid` on the nested `retry` field!** Bean Validation does **NOT cascade** into nested objects unless you add **`@Valid`**!',
    mentalModel:
      'Same exact rule as REST DTO validation — `@Validated` on the root class + `@Valid` on every nested object!',
    answerMarkdown: [
      '- Add **`@Valid`** to the nested `retry` component/field so Bean Validation cascades into it.',
    ].join('\n'),
    codeSnippet: `@ConfigurationProperties(prefix = "http")
@Validated
public record HttpProps(@Valid Retry retry) { // @Valid REQUIRED!
    public record Retry(@Min(1) int attempts) {}
}`,
    rubric: [
      'Identifies missing @Valid for nested validation cascade',
    ],
  }),
  q({
    questionId: 'SB-CP-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You accidentally put `@ConfigurationProperties(prefix = "app")` on a class with `String url` and `application.yml` has `app.urll` (typo!). How can Spring Boot catch unknown/typo properties?',
    hint: 'Set **`ignoreUnknownFields = false`** on `@ConfigurationProperties` — startup immediately fails with **`BindValidationException` / `UnboundConfigurationPropertiesException`**!',
    mentalModel:
      'By default `ignoreUnknownFields = true`, so typos silently fall back to defaults! Setting `false` fails fast on unknown keys!',
    answerMarkdown: [
      '- Set **`@ConfigurationProperties(prefix = "app", ignoreUnknownFields = false)`** to reject typoed or unknown keys at startup.',
    ].join('\n'),
    codeSnippet: `@ConfigurationProperties(prefix = "app", ignoreUnknownFields = false)
public record AppProps(String url) {}
// app.urll=... in YAML -> fails startup immediately!`,
    rubric: [
      'Uses ignoreUnknownFields = false to catch YAML typos',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-CP-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation automatically discovers and registers `@ConfigurationProperties` Java `record`s across your packages in Spring Boot 3?',
    hint: 'Placed on `@SpringBootApplication`!',
    mentalModel: '**`@ConfigurationPropertiesScan`** scans and registers all `@ConfigurationProperties` classes/records.',
    answerMarkdown: '**`@ConfigurationPropertiesScan`**.',
    codeSnippet: `@SpringBootApplication @ConfigurationPropertiesScan public class App {}`,
    options: [
      { id: 'A', text: '@ComponentScan' },
      { id: 'B', text: '@ConfigurationPropertiesScan' },
      { id: 'C', text: '@EnableValueBinding' },
      { id: 'D', text: '@PropertyScan' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @ConfigurationPropertiesScan'],
    tags: ['Spring Boot', 'ConfigurationProperties', 'MCQ'],
  }),
  q({
    questionId: 'SB-CP-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which feature is supported by `@Value` but NOT by `@ConfigurationProperties`?',
    hint: '`#{...}` expressions!',
    mentalModel: '`@Value` supports **SpEL expressions (`#{...}`)**; `@ConfigurationProperties` focuses on type-safe structured binding.',
    answerMarkdown: '**SpEL expressions (`#{...}`)**.',
    codeSnippet: `@Value("#{10 * 60}") int seconds; // SpEL: @Value only!`,
    options: [
      { id: 'A', text: 'Nested object binding' },
      { id: 'B', text: 'Relaxed binding' },
      { id: 'C', text: 'SpEL expressions (#{...})' },
      { id: 'D', text: 'JSR-303 validation' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows SpEL is exclusive to @Value'],
    tags: ['Spring Boot', 'ConfigurationProperties', 'Value', 'MCQ'],
  }),
  q({
    questionId: 'SB-CP-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'To fail startup when a `@NotBlank` field inside a `@ConfigurationProperties` record is blank, which annotation must be added to the record?',
    hint: 'Spring’s validation trigger!',
    mentalModel: 'Add **`@Validated`** on the `@ConfigurationProperties` record/class.',
    answerMarkdown: '**`@Validated`**.',
    codeSnippet: `@ConfigurationProperties(prefix = "api") @Validated public record ApiProps(@NotBlank String key) {}`,
    options: [
      { id: 'A', text: '@Check' },
      { id: 'B', text: '@Validated' },
      { id: 'C', text: '@Strict' },
      { id: 'D', text: '@Required' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Validated triggers startup validation'],
    tags: ['Spring Boot', 'Validation', 'MCQ'],
  }),
  q({
    questionId: 'SB-CP-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does `timeout: 5s` in `application.yml` bind to automatically in a `@ConfigurationProperties` record field of type `java.time.Duration`?',
    hint: 'Built-in Spring Boot converter!',
    mentalModel: 'Automatically converts to **`Duration.ofSeconds(5)`**.',
    answerMarkdown: '**`Duration.ofSeconds(5)`**.',
    codeSnippet: `// timeout: 5s -> Duration.ofSeconds(5)`,
    options: [
      { id: 'A', text: 'Throws BindException' },
      { id: 'B', text: 'Duration.ofSeconds(5)' },
      { id: 'C', text: 'Duration.ofMillis(5)' },
      { id: 'D', text: 'String "5s"' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows built-in Duration conversion'],
    tags: ['Spring Boot', 'ConfigurationProperties', 'MCQ'],
  }),
];
