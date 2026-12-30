import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-SA-30';
const CONCEPT = 'microservices.architecture-and-communication.synchronous-vs-asynchronous-communication';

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
    groupName: 'Architecture and communication',
    codeSnippet: '',
    codeLang: 'text',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'Sync vs Async'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SYNC_VS_ASYNC_COMM_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-SA-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Synchronous** vs **Asynchronous** communication in microservices?',
    answerMarkdown: `### Phone Call vs Text Message Analogy

- **🟢 Synchronous (Phone Call)**: Caller sends a request and **blocks/waits** until the receiver answers (REST, gRPC). Both **must be online** at the same time!
- **🔵 Asynchronous (Text Message / Email)**: Caller drops a message into a **broker** (Kafka / RabbitMQ / SQS) and **immediately moves on**! Receiver processes it whenever ready — even if it was down temporarily!

\`\`\`text
SYNC:  [Order] ---(wait... blocked!)---> [Email]
ASYNC: [Order] --(drop event)--> [Kafka] --(process later)--> [Email]
\`\`\``,
    codeSnippet: `// Sync:  check user balance before checkout (need immediate answer!)
// Async: send confirmation email, update analytics, award loyalty points!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Foundation'],
  }),
  q({
    questionId: 'MS-SA-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Compare **Synchronous vs Asynchronous** communication across key trade-offs.',
    answerMarkdown: `### Side-by-Side Trade-Off Table

| Dimension | 🟢 Synchronous (REST/gRPC) | 🔵 Asynchronous (Kafka/SQS) |
|---|---|---|
| **Coupling** | **Tight** (temporal coupling) | **Loose** (decoupled in time!) |
| **Immediate response?** | **Yes** | No (eventual!) |
| **Availability impact** | Down receiver breaks caller! | Broker buffers messages safely! |
| **Traffic spike handling** | Can crash receiver! | Broker absorbs spike (**shock absorber**)! |
| **Complexity** | Simpler to trace & debug | Harder (idempotency, DLQ, ordering, duplicates) |`,
    codeSnippet: `Rule of thumb:
  Must know result to respond to user right now? -> SYNC
  Side effect / heavy work / fan-out to many?  -> ASYNC`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Foundation'],
  }),
  q({
    questionId: 'MS-SA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Temporal Coupling**, and why is it dangerous?',
    answerMarkdown: `### "Everyone Must Be Awake at the Exact Same Time"

With synchronous calls, if Service B restarts for 10 seconds, **Service A fails too**!
With **6 chained synchronous calls** each at 99.9% uptime:
> Combined availability = \`0.999^6 = 99.4%\` (~**52 hours** of downtime per year!)

Async messaging breaks temporal coupling — Service B can restart peacefully while messages wait safely in Kafka/SQS!`,
    codeSnippet: `// 1 service @ 99.9%   = 8.7 hrs downtime/yr
// 6 sync  @ 99.9%   = 52  hrs downtime/yr!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Foundation'],
  }),
  q({
    questionId: 'MS-SA-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a **Command**, an **Event**, and a **Query**?',
    answerMarkdown: `### Speak the Right Intent!

- **Query** (*"Get user 42"*): Asks for data, changes nothing -> **Sync**.
- **Command** (*"ChargeCard"*, *"SendEmail"*): Tells **one specific** service to do something -> Sync or Queue (SQS/RabbitMQ).
- **Event** (*"OrderPlaced"*, *"PaymentFailed"*): Announces a **past fact** to **anyone interested** (0, 1, or 10 consumers!) -> **Async Pub/Sub (Kafka)**!`,
    codeSnippet: `Command: "ReserveStock"   (imperative, 1 receiver)
Event:   "OrderPlaced"    (past tense, N receivers!)
Query:   "GetOrderById"   (read-only, immediate reply)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Foundation'],
  }),
  q({
    questionId: 'MS-SA-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which approach handles a sudden **10x flash-sale traffic spike** best without crashing downstream workers?',
    options: [
      { id: 'A', text: 'Chain 5 synchronous REST calls together' },
      { id: 'B', text: 'Buffer work asynchronously in a message broker (Kafka / SQS)' },
      { id: 'C', text: 'Remove all HTTP timeouts' },
      { id: 'D', text: 'Increase JVM heap to 128 GB' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Message Broker = Shock Absorber

The broker absorbs the 10x spike instantly and lets consumers drain messages at their **own safe pace** — zero crashes, zero lost orders!`,
    codeSnippet: `10x Spike --> [Kafka / SQS Buffer] --> Workers drain smoothly at max safe rate!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'MCQ'],
  }),
  q({
    questionId: 'MS-SA-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Fan-Out (Pub/Sub)** vs **Point-to-Point (Work Queue)**?',
    answerMarkdown: `### One Receiver vs Many Independent Receivers

- **Point-to-Point (Queue — SQS / RabbitMQ)**: Each message is processed by **exactly ONE** worker (load sharing!).
- **Pub/Sub (Topic — Kafka / SNS)**: Each event is delivered to **ALL** interested consumer groups independently (\`Email\`, \`Analytics\`, \`Loyalty\`, \`Fraud\`)!`,
    codeSnippet: `Work Queue: [Msg] -> Worker 1 OR Worker 2 (1 consumer gets it)
Pub/Sub:    [OrderPlaced] -> Email Group + Analytics Group + Loyalty Group (ALL get it!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Dead Letter Queue (DLQ)**, and why is every async system broken without one?',
    answerMarkdown: `### Poison Pill Safety Net!

If a corrupted message ("poison pill") keeps throwing an exception on consumer retries:
- Without a DLQ: Consumer retries it **forever**, blocking the entire queue!
- **With a DLQ**: After \`N\` failed attempts (e.g., 3), move the bad message to **\`orders.DLT\`**, alert engineers, and keep processing healthy messages!`,
    codeSnippet: `orders.topic --(fail x3)--> orders.DLT (Dead Letter Topic -> alert & inspect/replay!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does **At-Least-Once**, **At-Most-Once**, and **Exactly-Once** delivery mean?',
    answerMarkdown: `### Delivery Guarantees Every Backend Engineer Must Know

- **At-Most-Once**: Fire & forget — **0 or 1** times (may lose messages; OK for metrics/logs).
- **At-Least-Once** (**most common!**): Retry until acked — **1+ times** (never loses messages, **may duplicate** -> consumer MUST be **idempotent**!).
- **Exactly-Once**: Ideal goal — achieved in practice via **At-Least-Once + Idempotent Consumer** (or transactional outbox/Kafka EOS)!`,
    codeSnippet: `// Production reality: At-Least-Once delivery + Idempotent Consumer = Effectively Exactly-Once!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Async Request-Reply** pattern (`202 Accepted` + polling/webhook/SSE)?',
    answerMarkdown: `### Long-Running Jobs Without Timing Out HTTP!

For a task taking **30 seconds** (e.g., generate PDF report, export CSV, transcode video):
1. Client sends \`POST /exports\`.
2. Server enqueues job in Kafka/SQS and **immediately replies \`202 Accepted\`** with \`{ jobId, statusUrl }\`!
3. Client polls \`GET /exports/{jobId}\` (or listens on SSE / webhook) until \`status: COMPLETED\`!`,
    codeSnippet: `POST /exports -> 202 Accepted { "jobId": "exp-99", "status": "PROCESSING" }
GET  /exports/exp-99 -> 200 OK { "status": "COMPLETED", "downloadUrl": "https://s3/..." }`,
    codeLang: 'json',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Backpressure** in asynchronous systems?',
    answerMarkdown: `### Don't Let Fast Producers Drown Slow Consumers!

If producers generate 50,000 events/sec and consumers can only process 10,000/sec:
- **In-memory queue**: Explodes with \`OutOfMemoryError\`!
- **Kafka / SQS**: Stores backlog safely on disk while **consumer lag** metric triggers auto-scaling (K8s KEDA / HPA)!`,
    codeSnippet: `// Alert on consumer_lag growing continuously -> auto-scale consumer pods!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How is **Message Ordering** guaranteed in Kafka vs SQS?',
    answerMarkdown: `### Key-Based Partitioning!

- **Kafka**: Strictly ordered **within a single partition**! Always use the same **message key** (e.g., \`orderId\`) so \`OrderCreated\`, \`OrderPaid\`, and \`OrderCancelled\` land on the **same partition** in exact order!
- **AWS SQS**: Standard = best-effort order; **FIFO Queue** = strict order per \`MessageGroupId\`.`,
    codeSnippet: `kafkaTemplate.send("orders", order.getId().toString(), event); // same key -> same partition -> in order!`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Hybrid Communication** (combining Sync + Async in one user flow)?',
    answerMarkdown: `### How Real Production Apps Actually Work!

Checkout example:
- **Sync**: Validate cart + check/reserve inventory + authorize card (user waits ~300ms for immediate confirmation!).
- **Async (Kafka)**: Emit \`OrderConfirmed\` -> Email receipt, SMS alert, warehouse pick-ticket, loyalty points, analytics!`,
    codeSnippet: `// Sync for "Did my purchase succeed?" | Async for everything after!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does **async messaging require Idempotent Consumers**?',
    answerMarkdown: `### Duplicates WILL Happen!

Network blips, consumer crashes before committing offset, or producer retries can deliver the **exact same message twice**.
Store processed \`eventId\`s in a DB table (unique constraint!) so duplicate events are safely skipped!`,
    codeSnippet: `// Skip duplicate event safely using unique event_id table:
if (processedEventRepo.existsById(event.eventId())) {
    return; // already handled!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Claim Check Pattern** for large messages in async brokers?',
    answerMarkdown: `### Don't Stuff 20 MB Files Into Kafka/SQS!

Brokers choke on huge messages (SQS limit: 256 KB; Kafka default: 1 MB).
1. Upload the large payload to **S3 / Blob Storage**.
2. Send a **tiny JSON event** containing only the **S3 URL ("claim check")**!
3. Consumer reads the URL and downloads the payload from S3!`,
    codeSnippet: `{ "eventId": "e-1", "invoiceUrl": "s3://invoices/2026/inv-998.pdf" }`,
    codeLang: 'json',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **distributed tracing** work across **async** Kafka messages?',
    answerMarkdown: `### Inject \`traceparent\` Into Kafka Headers!

Without propagating trace headers, tracing **breaks** at the Kafka boundary! Spring Boot 3 Micrometer Tracing / OpenTelemetry automatically writes W3C \`traceparent\` into **Kafka message headers** and resumes the exact same \`traceId\` in the consumer!`,
    codeSnippet: `HTTP Request [trace=abc] -> OrderService -> Kafka header [traceparent=abc] -> EmailService [trace=abc]`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Schema Evolution** in async events (Avro / JSON Schema / Schema Registry)?',
    answerMarkdown: `### Consumers Upgrade Independently!

Unlike sync APIs where you see errors immediately, old events sit in Kafka for **days**! Always use **backward-compatible** schemas (only add optional fields with defaults; never rename/delete required fields) enforced by a **Schema Registry**!`,
    codeSnippet: `// Compatible: add optional field with default value
// Breaking:   rename field or change int -> string!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Eventual Consistency** impact on UX when switching a flow from Sync to Async?',
    answerMarkdown: `### Manage User Expectations Clearly!

If you return \`202 Accepted\` for an order, show **\`"Processing your payment..."\`** instead of falsely claiming \`"Paid!"\` — and update live via SSE / polling once the async event completes!`,
    codeSnippet: `// Honest UI states: PENDING -> CONFIRMED (or FAILED with retry button!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Compare **Apache Kafka** vs **RabbitMQ** vs **AWS SQS** in one quick cheat sheet.',
    answerMarkdown: `### Pick the Right Async Tool

| Broker | Type | Best For |
|---|---|---|
| **Kafka** | Distributed log (events stay & replayable!) | High-throughput event streaming, analytics, multiple consumer groups |
| **RabbitMQ** | Smart broker (complex routing, deletes after ack) | Task queues, complex routing rules, low latency |
| **AWS SQS** | Fully managed serverless queue | Simple decoupled job queues with zero ops! |`,
    codeSnippet: `// Need replay & multiple subscribers? -> Kafka
// Need simple zero-ops job queue?     -> SQS
// Need complex exchange routing?      -> RabbitMQ`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is **Dual Write** (writing to DB + publishing to Kafka directly) dangerous?',
    answerMarkdown: `### Silent Inconsistency!

If \`orderRepo.save(order)\` succeeds and then the pod crashes **1ms before** \`kafkaTemplate.send(...)\`, the order exists in Postgres **but NO downstream service ever hears about it**!
**Fix:** Use the **Transactional Outbox Pattern**!`,
    codeSnippet: `// Single local ACID tx: save Order + save Outbox row -> relay publishes to Kafka reliably!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which HTTP status code is the standard response when an endpoint accepts a long-running job for **asynchronous** background processing?',
    options: [
      { id: 'A', text: '200 OK' },
      { id: 'B', text: '202 Accepted' },
      { id: 'C', text: '301 Moved Permanently' },
      { id: 'D', text: '503 Service Unavailable' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### \`202 Accepted\`

Tells the client: *"Your request is valid and queued for async processing — check this status URL later!"*`,
    codeSnippet: `return ResponseEntity.accepted().body(Map.of("jobId", jobId));`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async', 'MCQ'],
  }),
  q({
    questionId: 'MS-SA-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `POST /reports/annual-pdf` takes 45 seconds synchronously and keeps getting killed with `504 Gateway Timeout`. Fix it!',
    answerMarkdown: `### Async Request-Reply (\`202 Accepted\`)

Enqueue the report request onto SQS/Kafka, immediately return **\`202 Accepted\`** with \`{ jobId }\`, let a worker build the PDF and upload to S3, then expose \`GET /reports/{jobId}\` (or push SSE/email when ready)!`,
    codeSnippet: `POST /reports -> 202 { jobId } -> Worker uploads PDF to S3 -> Email/SSE link!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: One malformed JSON event in your Kafka `payments` topic keeps throwing `JsonParseException` and **halting ALL payment processing for 20 minutes**! Fix?',
    answerMarkdown: `### Configure Retry + Dead Letter Topic (DLT)!

Use Spring Kafka's **\`DefaultErrorHandler\`** with **\`DeadLetterPublishingRecoverer\`** (skip non-retryable deserialization errors straight to \`payments.DLT\`!) so healthy events keep flowing uninterrupted!`,
    codeSnippet: `var recoverer = new DeadLetterPublishingRecoverer(kafkaTemplate);
var errorHandler = new DefaultErrorHandler(recoverer, new FixedBackOff(1000L, 3));
errorHandler.addNotRetryableExceptions(DeserializationException.class);`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An `OrderCancelled` event arrives at `ShippingService` **before** `OrderCreated`! Why did out-of-order delivery happen, and how do you fix it?',
    answerMarkdown: `### Missing Partition Key!

Sending events with \`key = null\` round-robins them across different Kafka partitions (each consumed independently in parallel)! Always pass **\`orderId\`** as the Kafka message key so all events for the same order go to the **same partition** in exact order!`,
    codeSnippet: `kafkaTemplate.send("orders", orderId.toString(), event);`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Because of a broker rebalance, your `EmailService` consumer receives the same `OrderConfirmed` event **twice** and emails the customer two receipts! Fix?',
    answerMarkdown: `### Idempotent Consumer!

Record \`eventId\` in a \`processed_events\` table with a **UNIQUE constraint** (or Redis \`SETNX\` with TTL) — skip sending if that \`eventId\` was already processed!`,
    codeSnippet: `// INSERT INTO processed_events(event_id) VALUES (?) ON CONFLICT DO NOTHING -> skip if 0 rows!`,
    codeLang: 'sql',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `OrderService` tries to send a **15 MB image** directly inside a Kafka event and crashes with `RecordTooLargeException`. Best fix?',
    answerMarkdown: `### Claim Check Pattern!

Upload the 15 MB image to **S3** and publish only the lightweight **object URL / key** inside the Kafka event!`,
    codeSnippet: `// Store big bytes in S3; send tiny pointer in Kafka!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to trigger **4** actions after a user signs up: send welcome email, create trial workspace, notify Slack, and record analytics. Sync REST or Async Kafka?',
    answerMarkdown: `### Async Pub/Sub (Kafka)!

Publish **one** \`UserSignedUp\` event — all 4 consumers react independently! Adding a 5th consumer later (\`CRM Sync\`) requires **ZERO** changes to \`AuthService\`!`,
    codeSnippet: `UserSignedUp -> [Email] + [Trial] + [Slack] + [Analytics] + (future consumers!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user clicks "Reset Password" and expects immediate confirmation of whether the email exists/format is valid — yet the email delivery itself can take 2 seconds. Sync or Async?',
    answerMarkdown: `### Hybrid!

- **Sync**: Validate input format & rate-limit -> immediately return \`200 OK\` (generic message to prevent email enumeration!).
- **Async**: Enqueue \`PasswordResetRequested\` -> Email worker sends the SMTP message safely in the background!`,
    codeSnippet: `// Sync API response (10ms) + Async SMTP send (retryable in background!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-028',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Kafka consumer lag jumps from 100 to **2,000,000 messages** during a sale because each message calls a slow DB query. How do you catch up quickly?',
    answerMarkdown: `### Scale Consumers + Batching!

1. **Horizontal scale**: Add consumer pods up to the topic's **partition count** (remember: max active consumers = partition count!).
2. **Batch processing**: Switch to **batch listeners** (\`batch = true\`) + bulk JDBC inserts (\`saveAll\`)!
3. If needed, increase partitions for future spikes.`,
    codeSnippet: `// 10 partitions -> max 10 active consumer threads in ONE consumer group!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Management asks why you can\'t just use `@Async` in Spring instead of Kafka/SQS for critical order emails.',
    answerMarkdown: `### In-Memory \`@Async\` Loses Messages on Restart!

Spring \`@Async\` stores pending tasks in **JVM RAM**! If the pod crashes, scales down, or deploys, **every queued task vanishes forever**! Kafka/SQS persists messages **durably on disk** across restarts!`,
    codeSnippet: `// @Async = volatile RAM (loses data on crash)
// Kafka/SQS = durable disk (survives crashes & redeploys!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How do you alert your team **before** users notice an async consumer silently stopped working?',
    answerMarkdown: `### Monitor Consumer Lag & DLQ Depth!

Set Prometheus/Grafana alerts on:
- **\`kafka_consumer_lag > threshold\`** for > 5 minutes.
- **\`dlq_message_count > 0\`** (even 1 dead-letter message deserves investigation!).
- **Time since last committed offset** (detects stuck/dead consumers!).`,
    codeSnippet: `// Healthy async service = near-0 consumer lag + 0 DLQ growth!`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
];
