import type { Question } from '../types.js';

const TS = '2026-12-29T23:57:00.000Z';
const BATCH = 'SB-SBA-15';
const CONCEPT = 'spring.spring-boot.springbootapplication-internals';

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
    tags: ['Spring Boot', '@SpringBootApplication', 'Startup'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SPRING_BOOT_APPLICATION_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SBA-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What 3 core annotations does @SpringBootApplication combine?',
    hint: '**1. `@SpringBootConfiguration`** (`@Configuration`), **2. `@EnableAutoConfiguration`**, **3. `@ComponentScan`**!',
    mentalModel:
      'Literally the #1 Spring Boot interview opener! Every time someone asks *“What does `@SpringBootApplication` do?”*, name all three cleanly:\n1. **`@SpringBootConfiguration`:** Marks the main class as a Spring `@Configuration` source (special tag used by `@SpringBootTest` to locate your app root!).\n2. **`@EnableAutoConfiguration`:** Activates Spring Boot’s auto-configuration (`AutoConfiguration.imports` + `@ConditionalOn*`).\n3. **`@ComponentScan`:** Scans this class’s package and **all sub-packages** for `@Component`, `@Service`, `@Repository`, `@RestController`!',
    answerMarkdown: [
      '- **`@SpringBootConfiguration`:** Specialization of `@Configuration` marking the primary config class.',
      '- **`@EnableAutoConfiguration`:** Enables automatic bean configuration based on classpath & properties.',
      '- **`@ComponentScan`:** Scans the main class’s package and all sub-packages.',
    ].join('\n'),
    codeSnippet: `// Writing this:
@SpringBootApplication
public class OrderApp {
    public static void main(String[] args) {
        SpringApplication.run(OrderApp.class, args);
    }
}

// Is functionally equivalent to:
// @SpringBootConfiguration
// @EnableAutoConfiguration
// @ComponentScan
// public class OrderApp { ... }`,
    rubric: [
      'Names @SpringBootConfiguration, @EnableAutoConfiguration, and @ComponentScan',
    ],
  }),
  q({
    questionId: 'SB-SBA-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain step by step what happens internally when `SpringApplication.run(MyApp.class, args)` executes.',
    hint: '**6 clear steps:** **1. Detect `WebApplicationType`** → **2. Prepare `Environment` (`application.yml`, env vars, profiles)** → **3. Print Banner** → **4. Create `ApplicationContext`** → **5. `refresh()` (scan, auto-config, instantiate beans, start Tomcat!)** → **6. Run `ApplicationRunner` / `CommandLineRunner` & publish `ApplicationReadyEvent`**!',
    mentalModel:
      'Walk the interviewer smoothly through the **6-step boot sequence**:\n1. **Determine app type:** Servlet MVC, Reactive WebFlux, or None.\n2. **Load `Environment`:** Reads `application.properties`/`yml`, profiles, OS env vars, CLI args.\n3. **Print Banner** (`banner.txt` or default Spring ASCII art).\n4. **Create `ApplicationContext`** (e.g., `AnnotationConfigServletWebServerApplicationContext`).\n5. **Refresh context:** Runs `BeanFactoryPostProcessor`s, `@ComponentScan`, auto-configurations, creates singletons, runs `@PostConstruct`, wraps AOP proxies, and **starts embedded Tomcat**!\n6. **Post-startup hooks:** Invokes `ApplicationRunner` / `CommandLineRunner` beans and fires **`ApplicationReadyEvent`**!',
    answerMarkdown: [
      '- **1. Deduce `WebApplicationType`** (`SERVLET`, `REACTIVE`, or `NONE`).',
      '- **2. Prepare `Environment`** (profiles, YAML/properties, env vars, CLI args).',
      '- **3. Print startup banner** & create **`ApplicationContext`**.',
      '- **4. Load `BeanDefinition`s** (`@ComponentScan` + `AutoConfiguration.imports`).',
      '- **5. `context.refresh()`** (post-processors, singletons, AOP proxies, **start embedded Tomcat**).',
      '- **6. Execute `ApplicationRunner` / `CommandLineRunner`**, publish **`ApplicationReadyEvent`**.',
    ].join('\n'),
    codeSnippet: `// Custom startup hook running AFTER context & Tomcat are fully ready:
@Bean
ApplicationRunner startupCheck(Environment env) {
    return args -> System.out.println("App READY with profiles: "
        + Arrays.toString(env.getActiveProfiles()));
}`,
    rubric: [
      'Recites WebApplicationType -> Environment -> Create Context -> refresh (beans + Tomcat) -> Runners -> ApplicationReadyEvent',
    ],
  }),
  q({
    questionId: 'SB-SBA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should your @SpringBootApplication class live in the root package (e.g., `com.acme.orders`) instead of a sub-package like `com.acme.orders.app`?',
    hint: 'Because **`@ComponentScan` only scans the main class’s package and its *sub-packages*** — putting it in `.app` silently skips sibling packages like `.controller`, `.service`, and `.repository`!',
    mentalModel:
      'Think of `@SpringBootApplication` as standing at the **top of a folder tree** shining a flashlight downward: everything **below** it is scanned automatically, anything **beside** it stays completely invisible in the dark!',
    answerMarkdown: [
      '- `@ComponentScan` defaults to the package of the `@SpringBootApplication` class and **downward sub-packages only**.',
      '- Placing it in a sub-package misses sibling controllers/services → **404s or `NoSuchBeanDefinitionException`**.',
    ].join('\n'),
    codeSnippet: `// GOOD package layout:
//   com.acme.orders.OrderApp            <-- @SpringBootApplication (root!)
//   com.acme.orders.controller.*        <-- SCANNED!
//   com.acme.orders.service.*           <-- SCANNED!
//   com.acme.orders.repository.*        <-- SCANNED!

// BAD layout:
//   com.acme.orders.app.OrderApp        <-- misses sibling .service & .controller!`,
    rubric: [
      'Explains downward-only default component scan',
    ],
  }),
  q({
    questionId: 'SB-SBA-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@SpringBootConfiguration` and plain `@Configuration`?',
    hint: '**`@SpringBootConfiguration`** is literally `@Configuration` **with a special semantic tag** so **`@SpringBootTest`** can automatically search upward and find your application’s **single primary configuration root**!',
    mentalModel:
      'Think of it as a “THIS IS THE MAIN APP” flag! You should only have **one** `@SpringBootConfiguration` per app (whereas you can have dozens of `@Configuration` classes!).',
    answerMarkdown: [
      '- `@SpringBootConfiguration` is meta-annotated with `@Configuration`.',
      '- Tells `@SpringBootTest` / test slice annotations (`@WebMvcTest`, `@DataJpaTest`) where the **application root** lives.',
      '- An app should have **only one** `@SpringBootConfiguration` class.',
    ].join('\n'),
    codeSnippet: `// @SpringBootTest walks up packages looking specifically for @SpringBootConfiguration!`,
    rubric: [
      'Explains @SpringBootConfiguration marks single app root for @SpringBootTest',
    ],
  }),
  q({
    questionId: 'SB-SBA-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `CommandLineRunner` and `ApplicationRunner`?',
    hint: 'Both run **right after startup completes**. **`CommandLineRunner`** gives you raw **`String... args`**. **`ApplicationRunner`** gives you parsed **`ApplicationArguments`** (cleanly separating `--key=value` options from positional args!)!',
    mentalModel:
      'Prefer **`ApplicationRunner`** in modern Spring Boot apps — parsing `--mode=batch --dryRun` out of a raw `String[]` manually is annoying and error-prone!',
    answerMarkdown: [
      '- **`CommandLineRunner`:** `void run(String... args)` — raw CLI string array.',
      '- **`ApplicationRunner`:** `void run(ApplicationArguments args)` — structured `--option=value` access (`getOptionValues()`, `containsOption()`).',
      '- Use **`@Order`** to control execution order when multiple runners exist.',
    ].join('\n'),
    codeSnippet: `@Component
class SeedRunner implements ApplicationRunner {
    @Override
    public void run(ApplicationArguments args) {
        if (args.containsOption("seed")) {
            System.out.println("Seeding sample data...");
        }
    }
}`,
    rubric: [
      'Contrasts raw String... vs parsed ApplicationArguments',
    ],
  }),
  q({
    questionId: 'SB-SBA-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Boot’s executable fat JAR (uber JAR) work internally?',
    hint: 'Uses **`BOOT-INF/classes`** (your code), **`BOOT-INF/lib`** (nested dependency JARs — **NOT unpacked!**), and Spring Boot’s custom **`JarLauncher` / `LaunchedClassLoader`** that reads nested JARs directly!',
    mentalModel:
      'Unlike Maven Shade (which unpacks every JAR into one giant folder and breaks duplicate `META-INF` files!), Spring Boot keeps every dependency JAR intact inside **`BOOT-INF/lib/*.jar`** and sets `Main-Class` in `MANIFEST.MF` to `org.springframework.boot.loader.launch.JarLauncher` — which boots a custom ClassLoader that knows how to load classes from nested JARs directly!',
    answerMarkdown: [
      '- **`BOOT-INF/classes/`:** Your compiled classes & `application.yml`.',
      '- **`BOOT-INF/lib/`:** All dependency JARs stored **intact** (nested JARs).',
      '- **`JarLauncher`:** Custom Spring Boot launcher class that reads nested JARs via `LaunchedClassLoader` and invokes your real `main()` (`Start-Class`).',
    ].join('\n'),
    codeSnippet: `// Inside myapp.jar:
//   META-INF/MANIFEST.MF  -> Main-Class: org.springframework.boot.loader.launch.JarLauncher
//                         -> Start-Class: com.acme.OrderApp
//   BOOT-INF/classes/     -> your compiled .class files + application.yml
//   BOOT-INF/lib/         -> spring-web-6.x.jar, jackson-databind-2.x.jar, ...`,
    rubric: [
      'Explains BOOT-INF/classes, BOOT-INF/lib, JarLauncher, and Start-Class',
    ],
  }),
  q({
    questionId: 'SB-SBA-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can you programmatically customize SpringApplication before calling `run()`?',
    hint: 'Instantiate **`SpringApplication app = new SpringApplication(MyApp.class)`** to set **banner mode, additional profiles, lazy initialization, `WebApplicationType`, or listeners** before `app.run(args)`!',
    mentalModel:
      '`SpringApplication.run(MyApp.class, args)` is just a 1-line static shortcut! Constructing `new SpringApplication(...)` gives you full fluent control over startup behavior.',
    answerMarkdown: [
      '- Instantiate `new SpringApplication(MyApp.class)` (or use **`SpringApplicationBuilder`**).',
      '- Customize banner mode, lazy init, web type, default properties, and `ApplicationListener`s before calling `run(args)`.',
    ].join('\n'),
    codeSnippet: `public static void main(String[] args) {
    SpringApplication app = new SpringApplication(OrderApp.class);
    app.setBannerMode(Banner.Mode.OFF);
    app.setAdditionalProfiles("local");
    app.setLazyInitialization(false);
    app.run(args);
}`,
    rubric: [
      'Shows new SpringApplication() / SpringApplicationBuilder customization',
    ],
  }),
  q({
    questionId: 'SB-SBA-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ApplicationStartedEvent` and `ApplicationReadyEvent`?',
    hint: '**`ApplicationStartedEvent`** fires **before** `CommandLineRunner` / `ApplicationRunner`. **`ApplicationReadyEvent`** fires **after** all runners finish — meaning the app is **100% ready to accept live traffic**!',
    mentalModel:
      'Use **`ApplicationReadyEvent`** for announcing readiness or kicking off background consumers so they don’t race ahead of startup seed/migration runners!',
    answerMarkdown: [
      '- **`ApplicationStartedEvent`:** Context refreshed & Tomcat started, **before** runners execute.',
      '- **`ApplicationReadyEvent`:** Runners completed — application is **fully ready for traffic**.',
    ].join('\n'),
    codeSnippet: `@EventListener(ApplicationReadyEvent.class)
void onReady() {
    System.out.println("All runners finished — safe to start consuming Kafka!");
}`,
    rubric: [
      'Distinguishes timing relative to CommandLineRunner / ApplicationRunner',
    ],
  }),
  // Scenario-based (3)
  q({
    questionId: 'SB-SBA-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Spring Boot app starts with zero errors, Tomcat binds port 8080, yet EVERY endpoint returns 404 Not Found! What is the first thing you check?',
    hint: 'Check if your **`@RestController` is in a sibling/parent package outside `@SpringBootApplication`’s default `@ComponentScan`!**',
    mentalModel:
      'If Tomcat started cleanly and gave 404s on every route, Spring almost certainly **never scanned your controllers**! Move `@SpringBootApplication` up to the common root package (or add `scanBasePackages`).',
    answerMarkdown: [
      '- **First check:** Package structure — is `@SpringBootApplication` in a sub-package missing sibling `@RestController` packages?',
      '- **Fix:** Move the main class to the root package or configure `scanBasePackages`.',
    ].join('\n'),
    codeSnippet: `@SpringBootApplication(scanBasePackages = "com.acme") // Explicit fallback if needed
public class OrderApp {}`,
    rubric: [
      'Identifies package scanning mismatch as #1 cause of all-404 startup',
    ],
  }),
  q({
    questionId: 'SB-SBA-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `CommandLineRunner` throws an unhandled RuntimeException during startup. What happens to the Spring Boot app?',
    hint: '**The entire app aborts and exits immediately!** Runners are part of the boot sequence — an uncaught exception triggers graceful context close and non-zero exit code.',
    mentalModel:
      'Great for **mandatory startup validation** (like failing fast if a critical encryption key is invalid), dangerous if you put non-critical warmup work there without a `try/catch`!',
    answerMarkdown: [
      '- An uncaught exception in `CommandLineRunner` / `ApplicationRunner` **shuts down the context and exits the JVM** with a non-zero exit code.',
      '- Wrap non-critical startup tasks in `try/catch` (or run asynchronously after `ApplicationReadyEvent`).',
    ].join('\n'),
    codeSnippet: `@Bean
ApplicationRunner optionalWarmup() {
    return args -> {
        try {
            warmCache();
        } catch (Exception ex) {
            System.err.println("Warmup skipped (non-fatal): " + ex.getMessage());
        }
    };
}`,
    rubric: [
      'Explains runner exception aborts startup with non-zero exit code',
    ],
  }),
  q({
    questionId: 'SB-SBA-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to build a standalone Spring Boot CLI/batch tool that runs a job and exits cleanly WITHOUT starting Tomcat on port 8080. How?',
    hint: 'Set **`spring.main.web-application-type=none`** (or call `app.setWebApplicationType(WebApplicationType.NONE)`)!',
    mentalModel:
      'Even if `spring-boot-starter-web` is transitively on the classpath, setting `web-application-type=none` disables embedded Tomcat cleanly so your batch job runs and exits immediately!',
    answerMarkdown: [
      '- Set **`spring.main.web-application-type=none`** in `application.properties` (or `app.setWebApplicationType(WebApplicationType.NONE)` in code).',
    ].join('\n'),
    codeSnippet: `# application.properties for CLI/batch mode:
spring.main.web-application-type=none`,
    rubric: [
      'Sets web-application-type=none',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-SBA-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which 3 annotations are combined inside @SpringBootApplication?',
    hint: 'Config + AutoConfig + Scan!',
    mentalModel: '`@SpringBootConfiguration` + `@EnableAutoConfiguration` + `@ComponentScan`.',
    answerMarkdown: '**`@SpringBootConfiguration`, `@EnableAutoConfiguration`, and `@ComponentScan`**.',
    codeSnippet: `// @SpringBootApplication = @SpringBootConfiguration + @EnableAutoConfiguration + @ComponentScan`,
    options: [
      { id: 'A', text: '@Component, @Service, @Repository' },
      { id: 'B', text: '@SpringBootConfiguration, @EnableAutoConfiguration, @ComponentScan' },
      { id: 'C', text: '@Configuration, @EnableWebMvc, @Autowired' },
      { id: 'D', text: '@Bean, @Import, @Profile' },
    ],
    correctAnswers: ['B'],
    rubric: ['Names all 3 composed annotations'],
    tags: ['Spring Boot', '@SpringBootApplication', 'MCQ'],
  }),
  q({
    questionId: 'SB-SBA-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Spring Boot event fires AFTER `CommandLineRunner` and `ApplicationRunner` beans have finished executing?',
    hint: 'App is truly **ready**!',
    mentalModel: '**`ApplicationReadyEvent`** fires after runners complete; `ApplicationStartedEvent` fires *before* them.',
    answerMarkdown: '**`ApplicationReadyEvent`**.',
    codeSnippet: `// ApplicationStartedEvent -> Runners run -> ApplicationReadyEvent`,
    options: [
      { id: 'A', text: 'ApplicationStartingEvent' },
      { id: 'B', text: 'ApplicationStartedEvent' },
      { id: 'C', text: 'ApplicationReadyEvent' },
      { id: 'D', text: 'ContextRefreshedEvent' },
    ],
    correctAnswers: ['C'],
    rubric: ['Distinguishes ApplicationReadyEvent from ApplicationStartedEvent'],
    tags: ['Spring Boot', 'Events', 'MCQ'],
  }),
  q({
    questionId: 'SB-SBA-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In a Spring Boot executable fat JAR, where are all dependency JAR files stored?',
    hint: 'Under `BOOT-INF/`!',
    mentalModel: 'All dependency JARs live intact under **`BOOT-INF/lib/`**; your compiled code lives under `BOOT-INF/classes/`.',
    answerMarkdown: '**`BOOT-INF/lib/`**.',
    codeSnippet: `// BOOT-INF/classes/ -> your code
// BOOT-INF/lib/     -> nested dependency JARs`,
    options: [
      { id: 'A', text: 'BOOT-INF/classes/' },
      { id: 'B', text: 'BOOT-INF/lib/' },
      { id: 'C', text: 'META-INF/jars/' },
      { id: 'D', text: 'WEB-INF/lib/' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows BOOT-INF/lib/ layout'],
    tags: ['Spring Boot', 'Fat JAR', 'MCQ'],
  }),
  q({
    questionId: 'SB-SBA-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which runner interface gives you parsed `--option=value` access instead of a raw `String[]`?',
    hint: '`Application...` vs `CommandLine...`!',
    mentalModel: '**`ApplicationRunner`** passes `ApplicationArguments` with `containsOption()` and `getOptionValues()`.',
    answerMarkdown: '**`ApplicationRunner`**.',
    codeSnippet: `void run(ApplicationArguments args) { boolean dryRun = args.containsOption("dry-run"); }`,
    options: [
      { id: 'A', text: 'CommandLineRunner' },
      { id: 'B', text: 'ApplicationRunner' },
      { id: 'C', text: 'SmartLifecycle' },
      { id: 'D', text: 'BeanFactoryPostProcessor' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes ApplicationRunner vs CommandLineRunner'],
    tags: ['Spring Boot', 'Runners', 'MCQ'],
  }),
];
