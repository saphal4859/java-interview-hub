import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-CQRS-30';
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
    question: 'What is **CQRS** (Command Query Responsibility Segregation)?',
    answerMarkdown: `### Separate the "Write Side" From the "Read Side"!

In classic CRUD, **one** model + **one** database handles both writes (\`POST/PUT/DELETE\`) and complex reads (\`GET\` dashboards, search, joins).

**CQRS splits them into two specialized models:**
- **✍️ Command (Write) Model**: Strict validation, business rules, normalized DB (**PostgreSQL**).
- **📖 Query (Read) Model**: Pre-joined, denormalized, super-fast reads (**Elasticsearch / Redis / Read View**)!

\`\`\`text
POST /orders --> [Command Service] --> [Postgres (Normalized)]
                                               |
                                         (Kafka Event)
                                               v
GET /orders  <-- [Query Service]   <-- [Elasticsearch / Read DB (Flat & Fast!)]
\`\`\``,
    codeSnippet: `// Command: modifies state (returns void or ID)
commandService.placeOrder(new PlaceOrderCmd(userId, items));

// Query: reads state (NEVER mutates anything!)
OrderDashboardDto dto = queryService.getDashboard(userId);`,
    codeLang: 'java',
    tags: ['Microservices', 'CQRS', 'Foundation'],
  }),
  q({
    questionId: 'MS-CQRS-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **CQS** (Command-Query Separation) vs **CQRS**?',
    answerMarkdown: `### Method-Level vs Architecture-Level

- **CQS** (Bertrand Meyer): A **method** should *either* mutate state (Command, returns \`void\`) *or* return data (Query, no side effects) — not both!
- **CQRS**: Scales that idea up to **separate models, APIs, and even separate databases** for reads and writes!`,
    codeSnippet: `CQS  = clean methods inside one class
CQRS = separate read/write models (and optionally DBs/services)!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Foundation'],
  }),
  q({
    questionId: 'MS-CQRS-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the **3 levels** of CQRS (you don\'t always need two databases!)?',
    answerMarkdown: `### Start Simple — Scale Only When Needed!

1. **🟢 Level 1 (Logical CQRS)**: Same DB, just separate Java classes (\`OrderCommandService\` + \`OrderQueryService\` returning DTO projections!). *Zero extra infra!*
2. **🟡 Level 2 (Read/Write Views or Replica)**: Same Postgres engine, write to Primary, read from **Materialized View / Read Replica**.
3. **🔵 Level 3 (Full Distributed CQRS)**: Separate DB technologies — **Postgres** (writes) → Kafka → **Elasticsearch / Redis** (reads)!`,
    codeSnippet: `// Most apps only need Level 1 or Level 2 — use Level 3 only for extreme read/write mismatch!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Foundation'],
  }),
  q({
    questionId: 'MS-CQRS-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does **CQRS** require **Event Sourcing**?',
    answerMarkdown: `### NO! Biggest Myth in System Design Interviews!

- **CQRS** works **completely fine** with a plain PostgreSQL write DB!
- **Event Sourcing** is often paired with CQRS (because events naturally feed read projections), **but they are independent patterns**!`,
    codeSnippet: `// CQRS alone (Postgres -> Kafka -> Elasticsearch) is MUCH simpler than adding Event Sourcing!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Foundation'],
  }),
  q({
    questionId: 'MS-CQRS-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'When is **full CQRS (separate read & write databases)** most justified?',
    options: [
      { id: 'A', text: 'A simple 3-table internal CRUD app with 50 users' },
      { id: 'B', text: 'High read-to-write imbalance where reads need complex searches/aggregations across data' },
      { id: 'C', text: 'When you want zero eventual consistency anywhere' },
      { id: 'D', text: 'To avoid writing any SQL queries' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Extreme Read/Write Asymmetry

E-commerce catalog search (100k reads/s on Elasticsearch vs 100 writes/s on Postgres) or Order History aggregating multiple microservices!`,
    codeSnippet: `// 100x more reads than writes + complex queries = CQRS shines!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'MCQ'],
  }),
  q({
    questionId: 'MS-CQRS-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **CQRS** solve the **cross-service SQL JOIN** problem in microservices?',
    answerMarkdown: `### Materialized Read Projection!

In microservices, \`OrderService\`, \`UserService\`, and \`ShippingService\` have separate DBs. Instead of joining them at query time with 3 slow HTTP calls, a **\`OrderHistoryQueryService\`** listens to Kafka events from all 3 and builds **one flat denormalized table**! \`GET /my-orders\` becomes **1 tiny 5ms query**!`,
    codeSnippet: `OrderPlaced    --\\
UserUpdated    ---+--> Kafka --> [OrderViewProjector] --> order_history_view (1 flat table!)
ShipmentMoved  --/`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Projection (Read Model)** in CQRS?',
    answerMarkdown: `### Purpose-Built Read Table!

A **Projection** is a denormalized table/document tailored for **one specific screen or API** — zero joins needed at read time! And you can have **multiple projections** from the same events (one for Mobile app, one for Admin dashboard, one for Elasticsearch!).`,
    codeSnippet: `OrderPlacedEvent --> MobileOrderSummaryTable (tiny, fast!)
                 --> AdminAnalyticsTable     (aggregated!)
                 --> ElasticsearchIndex      (full-text search!)`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the biggest **drawbacks / costs** of CQRS?',
    answerMarkdown: `### Never Use CQRS Blindly!

- ⚠️ **Eventual consistency**: Read DB lags behind Write DB by ms–seconds.
- ⚠️ **More complexity**: Two schemas, event sync, retries, DLQs, version guards.
- ⚠️ **Data duplication**: Same info stored in multiple projections.
- ⚠️ **Debugging**: Harder to trace when a projection misses an update!`,
    codeSnippet: `// Rule: Apply CQRS selectively to hot bounded contexts — NOT every CRUD service!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle **independent scaling** with CQRS?',
    answerMarkdown: `### Scale Reads Without Touching Writes!

Deploy **20 pods** of \`OrderQueryService\` (handling 50k GET/sec against read replicas/Elasticsearch) and just **2 pods** of \`OrderCommandService\` (handling 500 writes/sec on Postgres primary)!`,
    codeSnippet: `Writes: [CommandService] x 2 pods  -> Postgres Primary
Reads:  [QueryService]   x 20 pods -> Elasticsearch / Read Replicas`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you **rebuild a corrupted or brand-new CQRS Read Model**?',
    answerMarkdown: `### Zero-Downtime Blue/Green Reindexing!

1. Create a brand-new index/table (\`orders_view_v2\`).
2. Replay events from Kafka (or batch copy from Write DB source of truth).
3. Verify row counts & checksums match.
4. Atomically flip the alias/view pointer from \`v1\` → \`v2\`, then drop \`v1\`!`,
    codeSnippet: `// Elasticsearch alias swap: zero downtime re-indexing!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Command Handler** pattern in Java/Spring?',
    answerMarkdown: `### Clean, Testable Write Use-Cases

Instead of one giant 1,500-line \`OrderService\`, each write operation is its own focused **Command record + Handler** (\`PlaceOrderCommand\` → \`PlaceOrderHandler\`).`,
    codeSnippet: `public record PlaceOrderCommand(Long userId, List<ItemReq> items) {}

@Service
class PlaceOrderHandler {
    @Transactional
    public Long handle(PlaceOrderCommand cmd) {
        // 1. Validate domain rules
        // 2. Save Order + Outbox event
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
    question: 'How do you keep a CQRS read model **idempotent** and safe from **out-of-order events**?',
    answerMarkdown: `### Version Check on Every Projection Write!

Store \`last_event_version\` on each read row and update only when \`incoming.version > row.last_event_version\` (using SQL \`WHERE\` or Elasticsearch external versioning)!`,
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
    question: 'How does **CQRS** pair with the **Transactional Outbox Pattern**?',
    answerMarkdown: `### Reliable Write-to-Read Sync!

If the Command side saves to Postgres AND writes directly to Kafka, a crash can permanently leave the Read side missing that row! Writing to the **Outbox table** inside the same Postgres tx guarantees the Read projection **always** receives every write event!`,
    codeSnippet: `Command Tx -> [Write DB + Outbox Table] -> Debezium -> Kafka -> Read Projection!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'In CQRS, how do you handle **Write-Side Uniqueness** (e.g., unique email)?',
    answerMarkdown: `### Enforce Invariants on the **Write** Side Only!

Never query the lagging **Read** DB to check uniqueness! Always enforce constraints directly on the **Write** DB (e.g., Postgres \`UNIQUE(email)\`).`,
    codeSnippet: `// Read DB = for display & search | Write DB = source of truth for rules & uniqueness!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Query Side** in Level 1 CQRS with Spring Data JPA?',
    answerMarkdown: `### Zero-Overhead DTO Projections + \`@Transactional(readOnly = true)\`

Use **separate** read repositories returning flat Java records directly — skipping Hibernate entity tracking, dirty checking, and lazy proxies!`,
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
    question: 'What is **PostgreSQL Materialized View** as a lightweight CQRS read model?',
    answerMarkdown: `### Pre-Computed SQL Join Inside Postgres!

For dashboards where 1–5 minute staleness is acceptable, a **Materialized View** (\`REFRESH MATERIALIZED VIEW CONCURRENTLY\`) delivers instant reads with **zero Kafka or Elasticsearch overhead**!`,
    codeSnippet: `REFRESH MATERIALIZED VIEW CONCURRENTLY daily_sales_summary;`,
    codeLang: 'sql',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **CQRS** improve **security & access control**?',
    answerMarkdown: `### Tailored Safe Views

The Query model only stores/exposes fields that readers are allowed to see — stripping sensitive write-side columns (passwords, tax IDs, internal fraud scores) completely out of public read indexes!`,
    codeSnippet: `// Never replicate PII/secrets into Elasticsearch read projections!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can a **Command** in CQRS return data (like the newly generated `orderId`)?',
    answerMarkdown: `### Pragmatic CQRS Says YES!

Pure academic CQS says commands return \`void\`, **but** in real REST APIs returning \`201 Created\` with \`{ id, status }\` (so the client knows where to navigate or poll!) is universally recommended!`,
    codeSnippet: `// Pragmatic REST CQRS: return minimal { orderId, status } on POST!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **API Composition** alternative to CQRS?',
    answerMarkdown: `### Live Fan-Out vs Pre-Built View

- **API Composition**: Gateway calls 3 services live on every \`GET\` — **always fresh**, zero duplicated storage, **but** higher latency & fails if 1 service is down!
- **CQRS Projection**: Pre-builds flat view from Kafka events — **ultra-fast & resilient**, **but** slightly stale (eventual)!`,
    codeSnippet: `// Simple & low QPS -> API Composition | Heavy joins / high QPS -> CQRS!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS'],
  }),
  q({
    questionId: 'MS-CQRS-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In CQRS, which database should enforce business rules like **unique email** or **sufficient account balance**?',
    options: [
      { id: 'A', text: 'The eventually consistent Read/Query database' },
      { id: 'B', text: 'The authoritative Write/Command database' },
      { id: 'C', text: 'Browser localStorage' },
      { id: 'D', text: 'The Elasticsearch search index' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Write Side = Single Source of Truth!

The Read side may lag by milliseconds/seconds, so validating invariants against it creates race conditions. Always validate on the **Write/Command DB**!`,
    codeSnippet: `// Write DB = truth & rules | Read DB = speed & shape!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'MCQ'],
  }),
  q({
    questionId: 'MS-CQRS-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your e-commerce search page executes slow `LIKE \'%laptop%\'` queries against the live Postgres `products` table, slowing down checkout writes! Apply CQRS.',
    answerMarkdown: `### Split Writes (Postgres) From Search Reads (Elasticsearch)!

- **Write side**: Admin edits products in Postgres (+ Outbox event \`ProductUpdated\`).
- **Read side**: Consumer updates **Elasticsearch / OpenSearch** index -> typo-tolerant, sub-20ms full-text search with **zero load** on Postgres!`,
    codeSnippet: `Postgres (writes) -> Outbox/CDC -> Kafka -> Elasticsearch (fast search reads!)`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user submits `POST /posts`, redirects instantly to `/posts/{id}`, and sees a **`404`** because the CQRS read DB lags by 300ms! How do you fix the UX?',
    answerMarkdown: `### Return Created Snapshot + Optimistic Client State!

1. Return the created post JSON from \`POST /posts\`.
2. Update the React cache immediately so the user sees their post instantaneously!
3. Add a brief fallback/retry on \`GET /posts/{id}\` if someone shares the link 100ms later.`,
    codeSnippet: `// Zero perceived lag even with 300ms eventual consistency!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer checks `if (readElasticRepo.existsByEmail(email))` inside `RegisterUserCommandHandler`, and two duplicate accounts get created! Why?',
    answerMarkdown: `### Checking Invariant Against Lagging Read Model!

Both requests hit the stale Elasticsearch index simultaneously before either indexed! Always enforce \`UNIQUE(email)\` on the **Write Postgres DB**!`,
    codeSnippet: `// Enforce UNIQUE(email) in Postgres Write DB — catch duplicate key exception!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `order_summary_view` projection needs **3 brand-new columns** (`courierName`, `deliveredAt`, `rating`). How do you add them without downtime?',
    answerMarkdown: `### Blue/Green Projection Rebuild!

1. Create \`order_summary_view_v2\` with the new columns.
2. Backfill/replay events into \`v2\`.
3. Keep live events feeding both \`v1\` and \`v2\`.
4. Switch Query API to read from \`v2\`, then drop \`v1\`!`,
    codeSnippet: `// Projections are disposable & rebuildable — treat them like smart caches!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A 5-person team wants full distributed CQRS + Event Sourcing + Kafka + Elasticsearch for a simple **internal leave-tracker app** (200 employees). Good idea?',
    answerMarkdown: `### Massive Over-Engineering!

Use **Level 1 CQRS** (clean separate Command/Query classes on **one single PostgreSQL DB**)! It handles 200 employees with 100x less ops cost and zero eventual consistency bugs!`,
    codeSnippet: `// Match complexity to real scale — simple CRUD does NOT need Kafka + ES!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `GET /my-orders` screen must display fields from `Order`, `Product`, `Payment`, and `Shipment` — calling all 4 services live takes 600ms and fails if `Shipment` is down. How does CQRS fix it?',
    answerMarkdown: `### Denormalized Read View!

Subscribe one **\`OrderHistoryView\`** projection to events from all 4 services -> \`GET /my-orders\` reads **1 flat row** in **5ms** and stays **100% UP** even if \`ShipmentService\` is temporarily offline!`,
    codeSnippet: `// 4 live HTTP calls (600ms, fragile) -> 1 flat DB read (5ms, resilient!)`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: During a Kafka replay, your CQRS projector crashes halfway and re-processes 1,000 events — doubling all revenue totals in `daily_sales_view`! Fix?',
    answerMarkdown: `### Make Projections Idempotent!

Track processed \`eventId\`s in a table **in the same transaction** as the projection update — so replaying the same event never double-counts!`,
    codeSnippet: `// Same local tx: INSERT processed_event_id + UPDATE daily_sales_view!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `Command` service is fine at 2 pods, while Black Friday read traffic spikes 40x! How does CQRS help you handle it smoothly?',
    answerMarkdown: `### Independent Auto-Scaling!

HPA scales **only** the stateless \`QueryService\` pods (e.g., 2 -> 40 pods) reading from scaled replicas/caches — keeping write DB load completely flat!`,
    codeSnippet: `// Scale reads 40x without touching the write path!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user deletes a comment, and the Query consumer processes `CommentDeleted` **before** `CommentCreated` due to partition misconfiguration — leaving a **ghost deleted comment** visible forever! Fix?',
    answerMarkdown: `### Partition by Entity Key + Tombstone!

Always key Kafka messages by **\`commentId\`** (so Created precedes Deleted), AND store a \`deleted = true\` tombstone row if a delete ever arrives first so a late \`Created\` event won't resurrect it!`,
    codeSnippet: `// Key by entityId + ignore Created if tombstone(deleted=true) already exists!`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
  q({
    questionId: 'MS-CQRS-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How do you alert on a broken CQRS projection silently stopping updates?',
    answerMarkdown: `### Monitor Consumer Lag + Last-Updated Timestamp!

Alert if **\`kafka_consumer_lag\`** grows continuously or if **\`max(updated_at)\`** in the read projection falls behind the write DB by more than your SLA (e.g., 30 seconds)!`,
    codeSnippet: `// Alert: projection_lag_seconds > 30s`,
    codeLang: 'text',
    tags: ['Microservices', 'CQRS', 'Scenario'],
  }),
];
