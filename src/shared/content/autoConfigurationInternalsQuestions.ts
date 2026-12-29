import type { Question } from '../types.js';

const TS = '2026-12-29T23:55:00.000Z';
const BATCH = 'SB-AC-16';
const CONCEPT = 'spring.spring-boot.auto-configuration-internals';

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
    tags: ['Spring Boot', 'Auto-Configuration', 'Internals'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const AUTO_CONFIGURATION_INTERNALS_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-AC-001',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Boot Auto-Configuration work internally?',
    hint: '**`@EnableAutoConfiguration`** → **`AutoConfigurationImportSelector`** → reads **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** (Spring Boot 3!) → filters each candidate via **`@ConditionalOn*`** annotations → registers only matching beans!',
    mentalModel:
      'Think of Spring Boot Auto-Configuration as a **smart butler checking what’s in your kitchen**:\n1. You put `@SpringBootApplication` on your main class (which includes **`@EnableAutoConfiguration`**).\n2. **`AutoConfigurationImportSelector`** reads a plain text list of auto-config classes from **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** in every JAR on your classpath (Spring Boot **2.7+ / 3.x** replaced the old `spring.factories` file!).\n3. Each auto-config class is guarded by **`@ConditionalOnClass`**, **`@ConditionalOnMissingBean`**, and **`@ConditionalOnProperty`**.\n4. Spring evaluates every condition (using fast bytecode/metadata checks) and **registers ONLY the beans that fit your classpath AND that you haven’t already defined yourself!**',
    answerMarkdown: [
      '- **1. Trigger:** `@SpringBootApplication` includes **`@EnableAutoConfiguration`**.',
      '- **2. Discovery (Boot 2.7+ / 3.x):** `AutoConfigurationImportSelector` reads `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` across all JARs.',
      '- **3. Filtering:** Evaluates `@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`, `@ConditionalOnWebApplication`, etc.',
      '- **4. Back-off:** If you define your own bean (e.g., custom `ObjectMapper` or `DataSource`), `@ConditionalOnMissingBean` steps aside cleanly.',
    ].join('\n'),
    codeSnippet: `// Example auto-configuration class (same pattern used inside Spring Boot JARs!):
@AutoConfiguration
@ConditionalOnClass(DataSource.class)       // Only if JDBC/DataSource is on classpath!
@ConditionalOnProperty(prefix = "spring.datasource", name = "url")
public class CustomDataSourceAutoConfig {

    @Bean
    @ConditionalOnMissingBean(DataSource.class) // Backs off if user defines their own DataSource!
    DataSource dataSource() {
        return DataSourceBuilder.create().build();
    }
}
// Registered in:
// src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
//   com.acme.CustomDataSourceAutoConfig`,
    rubric: [
      'Names @EnableAutoConfiguration and AutoConfigurationImportSelector',
      'Mentions AutoConfiguration.imports (Boot 2.7+/3.x) vs legacy spring.factories',
      'Explains @ConditionalOn* filtering and @ConditionalOnMissingBean back-off',
    ],
  }),
  q({
    questionId: 'SB-AC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What changed between Spring Boot 2.x and Spring Boot 3.x for registering auto-configuration classes?',
    hint: '**`META-INF/spring.factories`** was **deprecated/removed** for auto-configuration and replaced by **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** (plus `@AutoConfiguration` annotation)!',
    mentalModel:
      'In **Spring Boot 2.x**, JARs listed auto-configs under `EnableAutoConfiguration=` in `META-INF/spring.factories`. **Spring Boot 2.7 deprecated it and Boot 3.0 removed it**, moving to the dedicated, cleaner one-class-per-line file: **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** (and preferring **`@AutoConfiguration`** over plain `@Configuration` with `proxyBeanMethods = false` built in!).',
    answerMarkdown: [
      '- **Boot ≤ 2.6:** `META-INF/spring.factories` (`org.springframework.boot.autoconfigure.EnableAutoConfiguration=...`).',
      '- **Boot 2.7+ / 3.x:** **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** (one FQCN per line) + **`@AutoConfiguration`** annotation.',
    ].join('\n'),
    codeSnippet: `// Spring Boot 3.x file:
// META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
//   com.acme.logging.LoggingAutoConfiguration
//   com.acme.metrics.MetricsAutoConfiguration`,
    rubric: [
      'Contrasts spring.factories vs AutoConfiguration.imports and @AutoConfiguration',
    ],
  }),
  q({
    questionId: 'SB-AC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you see which auto-configurations matched and which were skipped (and WHY) when your Spring Boot app starts?',
    hint: 'Pass **`--debug`** (or set **`logging.level.org.springframework.boot.autoconfigure=DEBUG`**) to print the **ConditionEvaluationReport** — or hit **`/actuator/conditions`**!',
    mentalModel:
      'Never guess why a bean wasn’t created! Running with `--debug` prints two exact lists: **Positive matches** (auto-configs that ran & why) and **Negative matches** (auto-configs skipped & the exact failing condition, like *“did not find required class `RedisOperations`”*)!',
    answerMarkdown: [
      '- **1. CLI flag:** `java -jar app.jar --debug`',
      '- **2. Property:** `debug=true` in `application.properties`',
      '- **3. Runtime HTTP:** `/actuator/conditions` endpoint',
    ].join('\n'),
    codeSnippet: `# application.properties (local debugging only!)
debug=true
# Prints ConditionEvaluationReport:
#   Positive matches:
#     DataSourceAutoConfiguration matched (@ConditionalOnClass found DataSource)
#   Negative matches:
#     RedisAutoConfiguration did not match (missing RedisOperations)`,
    rubric: [
      'Mentions --debug / debug=true ConditionEvaluationReport and /actuator/conditions',
    ],
  }),
  q({
    questionId: 'SB-AC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you exclude a specific auto-configuration class (e.g., DataSourceAutoConfiguration) in Spring Boot?',
    hint: 'Use **`@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)`** OR property **`spring.autoconfigure.exclude=...`**!',
    mentalModel:
      'Super common when your service has `spring-boot-starter-data-jpa` transitively on the classpath, or starts without a DB in a specific environment!',
    answerMarkdown: [
      '- **In code:** `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)`.',
      '- **In config:** `spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration` (great for profile-specific disables!).',
    ].join('\n'),
    codeSnippet: `// Option 1: Annotation
@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)
class StatelessApp {}

// Option 2: application.yml (can vary per profile!)
// spring:
//   autoconfigure:
//     exclude: org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration`,
    rubric: [
      'Shows both annotation exclude and spring.autoconfigure.exclude property',
    ],
  }),
  q({
    questionId: 'SB-AC-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does user-defined configuration ALWAYS override Spring Boot auto-configuration?',
    hint: '**Strict registration order + `@ConditionalOnMissingBean`!** Spring processes **your `@Configuration` / `@ComponentScan` beans FIRST**, and evaluates auto-configurations **AFTER** — so `@ConditionalOnMissingBean` sees your bean and **backs off automatically**!',
    mentalModel:
      'That’s Spring Boot’s famous **“opinionated, yet non-intrusive”** promise: if you define your own `ObjectMapper` bean, Spring Boot detects it before running `JacksonAutoConfiguration` and quietly steps aside!',
    answerMarkdown: [
      '- Spring Boot evaluates **user-defined beans BEFORE auto-configuration classes** (`DeferredImportSelector`).',
      '- Auto-configuration beans are guarded by **`@ConditionalOnMissingBean`**, so they register **only if you haven’t already defined one**.',
    ].join('\n'),
    codeSnippet: `@Configuration
class MyJacksonConfig {
    @Bean
    ObjectMapper customObjectMapper() {
        // Because user beans register FIRST, JacksonAutoConfiguration backs off!
        return new ObjectMapper().registerModule(new JavaTimeModule());
    }
}`,
    rubric: [
      'Explains DeferredImportSelector ordering and @ConditionalOnMissingBean back-off',
    ],
  }),
  q({
    questionId: 'SB-AC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is `@AutoConfiguration` preferred over plain `@Configuration` for Spring Boot 3 auto-configuration classes?',
    hint: '`@AutoConfiguration` defaults **`proxyBeanMethods = false`** (faster startup!), **automatically orders** via `before` / `after` attributes, and is clearly **separated from regular `@ComponentScan`**!',
    mentalModel:
      'In Boot 2.7+, `@AutoConfiguration` gives you explicit `after = DataSourceAutoConfiguration.class` ordering without messy `@AutoConfigureAfter` boilerplate, AND avoids accidentally scanning auto-config classes as normal `@Component`s!',
    answerMarkdown: [
      '- Defaults to **`proxyBeanMethods = false`** (faster startup, lower memory).',
      '- Built-in **`before` / `after` / `beforeName` / `afterName`** ordering attributes.',
      '- Designed specifically to live in `AutoConfiguration.imports` (never in component-scan packages).',
    ].join('\n'),
    codeSnippet: `@AutoConfiguration(after = DataSourceAutoConfiguration.class)
@ConditionalOnBean(DataSource.class)
public class MyJpaExtrasAutoConfiguration { /* ... */ }`,
    rubric: [
      'Mentions proxyBeanMethods=false and built-in before/after ordering',
    ],
  }),
  q({
    questionId: 'SB-AC-007',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Boot speed up auto-configuration condition evaluation at startup?',
    hint: 'By generating **`spring-autoconfigure-metadata.properties`** at build time (filtering out non-matching classes **without loading them via reflection!**) and using **ASM bytecode inspection**!',
    mentalModel:
      'With 150+ auto-configuration classes on the classpath, loading every class with `Class.forName()` would be super slow! Spring Boot’s annotation processor generates `META-INF/spring-autoconfigure-metadata.properties` so `FilteringSpringBootCondition` can discard irrelevant configs (like Kafka or MongoDB when absent) **using pure string checks before touching classloaders**!',
    answerMarkdown: [
      '- **`spring-autoconfigure-metadata.properties`:** Pre-computed conditions generated at compile time allow instant string-based filtering before classloading.',
      '- **ASM metadata reading:** Inspects annotations without loading full classes into the JVM.',
      '- **Cached evaluation:** `AutoConfigurationImportSelector` filters candidates in parallel before creating `BeanDefinition`s.',
    ].join('\n'),
    codeSnippet: `// Example entry in META-INF/spring-autoconfigure-metadata.properties:
// org.springframework.boot.autoconfigure.kafka.KafkaAutoConfiguration.ConditionalOnClass=
//   org.springframework.kafka.core.KafkaTemplate
// -> Skipped immediately if KafkaTemplate is NOT on classpath!`,
    rubric: [
      'Mentions spring-autoconfigure-metadata.properties and avoiding eager classloading',
    ],
  }),
  q({
    questionId: 'SB-AC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@ComponentScan` and `@EnableAutoConfiguration`?',
    hint: '**`@ComponentScan`** finds **YOUR beans** in your app packages. **`@EnableAutoConfiguration`** finds **Spring Boot / starter infrastructure beans** listed in `AutoConfiguration.imports`!',
    mentalModel:
      'They scan completely different places: `@ComponentScan` walks *your* packages (`com.acme.*`) for `@Service`/`@Repository`/`@RestController`. `@EnableAutoConfiguration` reads `AutoConfiguration.imports` across *all dependency JARs* for infrastructure (`DataSource`, `ObjectMapper`, `Tomcat`, `RedisTemplate`)!',
    answerMarkdown: [
      '- **`@ComponentScan`:** Scans your application packages for `@Component`, `@Service`, `@Repository`, `@Controller`, `@Configuration`.',
      '- **`@EnableAutoConfiguration`:** Loads conditional infrastructure configurations from JAR `AutoConfiguration.imports` files.',
    ].join('\n'),
    codeSnippet: `// @SpringBootApplication combines BOTH:
//   @ComponentScan             -> discovers YOUR classes (OrderService, OrderController)
//   @EnableAutoConfiguration   -> discovers Boot's infrastructure (Tomcat, Jackson, HikariCP)`,
    rubric: [
      'Contrasts user-package scanning vs JAR AutoConfiguration.imports loading',
    ],
  }),
  // Scenario-based (4)
  q({
    questionId: 'SB-AC-009',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You wrote a custom auto-configuration class inside your starter library, placed it in a package scanned by the app, AND listed it in AutoConfiguration.imports — and now `@ConditionalOnMissingBean` fails to back off! Why?',
    hint: '**Auto-configuration classes must NOT be picked up by `@ComponentScan`!** If `@ComponentScan` registers it early (as a normal `@Configuration` bean), it runs **before user beans** instead of as a deferred auto-config!',
    mentalModel:
      'Never put a custom auto-config class in a package scanned by the consuming app — keep it in its own dedicated package (e.g., `com.acme.starter.autoconfigure`) and list it **only** in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`!',
    answerMarkdown: [
      '- **Cause:** `@ComponentScan` registered the auto-config **too early** (with normal user beans), breaking deferred ordering for `@ConditionalOnMissingBean`.',
      '- **Fix:** Move auto-config classes to a **separate package** outside `@ComponentScan` and register them **only** in `AutoConfiguration.imports`.',
    ].join('\n'),
    codeSnippet: `// Correct starter package layout:
// com.acme.app.*                    -> scanned by @ComponentScan
// com.acme.starter.autoconfigure.*  -> ONLY in AutoConfiguration.imports (NOT scanned!)`,
    rubric: [
      'Explains why auto-config classes must stay outside @ComponentScan',
    ],
  }),
  q({
    questionId: 'SB-AC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You added `spring-boot-starter-data-jpa` to a service that doesn’t need a database yet, and startup crashes with "Failed to configure a DataSource: url attribute is not specified". Fix it!',
    hint: 'Exclude **`DataSourceAutoConfiguration`** (and optionally `HibernateJpaAutoConfiguration`) — or remove the unused JPA starter dependency!',
    mentalModel:
      'Adding `spring-boot-starter-data-jpa` puts `DataSource.class` on the classpath, triggering `DataSourceAutoConfiguration` automatically!',
    answerMarkdown: [
      '- **Best fix:** Remove the unused `spring-boot-starter-data-jpa` dependency if no DB is needed.',
      '- **Quick fix:** Exclude `DataSourceAutoConfiguration.class` via `@SpringBootApplication(exclude = ...)` or `spring.autoconfigure.exclude`.',
    ].join('\n'),
    codeSnippet: `@SpringBootApplication(exclude = {
    DataSourceAutoConfiguration.class,
    HibernateJpaAutoConfiguration.class
})
class NoDbServiceApp {}`,
    rubric: [
      'Shows excluding DataSourceAutoConfiguration or removing unused starter',
    ],
  }),
  q({
    questionId: 'SB-AC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your custom auto-configuration works when added via `@Import`, but is ignored automatically when packaged as a reusable starter JAR in Spring Boot 3. Why?',
    hint: 'In **Spring Boot 3**, `META-INF/spring.factories` is **ignored for auto-configuration**! You must register it in **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`**!',
    mentalModel:
      'The #1 migration bug when upgrading custom starters from Spring Boot 2 → 3!',
    answerMarkdown: [
      '- **Cause:** Missing or outdated registration file (`spring.factories` is no longer read for auto-configs in Boot 3).',
      '- **Fix:** Add the class FQCN to `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.',
    ].join('\n'),
    codeSnippet: `// src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
com.acme.audit.AuditAutoConfiguration`,
    rubric: [
      'Identifies AutoConfiguration.imports replacing spring.factories in Boot 3',
    ],
  }),
  q({
    questionId: 'SB-AC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to write a custom Spring Boot auto-config that registers an AuditService bean ONLY when `audit.enabled=true` AND an AuditService bean doesn’t already exist. How?',
    hint: 'Combine **`@AutoConfiguration`**, **`@ConditionalOnProperty`**, and **`@ConditionalOnMissingBean`** — and register in `AutoConfiguration.imports`!',
    mentalModel:
      'Clean, idiomatic 10-line custom Spring Boot auto-configuration that follows every Boot convention!',
    answerMarkdown: [
      '- Annotate class with `@AutoConfiguration` + `@ConditionalOnProperty(name = "audit.enabled", havingValue = "true")`.',
      '- Guard `@Bean` with `@ConditionalOnMissingBean(AuditService.class)`.',
      '- Register FQCN in `AutoConfiguration.imports`.',
    ].join('\n'),
    codeSnippet: `@AutoConfiguration
@ConditionalOnProperty(name = "audit.enabled", havingValue = "true")
public class AuditAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean(AuditService.class)
    AuditService auditService() {
        return new DefaultAuditService();
    }
}`,
    rubric: [
      'Uses @AutoConfiguration + @ConditionalOnProperty + @ConditionalOnMissingBean',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-AC-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In Spring Boot 3, which file lists auto-configuration classes to load automatically from starter JARs?',
    hint: 'Replaced `spring.factories` in Boot 2.7/3.0!',
    mentalModel: 'Spring Boot 3 reads **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`**.',
    answerMarkdown: '**`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`**.',
    codeSnippet: `// Boot 3: META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`,
    options: [
      { id: 'A', text: 'META-INF/spring.factories' },
      { id: 'B', text: 'META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports' },
      { id: 'C', text: 'src/main/resources/autoconfig.yml' },
      { id: 'D', text: 'WEB-INF/beans.xml' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Boot 3 AutoConfiguration.imports file path'],
    tags: ['Spring Boot', 'Auto-Configuration', 'MCQ'],
  }),
  q({
    questionId: 'SB-AC-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which flag prints the ConditionEvaluationReport at startup showing which auto-configurations matched or were skipped?',
    hint: 'One-word CLI flag!',
    mentalModel: 'Pass **`--debug`** (or set `debug=true`).',
    answerMarkdown: '**`--debug`**.',
    codeSnippet: `java -jar myapp.jar --debug`,
    options: [
      { id: 'A', text: '--trace-beans' },
      { id: 'B', text: '--debug' },
      { id: 'C', text: '--autoconfig-report' },
      { id: 'D', text: '--verbose' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows --debug prints ConditionEvaluationReport'],
    tags: ['Spring Boot', 'Auto-Configuration', 'MCQ'],
  }),
  q({
    questionId: 'SB-AC-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation allows a user’s custom `@Bean ObjectMapper` to automatically override Spring Boot’s default `ObjectMapper`?',
    hint: 'On the auto-config bean method!',
    mentalModel: 'Spring Boot guards its default bean with **`@ConditionalOnMissingBean`** so it backs off whenever you define your own.',
    answerMarkdown: '**`@ConditionalOnMissingBean`**.',
    codeSnippet: `@Bean @ConditionalOnMissingBean ObjectMapper objectMapper() { ... }`,
    options: [
      { id: 'A', text: '@ConditionalOnClass' },
      { id: 'B', text: '@ConditionalOnMissingBean' },
      { id: 'C', text: '@ConditionalOnProperty' },
      { id: 'D', text: '@Order(1)' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @ConditionalOnMissingBean enables back-off'],
    tags: ['Spring Boot', 'Conditional', 'MCQ'],
  }),
  q({
    questionId: 'SB-AC-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does `@AutoConfiguration` default `proxyBeanMethods` to `false`?',
    hint: 'Startup performance & memory!',
    mentalModel: 'Skipping unnecessary CGLIB proxy subclasses makes startup faster and lowers heap overhead.',
    answerMarkdown: 'To avoid unnecessary **CGLIB proxy generation**, improving startup time and reducing memory overhead.',
    codeSnippet: `@AutoConfiguration // proxyBeanMethods = false by default!`,
    options: [
      { id: 'A', text: 'To allow final methods to be overridden' },
      { id: 'B', text: 'To avoid unnecessary CGLIB proxy generation for faster startup and lower memory' },
      { id: 'C', text: 'To disable @Conditional annotations' },
      { id: 'D', text: 'To force prototype scope on all beans' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows proxyBeanMethods=false speeds startup'],
    tags: ['Spring Boot', 'AutoConfiguration', 'MCQ'],
  }),
];
