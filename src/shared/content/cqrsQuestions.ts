import type { Question } from '../types.js';

const TS = '2026-12-30T13:15:00.000Z';
const BATCH = 'MS-CQRS-30-V3';
const CONCEPT = 'microservices.architecture-and-communication.cqrs';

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
    tags: ['Microservices', 'CQRS'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CQRS_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-CQRS-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Use separate models—and optionally separate databases—for writes and reads.',
    mentalModel:
      'CQRS separates the write (Command) model—optimized for validation and normalized transactions—from the read (Query) model—optimized for fast, pre-joined queries.',
    question: 'What is **CQRS** (Command Query Responsibility Segregation)?',
    answerMarkdown: `In standard CRUD, the same model and database serve both updates and complex reads. **CQRS** splits them into two focused sides:
- **Command (write) side:** Enforces business rules and validates changes against normalized storage (e.g., PostgreSQL).
- **Query (read) side:** Returns tailored, pre-joined data quickly (e.g., DTO projections, read replicas, or Elasticsearch).

\`\`\`text
POST /orders -> [Command Service] -> [Postgres (normalized)]
                                            | (Kafka event)
                                            v
GET /orders  <- [Query Service]   <- [Read DB / Elasticsearch]
\`\`\``,
    codeSnippet: `commandService.placeOrder(new PlaceOrderCmd(userId, items));
OrderDashboardDto dto = queryService.getDashboard(userId);`,
    codeLang: 'java',
    tags: ['Microservices', 'CQRS', 'Foundation'],
  }),
  q({
    questionId: 'MS-CQRS-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'CQS applies to methods; CQRS applies to architecture/models.',
    mentalModel:
      'CQS keeps individual methods either mutating state or returning data, not both. CQRS scales that principle up to separate read and write models, APIs, or databases.',
    question: 'What is **CQS** (Command-Query Separation) vs **CQRS**?',
    answerMarkdown: `**CQS** is a code-level principle saying a method should either change state (a command) or return data without side effects (a query), not both. **CQRS** applies that separation at the architectural level using distinct models—and optionally distinct stores or services—for writes and reads.`,
    codeSnippet: `CQS  -> method-level separation inside a class
CQRS -> model/database/service-level separation`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Foundation'],
  }),
  q({
    questionId: 'MS-CQRS-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'CQRS can stay on one database before splitting into two.',
    mentalModel:
      'CQRS has three progressive levels: separate Java classes over one DB, a read replica/materialized view in the same DB engine, or separate specialized DBs like Postgres and Elasticsearch.',
    question: 'What are the **3 levels** of CQRS (you don\'t always need two databases!)?',
    answerMarkdown: `You can adopt CQRS incrementally:
1. **Logical CQRS (same DB):** Separate \`OrderCommandService\` and \`OrderQueryService\` returning flat DTO projections—zero extra infrastructure.
2. **Replica / Materialized View:** Write to primary, read from a read replica or materialized view in the same DB engine.
3. **Distributed CQRS (separate DBs):** Write to Postgres, publish events via Kafka, and query Elasticsearch or Redis.`,
    codeSnippet: `// Start at Level 1; move to Level 3 only when read/write needs truly diverge`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Foundation'],
  }),
  q({
    questionId: 'MS-CQRS-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'CQRS works completely fine with a standard relational write database.',
    mentalModel:
      'No—CQRS and Event Sourcing are separate patterns. CQRS works cleanly with plain PostgreSQL on the write side, adding Event Sourcing only when full audit history is needed.',
    question: 'Does **CQRS** require **Event Sourcing**?',
    answerMarkdown: `No. That is a common misconception. They pair well together because events naturally feed read projections, **but CQRS works completely fine with a regular PostgreSQL write database**. Adopt Event Sourcing only if your domain genuinely requires an immutable event history.`,
    codeSnippet: `// CQRS alone (Postgres -> Kafka -> Elasticsearch) is much simpler`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Foundation'],
  }),
  q({
    questionId: 'MS-CQRS-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Pick the case with very different read vs write traffic or query shapes.',
    mentalModel:
      'Full CQRS pays off when reads vastly outnumber writes or need complex searches/aggregations that would overload the transactional write database.',
    question: 'When is **full CQRS (separate read & write databases)** most justified?',
    options: [
      { id: 'A', text: 'A simple 3-table internal CRUD app with 50 users' },
      { id: 'B', text: 'High read-to-write imbalance where reads need complex searches/aggregations across data' },
      { id: 'C', text: 'When you want zero eventual consistency anywhere' },
      { id: 'D', text: 'To avoid writing any SQL queries' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B.**

When reads heavily outnumber writes or require search/joins across services (like e-commerce catalog search or order history), separating the read store prevents reads from hurting transactional writes.`,
    codeSnippet: `// High read/write skew + complex queries = strong CQRS fit`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'MCQ'],
  }),
  q({
    questionId: 'MS-CQRS-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Build a flat read table from events emitted by the separate services.',
    mentalModel:
      'A query service subscribes to events from Order, User, and Shipping services and maintains a single denormalized read table so GET /my-orders runs one fast local query with no HTTP fan-out.',
    question: 'How does **CQRS** solve the **cross-service SQL JOIN** problem in microservices?',
    answerMarkdown: `Because each microservice owns its own database, you cannot run SQL joins across them. With CQRS, a query service consumes events from \`Order\`, \`User\`, and \`Shipping\` services and writes a single **denormalized read table**. \`GET /my-orders\` then executes one fast local query and stays up even if a source service is temporarily offline.`,
    codeSnippet: `OrderPlaced / UserUpdated / ShipmentMoved -> Kafka -> order_history_view`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'A denormalized view tailored for one specific query or screen.',
    mentalModel:
      'A projection is a purpose-built, denormalized read model updated from domain events. The same event stream can power multiple projections for mobile, admin dashboards, and search.',
    question: 'What is a **Projection (Read Model)** in CQRS?',
    answerMarkdown: `A **projection** is a read-optimized table or index shaped specifically for a screen or API query—requiring no expensive runtime joins. Because events are decoupled from readers, one event stream can update several projections independently (for example, a compact mobile summary, an admin report, and an Elasticsearch index).`,
    codeSnippet: `OrderPlaced -> MobileSummaryTable | AdminAnalyticsTable | ElasticsearchIndex`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Consider eventual consistency, sync pipelines, duplication, and debugging overhead.',
    mentalModel:
      'Full CQRS adds eventual consistency, duplicated schemas, event-sync reliability work (outbox, DLQs, versioning), and harder debugging—so apply it only to hot bounded contexts.',
    question: 'What are the biggest **drawbacks / costs** of CQRS?',
    answerMarkdown: `Full distributed CQRS adds real complexity:
- **Eventual consistency:** Reads briefly lag behind writes.
- **More moving parts:** Event pipelines, outbox relays, DLQs, and schema versioning.
- **Data duplication:** Multiple read stores must stay aligned.
- **Debugging overhead:** Harder to trace when a projection misses an update.

Apply it selectively where read/write demands actually differ.`,
    codeSnippet: `// Apply CQRS selectively — keep simple CRUD services simple`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Scale read pods and read stores without adding capacity to the write DB.',
    mentalModel:
      'Separating command and query services lets you run far more query replicas against read stores/caches while keeping the write service small and protected.',
    question: 'How do you handle **independent scaling** with CQRS?',
    answerMarkdown: `When reads vastly exceed writes, you can deploy many replicas of \`OrderQueryService\` reading from scaled replicas or Elasticsearch while keeping just a few pods of \`OrderCommandService\` hitting the primary write database.`,
    codeSnippet: `Writes: CommandService x 2  -> Postgres Primary
Reads:  QueryService   x 20 -> Elasticsearch / Read Replicas`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Build v2 alongside v1, backfill it, then swap the alias.',
    mentalModel:
      'Create a new read table/index (v2), replay events or backfill from the write DB while live updates feed both, verify parity, swap the read pointer/alias atomically, and drop v1.',
    question: 'How do you **rebuild a corrupted or brand-new CQRS Read Model**?',
    answerMarkdown: `Because the write database (or event log) is the source of truth, read projections are disposable and rebuildable with zero downtime:
1. Create a new table or index (\`orders_view_v2\`).
2. Replay events or backfill from the write DB while keeping live writes synced.
3. Verify counts and sample rows match.
4. Atomically swap the API/alias pointer to \`v2\`, then remove \`v1\`.`,
    codeSnippet: `// Zero-downtime rebuild: create v2 -> backfill -> swap alias -> drop v1`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Split each write operation into a focused command object and handler class.',
    mentalModel:
      'The Command Handler pattern models each write use case as an immutable command record handled by a focused class, keeping write logic small and testable.',
    question: 'What is the **Command Handler** pattern in Java/Spring?',
    answerMarkdown: `Instead of putting every operation inside one giant \`OrderService\`, each write use case gets an immutable command object (like \`PlaceOrderCommand\`) and a focused handler class responsible only for validating and executing that command.`,
    codeSnippet: `public record PlaceOrderCommand(Long userId, List<ItemReq> items) {}

@Service
class PlaceOrderHandler {
    @Transactional
    public Long handle(PlaceOrderCommand cmd) {
        // validate domain rules, save order + outbox event
        return order.getId();
    }
}`,
    codeLang: 'java',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Upsert only when the incoming event version is strictly newer.',
    mentalModel:
      'Store the last applied event version on each projection row and apply updates conditionally (version < incomingVersion) so retries and out-of-order events are safe.',
    question: 'How do you keep a CQRS read model **idempotent** and safe from **out-of-order events**?',
    answerMarkdown: `Track \`version\` (or last applied sequence number) on every row of the read projection. Use a conditional upsert so duplicate or older delayed events are ignored cleanly.`,
    codeSnippet: `INSERT INTO order_view (id, status, version) VALUES (:id, :status, :v)
ON CONFLICT (id) DO UPDATE
SET status = EXCLUDED.status, version = EXCLUDED.version
WHERE order_view.version < EXCLUDED.version;`,
    codeLang: 'sql',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Guarantee every committed write actually reaches the read-side consumer.',
    mentalModel:
      'The Transactional Outbox prevents lost sync events between the write DB and Kafka so the CQRS read projection reliably receives every committed write.',
    question: 'How does **CQRS** pair with the **Transactional Outbox Pattern**?',
    answerMarkdown: `If the command side commits to Postgres and publishes directly to Kafka, a crash in between permanently leaves the read model missing that record. Writing the domain event into an **outbox table** inside the same Postgres transaction guarantees the relay/Debezium always delivers it to the query side.`,
    codeSnippet: `Command Tx -> [Write DB + Outbox] -> Debezium -> Kafka -> Read Projection`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Never validate business invariants against a lagging read store.',
    mentalModel:
      'Always enforce uniqueness and strict invariants on the authoritative Write DB (e.g., UNIQUE(email) in Postgres), never against the eventually consistent Read DB.',
    question: 'In CQRS, how do you handle **Write-Side Uniqueness** (e.g., unique email)?',
    answerMarkdown: `The read model may lag slightly behind recent writes, so checking uniqueness against it opens race conditions. Enforce unique constraints and critical business rules strictly on the **authoritative write database** (such as \`UNIQUE(email)\` in PostgreSQL).`,
    codeSnippet: `// Write DB = source of truth & constraints | Read DB = fast display`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Return flat DTO projections directly in a read-only transaction.',
    mentalModel:
      'In Level 1 CQRS with Spring Data JPA, query repositories return flat DTO records inside @Transactional(readOnly = true), bypassing Hibernate entity tracking and dirty checking.',
    question: 'What is the **Query Side** in Level 1 CQRS with Spring Data JPA?',
    answerMarkdown: `Even with a single database, you can run a separate query repository returning flat record DTOs inside \`@Transactional(readOnly = true)\`. That skips Hibernate snapshots, dirty checking, and lazy proxy overhead while keeping queries fast and clear.`,
    codeSnippet: `@Transactional(readOnly = true)
@Query("SELECT new com.app.OrderCardDto(o.id, o.total, o.status) FROM Order o WHERE o.userId = :uid")
List<OrderCardDto> findCardsByUser(@Param("uid") Long uid);`,
    codeLang: 'java',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Pre-compute expensive joins right inside Postgres when minutes of lag are fine.',
    mentalModel:
      'A PostgreSQL Materialized View refreshed with CONCURRENTLY gives a fast, pre-joined read model for dashboards without adding Kafka or Elasticsearch.',
    question: 'What is **PostgreSQL Materialized View** as a lightweight CQRS read model?',
    answerMarkdown: `When a dashboard tolerates 1–5 minutes of staleness, a **materialized view** stores the pre-computed SQL join result on disk inside Postgres. Running \`REFRESH MATERIALIZED VIEW CONCURRENTLY\` updates it without blocking live reads—giving you CQRS-like read speed with minimal infrastructure.`,
    codeSnippet: `REFRESH MATERIALIZED VIEW CONCURRENTLY daily_sales_summary;`,
    codeLang: 'sql',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Skip full CQRS when standard CRUD, indexes, and a read replica already meet your needs.',
    mentalModel:
      'Avoid CQRS for simple CRUD apps, low-traffic internal tools, or flows that require strict immediate consistency everywhere—start with normal SQL indexes and DTO projections first.',
    question: 'When should you **NOT** use CQRS?',
    answerMarkdown: `CQRS adds moving parts—separate models, event pipelines, eventual consistency, and projection monitoring. Skip full two-database CQRS when:
- **Simple CRUD apps** where read and write shapes look nearly identical.
- **Low/moderate traffic** where a single Postgres database (with proper indexes or a read replica) handles load easily.
- **Immediate consistency required** on every screen without tolerating sync lag.
- **Small team / MVP** where velocity matters more than extreme read/write scaling.

You can still use lightweight DTO projections for reads without introducing Kafka and a second database.`,
    codeSnippet: `// Start simple: SQL indexes + DTO projections + read replica
// Upgrade to full CQRS only when read/write scale or shapes diverge sharply`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Returning the new resource ID/status makes REST clients practical.',
    mentalModel:
      'Pragmatic REST APIs return minimal identifiers and status (like 201 Created with { id, status }) from commands so clients know where to navigate or poll.',
    question: 'Can a **Command** in CQRS return data (like the newly generated `orderId`)?',
    answerMarkdown: `Pure CQS suggests commands return \`void\`, **but** in practical HTTP APIs returning minimal confirmation data—like \`201 Created\` with \`{ id, status }\`—is standard and avoids forcing clients to guess the new resource ID.`,
    codeSnippet: `// Pragmatic command response: { "orderId": 42, "status": "PENDING" }`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Live fan-out calls vs a pre-built event-synced read table.',
    mentalModel:
      'API Composition queries services live on each GET (always fresh, simpler storage, but higher latency and coupled uptime). CQRS pre-builds a flat view from events (faster and resilient, but eventually consistent).',
    question: 'What is the **API Composition** alternative to CQRS?',
    answerMarkdown: `**API Composition** calls multiple services live on each read request and merges their JSON responses. It keeps data fresh and avoids duplicated storage, though latency is higher and an outage in one service can affect the response.

Use **API Composition** for simpler, moderate-traffic screens; use **CQRS** when joins are heavy, traffic is high, or reads must survive downstream outages.`,
    codeSnippet: `// Simple & low QPS -> API Composition | Heavy joins & high QPS -> CQRS`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Never trust a lagging read store for uniqueness or balance checks.',
    mentalModel:
      'Always enforce strict invariants like unique emails or account balances on the authoritative Write/Command database.',
    question: 'In CQRS, which database should enforce business rules like **unique email** or **sufficient account balance**?',
    options: [
      { id: 'A', text: 'The eventually consistent Read/Query database' },
      { id: 'B', text: 'The authoritative Write/Command database' },
      { id: 'C', text: 'Browser localStorage' },
      { id: 'D', text: 'The Elasticsearch search index' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — The authoritative Write/Command database.**

Read databases may lag behind recent writes, so validating invariants against them can allow duplicate accounts or overdrafts.`,
    codeSnippet: `// Write DB enforces truth & rules | Read DB serves fast queries`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'MCQ'],
  }),
  q({
    questionId: 'MS-CQRS-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Offload full-text search to Elasticsearch synced by events.',
    mentalModel:
      'Keep product writes in PostgreSQL with Outbox/CDC events flowing through Kafka to Elasticsearch, moving heavy search queries completely off the checkout database.',
    question: 'Scenario: Your e-commerce search page executes slow `LIKE \'%laptop%\'` queries against the live Postgres `products` table, slowing down checkout writes! Apply CQRS.',
    answerMarkdown: `Leading-wildcard \`LIKE\` queries force full table scans that contend with live writes. Keep product creation and edits in **PostgreSQL** (write side), emit \`ProductUpdated\` events via Outbox/CDC to Kafka, and index them into **Elasticsearch** (read side) for fast, typo-tolerant full-text search with zero load on Postgres.`,
    codeSnippet: `Postgres (writes) -> Outbox/CDC -> Kafka -> Elasticsearch (search reads)`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Return the created DTO immediately or fall back briefly on fresh GETs.',
    mentalModel:
      'Return the created post payload from POST /posts so the UI renders instantly, and add a brief retry/primary fallback if a direct GET arrives before the read store catches up.',
    question: 'Scenario: A user submits `POST /posts`, redirects instantly to `/posts/{id}`, and sees a **`404`** because the CQRS read DB lags by 300ms! How do you fix the UX?',
    answerMarkdown: `Return the created post JSON directly from \`POST /posts\` so the frontend populates its cache and renders immediately without waiting for the read DB. For shared direct links hitting \`GET /posts/{id}\` during that 300 ms window, briefly retry or fall back to reading from the write DB.`,
    codeSnippet: `// Instant UI update from POST response hides brief read-model lag`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Check uniqueness against Postgres, not Elasticsearch.',
    mentalModel:
      'Both concurrent signups checked the lagging Elasticsearch index before either indexed. Enforce a UNIQUE(email) constraint in the Postgres Write DB and catch duplicate-key errors.',
    question: 'Scenario: A developer checks `if (readElasticRepo.existsByEmail(email))` inside `RegisterUserCommandHandler`, and two duplicate accounts get created! Why?',
    answerMarkdown: `Because Elasticsearch updates asynchronously, two concurrent signups with the same email both see \`false\` and proceed. Always enforce \`UNIQUE(email)\` on the **PostgreSQL write database** and handle the unique-constraint exception as \`409 Conflict\`.`,
    codeSnippet: `// Enforce UNIQUE(email) in the authoritative Write DB`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Build a v2 projection, backfill it, and swap atomically.',
    mentalModel:
      'Create order_summary_view_v2 with the new columns, backfill from events while live events feed both v1 and v2, verify parity, switch reads to v2, and drop v1.',
    question: 'Scenario: Your `order_summary_view` projection needs **3 brand-new columns** (`courierName`, `deliveredAt`, `rating`). How do you add them without downtime?',
    answerMarkdown: `Use a **blue/green projection rebuild**: create \`order_summary_view_v2\` with the new columns, replay historical events while live events feed both \`v1\` and \`v2\`, verify parity, switch the query service to read from \`v2\`, and drop \`v1\` afterward.`,
    codeSnippet: `// Create v2 -> backfill + dual-feed -> switch query reads -> drop v1`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Do not introduce Kafka and Elasticsearch for 200 internal users.',
    mentalModel:
      'No—use Level 1 CQRS (clean separate command/query classes on one PostgreSQL DB). Full distributed CQRS adds major ops cost with no benefit at that scale.',
    question: 'Scenario: A 5-person team wants full distributed CQRS + Event Sourcing + Kafka + Elasticsearch for a simple **internal leave-tracker app** (200 employees). Good idea?',
    answerMarkdown: `No—that is heavy over-engineering for 200 internal users. Use **Level 1 CQRS** (clean command/query services over a single PostgreSQL DB). It is far cheaper to build, test, and operate while meeting every requirement comfortably.`,
    codeSnippet: `// Keep architecture proportional to real traffic and team size`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Pre-aggregate the four services’ events into one flat table.',
    mentalModel:
      'Build an OrderHistoryView projection updated by events from Order, Product, Payment, and Shipment so GET /my-orders executes one fast local query and stays resilient when Shipment is down.',
    question: 'Scenario: Your `GET /my-orders` screen must display fields from `Order`, `Product`, `Payment`, and `Shipment` — calling all 4 services live takes 600ms and fails if `Shipment` is down. How does CQRS fix it?',
    answerMarkdown: `Create a denormalized **\`OrderHistoryView\`** table updated asynchronously from events published by all four services. \`GET /my-orders\` then serves from one flat row in a few milliseconds and continues working even if \`ShipmentService\` is temporarily unavailable.`,
    codeSnippet: `// 4 live HTTP calls (600ms, fragile) -> 1 local projection query (~5ms, resilient)`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Deduplicate event IDs inside the same DB transaction as the aggregate update.',
    mentalModel:
      'Store processed eventId values inside the same local DB transaction as the daily_sales_view update so replayed events never double-count totals.',
    question: 'Scenario: During a Kafka replay, your CQRS projector crashes halfway and re-processes 1,000 events — doubling all revenue totals in `daily_sales_view`! Fix?',
    answerMarkdown: `Make the projector **idempotent**. Insert \`eventId\` into a \`processed_events\` table with a unique constraint in the **same transaction** as the \`daily_sales_view\` update. Any duplicate event hits a conflict and is skipped cleanly.`,
    codeSnippet: `// Same transaction: INSERT processed_event_id + UPDATE daily_sales_view`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Scale only the stateless QueryService replicas.',
    mentalModel:
      'Scale QueryService pods independently (e.g., 2 to 40) against read replicas or caches while leaving CommandService and the write DB untouched.',
    question: 'Scenario: Your `Command` service is fine at 2 pods, while Black Friday read traffic spikes 40x! How does CQRS help you handle it smoothly?',
    answerMarkdown: `Because reads and writes are deployed separately, Kubernetes HPA scales **only** \`QueryService\` (and its read replicas/caches) to handle the 40x browsing spike—keeping \`CommandService\` and the primary write DB steady and protected.`,
    codeSnippet: `// Scale reads independently without touching write-side capacity`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Partition by entity ID and guard against late Created events after a tombstone.',
    mentalModel:
      'Key Kafka messages by commentId so Created precedes Deleted on the same partition, and record a deleted tombstone so a late Created event never resurrects the comment.',
    question: 'Scenario: A user deletes a comment, and the Query consumer processes `CommentDeleted` **before** `CommentCreated` due to partition misconfiguration — leaving a **ghost deleted comment** visible forever! Fix?',
    answerMarkdown: `Fix ordering at the producer by always using **\`commentId\`** as the Kafka partition key. In addition, keep a \`deleted = true\` tombstone (or version check) in the read table so even if a delete arrives before a create, the older \`CommentCreated\` event cannot resurrect it.`,
    codeSnippet: `// Key by entityId + ignore Created if tombstone already recorded`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Track Kafka consumer lag and how fresh the latest projection row is.',
    mentalModel:
      'Monitor kafka_consumer_lag and the age of max(updated_at) in the read model, alerting when lag exceeds your SLA.',
    question: 'Scenario: How do you alert on a broken CQRS projection silently stopping updates?',
    answerMarkdown: `Alert on both **Kafka consumer lag** growing continuously and the freshness gap between \`now\` and the projection's latest processed event timestamp (\`projection_lag_seconds > 30s\`). Also alert on any messages landing in the projector's DLQ.`,
    codeSnippet: `// Alert: projection_lag_seconds > 30s or dlq_count > 0`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
];
