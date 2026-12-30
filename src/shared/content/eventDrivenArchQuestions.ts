import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-EDA-30';
const CONCEPT = 'microservices.architecture-and-communication.event-driven-architecture';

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
    codeLang: 'json',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'Event-Driven Architecture'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const EVENT_DRIVEN_ARCH_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-EDA-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Event-Driven Architecture (EDA)**?',
    answerMarkdown: `### Newspaper Publisher Analogy!

Instead of Service A calling Services B, C, and D directly, Service A simply **publishes a fact (Event)** to a broker (e.g., **Kafka**) — *"OrderPlaced!"* — and **doesn't even know who is listening**!

\`\`\`text
                          /---> [Inventory Service]  (reserves stock)
[Order] --OrderPlaced--> [Kafka] ---> [Email Service] (sends receipt)
                          \\---> [Analytics Service]  (updates dashboard)
\`\`\`

Adding a new subscriber (\`FraudService\`) requires **ZERO code changes** to \`OrderService\`!`,
    codeSnippet: `{
  "eventId": "evt-8821",
  "eventType": "OrderPlaced",
  "occurredAt": "2026-12-30T12:00:00Z",
  "orderId": 42,
  "customerId": 101,
  "total": 2499.00
}`,
    codeLang: 'json',
    tags: ['Microservices', 'Event-Driven Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-EDA-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 3 core components of an Event-Driven Architecture?',
    answerMarkdown: `### Producer -> Broker -> Consumer

1. **Event Producer**: Detects a state change and emits an immutable event (\`OrderService\`).
2. **Event Broker / Backbone**: Durably stores & routes events (**Apache Kafka**, AWS EventBridge, RabbitMQ).
3. **Event Consumer**: Subscribes to topics and reacts independently (\`Email\`, \`Shipping\`, \`Analytics\`).`,
    codeSnippet: `Producer (emits fact) -> Broker (stores & fans out) -> Consumers (react independently)`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-EDA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the **4 classic EDA patterns** (Martin Fowler)?',
    answerMarkdown: `### Don't Confuse These 4!

1. **Event Notification** (*"Thin event"*): Just sends \`{ orderId: 42 }\` — consumers call back if they need details.
2. **Event-Carried State Transfer (ECST)** (*"Fat event"*): Sends full snapshot (\`orderId, customer, items, total\`) — consumers keep a local copy and **never call back**!
3. **Event Sourcing**: Store **every event forever** as the source of truth (instead of overwriting current row state — like a **bank ledger**!).
4. **CQRS**: Separate **write model** from **read projections** updated by events!`,
    codeSnippet: `Thin Event (Notification):  { "orderId": 42 }
Fat Event  (ECST):          { "orderId": 42, "status": "PAID", "total": 99.0, "items": [...] }`,
    codeLang: 'json',
    tags: ['Microservices', 'Event-Driven Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-EDA-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How is an **Event** named differently from a **Command**?',
    answerMarkdown: `### Past Tense Fact vs Imperative Order

- **Event** (immutable fact that already happened): \`OrderPlaced\`, \`PaymentFailed\`, \`UserRegistered\`.
- **Command** (request to do something — could be rejected!): \`PlaceOrder\`, \`ChargePayment\`, \`SendEmail\`.`,
    codeSnippet: `// ✅ Event names (past tense): OrderPlaced, InvoicePaid, ShipmentDispatched
// ❌ Wrong event names:         DoPayment, SendOrderEmail (those are commands!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-EDA-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'An event containing all the data consumers need (so consumers do NOT have to call the producer back over REST) is called:',
    options: [
      { id: 'A', text: 'Thin Notification Event' },
      { id: 'B', text: 'Event-Carried State Transfer (ECST)' },
      { id: 'C', text: 'Two-Phase Commit' },
      { id: 'D', text: 'Service Registry' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Event-Carried State Transfer (ECST)

"Fat" events let consumers maintain their own local read copy — eliminating synchronous callback traffic and boosting resilience!`,
    codeSnippet: `// Trade-off: bigger event payload vs zero callback REST dependency!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-EDA-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Event Sourcing**, and when is it worth the complexity?',
    answerMarkdown: `### Append-Only Ledger Instead of Overwriting Rows!

- **Traditional DB**: \`UPDATE accounts SET balance = 150\` (history lost!).
- **Event Sourcing**: Never overwrite! Append immutable events:
  1. \`AccountOpened(0)\`
  2. \`Deposited(+200)\`
  3. \`Withdrew(-50)\`
  -> Current balance = **\`200 - 50 = 150\`**!

**Best for:** **Bank ledgers, accounting, audit-heavy fintech, shopping carts, Git-style version history!** Overkill for simple CRUD apps!`,
    codeSnippet: `// Replay events = rebuild exact state at ANY point in history!
// Use periodic SNAPSHOTS every N events so replay stays fast!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Choreography** vs **Orchestration** in EDA?',
    answerMarkdown: `### Decentralized vs Centralized Flow

- **Choreography**: Services react purely to each other's events (**no central coordinator**). Great for 2–3 simple steps!
- **Orchestration**: A dedicated **Saga Orchestrator** sends commands and listens for replies. Much easier to monitor, retry, and debug for **5+ complex steps**!`,
    codeSnippet: `Choreography (simple):  OrderPlaced -> Payment -> Inventory -> Shipping
Orchestration (complex): [OrderSaga] coordinates Payment, Inventory, Shipping explicitly`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why must every **Event Envelope** include `eventId`, `eventType`, `version`, `occurredAt`, and `traceId`?',
    answerMarkdown: `### Production-Ready Event Anatomy

- **\`eventId\` (UUID)**: Enables **idempotency / deduplication**!
- **\`eventType\`**: Helps routers & consumers pick the handler.
- **\`schemaVersion\`**: Supports safe schema evolution (\`v1\` vs \`v2\`).
- **\`occurredAt\`**: True business timestamp (ISO-8601 UTC).
- **\`traceId\`**: Connects distributed traces across services!`,
    codeSnippet: `public record EventEnvelope<T>(
    UUID eventId,
    String eventType,
    int schemaVersion,
    Instant occurredAt,
    String traceId,
    T payload
) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Event Replay** superpower in Kafka/EDA?',
    answerMarkdown: `### Time Travel for Bugs & New Services!

Because Kafka keeps events durably (days/weeks/forever):
- Fix a bug in \`AnalyticsService\`, reset its consumer offset to 3 days ago, and **recompute every metric cleanly**!
- Launch a brand-new \`FraudService\` and backfill it from historical events with zero ETL scripts!`,
    codeSnippet: `// Reset consumer group offset -> replay 7 days of events cleanly!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Schema Registry** (Avro / Protobuf / JSON Schema) and **compatibility modes**?',
    answerMarkdown: `### Preventing Producer Changes From Breaking Consumers

A Schema Registry checks every event schema change before publishing:
- **BACKWARD**: New consumer can read **old** events (safest default!).
- **FORWARD**: Old consumer can read **new** events.
- **FULL**: Both backward AND forward compatible!`,
    codeSnippet: `// Safe change in BACKWARD mode: add optional field with a default value!
// Blocked change: delete required field or change string -> int!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Event Storming vs Domain Events vs Integration Events**?',
    answerMarkdown: `### Keep Internal Events Private!

- **Domain Event** (internal inside one service): Fine-grained, may hold internal fields.
- **Integration Event** (published on Kafka for **other services**): Clean, stable, versioned public contract!

Never blindly dump internal Hibernate entities directly onto Kafka!`,
    codeSnippet: `// ✅ Publish clean Integration Event DTO (OrderPlacedV1)
// ❌ NEVER serialize @Entity Order straight into Kafka!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Pinball Architecture** (uncontrolled choreography) anti-pattern?',
    answerMarkdown: `### Spaghetti Events Nobody Understands!

When 15 services trigger chains of events with no central visibility, nobody can answer *"What happens when a user cancels an order?"* without grepping 15 repos! Use **Orchestration** for complex multi-step business workflows and document event catalogs (AsyncAPI)!`,
    codeSnippet: `// Simple fan-out -> Choreography | Complex business workflow -> Orchestration!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Change Data Capture (CDC)** (e.g., **Debezium**), and how does it turn a legacy DB into an event source?',
    answerMarkdown: `### Stream Every DB Change Without Touching Legacy Code!

Debezium tails Postgres/MySQL's **transaction log (WAL / Binlog)** and emits every \`INSERT/UPDATE/DELETE\` as a Kafka event with **zero dual-write bugs** and zero code changes to the legacy app!`,
    codeSnippet: `Postgres WAL --> [Debezium CDC] --> Kafka Topic ("db.public.orders") --> Consumers`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Compacting a Topic** (Kafka Log Compaction)?',
    answerMarkdown: `### Keep Only the **Latest** Value Per Key!

Instead of deleting events after 7 days, **log compaction** retains the **most recent** event for every key (e.g., latest \`UserProfile\` for every \`userId\`) — letting any new service rebuild the full current state from Kafka!`,
    codeSnippet: `Before: [k1:v1] [k2:v1] [k1:v2] [k1:v3]
After:  [k2:v1] [k1:v3]   (latest value per key kept forever!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle **GDPR "Right to Be Forgotten"** in an immutable Event-Sourced / Kafka system?',
    answerMarkdown: `### Crypto-Shredding!

Events are immutable — you can't easily edit old Kafka logs!
Instead:
1. Encrypt each user's PII fields with a **per-user encryption key** stored in a Key Vault.
2. When the user requests deletion -> **delete their encryption key**! All historical PII inside immutable events becomes permanently unreadable garbage!`,
    codeSnippet: `// GDPR delete = shred user's encryption key ("Crypto-Shredding")!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Tombstone Event** in Kafka log compaction?',
    answerMarkdown: `### Marking a Key as Deleted

Sending a message with **\`key = userId, value = null\`** tells Kafka log compaction to **delete** all earlier records for that key!`,
    codeSnippet: `kafkaTemplate.send("users-compact", userId.toString(), null); // Tombstone!`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why are **Idempotency** + **Outbox Pattern** considered the twin pillars of reliable EDA?',
    answerMarkdown: `### End-to-End Reliability

- **Outbox Pattern** (Producer side): Guarantees the event is **never lost** between DB commit and Kafka publish!
- **Idempotent Consumer** (Consumer side): Guarantees **duplicate deliveries** never cause double charges or double emails!`,
    codeSnippet: `Producer [Outbox] ---> Kafka [At-Least-Once] ---> Consumer [Idempotent]`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Event Loop / Infinite Event Echo** in EDA, and how do you avoid it?',
    answerMarkdown: `### \`Service A\` Emits -> \`Service B\` Emits Back -> \`Service A\` Emits Forever!

Add a **\`sourceService\`** metadata header or check state diff (*"Did the email actually change?"*) before emitting an update event — breaking feedback loops immediately!`,
    codeSnippet: `if (Objects.equals(existing.getEmail(), event.email())) return; // no change -> no echo!`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **AsyncAPI** in Event-Driven Architecture?',
    answerMarkdown: `### OpenAPI/Swagger, But for Events!

Documents every Kafka/RabbitMQ topic, event schema, producer, and consumer in a machine-readable YAML spec — solving the biggest pain of EDA: *discoverability*!`,
    codeSnippet: `// REST APIs -> OpenAPI (Swagger) | Event-driven APIs -> AsyncAPI!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which technique lets you satisfy GDPR "Right to Be Forgotten" inside immutable event logs without rewriting history?',
    options: [
      { id: 'A', text: 'Run SQL DELETE on Kafka topics' },
      { id: 'B', text: 'Crypto-Shredding (encrypt PII with a per-user key and delete the key)' },
      { id: 'C', text: 'Disable consumer groups' },
      { id: 'D', text: 'Switch from JSON to XML' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Crypto-Shredding

Destroying the user's unique encryption key renders every historic PII field permanently unreadable while keeping the immutable event log intact!`,
    codeSnippet: `// Delete 1 key -> instantly erases user PII across billions of immutable events!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-EDA-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `OrderService` publishes a **thin** `OrderPlaced { orderId: 42 }` event. Five consumers all immediately call back `GET /orders/42` at once during a sale — **DDoSing `OrderService`!** Fix?',
    answerMarkdown: `### Switch to Event-Carried State Transfer (ECST)!

Include the needed fields (\`customerId, items, total, status\`) right inside the event payload so consumers process it **locally with zero callback HTTP traffic**!`,
    codeSnippet: `// Thin event = 5x callback HTTP storm!
// Fat ECST event = 0 callbacks, total decoupling!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An `OrderService` saves to Postgres AND calls `kafkaTemplate.send(...)`. Occasionally during restarts, orders exist in Postgres **but NO emails or shipments ever happen!** Why and how do you fix it?',
    answerMarkdown: `### Dual-Write Failure!

The pod crashed **after** Postgres commit and **before** Kafka send! Fix with the **Transactional Outbox Pattern** (insert into \`outbox\` table in the **same** Postgres transaction, then relay asynchronously to Kafka via Debezium/poller!).`,
    codeSnippet: `BEGIN;
  INSERT INTO orders (...) VALUES (...);
  INSERT INTO outbox (event_type, payload) VALUES ('OrderPlaced', '{...}');
COMMIT;`,
    codeLang: 'sql',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your company launched a brand-new `LoyaltyService` today, and Product wants **all past 6 months of orders** credited retroactively. How does EDA make this effortless?',
    answerMarkdown: `### Replay Retained Kafka Topic (or Outbox Snapshot)!

Point \`LoyaltyService\` (brand-new consumer group ID) to **\`auto-offset-reset: earliest\`** — it consumes the entire retained event stream safely and builds its DB from scratch (just make sure idempotency is enabled)!`,
    codeSnippet: `spring:
  kafka:
    consumer:
      group-id: loyalty-service-v1
      auto-offset-reset: earliest`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two services sync user email updates via Kafka, and a bug caused them to bounce `UserUpdated` events back and forth **100,000 times in 2 minutes**! How do you stop it?',
    answerMarkdown: `### Break the Event Echo Loop!

Check \`sourceService\` header (ignore events you originated) AND skip emitting if the incoming fields equal the current DB state!`,
    codeSnippet: `if ("user-service".equals(headerSource)) return; // ignore own echo!`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `OrderService` renamed `totalAmount` to `grandTotal` in its Kafka event JSON, and 3 downstream consumers silently read `null`! How do you prevent this permanently?',
    answerMarkdown: `### Schema Registry + Compatibility Checks in CI!

Enforce **BACKWARD** compatibility via Confluent Schema Registry / Apicurio so breaking field renames fail the PR before ever reaching Kafka!`,
    codeSnippet: `// Never rename a field in place — add new field, migrate consumers, deprecate old!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Event-Sourced `BankAccount` has **50,000 events** per account, and loading one account takes 3 seconds! How do you make reads instant?',
    answerMarkdown: `### Periodic Snapshots + CQRS Read View!

Save a **snapshot** every e.g. 100 events (so replay only reads 0–99 events max!) **AND** project the current balance into a fast read table/Redis for \`O(1)\` GETs!`,
    codeSnippet: `// Load Snapshot(version=49900) + replay only last 100 events -> < 5ms!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have **8 services** participating in a complex checkout choreography, and debugging a single stuck order takes hours. What should you switch to?',
    answerMarkdown: `### Saga Orchestrator!

Replace decentralized choreography with one clear **\`CheckoutOrchestrator\`** storing explicit workflow state (\`STARTED -> STOCK_RESERVED -> PAID -> COMPLETED\`) — one DB row shows the exact step where any order is stuck!`,
    codeSnippet: `// Orchestrator state table instantly answers: "Which step did Order #42 fail on?"`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Kafka event arrives with a timestamp from **2 hours ago** because a consumer lagged. Should you use `Instant.now()` or `event.occurredAt()` for business reports?',
    answerMarkdown: `### Always Use \`event.occurredAt()\` (Event Time)!

Using **processing time** (\`Instant.now()\`) shifts yesterday's sales into today's report whenever a consumer lags or replays! Always store & aggregate by **\`event.occurredAt()\`**.`,
    codeSnippet: `// Event Time = when business fact happened | Processing Time = when consumer read it!`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to migrate a legacy Oracle monolith to Kafka **without modifying a single line** of the legacy Java code. Which tool fits?',
    answerMarkdown: `### Debezium Change Data Capture (CDC)!

Debezium attaches to Oracle's redo log and streams every row change straight into Kafka topics automatically!`,
    codeSnippet: `Legacy Oracle -> Debezium CDC -> Kafka -> New Microservices`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer serialized an entire JPA `@Entity Order` directly to Kafka, and later adding a lazy `@OneToMany` field caused every publish to fail with `LazyInitializationException`. Fix?',
    answerMarkdown: `### Publish Dedicated Immutable Event DTOs!

Never put JPA \`@Entity\` classes on Kafka! Define a clean immutable **\`OrderPlacedEvent\` record** containing only the public integration contract fields.`,
    codeSnippet: `public record OrderPlacedEvent(Long orderId, Long customerId, BigDecimal total) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
];
