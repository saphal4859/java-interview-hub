import type { Question } from '../types.js';

const TS = '2026-12-30T13:00:00.000Z';
const BATCH = 'MS-MVM-30-V3';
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
    hint: 'Compare one deployable application against multiple independent services.',
    mentalModel:
      'A monolith puts the entire application into one deployable unit and usually one database, which keeps early development simple. Microservices split it into smaller, independently deployable services organized around business capabilities, each owning its own database.',
    question: 'What is a **Monolithic Architecture**, and what is a **Microservices Architecture**?',
    answerMarkdown: `A **monolith** packages all features—users, orders, payments, notifications—into a single deployable application (one JAR/WAR) sharing one process and usually one database. Calls between modules are plain in-memory method calls, so development, debugging, and local transactions are straightforward.

**Microservices** split the same system into small, independent applications aligned with business capabilities. Each service has its own codebase, deployment pipeline, and database, and services communicate over the network using HTTP, gRPC, or messaging.

\`\`\`text
Monolith (1 deployable)            Microservices (many deployables)
+-------------------------+        +--------+  +--------+  +---------+
| Users | Orders | Pay    |        | Users  |  | Orders |  | Payment |
+-------------------------+        +--------+  +--------+  +---------+
|     [Single DB]         |            |           |            |
+-------------------------+        [Users DB]  [Orders DB]  [Pay DB]
\`\`\`

We use microservices when teams grow large or individual parts need independent scaling, deployments, or fault isolation—not simply because they are newer.`,
    codeSnippet: `// Monolith: in-memory call (nanoseconds, shares @Transactional)
paymentService.charge(order);

// Microservices: network call (milliseconds, can fail or time out)
paymentClient.charge(order);`,
    codeLang: 'java',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Compare deployment, scaling, databases, latency, transactions, failure impact, and operational cost.',
    mentalModel:
      'Monoliths optimize for simplicity, fast in-memory calls, and ACID transactions. Microservices optimize for independent deployments, targeted scaling, and fault isolation at the cost of distributed-systems complexity.',
    question: 'What are the core differences between Monolithic and Microservices architectures?',
    answerMarkdown: `The main trade-off is **simplicity** versus **independence at scale**.

| Aspect | Monolith | Microservices |
|---|---|---|
| **Deployment** | One deployable; small change redeploys everything | Deploy each service independently |
| **Scaling** | Must scale the whole application together | Scale only the busy service |
| **Database** | Usually one shared database | One private database per service |
| **Communication** | In-memory calls (nanoseconds) | Network calls via REST, gRPC, or Kafka (ms) |
| **Transactions** | Single local ACID \`@Transactional\` | Sagas, Outbox, eventual consistency |
| **Failure impact** | One crash or OOM can take down everything | Contained to that service if protected |
| **Operational cost** | Low (one build, one log stream) | High (CI/CD, K8s, tracing, gateways) |

In practice, monoliths are faster for small teams building new products, while microservices pay off when independent teams and workloads outgrow a single codebase.`,
    codeSnippet: `// Small team, evolving domain  -> Monolith
// Large teams, uneven load     -> Microservices`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'One deployable JAR, but strict internal walls between business modules.',
    mentalModel:
      'A modular monolith keeps a single deployment and database while enforcing strict module boundaries inside the code. Modules interact only through public interfaces or events, giving you low overhead today and an easy extraction path later.',
    question: 'What is a **Modular Monolith**, and why do architects love it as a starting point?',
    answerMarkdown: `A **modular monolith** is a single Spring Boot application organized into well-isolated business modules such as \`users\`, \`orders\`, and \`payments\`.

Each module exposes only a small public interface (or publishes internal events) and keeps its entities and repositories private. Tools like **ArchUnit** or **Spring Modulith** enforce these rules automatically in tests.

It works well as a starting point because you keep fast in-memory calls, simple ACID transactions, and one deployment—and if one module later needs its own scale or team, you already have a clean boundary to extract into a microservice.`,
    codeSnippet: `// Allowed: orders calls users' public interface
class OrderService {
    private final UserApi userApi;
}

// Blocked by ArchUnit / Spring Modulith
class OrderService {
    private final UserRepository userRepo; // breaks boundary
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Separate deployments on paper, but tightly coupled in reality.',
    mentalModel:
      'A distributed monolith consists of separately deployed services that are still tightly coupled through shared databases, shared domain JARs, or lockstep releases—combining the complexity of microservices with the rigidity of a monolith.',
    question: 'What is a **Distributed Monolith** — and why is it the WORST architecture possible?',
    answerMarkdown: `A **distributed monolith** happens when a system is split into multiple deployed services, yet they cannot change, deploy, or run independently.

Common signs include:
- Deploying Service A forces you to redeploy Services B and C at the same time (lockstep releases).
- Multiple services read and write the exact same database tables.
- A shared \`common-domain.jar\` forces every service to upgrade together.
- Services call each other in long synchronous chains or cycles (\`A -> B -> A\`).

It is considered the worst outcome because you pay the full **network latency and operational cost** of microservices without gaining **independent deployability or fault isolation**.`,
    codeSnippet: `// Sign of a distributed monolith:
// Changing 1 field in common-models.jar forces rebuilding & deploying 6 services together`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Which option breaks independent deployability?',
    mentalModel:
      'Independent deployability is the defining test of microservices. Requiring simultaneous redeploys of other services signals tight coupling typical of a distributed monolith.',
    question: 'Which of the following is the strongest sign that a team has built a **Distributed Monolith**?',
    options: [
      { id: 'A', text: 'Each service has its own PostgreSQL schema' },
      { id: 'B', text: 'Services communicate asynchronously via Kafka' },
      { id: 'C', text: 'Deploying Service A requires simultaneously redeploying Services B and C' },
      { id: 'D', text: 'Services use different programming languages' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `**Correct answer: C.**

The main promise of microservices is deploying one service independently without coordinating with other teams. Lockstep releases prove hidden tight coupling between services.

Separate schemas (A), async Kafka messaging (B), and multiple languages (D) are all normal practices in healthy microservices.`,
    codeSnippet: `// Litmus test: Can Team A deploy at 2 PM without coordinating with Team B?`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-MVM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Consider team size, product stage, scale, and DevOps readiness.',
    mentalModel:
      'A monolith is usually better when the team is small, business requirements are changing quickly, scale is modest, or you lack mature DevOps tooling for distributed systems.',
    question: 'When is a **Monolith** actually BETTER than Microservices?',
    answerMarkdown: `A monolith is the stronger choice when:
- **The team is small** (roughly 1–10 developers) and can easily coordinate in one repository.
- **The domain is still evolving** (MVPs/startups), where refactoring code in one project is far faster than changing network contracts.
- **Load is predictable and modest**—a single well-tuned app with PostgreSQL handles thousands of requests per second comfortably.
- **DevOps maturity is limited**, since microservices require automated CI/CD, container orchestration, centralized logging, metrics, and tracing from day one.

Starting with a monolith avoids spending engineering time on infrastructure before the product actually needs it.`,
    codeSnippet: `// Refactoring a boundary in a monolith: rename package (minutes)
// Refactoring across microservices:     new API, contract tests, dual deploy (days)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'No service should directly query or join another service’s database tables.',
    mentalModel:
      'Database-per-service means each microservice exclusively owns its data and schema. Other services access that data only through public APIs or events, preserving schema autonomy, fault isolation, and storage flexibility.',
    question: 'What is the **Database-per-Service** pattern, and why is it mandatory in true microservices?',
    answerMarkdown: `In **database-per-service**, each microservice owns its private database (or at minimum its own isolated schema with separate credentials). Other services cannot directly \`SELECT\`, \`JOIN\`, or modify its tables.

This is required for three reasons:
1. **Independent schema changes:** \`OrderService\` can rename columns or add indexes without breaking \`PaymentService\`.
2. **Fault isolation:** A heavy reporting query cannot lock or slow down checkout tables.
3. **Storage freedom:** One service can use PostgreSQL while another uses Elasticsearch or Redis.

The trade-off is losing cross-service SQL joins, which you replace with API calls, CQRS read views, or small event-synced data snapshots.`,
    codeSnippet: `-- Avoid: OrderService reading PaymentService's database directly
SELECT * FROM payment_db.payments WHERE order_id = 42;

-- Prefer: OrderService keeps payment_status updated via PaymentCompleted event
SELECT id, payment_status FROM orders WHERE id = 42;`,
    codeLang: 'sql',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Software architecture tends to mirror the company org chart.',
    mentalModel:
      'Conway’s Law states that systems end up mirroring the communication structure of the teams building them. Organizing small cross-functional teams around business domains naturally produces cleaner microservice boundaries.',
    question: 'What is **Conway\'s Law**, and how does it shape microservices architecture?',
    answerMarkdown: `**Conway's Law** states that organizations design systems that mirror their communication structures.

If a company is split into horizontal silos (UI team, backend team, DBA team), every feature requires handoffs across all three teams, naturally pushing the design toward tightly coupled layers.

The **Inverse Conway Maneuver** flips this: organize small, vertical teams around business domains—for example, a Checkout team that owns its UI, API, database, and on-call alerts. Service boundaries then align cleanly with team ownership.`,
    codeSnippet: `Siloed teams:   [UI Team] -> [Backend Team] -> [DBA Team]  (slow handoffs)
Domain teams:   [Checkout: UI+API+DB]  [Payments: UI+API+DB]`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Only scale the service experiencing the traffic spike.',
    mentalModel:
      'Microservices allow scaling each service independently based on its actual traffic and hardware needs instead of replicating the entire application like a monolith.',
    question: 'What is **independent scaling**, and how does it save money in microservices?',
    answerMarkdown: `Different features rarely share the same load. During a flash sale, **Product Search** might receive 100,000 req/s, **Checkout** 5,000 req/s, and **Admin Reports** 10 req/s.

In a monolith, scaling to handle Search forces you to run 50 full copies of Checkout and Admin Reports too. With microservices, you run 50 pods of Search, 8 of Orders, and 1 of Admin—and you can even place ML or PDF services on specialized CPU/memory node types.`,
    codeSnippet: `Monolith:      [Search + Orders + Admin] x 50 pods
Microservices: [Search] x 50 | [Orders] x 8 | [Admin] x 1`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Contain crashes to one service instead of taking the whole platform down.',
    mentalModel:
      'Fault isolation limits the blast radius of a bug or memory leak to a single service. To actually achieve it, synchronous calls must still be protected with timeouts, circuit breakers, and bulkheads.',
    question: 'What is **Fault Isolation** (blast radius) in Monolith vs Microservices?',
    answerMarkdown: `In a monolith, all modules share one JVM process. An \`OutOfMemoryError\` or infinite loop in an invoice PDF generator can crash the entire process—taking login, search, and checkout down with it.

In microservices, running \`InvoicePdfService\` separately contains the crash. Customers keep placing orders while invoices wait safely in a queue until the pod restarts.

One catch: fault isolation is **not automatic**. If checkout calls a failing service synchronously without timeouts or a circuit breaker, threads still back up and cascade the outage.`,
    codeSnippet: `@CircuitBreaker(name = "recommendations", fallbackMethod = "trendingFallback")
public List<ProductDto> getRecommendations(Long userId) {
    return recClient.fetchForUser(userId);
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think distributed transactions, network failures, debugging, and ops overhead.',
    mentalModel:
      'Microservices trade code simplicity for distributed-systems complexity: network latency, partial failures, distributed transactions, harder debugging/tracing, and heavier CI/CD and operations.',
    question: 'What are the **biggest challenges of running Microservices in production**?',
    answerMarkdown: `Breaking a monolith into services removes in-process coupling, but introduces hard distributed-systems problems:
- **Partial failures & latency:** Every remote call can time out or fail, so you need timeouts, retries, and circuit breakers.
- **No single DB transaction:** Keeping data consistent across services requires Sagas, Outbox events, and eventual consistency.
- **Debugging & tracing:** A single bug spans multiple logs and services—requiring correlation IDs, centralized logs, and distributed tracing (OpenTelemetry).
- **Operational overhead:** You now run many CI/CD pipelines, configs, deployments, and dashboards instead of one.`,
    codeSnippet: `// Core prod checklist for every service:
// timeouts + circuit breaker + idempotency + structured logs + traceId + health checks`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Put an API Gateway in front of the monolith and migrate one route at a time.',
    mentalModel:
      'The Strangler Fig pattern migrates a monolith incrementally by routing specific paths through an API Gateway to newly extracted microservices while the legacy app handles everything else.',
    question: 'What is the **Strangler Fig Pattern** for migrating a Monolith to Microservices safely?',
    answerMarkdown: `Big-bang rewrites are risky because they halt feature work and often fail during cutover. The **Strangler Fig pattern** replaces the monolith piece by piece:

1. Place an API Gateway or reverse proxy in front of the monolith.
2. Extract one isolated capability (for example, Notifications) into a new service.
3. Route \`/api/notifications/**\` to the new service while all other paths stay on the monolith.
4. Repeat gradually until the monolith shrinks to a manageable core or retires completely.

\`\`\`text
Client -> [API Gateway]
            ├── /api/notifications/** -> New Notification Service
            └── /api/**               -> Legacy Monolith
\`\`\``,
    codeSnippet: `routes:
  - id: notifications-new
    uri: lb://notification-service
    predicates: [Path=/api/notifications/**]
  - id: monolith-fallback
    uri: http://legacy-monolith:8080
    predicates: [Path=/api/**]`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Match each service’s database and language to its actual workload.',
    mentalModel:
      'Polyglot persistence lets each service pick the storage engine that fits its access pattern, while polyglot programming allows different languages per service. Both should be standardized sensibly to keep operations manageable.',
    question: 'What is **Polyglot Persistence** and **Polyglot Programming** in microservices?',
    answerMarkdown: `**Polyglot persistence** means each service uses the database best suited for its workload instead of forcing everything into one engine:
- **PostgreSQL** for ACID transactions like orders and payments.
- **Elasticsearch** for full-text product search.
- **Redis** for low-latency sessions, carts, and rate limiting.

**Polyglot programming** extends this to languages—for example, core APIs in Java and ML ranking in Python. In practice, most teams standardize on 2–3 languages and databases so hiring, monitoring, and on-call support remain manageable.`,
    codeSnippet: `// Practical stack:
// Java (APIs) + Python (ML) | Postgres (ACID) + Redis (cache) + Elasticsearch (search)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One user request crosses many services, so you need Logs, Metrics, and Traces.',
    mentalModel:
      'Microservices require three pillars of observability—centralized structured logs, metrics, and distributed tracing sharing a common traceId—so you can pinpoint which hop failed or slowed down.',
    question: 'How does **observability** differ between a Monolith and Microservices?',
    answerMarkdown: `In a monolith, a single log file and stack trace usually explain what went wrong. In microservices, one request can hop across several services and dozens of pods, so you need all three pillars working together:

- **Centralized logs** (ELK / Loki): Structured JSON logs from every pod collected in one searchable place.
- **Metrics** (Prometheus + Grafana): Request rate, error percentage, and latency percentiles (p95/p99) per service.
- **Distributed tracing** (OpenTelemetry + Jaeger/Tempo): Carries a shared \`traceId\` across HTTP, gRPC, and Kafka so you can see the full request timeline.

\`\`\`text
traceId=a9f2
  Gateway   |-----------------------| 420ms
    Order     |-------------------|   390ms
      Payment   |--------------|      310ms  <- slow hop
\`\`\``,
    codeSnippet: `logging:
  pattern:
    level: "%5p [trace=%X{traceId:-},span=%X{spanId:-}]"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Each piece owns one clear concern: edge routing, instance lookup, and central config.',
    mentalModel:
      'The API Gateway handles external routing, auth, and rate limiting; Service Discovery locates dynamic service instances; Config Server externalizes environment settings across all services.',
    question: 'How do **API Gateway**, **Service Discovery**, and **Config Server** work together in Spring Cloud microservices?',
    answerMarkdown: `These three infrastructure pieces handle the common wiring across services:
1. **API Gateway:** Single entry point for clients—handles routing, JWT auth, CORS, and rate limiting.
2. **Service Discovery (Eureka / CoreDNS):** Tracks live IPs and health so the gateway and services call logical names like \`order-service\`.
3. **Config Server (Spring Cloud Config / K8s ConfigMap):** Stores externalized YAML properties so you can update settings without rebuilding JARs.

\`\`\`text
Client -> [API Gateway] --(lookup)--> [Service Discovery]
                 |                            ^
                 v                            |
          [Order Service] <---(config)--- [Config Server]
\`\`\``,
    codeSnippet: `spring:
  application:
    name: order-service
  config:
    import: optional:configserver:http://config-server:8888`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture', 'Spring Cloud'],
  }),
  q({
    questionId: 'MS-MVM-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Avoid spinning up all 25 services for every test; use Testcontainers and contract tests.',
    mentalModel:
      'Microservices testing relies on fast unit tests, per-service integration tests with Testcontainers, and consumer-driven contract tests like Pact to catch breaking API changes without maintaining brittle full-system environments.',
    question: 'How does **testing** become harder in Microservices compared to a Monolith?',
    answerMarkdown: `In a monolith, a single integration test suite can exercise most flows end to end. In microservices, running 20 services locally or in CI for every pull request is slow, expensive, and flaky.

Teams solve this with layered testing:
- **Unit tests** for core business rules (fast, isolated).
- **Integration tests with Testcontainers** to run a real Postgres, Redis, or Kafka container for that service only.
- **Contract tests (Pact / Spring Cloud Contract)** where consumers define the JSON fields they rely on and providers verify them automatically in CI—catching breaking changes before deployment.
- **A small set of E2E smoke tests** for only the most critical user journeys.`,
    codeSnippet: `// Contract test idea:
// OrderService expects GET /users/1 to include numeric "id" and string "email".
// UserService verifies that contract on every pull request.`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Expose a new version to a small slice of users first before rolling out fully.',
    mentalModel:
      'Independent services make Rolling, Blue-Green, and Canary deployments lower risk. Canary rollouts send a small percentage of live traffic to v2 first so issues can be caught and rolled back quickly.',
    question: 'What is **Zero-Downtime / Canary Deployment**, and why is it safer in microservices?',
    answerMarkdown: `Zero-downtime strategies let you release changes without dropping user requests:
- **Rolling update:** Replaces old pods with new pods gradually (Kubernetes default).
- **Blue-Green:** Runs old (Blue) and new (Green) environments side by side and switches traffic all at once for instant rollback.
- **Canary:** Routes a small slice (e.g., 5%) of live traffic to v2 first, monitors error rates and latency, and ramps up only if healthy.

Because each microservice is small and focused, a bad release affects one narrow area and can be rolled back in seconds instead of reverting an entire monolith.`,
    codeSnippet: `// Canary traffic split:
// v1 (stable): 95%  |  v2 (new): 5%  -> roll back instantly if errors rise`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Share technical utilities like logging or JWT parsing, not domain entities.',
    mentalModel:
      'Sharing domain models or business logic in a common JAR forces lockstep upgrades across services. Limit shared libraries strictly to stable technical utilities like logging, tracing, or JWT helpers.',
    question: 'What is the **Shared Library** trap in microservices?',
    answerMarkdown: `It is tempting to put shared entities, DTOs, and business calculators into a \`company-common.jar\` to avoid duplicating code.

The problem shows up as the system grows: changing one field in the shared library forces every consuming service to bump the version, retest, and redeploy together—recreating a distributed monolith.

A good boundary is: **share technical plumbing** (logging, tracing filters, JWT validators), **duplicate domain models** inside each service.`,
    codeSnippet: `// Safe to share:  logging-starter, tracing-config, jwt-validator
// Avoid sharing:  OrderEntity.java, shared-pricing-rules.jar`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Trade a small amount of duplicated data for autonomy and uptime.',
    mentalModel:
      'Without cross-database SQL joins, services often store small read-only snapshots (such as customerName on an order) synced via domain events—accepting minor duplication for fast local reads and higher availability.',
    question: 'What is **data duplication vs cross-service joins** in microservices?',
    answerMarkdown: `Since each microservice owns its own database, you cannot run a SQL \`JOIN\` between \`orders\` and \`users\`.

There are three common replacements:
- **Local snapshot / event-synced copy:** \`OrderService\` stores \`customerId\` plus a minimal \`customerName\` updated via \`UserUpdated\` events. Reads are a fast local query and keep working even if \`UserService\` is down.
- **API composition:** Call \`UserService\` live at request time (always fresh, but slower and couples availability).
- **CQRS read view:** Build a dedicated query table from events emitted by multiple services.

Small, intentional duplication is normal in microservices—it buys independence and resilience.`,
    codeSnippet: `CREATE TABLE orders (
    id BIGINT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    customer_name_snapshot VARCHAR(120), -- synced via UserUpdated or order-time copy
    total NUMERIC(12,2) NOT NULL
);`,
    codeLang: 'sql',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Gradual feature-by-feature replacement via an API Gateway.',
    mentalModel:
      'The Strangler Fig pattern incrementally moves individual routes from a legacy monolith to new microservices behind an API Gateway.',
    question: 'Which migration strategy replaces a legacy monolith incrementally by routing one feature at a time through an API Gateway?',
    options: [
      { id: 'A', text: 'Big-Bang Rewrite' },
      { id: 'B', text: 'Strangler Fig Pattern' },
      { id: 'C', text: 'Two-Phase Commit' },
      { id: 'D', text: 'Bulkhead Pattern' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Strangler Fig Pattern.**

It lets you extract and validate one capability at a time while keeping the legacy application running safely for the remaining traffic. A big-bang rewrite carries far higher cutover risk, while two-phase commit and bulkhead solve unrelated distributed-systems problems.`,
    codeSnippet: `Gateway -> /notifications/** -> new service
        -> /**               -> legacy monolith`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-MVM-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think about how much time 4 engineers would lose maintaining 18 deployments.',
    mentalModel:
      'Recommend starting with a modular monolith. For a four-person MVP, 18 microservices would spend most of their time on infrastructure and cross-service coordination before domain boundaries or traffic justify splitting.',
    question: 'Scenario: A 4-person startup building an MVP wants to launch 18 microservices on Kubernetes on day one. What would you advise as a senior architect?',
    answerMarkdown: `With four engineers managing 18 services, every developer owns 4–5 deployments, pipelines, dashboards, and network contracts before the product even has stable requirements.

I would recommend starting with a **modular monolith** backed by a single managed PostgreSQL database. Keep modules cleanly separated by domain interfaces (checked with ArchUnit or Spring Modulith), ship the MVP quickly, and extract a service only when a real bottleneck—like independent scaling, compliance isolation, or team growth—justifies the operational cost.`,
    codeSnippet: `Day 1 (4 devs):   1 modular monolith (fast iteration)
Later (30+ devs): extract Search, Payments, Notifications where metrics require it`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Audit for shared databases, shared domain JARs, and breaking API changes.',
    mentalModel:
      'Lockstep releases mean you have a distributed monolith. Identify shared DB tables, shared domain JARs, and breaking API changes, then decouple with expand-and-contract evolution, contract tests, and strict per-service database ownership.',
    question: 'Scenario: Your company split a monolith into 12 microservices, but every sprint still requires a "coordinated release window" where all 12 services deploy together. How do you diagnose and fix this?',
    answerMarkdown: `Coordinated releases point directly to a **distributed monolith**. Check three areas first:
1. **Shared database:** Are multiple services querying or writing the same tables?
2. **Shared domain JAR:** Does changing one common model force all 12 services to rebuild?
3. **Breaking contracts:** Are teams renaming JSON fields or removing fields without backward compatibility?

To fix it, adopt **expand-and-contract** API changes (add new fields alongside old ones before removing old ones), add **Pact contract tests** in CI, and gradually revoke cross-service DB access in favor of APIs or events. Track independent deploys per week to confirm progress.`,
    codeSnippet: `// Expand-and-contract evolution:
// 1. Add new field alongside old   2. Migrate callers   3. Remove old at 0% usage`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Avoid writing to two databases directly from application code.',
    mentalModel:
      'Avoid naive dual-writes during migration because partial failures silently drift the two databases. Use Change Data Capture (like Debezium) to stream committed changes from the legacy DB to the new service DB, verify parity, then switch writes.',
    question: 'Scenario: During a monolith-to-microservices migration using Strangler Fig, both the legacy monolith and the new `OrderService` need consistent access to order data during the transition. How do you handle the database?',
    answerMarkdown: `Avoid having application code write to both databases directly—if one write succeeds and the other times out, the data silently drifts out of sync.

A safer approach is **Change Data Capture (CDC)** with a tool like **Debezium**:
1. Keep the legacy database as the single source of truth for writes.
2. Stream committed changes from its transaction log (WAL/binlog) via Kafka into the new \`OrderService\` database.
3. Compare reads for parity, then switch writes to the new service once confident.`,
    codeSnippet: `Legacy DB (WAL/binlog) -> Debezium CDC -> Kafka -> New OrderService DB`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Pick the component causing outages that also needs no synchronous wait from checkout.',
    mentalModel:
      'Extract the PDF Invoice Generator first because it has bursty CPU/memory usage that crashes revenue-critical checkout, and it naturally runs asynchronously via an OrderCompleted event.',
    question: 'Scenario: An e-commerce monolith has a **PDF Invoice Generator** that occasionally spikes CPU to 100% and OOM-crashes the entire app, taking Checkout down too. Which single service should you extract first?',
    answerMarkdown: `Extract the **PDF Invoice Generator** first. It checks every box for a high-value initial extraction:
- Its resource spikes are actively hurting critical checkout availability.
- It uses a different CPU/memory profile than normal API requests.
- Customers do not need to wait synchronously for PDF rendering to complete an order.

Checkout simply publishes an \`OrderCompleted\` event to a queue/Kafka, and the isolated invoice worker renders and uploads the PDF asynchronously—retrying automatically if a pod crashes.`,
    codeSnippet: `Checkout -> OrderCompleted event -> Kafka/SQS -> InvoicePdfService (isolated pods)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Sequential HTTP hops add up RTT, TLS, and JSON serialization overhead.',
    mentalModel:
      'The extra latency usually comes from sequential HTTP call chains. Parallelize independent calls, eliminate HTTP N+1 loops with batch endpoints, cache hot data, or serve reads from a pre-built CQRS projection.',
    question: 'Scenario: After migrating from a monolith to microservices, your `GET /order-details` API latency jumped from **15ms to 420ms** even though DB queries are still fast! Why?',
    answerMarkdown: `In a monolith, calling user, payment, and shipping logic happens in memory in microseconds. Across microservices, 10–12 sequential HTTP calls each add network round-trip time, TLS, and JSON serialization—easily turning 15 ms into 420 ms.

Fix it in order of simplicity:
1. Run independent calls **in parallel** (\`CompletableFuture\` or \`WebClient.zip\`).
2. Replace loops of per-item HTTP calls with **batch endpoints**.
3. Cache frequently read reference data in Redis, or use **gRPC** for hot internal links.
4. For heavy read screens, maintain a flat **CQRS read view** updated via events.`,
    codeSnippet: `// Parallel independent calls cut total time from sum to max:
var fUser = CompletableFuture.supplyAsync(() -> userClient.get(uid));
var fShip = CompletableFuture.supplyAsync(() -> shipClient.get(oid));
CompletableFuture.allOf(fUser, fShip).join();`,
    codeLang: 'java',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'In microservices, external callers cannot all upgrade in the same deploy.',
    mentalModel:
      'A monolith can rename a column and update every caller in one release. In microservices, use expand-and-contract: expose both old and new fields, migrate callers over time, and remove the old field only once usage reaches zero.',
    question: 'Scenario: Your team wants to rename a column `user_phone` to `mobile_number` in a monolith vs in microservices. Walk through the difference.',
    answerMarkdown: `In a **monolith**, the compiler finds every reference to the field. You update the code and schema together and ship in one release (still using a safe migration if doing zero-downtime deploys).

In **microservices**, independent clients (mobile apps, other teams, partners) cannot all update simultaneously. Use **expand-and-contract**:
1. Add \`mobile_number\` and return **both** \`user_phone\` and \`mobile_number\` in the response.
2. Backfill historical rows and notify consumers to migrate.
3. Monitor traffic until \`user_phone\` usage hits zero, then remove it.`,
    codeSnippet: `// Expand phase: return both fields until old consumers migrate
{ "id": 10, "user_phone": "+91-9876543210", "mobile_number": "+91-9876543210" }`,
    codeLang: 'json',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: '@Transactional only covers one database—use compensating actions instead.',
    mentalModel:
      'Replace a single ACID @Transactional across services with the Saga pattern and eventual consistency: each service commits locally and triggers compensating actions (like releasing reserved stock) if a later step fails.',
    question: 'Scenario: Two microservices (`Order` and `Inventory`) need to keep stock counts accurate when a user buys an item. In a monolith you used `@Transactional`. What replaces it in microservices?',
    answerMarkdown: `Because \`OrderService\` and \`InventoryService\` own separate databases, a single \`@Transactional\` annotation cannot roll both back together.

Replace it with the **Saga pattern**:
1. Create the order in \`PENDING\` status (local transaction).
2. Reserve inventory; if that succeeds, charge payment.
3. Mark the order \`CONFIRMED\`.
4. If payment fails, run a **compensating action** to release the reserved stock and mark the order \`CANCELLED\`.

Make every step idempotent so retried messages never double-reserve or double-release stock.`,
    codeSnippet: `Forward:       CreateOrder(PENDING) -> ReserveStock -> ChargePayment -> Confirm
Compensate:    CancelOrder          <- ReleaseStock <- PaymentFailed`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-028',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Add tests and observability first, modularize inside, then extract one low-risk service.',
    mentalModel:
      'Pitch an incremental roadmap with no feature freeze: add API characterization tests and monitoring first, untangle modules inside the monolith, then extract one isolated pilot service via Strangler Fig and expand only where justified.',
    question: 'Scenario: A legacy monolith has 150 tables and zero tests. Management wants it moved to microservices with **zero feature freeze**. How do you pitch a realistic roadmap?',
    answerMarkdown: `Without tests or monitoring, extracting services blindly will cause production outages. A practical zero-freeze plan runs in four stages:

1. **Add a safety net:** Write API-level characterization tests around critical flows and add centralized logs/metrics.
2. **Modularize internally:** Group code into clear domain packages inside the monolith and block cross-module shortcuts with ArchUnit.
3. **Run one pilot extraction:** Put an API Gateway in front and extract one low-risk, isolated capability (such as notifications) to prove CI/CD, deployments, and alerting.
4. **Extract selectively:** Move only fast-changing or high-scale domains next; leave stable, low-traffic modules in the monolith.`,
    codeSnippet: `// Track real outcomes: deploy frequency, incident count, recovery time
// — not simply "number of microservices created"`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Attach one shared traceId across every service call and log line.',
    mentalModel:
      'You are missing distributed tracing with correlated structured logs. Propagating one traceId through OpenTelemetry or Micrometer Tracing lets engineers find the exact failing or slow service in seconds instead of grepping 15 pods.',
    question: 'Scenario: A new engineer joins your team and complains that a single customer bug now takes **4 hours** to trace instead of 10 minutes in the monolith. What tooling is missing?',
    answerMarkdown: `Without a shared correlation identifier, engineers have to guess which log lines across 15 services belong to the same request.

Add **distributed tracing and correlated logging**:
- Use **OpenTelemetry / Micrometer Tracing** (built into Spring Boot 3) to generate one \`traceId\` at the gateway and propagate it across HTTP and Kafka headers.
- Include \`traceId\` and \`spanId\` in every structured JSON log sent to **ELK or Grafana Loki**.
- View the trace waterfall in **Jaeger or Grafana Tempo** to spot the failing or slow hop immediately.`,
    codeSnippet: `logging:
  pattern:
    level: "%5p [trace=%X{traceId:-},span=%X{spanId:-}]"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Size services by business capability, not by line count.',
    mentalModel:
      'Overly tiny nanoservices add network latency, repository sprawl, and constant cross-service PRs. Right-size each service to a cohesive business capability (Bounded Context) owned by one team.',
    question: 'Scenario: Should **every** service in a microservices architecture be tiny ("nanoservice" — 100 lines of code, 1 endpoint)? What goes wrong if services are too small?',
    answerMarkdown: `No. "Micro" refers to a **focused business responsibility**, not a tiny line count.

Splitting into nanoservices causes:
- High latency because simple screens must hop through many services.
- Heavy operational sprawl (dozens of extra pipelines, alerts, configs, and dashboards).
- Constant multi-repo PRs whenever a small business rule changes.

A service is well sized when one small team owns it, its purpose fits in one sentence, and it can be deployed independently.`,
    codeSnippet: `// Too small:    GetUserEmailService, ValidatePhoneService
// Right-sized:  UserProfileService, OrderService, PaymentService`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
];
