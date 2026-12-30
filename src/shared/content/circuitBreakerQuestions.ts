import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-CB-30';
const CONCEPT = 'microservices.resilience-and-distributed-data.circuit-breaker-pattern';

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
    | 'hint'
    | 'mentalModel'
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
    hint?: string;
    mentalModel?: string;
    followUps?: Question['followUps'];
    rubric?: string[];
    tags?: string[];
    options?: Question['options'];
    correctAnswers?: string[];
  },
): Question {
  return {
    conceptId: CONCEPT,
    trackId: 'microservices',
    groupName: 'Resilience and distributed data',
    codeSnippet: '',
    codeLang: 'yaml',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'Resilience', 'Circuit Breaker'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CIRCUIT_BREAKER_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-CB-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Circuit Breaker Pattern** in microservices?',
    answerMarkdown: `### Home Electrical Fuse Analogy!

Just like a breaker in your house **cuts power** before a faulty toaster burns the whole house down, a software **Circuit Breaker** stops calling a failing downstream service so it **doesn't crash your entire system** (cascading failure)!

- Gives the struggling service **breathing room to recover**.
- Fails **instantly** (1ms fallback) instead of waiting 30s for timeouts!`,
    codeSnippet: `@CircuitBreaker(name = "paymentService", fallbackMethod = "paymentFallback")
public PaymentResult charge(Order order) {
    return paymentClient.charge(order);
}

public PaymentResult paymentFallback(Order order, Throwable ex) {
    return PaymentResult.queued("Payment temporarily delayed — we will retry!");
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker', 'Foundation'],
  }),
  q({
    questionId: 'MS-CB-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Explain the **3 states of a Circuit Breaker** (`CLOSED`, `OPEN`, `HALF_OPEN`) with a diagram!',
    answerMarkdown: `### Memorize This State Machine!

\`\`\`text
    +--------------+   failure rate >= 50%   +--------------+
    |  🟢 CLOSED   | ----------------------> |   🔴 OPEN    |
    | (normal flow)|                         | (fail fast!) |
    +--------------+                         +--------------+
           ^                                        |
           |  test calls                            | waitDurationInOpenState
           |  succeed!                              | (e.g., 30s)
           |            +----------------+          |
           +----------- |  🟡 HALF_OPEN  | <--------+
                        | (probe calls)  |
                        +----------------+
                           | (probe fails -> back to 🔴 OPEN!)
\`\`\`

- **🟢 CLOSED**: Traffic flows normally; counts failures/slow calls.
- **🔴 OPEN**: **All calls rejected immediately** (returns fallback!) without touching the down service.
- **🟡 HALF_OPEN**: Lets a few **probe calls** (e.g., 3) through to test if recovery succeeded!`,
    codeSnippet: `// CLOSED    -> normal operation
// OPEN      -> instant CallNotPermittedException -> fallback!
// HALF_OPEN -> limited trial calls to check if downstream recovered`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Foundation'],
  }),
  q({
    questionId: 'MS-CB-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Cascading Failure**, and how does a Circuit Breaker stop it?',
    answerMarkdown: `### The Domino Collapse!

1. \`InventoryService\` slows down (10s response).
2. All 200 threads in \`OrderService\` block waiting on \`InventoryService\`.
3. \`OrderService\` freezes -> \`API Gateway\` freezes -> **ENTIRE platform goes down!**

A Circuit Breaker detects the spike, trips **🔴 OPEN**, frees all 200 threads immediately, and keeps the rest of the site **🟢 UP**!`,
    codeSnippet: `Without CB: [Inventory Slow] -> [Order Hung] -> [Gateway Hung] -> 💥 FULL OUTAGE
With CB:    [Inventory Slow] -> [CB 🔴 OPEN] -> [Order serves fallback!] -> 🟢 SITE UP`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Foundation'],
  }),
  q({
    questionId: 'MS-CB-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which library is the modern standard for Circuit Breakers in Spring Boot 3+ (replacing Netflix Hystrix)?',
    answerMarkdown: `### **Resilience4j**!

Netflix **Hystrix** is retired/maintenance mode. **Resilience4j** is lightweight, functional, Java 17/21 friendly, has zero heavy transitive dependencies, and integrates natively with Spring Boot & Micrometer!`,
    codeSnippet: `resilience4j:
  circuitbreaker:
    instances:
      paymentService:
        slidingWindowSize: 20
        minimumNumberOfCalls: 10
        failureRateThreshold: 50
        waitDurationInOpenState: 30s
        permittedNumberOfCallsInHalfOpenState: 3`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'Foundation'],
  }),
  q({
    questionId: 'MS-CB-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In which Circuit Breaker state are requests **immediately rejected** (triggering fallback) without calling the downstream service?',
    options: [
      { id: 'A', text: 'CLOSED' },
      { id: 'B', text: 'OPEN' },
      { id: 'C', text: 'HALF_OPEN' },
      { id: 'D', text: 'IDLE' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### 🔴 \`OPEN\` State

In \`OPEN\`, calls fail fast with \`CallNotPermittedException\` (invoking your fallback) — protecting both caller threads and the recovering downstream service!`,
    codeSnippet: `// OPEN = instant short-circuit to fallback!`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'MCQ'],
  }),
  q({
    questionId: 'MS-CB-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between **COUNT_BASED** and **TIME_BASED** sliding windows in Resilience4j?',
    answerMarkdown: `### Last N Calls vs Last N Seconds

- **\`COUNT_BASED\`** (default): Looks at the **last N calls** (e.g., last 20 calls). Great for steady traffic!
- **\`TIME_BASED\`**: Looks at all calls in the **last N seconds** (e.g., last 60s). Better for spiky/bursty traffic!`,
    codeSnippet: `slidingWindowType: TIME_BASED
slidingWindowSize: 60 # seconds
minimumNumberOfCalls: 10`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is `minimumNumberOfCalls` so important in Circuit Breaker configuration?',
    answerMarkdown: `### Don't Trip on 1 Unlucky Request!

Without \`minimumNumberOfCalls: 10\`, if the **very first call** fails, the failure rate is **100%** — tripping the circuit OPEN on a single random blip! Always set a sensible minimum sample size!`,
    codeSnippet: `minimumNumberOfCalls: 10 # wait for >= 10 calls before calculating failure rate!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Slow Call Rate Threshold** (`slowCallRateThreshold`), and why is it just as critical as `failureRateThreshold`?',
    answerMarkdown: `### Slow Is the New Down!

A service returning **200 OK in 8 seconds** won't trigger \`failureRateThreshold\` — yet it still exhausts all your caller threads!
Setting \`slowCallDurationThreshold: 2s\` + \`slowCallRateThreshold: 50\` trips the circuit when the service turns sluggish!`,
    codeSnippet: `slowCallDurationThreshold: 2s
slowCallRateThreshold: 50 # trip OPEN if >= 50% of calls take > 2s!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Which exceptions should be **ignored** (`ignoreExceptions`) by a Circuit Breaker?',
    answerMarkdown: `### Business 4xx Errors Are NOT Outages!

If 10 users type a wrong coupon code and trigger \`400 Bad Request\` / \`404 Not Found\`, the downstream service is **completely healthy**! Ignoring business exceptions prevents users from accidentally tripping the circuit OPEN!`,
    codeSnippet: `ignoreExceptions:
  - com.app.exceptions.ResourceNotFoundException
  - com.app.exceptions.InvalidInputException`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the exact rules for a Resilience4j **`fallbackMethod`** signature?',
    answerMarkdown: `### Common Beginner Crash!

Your \`fallbackMethod\` **must**:
1. Be in the **same class**.
2. Have the **exact same return type**.
3. Have the **exact same parameters**, PLUS a trailing **\`Throwable\`** (or specific exception) parameter!`,
    codeSnippet: `public String getPrice(Long sku) { ... }

// ✅ Matches return type, args + Throwable!
public String priceFallback(Long sku, Throwable ex) {
    return "0.00";
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are good **fallback strategies** (Graceful Degradation)?',
    answerMarkdown: `### Return Something Useful Instead of 500!

- **Recommendations down** -> return cached **"Top Trending Items"**.
- **Reviews down** -> hide ratings section gracefully; product page stays UP!
- **Pricing cache hit** -> serve **last known cached price** (with stale marker).
- **Non-urgent write** -> queue to **Kafka/SQS** for later retry.
- **Critical payment** -> fail cleanly with honest \`"Please try again shortly"\`!`,
    codeSnippet: `// Best fallback depends on business criticality — NEVER silently fake a successful payment!`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **self-invocation trap** with `@CircuitBreaker`?',
    answerMarkdown: `### Same Proxy Rule as \`@Transactional\`!

Calling \`this.callPayment()\` inside the same bean **bypasses the Spring AOP proxy** — so \`@CircuitBreaker\` never runs! Put the annotated call in a separate client bean (or use programmatic \`CircuitBreaker.decorateSupplier(...)\`).`,
    codeSnippet: `// Always invoke @CircuitBreaker methods across beans, NEVER via this.!`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **aspect execution order** when combining `@CircuitBreaker`, `@Retry`, and `@TimeLimiter` in Resilience4j?',
    answerMarkdown: `### Default Order (Outer -> Inner)

\`Retry (outer) -> CircuitBreaker (inner) -> TimeLimiter -> Bulkhead -> Target Method\`!
- So if CB trips **OPEN** during retries, it **short-circuits immediately** (note: configure \`Retry\` to ignore \`CallNotPermittedException\` if you don't want pointless retries against an OPEN circuit!).`,
    codeSnippet: `// Default Resilience4j order:
// Retry -> CircuitBreaker -> RateLimiter -> TimeLimiter -> Bulkhead -> Call`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you expose **Circuit Breaker health & metrics** to Prometheus / Grafana / Actuator?',
    answerMarkdown: `### Always Monitor Open Circuits!

Enable \`registerHealthIndicator: true\` and expose \`/actuator/circuitbreakers\` + \`/actuator/prometheus\` — alert immediately whenever **any** critical circuit stays **OPEN > 2 minutes**!`,
    codeSnippet: `management:
  health:
    circuitbreakers:
      enabled: true
  endpoints:
    web:
      exposure:
        include: health,prometheus,circuitbreakers`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Should you share **one** global Circuit Breaker for all downstream services, or **one per dependency**?',
    answerMarkdown: `### ALWAYS One Per Downstream Dependency!

If \`EmailService\` and \`PaymentService\` shared a single CB, an \`EmailService\` outage would trip the breaker and **block ALL payments too**! Isolate **one CB instance per downstream service** (sometimes even per critical endpoint)!`,
    codeSnippet: `@CircuitBreaker(name = "paymentService")   // isolated!
@CircuitBreaker(name = "emailService")     // isolated!`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `automaticTransitionFromOpenToHalfOpenEnabled`?',
    answerMarkdown: `### Smooth Auto-Recovery

When \`true\`, a background timer automatically flips \`OPEN -> HALF_OPEN\` after \`waitDurationInOpenState\` even if no traffic arrives — slightly faster recovery visibility on dashboards!`,
    codeSnippet: `automaticTransitionFromOpenToHalfOpenEnabled: true`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can a **Circuit Breaker** also be used in a **Service Mesh (Istio)** instead of Java code?',
    answerMarkdown: `### Yes — Infra-Level vs App-Level!

- **Service Mesh (Istio/Envoy)**: Handles circuit breaking, retries, timeouts, and outlier detection transparently for **every language** (Java, Go, Python).
- **Resilience4j (App)**: Best when you need **rich business fallbacks** (e.g., return cached recommendations)!`,
    codeSnippet: `// Envoy = great network-level breaker | Resilience4j = great business fallbacks!`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a Circuit Breaker is stuck `OPEN` and you want to **force reset** it manually?',
    answerMarkdown: `### Operational Override

Resilience4j lets you transition state programmatically (\`cb.transitionToClosedState()\` / \`cb.reset()\`) via an admin endpoint or Actuator POST — useful during emergency incident recovery!`,
    codeSnippet: `circuitBreakerRegistry.circuitBreaker("paymentService").reset();`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Circuit Breaker "Flapping"** (OPEN -> HALF_OPEN -> OPEN repeatedly)?',
    answerMarkdown: `### Bad Probe Tuning

If \`waitDurationInOpenState\` is too short (e.g., 2s) or \`permittedNumberOfCallsInHalfOpenState\` is too small (1 lucky call), the breaker bounces rapidly between OPEN and CLOSED — destabilizing recovery! Tune wait duration (15–60s) and require multiple probe calls (3–10)!`,
    codeSnippet: `waitDurationInOpenState: 30s
permittedNumberOfCallsInHalfOpenState: 5`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Resilience4j setting prevents **404 Not Found** business errors from tripping a Circuit Breaker OPEN?',
    options: [
      { id: 'A', text: 'slowCallDurationThreshold' },
      { id: 'B', text: 'ignoreExceptions' },
      { id: 'C', text: 'waitDurationInOpenState' },
      { id: 'D', text: 'slidingWindowSize' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### \`ignoreExceptions\`

Only real infrastructure/availability failures (timeouts, 5xx) should count toward tripping the Circuit Breaker!`,
    codeSnippet: `ignoreExceptions: [com.app.NotFoundException]`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'MCQ'],
  }),
  q({
    questionId: 'MS-CB-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `ProductService` shows **100% HTTP 200** from `ReviewService`, yet latency jumped from 50ms to **9 seconds**, exhausting all Tomcat threads! Why didn\'t your Circuit Breaker trip?',
    answerMarkdown: `### Only Checked Failures, Not Slow Calls!

A Circuit Breaker with only \`failureRateThreshold\` ignores slow 200 OKs! Add **\`slowCallDurationThreshold: 2s\`** + **\`slowCallRateThreshold: 50\`** so sluggish dependencies trip OPEN fast!`,
    codeSnippet: `slowCallDurationThreshold: 2s
slowCallRateThreshold: 50`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A bot hits `GET /users/999999` 50 times in a row (returning `404 Not Found`), and suddenly your Circuit Breaker trips **OPEN — blocking ALL real users**! Fix?',
    answerMarkdown: `### Add \`404\` / \`NotFoundException\` to \`ignoreExceptions\`!

A \`404\` means the service is **healthy** and working properly! Never count 4xx client errors as Circuit Breaker failures.`,
    codeSnippet: `ignoreExceptions:
  - com.app.UserNotFoundException`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `PaymentService` fallback catches the error and returns **`PaymentResult.success()`** so the UI doesn\'t show an error! What catastrophe does this cause?',
    answerMarkdown: `### Fake Success = Massive Financial Loss!

Customers receive **free orders without ever being charged**! Fallbacks must be **honest**: for non-critical reads return cached/default data; for critical payments return \`PENDING\` (queued safely) or a clean failure asking the user to retry!`,
    codeSnippet: `// NEVER fake success on a critical write/payment fallback!`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `@CircuitBreaker` fallback throws **`NoSuchMethodException: fallbackMethod not found`** at runtime! Why?',
    answerMarkdown: `### Signature Mismatch!

Verify the fallback method is in the **same class**, has the **exact same return type**, **exact same parameter types**, plus a trailing **\`Throwable\`** parameter!`,
    codeSnippet: `// Match: returnType + exact args + Throwable ex`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You deployed a service with `minimumNumberOfCalls: 1`, and during a rolling restart the first failed call tripped the circuit OPEN for 60 seconds! Fix?',
    answerMarkdown: `### Raise \`minimumNumberOfCalls\`!

Set \`minimumNumberOfCalls: 10\` (or \`20\`) with \`slidingWindowSize: 20–50\` so one random network blip never trips an entire pod's circuit!`,
    codeSnippet: `slidingWindowSize: 20
minimumNumberOfCalls: 10`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-026',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You run 10 pods of `OrderService` calling a failing `TaxService`. Each pod has its **own local** Resilience4j breaker — is that good or should breakers be distributed?',
    answerMarkdown: `### Per-Pod Breakers Are Actually Preferred!

Per-pod CBs have **zero network overhead** and **zero single point of failure** (unlike Redis-backed breakers!). Even if each pod trips independently after 10 calls, all 10 pods open within milliseconds during a real outage!`,
    codeSnippet: `// Keep Circuit Breakers local in-memory per pod (unlike Rate Limiters which need Redis)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `PaymentService` outage trips the breaker OPEN, and now a `@Retry` wrapper still calls `paymentClient` 3 times per request — wasting CPU logging `CallNotPermittedException`! Fix?',
    answerMarkdown: `### Configure Retry to Ignore \`CallNotPermittedException\`!

Once the circuit is OPEN, retrying immediately is pointless — fail fast to fallback!`,
    codeSnippet: `resilience4j:
  retry:
    instances:
      paymentService:
        ignoreExceptions:
          - io.github.resilience4j.circuitbreaker.CallNotPermittedException`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You added a Circuit Breaker to `OrderService`, yet when `InventoryService` hangs, `OrderService` threads **still block for 30s** before the breaker opens! Why?',
    answerMarkdown: `### Missing HTTP Read Timeout!

A Circuit Breaker **cannot interrupt a blocked HTTP call** unless there is a **read timeout** (e.g., 2s) or \`@TimeLimiter\`! Always pair Circuit Breaker with **short explicit timeouts**!`,
    codeSnippet: `// Timeout FIRST (2s) -> counts as failure -> Circuit Breaker trips OPEN!`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You call `this.fetchRecommendations()` from another method in the same `@Service` class, and the `@CircuitBreaker` never trips! Why?',
    answerMarkdown: `### Self-Invocation Bypassed the AOP Proxy!

Move \`fetchRecommendations()\` into a separate \`RecommendationClient\` \`@Component\` bean (or use programmatic \`CircuitBreaker.decorateSupplier(...)\`).`,
    codeSnippet: `// Cross-bean call -> passes through Resilience4j proxy!`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `RecommendationService` is down, and your fallback serves cached "Trending Products". How do you test that fallback automatically in CI?',
    answerMarkdown: `### WireMock + Spring Boot Test!

Stub \`RecommendationService\` with **WireMock returning \`503\`**, invoke your endpoint 15 times, assert the breaker state transitions to **\`OPEN\`**, and verify the response contains the trending fallback list!`,
    codeSnippet: `assertThat(cbRegistry.circuitBreaker("recService").getState()).isEqualTo(State.OPEN);`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
];
