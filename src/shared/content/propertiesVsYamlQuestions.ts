import type { Question } from '../types.js';

const TS = '2026-12-29T23:59:00.000Z';
const BATCH = 'SB-PY-15';
const CONCEPT = 'spring.spring-boot.application-properties-vs-yaml';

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
    codeLang: 'yaml',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Boot', 'Configuration', 'YAML', 'Properties'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const PROPERTIES_VS_YAML_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-PY-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the key differences between `application.properties` and `application.yml`?',
    hint: 'Same Spring Boot **`Environment`**, different syntax! **YAML** = **hierarchical, readable, supports lists/multi-document (`---`)**; **Properties** = **flat key=value, zero indentation bugs, supports `@PropertySource`!**',
    mentalModel:
      'Spring Boot parses **both** formats into the exact same flat key-value `Environment` internally! Pick **YAML** for clean nested microservice configs (and multi-profile docs in one file) — just watch whitespace indentation carefully!',
    answerMarkdown: [
      '| Feature | `application.properties` | `application.yml` |',
      '| --- | --- | --- |',
      '| **Syntax** | Flat `key=value` | Hierarchical (indentation-based) |',
      '| **Readability** | Repetitive prefixes | **Cleaner for nested config** |',
      '| **Lists / maps** | Indexed (`items[0]=a`) | Native YAML lists (`- a`) |',
      '| **Multi-document** | Supported in Boot 2.4+ (`#---`) | Native **`---`** separator |',
      '| **`@PropertySource`** | **Supported** | Not supported by default |',
      '| **Precedence (if both exist)** | **Wins over `.yml`!** | Lower than `.properties` |',
    ].join('\n'),
    codeSnippet: `# application.yml (clean nested structure + native list!)
server:
  port: 8080
app:
  allowed-origins:
    - https://app.example.com
    - https://admin.example.com

# Equivalent application.properties:
# server.port=8080
# app.allowed-origins[0]=https://app.example.com
# app.allowed-origins[1]=https://admin.example.com`,
    rubric: [
      'Compares syntax, readability, lists, multi-doc, @PropertySource, and precedence',
    ],
  }),
  q({
    questionId: 'SB-PY-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'If BOTH `application.properties` and `application.yml` exist in `src/main/resources/` with the same key, which one wins?',
    hint: '**`application.properties` ALWAYS WINS over `application.yml`!** (Same rule for profile-specific files: `application-prod.properties` beats `application-prod.yml`!)',
    mentalModel:
      'Never keep both files in the same project — it confuses everyone and causes silent overrides! If both exist, **`.properties` takes higher precedence**.',
    answerMarkdown: [
      '- **`application.properties` wins** over `application.yml` in the same location.',
      '- **Best practice:** Pick **one format consistently** across a repo (most teams standardize on YAML).',
    ].join('\n'),
    codeSnippet: `# application.properties: server.port=9090
# application.yml:        server.port: 8080
# RESULT -> app starts on port 9090 (.properties wins!)`,
    rubric: [
      'States application.properties beats application.yml',
    ],
  }),
  q({
    questionId: 'SB-PY-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is Spring Boot’s externalized configuration precedence order (highest to lowest)?',
    hint: 'Top 5 to memorize: **1. CLI args (`--server.port=9000`) → 2. JVM `-D` system properties → 3. OS Environment Variables (`SERVER_PORT=9000`) → 4. External `application-{profile}.yml` → 5. Classpath `application-{profile}.yml` → 6. Classpath `application.yml`!**',
    mentalModel:
      'Think **most specific / closest to runtime WINS**:\n- **Highest:** Command-line flags (`--port=9000`) > JVM system props (`-D`) > **OS Env Vars** (Kubernetes ConfigMap/Secrets!).\n- **Middle:** Profile-specific YAML (`application-prod.yml`) > default `application.yml`.\n- **Lowest:** Hardcoded defaults (`@Value("${port:8080}")`).',
    answerMarkdown: [
      '- **1. *(Highest)* Command-line arguments** (`--server.port=9000`).',
      '- **2. Java System properties** (`-Dserver.port=9000`).',
      '- **3. OS Environment variables** (`SERVER_PORT=9000`).',
      '- **4. External config files** (outside JAR) > **inside JAR (`classpath:`)**.',
      '- **5. Profile-specific files** (`application-prod.yml`) > default `application.yml`.',
      '- **6. *(Lowest)* Default values** in code (`@Value("${x:default}")`).',
    ].join('\n'),
    codeSnippet: `# Example: all 4 set simultaneously for server.port
# application.yml:      8080
# application-prod.yml: 8081
# ENV SERVER_PORT:      8082
# CLI --server.port:    9000  <-- WINNER!`,
    rubric: [
      'Orders CLI args > JVM props > Env vars > profile files > default file > code defaults',
    ],
  }),
  q({
    questionId: 'SB-PY-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is relaxed binding in Spring Boot (for env vars vs YAML vs Java)?',
    hint: 'Spring Boot **automatically maps** `MY_APP_MAX_RETRIES` (env var), `my-app.max-retries` (kebab-case YAML), `myApp.maxRetries` (camelCase), and `MY.APP.MAX.RETRIES` to the **exact same Java field `maxRetries`**!',
    mentalModel:
      'Because Linux/Docker/Kubernetes env vars don’t allow dots or dashes, **relaxed binding** lets you pass **`SPRING_DATASOURCE_URL`** directly in K8s and Spring Boot binds it cleanly to `spring.datasource.url`!',
    answerMarkdown: [
      '- **Kebab-case (recommended in YAML/properties):** `payment.max-retry-count`',
      '- **Environment variable (K8s/Docker):** `PAYMENT_MAX_RETRY_COUNT` (replace `.`/`-` with `_`, uppercase).',
      '- **Java field:** `maxRetryCount` (`@ConfigurationProperties`).',
    ].join('\n'),
    codeSnippet: `# All bind identically to PaymentProps.maxRetryCount:
# YAML:     payment.max-retry-count: 3
# Env var:  PAYMENT_MAX_RETRY_COUNT=3
# CLI arg:  --payment.maxRetryCount=3`,
    rubric: [
      'Explains kebab-case, camelCase, and UPPER_SNAKE_CASE env var mapping',
    ],
  }),
  q({
    questionId: 'SB-PY-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do multi-document YAML files work with `spring.config.activate.on-profile` (Spring Boot 2.4+)?',
    hint: 'Separate sections with **`---`** and guard each profile block with **`spring.config.activate.on-profile: prod`**!',
    mentalModel:
      'Before Boot 2.4, people used `spring.profiles: prod` inside `---` blocks. Boot 2.4+ replaced it with the cleaner **`spring.config.activate.on-profile`**!',
    answerMarkdown: [
      '- Put shared defaults at the top of `application.yml`.',
      '- Separate profile overrides with **`---`** and **`spring.config.activate.on-profile: <profile>`**.',
    ].join('\n'),
    codeSnippet: `server:
  port: 8080
---
spring:
  config:
    activate:
      on-profile: dev
logging:
  level:
    root: DEBUG
---
spring:
  config:
    activate:
      on-profile: prod
logging:
  level:
    root: INFO`,
    rubric: [
      'Uses --- and spring.config.activate.on-profile',
    ],
  }),
  q({
    questionId: 'SB-PY-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle YAML gotchas like tabs, colons, booleans (`yes`/`no`/`on`/`off`), and leading zeros?',
    hint: '**NEVER use tabs** (only spaces!), **quote strings containing `:`, `#`, `@`**, quote **postal codes/IDs with leading zeros (`"00123"`)**, and quote **country code `"NO"`** (YAML 1.1 treats unquoted `NO`/`yes`/`off` as boolean `false`/`true`!)!',
    mentalModel:
      'The infamous **“Norway problem”** in YAML: `country: NO` parses as boolean **`false`**, breaking your app silently! Always wrap ambiguous strings in double quotes!',
    answerMarkdown: [
      '- **Spaces only** (tabs throw `ScannerException`).',
      '- **Quote special strings:** `"NO"`, `"yes"`, `"00123"`, `"https://..."`, `"${ENV}"`.',
    ].join('\n'),
    codeSnippet: `app:
  country: "NO"           # Unquoted NO parses as boolean false in YAML 1.1!
  zip-code: "00123"       # Quoted so leading zeros aren't dropped!
  token-prefix: "Bearer:" # Quoted because of ':'`,
    rubric: [
      'Lists tabs, Norway/boolean trap, leading zeros, and colons',
    ],
  }),
  q({
    questionId: 'SB-PY-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `spring.config.import` (Spring Boot 2.4+), and how does it help in microservices?',
    hint: 'Lets `application.yml` **pull external config files or Config Server / Vault / AWS Secrets Manager** cleanly with `optional:` support!',
    mentalModel:
      'Replaces legacy `bootstrap.yml`! Use `spring.config.import=optional:configserver:http://config:8888` or `optional:file:./secrets.yml`.',
    answerMarkdown: [
      '- Declaratively imports extra property files, Spring Cloud Config Server, Vault, or AWS Secrets Manager.',
      '- Prefix with **`optional:`** so local dev doesn’t crash if the remote source isn’t present.',
    ].join('\n'),
    codeSnippet: `spring:
  config:
    import:
      - optional:configserver:http://config-server:8888
      - optional:file:./local-overrides.yml`,
    rubric: [
      'Explains spring.config.import and optional: prefix',
    ],
  }),
  q({
    questionId: 'SB-PY-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should you NEVER commit secrets (DB passwords, JWT keys, API keys) into `application.yml`?',
    hint: 'Git history keeps secrets **forever**! Inject via **OS environment variables**, **Kubernetes Secrets**, **HashiCorp Vault**, or **AWS Secrets Manager / GCP Secret Manager**!',
    mentalModel:
      'Reference `${DB_PASSWORD}` inside `application.yml` (with NO real default!) so production injects it securely at runtime and startup fails fast if it’s missing!',
    answerMarkdown: [
      '- Store only placeholders (`${DB_PASSWORD}`) in `application.yml`.',
      '- Inject real values from **K8s Secrets, Vault, or Cloud Secret Manager**.',
    ].join('\n'),
    codeSnippet: `spring:
  datasource:
    url: \${DB_URL}
    username: \${DB_USERNAME}
    password: \${DB_PASSWORD} # Injected securely from K8s Secret / Vault!`,
    rubric: [
      'Uses env placeholders and names secret management tools',
    ],
  }),
  // Scenario-based (3)
  q({
    questionId: 'SB-PY-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You updated `server.port: 9090` in `application.yml`, restarted the app, and it STILL starts on port 8080! Why?',
    hint: 'Check **(1) `application.properties` exists** and overrides `.yml`, **(2) `SERVER_PORT=8080` env var / CLI flag** is set, **(3) wrong YAML indentation** (`port` not nested under `server:`), or **(4) `application-dev.yml` overriding it**!',
    mentalModel:
      'Hit `/actuator/env/server.port` — Actuator tells you the **exact property source file/line** that won!',
    answerMarkdown: [
      '- Check `/actuator/env/server.port` (shows exact winning source!).',
      '- Common culprits: stray `application.properties`, `SERVER_PORT` env var, active profile YAML, or indentation mistake.',
    ].join('\n'),
    codeSnippet: `# Quick check via Actuator:
# GET http://localhost:8080/actuator/env/server.port
# Shows exact winning source (e.g., systemEnvironment vs application.properties)!`,
    rubric: [
      'Checks precedence sources and suggests /actuator/env',
    ],
  }),
  q({
    questionId: 'SB-PY-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app fails on startup with `Could not resolve placeholder \x27api.secret\x27 in value "${api.secret}"`. How do you handle defaults safely?',
    hint: 'Add a default **`:fallback`** (`@Value("${api.secret:}")`) ONLY if truly optional — for **required secrets**, **fail-fast startup is actually desired**, so fix the missing env var!',
    mentalModel:
      'Spring’s `${key:default}` syntax works in both `@Value` and `application.yml`!',
    answerMarkdown: [
      '- For optional properties: supply a default (`${timeout:3000}`).',
      '- For required secrets: leave without default so startup fails fast when misconfigured.',
    ].join('\n'),
    codeSnippet: `api:
  timeout-ms: \${API_TIMEOUT_MS:3000} # Safe default!
  secret: \${API_SECRET}             # Required — fails fast if missing!`,
    rubric: [
      'Distinguishes safe default syntax vs fail-fast required secrets',
    ],
  }),
  q({
    questionId: 'SB-PY-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring `@PropertySource("classpath:custom.yml")` annotation fails to load your YAML keys! Why?',
    hint: '**`@PropertySource` only supports `.properties` and XML by default!** Use **`spring.config.import=classpath:custom.yml`** (Boot 2.4+!) instead!',
    mentalModel:
      'Classic Spring trap! `spring.config.import` natively understands YAML and requires zero custom `PropertySourceFactory` boilerplate!',
    answerMarkdown: [
      '- `@PropertySource` does **not** parse YAML out of the box.',
      '- **Fix:** Use **`spring.config.import: classpath:custom.yml`** in `application.yml`.',
    ].join('\n'),
    codeSnippet: `# application.yml (cleanest fix in Spring Boot 2.4+):
spring:
  config:
    import: classpath:custom.yml`,
    rubric: [
      'Knows @PropertySource ignores YAML and fixes with spring.config.import',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-PY-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'If both `application.properties` and `application.yml` define `server.port` in `src/main/resources/`, which value wins?',
    hint: 'Properties vs YAML precedence!',
    mentalModel: '**`application.properties`** always takes precedence over `application.yml` in the same location.',
    answerMarkdown: '**`application.properties`** wins.',
    codeSnippet: `# application.properties beats application.yml in the same directory!`,
    options: [
      { id: 'A', text: 'application.yml' },
      { id: 'B', text: 'application.properties' },
      { id: 'C', text: 'Startup fails with conflict' },
      { id: 'D', text: 'Randomly chosen' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows .properties beats .yml'],
    tags: ['Spring Boot', 'Configuration', 'MCQ'],
  }),
  q({
    questionId: 'SB-PY-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which has the HIGHEST precedence among these Spring Boot configuration sources?',
    hint: 'Closest to the running command!',
    mentalModel: '**Command-line arguments (`--key=value`)** beat env vars, profile files, and default files.',
    answerMarkdown: '**Command-line arguments** (`--server.port=9090`).',
    codeSnippet: `# CLI args > JVM -D props > OS Env Vars > application-{profile}.yml > application.yml`,
    options: [
      { id: 'A', text: 'application.yml' },
      { id: 'B', text: 'application-prod.yml' },
      { id: 'C', text: 'OS Environment Variables' },
      { id: 'D', text: 'Command-line arguments (--key=value)' },
    ],
    correctAnswers: ['D'],
    rubric: ['Knows CLI arguments have highest precedence'],
    tags: ['Spring Boot', 'Configuration', 'MCQ'],
  }),
  q({
    questionId: 'SB-PY-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In Spring Boot 1.x/YAML 1.1, what does unquoted `country: NO` parse to?',
    hint: 'The infamous “Norway problem”!',
    mentalModel: 'YAML 1.1 treats unquoted `NO`, `yes`, `on`, `off` as booleans — so `NO` becomes **`false`**! Always quote `"NO"`.',
    answerMarkdown: 'Boolean **`false`** — always quote `"NO"`.',
    codeSnippet: `country: "NO" # Quote to keep as String "NO"!`,
    options: [
      { id: 'A', text: 'String "NO"' },
      { id: 'B', text: 'Boolean false' },
      { id: 'C', text: 'null' },
      { id: 'D', text: 'Throws parse error' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows YAML boolean coercion trap'],
    tags: ['Spring Boot', 'YAML', 'Trap', 'MCQ'],
  }),
  q({
    questionId: 'SB-PY-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which environment variable maps to `spring.datasource.url` via Spring Boot relaxed binding?',
    hint: 'Replace dots/dashes with `_` and uppercase!',
    mentalModel: '**`SPRING_DATASOURCE_URL`** binds automatically to `spring.datasource.url`.',
    answerMarkdown: '**`SPRING_DATASOURCE_URL`**.',
    codeSnippet: `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/orders`,
    options: [
      { id: 'A', text: 'SPRING.DATASOURCE.URL' },
      { id: 'B', text: 'SPRING_DATASOURCE_URL' },
      { id: 'C', text: 'spring-datasource-url' },
      { id: 'D', text: 'DB_SPRING_URL' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows env var relaxed binding rule'],
    tags: ['Spring Boot', 'Relaxed Binding', 'MCQ'],
  }),
];
