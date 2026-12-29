import type { Question } from '../types.js';

const TS = '2026-12-29T23:58:00.000Z';
const BATCH = 'SB-CND-15';
const CONCEPT = 'spring.spring-boot.conditional-annotations';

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
    tags: ['Spring Boot', 'Conditional', 'Auto-Configuration'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CONDITIONAL_ANNOTATIONS_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-CND-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are Spring Boot’s most important @ConditionalOn* annotations?',
    hint: 'Group them into **4 families**: **Class** (`OnClass`, `OnMissingClass`), **Bean** (`OnBean`, `OnMissingBean`), **Property** (`OnProperty`), and **Web / Environment** (`OnWebApplication`, `OnExpression`, `OnResource`)!',
    mentalModel:
      'Think of `@ConditionalOn*` as **`if` statements on your Spring beans** — evaluated during startup before a bean is ever registered!',
    answerMarkdown: [
      '- **Class conditions:** `@ConditionalOnClass`, `@ConditionalOnMissingClass`.',
      '- **Bean conditions:** `@ConditionalOnBean`, `@ConditionalOnMissingBean`.',
      '- **Property condition:** `@ConditionalOnProperty` *(most used in app code for feature flags!)*.',
      '- **Web / SpEL / Resource:** `@ConditionalOnWebApplication`, `@ConditionalOnNotWebApplication`, `@ConditionalOnExpression`, `@ConditionalOnResource`, `@ConditionalOnSingleCandidate`.',
    ].join('\n'),
    codeSnippet: `@Configuration
class CacheConfig {
    @Bean
    @ConditionalOnClass(RedisOperations.class)
    @ConditionalOnProperty(name = "cache.provider", havingValue = "redis", matchIfMissing = true)
    @ConditionalOnMissingBean(CacheClient.class)
    CacheClient redisCacheClient() {
        return new RedisCacheClient();
    }
}`,
    rubric: [
      'Groups Class, Bean, Property, and Web/SpEL conditions cleanly',
    ],
  }),
  q({
    questionId: 'SB-CND-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between @ConditionalOnProperty’s `matchIfMissing = true` vs `matchIfMissing = false`?',
    hint: '**`false` (DEFAULT)** = if the property is absent from `application.yml`, **skip the bean** (opt-in!). **`true`** = if the property is absent, **register the bean anyway** (opt-out / enabled by default!)!',
    mentalModel:
      'Super clean feature-flag pattern:\n- **Beta feature (default OFF):** `matchIfMissing = false` (default) → users must explicitly set `feature.x=true`.\n- **Standard feature (default ON):** `matchIfMissing = true` → active automatically unless someone explicitly sets `feature.x=false`!',
    answerMarkdown: [
      '- **`matchIfMissing = false` *(default)*:** Property **must be present** and match `havingValue` (opt-in feature flag).',
      '- **`matchIfMissing = true`:** Matches **even when property is omitted** (opt-out; disabled only when explicitly set to another value like `false`).',
    ].join('\n'),
    codeSnippet: `// Enabled by default unless app sets audit.enabled=false:
@Bean
@ConditionalOnProperty(name = "audit.enabled", havingValue = "true", matchIfMissing = true)
AuditLogger auditLogger() {
    return new AuditLogger();
}`,
    rubric: [
      'Contrasts opt-in (false default) vs opt-out (true) behavior',
    ],
  }),
  q({
    questionId: 'SB-CND-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@ConditionalOnClass` and `@ConditionalOnBean`?',
    hint: '**`@ConditionalOnClass`** checks if a **`.class` file exists on the classpath** (JAR present!). **`@ConditionalOnBean`** checks if a **Spring Bean instance is already registered** in the `ApplicationContext`!',
    mentalModel:
      'Think of **ingredient vs cooked meal**:\n- **`@ConditionalOnClass(DataSource.class)`:** “Is the JDBC library JAR in my Maven dependencies?”\n- **`@ConditionalOnBean(DataSource.class)`:** “Did someone actually register a `DataSource` bean in the Spring container?” *(Warning: `@ConditionalOnBean` is **sensitive to bean registration order** — use it primarily inside `@AutoConfiguration` classes, NOT ordinary user `@Configuration`!)*',
    answerMarkdown: [
      '- **`@ConditionalOnClass`:** Checks **classpath** presence (safe anywhere).',
      '- **`@ConditionalOnBean`:** Checks **registered beans** in the `ApplicationContext` (order-sensitive — recommended mainly in `@AutoConfiguration`!).',
    ].join('\n'),
    codeSnippet: `@AutoConfiguration(after = DataSourceAutoConfiguration.class)
@ConditionalOnClass(DataSource.class) // 1. JAR present on classpath?
@ConditionalOnBean(DataSource.class)  // 2. DataSource bean actually registered?
public class QueryMetricsAutoConfig {}`,
    rubric: [
      'Distinguishes classpath check vs context bean check and mentions ordering warning',
    ],
  }),
  q({
    questionId: 'SB-CND-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@Profile` and `@ConditionalOnProperty`?',
    hint: '**`@Profile("prod")`** checks **active environment profiles** (`spring.profiles.active`). **`@ConditionalOnProperty`** checks **ANY custom configuration key/value** (great for independent **feature toggles**!).',
    mentalModel:
      'Rule of thumb: use **`@Profile`** for **environment** differences (`dev` / `staging` / `prod`), and **`@ConditionalOnProperty`** for **feature toggles** (`payments.v2.enabled=true`) so you don’t end up with 20 combinatorial profiles!',
    answerMarkdown: [
      '- **`@Profile`:** Environment-level switching (`dev`, `qa`, `prod`). Internally implemented using **`@Conditional(ProfileCondition.class)`**!',
      '- **`@ConditionalOnProperty`:** Fine-grained toggle driven by any property in `application.yml` or env vars.',
    ].join('\n'),
    codeSnippet: `@Component @Profile("dev") class LocalMailSender implements MailSender {}

@Component
@ConditionalOnProperty(name = "checkout.v2.enabled", havingValue = "true")
class CheckoutV2Service {}`,
    rubric: [
      'Distinguishes environment profiles vs feature flags and notes @Profile uses @Conditional',
    ],
  }),
  q({
    questionId: 'SB-CND-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you write your own custom `@Conditional` annotation in Spring?',
    hint: 'Implement **`org.springframework.context.annotation.Condition`** (`boolean matches(ConditionContext ctx, AnnotatedTypeMetadata metadata)`) and wire it via **`@Conditional(MyCondition.class)`**!',
    mentalModel:
      'Every single `@ConditionalOn*` annotation in Spring Boot is built on this tiny **1-method interface `Condition`**!',
    answerMarkdown: [
      '- Implement **`Condition.matches(ConditionContext, AnnotatedTypeMetadata)`**.',
      '- Attach **`@Conditional(MyCondition.class)`** directly (or wrap in your own custom meta-annotation).',
    ].join('\n'),
    codeSnippet: `class LinuxOnlyCondition implements Condition {
    @Override
    public boolean matches(ConditionContext ctx, AnnotatedTypeMetadata metadata) {
        String os = ctx.getEnvironment().getProperty("os.name", "");
        return os.toLowerCase().contains("linux");
    }
}

@Bean
@Conditional(LinuxOnlyCondition.class)
NativeEpollTransport epollTransport() {
    return new NativeEpollTransport();
}`,
    rubric: [
      'Implements Condition.matches() and applies @Conditional',
    ],
  }),
  q({
    questionId: 'SB-CND-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `@ConditionalOnSingleCandidate` and when is it better than `@ConditionalOnBean`?',
    hint: 'Matches **ONLY when a bean exists AND there is a single unambiguous candidate** (either **exactly 1 bean**, OR **1 marked `@Primary`**)!',
    mentalModel:
      'If an app defines **2 `DataSource` beans** (writer + reader) and neither is `@Primary`, `@ConditionalOnBean(DataSource.class)` would match and then crash trying to inject `DataSource`! **`@ConditionalOnSingleCandidate`** safely backs off instead!',
    answerMarkdown: [
      '- Matches when the bean type exists **and** can be uniquely autowired (exactly 1 bean, or 1 `@Primary` bean).',
      '- Prevents startup `NoUniqueBeanDefinitionException` in multi-datasource / multi-broker apps.',
    ].join('\n'),
    codeSnippet: `@Bean
@ConditionalOnSingleCandidate(DataSource.class) // Safe even if 2 non-primary DataSources exist!
JdbcTemplate jdbcTemplate(DataSource ds) {
    return new JdbcTemplate(ds);
}`,
    rubric: [
      'Explains single-or-primary uniqueness check preventing NoUniqueBeanDefinitionException',
    ],
  }),
  q({
    questionId: 'SB-CND-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can you express an OR condition or a complex boolean condition in Spring Boot?',
    hint: 'Use **`@ConditionalOnExpression`** with SpEL for quick expressions — or extend **`AnyNestedCondition` (OR)** / **`NoneNestedCondition` (NOT)** for type-safe reusable conditions!',
    mentalModel:
      'Stacking two `@ConditionalOn*` annotations on the same class/method is always **AND**. For **OR** logic, extend `AnyNestedCondition`!',
    answerMarkdown: [
      '- **AND:** Stack multiple `@ConditionalOn*` annotations together.',
      '- **OR / NOT:** Extend **`AnyNestedCondition`** / **`NoneNestedCondition`**, or use **`@ConditionalOnExpression`** with SpEL.',
    ].join('\n'),
    codeSnippet: `// SpEL OR expression:
@Bean
@ConditionalOnExpression("\${feature.a:false} or \${feature.b:false}")
SharedProcessor sharedProcessor() { return new SharedProcessor(); }

// Type-safe OR using AnyNestedCondition:
class EitherFeatureEnabled extends AnyNestedCondition {
    EitherFeatureEnabled() { super(ConfigurationPhase.PARSE_CONFIGURATION); }
    @ConditionalOnProperty(name = "feature.a", havingValue = "true") static class OnA {}
    @ConditionalOnProperty(name = "feature.b", havingValue = "true") static class OnB {}
}`,
    rubric: [
      'Notes stacked annotations are AND; shows AnyNestedCondition or @ConditionalOnExpression for OR',
    ],
  }),
  q({
    questionId: 'SB-CND-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you use `@ConditionalOnMissingBean` on an `@Bean` method with NO type argument inside a class that has multiple implementations?',
    hint: 'By default, `@ConditionalOnMissingBean` infers the **method’s return type** — **always specify the interface type explicitly** if the method returns a concrete class!',
    mentalModel:
      'If your method returns `StripeGateway` instead of `PaymentGateway`, bare `@ConditionalOnMissingBean` only checks if a `StripeGateway` bean is missing — NOT if a `RazorpayGateway` bean already exists! Pass **`@ConditionalOnMissingBean(PaymentGateway.class)`** explicitly!',
    answerMarkdown: [
      '- Bare `@ConditionalOnMissingBean` checks the **exact return type** of the `@Bean` method.',
      '- Always pass the **interface class** explicitly: `@ConditionalOnMissingBean(PaymentGateway.class)`.',
    ].join('\n'),
    codeSnippet: `// Explicit interface prevents duplicate PaymentGateway implementations:
@Bean
@ConditionalOnMissingBean(PaymentGateway.class)
StripeGateway defaultGateway() { return new StripeGateway(); }`,
    rubric: [
      'Explains return-type inference and recommending explicit interface class',
    ],
  }),
  // Scenario-based (3)
  q({
    questionId: 'SB-CND-009',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You put `@ConditionalOnBean(ObjectMapper.class)` on a regular `@Configuration` class in your app, and it unpredictably skips registering your bean! Why?',
    hint: '**Ordering trap!** Regular user `@Configuration` classes are **NOT ordered like `@AutoConfiguration`** — Spring might evaluate your `@ConditionalOnBean` **before** `JacksonAutoConfiguration` registers `ObjectMapper`!',
    mentalModel:
      'One of Spring Boot’s most famous warnings directly from the Javadoc: **`@ConditionalOnBean` is safe inside `@AutoConfiguration` (ordered after user beans), NOT inside arbitrary user `@Configuration` classes!**',
    answerMarkdown: [
      '- **Cause:** `ObjectMapper` wasn’t registered yet when your user `@Configuration` condition was evaluated.',
      '- **Fix:** Use **`@AutoConfiguration(after = JacksonAutoConfiguration.class)`** or inject `ObjectProvider<ObjectMapper>` / remove the condition.',
    ].join('\n'),
    codeSnippet: `// Spring Boot rule:
// Prefer @ConditionalOnBean inside @AutoConfiguration(after = ...) ONLY!
// In user app code, simply inject ObjectMapper directly.`,
    rubric: [
      'Explains evaluation-order pitfall of @ConditionalOnBean in user @Configuration',
    ],
  }),
  q({
    questionId: 'SB-CND-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to disable a Kafka consumer bean during integration tests or local dev via a single YAML toggle. Which annotation is cleanest?',
    hint: '**`@ConditionalOnProperty(name = "kafka.consumer.enabled", havingValue = "true", matchIfMissing = true)`**!',
    mentalModel:
      'Zero code changes across environments — prod runs Kafka normally (even without setting the flag!), while `application-test.yml` simply sets `kafka.consumer.enabled: false`!',
    answerMarkdown: [
      '- Use `@ConditionalOnProperty(name = "kafka.consumer.enabled", havingValue = "true", matchIfMissing = true)`.',
      '- Set `kafka.consumer.enabled: false` in `application-test.yml`.',
    ].join('\n'),
    codeSnippet: `@Component
@ConditionalOnProperty(name = "kafka.consumer.enabled", havingValue = "true", matchIfMissing = true)
class OrderKafkaConsumer { /* ... */ }`,
    rubric: [
      'Uses @ConditionalOnProperty with matchIfMissing = true',
    ],
  }),
  q({
    questionId: 'SB-CND-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A class annotated with `@ConditionalOnMissingClass("com.redis.RedisClient")` fails to avoid loading a missing class if you reference it in the `@Bean` return type. Why?',
    hint: 'Always use **`name = "..."` String** on `@ConditionalOnMissingClass` and avoid directly referencing the missing type in the same class signature (split into a nested `@Configuration` class)!',
    mentalModel:
      'JVM class verification can fail with `NoClassDefFoundError` if a method signature directly references an absent optional class — isolate optional dependencies inside a guarded static nested class!',
    answerMarkdown: [
      '- Use **`@ConditionalOnMissingClass("...")`** (takes String, never `Class<?>` literal!).',
      '- Keep optional-JAR references isolated inside a separate guarded `@Configuration` class.',
    ].join('\n'),
    codeSnippet: `@AutoConfiguration
@ConditionalOnMissingClass("redis.clients.jedis.Jedis")
public class InMemoryFallbackAutoConfig { /* No Jedis import anywhere here! */ }`,
    rubric: [
      'Explains why @ConditionalOnMissingClass takes String names and avoids importing missing types',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-CND-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the default value of `matchIfMissing` on `@ConditionalOnProperty`?',
    hint: 'Opt-in or opt-out by default?',
    mentalModel: 'By default **`matchIfMissing = false`** — the property must exist and match `havingValue`.',
    answerMarkdown: '**`false`** (property must be present to match).',
    codeSnippet: `@ConditionalOnProperty(name = "feat.x", havingValue = "true") // matchIfMissing = false!`,
    options: [
      { id: 'A', text: 'true' },
      { id: 'B', text: 'false' },
      { id: 'C', text: 'Depends on active profile' },
      { id: 'D', text: 'null' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows matchIfMissing defaults to false'],
    tags: ['Spring Boot', 'Conditional', 'MCQ'],
  }),
  q({
    questionId: 'SB-CND-013',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation checks whether a bean is uniquely autowirable (either 1 bean exists, or 1 is marked @Primary)?',
    hint: 'Single... candidate!',
    mentalModel: '**`@ConditionalOnSingleCandidate`** prevents `NoUniqueBeanDefinitionException` when multiple beans exist without `@Primary`.',
    answerMarkdown: '**`@ConditionalOnSingleCandidate`**.',
    codeSnippet: `@Bean @ConditionalOnSingleCandidate(DataSource.class) JdbcTemplate tpl(DataSource ds) { ... }`,
    options: [
      { id: 'A', text: '@ConditionalOnBean' },
      { id: 'B', text: '@ConditionalOnSingleCandidate' },
      { id: 'C', text: '@ConditionalOnClass' },
      { id: 'D', text: '@ConditionalOnMissingBean' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @ConditionalOnSingleCandidate'],
    tags: ['Spring Boot', 'Conditional', 'MCQ'],
  }),
  q({
    questionId: 'SB-CND-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'When you stack two `@ConditionalOn*` annotations on the same `@Bean` method, how are they combined?',
    hint: 'Boolean AND or OR?',
    mentalModel: 'Multiple conditional annotations on one declaration are combined with **logical AND** (all must match).',
    answerMarkdown: '**Logical AND** — every condition must match.',
    codeSnippet: `@ConditionalOnClass(Foo.class)
@ConditionalOnProperty("foo.enabled") // BOTH must be true!`,
    options: [
      { id: 'A', text: 'Logical OR' },
      { id: 'B', text: 'Logical AND' },
      { id: 'C', text: 'Only the last annotation is evaluated' },
      { id: 'D', text: 'Throws compile error' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows stacked conditions use logical AND'],
    tags: ['Spring Boot', 'Conditional', 'MCQ'],
  }),
  q({
    questionId: 'SB-CND-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which interface do you implement to create a completely custom `@Conditional` rule?',
    hint: 'Single `matches(...)` method!',
    mentalModel: 'Implement **`org.springframework.context.annotation.Condition`** (`matches(ConditionContext, AnnotatedTypeMetadata)`).',
    answerMarkdown: '**`Condition`**.',
    codeSnippet: `class CustomCondition implements Condition {
    public boolean matches(ConditionContext ctx, AnnotatedTypeMetadata md) { return true; }
}`,
    options: [
      { id: 'A', text: 'BeanPostProcessor' },
      { id: 'B', text: 'Condition' },
      { id: 'C', text: 'Predicate<BeanDefinition>' },
      { id: 'D', text: 'ConditionalFilter' },
    ],
    correctAnswers: ['B'],
    rubric: ['Names Condition interface'],
    tags: ['Spring Boot', 'Conditional', 'MCQ'],
  }),
];
