import type { Question } from '../types.js';

const TS = '2026-12-29T23:56:00.000Z';
const BATCH = 'SB-STR-15';
const CONCEPT = 'spring.spring-boot.spring-boot-starters';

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
    codeLang: 'text',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Boot', 'Starters', 'Maven', 'Gradle'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SPRING_BOOT_STARTERS_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-STR-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Spring Boot Starter, and what problem does it solve?',
    hint: 'A **curated, version-aligned Maven/Gradle dependency descriptor** bundling all libraries needed for one capability (e.g., `spring-boot-starter-web` gives Spring MVC + Jackson + Tomcat + Validation!) — **zero JAR version conflicts!**',
    mentalModel:
      'Before Spring Boot, building a REST API meant manually hunting down 10+ compatible versions of Spring Web, Jackson, Tomcat, Logback, and SLF4J — and praying you didn’t hit `NoSuchMethodError`! A **starter** is like a **combo meal**: one single dependency line (`spring-boot-starter-web`) pulls in a **pre-tested, mutually compatible set of transitive JARs** managed by `spring-boot-dependencies` BOM!',
    answerMarkdown: [
      '- **Spring Boot Starter:** A convenient dependency descriptor (POM with no application code) grouping compatible transitive dependencies for a specific feature.',
      '- **Solves:** Dependency bloat, manual version hunting, and **JAR version conflicts** (`NoClassDefFoundError` / `NoSuchMethodError`).',
      '- **Naming convention:** Official = `spring-boot-starter-*`; custom/third-party = `<name>-spring-boot-starter`.',
    ].join('\n'),
    codeSnippet: `<!-- ONE single dependency gives you Spring MVC + Jackson + Tomcat + Logging! -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
<!-- Version is omitted — managed automatically by spring-boot-starter-parent BOM! -->`,
    rubric: [
      'Defines starter as curated dependency descriptor',
      'Explains version alignment and naming convention',
    ],
  }),
  q({
    questionId: 'SB-STR-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Name the most commonly used Spring Boot starters and what each includes.',
    hint: 'Know **`-web`**, **`-webflux`**, **`-data-jpa`**, **`-security`**, **`-validation`**, **`-actuator`**, **`-test`**, and **`-data-redis`**!',
    mentalModel:
      'Quick mental catalog you’ll use in every Spring Boot project:',
    answerMarkdown: [
      '- **`spring-boot-starter-web`:** Spring MVC, embedded **Tomcat**, Jackson JSON, Logback.',
      '- **`spring-boot-starter-webflux`:** Reactive Spring WebFlux + embedded **Netty**.',
      '- **`spring-boot-starter-data-jpa`:** Spring Data JPA, **Hibernate**, HikariCP, JDBC.',
      '- **`spring-boot-starter-security`:** Spring Security filter chain & auth support.',
      '- **`spring-boot-starter-validation`:** Jakarta Bean Validation + **Hibernate Validator**.',
      '- **`spring-boot-starter-actuator`:** `/actuator/health`, `/metrics`, `/info`, Prometheus.',
      '- **`spring-boot-starter-test`:** JUnit 5, Mockito, AssertJ, Spring Test.',
    ].join('\n'),
    codeSnippet: `<dependencies>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-web</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-data-jpa</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-validation</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-actuator</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-test</artifactId><scope>test</scope></dependency>
</dependencies>`,
    rubric: [
      'Correctly describes contents of at least 5 core starters',
    ],
  }),
  q({
    questionId: 'SB-STR-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `spring-boot-starter-parent`, and how do you use Spring Boot if your company already has its own Maven parent POM?',
    hint: '`spring-boot-starter-parent` sets **curated dependency versions (via `spring-boot-dependencies` BOM)**, Java version, plugin config, and encoding. If you already have a company parent POM, **import `spring-boot-dependencies` with `<type>pom</type><scope>import</scope>` inside `<dependencyManagement>`!**',
    mentalModel:
      'Maven only allows **one `<parent>`**! In large enterprises where every repo inherits from `company-base-parent`, you get the exact same Spring Boot version management by importing the **`spring-boot-dependencies` BOM**!',
    answerMarkdown: [
      '- **`spring-boot-starter-parent`:** Provides dependency version management (`spring-boot-dependencies`), default Java/UTF-8 config, and `spring-boot-maven-plugin` defaults.',
      '- **Already have a parent POM?** Import **`spring-boot-dependencies`** inside `<dependencyManagement>` with `<type>pom</type>` and `<scope>import</scope>`.',
    ].join('\n'),
    codeSnippet: `<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-dependencies</artifactId>
            <version>3.4.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>`,
    rubric: [
      'Explains starter-parent role and BOM import workaround',
    ],
  }),
  q({
    questionId: 'SB-STR-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you swap embedded Tomcat for Undertow or Jetty in `spring-boot-starter-web`?',
    hint: '**Exclude `spring-boot-starter-tomcat`** from `spring-boot-starter-web`, and add **`spring-boot-starter-undertow`** (or **`spring-boot-starter-jetty`**)!',
    mentalModel:
      'Spring Boot auto-configures whichever Servlet container JAR it finds on the classpath — swap 1 `<exclusion>` + 1 `<dependency>` and zero Java code changes!',
    answerMarkdown: [
      '- Exclude **`spring-boot-starter-tomcat`** inside `spring-boot-starter-web`.',
      '- Add **`spring-boot-starter-undertow`** or **`spring-boot-starter-jetty`**.',
    ].join('\n'),
    codeSnippet: `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
    <exclusions>
        <exclusion>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-tomcat</artifactId>
        </exclusion>
    </exclusions>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-undertow</artifactId>
</dependency>`,
    rubric: [
      'Shows excluding starter-tomcat and adding undertow/jetty starter',
    ],
  }),
  q({
    questionId: 'SB-STR-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the official naming convention for third-party / custom Spring Boot starters?',
    hint: '**Official Spring starters:** `spring-boot-starter-<tech>`. **Third-party / company custom starters:** **`<tech>-spring-boot-starter`** (never start your custom starter name with `spring-boot-starter-`!)!',
    mentalModel:
      'The Spring team reserves the `spring-boot-starter-*` prefix exclusively for official Spring Boot modules so users immediately know what’s official vs custom/third-party (e.g., `mybatis-spring-boot-starter`, `acme-audit-spring-boot-starter`).',
    answerMarkdown: [
      '- **Official Spring Boot:** `spring-boot-starter-<name>` (e.g., `spring-boot-starter-web`).',
      '- **Custom / third-party:** **`<name>-spring-boot-starter`** (e.g., `payments-spring-boot-starter`).',
    ].join('\n'),
    codeSnippet: `<!-- Official Spring Boot starter: -->
<!-- spring-boot-starter-data-redis -->

<!-- Custom / company starter (follows official naming rule!): -->
<dependency>
    <groupId>com.acme</groupId>
    <artifactId>acme-audit-spring-boot-starter</artifactId>
    <version>1.0.0</version>
</dependency>`,
    rubric: [
      'Correctly distinguishes official vs custom/third-party naming convention',
    ],
  }),
  q({
    questionId: 'SB-STR-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does a Spring Boot starter JAR contain executable Java code?',
    hint: '**No!** A starter itself is **purely a dependency descriptor (`pom.xml` / metadata)** — the actual auto-configuration classes live in **`spring-boot-autoconfigure`** (or your custom `*-autoconfigure` module)!',
    mentalModel:
      'Best practice when building your own starter: split into **2 modules**: **(1) `acme-audit-autoconfigure`** (actual Java classes + `AutoConfiguration.imports`) and **(2) `acme-audit-spring-boot-starter`** (empty POM pulling in `autoconfigure` + required libraries)!',
    answerMarkdown: [
      '- **No.** Official starter JARs contain **only dependency metadata** (no Java classes).',
      '- Auto-configuration classes live in **`spring-boot-autoconfigure`** (or a separate `<name>-autoconfigure` module for custom starters).',
    ].join('\n'),
    codeSnippet: `<!-- Custom starter 2-module pattern (official Spring Boot best practice): -->
<!-- 1. acme-audit-spring-boot-starter (empty POM pulling in dependencies) -->
<!-- 2. acme-audit-autoconfigure       (@AutoConfiguration + AutoConfiguration.imports) -->`,
    rubric: [
      'Explains starter holds dependency metadata while autoconfigure holds Java code',
    ],
  }),
  q({
    questionId: 'SB-STR-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you override a dependency version managed by Spring Boot (e.g., `<jackson.version>`)?',
    hint: 'Override the **exact Maven property** declared in `spring-boot-dependencies` (or explicit `<dependency>` version) — **careful:** jumping major versions can break auto-configuration binary compatibility!',
    mentalModel:
      'Great for urgent security CVE patches (like bumping Logback or Netty by a patch version), dangerous if you blindly force a major version mismatch!',
    answerMarkdown: [
      '- Override the property in `<properties>` (e.g., `<jackson-bom.version>` / `<logback.version>`).',
      '- Always run full integration tests — major version overrides can break Spring Boot auto-configurations.',
    ].join('\n'),
    codeSnippet: `<properties>
    <!-- Patch a CVE in a managed transitive library cleanly: -->
    <logback.version>1.5.12</logback.version>
</properties>`,
    rubric: [
      'Shows overriding managed property and warns about compatibility risk',
    ],
  }),
  q({
    questionId: 'SB-STR-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What does `spring-boot-starter-test` include out of the box?',
    hint: '**JUnit 5 (Jupiter)**, **Mockito**, **AssertJ**, **Hamcrest**, **JSONassert / JsonPath**, and **Spring Test (`MockMvc`, `@SpringBootTest`)**!',
    mentalModel:
      'One single `<scope>test</scope>` starter gives you the entire modern Java testing stack with zero version mismatches!',
    answerMarkdown: [
      '- **JUnit 5** (test runner)',
      '- **Mockito** (mocking)',
      '- **AssertJ** (fluent assertions)',
      '- **Spring Test & Spring Boot Test** (`MockMvc`, `@WebMvcTest`, `@DataJpaTest`, `@SpringBootTest`)',
      '- **JsonPath & JSONassert** (JSON response assertions)',
    ].join('\n'),
    codeSnippet: `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope> <!-- Excluded from production fat JAR! -->
</dependency>`,
    rubric: [
      'Names JUnit 5, Mockito, AssertJ, and Spring Test/MockMvc',
    ],
  }),
  // Scenario-based (3)
  q({
    questionId: 'SB-STR-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app fails with `NoSuchMethodError` in Jackson after adding a third-party SDK JAR. How do you diagnose and fix it?',
    hint: 'Transitive **version conflict**! Run **`mvn dependency:tree -Dverbose -Dincludes=com.fasterxml.jackson.*`** to find the conflicting version, **exclude** the old transitive JAR from the SDK, and let Spring Boot’s BOM manage the version!',
    mentalModel:
      'Classic production classpath headache: the third-party SDK dragged in Jackson `2.9.x` while Spring Boot expects `2.17.x`. Always inspect the dependency tree first!',
    answerMarkdown: [
      '- **Diagnose:** `mvn dependency:tree -Dincludes=com.fasterxml.jackson.*` (or `./gradlew dependencies`).',
      '- **Fix:** Add `<exclusions>` on the offending SDK dependency so Spring Boot’s managed BOM version wins.',
    ].join('\n'),
    codeSnippet: `<dependency>
    <groupId>com.vendor</groupId>
    <artifactId>legacy-sdk</artifactId>
    <version>1.2.0</version>
    <exclusions>
        <exclusion>
            <groupId>com.fasterxml.jackson.core</groupId>
            <artifactId>jackson-databind</artifactId>
        </exclusion>
    </exclusions>
</dependency>`,
    rubric: [
      'Uses dependency:tree to find conflict and excludes old transitive artifact',
    ],
  }),
  q({
    questionId: 'SB-STR-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Spring Boot app has BOTH `spring-boot-starter-web` AND `spring-boot-starter-webflux` on the classpath. Which web server starts?',
    hint: '**Embedded Tomcat (Spring MVC)!** When both are present, Spring Boot prioritizes **Servlet MVC over Reactive WebFlux** (you get WebFlux’s `WebClient` as an HTTP client, while endpoints stay on Tomcat)!',
    mentalModel:
      'Super common in real microservices: teams add `spring-boot-starter-webflux` just to use non-blocking **`WebClient`** inside a traditional Spring MVC service — Tomcat still starts as the server!',
    answerMarkdown: [
      '- **Spring MVC (Tomcat)** wins automatically (`WebApplicationType.SERVLET`).',
      '- You still get **`WebClient`** for outbound HTTP calls (or `RestClient` in Boot 3.2+ without needing WebFlux!).',
    ].join('\n'),
    codeSnippet: `// Both starter-web + starter-webflux present:
//   -> Embedded Tomcat starts (WebApplicationType.SERVLET)
//   -> Spring Boot 3.2+ tip: use RestClient in starter-web if you don't need reactive!`,
    rubric: [
      'States MVC/Tomcat takes precedence over WebFlux/Netty',
    ],
  }),
  q({
    questionId: 'SB-STR-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your company has 15 microservices that all duplicate the exact same logging, tracing, and security filter beans. How do you share them cleanly?',
    hint: 'Package them into a **custom Spring Boot Starter** (`acme-platform-autoconfigure` + `acme-platform-spring-boot-starter`) with `@AutoConfiguration`, `@ConditionalOnMissingBean`, `@ConfigurationProperties`, and `AutoConfiguration.imports`!',
    mentalModel:
      'Instead of copy-pasting boilerplate across 15 repos, every microservice simply adds 1 dependency line and gets standardized logging, tracing, and security automatically — while still being able to override any bean or toggle features via `application.yml`!',
    answerMarkdown: [
      '- Create **`acme-platform-autoconfigure`** with `@AutoConfiguration`, `@ConditionalOnMissingBean`, and `@ConfigurationProperties`.',
      '- Register classes in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.',
      '- Expose via **`acme-platform-spring-boot-starter`** POM.',
    ].join('\n'),
    codeSnippet: `<!-- Every microservice simply adds 1 line: -->
<dependency>
    <groupId>com.acme</groupId>
    <artifactId>acme-platform-spring-boot-starter</artifactId>
    <version>2.1.0</version>
</dependency>`,
    rubric: [
      'Designs custom starter with 2 modules, @ConditionalOnMissingBean, and AutoConfiguration.imports',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-STR-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which naming convention is recommended for a CUSTOM (third-party) Spring Boot starter?',
    hint: 'Official Spring Boot starts with `spring-boot-starter-`!',
    mentalModel: 'Custom/third-party starters should be named **`<name>-spring-boot-starter`**.',
    answerMarkdown: '**`acme-audit-spring-boot-starter`**.',
    codeSnippet: `<!-- Official: spring-boot-starter-web -->
<!-- Custom:   acme-audit-spring-boot-starter -->`,
    options: [
      { id: 'A', text: 'spring-boot-starter-acme-audit' },
      { id: 'B', text: 'acme-audit-spring-boot-starter' },
      { id: 'C', text: 'boot-starter-audit' },
      { id: 'D', text: 'spring-audit-auto' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows official vs custom starter naming rule'],
    tags: ['Spring Boot', 'Starters', 'MCQ'],
  }),
  q({
    questionId: 'SB-STR-013',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'When BOTH `spring-boot-starter-web` and `spring-boot-starter-webflux` are on the classpath, which server does Spring Boot start by default?',
    hint: 'Servlet vs Reactive precedence!',
    mentalModel: 'Spring Boot defaults to **Spring MVC with embedded Tomcat** (`SERVLET`).',
    answerMarkdown: '**Embedded Tomcat (Spring MVC)**.',
    codeSnippet: `// starter-web + starter-webflux -> Tomcat (WebApplicationType.SERVLET)`,
    options: [
      { id: 'A', text: 'Embedded Netty (WebFlux)' },
      { id: 'B', text: 'Embedded Tomcat (Spring MVC)' },
      { id: 'C', text: 'Both servers start on different ports' },
      { id: 'D', text: 'Startup fails with conflict exception' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows MVC/Tomcat wins when both starters are present'],
    tags: ['Spring Boot', 'Web', 'WebFlux', 'MCQ'],
  }),
  q({
    questionId: 'SB-STR-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which embedded server is included by default in `spring-boot-starter-web`?',
    hint: 'Classic Java servlet container!',
    mentalModel: '`spring-boot-starter-web` includes **Apache Tomcat** by default.',
    answerMarkdown: '**Apache Tomcat**.',
    codeSnippet: `<!-- Default in spring-boot-starter-web: spring-boot-starter-tomcat -->`,
    options: [
      { id: 'A', text: 'Netty' },
      { id: 'B', text: 'Apache Tomcat' },
      { id: 'C', text: 'Jetty' },
      { id: 'D', text: 'Undertow' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Tomcat is default in starter-web'],
    tags: ['Spring Boot', 'Tomcat', 'MCQ'],
  }),
  q({
    questionId: 'SB-STR-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'If a Maven project already inherits from a custom company `<parent>` POM, how should it import Spring Boot’s managed dependency versions?',
    hint: 'Maven `<dependencyManagement>` BOM!',
    mentalModel: 'Import **`spring-boot-dependencies`** with `<type>pom</type>` and `<scope>import</scope>`.',
    answerMarkdown: 'Import **`spring-boot-dependencies`** inside `<dependencyManagement>` with `type=pom` and `scope=import`.',
    codeSnippet: `<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-dependencies</artifactId>
            <version>3.4.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>`,
    options: [
      { id: 'A', text: 'Add a second <parent> tag in pom.xml' },
      { id: 'B', text: 'Import spring-boot-dependencies in <dependencyManagement> with type=pom and scope=import' },
      { id: 'C', text: 'Copy every JAR version manually into each module' },
      { id: 'D', text: 'Use spring-boot-starter-parent as a regular compile dependency' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows BOM import pattern for Maven'],
    tags: ['Spring Boot', 'Maven', 'BOM', 'MCQ'],
  }),
];
