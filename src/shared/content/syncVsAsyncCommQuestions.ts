import type { Question } from '../types.js';

const TS = '2026-12-30T13:10:00.000Z';
const BATCH = 'MS-SA-30-V3';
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
    hint: 'Compare waiting for an immediate reply versus dropping a message in a broker.',
    mentalModel:
      'In synchronous communication (REST/gRPC), the caller waits for the receiver to reply right away and both must be online. In asynchronous communication (Kafka/SQS/RabbitMQ), the caller publishes a message to a broker and moves on immediately.',
    question: 'What is **Synchronous** vs **Asynchronous** communication in microservices?',
    answerMarkdown: `In **synchronous communication** (like REST or gRPC), the caller sends a request and waits until the receiver responds. Both services must be online at the same time—similar to a phone call.

In **asynchronous communication** (like Kafka, RabbitMQ, or SQS), the caller puts a message into a broker and moves on right away. The receiver processes it whenever it is ready, even if it was temporarily down—similar to sending a message.

\`\`\`text
Sync:  [Order] ---(waits for reply)---> [Email]
Async: [Order] --(event)--> [Kafka] --(later)--> [Email]
\`\`\``,
    codeSnippet: `// Sync:  verify stock or charge card before answering the user
// Async: send email, update analytics, award loyalty points`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Foundation'],
  }),
  q({
    questionId: 'MS-SA-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Compare coupling, availability, traffic spikes, and operational complexity.',
    mentalModel:
      'Synchronous calls are simpler and return immediate answers, but tightly couple availability. Asynchronous messaging decouples services and absorbs traffic spikes at the cost of eventual consistency, retries, and duplicate handling.',
    question: 'Compare **Synchronous vs Asynchronous** communication across key trade-offs.',
    answerMarkdown: `| Dimension | Synchronous (REST / gRPC) | Asynchronous (Kafka / SQS) |
|---|---|---|
| **Coupling** | Tight (both must be up now) | Loose (decoupled in time) |
| **Response** | Immediate | Eventual (processed later) |
| **Outage impact** | Down receiver breaks caller | Broker buffers messages safely |
| **Traffic spikes** | Can overload receiver directly | Broker absorbs spikes |
| **Complexity** | Simpler to trace and test | Needs idempotency, DLQs, ordering |

Use synchronous when the user needs the result right now; use asynchronous for background work, spikes, or fanning out to multiple consumers.`,
    codeSnippet: `// Need result now? -> Sync | Background work or fan-out? -> Async`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Foundation'],
  }),
  q({
    questionId: 'MS-SA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Availability multiplies downward across chained synchronous calls.',
    mentalModel:
      'Temporal coupling means caller and receiver must both be available at the same instant. Six chained synchronous 99.9% services reduce combined uptime to ~99.4%, whereas async messaging isolates temporary restarts.',
    question: 'What is **Temporal Coupling**, and why is it dangerous?',
    answerMarkdown: `**Temporal coupling** means a service can only succeed if every downstream service it calls is up and responsive at that exact moment.

In a synchronous chain, overall uptime multiplies: six services each at \`99.9%\` availability yield \`0.999^6 = 99.4%\`—over **52 hours** of downtime per year. Putting an async broker between non-critical steps breaks temporal coupling so a short restart in Service B never fails Service A.`,
    codeSnippet: `// 1 service @ 99.9% ->  8.7 hrs downtime/year
// 6 chained @ 99.9% -> 52.0 hrs downtime/year`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Foundation'],
  }),
  q({
    questionId: 'MS-SA-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Queries read data, commands ask one service to act, events announce past facts.',
    mentalModel:
      'A Query reads data synchronously, a Command asks one specific service to perform an action (and may fail), and an Event announces an immutable past fact to any number of interested subscribers.',
    question: 'What is the difference between a **Command**, an **Event**, and a **Query**?',
    answerMarkdown: `Naming messages clearly reflects how services depend on each other:
- **Query** (\`GetOrderById\`): Read-only request expecting an immediate reply (synchronous).
- **Command** (\`ReserveStock\`, \`SendEmail\`): Imperative instruction sent to **one** specific service (sync call or work queue like SQS/RabbitMQ).
- **Event** (\`OrderPlaced\`, \`PaymentFailed\`): Past-tense fact broadcast to **zero, one, or many** interested consumers (pub/sub via Kafka).`,
    codeSnippet: `Query:   GetOrderById  (read-only, immediate answer)
Command: ReserveStock  (imperative, 1 receiver)
Event:   OrderPlaced   (past tense, N receivers)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Foundation'],
  }),
  q({
    questionId: 'MS-SA-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Which option absorbs bursts so workers drain at a safe steady pace?',
    mentalModel:
      'A durable message broker like Kafka or SQS acts as a shock absorber during traffic spikes, letting downstream workers process the backlog at their own safe speed.',
    question: 'Which approach handles a sudden **10x flash-sale traffic spike** best without crashing downstream workers?',
    options: [
      { id: 'A', text: 'Chain 5 synchronous REST calls together' },
      { id: 'B', text: 'Buffer work asynchronously in a message broker (Kafka / SQS)' },
      { id: 'C', text: 'Remove all HTTP timeouts' },
      { id: 'D', text: 'Increase JVM heap to 128 GB' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B.**

A broker buffers incoming bursts durably while workers drain messages at a sustainable pace. Chaining sync calls or removing timeouts spreads overload faster across the cluster.`,
    codeSnippet: `10x spike -> [Kafka / SQS] -> workers process at steady safe rate`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'MCQ'],
  }),
  q({
    questionId: 'MS-SA-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One worker handles each queued task vs every subscriber group receives each event.',
    mentalModel:
      'Point-to-point queues (SQS/RabbitMQ) deliver each message to one worker to share load. Pub/sub topics (Kafka/SNS) broadcast each event independently to every subscribed consumer group.',
    question: 'What is **Fan-Out (Pub/Sub)** vs **Point-to-Point (Work Queue)**?',
    answerMarkdown: `- **Point-to-point (work queue):** Used by SQS and classic RabbitMQ queues. Multiple workers share one queue, and **exactly one** worker processes each message (good for distributing jobs like PDF generation).
- **Fan-out (pub/sub):** Used by Kafka topics and SNS. Each event is delivered independently to **every** consumer group—so Email, Analytics, and Loyalty all process the same \`OrderPlaced\` event without competing.`,
    codeSnippet: `Queue:   [Job]         -> Worker 1 OR Worker 2
Pub/Sub: [OrderPlaced] -> Email Group + Analytics Group + Loyalty Group`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Park repeatedly failing "poison" messages aside so healthy ones keep moving.',
    mentalModel:
      'A Dead Letter Queue (DLQ) receives messages that keep failing after max retries, stopping one bad message from blocking the entire queue while letting engineers inspect and replay it later.',
    question: 'What is a **Dead Letter Queue (DLQ)**, and why is every async system broken without one?',
    answerMarkdown: `A corrupted or buggy message (a **poison pill**) can crash a consumer every time it is retried. Without a **DLQ**, the consumer retries that single bad message forever and stalls healthy messages behind it.

With a DLQ, after a configured number of failed attempts (for example, 3), the message is routed to a side topic like \`orders.DLT\`. Alerts notify the team to inspect, fix the bug, and replay it safely while normal traffic keeps flowing.`,
    codeSnippet: `orders.topic --(failed 3 times)--> orders.DLT (alert, inspect, replay)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'At-most-once can lose data; at-least-once can duplicate; combine with idempotency.',
    mentalModel:
      'At-most-once may drop messages, while at-least-once retries until acknowledged and may deliver duplicates. In practice, systems achieve effectively-once processing by pairing at-least-once delivery with idempotent consumers.',
    question: 'What does **At-Least-Once**, **At-Most-Once**, and **Exactly-Once** delivery mean?',
    answerMarkdown: `Messaging systems provide three delivery guarantees:
- **At-most-once:** Sent once with no retry. Messages can be lost, never duplicated (acceptable for non-critical metrics).
- **At-least-once:** Retried until acknowledged. Messages are never lost, **but duplicates can occur** (most common in production).
- **Exactly-once:** Each message is applied once. Across separate databases and brokers, this is usually achieved in practice by combining **at-least-once delivery** with **idempotent consumers**.`,
    codeSnippet: `// Practical rule: At-least-once delivery + idempotent consumer = safe once`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Queue the slow job and return 202 Accepted with a job ID right away.',
    mentalModel:
      'For slow operations that exceed HTTP timeouts, enqueue the work asynchronously, return 202 Accepted with a jobId, and let clients poll a status URL or listen via SSE/webhook.',
    question: 'What is the **Async Request-Reply** pattern (`202 Accepted` + polling/webhook/SSE)?',
    answerMarkdown: `When a task takes 30–60 seconds (like exporting a large CSV or generating an annual PDF), holding an HTTP connection open causes gateway timeouts.

Instead:
1. The client calls \`POST /exports\`.
2. The server queues the job and immediately returns **\`202 Accepted\`** with a \`jobId\` and status URL.
3. A background worker finishes the job and saves the result to S3.
4. The client polls \`GET /exports/{jobId}\` (or receives an SSE/webhook update) to download the file.`,
    codeSnippet: `POST /exports       -> 202 Accepted { "jobId": "exp-99", "status": "PROCESSING" }
GET /exports/exp-99 -> 200 OK       { "status": "COMPLETED", "url": "https://s3/..." }`,
    codeLang: 'json',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Prevent fast producers from exhausting consumer memory.',
    mentalModel:
      'Backpressure protects slower consumers from faster producers. Brokers like Kafka/SQS absorb excess messages on disk while consumer-lag metrics drive auto-scaling.',
    question: 'What is **Backpressure** in asynchronous systems?',
    answerMarkdown: `**Backpressure** handles the mismatch when producers emit messages faster than consumers can process them.

An unbounded in-memory queue simply runs out of heap and crashes with \`OutOfMemoryError\`. A durable broker like Kafka or SQS stores the backlog on disk safely while **consumer lag** grows—triggering auto-scaling (like Kubernetes KEDA/HPA) until consumers catch up.`,
    codeSnippet: `// Monitor consumer_lag continuously and scale consumer replicas on backlog`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Kafka orders within a single partition; SQS FIFO orders per MessageGroupId.',
    mentalModel:
      'Kafka guarantees strict ordering only within a partition, so always use the entity ID (like orderId) as the message key. In AWS SQS, use a FIFO queue with MessageGroupId.',
    question: 'How is **Message Ordering** guaranteed in Kafka vs SQS?',
    answerMarkdown: `Brokers cannot maintain fast global ordering across all servers, so they scope ordering to a key:
- **Kafka:** Strictly ordered **within one partition**. Pass the entity ID (e.g., \`orderId\`) as the message key so \`OrderCreated\`, \`OrderPaid\`, and \`OrderCancelled\` land on the same partition in order.
- **AWS SQS:** Standard queues are best-effort; **FIFO queues** guarantee strict ordering per \`MessageGroupId\`.`,
    codeSnippet: `kafkaTemplate.send("orders", order.getId().toString(), event);`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use sync for the decision the user waits on, and async for everything after.',
    mentalModel:
      'Hybrid communication keeps critical confirmations synchronous (like stock check and payment charge) while publishing downstream side effects (email, SMS, shipping ticket, analytics) asynchronously.',
    question: 'What is **Hybrid Communication** (combining Sync + Async in one user flow)?',
    answerMarkdown: `Most production systems combine both styles in a single workflow. During checkout, reserving stock and charging the card stay **synchronous** so the user gets an immediate answer. Once the order commits, an \`OrderConfirmed\` event goes to **Kafka/SQS** to trigger emails, warehouse tickets, loyalty points, and analytics independently.`,
    codeSnippet: `// Sync:  check/reserve stock + authorize payment
// Async: email receipt + warehouse ticket + loyalty + analytics`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'At-least-once delivery means duplicates will happen eventually.',
    mentalModel:
      'Because retries and consumer rebalances can deliver the same message more than once, consumers must store processed eventIds uniquely so duplicates are safely ignored.',
    question: 'Why does **async messaging require Idempotent Consumers**?',
    answerMarkdown: `Under at-least-once delivery, a consumer might process a message, crash right before committing its offset, and receive the **exact same message again** on restart.

Make consumers **idempotent** by recording each processed \`eventId\` in a table with a unique constraint (inside the same database transaction as the business update). If the ID already exists, skip it cleanly.`,
    codeSnippet: `if (processedEventRepo.existsById(event.eventId())) {
    return; // already processed
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Store large blobs in S3 and send only a tiny reference URL in the message.',
    mentalModel:
      'The Claim Check pattern stores large payloads in object storage like S3 and sends only a small message containing the storage key or URL through Kafka or SQS.',
    question: 'What is the **Claim Check Pattern** for large messages in async brokers?',
    answerMarkdown: `Message brokers are built for small messages (SQS caps at 256 KB; Kafka defaults to 1 MB). When you need to pass a 20 MB PDF or image, upload the bytes to **S3/Blob Storage** and send only a small event containing the object pointer. The consumer downloads the file from S3 when processing the event.`,
    codeSnippet: `{ "eventId": "e-1", "invoiceUrl": "s3://invoices/2026/inv-998.pdf" }`,
    codeLang: 'json',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Store W3C traceparent headers inside the Kafka message headers.',
    mentalModel:
      'Propagate tracing context (like W3C traceparent) in Kafka message headers so distributed traces stay connected across async boundaries.',
    question: 'How does **distributed tracing** work across **async** Kafka messages?',
    answerMarkdown: `Unlike HTTP calls, a Kafka consumer runs on a different thread and often seconds later, so thread-local trace context is gone. Spring Boot 3 / OpenTelemetry solves this by writing the W3C \`traceparent\` header into the **Kafka message headers** on send and reading it back on consume—stitching the producer and consumer into one continuous trace.`,
    codeSnippet: `HTTP [trace=abc] -> OrderService -> Kafka header [traceparent=abc] -> EmailService [trace=abc]`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Old events remain in Kafka topics while consumers upgrade independently.',
    mentalModel:
      'Use backward-compatible schema changes (add optional fields with defaults; avoid renames or deletions) enforced by a Schema Registry because old events stay in Kafka and consumers upgrade at different times.',
    question: 'What is **Schema Evolution** in async events (Avro / JSON Schema / Schema Registry)?',
    answerMarkdown: `In Kafka, events published days ago are still sitting in topics waiting to be replayed or read by lagging consumers. Because producers and consumers deploy independently, breaking edits like renaming fields cause silent bugs or crashes.

A **Schema Registry** checks changes automatically—typically enforcing **backward compatibility** (only add optional fields with defaults; never delete required fields or change field types).`,
    codeSnippet: `// Safe:     add optional field with default value
// Breaking: rename field or change int -> string`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Match the transport to whether the caller needs an immediate answer, raw speed, or decoupled fan-out.',
    mentalModel:
      'Pick REST for external/simple request-response APIs, gRPC for high-throughput low-latency internal calls, and a message broker (Kafka/RabbitMQ) when decoupling producers from slow or multiple consumers.',
    question: 'How do you choose between **REST**, **gRPC**, and a **message broker (Kafka/RabbitMQ)** for a microservice interaction?',
    answerMarkdown: `Use a simple decision rule:
- **REST (HTTP/JSON):** The caller needs an immediate answer, payloads are modest, or external/browser clients consume the API.
- **gRPC (HTTP/2 + Protobuf):** Internal service-to-service calls with high RPS, strict latency SLAs, streaming, or polyglot teams.
- **Message Broker (Kafka / RabbitMQ / SQS):** The work can happen in the background, multiple consumers need the same event, or you want to buffer traffic spikes and survive temporary consumer downtime.`,
    codeSnippet: `// Needs instant reply + public/simple -> REST
// Needs instant reply + ultra-fast    -> gRPC
// Background work / fan-out / spikes  -> Kafka or RabbitMQ`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Compare replayable event log, smart routing broker, and serverless queue.',
    mentalModel:
      'Use Kafka for high-throughput replayable event streams shared by many groups, RabbitMQ for complex routing or task queues, and AWS SQS for simple zero-ops managed queues.',
    question: 'Compare **Apache Kafka** vs **RabbitMQ** vs **AWS SQS** in one quick cheat sheet.',
    answerMarkdown: `| Broker | Model | Best For |
|---|---|---|
| **Kafka** | Append-only durable log (replayable) | High-throughput events, analytics, multiple consumer groups |
| **RabbitMQ** | Traditional broker (deletes after ack) | Complex routing rules, low-latency work queues |
| **AWS SQS** | Fully managed serverless queue | Simple decoupled job queues with minimal ops |`,
    codeSnippet: `// Replay & multiple consumers -> Kafka
// Zero-ops AWS job queue      -> SQS
// Complex exchange routing    -> RabbitMQ`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'A crash between DB commit and Kafka publish leaves the system inconsistent.',
    mentalModel:
      'Writing to a database and publishing directly to Kafka is a dual write—if the app crashes between the two, the event is lost. Use the Transactional Outbox pattern to make both atomic.',
    question: 'Why is **Dual Write** (writing to DB + publishing to Kafka directly) dangerous?',
    answerMarkdown: `A database transaction cannot cover Kafka. If your code saves an \`Order\` to Postgres and then crashes milliseconds before \`kafkaTemplate.send()\` succeeds, the order exists in the database **but no downstream service ever learns about it**.

Solve this with the **Transactional Outbox pattern**: insert the order and an outbox event row in the **same local DB transaction**, then let a relay (or Debezium CDC) publish it reliably to Kafka.`,
    codeSnippet: `// Atomic local DB transaction: save Order + save Outbox event
// Relay / Debezium publishes Outbox rows to Kafka reliably`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async'],
  }),
  q({
    questionId: 'MS-SA-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Standard HTTP status meaning queued for background processing.',
    mentalModel:
      'Return HTTP 202 Accepted when a request is valid and queued for asynchronous processing.',
    question: 'Which HTTP status code is the standard response when an endpoint accepts a long-running job for **asynchronous** background processing?',
    options: [
      { id: 'A', text: '200 OK' },
      { id: 'B', text: '202 Accepted' },
      { id: 'C', text: '301 Moved Permanently' },
      { id: 'D', text: '503 Service Unavailable' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — \`202 Accepted\`.**

It signals that the server accepted the request and queued it for processing, without claiming the job is already complete.`,
    codeSnippet: `return ResponseEntity.accepted().body(Map.of("jobId", jobId));`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async', 'MCQ'],
  }),
  q({
    questionId: 'MS-SA-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Move the 45-second PDF work off the HTTP request thread.',
    mentalModel:
      'Return 202 Accepted with a jobId after enqueuing the report task onto Kafka/SQS. A background worker builds the PDF, uploads it to S3, and clients poll or receive a notification when ready.',
    question: 'Scenario: Your `POST /reports/annual-pdf` takes 45 seconds synchronously and keeps getting killed with `504 Gateway Timeout`. Fix it!',
    answerMarkdown: `Switch to the **Async Request-Reply** pattern. When \`POST /reports/annual-pdf\` arrives, enqueue a job onto SQS or Kafka and immediately return \`202 Accepted\` with a \`jobId\`. A background worker generates the PDF, uploads it to S3, and marks the job complete so the client can download it via polling, SSE, or email.`,
    codeSnippet: `POST /reports -> 202 { jobId } -> worker uploads PDF to S3 -> GET /reports/{jobId}`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Route unparseable messages straight to a Dead Letter Topic.',
    mentalModel:
      'Configure Spring Kafka’s DefaultErrorHandler with a DeadLetterPublishingRecoverer and mark DeserializationException non-retryable so poison messages go straight to payments.DLT.',
    question: 'Scenario: One malformed JSON event in your Kafka `payments` topic keeps throwing `JsonParseException` and **halting ALL payment processing for 20 minutes**! Fix?',
    answerMarkdown: `A malformed payload will never succeed on retry. Configure Spring Kafka's \`DefaultErrorHandler\` with a **\`DeadLetterPublishingRecoverer\`** and mark \`DeserializationException\` as non-retryable. Bad messages move straight to \`payments.DLT\` for inspection while healthy payments keep processing uninterrupted.`,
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
    hint: 'Use the orderId as the Kafka partition key.',
    mentalModel:
      'Sending with a null key spreads events across different partitions consumed independently. Pass orderId as the message key so all events for the same order stay on one partition in strict order.',
    question: 'Scenario: An `OrderCancelled` event arrives at `ShippingService` **before** `OrderCreated`! Why did out-of-order delivery happen, and how do you fix it?',
    answerMarkdown: `Kafka guarantees ordering only **within a single partition**. Sending events with a \`null\` key distributes them across partitions, so different consumer threads process them out of order. Always send **\`orderId\`** as the message key so all lifecycle events for the same order route to the same partition.`,
    codeSnippet: `kafkaTemplate.send("orders", orderId.toString(), event);`,
    codeLang: 'java',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Track processed event IDs with a unique database constraint.',
    mentalModel:
      'Make EmailService idempotent by storing processed eventId values uniquely in a database table (or Redis key with TTL) and skipping duplicates.',
    question: 'Scenario: Because of a broker rebalance, your `EmailService` consumer receives the same `OrderConfirmed` event **twice** and emails the customer two receipts! Fix?',
    answerMarkdown: `Consumer rebalances naturally cause duplicate deliveries under at-least-once semantics. Store every handled \`eventId\` in a \`processed_events\` table with a \`UNIQUE\` constraint. On insert conflict (\`0 rows inserted\`), skip sending the email.`,
    codeSnippet: `INSERT INTO processed_events (event_id) VALUES (:eventId)
ON CONFLICT DO NOTHING; -- if 0 rows affected, skip duplicate email`,
    codeLang: 'sql',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use the Claim Check pattern with object storage.',
    mentalModel:
      'Upload the 15 MB image to S3 and publish only the small S3 object URL in the Kafka event.',
    question: 'Scenario: `OrderService` tries to send a **15 MB image** directly inside a Kafka event and crashes with `RecordTooLargeException`. Best fix?',
    answerMarkdown: `Apply the **Claim Check pattern**: upload the 15 MB image to S3 (or similar object storage) and send only a tiny Kafka event containing the S3 key/URL. Consumers fetch the file from S3 when they need it.`,
    codeSnippet: `// Store large binary in S3; send only its URL/key in Kafka`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use pub/sub so adding a fifth consumer requires zero changes to AuthService.',
    mentalModel:
      'Use async pub/sub (Kafka). Publishing one UserSignedUp event lets all four services react independently and allows adding future consumers without touching AuthService.',
    question: 'Scenario: You need to trigger **4** actions after a user signs up: send welcome email, create trial workspace, notify Slack, and record analytics. Sync REST or Async Kafka?',
    answerMarkdown: `Use **async pub/sub** (Kafka). \`AuthService\` publishes a single \`UserSignedUp\` event, and all four services consume it independently. If a fifth consumer (like CRM sync) is added later, \`AuthService\` needs zero code changes, and a slow Slack webhook never slows down signup.`,
    codeSnippet: `UserSignedUp -> Email | Trial Workspace | Slack | Analytics`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Respond quickly to the user and deliver the email in the background.',
    mentalModel:
      'Use a hybrid flow: validate format and rate-limit synchronously, return a generic 200 OK immediately, and enqueue PasswordResetRequested so a worker handles SMTP delivery asynchronously.',
    question: 'Scenario: A user clicks "Reset Password" and expects immediate confirmation of whether the email exists/format is valid — yet the email delivery itself can take 2 seconds. Sync or Async?',
    answerMarkdown: `Use a **hybrid approach**: validate email syntax and apply rate limits **synchronously**, then immediately return a generic \`200 OK\` (*"If that account exists, a reset email has been sent"*—avoiding email enumeration). Queue \`PasswordResetRequested\` **asynchronously** so a background worker sends the email with retries.`,
    codeSnippet: `// Sync: fast validation + generic 200 OK
// Async: SMTP send with retry in background`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-028',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Scale consumers up to the partition count and process records in batches.',
    mentalModel:
      'Scale consumer replicas up to the topic’s partition count and switch to batch listening with bulk DB writes so each message no longer waits on its own round trip.',
    question: 'Scenario: Your Kafka consumer lag jumps from 100 to **2,000,000 messages** during a sale because each message calls a slow DB query. How do you catch up quickly?',
    answerMarkdown: `Tackle both parallelism and per-message cost:
1. Scale out consumer pods up to the topic's **partition count** (extra pods beyond the partition count sit idle in the same consumer group).
2. Switch to **batch listeners** (\`batch = true\`) and replace row-by-row queries with bulk DB lookups/inserts (\`saveAll\`).
3. If future spikes remain constrained by partition count, add partitions carefully (keeping key-ordering implications in mind).`,
    codeSnippet: `// Max active consumers in one group = number of topic partitions`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'In-memory thread pools disappear if the pod crashes or restarts.',
    mentalModel:
      'Spring @Async keeps pending tasks in volatile JVM RAM, so crashes, OOMs, or deployments permanently lose queued emails. Kafka and SQS store messages durably on disk.',
    question: 'Scenario: Management asks why you can\'t just use `@Async` in Spring instead of Kafka/SQS for critical order emails.',
    answerMarkdown: `Spring's \`@Async\` submits tasks to an **in-memory** thread pool queue. If the pod restarts during a deploy or crashes from an OOM, every pending task is **permanently lost**. Brokers like Kafka and SQS persist messages durably on disk and retry safely until a consumer acknowledges completion.`,
    codeSnippet: `// @Async    = RAM only (lost on crash/deploy)
// Kafka/SQS = durable disk (survives restarts & retries)`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
  q({
    questionId: 'MS-SA-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Watch consumer lag, DLQ depth, and time since last committed offset.',
    mentalModel:
      'Alert on sustained Kafka consumer lag, any DLQ message count above zero, and stale offset-commit timestamps to catch stalled consumers before customers notice.',
    question: 'Scenario: How do you alert your team **before** users notice an async consumer silently stopped working?',
    answerMarkdown: `Track three signals in Prometheus/Grafana:
- **Consumer lag:** Alert if backlog grows steadily or stays above threshold for several minutes.
- **DLQ count:** Alert as soon as dead-letter messages exceed zero.
- **Last committed offset age:** Detects a consumer that is connected but stuck processing nothing.`,
    codeSnippet: `// Key async health metrics: consumer_lag, dlq_count, last_commit_age`,
    codeLang: 'text',
    tags: ['Microservices', 'Sync vs Async', 'Scenario'],
  }),
];
