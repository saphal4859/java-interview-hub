import type { Question } from '../types.js';

const TS = '2026-12-30T00:00:00.000Z';
const BATCH = 'SB-PRF-15';
const CONCEPT = 'spring.spring-boot.profiles';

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
    tags: ['Spring Boot', 'Profiles', '@Profile'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const PROFILES_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-PRF-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are Spring Profiles, and why do we use them?',
    hint: 'A mechanism to **activate different beans and configuration files per environment** (`dev`, `qa`, `staging`, `prod`) **without changing or rebuilding your JAR**!',
    mentalModel:
      'Build once, deploy everywhere! The exact same fat JAR runs in `dev` (console logs, H2/local DB, stub email sender) and in `prod` (JSON logs, PostgreSQL cluster, AWS SES) simply by switching `SPRING_PROFILES_ACTIVE=prod`!',
    answerMarkdown: [
      '- **Spring Profiles** segregate **environment-specific beans** (`@Profile`) and **properties** (`application-{profile}.yml`).',
      '- Same compiled JAR runs identically across `dev`, `staging`, and `prod`.',
    ].join('\n'),
    codeSnippet: `@Component @Profile("dev")
class ConsoleEmailSender implements EmailSender {
    public void send(String to, String body) { System.out.println("[DEV] -> " + to); }
}

@Component @Profile("prod")
class SesEmailSender implements EmailSender {
    public void send(String to, String body) { /* real AWS SES call */ }
}`,
    rubric: ['Explains build-once deploy-everywhere with @Profile and application-{profile}.yml'],
  }),
  q({
    questionId: 'SB-PRF-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different ways to activate a Spring Profile?',
    hint: '**OS env var `SPRING_PROFILES_ACTIVE=prod` (Kubernetes standard!)**, **CLI `--spring.profiles.active=prod`**, **JVM `-Dspring.profiles.active=prod`**, **`application.yml`**, or **`@ActiveProfiles("test")`** in JUnit tests!',
    mentalModel:
      'Never hardcode `spring.profiles.active: prod` inside your main `application.yml`! Leave the active profile **externalized** so Kubernetes/Docker/CI picks it at runtime.',
    answerMarkdown: [
      '- **Environment variable *(K8s/Docker)*:** `SPRING_PROFILES_ACTIVE=prod`.',
      '- **CLI flag:** `java -jar app.jar --spring.profiles.active=prod`.',
      '- **JVM flag:** `-Dspring.profiles.active=prod`.',
      '- **Tests:** `@ActiveProfiles("test")`.',
      '- **Multiple profiles:** Comma-separated (`prod,metrics`).',
    ].join('\n'),
    codeSnippet: `// JUnit integration test:
@SpringBootTest
@ActiveProfiles("test") // Loads application-test.yml!
class OrderIntegrationTest {}

// Docker / Kubernetes env var:
// SPRING_PROFILES_ACTIVE=prod,aws`,
    rubric: ['Lists env var, CLI flag, JVM flag, @ActiveProfiles, and comma-separated multi-profiles'],
  }),
  q({
    questionId: 'SB-PRF-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `@Profile` support boolean expressions (NOT, AND, OR)?',
    hint: 'Use **`!`** (NOT), **`&`** (AND), and **`|`** (OR) — e.g., **`@Profile("!prod")`** (everywhere except prod!) or **`@Profile("prod & aws")`**!',
    mentalModel:
      '`@Profile("!prod")` is super handy for Swagger UI, seed-data loaders, or dev-only debug endpoints that must NEVER exist in production!',
    answerMarkdown: [
      '- **NOT:** `@Profile("!prod")`',
      '- **AND:** `@Profile("prod & aws")`',
      '- **OR:** `@Profile("dev | local")` (or `@Profile({"dev", "local"})`)',
    ].join('\n'),
    codeSnippet: `@Component
@Profile("!prod") // Active in dev, local, test — NEVER in prod!
class SampleDataSeeder {}

@Component
@Profile("prod & (aws | gcp)") // Complex boolean expression!
class CloudSecretsLoader {}`,
    rubric: ['Shows !, &, | operators in @Profile'],
  }),
  q({
    questionId: 'SB-PRF-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when NO profile is explicitly activated in Spring Boot?',
    hint: 'Spring activates the special **`"default"` profile** — loading only `application.yml` and beans with **no `@Profile`** (or `@Profile("default")`)!',
    mentalModel:
      'Handy to know: `env.getActiveProfiles()` returns an empty array `[]`, while `env.getDefaultProfiles()` returns `["default"]`!',
    answerMarkdown: [
      '- Spring falls back to the **`default`** profile.',
      '- Loads only `application.yml` (plus any beans without `@Profile` or annotated `@Profile("default")`).',
    ].join('\n'),
    codeSnippet: `// Inspect active vs default profiles:
System.out.println("Active:  " + Arrays.toString(env.getActiveProfiles()));  // []
System.out.println("Default: " + Arrays.toString(env.getDefaultProfiles())); // [default]`,
    rubric: ['Distinguishes default profile from empty activeProfiles'],
  }),
  q({
    questionId: 'SB-PRF-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are Spring Boot Profile Groups (Spring Boot 2.4+)?',
    hint: 'Map **one logical profile** (`prod`) to **multiple sub-profiles** (`prod-db,prod-mq,prod-security`) using **`spring.profiles.group.prod`**!',
    mentalModel:
      'Instead of remembering a giant env var like `SPRING_PROFILES_ACTIVE=prod,postgres,kafka,redis,json-logs`, just activate **`prod`** and let `application.yml` expand the group automatically!',
    answerMarkdown: [
      '- Define under `spring.profiles.group.<groupName>` in `application.yml`.',
      '- Activating `prod` automatically activates every profile in the group.',
    ].join('\n'),
    codeSnippet: `# application.yml:
# spring:
#   profiles:
#     group:
#       prod:
#         - prod-db
#         - prod-kafka
#         - json-logging
# Now just run: SPRING_PROFILES_ACTIVE=prod!`,
    rubric: ['Explains spring.profiles.group.<name> expansion'],
  }),
  q({
    questionId: 'SB-PRF-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When multiple profiles are active (e.g., `dev,local`), which property value wins if BOTH define the same key?',
    hint: '**Last profile listed WINS!** For `spring.profiles.active=dev,local`, **`application-local.yml` overrides `application-dev.yml`**!',
    mentalModel:
      'Think left-to-right layering: `application.yml` (base) → `application-dev.yml` → **`application-local.yml` (top layer, wins!)**.',
    answerMarkdown: [
      '- Profiles apply **left-to-right**, so the **last active profile wins**.',
      '- `dev,local` → `application-local.yml` overrides `application-dev.yml`, which overrides `application.yml`.',
    ].join('\n'),
    codeSnippet: `// SPRING_PROFILES_ACTIVE=dev,local
//   application.yml       (lowest priority)
//   application-dev.yml   (overrides base)
//   application-local.yml (HIGHEST priority — WINS!)`,
    rubric: ['States last active profile wins'],
  }),
  q({
    questionId: 'SB-PRF-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can you put `@Profile` on `@Configuration` classes and `@Bean` methods as well as `@Component` classes?',
    hint: '**Yes — all three!** Putting `@Profile("prod")` on a `@Configuration` class disables **every `@Bean` inside it** when `prod` isn’t active!',
    mentalModel:
      'Prefer putting `@Profile` on **`@Configuration` classes** for clean modular environment wiring (e.g., `AwsConfig` vs `LocalStackConfig`).',
    answerMarkdown: [
      '- Works on **`@Component`/`@Service`/`@Repository`/`@RestController`**, **`@Configuration`** classes, and individual **`@Bean`** methods.',
    ].join('\n'),
    codeSnippet: `@Configuration
@Profile("local")
class LocalDevConfig {
    @Bean EmailSender fakeEmail() { return (to, msg) -> System.out.println(msg); }
    @Bean StorageClient fakeS3()  { return new InMemoryStorageClient(); }
}`,
    rubric: ['Shows @Profile on class, @Configuration, and @Bean'],
  }),
  q({
    questionId: 'SB-PRF-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `@Profile` differ from `@ConditionalOnProperty` for managing features?',
    hint: '**`@Profile`** = **environment** (`dev`/`staging`/`prod`). **`@ConditionalOnProperty`** = **independent feature toggle** (`feature.new-checkout=true`). Don’t abuse profiles for feature flags!',
    mentalModel:
      'If you create a new profile for every feature flag, you quickly explode into dozens of combinations (`prod-with-v2-no-cache`). Keep profiles small (3–4 environments) and use `@ConditionalOnProperty` for individual feature toggles!',
    answerMarkdown: [
      '- **`@Profile`:** Best for coarse-grained **deployment environments** (`local`, `dev`, `staging`, `prod`).',
      '- **`@ConditionalOnProperty`:** Best for fine-grained **feature flags** toggled independently of environment.',
    ].join('\n'),
    codeSnippet: `// GOOD: @Profile("prod") for infra environment,
//       @ConditionalOnProperty("billing.v2.enabled") for feature rollout!`,
    rubric: ['Separates environment profiles from independent feature flags'],
  }),
  // Scenario-based (3)
  q({
    questionId: 'SB-PRF-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app fails in `prod` with `NoSuchBeanDefinitionException: EmailSender` even though it worked fine in `dev`! What happened?',
    hint: 'You likely annotated `DevEmailSender` with `@Profile("dev")` and **forgot `@Profile("prod")` on `ProdEmailSender`** — or forgot to activate `prod` — leaving **0 matching beans**!',
    mentalModel:
      'Always provide a matching bean for every active profile (or a `@Profile("!dev")` / `@Fallback` default) and verify with an integration test using `@ActiveProfiles("prod")`!',
    answerMarkdown: [
      '- **Cause:** No `EmailSender` bean matches the active profile (e.g., typo in `@Profile("production")` vs `prod`).',
      '- **Fix:** Ensure every profile has a registered implementation (or use `@Fallback` / `@Profile("!dev")`).',
    ].join('\n'),
    codeSnippet: `@Component @Profile("dev")  class DevEmailSender implements EmailSender {}
@Component @Profile("!dev") class ProdEmailSender implements EmailSender {} // Never missing!`,
    rubric: ['Identifies missing profile bean and suggests !dev/@Fallback safeguard'],
  }),
  q({
    questionId: 'SB-PRF-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer accidentally hardcoded `spring.profiles.active=dev` inside `src/main/resources/application.yml` and deployed to Kubernetes. What happens?',
    hint: 'If K8s **doesn’t** set `SPRING_PROFILES_ACTIVE=prod`, **production silently runs with `dev` config (debug logs, H2/dev DB, disabled security!)**! Always leave it unset (or default safely) and set `SPRING_PROFILES_ACTIVE` in K8s!',
    mentalModel:
      'One of the scariest Spring Boot deployment mistakes — never hardcode `dev` as the active profile in the main `application.yml`!',
    answerMarkdown: [
      '- If K8s forgets the env var, prod silently boots in **`dev` mode**!',
      '- **Fix:** Never hardcode `spring.profiles.active=dev` in main `application.yml`; pass `SPRING_PROFILES_ACTIVE=prod` from K8s/Docker (and use `spring.profiles.default=local` only for local convenience!).',
    ].join('\n'),
    codeSnippet: `// Safer alternative for local dev only:
// spring.profiles.default=local  (ignored whenever SPRING_PROFILES_ACTIVE is set!)`,
    rubric: ['Explains prod-in-dev-mode risk and recommends env var or spring.profiles.default'],
  }),
  q({
    questionId: 'SB-PRF-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want your `Swagger/OpenAPI` docs and dev H2 console disabled automatically in production. How do you configure it?',
    hint: 'Put **`@Profile("!prod")`** on the config bean **and** set `springdoc.swagger-ui.enabled: false` + `spring.h2.console.enabled: false` inside **`application-prod.yml`** (defense in depth!)!',
    mentalModel:
      'Never rely on a single toggle for disabling dev tools in prod — pair YAML config (`application-prod.yml`) with `@Profile("!prod")`!',
    answerMarkdown: [
      '- Gate dev-only beans with **`@Profile("!prod")`**.',
      '- Explicitly disable Swagger UI / H2 console in **`application-prod.yml`**.',
    ].join('\n'),
    codeSnippet: `@Configuration
@Profile("!prod") // Disabled automatically whenever "prod" profile is active!
class OpenApiConfig { /* ... */ }`,
    rubric: ['Uses @Profile("!prod") plus explicit disable in application-prod.yml'],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-PRF-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which environment variable activates the `prod` profile in Spring Boot (e.g., inside Docker / Kubernetes)?',
    hint: 'Relaxed binding of `spring.profiles.active`!',
    mentalModel: '**`SPRING_PROFILES_ACTIVE=prod`** is the standard environment variable.',
    answerMarkdown: '**`SPRING_PROFILES_ACTIVE=prod`**.',
    codeSnippet: `SPRING_PROFILES_ACTIVE=prod`,
    options: [
      { id: 'A', text: 'SPRING_ENV=prod' },
      { id: 'B', text: 'SPRING_PROFILES_ACTIVE=prod' },
      { id: 'C', text: 'ACTIVE_PROFILE=prod' },
      { id: 'D', text: 'SPRING_BOOT_PROFILE=prod' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows SPRING_PROFILES_ACTIVE'],
    tags: ['Spring Boot', 'Profiles', 'MCQ'],
  }),
  q({
    questionId: 'SB-PRF-013',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'When `spring.profiles.active=dev,local` and BOTH `application-dev.yml` and `application-local.yml` define `app.timeout`, which value wins?',
    hint: 'Left-to-right layering!',
    mentalModel: 'Profiles apply left-to-right, so the **last listed (`local`) wins**.',
    answerMarkdown: 'The value from **`application-local.yml`** wins.',
    codeSnippet: `// dev,local -> local overrides dev!`,
    options: [
      { id: 'A', text: 'application-dev.yml' },
      { id: 'B', text: 'application-local.yml' },
      { id: 'C', text: 'application.yml' },
      { id: 'D', text: 'Startup fails with conflict' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows last active profile wins'],
    tags: ['Spring Boot', 'Profiles', 'MCQ'],
  }),
  q({
    questionId: 'SB-PRF-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation ensures a bean is registered in ALL environments EXCEPT `prod`?',
    hint: 'NOT operator in `@Profile`!',
    mentalModel: '**`@Profile("!prod")`** activates the bean whenever `prod` is not active.',
    answerMarkdown: '**`@Profile("!prod")`**.',
    codeSnippet: `@Component @Profile("!prod") class DevOnlyHelper {}`,
    options: [
      { id: 'A', text: '@Profile("not-prod")' },
      { id: 'B', text: '@Profile("!prod")' },
      { id: 'C', text: '@Profile(exclude = "prod")' },
      { id: 'D', text: '@ConditionalOnNotProfile("prod")' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows ! negation syntax in @Profile'],
    tags: ['Spring Boot', 'Profiles', 'MCQ'],
  }),
  q({
    questionId: 'SB-PRF-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation activates a specific profile in a JUnit 5 `@SpringBootTest`?',
    hint: 'Spring Test annotation!',
    mentalModel: '**`@ActiveProfiles("test")`** activates `application-test.yml` for that test class.',
    answerMarkdown: '**`@ActiveProfiles("test")`**.',
    codeSnippet: `@SpringBootTest @ActiveProfiles("test") class MyServiceIT {}`,
    options: [
      { id: 'A', text: '@Profile("test")' },
      { id: 'B', text: '@ActiveProfiles("test")' },
      { id: 'C', text: '@EnableProfile("test")' },
      { id: 'D', text: '@TestProfile("test")' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @ActiveProfiles for tests'],
    tags: ['Spring Boot', 'Testing', 'Profiles', 'MCQ'],
  }),
];
