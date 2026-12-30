import type { Question } from '../types.js';

const TS = '2026-12-30T13:15:00.000Z';
const BATCH = 'MS-RTY-30-V3';
const CONCEPT = 'microservices.resilience-and-distributed-data.retry-pattern';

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
    tags: ['Microservices', 'Resilience', 'Retry Pattern'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const RETRY_PATTERN_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-RTY-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Only retry temporary glitches, never permanent client errors.',
    mentalModel:
      'The Retry pattern re-attempts failed calls to hide brief transient glitches like 503s or network blips, while failing immediately on permanent errors like 400 or 404.',
    question: 'What is the **Retry Pattern** in microservices, and when should you use it?',
    answerMarkdown: `Over a network, brief hiccups—pod restarts, GC pauses, dropped packets—happen all the time. The **Retry pattern** automatically re-sends a failed request so a momentary glitch becomes a transparent success.

Use it **only for transient errors**:
- **Retry:** \`503\`, \`504\`, \`429\`, connection timeouts, DB deadlocks.
- **Do not retry:** \`400\`, \`401\`, \`403\`, \`404\`, \`422\`—those fail identically every time.`,
    codeSnippet: `@Retry(name = "inventoryService", fallbackMethod = "fallback")
public StockDto checkStock(String sku) {
    return inventoryClient.getStock(sku);
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern', 'Foundation'],
  }),
  q({
    questionId: 'MS-RTY-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Increase wait time between attempts and randomize it so clients do not collide.',
    mentalModel:
      'Exponential backoff doubles the wait after each failure to give the server room, and jitter adds randomness so thousands of failed clients do not retry at the exact same millisecond.',
    question: 'What is **Exponential Backoff + Jitter**, and why is it mandatory for retries?',
    answerMarkdown: `Fixed-interval retries hammer a recovering service nonstop. **Exponential backoff** increases the delay after each attempt (e.g., \`0.5s -> 1s -> 2s -> 4s\`) to reduce pressure.

Adding **jitter** (randomness) breaks synchronization. Without it, 1,000 clients that failed together all wake up and hit the server at the exact same instant (a thundering herd).

\`\`\`text
No jitter:   [1000 clients] --wait 2.00s--> [1000 hit together]
With jitter: [1000 clients] --spread 1.0s..3.0s--> smooth recovery
\`\`\``,
    codeSnippet: `resilience4j:
  retry:
    instances:
      inventoryService:
        maxAttempts: 3
        waitDuration: 500ms
        enableExponentialBackoff: true
        exponentialBackoffMultiplier: 2
        enableRandomizedWait: true
        randomizedWaitFactor: 0.5`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern', 'Foundation'],
  }),
  q({
    questionId: 'MS-RTY-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'The server may have processed the write even if the response dropped.',
    mentalModel:
      'Never retry non-idempotent POST requests blindly—only retry writes when the server enforces an Idempotency-Key so a lost response cannot cause a duplicate charge.',
    question: 'Why MUST you be careful before retrying **`POST` / write operations**?',
    answerMarkdown: `A timeout does not mean the server failed to execute the request. \`POST /payments\` may have charged the customer right before the response dropped on the network. Retrying blindly charges them twice.

- \`GET\`, \`PUT\`, \`DELETE\` are normally **idempotent** and safe to retry.
- \`POST\` is only safe to retry when protected by an **\`Idempotency-Key\`** that lets the server deduplicate repeats and return the original receipt.`,
    codeSnippet: `POST /api/payments
Idempotency-Key: 7f3b9c21-e8d1-4a56-9a0b-1234567890ab`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Foundation'],
  }),
  q({
    questionId: 'MS-RTY-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Retries multiply across layers when every hop retries on its own.',
    mentalModel:
      'A retry storm happens when multiple layers each retry failures, multiplying load exponentially (3 x 3 x 3 = 27x)—prevent it by retrying at one layer only alongside a Circuit Breaker.',
    question: 'What is a **Retry Storm** (Amplification Factor)?',
    answerMarkdown: `If every layer in a call chain configures 3 retries independently:
- Client retries Gateway 3x.
- Gateway retries Order 3x.
- Order retries Payment 3x.

During a brief outage, a single user click becomes **\`3 x 3 x 3 = 27\` requests** hitting the struggling \`PaymentService\`, turning a short blip into a prolonged outage. Retry at **one layer only** (typically the immediate caller) and cap retries with a Circuit Breaker.`,
    codeSnippet: `Layer 1 (3) x Layer 2 (3) x Layer 3 (3) = 27x traffic amplification`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Foundation'],
  }),
  q({
    questionId: 'MS-RTY-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Think about what happens when thousands of clients fail together and share one backoff schedule.',
    mentalModel:
      'Jitter spreads retry timestamps randomly so recovering services are not slammed by synchronized retry waves.',
    question: 'Why do engineers add **random jitter** to exponential backoff?',
    options: [
      { id: 'A', text: 'To encrypt the HTTP request body' },
      { id: 'B', text: 'To prevent thousands of clients from retrying at the exact same millisecond (thundering herd)' },
      { id: 'C', text: 'To bypass API Gateway rate limits permanently' },
      { id: 'D', text: 'To guarantee strict FIFO ordering' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `Random jitter (**B**) spreads retried requests out across a time window so a recovering server handles smooth traffic instead of synchronized waves (thundering herd).

It has nothing to do with encryption (**A**), rate-limit bypassing (**C**), or ordering (**D**).`,
    codeSnippet: `// Full jitter: sleep = random(0, min(cap, base * 2^attempt))`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'MCQ'],
  }),
  q({
    questionId: 'MS-RTY-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Servers send this header with 429 or 503 to say how long to wait.',
    mentalModel:
      'Retry-After tells clients exactly how long to wait before calling again after a 429 or 503—honoring it avoids wasted calls and rate-limit bans.',
    question: 'What is the **Retry-After** HTTP header (with `429` and `503`)?',
    answerMarkdown: `When a server is overloaded (\`503\`) or rate-limiting you (\`429\`), it can return \`Retry-After\` with either a delay in seconds or an HTTP timestamp.

Well-behaved clients honor that cooldown instead of guessing—and offload longer waits (more than a couple of seconds) to an async queue so HTTP threads do not sit blocked.`,
    codeSnippet: `HTTP/1.1 429 Too Many Requests
Retry-After: 5`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'maxAttempts counts the very first call too, not just extra retries.',
    mentalModel:
      'In Resilience4j, maxAttempts includes the initial call—so maxAttempts: 3 means 1 original call plus 2 retries, with waitDuration controlling the pause between attempts.',
    question: 'What is the difference between `maxAttempts` and `waitDuration` in Resilience4j Retry (common off-by-one mistake)?',
    answerMarkdown: `A frequent gotcha in Spring Boot interviews and production configs:
- **\`maxAttempts: 3\`** means **1 initial call + 2 retries** (3 total attempts)—*not* 1 call + 3 retries!
- **\`waitDuration: 500ms\`** is the delay before retrying (or the base delay when exponential backoff is enabled).

If you want 3 retries after the first failure, set \`maxAttempts: 4\`.`,
    codeSnippet: `resilience4j:
  retry:
    instances:
      inventoryClient:
        maxAttempts: 3      # 1 initial call + 2 retries
        waitDuration: 500ms`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern', 'Resilience4j'],
  }),
  q({
    questionId: 'MS-RTY-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use retryExceptions for transient errors and ignoreExceptions for business or open-circuit errors.',
    mentalModel:
      'Be explicit in Resilience4j config: list transient IO/timeout failures under retryExceptions and exclude validation errors and CallNotPermittedException under ignoreExceptions.',
    question: 'How do you configure **selective `retryExceptions` vs `ignoreExceptions`** in Resilience4j?',
    answerMarkdown: `By default, retrying every \`Exception\` wastes load on invalid inputs and open breakers. Whitelist transient infrastructure failures in \`retryExceptions\` and explicitly exclude business errors plus \`CallNotPermittedException\` in \`ignoreExceptions\`.

Note that if both are configured, \`ignoreExceptions\` takes precedence.`,
    codeSnippet: `resilience4j:
  retry:
    instances:
      paymentClient:
        maxAttempts: 3
        retryExceptions:
          - java.io.IOException
          - org.springframework.web.client.ResourceAccessException
        ignoreExceptions:
          - com.app.ValidationException
          - io.github.resilience4j.circuitbreaker.CallNotPermittedException`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Synchronous retries cover seconds; async queue retries cover minutes or hours.',
    mentalModel:
      'Use sync retries (2–3 quick attempts) for brief blips while a user waits, and async queue retries (Kafka/SQS/Outbox with DLQ) for longer outages lasting minutes or hours.',
    question: 'What is the difference between **Synchronous Retry** (Resilience4j) and **Asynchronous Retry** (Kafka / SQS / Outbox)?',
    answerMarkdown: `They solve different outage durations:
- **Synchronous retry (Resilience4j):** Holds the caller thread for 2–3 quick attempts over ~1–5 seconds. Best for brief network blips.
- **Asynchronous retry (Kafka/SQS/Outbox):** Returns \`202 Accepted\` (or commits the event) immediately and retries in the background over minutes or hours, sending unrecoverable items to a DLQ.

Never block an HTTP request thread for minutes waiting on a slow dependency.`,
    codeSnippet: `// Brief < 1s blip -> Sync retry (max 2-3 attempts)
// Prolonged outage -> Async queue retry + DLQ`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Match the fallback name, return type, exact parameters, plus a trailing Throwable.',
    mentalModel:
      'Annotate the client method with @Retry(name = "...", fallbackMethod = "...") and provide a fallback method in the same class with the same return type, arguments, and a trailing Throwable parameter.',
    question: 'How do you configure **`@Retry` with a `fallbackMethod`** in Spring Boot Resilience4j?',
    answerMarkdown: `Annotate the remote call method in a separate Spring bean (to avoid self-invocation) with \`@Retry\`, and define a matching fallback method in the same class. Resilience4j invokes the fallback only after all attempts fail or an ignored exception is thrown.

Remember: the fallback must have the **same return type**, **same arguments**, and a trailing \`Throwable\` (or specific exception) parameter.`,
    codeSnippet: `@Service
public class PricingClient {
    @Retry(name = "pricingService", fallbackMethod = "defaultPrice")
    public BigDecimal fetchPrice(String sku) {
        return restClient.get().uri("/prices/{sku}", sku)
                .retrieve().body(BigDecimal.class);
    }

    public BigDecimal defaultPrice(String sku, Throwable ex) {
        log.warn("Pricing fallback for {} after retries: {}", sku, ex.getMessage());
        return cachedPrice(sku);
    }
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern', 'Resilience4j'],
  }),
  q({
    questionId: 'MS-RTY-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One tries again on a blip; the other stops calling during a real outage.',
    mentalModel:
      'Retry smooths over brief transient errors by trying again, whereas Circuit Breaker detects sustained failure and stops calling entirely so both services stay healthy.',
    question: 'How does **Retry** differ from **Circuit Breaker**?',
    answerMarkdown: `They assume opposite things about the failure:
- **Retry:** Assumes the error is a brief glitch and tries again.
- **Circuit Breaker:** Assumes the dependency is unhealthy and **stops** sending traffic until recovery probes pass.

Used together, retries hide isolated hiccups while the breaker halts retries once an outage becomes real.`,
    codeSnippet: `// Isolated blip  -> Retry recovers transparently
// Sustained down -> Circuit Breaker trips OPEN & stops retries`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Worst-case attempts plus backoff must finish before the caller times out.',
    mentalModel:
      'Always size total retry time (attempts x per-call timeout + backoff delays) strictly below the upstream gateway or client timeout so you never waste work on abandoned requests.',
    question: 'Why must **`retry` timeout math** fit inside the **caller\'s overall timeout**?',
    answerMarkdown: `If the API Gateway times out after 5 seconds, configuring 4 attempts with a 3-second timeout and 2-second backoff allows **18 seconds** of work. The user already received \`504 Gateway Timeout\` at 5 seconds, so the remaining attempts are pure wasted load.

Budget total worst-case retry duration slightly under the caller's deadline.`,
    codeSnippet: `// Gateway timeout: 5s
// Budget: 3 attempts x 1s timeout + 0.5s + 1s backoff = 4.5s`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Resilience4j bundles retry with circuit breaker/bulkhead and Micrometer; Spring Retry is standalone and annotation-focused.',
    mentalModel:
      'Both provide declarative retries with backoff. Prefer Resilience4j in Spring Boot 3+ microservices when you already use CircuitBreaker, Bulkhead, or RateLimiter together; Spring Retry works well for simple standalone retry logic like DB retries.',
    question: 'What is the difference between **Resilience4j `@Retry`** and **Spring Retry (`@Retryable` / `@Recover`)**?',
    answerMarkdown: `Both handle declarative retries and exponential backoff, so the choice comes down to scope:
- **Resilience4j \`@Retry\`:** Best default for microservices—pairs cleanly with \`@CircuitBreaker\`, \`@Bulkhead\`, \`@RateLimiter\`, YAML config per instance, and built-in Micrometer metrics.
- **Spring Retry (\`@Retryable\` / \`@Recover\`):** Simple, lightweight, and handy when you only need standalone retry logic (e.g., retrying a flaky local job or DB deadlock) without the rest of the resilience stack.`,
    codeSnippet: `// Spring Retry style:
@Retryable(retryFor = TransientDataAccessException.class,
           maxAttempts = 3, backoff = @Backoff(delay = 200, multiplier = 2))
public void updateRecord(...) { ... }

@Recover
public void recover(TransientDataAccessException ex, ...) { ... }`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern', 'Resilience4j'],
  }),
  q({
    questionId: 'MS-RTY-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Move failing messages to delayed retry topics so healthy records keep flowing.',
    mentalModel:
      '@RetryableTopic in Spring Kafka creates delayed retry topics and a dead-letter topic so one bad message never blocks an entire partition.',
    question: 'What is **Non-Blocking Retry Topics** in Spring Kafka (`@RetryableTopic`)?',
    answerMarkdown: `Retrying a failing Kafka record inline blocks the consumer thread and stalls every healthy message behind it on that partition. Spring Kafka's \`@RetryableTopic\` publishes the failed message to a chain of delayed retry topics (\`orders-retry-0\`, \`orders-retry-1\`), and finally a dead-letter topic (\`-dlt\`) if all attempts fail.

That lets healthy records keep processing at full speed.`,
    codeSnippet: `@RetryableTopic(
    attempts = "4",
    backoff = @Backoff(delay = 2000, multiplier = 2.0),
    dltTopicSuffix = "-dlt"
)
@KafkaListener(topics = "orders")
public void consume(OrderEvent event) { ... }`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Each retry must open a fresh transaction and read the latest row version.',
    mentalModel:
      'Always wrap @Retry outside @Transactional so every attempt starts a new transaction and loads the latest version from the database instead of reusing stale state.',
    question: 'Should you retry **database `@Transactional` optimistic lock exceptions** inside or outside `@Transactional`?',
    answerMarkdown: `Always **outside** \`@Transactional\`. An optimistic lock failure means another transaction already updated the row. Retrying inside the same transaction reuses the stale persistence context and fails every time.

Place \`@Retry\` on an outer non-transactional method calling a \`@Transactional\` method in another bean so each attempt gets a fresh session and version.`,
    codeSnippet: `@Retry(name = "dbOptimistic")     // outer (non-transactional)
public void updateBalance(...) {
    txService.doUpdate(...);      // inner (@Transactional in separate bean)
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Unbounded loops pin threads and lack backoff, jitter, and observability.',
    mentalModel:
      'Never hand-roll unbounded while(true) retries—use a library like Resilience4j with capped maxAttempts, exponential backoff, jitter, and metrics.',
    question: 'Why should you avoid **retrying in a manual `while(true)` loop**?',
    answerMarkdown: `A hand-rolled \`while (true)\` retry loop has no upper bound, usually skips backoff/jitter, and emits zero metrics. When a dependency dies, those loops pin threads and CPU indefinitely and turn a minor outage into total exhaustion.

Use Resilience4j or Spring Retry with capped \`maxAttempts\` (typically 2–3 for sync HTTP), backoff with jitter, and clear alerts.`,
    codeSnippet: `// Cap maxAttempts and delegate backoff/jitter/metrics to Resilience4j`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Watch successful_with_retry and failed_with_retry rates, not just final HTTP 500s.',
    mentalModel:
      'Alert on rising retry rates (like successful_with_retry and failed_with_retry), because retries hide failing dependencies until they tip over completely.',
    question: 'What metrics should you track for Retries in Grafana/Prometheus?',
    answerMarkdown: `End-user error graphs can stay green while retries quietly climb from 0.1% to 15%—doubling latency and hammering an unhealthy dependency. Track Resilience4j's retry call counters split by outcome:
- \`successful_with_retry\`
- \`failed_with_retry\`
- \`failed_without_retry\`

Alert when the retry ratio rises above a baseline threshold (e.g., > 5% over 5 minutes).`,
    codeSnippet: `resilience4j_retry_calls_total{name="inventoryService", kind="successful_with_retry"}`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Retry temporary infrastructure issues; fail fast on client mistakes and open circuits.',
    mentalModel:
      'Retry transient failures like 502/503/504, 429 (honoring Retry-After), connect timeouts, and DB deadlocks; never retry 400/401/403/404/422, validation errors, or CallNotPermittedException.',
    question: 'Which **HTTP status codes and exceptions** should you retry — and which should you **NEVER** retry?',
    answerMarkdown: `Retry only when trying again actually has a reasonable chance of succeeding:
- **Safe to retry (transient):** \`429 Too Many Requests\` (respect \`Retry-After\`), \`502 Bad Gateway\`, \`503 Service Unavailable\`, \`504 Gateway Timeout\`, \`ConnectTimeoutException\`, transient DB deadlocks/optimistic-lock conflicts.
- **Never retry (permanent/unsafe):** \`400 Bad Request\`, \`401 Unauthorized\`, \`403 Forbidden\`, \`404 Not Found\`, \`422 Unprocessable Entity\`, \`IllegalArgumentException\`, and \`CallNotPermittedException\` (circuit is already OPEN).

Also remember: only retry \`POST\` writes when protected by an \`Idempotency-Key\`.`,
    codeSnippet: `// Retry:  429, 502, 503, 504, ConnectTimeout, DB deadlock
// Skip:   400, 401, 403, 404, 422, CallNotPermittedException`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Foundation'],
  }),
  q({
    questionId: 'MS-RTY-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Two independent retry configs multiply together on every hop.',
    mentalModel:
      'Never enable retries in both Istio/Envoy and Resilience4j for the same call—3 x 3 silently turns one request into 9; assign retry ownership to a single layer.',
    question: 'What happens if a **Service Mesh (Istio)** retries AND your **Java Resilience4j** also retries?',
    answerMarkdown: `They multiply silently. If Envoy retries 3 times and Resilience4j retries 3 times around it, one failing user call sends **9 requests** downstream.

Assign retry ownership to **one layer per hop**—for example, disable Envoy retries on routes where Java Resilience4j manages retries (or vice versa).`,
    codeSnippet: `// Pick one owner per hop: Resilience4j OR Envoy, never both`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Multiply the retry count across all three layers.',
    mentalModel:
      'Three stacked layers retrying 3 times each produce 3 x 3 x 3 = 27 downstream calls for a single user request.',
    question: 'Three microservice layers (`Gateway -> Order -> Payment`) each retry failed calls **3 times**. In a Payment outage, how many total requests hit `Payment` for **1** user request?',
    options: [
      { id: 'A', text: '3' },
      { id: 'B', text: '9' },
      { id: 'C', text: '27' },
      { id: 'D', text: '6' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `Each layer multiplies the requests from the layer above it: **\`3 x 3 x 3 = 27\`** (**C**). That amplification is why retry storms escalate so quickly during outages.

Always keep retries at a single layer and protect the dependency with a Circuit Breaker.`,
    codeSnippet: `// 3 (Gateway) x 3 (Order) x 3 (Payment) = 27 requests`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'MCQ'],
  }),
  q({
    questionId: 'MS-RTY-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Look for multi-layer retries, missing jitter, and no Circuit Breaker or retry budget.',
    mentalModel:
      'Post-recovery traffic spikes come from retry storms—stop them by retrying at one layer only, adding exponential backoff with jitter, and enforcing a Circuit Breaker plus retry budget.',
    question: 'Scenario: `PaymentService` briefly slowed down for 10s, and after it came back up, traffic stayed **5x normal** for 20 minutes — crashing it repeatedly! What retry mistakes caused this?',
    answerMarkdown: `A short blip snowballed into a self-inflicted **retry storm**. Common culprits are multiple layers retrying simultaneously, fixed delays with no jitter (synchronized waves), and no Circuit Breaker or retry budget to cut off retries.

**Fix:** Retry at **one** layer only, cap \`maxAttempts\` to 2–3, enable exponential backoff with jitter, enforce a retry budget (e.g., max 20%), and put a Circuit Breaker in front of \`PaymentService\`.`,
    codeSnippet: `// Stop retry storms: 1 layer + max 2-3 attempts + jitter + budget + CB`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Tie each checkout attempt to a unique key stored server-side.',
    mentalModel:
      'Generate a UUID Idempotency-Key per payment attempt and deduplicate it on the server so retries return the original receipt instead of charging twice.',
    question: 'Scenario: A customer taps "Pay Now", the network drops after the charge completes, and your frontend retries `POST /pay` — **charging the customer twice!** Fix?',
    answerMarkdown: `Generate a unique **\`Idempotency-Key\`** (UUID) when the user clicks "Pay Now" and reuse that exact key on retries. The backend stores the key with a unique constraint alongside the payment result.

When a retry arrives with the same key, the server skips charging and returns the original receipt.`,
    codeSnippet: `POST /api/payments
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: '400 Bad Request is a permanent client error that will fail identically on every retry.',
    mentalModel:
      'Exclude 4xx client errors via ignoreExceptions (or whitelist only transient IO/5xx errors in retryExceptions) so bad payloads fail immediately.',
    question: 'Scenario: Your Resilience4j retry retries **invalid JSON (`400 Bad Request`)** 3 times before returning an error to the user. Fix?',
    answerMarkdown: `Retrying malformed requests wastes latency and server CPU because the result will never change. Configure \`retryExceptions\` to allow only transient errors (timeouts, IO exceptions, 502/503/504) and add 4xx client errors (\`400\`, \`401\`, \`403\`, \`404\`, \`422\`) to \`ignoreExceptions\`.`,
    codeSnippet: `ignoreExceptions:
  - org.springframework.web.client.HttpClientErrorException`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'The caller already gave up at 3s while retries keep hitting downstream for 5 more seconds.',
    mentalModel:
      'Those extra attempts are wasted zombie retries—align per-call timeouts, retry count, and backoff delays so total worst-case duration fits inside the gateway timeout.',
    question: 'Scenario: Your API Gateway times out after 3s, while your `OrderService` retry tries 3 times with 2s timeout + 1s delay (taking **8s total**). What happens?',
    answerMarkdown: `At 3 seconds, the API Gateway drops the connection and returns \`504\` to the user. Yet \`OrderService\` keeps retrying for another 5 seconds against a request nobody is waiting for—wasting threads and adding useless load downstream.

**Fix:** Lower the per-attempt timeout and backoff so worst-case retry duration stays under 3s (e.g., 2–3 attempts with ~800ms timeouts and short jittered backoff), or propagate a request deadline header.`,
    codeSnippet: `// Example budget under 3s gateway timeout:
// 2 attempts x 1s timeout + 0.3s backoff = 2.3s`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use delayed retry topics and a dead-letter topic instead of blocking the partition.',
    mentalModel:
      'Switch from inline retries to Spring Kafka @RetryableTopic so failing emails wait on delayed retry topics while healthy messages keep flowing.',
    question: 'Scenario: A Kafka consumer fails to call a down SMTP server and retries in-place for 10 minutes — stalling **all other 50,000 events** on that partition! Fix?',
    answerMarkdown: `Inline retries pin the partition's consumer thread on one failing message, causing massive consumer lag.

**Fix:** Use **non-blocking retry topics** (Spring Kafka's \`@RetryableTopic\`). Failed events move immediately to \`emails-retry-1m\` -> \`emails-retry-5m\` -> \`emails-dlt\`, freeing the main topic to process healthy events without delay.`,
    codeSnippet: `emails -> (fail) -> emails-retry-1m -> emails-retry-5m -> emails-dlt`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Clients sharing a fixed backoff retry in lockstep waves.',
    mentalModel:
      'Add randomized jitter to client exponential backoff so all 5,000 retries smear across time instead of slamming the API together every 5 seconds.',
    question: 'Scenario: Every morning at 9:00 AM, 5,000 mobile clients hit your API, fail with `503` during a brief deploy, and then ALL retry at `9:00:05`, `9:00:10`, `9:00:15` — knocking the API down repeatedly! Fix?',
    answerMarkdown: `Every client failed at the same moment and waited the exact same fixed interval, creating recurring thundering-herd spikes.

**Fix:** Add **randomized jitter** to exponential backoff on clients, cap max retries, and consider rolling deploys with zero-downtime readiness checks so deploys do not emit bursts of \`503\`s in the first place.`,
    codeSnippet: `enableRandomizedWait: true
randomizedWaitFactor: 0.5`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Respect the server cooldown header and offload long waits to a queue.',
    mentalModel:
      'Parse Retry-After from 429 responses and schedule the retry after that delay—using a delayed queue rather than sleeping an HTTP thread for 12 seconds.',
    question: 'Scenario: A third-party SMS API returns `429 Too Many Requests` with `Retry-After: 12`. Your client ignores it and retries 3 times in 1 second — getting your API key **temporarily banned**! Fix?',
    answerMarkdown: `Ignore-and-hammer retries trigger provider abuse protection. Parse the \`Retry-After\` header on \`429\`/\`503\` responses and pause until the requested cooldown expires.

For delays longer than a couple of seconds (like 12s), push the SMS job onto a delayed queue instead of tying up an HTTP thread with \`Thread.sleep\`.`,
    codeSnippet: `// Read Retry-After header; offload waits > 2s to a delayed queue`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Place @Retry outside the transaction boundary in a separate bean.',
    mentalModel:
      'Separate @Retry into an outer non-transactional method calling a @Transactional bean method so each retry starts a fresh DB transaction and re-reads the updated version.',
    question: 'Scenario: You put `@Retry` and `@Transactional` on the same service method to retry `OptimisticLockException`, and it **still fails** on every retry! Why?',
    answerMarkdown: `Putting both annotations on the same method either runs \`@Retry\` inside the already-failed transaction or triggers proxy ordering issues—reusing the stale entity version every time.

**Fix:** Put \`@Retry\` on an outer non-transactional orchestrator method that calls the \`@Transactional\` update method on a separate bean so every attempt opens a new transaction and reads fresh data.`,
    codeSnippet: `@Retry(name = "optLock")
public void executeWithRetry(Long id) {
    txService.updateRow(id); // fresh @Transactional per attempt
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Retries hide partial failures until the extra load pushes the dependency over the edge.',
    mentalModel:
      'High retry rates mask a sick dependency while adding latency and extra load—always alert on retry percentage, not just final HTTP 500s.',
    question: 'Scenario: An upstream dashboard reports 99.95% success rate, yet your `OrderService` logs show `InventoryService` is failing **30% of calls** and succeeding only on retry #2! Why should you still alert?',
    answerMarkdown: `The top-level success rate looks healthy only because retries are papering over a failing dependency. Meanwhile, you are paying higher p95/p99 latency and sending roughly 30%+ extra load into an already sick \`InventoryService\`, which can push it into a full outage during peak traffic.

Always alert on elevated retry rates (e.g., > 5% over 5 minutes) alongside error rates.`,
    codeSnippet: `rate(resilience4j_retry_calls_total{kind="successful_with_retry"}[5m]) > 0.05`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-030',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Resilience4j counts the very first attempt inside maxAttempts.',
    mentalModel:
      'maxAttempts: 3 means 3 total executions—1 initial call plus 2 retries. To get 3 retries after the initial failure, configure maxAttempts: 4.',
    question: 'Scenario: You configure `maxAttempts: 3` in Resilience4j `@Retry` on a failing call, and your team is surprised it only **retried twice** after the initial call! Why?',
    answerMarkdown: `In Resilience4j, \`maxAttempts\` counts the **total** number of calls including the first attempt—not the number of retries.

- Attempt 1: initial call (fails)
- Attempt 2: retry #1 (fails)
- Attempt 3: retry #2 (fails -> fallback invoked)

Set \`maxAttempts: 4\` if you want 1 initial call plus 3 retries.`,
    codeSnippet: `maxAttempts: 3  # = 1 initial call + 2 retries
maxAttempts: 4  # = 1 initial call + 3 retries`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
];
