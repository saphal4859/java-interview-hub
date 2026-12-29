import type { Question } from '../types.js';

const TS = '2026-12-30T00:02:00.000Z';
const BATCH = 'SB-ACT-16';
const CONCEPT = 'spring.spring-boot.actuator';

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
    tags: ['Spring Boot', 'Actuator', 'Observability', 'Kubernetes'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const ACTUATOR_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-ACT-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Spring Boot Actuator, and what are its most important endpoints?',
    hint: '**Production-ready observability endpoints** added by `spring-boot-starter-actuator`: **`/actuator/health`**, **`/metrics`**, **`/prometheus`**, **`/info`**, **`/env`**, **`/beans`**, **`/mappings`**, **`/threaddump`**, and **`/heapdump`**!',
    mentalModel:
      'Think of Actuator as your microservice’s **dashboard and vital signs monitor**! Without writing a single controller, it gives Kubernetes health probes, Prometheus metrics, thread dumps, and live config inspection out of the box.',
    answerMarkdown: [
      '- **`/actuator/health`:** App UP/DOWN + DB/Redis/Kafka checks (plus `/liveness` & `/readiness`).',
      '- **`/actuator/metrics` & `/actuator/prometheus`:** Micrometer JVM, HTTP, HikariCP, and custom metrics.',
      '- **`/actuator/info`:** App version, Git commit, build time.',
      '- **Diagnostics (KEEP PRIVATE!):** `/env`, `/beans`, `/mappings`, `/conditions`, `/threaddump`, `/heapdump`, `/loggers`.',
    ].join('\n'),
    codeSnippet: `// application.yml (expose ONLY safe endpoints on public/internal management port!)
// management:
//   server:
//     port: 9091 # Separate internal port — NOT exposed via Ingress!
//   endpoints:
//     web:
//       exposure:
//         include: health,info,prometheus`,
    rubric: [
      'Names key endpoints (health, metrics/prometheus, info, env, threaddump, loggers)',
      'Mentions restricting sensitive endpoints in production',
    ],
  }),
  q({
    questionId: 'SB-ACT-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which Actuator endpoint is exposed over HTTP by default in Spring Boot 3?',
    hint: '**ONLY `/actuator/health`!** All other endpoints (`env`, `beans`, `metrics`, `heapdump`, `loggers`) are **hidden by default** for security!',
    mentalModel:
      'Huge security win in Spring Boot 2+/3+: instead of accidentally leaking secrets via `/actuator/env` or full JVM memory via `/actuator/heapdump`, only **`health`** is exposed over HTTP until you explicitly opt in!',
    answerMarkdown: [
      '- **Default HTTP exposure:** **Only `/actuator/health`**.',
      '- You must explicitly list additional endpoints under **`management.endpoints.web.exposure.include`**.',
    ].join('\n'),
    codeSnippet: `// Expose health + prometheus + info ONLY (never expose "*" publicly in prod!):
// management.endpoints.web.exposure.include=health,info,prometheus`,
    rubric: [
      'States ONLY /actuator/health is exposed by default over HTTP',
    ],
  }),
  q({
    questionId: 'SB-ACT-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Kubernetes Liveness (`/health/liveness`) and Readiness (`/health/readiness`) probes in Spring Boot Actuator?',
    hint: '**Liveness** = *“Is my JVM process alive or deadlocked? (If DOWN → **RESTART pod**!)”*. **Readiness** = *“Am I ready to accept HTTP traffic? (If DOWN → **remove from Load Balancer, DO NOT restart!**)”*!',
    mentalModel:
      'Critical K8s outage lesson: **NEVER put a Database/Redis check inside Liveness!** If Postgres hiccups for 10 seconds and Liveness fails, Kubernetes **kills and restarts ALL your healthy pods in a crash loop**, turning a 10-second blip into a 10-minute total outage!',
    answerMarkdown: [
      '| Probe | Endpoint | When DOWN, K8s Action | What It Should Check |',
      '| --- | --- | --- | --- |',
      '| **Liveness** | `/actuator/health/liveness` | **Kills & restarts** the pod | Internal JVM state only (**NOT** DB/Redis!) |',
      '| **Readiness** | `/actuator/health/readiness` | **Stops routing traffic** (keeps pod alive!) | Dependencies needed to serve traffic (DB, Kafka) |',
    ].join('\n'),
    codeSnippet: `// application.yml:
// management:
//   endpoint:
//     health:
//       probes:
//         enabled: true
//       group:
//         readiness:
//           include: readinessState,db,redis
//         liveness:
//           include: livenessState  # NO db/redis here! Avoid restart storms!`,
    rubric: [
      'Distinguishes restart (liveness) vs remove-from-traffic (readiness)',
      'Warns against putting DB/external checks inside liveness probe',
    ],
  }),
  q({
    questionId: 'SB-ACT-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you create a custom HealthIndicator in Spring Boot Actuator?',
    hint: 'Implement **`HealthIndicator`** (`public Health health()`), annotate with **`@Component`**, and return **`Health.up().withDetail(...)`** or **`Health.down(ex)`**!',
    mentalModel:
      'Spring automatically names the health entry from your bean name (minus `"HealthIndicator"` suffix — e.g., `PaymentGatewayHealthIndicator` → `"paymentGateway"` in `/actuator/health`)!',
    answerMarkdown: [
      '- Implement **`HealthIndicator`** and override **`health()`**.',
      '- Return `Health.up()`, `Health.down()`, or `Health.outOfService()` with optional `.withDetail(k, v)`.',
    ].join('\n'),
    codeSnippet: `@Component
class PaymentGatewayHealthIndicator implements HealthIndicator {
    @Override
    public Health health() {
        boolean reachable = pingGateway();
        return reachable
            ? Health.up().withDetail("gateway", "stripe").build()
            : Health.down().withDetail("gateway", "stripe-unreachable").build();
    }
    private boolean pingGateway() { return true; }
}`,
    rubric: [
      'Implements HealthIndicator.health() returning Health.up()/down() with details',
    ],
  }),
  q({
    questionId: 'SB-ACT-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you secure Actuator endpoints in production?',
    hint: '**4 production defenses:** **(1) Never expose `*` publicly**, **(2) Move Actuator to a separate internal port (`management.server.port: 9091`)**, **(3) Require auth (`ADMIN` role) via Spring Security**, **(4) Mask sensitive keys in `/env`!**',
    mentalModel:
      'Exposing `/actuator/env` or `/actuator/heapdump` to the public internet is one of the fastest ways to leak **ALL your database passwords, JWT secrets, and customer PII**!',
    answerMarkdown: [
      '- **1.** Expose only needed endpoints (`health,info,prometheus`).',
      '- **2.** Bind **`management.server.port: 9091`** on an internal-only network (not routed by public Ingress/API Gateway).',
      '- **3.** Protect sensitive endpoints with **Spring Security** (`hasRole("OPS")`).',
      '- **4.** Keep `show-details: when-authorized` and `show-values: never` (default in Boot 3!).',
    ].join('\n'),
    codeSnippet: `// SecurityFilterChain snippet:
http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/actuator/health/**").permitAll()
    .requestMatchers("/actuator/**").hasRole("ADMIN")
    .anyRequest().authenticated()
);`,
    rubric: [
      'Mentions separate management port, minimal exposure, Spring Security, and masked values',
    ],
  }),
  q({
    questionId: 'SB-ACT-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you change a package’s log level from INFO to DEBUG at RUNTIME WITHOUT restarting your Spring Boot app?',
    hint: 'Send a **`POST` to `/actuator/loggers/{packageName}`** with JSON **`{"configuredLevel": "DEBUG"}`** — takes effect **instantly**, and reset back to `null` (inherit) when done!',
    mentalModel:
      'Total lifesaver during a live production incident! Debug a single noisy service class for 2 minutes, catch the bug, then flip it back to `INFO` with zero pod restart!',
    answerMarkdown: [
      '- Enable `loggers` endpoint (internal/secured only!).',
      '- `POST /actuator/loggers/com.acme.orders` with `{"configuredLevel": "DEBUG"}`.',
      '- Set `"configuredLevel": null` to reset back to default.',
    ].join('\n'),
    codeSnippet: `// Live runtime log level change (NO restart needed!):
// POST http://internal:9091/actuator/loggers/com.acme.orders
// Content-Type: application/json
// { "configuredLevel": "DEBUG" }`,
    rubric: [
      'Shows POST /actuator/loggers/{logger} with configuredLevel JSON payload',
    ],
  }),
  q({
    questionId: 'SB-ACT-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Boot Actuator integrate with Micrometer and Prometheus/Grafana?',
    hint: 'Micrometer is the **SLF4J of metrics**! Add **`micrometer-registry-prometheus`**, expose **`/actuator/prometheus`**, and Prometheus **scrapes** all JVM + HTTP + HikariCP + custom **`Counter`/`Timer`** metrics automatically!',
    mentalModel:
      'Your app records vendor-neutral Micrometer metrics (`meterRegistry.counter("orders.created").increment()`), and switching from Prometheus to Datadog or CloudWatch is just swapping a Maven dependency!',
    answerMarkdown: [
      '- **Micrometer** provides vendor-neutral metric APIs (`Counter`, `Timer`, `Gauge`, `DistributionSummary`).',
      '- Adding `micrometer-registry-prometheus` auto-exposes **`/actuator/prometheus`** in Prometheus scrape format.',
    ].join('\n'),
    codeSnippet: `@Service
class OrderMetrics {
    private final Counter ordersCreated;

    OrderMetrics(MeterRegistry registry) {
        this.ordersCreated = Counter.builder("orders.created")
            .tag("channel", "web")
            .description("Total orders placed")
            .register(registry);
    }

    void recordOrder() { ordersCreated.increment(); }
}`,
    rubric: [
      'Explains Micrometer abstraction + /actuator/prometheus scrape endpoint + Counter/Timer',
    ],
  }),
  q({
    questionId: 'SB-ACT-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `/actuator/health` compute its overall status when multiple HealthIndicators exist?',
    hint: 'By default, **`SimpleStatusAggregator`** picks the **highest severity** (`DOWN > OUT_OF_SERVICE > UP > UNKNOWN`) — so if **ANY single indicator is `DOWN`**, the overall status becomes **`DOWN` (HTTP `503 Service Unavailable`)**!',
    mentalModel:
      'Worst-case wins! One broken DB connection flips `/actuator/health` from `200 OK {status: "UP"}` to **`503 Service Unavailable {status: "DOWN"}`**.',
    answerMarkdown: [
      '- Default order (most severe first): **`DOWN` → `OUT_OF_SERVICE` → `UP` → `UNKNOWN`**.',
      '- Overall `DOWN` / `OUT_OF_SERVICE` returns **HTTP `503`**. `UP` returns **HTTP `200`**.',
    ].join('\n'),
    codeSnippet: `// Severity order:
//   DOWN (503) > OUT_OF_SERVICE (503) > UP (200) > UNKNOWN (200)`,
    rubric: [
      'Explains worst-severity aggregation and HTTP 503 for DOWN',
    ],
  }),
  // Scenario-based (4)
  q({
    questionId: 'SB-ACT-009',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: During a brief 15-second Redis outage, ALL 12 of your healthy Kubernetes pods suddenly went into CrashLoopBackOff! Why?',
    hint: '**Redis was included in the Kubernetes *Liveness* probe!** Move Redis to **Readiness** (or make Redis non-fatal for cached-fallback endpoints) so K8s stops killing healthy pods!',
    mentalModel:
      'One of the #1 real-world K8s + Spring Boot Actuator outage post-mortems!',
    answerMarkdown: [
      '- **Cause:** External dependency (`redis`) included in **liveness probe** caused K8s to restart all pods instead of just draining traffic.',
      '- **Fix:** Keep **`liveness`** strictly to `livenessState` (internal JVM health only). Put required dependencies only in **`readiness`**.',
    ].join('\n'),
    codeSnippet: `// liveness  -> include: livenessState       (NEVER external DB/Redis!)
// readiness -> include: readinessState,db   (Drain traffic if DB unreachable)`,
    rubric: [
      'Identifies external dependency inside liveness probe causing restart storm',
    ],
  }),
  q({
    questionId: 'SB-ACT-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A security audit flagged that `/actuator/env` and `/actuator/heapdump` are publicly reachable on your API domain. Fix it immediately!',
    hint: 'Restrict **`exposure.include`** to `health,info,prometheus`, bind Actuator to **`management.server.port: 9091`** (internal only), and block `/actuator/**` (except `/health`) in API Gateway + Spring Security!',
    mentalModel:
      'Defense in depth: expose minimum endpoints + separate internal port + Spring Security auth + API Gateway block rule!',
    answerMarkdown: [
      '- Remove `*` from `management.endpoints.web.exposure.include` (keep only `health,info,prometheus`).',
      '- Move Actuator to internal **`management.server.port: 9091`** not exposed by Ingress.',
      '- Secure with Spring Security and keep `show-values: never`.',
    ].join('\n'),
    codeSnippet: `// management.endpoints.web.exposure.include=health,info,prometheus
// management.server.port=9091
// management.endpoint.env.show-values=never`,
    rubric: [
      'Restricts exposure, separates management port, adds auth, masks values',
    ],
  }),
  q({
    questionId: 'SB-ACT-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Production CPU just spiked to 95%, and you want to see which threads are burning CPU right now without SSHing into the pod. Which Actuator endpoints help?',
    hint: '**`/actuator/threaddump`** (live JSON thread dump showing `RUNNABLE`/`BLOCKED`/`WAITING` stack traces!) + **`/actuator/metrics/jvm.threads.states`** + **`/actuator/metrics/process.cpu.usage`**!',
    mentalModel:
      'Grab 2–3 thread dumps 5 seconds apart from the internal Actuator port to instantly spot infinite loops, lock contention, or exhausted pools!',
    answerMarkdown: [
      '- **`/actuator/threaddump`:** Live stack traces for all JVM threads.',
      '- **`/actuator/metrics/jvm.threads.states`:** Count of `RUNNABLE` vs `BLOCKED` vs `WAITING` threads.',
      '- For memory leaks (not CPU): **`/actuator/heapdump`** (internal only, very sensitive!).',
    ].join('\n'),
    codeSnippet: `// GET http://internal:9091/actuator/threaddump
// Inspect threads with threadState == "RUNNABLE" or "BLOCKED"!`,
    rubric: [
      'Names /actuator/threaddump and JVM CPU/thread metrics',
    ],
  }),
  q({
    questionId: 'SB-ACT-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to show database/disk health details inside `/actuator/health` ONLY to authorized ops users, not anonymous callers. How?',
    hint: 'Set **`management.endpoint.health.show-details=when-authorized`**!',
    mentalModel:
      'Anonymous callers just see `{"status": "UP"}`, while authenticated `ADMIN`/`OPS` users see full component details (`db`, `diskSpace`, `redis`)!',
    answerMarkdown: [
      '- Configure **`management.endpoint.health.show-details=when-authorized`** (options: `never`, `when-authorized`, `always`).',
    ].join('\n'),
    codeSnippet: `// management.endpoint.health.show-details=when-authorized
// management.endpoint.health.roles=ADMIN,OPS`,
    rubric: [
      'Uses show-details=when-authorized',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-ACT-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Actuator endpoint is exposed over HTTP by default in Spring Boot 3?',
    hint: 'Security-by-default!',
    mentalModel: 'Only **`/actuator/health`** is exposed over HTTP by default in Spring Boot 3.',
    answerMarkdown: '**`/actuator/health`** only.',
    codeSnippet: `// Default HTTP exposure: health ONLY`,
    options: [
      { id: 'A', text: 'All endpoints (*)' },
      { id: 'B', text: 'Only /actuator/health' },
      { id: 'C', text: '/actuator/health and /actuator/env' },
      { id: 'D', text: 'None' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows default HTTP exposure is health only'],
    tags: ['Spring Boot', 'Actuator', 'MCQ'],
  }),
  q({
    questionId: 'SB-ACT-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What HTTP status code does `/actuator/health` return by default when a HealthIndicator reports `DOWN`?',
    hint: 'Service unavailable!',
    mentalModel: 'A `DOWN` or `OUT_OF_SERVICE` status returns **HTTP `503 Service Unavailable`**.',
    answerMarkdown: '**`503 Service Unavailable`**.',
    codeSnippet: `// UP -> 200 OK | DOWN / OUT_OF_SERVICE -> 503 Service Unavailable`,
    options: [
      { id: 'A', text: '200 OK' },
      { id: 'B', text: '404 Not Found' },
      { id: 'C', text: '500 Internal Server Error' },
      { id: 'D', text: '503 Service Unavailable' },
    ],
    correctAnswers: ['D'],
    rubric: ['Knows DOWN maps to HTTP 503'],
    tags: ['Spring Boot', 'Actuator', 'MCQ'],
  }),
  q({
    questionId: 'SB-ACT-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Kubernetes probe should check external dependencies like PostgreSQL or Redis?',
    hint: 'Drain traffic vs restart pod!',
    mentalModel: 'External dependencies belong in **Readiness**, **never** Liveness (to avoid restart storms!).',
    answerMarkdown: '**Readiness probe** (`/actuator/health/readiness`).',
    codeSnippet: `// Readiness failure -> stop routing traffic (NO restart!)
// Liveness failure  -> restart pod!`,
    options: [
      { id: 'A', text: 'Liveness probe' },
      { id: 'B', text: 'Readiness probe' },
      { id: 'C', text: 'Both equally' },
      { id: 'D', text: 'Neither — use /actuator/env' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows external deps belong in readiness, not liveness'],
    tags: ['Spring Boot', 'Kubernetes', 'Actuator', 'MCQ'],
  }),
  q({
    questionId: 'SB-ACT-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Actuator endpoint lets you change logging levels dynamically at runtime without restarting the app?',
    hint: 'POST JSON `configuredLevel`!',
    mentalModel: '**`POST /actuator/loggers/{name}`** updates log levels live.',
    answerMarkdown: '**`/actuator/loggers`**.',
    codeSnippet: `// POST /actuator/loggers/com.acme.service { "configuredLevel": "DEBUG" }`,
    options: [
      { id: 'A', text: '/actuator/env' },
      { id: 'B', text: '/actuator/loggers' },
      { id: 'C', text: '/actuator/beans' },
      { id: 'D', text: '/actuator/configprops' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows /actuator/loggers endpoint'],
    tags: ['Spring Boot', 'Actuator', 'MCQ'],
  }),
];
