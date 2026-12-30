import type { Question } from '../types.js';

const TS = '2026-12-30T13:15:00.000Z';
const BATCH = 'MS-EDA-30-V3';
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
    hint: 'Services publish facts about what happened instead of calling every interested service directly.',
    mentalModel:
      'In Event-Driven Architecture, a service publishes immutable domain events to a broker like Kafka whenever state changes, and any interested service subscribes independently—allowing new consumers without modifying the producer.',
    question: 'What is **Event-Driven Architecture (EDA)**?',
    answerMarkdown: `In **Event-Driven Architecture (EDA)**, services communicate by publishing **events**—facts describing something that just happened, like \`OrderPlaced\`—to a broker such as Kafka, rather than calling every downstream service directly.

\`\`\`text
                         /--> [Inventory Service]
[Order] --OrderPlaced--> [Kafka] --> [Email Service]
                         \\--> [Analytics Service]
\`\`\`

Because the producer does not know who is listening, you can add a new consumer (like \`FraudService\`) without changing \`OrderService\` at all.`,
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
    hint: 'Producer emits, broker stores and routes, consumers react.',
    mentalModel:
      'EDA has three core roles: producers emit immutable events, the broker durably stores and distributes them, and consumers subscribe and process them independently.',
    question: 'What are the 3 core components of an Event-Driven Architecture?',
    answerMarkdown: `Every event-driven system rests on three pieces:
- **Producer:** Detects a state change and emits an event (e.g., \`OrderService\`).
- **Event broker:** Durably stores events and routes them to subscribers (e.g., Apache Kafka, AWS EventBridge, RabbitMQ).
- **Consumer:** Subscribes to relevant topics and reacts at its own pace (e.g., \`EmailService\`, \`AnalyticsService\`).`,
    codeSnippet: `Producer -> Event Broker (Kafka / EventBridge / RabbitMQ) -> Consumers`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-EDA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Notification (thin), ECST (fat), Event Sourcing, and CQRS.',
    mentalModel:
      'The four EDA patterns are Event Notification (minimal ID only), Event-Carried State Transfer (full snapshot so consumers avoid callbacks), Event Sourcing (append-only event log as source of truth), and CQRS (separate write and read models).',
    question: 'What are the **4 classic EDA patterns** (Martin Fowler)?',
    answerMarkdown: `EDA is an umbrella covering four distinct patterns:
- **Event Notification (thin event):** Carries minimal info like \`{ "orderId": 42 }\`; consumers call back if they need details.
- **Event-Carried State Transfer (ECST / fat event):** Includes full data needed by consumers so they maintain a local copy and never call back.
- **Event Sourcing:** Stores the full sequence of immutable events as the primary source of truth (like an accounting ledger) instead of overwriting rows.
- **CQRS:** Separates write models from read projections fed by events.`,
    codeSnippet: `Thin (Notification): { "orderId": 42 }
Fat  (ECST):         { "orderId": 42, "status": "PAID", "total": 99.0 }`,
    codeLang: 'json',
    tags: ['Microservices', 'Event-Driven Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-EDA-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Events state past facts; commands request future actions.',
    mentalModel:
      'Name events in past tense because they record facts that already happened (OrderPlaced). Commands use imperative verbs because they ask a target service to act and may be rejected (PlaceOrder).',
    question: 'How is an **Event** named differently from a **Command**?',
    answerMarkdown: `Use **past tense** for events because they describe something that has already happened and cannot be rejected (\`OrderPlaced\`, \`PaymentFailed\`, \`UserRegistered\`).

Use **imperative verbs** for commands because they ask a specific service to do something that might still fail validation (\`PlaceOrder\`, \`ChargePayment\`, \`SendEmail\`).`,
    codeSnippet: `// Events (past tense):   OrderPlaced, InvoicePaid, ShipmentDispatched
// Commands (imperative): PlaceOrder, ChargeCard, SendEmail`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-EDA-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Consumers keep a local copy using the full payload carried inside the event.',
    mentalModel:
      'Event-Carried State Transfer (ECST) embeds the needed state directly inside the event so consumers avoid synchronous callback requests to the producer.',
    question: 'An event containing all the data consumers need (so consumers do NOT have to call the producer back over REST) is called:',
    options: [
      { id: 'A', text: 'Thin Notification Event' },
      { id: 'B', text: 'Event-Carried State Transfer (ECST)' },
      { id: 'C', text: 'Two-Phase Commit' },
      { id: 'D', text: 'Service Registry' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Event-Carried State Transfer (ECST).**

By carrying a snapshot of the relevant fields, ECST eliminates callback HTTP traffic and lets consumers keep working even when the producer is temporarily unavailable.`,
    codeSnippet: `// Trade-off: larger message payloads vs fewer runtime HTTP dependencies`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-EDA-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Append immutable events like a bank ledger instead of overwriting rows.',
    mentalModel:
      'Event Sourcing stores every state change as an append-only event rather than mutating a row in place, providing a complete audit trail and time-travel replay. Use it for audit-heavy domains like ledgers, not simple CRUD.',
    question: 'What is **Event Sourcing**, and when is it worth the complexity?',
    answerMarkdown: `Instead of overwriting \`balance = 150\` in place (losing history), **Event Sourcing** appends every change as an immutable event: \`AccountOpened(0)\`, \`Deposited(+200)\`, \`Withdrew(-50)\`. Current state is computed by replaying those events (accelerated with periodic snapshots).

It shines in audit-heavy domains like banking ledgers, accounting, and bookings where history matters. For simple CRUD applications, it usually adds unnecessary complexity.`,
    codeSnippet: `// Snapshot at event #100 + replay only events #101..#120 = fast current state`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Decentralized event reactions vs a central workflow coordinator.',
    mentalModel:
      'Choreography lets services react to each other’s events with no central controller (good for simple flows). Orchestration uses a dedicated coordinator to direct steps explicitly (easier to observe for 5+ steps).',
    question: 'What is **Choreography** vs **Orchestration** in EDA?',
    answerMarkdown: `- **Choreography:** No central coordinator. Each service listens for an event and publishes the next one. Works well for simple 2–3 step flows, keeping services loosely coupled.
- **Orchestration:** A central coordinator (like \`OrderSaga\`) sends commands, tracks workflow state, and handles retries/compensations explicitly. Much easier to reason about and debug once workflows exceed a few steps.`,
    codeSnippet: `Choreography:  OrderPlaced -> Payment -> Paid -> Shipping
Orchestration: [OrderSaga] directs Payment, Inventory, and Shipping`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Include ID, type, version, timestamp, and traceId alongside the business payload.',
    mentalModel:
      'A standard event envelope carries eventId (deduplication), eventType (routing), schemaVersion (evolution), occurredAt (event time), and traceId (distributed tracing).',
    question: 'Why must every **Event Envelope** include `eventId`, `eventType`, `version`, `occurredAt`, and `traceId`?',
    answerMarkdown: `Wrapping payloads in a consistent metadata envelope makes events reliable in production:
- **\`eventId\`:** Lets consumers detect and skip duplicates safely.
- **\`eventType\`:** Identifies what happened for routing and deserialization.
- **\`schemaVersion\`:** Supports safe evolution when fields change.
- **\`occurredAt\`:** Records the actual business event time in UTC.
- **\`traceId\`:** Connects producer and consumer spans in distributed tracing.`,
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
    hint: 'Retained event logs let you re-run consumers from an earlier offset.',
    mentalModel:
      'Because Kafka retains historical events on disk, teams can reset offsets to reprocess data after fixing a bug or backfill brand-new services cleanly.',
    question: 'What is the **Event Replay** superpower in Kafka/EDA?',
    answerMarkdown: `Unlike queues that delete messages once acknowledged, Kafka retains events for a configured period (days, weeks, or indefinitely). If a bug miscalculated analytics for two days, you can fix the consumer, reset its group offset, and recompute cleanly. You can also launch a brand-new consumer group to backfill historical data automatically.`,
    codeSnippet: `// Resetting a consumer group offset replays retained history cleanly`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Validate Avro/Protobuf/JSON event changes before producers publish them.',
    mentalModel:
      'A Schema Registry validates event schema changes against compatibility rules—typically BACKWARD so new consumers can still read older events stored in Kafka.',
    question: 'What is **Schema Registry** (Avro / Protobuf / JSON Schema) and **compatibility modes**?',
    answerMarkdown: `A **Schema Registry** stores versioned event schemas and checks compatibility before allowing changes:
- **BACKWARD** (safest common default): New consumers can read old events.
- **FORWARD:** Old consumers can read new events.
- **FULL:** Both backward and forward compatible.

This prevents a producer change from silently breaking downstream consumers or failing replays of older Kafka records.`,
    codeSnippet: `// Backward-compatible: add optional field with a default value
// Breaking:            rename field or change type`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Internal domain events stay inside one service; integration events are stable public contracts.',
    mentalModel:
      'Domain events coordinate logic inside a single microservice, while integration events are clean, versioned DTO contracts published onto Kafka or RabbitMQ for other services to consume.',
    question: 'What is the difference between a **Domain Event** and an **Integration Event**?',
    answerMarkdown: `Separating these two keeps internal refactors from breaking other teams:
- **Domain Event:** Used internally inside one service (e.g., via Spring's \`ApplicationEventPublisher\`). It can change freely as internal code evolves.
- **Integration Event:** Published externally to Kafka/RabbitMQ for **other** microservices. Treat it as a stable, versioned API contract—never serialize internal JPA entities straight onto a topic.`,
    codeSnippet: `// Internal:  applicationEventPublisher.publishEvent(new OrderCreatedDomainEvent(...))
// External:  kafkaTemplate.send("orders.v1", id, new OrderPlacedV1(...))`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think debugging, eventual consistency, duplicates, ordering, and error handling.',
    mentalModel:
      'EDA trades tight coupling for operational complexity: harder end-to-end debugging, eventual consistency, duplicate/out-of-order deliveries, schema evolution risk, and dead-letter handling.',
    question: 'What are the **main challenges and pitfalls** of Event-Driven Architecture?',
    answerMarkdown: `Before turning every REST call into a Kafka event, account for these real production costs:
- **Harder tracing & debugging:** A single user flow jumps across async topics—distributed tracing (\`traceId\`) is mandatory.
- **Eventual consistency:** UIs and downstream services briefly see stale state.
- **Duplicate & out-of-order events:** Consumers must be idempotent and key partitions properly.
- **Dual-write risk:** Writing to DB and publishing to Kafka separately needs the Outbox pattern.
- **Schema drift & poison messages:** Requires Schema Registry compatibility checks and Dead Letter Queues (DLQs).`,
    codeSnippet: `// Reliable EDA checklist:
// Outbox + Idempotent Consumer + Partition Key + DLQ + Trace Context`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Tail the database transaction log (WAL/binlog) instead of polling or modifying legacy code.',
    mentalModel:
      'CDC tools like Debezium read database transaction logs (WAL/binlog) and stream committed changes to Kafka without dual-write bugs or legacy code edits.',
    question: 'What is **Change Data Capture (CDC)** (e.g., **Debezium**), and how does it turn a legacy DB into an event source?',
    answerMarkdown: `**Debezium** attaches to a database's transaction log (PostgreSQL WAL or MySQL binlog) and turns every committed \`INSERT\`, \`UPDATE\`, and \`DELETE\` into a Kafka event automatically. Because it reads only committed DB changes, there are no dual-write bugs and no edits required in legacy application code.`,
    codeSnippet: `Postgres WAL -> Debezium CDC -> Kafka ("db.public.orders") -> Consumers`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Retain only the latest record for each key instead of expiring by age.',
    mentalModel:
      'Kafka log compaction keeps the most recent event for every key so new services can rebuild the latest state without storing every historical intermediate update.',
    question: 'What is **Compacting a Topic** (Kafka Log Compaction)?',
    answerMarkdown: `Normal Kafka topics delete old records after a time limit (for example, 7 days). **Log compaction** instead keeps at least the **latest record per key** indefinitely. That makes it ideal for reference/snapshot topics like \`users\` or \`products\`, letting new consumers reconstruct current state cleanly.`,
    codeSnippet: `Before: [k1:v1] [k2:v1] [k1:v2] [k1:v3]
After:  [k2:v1] [k1:v3]`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Encrypt PII per user and delete that user’s key when requested.',
    mentalModel:
      'Crypto-shredding encrypts each user’s PII with a unique key stored separately. Deleting that key on a GDPR request makes all historical copies inside immutable event logs permanently unreadable.',
    question: 'How do you handle **GDPR "Right to Be Forgotten"** in an immutable Event-Sourced / Kafka system?',
    answerMarkdown: `You cannot easily rewrite individual records deep inside immutable Kafka logs. With **crypto-shredding**, each user's personal data (email, phone, address) is encrypted with a **per-user encryption key** kept in a separate key store. When a deletion request arrives, you delete that user's key—rendering every historical copy permanently unreadable.`,
    codeSnippet: `// GDPR delete = remove user's encryption key (historical PII becomes unreadable)`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Save the business row and an outbox row in the same local DB transaction, then relay to Kafka asynchronously.',
    mentalModel:
      'The Transactional Outbox pattern eliminates dual-write failures by inserting the event into an outbox table inside the same local DB transaction as the business update, while a relay or Debezium publishes it reliably to Kafka.',
    question: 'What is the **Transactional Outbox Pattern**, and how does it guarantee reliable event publishing?',
    answerMarkdown: `Calling \`orderRepo.save(order)\` and \`kafkaTemplate.send(...)\` separately is unsafe—if the app crashes or Kafka fails between the two, the database and downstream services fall out of sync.

The **Transactional Outbox pattern** solves this in two steps:
1. Inside **one local DB transaction**, insert both the \`orders\` row and an \`outbox_events\` row.
2. A background **poller** (or **Debezium CDC**) reads unpublished rows, publishes them to Kafka, and marks them sent.

Because delivery is at-least-once, consumers still need to be **idempotent**.`,
    codeSnippet: `@Transactional
public Order placeOrder(OrderCmd cmd) {
    Order order = orderRepo.save(new Order(cmd));
    outboxRepo.save(OutboxEvent.pending("OrderPlaced", order.getId(), toJson(order)));
    return order; // both commit together or roll back together
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture', 'Outbox'],
  }),
  q({
    questionId: 'MS-EDA-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Outbox protects the producer; idempotency protects the consumer.',
    mentalModel:
      'The Outbox pattern ensures producers never lose events after DB commits, and idempotent consumers ensure duplicate deliveries never apply side effects twice.',
    question: 'Why are **Idempotency** + **Outbox Pattern** considered the twin pillars of reliable EDA?',
    answerMarkdown: `Together they close the two classic failure gaps in messaging:
- **Outbox (producer side):** Guarantees committed database writes always emit their corresponding event (no lost messages).
- **Idempotency (consumer side):** Guarantees retried or replayed deliveries never execute side effects twice (no duplicate charges or emails).`,
    codeSnippet: `Producer [Outbox] -> Kafka [At-Least-Once] -> Consumer [Idempotent]`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Tag events with sourceService and skip emitting if state did not actually change.',
    mentalModel:
      'Prevent infinite event echo loops by checking a sourceService header to ignore your own emitted events and skipping republication when incoming values match current state.',
    question: 'What is **Event Loop / Infinite Event Echo** in EDA, and how do you avoid it?',
    answerMarkdown: `If Service A and Service B both consume and re-publish updates for the same entity, one update can ping-pong indefinitely. Stop loops by tagging each event with a \`sourceService\` header (ignoring your own events) and skipping writes/emissions when fields have not actually changed.`,
    codeSnippet: `if ("user-service".equals(sourceHeader)) return;
if (Objects.equals(existing.getEmail(), event.email())) return;`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture'],
  }),
  q({
    questionId: 'MS-EDA-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Different group IDs each get a copy of every event; instances in the same group split partitions for scale.',
    mentalModel:
      'Consumer groups give you both pub/sub fan-out and horizontal scaling: separate services use different group IDs so each gets every event, while replicas of the same service share one group ID to split partitions.',
    question: 'How do **consumer groups** let multiple microservices process the same event independently (and scale horizontally)?',
    answerMarkdown: `Kafka consumer groups handle two jobs at once:
- **Broadcast across services (different \`groupId\`s):** \`email-group\`, \`analytics-group\`, and \`inventory-group\` each maintain their own offset and receive every \`OrderPlaced\` event independently.
- **Scale within one service (same \`groupId\`):** Running 3 instances of \`inventory-service\` with \`inventory-group\` splits the topic's partitions across them so each message is processed once per service.

Keep consumer count **<= partition count**—extra instances sit idle.`,
    codeSnippet: `orders topic (6 partitions)
  ├── group: email-service     (2 pods -> 3 partitions each)
  └── group: analytics-service (1 pod  -> all 6 partitions)`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Kafka'],
  }),
  q({
    questionId: 'MS-EDA-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Save the event in the same database transaction as the entity before publishing asynchronously.',
    mentalModel:
      'The Transactional Outbox pattern ensures the database update and event record commit atomically together, eliminating dual-write inconsistencies.',
    question: 'Which pattern solves the **dual-write problem** between committing to a local database and publishing an event to Kafka?',
    options: [
      { id: 'A', text: 'API Gateway Aggregation' },
      { id: 'B', text: 'Transactional Outbox Pattern' },
      { id: 'C', text: 'Circuit Breaker Pattern' },
      { id: 'D', text: 'Sticky Sessions' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Transactional Outbox Pattern.**

Writing the business entity and an outbox event row in the same local DB transaction guarantees both commit or roll back together. A relay (or Debezium CDC) then reliably publishes the event to Kafka.`,
    codeSnippet: `// 1. Single DB TX: INSERT orders + INSERT outbox_events
// 2. Relay/Debezium -> publish to Kafka`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-EDA-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Include the data consumers need right inside the event payload.',
    mentalModel:
      'Switch from thin notification events to Event-Carried State Transfer (ECST) so consumers already have the required order details without calling OrderService back.',
    question: 'Scenario: `OrderService` publishes a **thin** `OrderPlaced { orderId: 42 }` event. Five consumers all immediately call back `GET /orders/42` at once during a sale — **DDoSing `OrderService`!** Fix?',
    answerMarkdown: `Thin events amplify load during spikes because every consumer hits the producer's REST API simultaneously. Switch to **Event-Carried State Transfer (ECST)** by including the commonly needed fields (\`customerId\`, \`items\`, \`total\`, \`status\`) inside the event payload so consumers process it without calling back.`,
    codeSnippet: `// Thin event -> 5 callback HTTP calls per order
// ECST event -> 0 callbacks`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Write the order and outbox row inside the same local DB transaction.',
    mentalModel:
      'A crash between the Postgres commit and Kafka send caused lost events (dual-write bug). Use the Transactional Outbox pattern so both persist atomically in Postgres and a relay publishes to Kafka.',
    question: 'Scenario: An `OrderService` saves to Postgres AND calls `kafkaTemplate.send(...)`. Occasionally during restarts, orders exist in Postgres **but NO emails or shipments ever happen!** Why and how do you fix it?',
    answerMarkdown: `This is the classic **dual-write** failure: the pod crashed after committing to Postgres but before Kafka received the event.

Fix it with the **Transactional Outbox pattern**: insert the order row and an \`outbox\` event row in the **same Postgres transaction**, then let a relay job (or Debezium CDC) publish unpublished outbox rows to Kafka reliably.`,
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
    hint: 'Start a new consumer group from the earliest retained offset.',
    mentalModel:
      'Configure LoyaltyService with a brand-new consumer group ID and auto-offset-reset: earliest so it replays the retained event stream safely (with idempotent writes).',
    question: 'Scenario: Your company launched a brand-new `LoyaltyService` today, and Product wants **all past 6 months of orders** credited retroactively. How does EDA make this effortless?',
    answerMarkdown: `If the topic retains 6 months of history (or you have an archived event store), launch \`LoyaltyService\` with a new consumer group ID and \`auto-offset-reset: earliest\`. Make sure processing is idempotent and it will compute all historical points cleanly without touching \`OrderService\`.`,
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
    hint: 'Ignore events you produced and suppress no-op updates.',
    mentalModel:
      'Break the feedback loop by checking a sourceService header to ignore self-emitted events and publishing only when fields actually change.',
    question: 'Scenario: Two services sync user email updates via Kafka, and a bug caused them to bounce `UserUpdated` events back and forth **100,000 times in 2 minutes**! How do you stop it?',
    answerMarkdown: `Check a \`sourceService\` header on incoming events and ignore any event that originated from the same service. Also compare incoming values against the current database row and skip updating/re-emitting when nothing actually changed.`,
    codeSnippet: `if ("user-service".equals(sourceHeader)) return;`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Enforce schema compatibility rules automatically before merge/publish.',
    mentalModel:
      'Use a Schema Registry with BACKWARD compatibility checks in CI so breaking field renames are rejected before reaching Kafka.',
    question: 'Scenario: `OrderService` renamed `totalAmount` to `grandTotal` in its Kafka event JSON, and 3 downstream consumers silently read `null`! How do you prevent this permanently?',
    answerMarkdown: `Put a **Schema Registry** (Confluent or Apicurio) in front of Kafka and enforce **BACKWARD compatibility** checks in CI. Breaking renames or deletions fail the build before deployment; evolve events by adding the new field alongside the old one until all consumers migrate.`,
    codeSnippet: `// Add new field alongside old, migrate consumers, deprecate old later`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Avoid replaying all 50,000 events on every read.',
    mentalModel:
      'Persist periodic snapshots (e.g., every 100 events) so recovery only replays the tail, and maintain a flat CQRS read table for instant balance lookups.',
    question: 'Scenario: Your Event-Sourced `BankAccount` has **50,000 events** per account, and loading one account takes 3 seconds! How do you make reads instant?',
    answerMarkdown: `Use **periodic snapshots** (say, save a snapshot every 100 events) so reloading an account only reads the latest snapshot plus at most 99 recent events. Pair that with a **CQRS read view** updated asynchronously for \`O(1)\` balance reads.`,
    codeSnippet: `// Load snapshot @ v49900 + replay 100 events -> single-digit ms`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Centralize complex multi-step flows inside an explicit state machine.',
    mentalModel:
      'Replace decentralized choreography with a Saga Orchestrator storing explicit workflow state (STARTED, STOCK_RESERVED, PAID, COMPLETED) so operators can see exactly where any order is stuck.',
    question: 'Scenario: You have **8 services** participating in a complex checkout choreography, and debugging a single stuck order takes hours. What should you switch to?',
    answerMarkdown: `Eight-step choreography spreads business flow across too many repositories. Switch to a **Saga Orchestrator** (\`CheckoutOrchestrator\`) backed by a state table showing each order's exact step (\`STARTED -> STOCK_RESERVED -> PAID -> COMPLETED\`), retries, and compensations in one place.`,
    codeSnippet: `// One DB row immediately answers: "Where is Order #42 stuck?"`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Base business aggregations on when the event happened, not when it was consumed.',
    mentalModel:
      'Always use event.occurredAt() (event time) for reporting and aggregations so consumer lag or replays never shift revenue into the wrong day.',
    question: 'Scenario: A Kafka event arrives with a timestamp from **2 hours ago** because a consumer lagged. Should you use `Instant.now()` or `event.occurredAt()` for business reports?',
    answerMarkdown: `Always use **\`event.occurredAt()\`** (event time). Using \`Instant.now()\` (processing time) shifts delayed or replayed orders into the wrong hour or day, corrupting revenue reports.`,
    codeSnippet: `// Event time = when the business fact happened
// Processing time = when the consumer read the message`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Read committed changes straight from Oracle’s redo log.',
    mentalModel:
      'Use Debezium CDC to stream changes from Oracle’s redo log directly into Kafka with zero modifications to the legacy Java code.',
    question: 'Scenario: You need to migrate a legacy Oracle monolith to Kafka **without modifying a single line** of the legacy Java code. Which tool fits?',
    answerMarkdown: `Use **Debezium Change Data Capture (CDC)**. It reads Oracle's redo log directly and emits committed row changes to Kafka topics with no code changes in the legacy application.`,
    codeSnippet: `Legacy Oracle (redo log) -> Debezium CDC -> Kafka -> New Services`,
    codeLang: 'text',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-EDA-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Never serialize JPA entities directly onto Kafka.',
    mentalModel:
      'Map entities to a dedicated immutable event DTO record before publishing so lazy proxies and internal schema changes never break Kafka serialization.',
    question: 'Scenario: A developer serialized an entire JPA `@Entity Order` directly to Kafka, and later adding a lazy `@OneToMany` field caused every publish to fail with `LazyInitializationException`. Fix?',
    answerMarkdown: `Never publish JPA entities as events—they contain Hibernate proxies and leak internal database structure. Define a clean, immutable **\`OrderPlacedEvent\` record** containing only the public contract fields and map to it before sending.`,
    codeSnippet: `public record OrderPlacedEvent(Long orderId, Long customerId, BigDecimal total) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Event-Driven Architecture', 'Scenario'],
  }),
];
