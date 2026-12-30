import type { Question } from '../types.js';

const TS = '2026-12-30T13:15:00.000Z';
const BATCH = 'MS-CB-30-V3';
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
    codeLang: 'text',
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
    hint: 'Stop calling a failing dependency so it can recover and your threads stay free.',
    mentalModel:
      'A Circuit Breaker wraps remote calls and fails fast with a fallback when a dependency keeps failing—preventing thread exhaustion and cascading outages.',
    question: 'What is the **Circuit Breaker Pattern** in microservices?',
    answerMarkdown: `Like an electrical breaker that trips to stop a short circuit from burning down the house, a software **Circuit Breaker** monitors calls to a downstream service. When failures or slow calls cross a threshold, it stops sending traffic there and returns a fast fallback instead.

That accomplishes two things: it keeps the caller's threads free (avoiding cascading failures) and gives the struggling dependency room to recover.`,
    codeSnippet: `@CircuitBreaker(name = "paymentService", fallbackMethod = "paymentFallback")
public PaymentResult charge(Order order) {
    return paymentClient.charge(order);
}

public PaymentResult paymentFallback(Order order, Throwable ex) {
    return PaymentResult.pending("Payment delayed; please retry shortly.");
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker', 'Foundation'],
  }),
  q({
    questionId: 'MS-CB-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Normal flow, fail fast, and limited recovery probes.',
    mentalModel:
      'A Circuit Breaker moves between CLOSED (normal traffic), OPEN (reject immediately to fallback), and HALF_OPEN (send a few probe calls to test recovery).',
    question: 'Explain the **3 states of a Circuit Breaker** (`CLOSED`, `OPEN`, `HALF_OPEN`) with a diagram!',
    answerMarkdown: `The breaker operates as a three-state machine:
- **CLOSED:** Calls flow normally while failures and slow calls are tracked in a sliding window.
- **OPEN:** Once the threshold is breached, calls fail immediately (no network call) and invoke the fallback.
- **HALF_OPEN:** After \`waitDurationInOpenState\`, a small number of trial calls are allowed through. If they succeed, the breaker closes; if they fail, it reopens.

\`\`\`text
[CLOSED] --(failure/slow rate >= threshold)--> [OPEN]
   ^                                              |
   | (probe calls succeed)        (wait expires)  v
   +--------------------------------------- [HALF_OPEN]
                                                  | (probe fails -> OPEN)
\`\`\``,
    codeSnippet: `// CLOSED    -> normal calls, recording outcomes
// OPEN      -> instant CallNotPermittedException -> fallback
// HALF_OPEN -> limited test calls to check recovery`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Foundation'],
  }),
  q({
    questionId: 'MS-CB-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'One slow dependency ties up caller threads, which then ties up upstream callers.',
    mentalModel:
      'A cascading failure happens when one slow or down service exhausts thread pools upstream until the entire platform stops responding; a Circuit Breaker cuts the chain early.',
    question: 'What is a **Cascading Failure**, and how does a Circuit Breaker stop it?',
    answerMarkdown: `In a chained call path, a single unhealthy dependency can drag down healthy services:
1. \`InventoryService\` slows from 50ms to 10s.
2. \`OrderService\` threads fill up waiting on \`InventoryService\`.
3. \`API Gateway\` threads fill up waiting on \`OrderService\`, taking down unrelated endpoints too.

A Circuit Breaker breaks that chain by tripping \`OPEN\`, freeing caller threads in milliseconds, and returning a degraded response while the rest of the system stays up.`,
    codeSnippet: `Without CB: Inventory slow -> Order threads full -> Gateway full -> Full outage
With CB:    Inventory slow -> CB OPEN (fail fast) -> Order fallback -> Site stays up`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Foundation'],
  }),
  q({
    questionId: 'MS-CB-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'The lightweight replacement for retired Netflix Hystrix.',
    mentalModel:
      'Resilience4j is the standard Circuit Breaker library in Spring Boot 3+—it is lightweight, modular, supports Java 17/21, and integrates directly with Micrometer.',
    question: 'Which library is the modern standard for Circuit Breakers in Spring Boot 3+ (replacing Netflix Hystrix)?',
    answerMarkdown: `**Resilience4j** replaced Netflix Hystrix, which entered maintenance mode years ago. Unlike Hystrix, Resilience4j has minimal dependencies, uses functional decorators rather than heavy thread-pool wrappers by default, and plugs cleanly into Spring Boot 3 and Micrometer metrics.`,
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
    hint: 'This is the state that short-circuits calls immediately.',
    mentalModel:
      'In the OPEN state, calls are rejected immediately without hitting the downstream service, protecting both sides.',
    question: 'In which Circuit Breaker state are requests **immediately rejected** (triggering fallback) without calling the downstream service?',
    options: [
      { id: 'A', text: 'CLOSED' },
      { id: 'B', text: 'OPEN' },
      { id: 'C', text: 'HALF_OPEN' },
      { id: 'D', text: 'IDLE' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `In the **\`OPEN\`** state (**B**), calls fail fast with \`CallNotPermittedException\` and route straight to your fallback without touching the unhealthy downstream service.

\`CLOSED\` sends traffic normally, \`HALF_OPEN\` allows a few probe calls, and \`IDLE\` is not a Circuit Breaker state.`,
    codeSnippet: `// OPEN = short-circuit straight to fallback`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'MCQ'],
  }),
  q({
    questionId: 'MS-CB-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Last N requests versus everything that arrived in the last N seconds.',
    mentalModel:
      'COUNT_BASED evaluates the last N calls, while TIME_BASED evaluates all calls within the last N seconds—making TIME_BASED a better fit for spiky or low-volume traffic.',
    question: 'What is the difference between **COUNT_BASED** and **TIME_BASED** sliding windows in Resilience4j?',
    answerMarkdown: `Resilience4j tracks failure rates over a sliding window:
- **\`COUNT_BASED\` (default):** Evaluates the last *N* calls (e.g., last 20 calls). Predictable when traffic is steady.
- **\`TIME_BASED\`:** Evaluates all calls from the last *N* seconds (e.g., last 60s). Better when traffic arrives in bursts or varies heavily, so old failures age out naturally even during quiet periods.`,
    codeSnippet: `slidingWindowType: TIME_BASED
slidingWindowSize: 60
minimumNumberOfCalls: 10`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Stops a single unlucky error from reporting a 100% failure rate.',
    mentalModel:
      'minimumNumberOfCalls guarantees you have enough sample data before calculating failure rate, so one random network blip does not trip the breaker.',
    question: 'Why is `minimumNumberOfCalls` so important in Circuit Breaker configuration?',
    answerMarkdown: `Without \`minimumNumberOfCalls\`, if the very first call after startup fails, the breaker computes a **100% failure rate** and trips \`OPEN\` immediately—causing an unnecessary outage from a single transient error.

Setting \`minimumNumberOfCalls: 10\` (or higher on high-traffic services) ensures the breaker only evaluates failure rate once it has a statistically meaningful sample.`,
    codeSnippet: `slidingWindowSize: 20
minimumNumberOfCalls: 10 # evaluate only after >= 10 calls`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'A 200 OK that takes 8 seconds still starves your thread pool.',
    mentalModel:
      'Slow calls exhaust threads just like hard errors do—slowCallRateThreshold trips the breaker when too many responses exceed your latency budget, even if they return 200 OK.',
    question: 'What is **Slow Call Rate Threshold** (`slowCallRateThreshold`), and why is it just as critical as `failureRateThreshold`?',
    answerMarkdown: `A struggling service often hangs instead of throwing HTTP 500s. Returning \`200 OK\` in 8 seconds never triggers \`failureRateThreshold\`, yet it ties up every caller thread and takes the upstream service down just as effectively.

Pairing \`slowCallDurationThreshold\` with \`slowCallRateThreshold\` catches degraded dependencies before they exhaust your server pool.`,
    codeSnippet: `slowCallDurationThreshold: 2s
slowCallRateThreshold: 50 # trip OPEN if >= 50% take longer than 2s`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Client mistakes like 400 and 404 do not mean the downstream service is down.',
    mentalModel:
      'Ignore business and 4xx validation errors so bad user input or missing records cannot trip the Circuit Breaker and block healthy traffic.',
    question: 'Which exceptions should be **ignored** (`ignoreExceptions`) by a Circuit Breaker?',
    answerMarkdown: `Only availability failures—timeouts, connection errors, and 5xx server failures—should count toward tripping the breaker. Normal business errors like \`400 Bad Request\`, \`404 Not Found\`, or \`InsufficientFundsException\` mean the downstream service is healthy and responding correctly.

List those under \`ignoreExceptions\` so invalid user input never causes a self-inflicted outage.`,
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
    hint: 'Same class, same return type, same args, plus a trailing Throwable.',
    mentalModel:
      'A Resilience4j fallbackMethod must live in the same class, return the exact same type, and take the exact same arguments followed by a Throwable (or more specific exception).',
    question: 'What are the exact rules for a Resilience4j **`fallbackMethod`** signature?',
    answerMarkdown: `Resilience4j looks up the fallback method by reflection at runtime, so the signature must match closely:
1. Declared in the **same class** as the annotated method.
2. **Same return type**.
3. **Same parameter list**, plus one trailing \`Throwable\` (or matching exception subtype) parameter.

You can overload multiple fallbacks for different exception types (e.g., \`CallNotPermittedException\` vs \`TimeoutException\`).`,
    codeSnippet: `public String getPrice(Long sku) { ... }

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
    hint: 'Match the fallback to business risk—cached data for reads, honest errors for payments.',
    mentalModel:
      'Graceful degradation means returning cached or default data for non-critical reads, queueing non-urgent writes, and failing honestly for critical actions like payments.',
    question: 'What are good **fallback strategies** (Graceful Degradation)?',
    answerMarkdown: `Pick a fallback based on how critical the operation is:
- **Non-critical read (recommendations/reviews):** Return cached defaults or omit the widget so the core page stays up.
- **Price/catalog read:** Serve the last known cached value marked as potentially stale.
- **Non-urgent write (emails/analytics):** Publish to a queue for async retry later.
- **Critical write (payment/checkout):** Never fake success—fail cleanly with a user-friendly retry message or return \`PENDING\` if safely queued.`,
    codeSnippet: `// Match fallback to criticality:
// Read widget   -> cached / empty list
// Critical write -> honest error or safely queued PENDING`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Internal this.method() calls skip the Spring AOP proxy.',
    mentalModel:
      'Because @CircuitBreaker works via Spring AOP proxies, calling it from another method in the same class via this. bypasses the breaker entirely.',
    question: 'What is the **self-invocation trap** with `@CircuitBreaker`?',
    answerMarkdown: `Spring applies \`@CircuitBreaker\` by wrapping your bean in a proxy. If method A calls \`this.methodB()\` inside the same class, the call stays inside the target object and skips the proxy completely—so the breaker never records failures or runs the fallback.

Move the remote call into a separate client bean (recommended), or use Resilience4j's programmatic \`CircuitBreaker.decorateSupplier(...)\` API.`,
    codeSnippet: `// Avoid: this.callPayment() inside the same bean
// Fix:   paymentClient.callPayment() on a separate @Component`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'By default Retry wraps CircuitBreaker on the outside.',
    mentalModel:
      'Resilience4j orders Retry outside CircuitBreaker by default—so configure Retry to ignore CallNotPermittedException if you want immediate fallback once the circuit opens.',
    question: 'What is the **aspect execution order** when combining `@CircuitBreaker`, `@Retry`, and `@TimeLimiter` in Resilience4j?',
    answerMarkdown: `By default, Resilience4j nests aspects from outer to inner like this:

\`Retry -> CircuitBreaker -> RateLimiter -> TimeLimiter -> Bulkhead -> Target Method\`

Because \`Retry\` sits outside \`CircuitBreaker\`, each retry checks the breaker first. Once the breaker trips \`OPEN\`, configure \`Retry\` to ignore \`CallNotPermittedException\` so it skips pointless retries and jumps directly to the fallback.`,
    codeSnippet: `// Outer -> Inner default order:
// Retry -> CircuitBreaker -> RateLimiter -> TimeLimiter -> Bulkhead -> Call`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Expose Actuator health details and Prometheus metrics for state transitions.',
    mentalModel:
      'Enable Resilience4j health indicators and Micrometer metrics via Actuator, then alert whenever a critical circuit stays OPEN or flips frequently.',
    question: 'How do you expose **Circuit Breaker health & metrics** to Prometheus / Grafana / Actuator?',
    answerMarkdown: `Silent open circuits hide outages behind fallbacks. Enable the built-in health indicator and expose Actuator endpoints so Prometheus scrapes state transitions, failure rates, and slow-call percentages.

Set alerts for any critical breaker staying \`OPEN\` longer than a couple of minutes.`,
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
    hint: 'Isolate blast radius so one failing dependency cannot block healthy ones.',
    mentalModel:
      'Always use one Circuit Breaker instance per downstream dependency—never share one breaker across unrelated services.',
    question: 'Should you share **one** global Circuit Breaker for all downstream services, or **one per dependency**?',
    answerMarkdown: `Always create **one Circuit Breaker per downstream dependency** (and sometimes per distinct critical endpoint). Sharing a single global breaker destroys fault isolation: if \`EmailService\` goes down, it trips the breaker and blocks \`PaymentService\` calls too.

Separate instances let healthy dependencies keep working normally during partial outages.`,
    codeSnippet: `@CircuitBreaker(name = "paymentService")
@CircuitBreaker(name = "emailService")`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'One stops failing calls, one isolates resources, one caps throughput, and one caps wait duration.',
    mentalModel:
      'In Resilience4j, Circuit Breaker stops calling unhealthy dependencies, Bulkhead limits concurrent calls to prevent starvation, Rate Limiter caps requests per time window, and TimeLimiter enforces async timeouts.',
    question: 'What is the difference between **Circuit Breaker**, **Bulkhead**, **Rate Limiter**, and **TimeLimiter** in Resilience4j?',
    answerMarkdown: `All four protect microservices, but each guards against a different failure mode:

| Pattern | What it limits | Primary goal |
|---|---|---|
| **Circuit Breaker** | Calls to a failing/slow dependency | Fail fast and avoid cascading outages |
| **Bulkhead** | Max concurrent executions (semaphore/thread pool) | Stop one slow dependency from hogging all threads |
| **Rate Limiter** | Max requests per time window (e.g., 100 req/s) | Protect downstream capacity or enforce quotas |
| **TimeLimiter** | Max time to wait for a \`CompletableFuture\` | Prevent hung async calls from blocking indefinitely |

They are often combined on critical remote calls.`,
    codeSnippet: `@Retry(name = "pay")
@CircuitBreaker(name = "pay", fallbackMethod = "fallback")
@Bulkhead(name = "pay")
public PaymentResult charge(Order order) { ... }`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker', 'Resilience4j'],
  }),
  q({
    questionId: 'MS-CB-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Mesh handles network protection across languages; app code handles business fallbacks.',
    mentalModel:
      'Use a service mesh (Istio/Envoy) for language-agnostic outlier detection and network protection, and use Resilience4j when you need rich business-level fallbacks in Java.',
    question: 'Can a **Circuit Breaker** also be used in a **Service Mesh (Istio)** instead of Java code?',
    answerMarkdown: `Yes—and both have a place:
- **Service Mesh (Istio/Envoy):** Ejects unhealthy pods automatically with zero code changes across Java, Go, and Python services.
- **Resilience4j (app level):** Best when you need domain-aware fallbacks (like returning cached product recommendations) rather than a generic HTTP \`503\`.

Many teams let Envoy handle pod-level outlier detection and use Resilience4j only where custom fallbacks matter.`,
    codeSnippet: `// Envoy = network/pod outlier detection (any language)
// Resilience4j = business fallback logic inside Java`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Resilience4j exposes programmatic state transition and reset methods on the breaker.',
    mentalModel:
      'You can manually close or reset a stuck breaker through CircuitBreakerRegistry from a secured admin endpoint when recovering from an incident.',
    question: 'What happens if a Circuit Breaker is stuck `OPEN` and you want to **force reset** it manually?',
    answerMarkdown: `During an emergency recovery, Resilience4j lets you override state programmatically via \`CircuitBreakerRegistry\`—either \`transitionToClosedState()\` to force traffic back through or \`reset()\` to clear metrics and return to \`CLOSED\`.

Wrap that behind an authenticated admin endpoint or Actuator operation so arbitrary callers cannot trigger it.`,
    codeSnippet: `circuitBreakerRegistry.circuitBreaker("paymentService").reset();`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Short open wait times or a single lucky probe call make the state bounce back and forth.',
    mentalModel:
      'Flapping happens when waitDurationInOpenState is too short or HALF_OPEN allows too few probe calls—give the service enough time to recover and require multiple healthy probes.',
    question: 'What is **Circuit Breaker "Flapping"** (OPEN -> HALF_OPEN -> OPEN repeatedly)?',
    answerMarkdown: `Flapping is when a breaker keeps reopening and closing every few seconds. It usually happens because \`waitDurationInOpenState\` is too short for the dependency to stabilize, or \`permittedNumberOfCallsInHalfOpenState\` is too small (e.g., 1 lucky call closes the breaker just before traffic slams it back down).

Fix it by increasing the open wait window (15–60s) and requiring several probe calls (3–10) before closing.`,
    codeSnippet: `waitDurationInOpenState: 30s
permittedNumberOfCallsInHalfOpenState: 5`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker'],
  }),
  q({
    questionId: 'MS-CB-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'This config list excludes expected business exceptions from failure metrics.',
    mentalModel:
      'ignoreExceptions prevents expected 4xx or domain exceptions from counting toward the Circuit Breaker failure rate.',
    question: 'Which Resilience4j setting prevents **404 Not Found** business errors from tripping a Circuit Breaker OPEN?',
    options: [
      { id: 'A', text: 'slowCallDurationThreshold' },
      { id: 'B', text: 'ignoreExceptions' },
      { id: 'C', text: 'waitDurationInOpenState' },
      { id: 'D', text: 'slidingWindowSize' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**\`ignoreExceptions\`** (**B**) tells Resilience4j to skip specified exception types when calculating failure rate, so normal \`404\` responses never trip the breaker.

The other options control slow-call detection (**A**), open wait duration (**C**), and sample window size (**D**).`,
    codeSnippet: `ignoreExceptions: [com.app.NotFoundException]`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'MCQ'],
  }),
  q({
    questionId: 'MS-CB-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'failureRateThreshold only counts exceptions/errors, not sluggish 200 OKs.',
    mentalModel:
      'The breaker stayed CLOSED because it only tracked hard failures—add slowCallDurationThreshold and slowCallRateThreshold to trip on high-latency 200 responses.',
    question: 'Scenario: `ProductService` shows **100% HTTP 200** from `ReviewService`, yet latency jumped from 50ms to **9 seconds**, exhausting all Tomcat threads! Why didn\'t your Circuit Breaker trip?',
    answerMarkdown: `A breaker configured only with \`failureRateThreshold\` treats a 9-second \`200 OK\` as a success. Meanwhile, every Tomcat thread blocks waiting for \`ReviewService\`.

**Fix:** Configure slow-call detection alongside short HTTP read timeouts so sluggish dependencies trip \`OPEN\` before draining the thread pool.`,
    codeSnippet: `slowCallDurationThreshold: 2s
slowCallRateThreshold: 50`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: '404 means the service worked properly; stop counting it as an outage.',
    mentalModel:
      'Exclude 404/client-error exceptions via ignoreExceptions so noisy bots or missing IDs cannot trip the Circuit Breaker for legitimate users.',
    question: 'Scenario: A bot hits `GET /users/999999` 50 times in a row (returning `404 Not Found`), and suddenly your Circuit Breaker trips **OPEN — blocking ALL real users**! Fix?',
    answerMarkdown: `Your breaker is counting HTTP \`404\` exceptions as infrastructure failures. The downstream service is healthy—it is correctly telling callers the user does not exist.

**Fix:** Add \`UserNotFoundException\` (and other 4xx business exceptions) to \`ignoreExceptions\` so only real availability errors trip the breaker. Pair with rate limiting at the gateway for bot traffic.`,
    codeSnippet: `ignoreExceptions:
  - com.app.UserNotFoundException`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Confirming a payment that never happened corrupts financial truth.',
    mentalModel:
      'Never fake success in a fallback for a critical write—return a clean retryable error or safely persist the intent as PENDING so customers are charged accurately.',
    question: 'Scenario: Your `PaymentService` fallback catches the error and returns **`PaymentResult.success()`** so the UI doesn\'t show an error! What catastrophe does this cause?',
    answerMarkdown: `Orders get confirmed and fulfilled **without actually charging the customer**, creating direct financial loss and mismatched accounting records.

**Fix:** Make fallbacks honest. Cached defaults are fine for recommendations, but payments must either fail cleanly with a retry prompt or write a durable \`PENDING\` record to process safely once \`PaymentService\` recovers.`,
    codeSnippet: `// Never return success() from a payment failure fallback
return PaymentResult.failed("Payment service unavailable. Please try again.");`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Check class location, return type, exact argument types, and trailing Throwable.',
    mentalModel:
      'NoSuchMethodException means the fallback signature does not exactly match the annotated method plus a trailing Throwable parameter in the same class.',
    question: 'Scenario: Your `@CircuitBreaker` fallback throws **`NoSuchMethodException: fallbackMethod not found`** at runtime! Why?',
    answerMarkdown: `Resilience4j resolves \`fallbackMethod\` by reflection at failure time, so a typo or signature mismatch hides until the first error occurs. Check that the fallback:
- Lives in the **same class**.
- Has the **same name** as \`fallbackMethod\`.
- Has the **same return type** and **exact parameter types** (watch primitives vs boxed types), plus a trailing \`Throwable\`.

Write a unit test that forces a failure so fallback lookup is verified in CI.`,
    codeSnippet: `// Original:  OrderDto getOrder(long id)
// Fallback:  OrderDto getOrderFallback(long id, Throwable ex)`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One failed call out of one is 100% failure rate.',
    mentalModel:
      'Raise minimumNumberOfCalls so a single transient blip during a restart cannot calculate a 100% failure rate and trip the entire pod open.',
    question: 'Scenario: You deployed a service with `minimumNumberOfCalls: 1`, and during a rolling restart the first failed call tripped the circuit OPEN for 60 seconds! Fix?',
    answerMarkdown: `With \`minimumNumberOfCalls: 1\`, a single dropped connection produces a 100% failure rate and opens the circuit for a full minute.

**Fix:** Raise \`minimumNumberOfCalls\` to something sensible (e.g., \`10\`–\`20\`) with a matching \`slidingWindowSize\` (e.g., \`20\`–\`50\`) so normal blips during restarts do not trip the breaker.`,
    codeSnippet: `slidingWindowSize: 20
minimumNumberOfCalls: 10`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-026',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Sharing breaker state over Redis adds latency and a new single point of failure.',
    mentalModel:
      'Per-pod in-memory Circuit Breakers are usually preferred because they add zero network overhead and no Redis dependency; during a real outage every pod trips independently within moments.',
    question: 'Scenario: You run 10 pods of `OrderService` calling a failing `TaxService`. Each pod has its **own local** Resilience4j breaker — is that good or should breakers be distributed?',
    answerMarkdown: `Local **per-pod breakers are normally the right choice**. Sharing breaker state in Redis puts a network dependency in the hot path of every call and creates a single point of failure—the exact thing resilience patterns try to avoid.

During a real \`TaxService\` outage, all 10 pods gather enough failures locally and trip \`OPEN\` within seconds anyway.`,
    codeSnippet: `// Circuit Breakers: keep local per pod (fast, zero external dependency)
// Rate Limiters:    share via Redis when global limits are required`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Retrying when the circuit is already OPEN just hits CallNotPermittedException repeatedly.',
    mentalModel:
      'Add CallNotPermittedException to Retry ignoreExceptions so retries stop immediately once the Circuit Breaker is OPEN.',
    question: 'Scenario: A `PaymentService` outage trips the breaker OPEN, and now a `@Retry` wrapper still calls `paymentClient` 3 times per request — wasting CPU logging `CallNotPermittedException`! Fix?',
    answerMarkdown: `Because \`Retry\` wraps \`CircuitBreaker\` by default, every retry re-enters the open breaker and throws \`CallNotPermittedException\`.

**Fix:** Ignore \`CallNotPermittedException\` in your Retry configuration so an open breaker fails straight through to the fallback on attempt #1.`,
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
    hint: 'A Circuit Breaker only counts a failure after the call returns or times out.',
    mentalModel:
      'Always pair a Circuit Breaker with explicit short read timeouts (or @TimeLimiter); otherwise threads hang until the default socket timeout before any failure is recorded.',
    question: 'Scenario: You added a Circuit Breaker to `OrderService`, yet when `InventoryService` hangs, `OrderService` threads **still block for 30s** before the breaker opens! Why?',
    answerMarkdown: `A Circuit Breaker does not cancel an in-flight HTTP call on its own—it only records the outcome once the call throws or returns. If the HTTP client waits 30s to time out, your threads stay stuck for 30s before the failure count even increments.

**Fix:** Set aggressive connect and read timeouts (e.g., 1–2s) on the HTTP client or wrap async calls with \`@TimeLimiter\`.`,
    codeSnippet: `// Short read timeout (2s) -> fails fast -> CB records failure & trips OPEN`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Calling a method on the same class skips the Spring proxy.',
    mentalModel:
      'Self-invocation bypassed the @CircuitBreaker proxy—extract the remote call into a separate Spring bean or decorate the call programmatically.',
    question: 'Scenario: You call `this.fetchRecommendations()` from another method in the same `@Service` class, and the `@CircuitBreaker` never trips! Why?',
    answerMarkdown: `Calling \`this.fetchRecommendations()\` stays inside the raw object and skips Spring's AOP proxy, so Resilience4j never intercepts the call.

**Fix:** Move \`fetchRecommendations()\` into a dedicated \`RecommendationClient\` \`@Component\` bean and inject it, or wrap the call programmatically using \`CircuitBreaker.decorateSupplier(...)\`.`,
    codeSnippet: `// Move annotated method to RecommendationClient bean so proxy intercepts calls`,
    codeLang: 'text',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
  q({
    questionId: 'MS-CB-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Stub 503 responses in a test, trigger enough calls, and assert OPEN state plus fallback body.',
    mentalModel:
      'Use WireMock in a Spring Boot test to return 503s, send enough requests to pass minimumNumberOfCalls, and assert both the OPEN state and the fallback payload.',
    question: 'Scenario: `RecommendationService` is down, and your fallback serves cached "Trending Products". How do you test that fallback automatically in CI?',
    answerMarkdown: `Use **WireMock** inside a \`@SpringBootTest\`:
1. Stub \`RecommendationService\` to return HTTP \`503\`.
2. Call your endpoint enough times to exceed \`minimumNumberOfCalls\`.
3. Assert the breaker transitioned to \`OPEN\`, verify the response contains the trending fallback items, and confirm subsequent calls succeed instantly without hitting WireMock again.`,
    codeSnippet: `assertThat(cbRegistry.circuitBreaker("recService").getState())
    .isEqualTo(CircuitBreaker.State.OPEN);`,
    codeLang: 'java',
    tags: ['Microservices', 'Circuit Breaker', 'Scenario'],
  }),
];
