import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-RTY-30';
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
    codeLang: 'yaml',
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
    question: 'What is the **Retry Pattern** in microservices, and when should you use it?',
    answerMarkdown: `### Automatic Second Chance for Brief Glitches!

In distributed systems, tiny network blips, pod restarts, or GC pauses happen constantly. **Retrying** a failed request automatically turns a visible user error into a **transparent success**!

**Only retry *transient* (temporary) errors:**
- ✅ \`503 Service Unavailable\`, \`504 Gateway Timeout\`, \`429 Too Many Requests\`, \`ConnectTimeout\`, DB deadlocks.
- ❌ **NEVER** retry permanent errors: \`400\`, \`401\`, \`403\`, \`404\`, \`422\`!`,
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
    question: 'What is **Exponential Backoff + Jitter**, and why is it mandatory for retries?',
    answerMarkdown: `### Don't Dogpile a Struggling Server!

- **Fixed delay** (retry every 100ms): Hammers a recovering server relentlessly!
- **Exponential Backoff**: Double the wait each attempt (**\`1s -> 2s -> 4s -> 8s\`**).
- **Jitter (random noise)**: Without jitter, 1,000 failed clients ALL retry at the **exact same millisecond** (Thundering Herd)! Adding randomness spreads them smoothly!

\`\`\`text
NO JITTER:   [1000 reqs] -> wait 2.00s -> [1000 reqs SLAM!] -> 💥
WITH JITTER: [1000 reqs] -> spread across 1.0s .. 3.0s -> smooth recovery! ✅
\`\`\``,
    codeSnippet: `resilience4j:
  retry:
    instances:
      inventoryService:
        maxAttempts: 3
        waitDuration: 500ms
        enableExponentialBackoff: true
        exponentialBackoffMultiplier: 2
        enableRandomizedWait: true      # <-- JITTER!
        randomizedWaitFactor: 0.5`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern', 'Foundation'],
  }),
  q({
    questionId: 'MS-RTY-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why MUST you be careful before retrying **`POST` / write operations**?',
    answerMarkdown: `### Double-Charge Danger!

Suppose \`POST /payments\` **succeeded** on the server, **but the HTTP response dropped** on the way back!
If the client blindly retries \`POST /payments\`, the customer gets **CHARGED TWICE**!

**Golden Rule:**
- **\`GET / PUT / DELETE\`**: Naturally idempotent -> safe to retry!
- **\`POST\`**: ONLY retry if the server enforces an **\`Idempotency-Key\`**!`,
    codeSnippet: `// Safe to retry POST /payments ONLY with an Idempotency-Key header!
// Idempotency-Key: 7f3b9c21-e8d1-4a56-9a0b-1234567890ab`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Foundation'],
  }),
  q({
    questionId: 'MS-RTY-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Retry Storm** (Amplification Factor)?',
    answerMarkdown: `### Exponential Self-DDoS!

Imagine **3 layers** each configured with **3 retries**:
- Client retries \`Gateway\` **3x**
- Gateway retries \`Order\` **3x**
- Order retries \`Payment\` **3x**

One single outage sends **\`3 * 3 * 3 = 27x\` traffic** to the dying \`PaymentService\` — turning a 10-second hiccup into a **2-hour total outage**!`,
    codeSnippet: `Layer 1 (3) x Layer 2 (3) x Layer 3 (3) = 27x AMPLIFIED TRAFFIC! 💥
Fix: Retry at ONE layer only (usually the immediate caller) + Circuit Breaker!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Foundation'],
  }),
  q({
    questionId: 'MS-RTY-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why do engineers add **random jitter** to exponential backoff?',
    options: [
      { id: 'A', text: 'To encrypt the HTTP request body' },
      { id: 'B', text: 'To prevent thousands of clients from retrying at the exact same millisecond (thundering herd)' },
      { id: 'C', text: 'To bypass API Gateway rate limits permanently' },
      { id: 'D', text: 'To guarantee strict FIFO ordering' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Break Synchronized Retry Waves!

Jitter spreads retried requests across a random time window so a recovering service isn't slammed by synchronized waves!`,
    codeSnippet: `// delay = random(0, min(cap, base * 2^attempt))`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'MCQ'],
  }),
  q({
    questionId: 'MS-RTY-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Retry-After** HTTP header (with `429` and `503`)?',
    answerMarkdown: `### Listen to the Server!

When a server returns \`429 Too Many Requests\` or \`503 Service Unavailable\`, it often sends **\`Retry-After: 5\`** (seconds). Smart retry clients honor that exact delay instead of guessing!`,
    codeSnippet: `HTTP/1.1 429 Too Many Requests
Retry-After: 5`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Retry Budget** (used by Google / Envoy / Finagle)?',
    answerMarkdown: `### Cap Total Retries at e.g. 10–20% of Traffic!

Instead of retrying every request blindly during a real outage, a **Retry Budget** allows retries **only while total retries stay under 10–20% of active requests**. When an outage hits hard, retries stop automatically so you don't melt the system!`,
    codeSnippet: `// Envoy retry budget: max 20% of active traffic may be retries!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you configure **selective `retryExceptions` vs `ignoreExceptions`** in Resilience4j?',
    answerMarkdown: `### Be Explicit About What Triggers a Retry!`,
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
          - com.app.InsufficientFundsException
          - io.github.resilience4j.circuitbreaker.CallNotPermittedException`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between **Synchronous Retry** (Resilience4j) and **Asynchronous Retry** (Kafka / SQS / Outbox)?',
    answerMarkdown: `### Seconds vs Hours!

- **Sync Retry (Resilience4j)**: Fast, **short** transient blips (**2–3 attempts over ~1–5 seconds**). User is waiting!
- **Async Retry (Kafka / SQS / Outbox)**: Longer outages (**minutes to hours!**) — user already got \`202 Accepted\`, worker retries calmly in background with DLQ safety net!`,
    codeSnippet: `// Brief 500ms blip -> Sync retry (max 3!)
// 20-min outage   -> Async queue retry + DLQ!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Hedged Requests** (tail-latency retry)?',
    answerMarkdown: `### Beat Slow p99 Tail Latency!

For **idempotent read-only \`GET\`s**: if Request #1 hasn't answered after **p95 latency (e.g., 50ms)**, send a duplicate **hedged request** to another pod — use whichever finishes first and cancel the other! Only safe with a tiny budget (e.g., < 5% overhead).`,
    codeSnippet: `// Pod A taking unusually long? Send 2nd read to Pod B after 50ms -> take first winner!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Retry** differ from **Circuit Breaker**?',
    answerMarkdown: `### Try Again vs Stop Trying!

- **Retry**: Assumes the failure is a **brief blip** — tries again right away.
- **Circuit Breaker**: Assumes the service is **really down** — **stops** all calls so the service can heal!

Together they are unbeatable: Retry smooths blips; Circuit Breaker stops prolonged outages!`,
    codeSnippet: `// 1% blip  -> Retry hides it completely!
// 80% down -> Circuit Breaker trips OPEN & stops retries!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why must **`retry` timeout math** fit inside the **caller\'s overall timeout**?',
    answerMarkdown: `### Don't Retry Past the User's Patience!

If Gateway times out in **5 seconds**, configuring \`maxAttempts: 4\` with \`readTimeout: 3s\` + \`wait: 2s\` takes **\`18 seconds\`** — totally wasted after the user already got \`504\`!`,
    codeSnippet: `// Total worst-case <= Gateway timeout!
// e.g., 3 attempts x 1s timeout + 0.5s + 1s backoff = 4.5s (< 5s GW timeout!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `retryOnResult` in Resilience4j?',
    answerMarkdown: `### Retrying Even When No Exception Is Thrown!

Useful when an API returns HTTP \`200 OK\` with a body like \`{ "status": "PENDING" }\` and you want to poll/retry briefly until it's \`READY\` (or retry on HTTP \`503\` response objects)!`,
    codeSnippet: `RetryConfig.<Response>custom()
    .maxAttempts(3)
    .retryOnResult(res -> res.status() == 503)
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Non-Blocking Retry Topics** in Spring Kafka (`@RetryableTopic`)?',
    answerMarkdown: `### Retry Failed Kafka Messages Without Blocking Healthy Ones!

Spring Kafka's \`@RetryableTopic\` automatically creates delayed retry topics (\`orders-retry-0\`, \`orders-retry-1\`, \`orders-dlt\`) so failing messages wait peacefully while healthy messages keep processing!`,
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
    question: 'Should you retry **database `@Transactional` optimistic lock exceptions** inside or outside `@Transactional`?',
    answerMarkdown: `### ALWAYS Outside \`@Transactional\`!

Each retry MUST open a **brand-new transaction** and re-read the **latest version** from the database! Putting \`@Retry\` inside the same transaction retries with stale data and fails every time!`,
    codeSnippet: `@Retry(name = "dbOptimistic")     // OUTER
public void updateBalance(...) {
    txService.doUpdate(...);      // INNER (@Transactional)
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why should you avoid **retrying in a manual `while(true)` loop**?',
    answerMarkdown: `### Infinite Retry Loops Burn Down Production!

A \`while (true)\` loop with no max attempts and no backoff pins CPU & threads forever when a dependency dies. Always use a **battle-tested library** (Resilience4j / Spring Retry) with bounded \`maxAttempts\`, exponential backoff, jitter, and metrics!`,
    codeSnippet: `// Always cap maxAttempts (typically 2-3 for sync HTTP)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What metrics should you track for Retries in Grafana/Prometheus?',
    answerMarkdown: `### Spot Hidden Instability Early!

If \`resilience4j_retry_calls_total{kind="successful_with_retry"}\` quietly climbs from 0.1% → 15%, users might not complain yet — **but a dependency is failing hard underneath!**`,
    codeSnippet: `// Alert when retry_rate > 5% over 5 minutes!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Full Jitter** vs **Equal Jitter** in AWS backoff recommendations?',
    answerMarkdown: `### Two Popular Jitter Formulas

- **Full Jitter**: \`sleep = random(0, min(cap, base * 2^attempt))\` — best for minimizing total work & collisions!
- **Equal Jitter**: \`sleep = temp/2 + random(0, temp/2)\` — guarantees a minimum wait floor on every attempt!`,
    codeSnippet: `// AWS Architecture Blog proved Full Jitter wins on reducing server contention!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a **Service Mesh (Istio)** retries AND your **Java Resilience4j** also retries?',
    answerMarkdown: `### Accidental Double-Layer Amplification!

3 Envoy retries x 3 Resilience4j retries = **9 requests per single user click**! Pick **ONE** layer to own retries per hop!`,
    codeSnippet: `// Rule: Retries at ONE layer only (either Resilience4j OR Envoy, NEVER both)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern'],
  }),
  q({
    questionId: 'MS-RTY-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Three microservice layers (`Gateway -> Order -> Payment`) each retry failed calls **3 times**. In a Payment outage, how many total requests hit `Payment` for **1** user request?',
    options: [
      { id: 'A', text: '3' },
      { id: 'B', text: '9' },
      { id: 'C', text: '27' },
      { id: 'D', text: '6' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### \`3 x 3 x 3 = 27\`!

Multiplicative retry storms destroy struggling services — retry at **only one** layer (and pair with a Circuit Breaker)!`,
    codeSnippet: `// 3 x 3 x 3 = 27x traffic amplification!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'MCQ'],
  }),
  q({
    questionId: 'MS-RTY-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `PaymentService` briefly slowed down for 10s, and after it came back up, traffic stayed **5x normal** for 20 minutes — crashing it repeatedly! What retry mistakes caused this?',
    answerMarkdown: `### Classic Retry Storm!

1. Multiple layers retrying simultaneously (multiplicative amplification).
2. No **exponential backoff + jitter** (synchronized waves!).
3. No **Circuit Breaker** or **retry budget**.

**Fix:** Retry at **one** layer only, \`maxAttempts: 2–3\`, exponential backoff + **jitter**, and pair with a **Circuit Breaker**!`,
    codeSnippet: `// Stop retry storms: 1 layer + jitter + retry budget + Circuit Breaker!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A customer taps "Pay Now", the network drops after the charge completes, and your frontend retries `POST /pay` — **charging the customer twice!** Fix?',
    answerMarkdown: `### \`Idempotency-Key\` Header!

Frontend generates a UUID **\`Idempotency-Key\`** per checkout click and sends it on every retry. Backend stores the key + result uniquely — returning the **original receipt** on retry without charging again!`,
    codeSnippet: `POST /api/payments
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Resilience4j retry retries **invalid JSON (`400 Bad Request`)** 3 times before returning an error to the user. Fix?',
    answerMarkdown: `### Exclude 4xx Client Errors!

Add \`400/401/403/404/422\` exceptions to **\`ignoreExceptions\`** (or whitelist only transient 5xx / IO errors in \`retryExceptions\`)!`,
    codeSnippet: `// Permanent error (400) -> fail on attempt #1!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your API Gateway times out after 3s, while your `OrderService` retry tries 3 times with 2s timeout + 1s delay (taking **8s total**). What happens?',
    answerMarkdown: `### Wasted Zombie Retries!

The user already received **\`504\`** at 3s, yet \`OrderService\` keeps hammering downstream for 5 more seconds! Align retry + timeout budgets strictly **under** the caller's deadline!`,
    codeSnippet: `// 3 retries x 800ms timeout + short backoff < 3s Gateway timeout!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Kafka consumer fails to call a down SMTP server and retries in-place for 10 minutes — stalling **all other 50,000 events** on that partition! Fix?',
    answerMarkdown: `### Non-Blocking Delayed Retry Topics (\`@RetryableTopic\`)!

Move failing events to a separate delayed retry topic (\`emails-retry-1m\`, \`emails-retry-5m\`, \`emails-dlt\`) so healthy emails continue immediately!`,
    codeSnippet: `emails -> fail -> emails-retry-1m -> emails-retry-5m -> emails-dlt`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Every morning at 9:00 AM, 5,000 mobile clients hit your API, fail with `503` during a brief deploy, and then ALL retry at `9:00:05`, `9:00:10`, `9:00:15` — knocking the API down repeatedly! Fix?',
    answerMarkdown: `### Add Randomized Jitter!

Without jitter, all 5,000 retries stay perfectly synchronized forever! Adding **full jitter** smears them evenly across time so servers recover cleanly!`,
    codeSnippet: `enableRandomizedWait: true
randomizedWaitFactor: 0.5`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A third-party SMS API returns `429 Too Many Requests` with `Retry-After: 12`. Your client ignores it and retries 3 times in 1 second — getting your API key **temporarily banned**! Fix?',
    answerMarkdown: `### Honor \`Retry-After\` Header!

Parse the \`Retry-After\` header and schedule the retry (preferably via an async queue for delays > 2s!) after the requested cooldown!`,
    codeSnippet: `// Never block an HTTP thread for 12s — offload long Retry-After waits to a delayed queue!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You put `@Retry` and `@Transactional` on the same service method to retry `OptimisticLockException`, and it **still fails** on every retry! Why?',
    answerMarkdown: `### Wrong Aspect Order / Same Transaction!

Put \`@Retry\` on an **outer non-transactional method** calling the \`@Transactional\` method in a separate bean so each retry gets a fresh DB session and fresh read!`,
    codeSnippet: `@Retry(name = "optLock")
public void executeWithRetry(Long id) {
    txService.updateRow(id); // fresh @Transactional per attempt!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An upstream dashboard reports 99.95% success rate, yet your `OrderService` logs show `InventoryService` is failing **30% of calls** and succeeding only on retry #2! Why should you still alert?',
    answerMarkdown: `### Silent Degradation Before Total Outage!

Retries are **masking** a sick dependency (and doubling latency + load on it)! Always alert on **high retry rate** (e.g., > 5%), not just final HTTP 500s!`,
    codeSnippet: `// Alert: rate(resilience4j_retry_calls_total{kind="failed_with_retry"}[5m]) > 0.05`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
  q({
    questionId: 'MS-RTY-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `GET /products/featured` endpoint calls a healthy-but-sometimes-slow service (p50 = 15ms, p99 = 800ms). How can retries safely slash p99 latency?',
    answerMarkdown: `### Hedged Requests!

Because \`GET /products/featured\` is **read-only and idempotent**, send a duplicate hedged request after ~50ms if the first hasn't returned — taking whichever pod responds first and keeping hedged traffic capped under 5%!`,
    codeSnippet: `// Hedged reads turn p99 spikes (800ms) into ~30ms!`,
    codeLang: 'text',
    tags: ['Microservices', 'Retry Pattern', 'Scenario'],
  }),
];
