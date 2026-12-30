import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-MVM-30';
const CONCEPT = 'microservices.architecture-and-communication.monolithic-vs-microservices';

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
    tags: ['Microservices', 'Architecture', 'Monolith'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const MONOLITHIC_VS_MICROSERVICES_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-MVM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Monolithic Architecture**, and what is a **Microservices Architecture**?',
    answerMarkdown: `### Food-Court vs One-Big-Kitchen Analogy

- **🟢 Monolith (One Big Kitchen)**: Everything — Users, Orders, Payments, Inventory, Notifications — lives inside **ONE** codebase, **ONE** deployable JAR/WAR, and usually **ONE** shared database.
- **🔵 Microservices (Food Court)**: Each business capability is its own **small, independent service** with its **own codebase, deployment pipeline, and database**. They talk over the network (HTTP/gRPC/Kafka).

\`\`\`text
MONOLITH (1 deployable)              MICROSERVICES (many deployables)
+---------------------------+        +----------+  +----------+  +-----------+
|  Users | Orders | Payment |        |  Users   |  |  Orders  |  |  Payment  |
+---------------------------+        |  [DB 1]  |  |  [DB 2]  |  |  [DB 3]   |
|        [Single DB]        |        +----------+  +----------+  +-----------+
+---------------------------+             \\--- REST / gRPC / Kafka ---/
\`\`\``,
    codeSnippet: `// Monolith: in-memory Java method call (nanoseconds, ACID tx)
paymentService.charge(order);

// Microservices: network call over HTTP/gRPC/Kafka (milliseconds, can fail!)
paymentClient.charge(order);`,
    codeLang: 'java',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the core differences between Monolithic and Microservices architectures?',
    answerMarkdown: `### Side-by-Side Comparison

| Dimension | 🟢 Monolith | 🔵 Microservices |
|---|---|---|
| **Deployment** | Single JAR (all-or-nothing) | Independent deploy per service |
| **Scaling** | Scale the **whole** app | Scale **only** the busy service |
| **Database** | Usually 1 shared DB | **Database per service** |
| **Latency** | In-memory calls (~ns) | Network calls (~ms + retries) |
| **Transactions** | Easy ACID \`@Transactional\` | Complex (Saga / Outbox / Eventual) |
| **Failure blast radius** | One memory leak crashes all | Isolated (with Circuit Breaker) |
| **Team & Ops overhead** | Simple! | High (K8s, tracing, CI/CD, gateways) |`,
    codeSnippet: `Rule of thumb:
  Small team / unclear domain -> Start with a MODULAR MONOLITH
  Large teams / independent scaling / clear domains -> Microservices`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Modular Monolith**, and why do architects love it as a starting point?',
    answerMarkdown: `### Best of Both Worlds (Before Splitting!)

A **Modular Monolith** is a **single deployable app** organized into strict, well-isolated domain modules (\`orders\`, \`payments\`, \`users\`).
- Modules communicate only through **public interfaces/events** — never directly touching each other's repositories or DB tables!
- You get **zero network latency, simple ACID transactions, easy debugging** — AND when one module truly needs independent scaling, extracting it into a microservice is painless!`,
    codeSnippet: `com.shop
 ├── users/        (public UserApi interface, private UserRepo)
 ├── orders/       (calls UserApi — NEVER injects UserRepo!)
 └── payments/     (listens to OrderCreatedEvent)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Distributed Monolith** — and why is it the WORST architecture possible?',
    answerMarkdown: `### All the Pain of Microservices, Zero Benefits!

A **Distributed Monolith** is a system split into separate services that are still **tightly coupled**:
- ❌ Deploying Service A forces you to **simultaneously deploy Services B and C**.
- ❌ Services **share the exact same database tables**.
- ❌ One request chains synchronously through \`A -> B -> C -> D -> E\`.

You end up paying **network latency + distributed debugging** while keeping **tightly coupled deployments**!`,
    codeSnippet: `Warning signs of a Distributed Monolith:
  [!] Shared database across services
  [!] "Lockstep releases" (must deploy 4 services together on Friday)
  [!] Circular synchronous REST calls: A -> B -> A`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of the following is the strongest sign that a team has built a **Distributed Monolith**?',
    options: [
      { id: 'A', text: 'Each service has its own PostgreSQL schema' },
      { id: 'B', text: 'Services communicate asynchronously via Kafka' },
      { id: 'C', text: 'Deploying Service A requires simultaneously redeploying Services B and C' },
      { id: 'D', text: 'Services use different programming languages' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Lockstep Deployments = Tight Coupling

The #1 superpower of microservices is **independent deployability**. If changing Service A forces coordinated redeploys of B and C, you built a distributed monolith!`,
    codeSnippet: `// True microservices -> deploy Service A at 2pm without touching B or C.`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-MVM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When is a **Monolith** actually BETTER than Microservices?',
    answerMarkdown: `### Don't Pay the "Microservices Tax" Early!

Choose a **Monolith** when:
- 🟢 Small team (1–10 developers).
- 🟢 Early-stage startup / MVP where business boundaries change weekly.
- 🟢 Simple domain with predictable load (fits easily on 2–4 app servers).
- 🟢 You don't have mature DevOps (CI/CD, Kubernetes, centralized logging, distributed tracing).`,
    codeSnippet: `// "Monolith First" principle (Martin Fowler):
// Almost every successful microservice system started as a monolith!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Database-per-Service** pattern, and why is it mandatory in true microservices?',
    answerMarkdown: `### Loose Coupling at the Data Layer

Each microservice **owns its own private database** (or at minimum its own isolated schema/credentials). No other service may directly \`SELECT\` or \`JOIN\` its tables!

- ✅ Service A can rename columns, add indexes, or switch Postgres → MongoDB **without breaking anyone**.
- ✅ Fault isolation — a heavy analytics query in Reporting won't lock Orders' DB.
- ⚠️ Trade-off: you can't do cross-service SQL \`JOIN\`s (use API composition, CQRS, or events instead).`,
    codeSnippet: `// ❌ FORBIDDEN: Order Service querying Payment's table directly
SELECT * FROM payment_db.transactions WHERE order_id = 123;

// ✅ RIGHT: Order Service calls Payment Service API or subscribes to PaymentCompleted event`,
    codeLang: 'sql',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Conway\'s Law**, and how does it shape microservices architecture?',
    answerMarkdown: `### Organizations Copy Their Communication Structure

> *"Organizations design systems that mirror their own communication structures."*

If you have 3 squads (**Checkout**, **Shipping**, **Billing**) owning separate APIs end-to-end, microservices fit naturally. If you have **horizontal silo teams** (UI team, Backend team, DBA team), splitting into microservices creates endless handoff bottlenecks!`,
    codeSnippet: `Inverse Conway Maneuver:
  Design small cross-functional teams FIRST (e.g., Order Team owns API + DB + UI)
  -> Service boundaries stay clean and autonomous!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **independent scaling**, and how does it save money in microservices?',
    answerMarkdown: `### Scale Only the Hot Bottleneck

In an e-commerce app during Black Friday:
- **Product Search**: **100,000 req/s** 🔥
- **Checkout/Orders**: **5,000 req/s**
- **Admin Reports**: **10 req/s**

- **Monolith**: Must run 50 huge copies of **everything** (including Admin Reports!) — wasting RAM & licenses.
- **Microservices**: Run **50 pods of Search**, **8 pods of Orders**, and **1 pod of Admin**!`,
    codeSnippet: `Monolith scaling:      [All-in-One] x 50 pods  (expensive!)
Microservices scaling: [Search] x 50 | [Orders] x 8 | [Admin] x 1  (lean!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Fault Isolation** (blast radius) in Monolith vs Microservices?',
    answerMarkdown: `### Containing Explosions

- **Monolith**: A single infinite loop or \`OutOfMemoryError\` inside the PDF Invoice Generator crashes **Login, Search, and Checkout** too!
- **Microservices**: If the Invoice Service runs out of memory, **Users can still browse and place orders** — invoices simply queue up and process once the Invoice pod restarts!`,
    codeSnippet: `// Blast radius check:
// Monolith:      [Invoice OOM] ---> 💥 ENTIRE SITE DOWN
// Microservices: [Invoice OOM] ---> ⚠️ Only PDF download delayed; Checkout stays 🟢 UP`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Fallacies of Distributed Computing** (the top traps developers forget when leaving a monolith)?',
    answerMarkdown: `### The Network Will Betray You!

When moving from in-memory calls to network calls, **never assume**:
1. The network is **reliable** (packets drop, pods restart!).
2. Latency is **zero** (1 in-memory call = ~10ns; 1 HTTP call = ~5–50ms!).
3. Bandwidth is **infinite**.
4. The network is **secure** (always use TLS/mTLS + auth).
5. The topology never changes (pods scale/die with new IPs constantly!).`,
    codeSnippet: `// Every remote call MUST plan for:
// 1. Timeout  2. Retry (with backoff)  3. Circuit Breaker  4. Fallback  5. Idempotency`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Strangler Fig Pattern** for migrating a Monolith to Microservices safely?',
    answerMarkdown: `### Incremental Replacement (Zero Big-Bang Rewrite!)

Named after fig trees that gradually grow around a host tree:
1. Put an **API Gateway / Reverse Proxy** in front of the monolith.
2. Build **one** new microservice (e.g., \`Notifications\`).
3. Route \`/notifications/**\` traffic to the new service; everything else still goes to the monolith!
4. Repeat feature by feature until the monolith shrinks away!

\`\`\`text
Client -> [API Gateway]
            ├── /api/notifications/**  ---> 🔵 New Notification Service
            └── /api/**                ---> 🟢 Legacy Monolith (shrinking!)
\`\`\``,
    codeSnippet: `spring:
  cloud:
    gateway:
      routes:
        - id: notifications-new
          uri: lb://notification-service
          predicates:
            - Path=/api/notifications/**
        - id: monolith-fallback
          uri: http://legacy-monolith:8080
          predicates:
            - Path=/api/**`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Polyglot Persistence** and **Polyglot Programming** in microservices?',
    answerMarkdown: `### Right Tool for Each Job

- **Polyglot Persistence**: Each service picks the **best database** for its access pattern:
  - Orders/Payments -> **PostgreSQL** (ACID relational)
  - Product Catalog -> **Elasticsearch** (full-text search)
  - Cart/Sessions -> **Redis** (sub-ms KV)
  - Clickstream/Logs -> **Cassandra / ClickHouse** (high write throughput)
- **Polyglot Programming**: Recommendation service in Python (ML), high-throughput APIs in Java/Go — though standardize thoughtfully so ops stays manageable!`,
    codeSnippet: `// Match storage to workload:
// Ledger/Payments -> Postgres | Search -> Elasticsearch | Cart -> Redis`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **observability** differ between a Monolith and Microservices?',
    answerMarkdown: `### One Log File vs 40 Pods!

- **Monolith**: One stack trace in one log file tells the entire story.
- **Microservices**: One user request might hop across **8 services**. Without the **3 Pillars of Observability**, debugging is blind guessing:
  1. **Logs** (centralized JSON logs: ELK / Loki)
  2. **Metrics** (Prometheus + Grafana: latency, error rate, saturation)
  3. **Traces** (OpenTelemetry + Jaeger/Tempo: follow one \`traceId\` across all 8 services!)`,
    codeSnippet: `// Every request carries the same traceId across ALL services:
// Gateway [traceId=a9f2] -> Order [traceId=a9f2] -> Payment [traceId=a9f2] -> Kafka`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Two-Pizza Team** rule for microservices sizing?',
    answerMarkdown: `### Organizational Ownership

A team should be small enough to be fed by **two large pizzas** (~6–10 people), owning their microservices end-to-end (**"You build it, you run it"** — code, tests, CI/CD, on-call, and DB).`,
    codeSnippet: `Small team (6-10) -> full ownership -> fast deploys -> less coordination overhead`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **testing** become harder in Microservices compared to a Monolith?',
    answerMarkdown: `### Pyramid Shifts Toward Contract & Integration Tests

- **Monolith**: One \`@SpringBootTest\` tests the whole flow end-to-end in seconds.
- **Microservices**: Running 20 services locally is painful! Rely on:
  - Fast **unit tests** inside each service.
  - **Testcontainers** for real Postgres/Kafka/Redis integration tests.
  - **Contract tests** (e.g., **Pact** / Spring Cloud Contract) so Service A never silently breaks Service B's JSON schema!`,
    codeSnippet: `// Contract testing prevents breaking changes WITHOUT spinning up 20 services!
// Consumer (Order) defines expected JSON contract -> Provider (Payment) verifies it in CI`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Zero-Downtime / Canary Deployment**, and why is it safer in microservices?',
    answerMarkdown: `### Ship Tiny Changes to 5% of Traffic First

Deploying one small microservice carries far less risk than shipping a 500k-line monolith:
- **Rolling Update**: Replace pods one by one.
- **Blue-Green**: Switch traffic from old cluster (Blue) to new (Green) instantly.
- **Canary**: Route **5%** of traffic to v2, watch error rate/latency, then roll out to 100%!`,
    codeSnippet: `Canary rollout:
  v1 (stable)  <--- 95% traffic
  v2 (new)     <---  5% traffic  (if error rate spikes -> instant rollback!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Shared Library** trap in microservices?',
    answerMarkdown: `### Don't Share Domain Logic in a Common JAR!

Sharing **technical utilities** (logging format, correlation-ID filter, JWT parser) is fine.
Sharing **domain entities / business rules** in \`company-common.jar\` forces **every service to recompile and redeploy together** whenever a field changes — turning your architecture into a distributed monolith!`,
    codeSnippet: `// ✅ OK to share:  logging-starter, tracing-autoconfig, jwt-validator
// ❌ AVOID sharing: OrderEntity.java, shared-business-rules.jar`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **data duplication vs cross-service joins** in microservices?',
    answerMarkdown: `### Trading Disk Space for Autonomy

In a monolith, you write one SQL \`JOIN\` across \`orders\` and \`users\`.
In microservices, **Order Service** cannot join \`user_db.users\`. Instead, it keeps a small **read-only copy** (e.g., \`customerId\`, \`customerName\`, \`customerEmail\`) updated via \`UserUpdated\` Kafka events — or fetches it via API composition!`,
    codeSnippet: `// Order Service stores snapshot/projection of minimal user info:
// orders table: (id, total, status, customer_id, customer_name_snapshot)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which migration strategy replaces a legacy monolith incrementally by routing one feature at a time through an API Gateway?',
    options: [
      { id: 'A', text: 'Big-Bang Rewrite' },
      { id: 'B', text: 'Strangler Fig Pattern' },
      { id: 'C', text: 'Two-Phase Commit' },
      { id: 'D', text: 'Bulkhead Pattern' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Strangler Fig Pattern

You keep the legacy monolith running in production and gradually route specific paths (\`/api/payments/**\`, \`/api/notifications/**\`) to new microservices — dramatically lowering migration risk!`,
    codeSnippet: `// Never do a risky 18-month Big-Bang Rewrite when Strangler Fig works incrementally!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-MVM-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A 4-person startup building an MVP wants to launch 18 microservices on Kubernetes on day one. What would you advise as a senior architect?',
    answerMarkdown: `### Strongly Recommend a **Modular Monolith** First!

With 4 developers, 18 microservices means:
- 18 CI/CD pipelines, 18 repos/configs, 18 dashboards, distributed debugging — spending **70% of time on infra instead of product features**!
- Business boundaries aren't proven yet — you'll guess wrong and refactor constantly across network boundaries.

**Plan:** Build a clean **Modular Monolith** with strict package boundaries, one Postgres DB (separate schemas if desired), and extract a microservice **only** when a specific module demands independent scaling or team autonomy.`,
    codeSnippet: `Day 1 (4 devs):   1 Modular Monolith -> ship features 5x faster!
Year 2 (40 devs): Extract Search, Payments, Notifications when metrics demand it.`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your company split a monolith into 12 microservices, but every sprint still requires a "coordinated release window" where all 12 services deploy together. How do you diagnose and fix this?',
    answerMarkdown: `### You Built a Distributed Monolith!

**Root causes to audit:**
1. **Shared database** tables modified by multiple services.
2. **Breaking API changes** without backward-compatible versioning.
3. **Shared domain JAR** forcing lockstep rebuilds.

**Fix plan:** Enforce **expand-and-contract** API/schema evolution, stop cross-service DB access, add **contract tests (Pact)**, and assign clear single-service ownership.`,
    codeSnippet: `// Expand & Contract (backward-compatible API evolution):
// 1. Add new field alongside old field
// 2. Migrate consumers gradually
// 3. Remove old field only when traffic hits 0`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: During a monolith-to-microservices migration using Strangler Fig, both the legacy monolith and the new `OrderService` need consistent access to order data during the transition. How do you handle the database?',
    answerMarkdown: `### Dual-Write Trap vs CDC / Shared-Temporarily

1. **Avoid naive dual-writes** from application code (one write succeeds, the other fails -> silent drift!).
2. **Better option A (Sync via CDC)**: Use **Debezium** reading the monolith's binlog/WAL to stream changes into the new service's DB cleanly until cutover!
3. **Better option B (Proxy route)**: Make the **new service** the single source of truth via API, and have the monolith call it temporarily.`,
    codeSnippet: `Legacy DB --(WAL/Binlog)--> Debezium CDC --> Kafka --> New OrderService DB
(Zero dual-write bugs during Strangler Fig migration!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An e-commerce monolith has a **PDF Invoice Generator** that occasionally spikes CPU to 100% and OOM-crashes the entire app, taking Checkout down too. Which single service should you extract first?',
    answerMarkdown: `### Extract the Noisy / Resource-Heavy Neighbor First!

**PDF Invoice Generator** is the #1 extraction candidate because it has:
- Completely different resource profile (CPU/RAM spikes).
- Low coupling — just listens to \`OrderCompleted\` event asynchronously!
- Zero need for synchronous blocking during checkout.

Moving it out isolates failures immediately so Checkout stays 🟢 99.99% up!`,
    codeSnippet: `Checkout -> publishes OrderCompleted -> Kafka -> [PDF Invoice Service (isolated CPU/RAM)]`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: After migrating from a monolith to microservices, your `GET /order-details` API latency jumped from **15ms to 420ms** even though DB queries are still fast! Why?',
    answerMarkdown: `### Chatty Synchronous Call Chains + Serialization Overhead

A single monolith method that ran 5 in-memory calls (15ms total) became **12 sequential HTTP calls** across services (\`12 * 30ms + TLS + JSON = 420ms\`)!

### Fixes
1. Run independent calls **in parallel** (\`CompletableFuture\` / \`WebClient.zip\`).
2. Use **gRPC** for internal low-latency calls.
3. Cache / pre-aggregate read views with **CQRS** or events!`,
    codeSnippet: `// ❌ Sequential: 100ms + 120ms + 80ms = 300ms
// ✅ Parallel:   max(100ms, 120ms, 80ms) = 120ms!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your team wants to rename a column `user_phone` to `mobile_number` in a monolith vs in microservices. Walk through the difference.',
    answerMarkdown: `### Safe Evolution

- **Monolith**: Find usages in IDE -> refactor code + migration -> deploy.
- **Microservices**: You **can't** break external API consumers immediately! Keep \`user_phone\` in the JSON response **and** add \`mobile_number\` (Expand), notify consumers to migrate, verify metrics hit zero on the old field, then remove it (Contract).`,
    codeSnippet: `// Expand phase JSON response (backward compatible):
{ "id": 10, "user_phone": "+91-99999", "mobile_number": "+91-99999" }`,
    codeLang: 'json',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two microservices (`Order` and `Inventory`) need to keep stock counts accurate when a user buys an item. In a monolith you used `@Transactional`. What replaces it in microservices?',
    answerMarkdown: `### Saga Pattern + Eventual Consistency

You **cannot** use a single DB \`@Transactional\` across two separate databases!
Instead, use a **Saga** (orchestrated or choreographed):
1. Order created as \`PENDING\`.
2. Inventory reserves stock -> emits \`StockReserved\` (or \`StockFailed\`).
3. If payment fails later -> compensating event \`ReleaseStock\` restores stock!`,
    codeSnippet: `Order(PENDING) -> ReserveStock -> ChargePayment -> Order(CONFIRMED)
                      \\--(if payment fails)--> ReleaseStock -> Order(CANCELLED)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-028',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A legacy monolith has 150 tables and zero tests. Management wants it moved to microservices with **zero feature freeze**. How do you pitch a realistic roadmap?',
    answerMarkdown: `### 4-Phase Low-Risk Roadmap

1. **Stabilize**: Add high-level **API characterization tests** + observability (logs/metrics/tracing) to the monolith.
2. **Modularize**: Untangle internal package boundaries inside the monolith first (create a Modular Monolith).
3. **Gateway + Strangler Fig**: Extract **1** high-value, loosely coupled edge service first (e.g., Notifications or Search) to prove CI/CD & K8s pipelines.
4. **Iterate**: Extract only high-change or high-scale domains next — leaving stable, low-traffic modules inside the monolith!`,
    codeSnippet: `Goal: Better business velocity & reliability — NOT "zero monolith left"!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A new engineer joins your team and complains that a single customer bug now takes **4 hours** to trace instead of 10 minutes in the monolith. What tooling is missing?',
    answerMarkdown: `### Distributed Tracing & Correlation IDs

Without propagating a single **\`traceId\` / \`X-Correlation-Id\`** header across API Gateway, REST calls, Kafka headers, and structured JSON logs, engineers must manually grep 15 separate pod logs!

Add **Micrometer Tracing / OpenTelemetry** + **Grafana Loki / Tempo** (or ELK + Jaeger) so one click shows the entire request waterfall!`,
    codeSnippet: `// Spring Boot 3 structured log pattern with traceId & spanId:
logging:
  pattern:
    level: "%5p [trace=%X{traceId:-},span=%X{spanId:-}]"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Should **every** service in a microservices architecture be tiny ("nanoservice" — 100 lines of code, 1 endpoint)? What goes wrong if services are too small?',
    answerMarkdown: `### Avoid Nanoservices!

Right-sized microservices match a **coherent business capability** (Bounded Context), **not** a single table or endpoint!
If you split too finely:
- ❌ Excessive network hops & latency.
- ❌ Too many repos/pipelines/alerts to operate.
- ❌ Constant cross-service refactoring whenever one rule changes.`,
    codeSnippet: `// ❌ Too small (nanoservice): GetUserEmailService, SaveUserAddressService
// ✅ Right-sized:             UserProfileService, OrderService, PaymentService`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
];
