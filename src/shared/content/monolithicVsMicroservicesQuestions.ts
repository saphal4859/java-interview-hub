import type { Question } from '../types.js';

const TS = '2026-12-30T12:40:00.000Z';
const BATCH = 'MS-MVM-30-DEEP';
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
    hint: 'Think of one big restaurant kitchen vs a mall food court with separate specialized stalls.',
    mentalModel:
      'A monolith packages the entire application into one deployable unit sharing one codebase and usually one database, which makes early development simple. Microservices split the system into small, independently deployable services organized around business capabilities, each owning its own database, trading operational simplicity for independent scaling, deployment, and fault isolation.',
    question: 'What is a **Monolithic Architecture**, and what is a **Microservices Architecture**?',
    answerMarkdown: `### 1. Real-World Analogy (Never Forget This)
- **🟢 Monolith = One Giant Restaurant Kitchen**: One chef team cooks pizza, sushi, burgers, and desserts inside the same room using the same oven and pantry. Easy to start with, fast to pass plates hand-to-hand — **until** 50 chefs bump into each other and one oven fire shuts down the entire restaurant!
- **🔵 Microservices = A Mall Food Court**: Pizza Stall, Sushi Stall, Burger Stall, and Dessert Stall each have their **own staff, own oven, own cash register, and own pantry**. If the Pizza Stall runs out of gas, Sushi and Burgers keep serving customers!

### 2. Side-by-Side Architecture Diagram
\`\`\`text
MONOLITH (1 deployable JAR, 1 DB)       MICROSERVICES (3 deployables, 3 DBs)
+--------------------------------+      +----------+  +----------+  +----------+
|  Users  |  Orders  |  Payment  |      |  Users   |  |  Orders  |  | Payment  |
|   (all in one JVM process)     |      | Service  |  | Service  |  | Service  |
+--------------------------------+      +----------+  +----------+  +----------+
|         [Single RDBMS]         |           |             |             |
+--------------------------------+      [Users DB]    [Orders DB]   [Payment DB]
                                              \\--- HTTP / gRPC / Kafka ---/
\`\`\`

### 3. How a Request Actually Differs
- In a **Monolith**, \`OrderService\` calls \`paymentService.charge(order)\` directly in **JVM memory** — takes **nanoseconds**, never drops packets, and shares the same \`@Transactional\` DB commit.
- In **Microservices**, \`OrderService\` sends a **network request** (REST/gRPC/Kafka) to \`PaymentService\` — takes **milliseconds**, can **time out or fail**, and cannot share a single SQL transaction.

### 4. Common Beginner Misconception
> ⚠️ *"Microservices are always better than a monolith."*
> **False!** Microservices solve **scaling and team-coordination problems**. If you have a small team, they slow you down with CI/CD, Kubernetes, tracing, and distributed bugs.`,
    codeSnippet: `// MONOLITH: Direct in-memory method call inside the same JVM
@Transactional
public void placeOrder(Order order) {
    orderRepo.save(order);          // same DB connection
    paymentService.charge(order);   // ~10 nanoseconds, cannot lose packets
}

// MICROSERVICES: Remote call over the network (must handle failure!)
public void placeOrder(Order order) {
    orderRepo.save(order);          // saves to Orders DB ONLY
    paymentClient.charge(order);    // ~15-50 ms over HTTP; CAN time out or 503!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Compare them across deployment, scaling, data ownership, latency, transactions, failures, and operational cost.',
    mentalModel:
      'I compare them across seven axes: deployment unit, scaling granularity, data ownership, call latency, transaction model, fault blast radius, and operational complexity. Monoliths optimize for simplicity and local ACID transactions; microservices optimize for team autonomy, independent scaling, and fault isolation.',
    question: 'What are the core differences between Monolithic and Microservices architectures?',
    answerMarkdown: `### Complete Interview Comparison Table

| Dimension | 🟢 Monolith | 🔵 Microservices | Why It Matters in Real Life |
|---|---|---|---|
| **Deployment Unit** | 1 single JAR/WAR | Many independent JARs/containers | Bug fix in Notifications doesn't risk redeploying Payments |
| **Scaling** | Scale **everything** together | Scale **only** the hot service | Don't pay for 50 copies of Admin Reports just because Search is busy |
| **Database** | Usually 1 shared DB | **1 private DB per service** | Prevents hidden coupling when schemas change |
| **Communication** | In-memory Java calls (~ns) | Network calls: REST/gRPC/Kafka (~ms) | Network can fail — need timeouts, retries, circuit breakers |
| **Transactions** | Simple ACID \`@Transactional\` | Saga / Outbox / Eventual consistency | Money & stock across services need extra design |
| **Failure Blast Radius** | 1 OOM can crash the **whole app** | Isolated to that **one service** | Checkout stays UP even if PDF Invoice service crashes |
| **Team & DevOps Cost** | Very low (1 repo, 1 pipeline) | High (K8s, tracing, gateways, contracts) | Biggest reason small startups stay monolithic first |

### Quick Decision Rule
- **Pick 🟢 Monolith** when speed of building product features matters most and your team is small.
- **Pick 🔵 Microservices** when multiple independent teams step on each other's toes or specific modules need dramatically different scaling/reliability.`,
    codeSnippet: `Decision Cheat Sheet:
  Team size 1-10, MVP changing daily      -> 🟢 Modular Monolith
  Team size 30+, clear domains, high load -> 🔵 Microservices`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Imagine putting microservices-style walls inside a single Spring Boot application.',
    mentalModel:
      'A modular monolith keeps a single deployable artifact and database for simplicity, but enforces strict domain module boundaries inside the codebase. Modules only communicate via public interfaces or internal events, so you avoid the distributed-systems tax today while making future service extraction straightforward.',
    question: 'What is a **Modular Monolith**, and why do architects love it as a starting point?',
    answerMarkdown: `### 1. What It Actually Is
A **Modular Monolith** runs as **ONE** Spring Boot JAR, **but** inside the code every domain (\`users\`, \`orders\`, \`payments\`) is walled off like its own mini-service:
- Each module exposes **only a thin public interface** (e.g., \`UserApi\`).
- Its repositories, entities, and helper classes are **private/internal** — other modules are **forbidden** to import them (enforced automatically by **ArchUnit** or **Spring Modulith**!).

### 2. Visual Structure
\`\`\`text
+------------------- Single Spring Boot JAR -------------------+
|   [ users ]  ---(public UserApi)--->  [ orders ]             |
|   [UserRepo]  (BLOCKED from orders!)  [OrderRepo]            |
|                                           |                  |
|                                 (OrderPlacedEvent)           |
|                                           v                  |
|                                      [ payments ]            |
+--------------------------------------------------------------+
                         [ Single Postgres DB ]
                  (schemas: users_sc | orders_sc | pay_sc)
\`\`\`

### 3. Why Senior Engineers Love It
1. **Zero network overhead**: calls are fast in-memory Java calls.
2. **Easy refactoring**: move a boundary with IDE rename, not 6 cross-repo PRs.
3. **Clean extraction path**: if \`payments\` later needs independent scaling, you already have a clean seam — just wrap \`PaymentApi\` in HTTP/Kafka!`,
    codeSnippet: `// ✅ ALLOWED: Orders calls Users' public API interface
class OrderService {
    private final UserApi userApi;
}

// ❌ BLOCKED by ArchUnit / Spring Modulith test!
class OrderService {
    private final UserRepository userRepo; // Breaks module boundary!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'What happens if you split code into separate servers, but still have to deploy them all together?',
    mentalModel:
      'A distributed monolith happens when services are physically deployed separately but remain tightly coupled via shared databases, shared domain JARs, or synchronous call chains — forcing lockstep deployments. It combines the operational pain of microservices with the coupling of a monolith.',
    question: 'What is a **Distributed Monolith** — and why is it the WORST architecture possible?',
    answerMarkdown: `### 1. How Teams Accidentally Build One
A company splits a big monolith into 10 separate JARs because *"microservices are modern"*, **but**:
- All 10 services still connect to the **same database tables**.
- They share a giant \`common-domain.jar\` containing entities and business logic.
- Changing one field forces **all 10 teams to release together on Friday night**.

### 2. Why It's Worse Than BOTH Alternatives
\`\`\`text
Architecture          Deploy Independence   Ops Simplicity
----------------------------------------------------------
🟢 Monolith               ❌ No                ✅ Yes
🔵 True Microservices     ✅ Yes               ❌ No
🔴 Distributed Monolith   ❌ No                ❌ No   <-- WORST!
\`\`\`

### 3. Red Flags to Call Out in Interviews
- **"Lockstep release"**: *"Deploy OrderService first, then PaymentService within 2 minutes, then UserService!"*
- **Cross-service SQL JOINs**: OrderService runs \`SELECT * FROM payment_db.invoices\`.
- **Circular HTTP calls**: \`A -> B -> C -> A\`.`,
    codeSnippet: `// Classic Distributed Monolith symptom:
// Developer edits 1 field in common-models.jar
// -> must rebuild, retest, and redeploy ALL 8 services together!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'What is the #1 defining promise of microservices that lockstep deployments violate?',
    mentalModel:
      'Independent deployability is the defining test of true microservices. If deploying one service forces coordinated redeploys of other services, the services are tightly coupled into a distributed monolith.',
    question: 'Which of the following is the strongest sign that a team has built a **Distributed Monolith**?',
    options: [
      { id: 'A', text: 'Each service has its own PostgreSQL schema' },
      { id: 'B', text: 'Services communicate asynchronously via Kafka' },
      { id: 'C', text: 'Deploying Service A requires simultaneously redeploying Services B and C' },
      { id: 'D', text: 'Services use different programming languages' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Correct Answer: **C**

- **Why C is right**: The core value of microservices is **independent deployability** — Team A should be able to deploy at 2 PM without waking up Team B or Team C. Lockstep releases prove hidden tight coupling!
- **Why A is wrong**: Separate schemas/databases actually *promote* loose coupling.
- **Why B is wrong**: Async Kafka events *decouple* services in time.
- **Why D is wrong**: Polyglot services are completely normal in microservices.`,
    codeSnippet: `// Litmus test: "Can I deploy OrderService at 2 PM without telling any other team?"
// YES -> True microservice | NO -> Distributed monolith!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-MVM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Think about startup speed, domain clarity, team size, and DevOps maturity.',
    mentalModel:
      'A monolith is the better choice when the team is small, domain boundaries are still evolving, scale is modest, or the organization lacks mature DevOps automation. You ship features faster and avoid premature distributed-systems overhead.',
    question: 'When is a **Monolith** actually BETTER than Microservices?',
    answerMarkdown: `### The "Monolith First" Principle
Even Martin Fowler (who literally helped define microservices) recommends starting with a monolith in most new projects!

### 4 Situations Where a Monolith Wins Easily
1. **🟢 Small team (1–10 developers)**: No need to split communication into separate orgs yet.
2. **🟢 Unclear / fast-changing domain (Startup / MVP)**: Moving a method between packages takes **5 seconds**; moving an API between microservices takes **days**!
3. **🟢 Predictable / modest scale**: A single modern server with Postgres handles **thousands of requests/sec** easily — Stack Overflow ran on a monolith for years!
4. **🟢 Limited DevOps maturity**: Microservices need automated CI/CD, Docker/K8s, centralized logs, metrics, and tracing from day one.

### Interview Gold
Saying *"I'd start with a Modular Monolith and only extract services when scale or team boundaries justify the cost"* signals **real senior judgment** instead of resume-driven development!`,
    codeSnippet: `// Premature microservices = spending 70% of sprint on Kubernetes/YAML
// Modular monolith        = spending 90% of sprint shipping real user value!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'What happens if Service B reads Service A’s table directly and Service A renames a column?',
    mentalModel:
      'Database-per-service ensures each microservice exclusively owns its schema and data. Other services access that data only through public APIs or events, which preserves independent evolution, fault isolation, and the freedom to pick the right database technology per service.',
    question: 'What is the **Database-per-Service** pattern, and why is it mandatory in true microservices?',
    answerMarkdown: `### 1. The Rule
Every microservice gets its **own private database** (or, to save cloud cost on small teams, its own isolated Postgres **schema with separate DB credentials**). **No other service is allowed to query its tables directly.**

### 2. Visual Comparison
\`\`\`text
❌ SHARED DB (Fragile!)               ✅ DATABASE PER SERVICE (Decoupled!)
[Order]  [Payment]  [Shipping]        [Order]    [Payment]   [Shipping]
   \\        |         /                  |           |           |
   [ ONE giant DB table ]            [OrderDB]  [PayDB]     [ShipDB]
(Rename 1 column -> ALL 3 crash!)    (Each evolves freely via APIs/events!)
\`\`\`

### 3. The 3 Big Benefits
1. **Schema freedom**: \`OrderService\` can rename columns, add indexes, or migrate schemas without coordinating with anyone.
2. **Fault isolation**: A slow analytics query on Reporting's DB cannot lock Orders' checkout table!
3. **Polyglot persistence**: Use Postgres for Payments, Elasticsearch for Search, Redis for Cart.

### 4. The Honest Trade-Off
You lose cross-service SQL \`JOIN\`s! You replace them with **API Composition**, **CQRS read projections**, or storing a small **event-synced snapshot**.`,
    codeSnippet: `-- ❌ FORBIDDEN: OrderService directly joins PaymentService's table
SELECT o.id, p.status
FROM orders o
JOIN payment_db.payments p ON p.order_id = o.id;

-- ✅ RIGHT: OrderService stores its own payment_status updated via PaymentCompleted event
SELECT id, payment_status FROM orders WHERE id = 42;`,
    codeLang: 'sql',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Think about how company org charts end up showing up in software architecture.',
    mentalModel:
      'Conway’s Law observes that software architecture naturally mirrors a company’s team communication structure. The Inverse Conway Maneuver deliberately organizes small cross-functional teams around business domains so the resulting microservices stay clean and loosely coupled.',
    question: 'What is **Conway\'s Law**, and how does it shape microservices architecture?',
    answerMarkdown: `### 1. The Quote
> *"Organizations which design systems are constrained to produce designs which are copies of the communication structures of these organizations."* — Melvin Conway (1967)

### 2. Concrete Example
- **Horizontal Silo Teams** (UI team, Backend team, DBA team): Every single feature has to pass through **3 separate teams** — producing a 3-layer architecture with slow handoffs!
- **Vertical Product Teams** (**Inverse Conway Maneuver**): Checkout Team owns its **API + DB + UI + On-call**. Payments Team owns its **API + DB + On-call**. Result? **Clean, autonomous microservices!**

\`\`\`text
BAD (Horizontal Silos)         GOOD (Vertical Domain Teams)
[  Frontend Team   ]           [Checkout]  [Payments]  [Shipping]
[  Backend Team    ]           |   UI   |  |   UI   |  |   UI   |
[     DBA Team     ]           |  API   |  |  API   |  |  API   |
(Every feature = 3 queues!)    |   DB   |  |   DB   |  |   DB   |
\`\`\``,
    codeSnippet: `// Inverse Conway Maneuver:
// Step 1: Form autonomous domain teams (e.g., Team Orders, Team Payments)
// Step 2: Give each team full ownership of their service + DB + CI/CD
// Result: Clean boundaries naturally emerge!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Foundation'],
  }),
  q({
    questionId: 'MS-MVM-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'On Black Friday, does Admin Reporting get the same traffic spike as Product Search?',
    mentalModel:
      'Microservices let you scale each capability independently according to its actual load and resource profile—CPU-heavy, memory-heavy, or high-QPS—instead of paying to replicate the entire application uniformly like a monolith.',
    question: 'What is **independent scaling**, and how does it save money in microservices?',
    answerMarkdown: `### 1. Real Black Friday Traffic Numbers
Suppose your e-commerce site gets slammed on Black Friday:
- **Product Search**: **100,000 req/s** (CPU + Elasticsearch heavy) 🔥
- **Checkout / Orders**: **5,000 req/s** (DB write heavy)
- **Admin Reports**: **10 req/s** (occasional PDF exports)

### 2. Cost & Efficiency Difference
\`\`\`text
MONOLITH (must scale the ENTIRE box):
  [Search + Checkout + Admin] x 50 huge pods  -->  wasting RAM on 49 idle Admin copies!

MICROSERVICES (scale ONLY what is hot):
  [Search]   x 50 pods  (right-sized!)
  [Orders]   x  8 pods  (right-sized!)
  [Admin]    x  1 pod   (tiny!)
\`\`\`

### 3. Hardware Specialization Too!
You can run **Recommendation/ML** on GPU nodes, **Search** on high-RAM nodes, and **Orders** on balanced compute nodes — impossible inside a single monolith JAR!`,
    codeSnippet: `# Kubernetes HPA scales ONLY product-search automatically during spikes:
kind: HorizontalPodAutoscaler
metadata:
  name: search-service-hpa
spec:
  minReplicas: 3
  maxReplicas: 50
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          averageUtilization: 70`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think of watertight compartments on a ship.',
    mentalModel:
      'Fault isolation limits the blast radius of a crash or memory leak to one service instead of taking down the whole platform. When combined with timeouts, bulkheads, and circuit breakers, non-critical failures degrade gracefully while core revenue flows keep running.',
    question: 'What is **Fault Isolation** (blast radius) in Monolith vs Microservices?',
    answerMarkdown: `### 1. The Ship Compartment Analogy
If a ship has **one giant hull** (Monolith), a single hole sinks the whole ship. If it has **watertight compartments** (Microservices), flooding one room leaves the rest floating!

### 2. Real Outage Example
- **🟢 Monolith**: A buggy report query leaks memory -> \`OutOfMemoryError\` -> JVM crashes -> **Login, Search, Cart, and Checkout ALL go down!**
- **🔵 Microservices**: \`InvoicePdfService\` hits OOM and restarts -> **Customers keep browsing and placing orders normally!** Invoices wait safely in Kafka and generate 2 minutes later when the pod recovers.

### 3. Crucial Caveat!
Fault isolation is **NOT automatic** in microservices! If \`Checkout\` calls \`Recommendations\` **synchronously without a timeout or circuit breaker**, a slow \`Recommendations\` service can *still* freeze \`Checkout\`! Always pair microservices with **timeouts + circuit breakers + async decoupling**.`,
    codeSnippet: `// ❌ Synchronous without protection: still cascades!
// ✅ Protected: Checkout keeps working even when Recommendations is DOWN
@CircuitBreaker(name = "recommendations", fallbackMethod = "defaultTrending")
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
    hint: 'Remember: a network call can vanish, hang, duplicate, or arrive out of order.',
    mentalModel:
      'When you replace in-memory calls with network calls, you face the Fallacies of Distributed Computing—assuming the network is reliable, zero-latency, secure, or unchanging will cause production outages. Every remote call must explicitly handle timeouts, retries, idempotency, and partial failures.',
    question: 'What are the **Fallacies of Distributed Computing** (the top traps developers forget when leaving a monolith)?',
    answerMarkdown: `### Why Microservices Bugs Surprise Monolith Developers
In a monolith, calling a Java method takes **10 nanoseconds** and never drops halfway. Across the network, **everything that can fail, eventually will!**

| Fallacy (What People Wrongly Assume) | Reality in Production | What You Must Build |
|---|---|---|
| 1. *"The network is reliable"* | Packets drop, pods restart mid-call | **Retries + Circuit Breaker + DLQ** |
| 2. *"Latency is zero"* | 10 sequential calls × 30ms = **300ms+** | **Parallel calls, batching, caching, gRPC** |
| 3. *"Bandwidth is infinite"* | Returning 50MB JSON kills pods | **Pagination, compression, projections** |
| 4. *"The network is secure"* | Compromised pod can spoof headers | **TLS / mTLS + JWT validation** |
| 5. *"Topology doesn't change"* | Pod IPs change on every deploy/scale | **Service Discovery (K8s DNS / Consul)** |

### Golden Rule
Write every remote client call as if the downstream server **will** hang for 30 seconds or return \`503\` at 3 AM tonight!`,
    codeSnippet: `// Every production inter-service call checklist:
// [x] Connect timeout (1-2s) & Read timeout (2-5s)
// [x] Retry ONLY transient errors (with backoff + jitter)
// [x] Circuit breaker + honest fallback
// [x] Idempotency key for write retries
// [x] traceId header propagated for debugging`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Put a router in front of the old monolith and move one feature at a time.',
    mentalModel:
      'The Strangler Fig pattern migrates a legacy monolith incrementally by placing an API Gateway in front of it and gradually routing specific paths to newly extracted microservices. It avoids the huge risk of a big-bang rewrite while delivering value from day one.',
    question: 'What is the **Strangler Fig Pattern** for migrating a Monolith to Microservices safely?',
    answerMarkdown: `### 1. Why "Big-Bang Rewrites" Almost Always Fail
Stopping all feature work for 18 months to rewrite a monolith from scratch usually runs over budget, misses subtle legacy edge cases, and fails at cutover!

### 2. How Strangler Fig Works (Step by Step)
1. **Place an API Gateway** (Nginx / Spring Cloud Gateway / Kong) in front of the monolith.
2. **Pick ONE small, isolated feature** (e.g., \`Notifications\`) and build it as a new microservice.
3. **Flip the route** for \`/api/notifications/**\` to the new service; all other traffic stays on the monolith!
4. **Verify in prod** (canary 5% → 100%).
5. **Repeat** until the monolith shrinks away or only stable boring modules remain!

\`\`\`text
                    +---- /api/notifications/** ---> 🔵 New Notification Svc
Client -> [Gateway] +---- /api/search/**        ---> 🔵 New Search Svc
                    +---- /api/**               ---> 🟢 Legacy Monolith (shrinking!)
\`\`\``,
    codeSnippet: `spring:
  cloud:
    gateway:
      routes:
        # Phase 1: strangle Notifications out of the monolith
        - id: notifications-new
          uri: lb://notification-service
          predicates:
            - Path=/api/notifications/**
        # Everything else keeps running safely on legacy monolith
        - id: legacy-monolith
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
    hint: 'Not every data problem fits neatly in a relational table.',
    mentalModel:
      'Polyglot persistence lets each microservice choose the database engine that best matches its access pattern—such as PostgreSQL for ACID orders, Elasticsearch for full-text search, and Redis for sub-millisecond sessions. Polyglot programming extends that freedom to languages, though teams should standardize carefully to keep operations manageable.',
    question: 'What is **Polyglot Persistence** and **Polyglot Programming** in microservices?',
    answerMarkdown: `### 1. Polyglot Persistence (Right Database per Job)
Because each service owns its own data, every team picks the **best database for its exact workload**:

| Service | Best Database | Why? |
|---|---|---|
| **Orders / Payments** | **PostgreSQL** | Strict ACID transactions & relational integrity |
| **Product Search** | **Elasticsearch / OpenSearch** | Typo-tolerant full-text search & facets |
| **Cart / Sessions / Rate Limit** | **Redis** | Sub-millisecond in-memory reads/writes + TTL |
| **Audit / Clickstream / Metrics** | **Cassandra / ClickHouse** | Massive append-only write throughput |

### 2. Polyglot Programming (Right Language per Job)
- Core APIs in **Java / Spring Boot**
- ML recommendations in **Python**
- Ultra-lean network proxy / CLI tooling in **Go**

### ⚠️ Watch the Ops Tax!
Don't adopt 6 languages and 7 databases just because you can! Every extra DB/language requires hiring, patching, backups, and on-call expertise. Standardize on **2–3 proven choices**.`,
    codeSnippet: `// Practical company standard:
// Languages: Java (core APIs) + Python (ML)
// Databases: Postgres (primary ACID) + Redis (cache) + Elasticsearch (search)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Remember the 3 pillars: Logs, Metrics, and Distributed Traces.',
    mentalModel:
      'In a monolith one stack trace tells the whole story, whereas a single microservice request hops across many pods. Production microservices require the three pillars of observability—centralized structured logs, Prometheus/Grafana metrics, and OpenTelemetry distributed tracing linked by a shared traceId.',
    question: 'How does **observability** differ between a Monolith and Microservices?',
    answerMarkdown: `### 1. Why Debugging Changes Completely
In a monolith, when checkout fails, you open **one log file** and read **one stack trace**.
In microservices, one button click might hop through:
\`Gateway -> Order -> Inventory -> Payment -> Kafka -> Notification\` (across **30 pods**!).

### 2. The 3 Pillars of Observability
1. **📝 Centralized Structured Logs (ELK / Grafana Loki)**: Every pod ships JSON logs tagged with \`service\`, \`pod\`, and \`traceId\`.
2. **📈 Metrics (Prometheus + Grafana)**: Track **RED** metrics per service: **R**ate (req/s), **E**rrors (%), **D**uration (p50/p95/p99 latency).
3. **🧵 Distributed Tracing (OpenTelemetry + Jaeger/Tempo)**: Follows **one single \`traceId\`** across every HTTP/gRPC/Kafka hop and draws a visual waterfall showing **exactly which service was slow or failed**!

\`\`\`text
traceId = 9f8a21b4
  [Gateway]     |---------------------------------------| 420ms
    [Order]       |-----------------------------------| 390ms
      [Inventory]   |-----|                               40ms
      [Payment]           |-----------------------|      310ms  <-- BOTTLENECK!
\`\`\``,
    codeSnippet: `# Spring Boot 3 automatically injects traceId & spanId into every log line:
logging:
  pattern:
    level: "%5p [\${spring.application.name},trace=%X{traceId:-},span=%X{spanId:-}]"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Amazon’s famous rule about team size and end-to-end ownership.',
    mentalModel:
      'The Two-Pizza Team rule says each microservice team should be small enough to feed with two pizzas—roughly 6 to 10 people—owning their services end-to-end from code and tests to CI/CD, database, and production on-call.',
    question: 'What is the **Two-Pizza Team** rule for microservices sizing?',
    answerMarkdown: `### 1. Where It Comes From
Popularized by Amazon, the rule keeps teams small (**~6–10 people**) so communication stays fast instead of drowning in meetings!

### 2. "You Build It, You Run It"
Each Two-Pizza Team owns a coherent set of microservices **end-to-end**:
- ✅ Writes the code & automated tests
- ✅ Owns the database schema & migrations
- ✅ Deploys via its own CI/CD pipeline
- ✅ Gets paged if it breaks at 3 AM (creates instant motivation for good quality & alerts!)

### 3. Why It Beats Shared Teams
When *everybody* owns a service, *nobody* owns it — tech debt piles up and alerts get ignored.`,
    codeSnippet: `// Communication paths grow as n*(n-1)/2:
//  6 people =  15 paths (fast!)
// 20 people = 190 paths (slow, meetings everywhere!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'You can’t easily spin up 25 microservices on a developer laptop for every test.',
    mentalModel:
      'Testing microservices relies on fast unit tests, real-dependency integration tests with Testcontainers, and consumer-driven contract tests like Pact to catch breaking API changes in CI without spinning up the entire fleet of services.',
    question: 'How does **testing** become harder in Microservices compared to a Monolith?',
    answerMarkdown: `### 1. Why End-to-End Tests Don't Scale
In a monolith, one \`@SpringBootTest\` tests the whole flow. In microservices, spinning up **25 services + 4 DBs + Kafka** for every PR is slow, flaky, and expensive!

### 2. The Modern Microservices Testing Strategy
\`\`\`text
          /  Few E2E Smoke Tests   \\      (only critical user journeys!)
         /  Contract Tests (Pact)   \\     (verify API JSON compatibility in CI!)
        / Integration (Testcontainers)\\  (real Postgres/Kafka in Docker per service)
       /     Fast Unit Tests (70%+)    \\  (milliseconds, mock external clients)
\`\`\`
- **Unit tests**: Verify business rules fast.
- **Testcontainers**: Spin up a *real* ephemeral Postgres/Redis/Kafka container for *this service only*.
- **Contract tests (Pact / Spring Cloud Contract)**: Consumer writes expected JSON shape -> Provider runs it in CI -> **catches renamed fields before deploy!**`,
    codeSnippet: `// Consumer-side Pact expectation:
// "When OrderService calls GET /users/1, response MUST contain numeric 'id' and string 'email'"
// Provider (UserService) runs this contract on EVERY pull request!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Compare Rolling, Blue-Green, and Canary deployments.',
    mentalModel:
      'Smaller, independent microservices make progressive delivery strategies—Rolling, Blue-Green, and Canary—safer and faster. Canary releases expose a new version to a small percentage of live traffic first, allowing automatic rollback before most users are affected.',
    question: 'What is **Zero-Downtime / Canary Deployment**, and why is it safer in microservices?',
    answerMarkdown: `### The 3 Modern Deployment Strategies

1. **🔄 Rolling Update**: Replaces pods one by one (\`v1 -> v2\`). Simple, default in Kubernetes!
2. **🟢🔵 Blue-Green**: Keeps full **Blue (v1)** and **Green (v2)** running side-by-side; switches load balancer 100% instantly! Instant rollback, 2x temp compute cost.
3. **🐤 Canary Deployment**: Sends **5% of real traffic** to \`v2\` first, watches error rate/p99 latency for 10 minutes, then ramps \`5% -> 25% -> 100%\`!

\`\`\`text
Canary Rollout:
  v1 (proven) <--- 95% traffic
  v2 (new)    <---  5% traffic  --(error spike?)--> auto-rollback in seconds!
\`\`\`

### Why Safer in Microservices?
Deploying a small \`NotificationService\` change affects **one narrow feature** — far safer than deploying a 500,000-line monolith!`,
    codeSnippet: `# Spring Cloud Gateway weighted canary routing:
predicates:
  - Path=/api/orders/**
  - Weight=orders, 5   # Send only 5% traffic to v2!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Technical plumbing is fine to share; business entities and rules are not.',
    mentalModel:
      'Sharing thin technical libraries like logging or JWT utilities is helpful, but sharing domain entities or business rules in a common JAR creates lockstep recompiles and redeploys across services, recreating a distributed monolith.',
    question: 'What is the **Shared Library** trap in microservices?',
    answerMarkdown: `### 1. The Temptation
Developers hate duplicating code (*DRY!*), so they create \`company-common.jar\` and dump \`OrderEntity\`, \`UserDTO\`, \`TaxCalculator\`, and \`StatusEnum\` into it!

### 2. What Goes Wrong 6 Months Later
- Team A adds one field to \`common.jar\` -> bumps \`v1.4 -> v2.0\`.
- Now **all 12 microservices** must upgrade, retest, and redeploy together — **lockstep coupling!**

### 3. Clear Line: What to Share vs Keep Private
| ✅ Safe to Share (Technical Plumbing) | ❌ Never Share (Domain Logic) |
|---|---|
| Structured logging starter | JPA \`@Entity\` classes |
| Tracing / Correlation-ID filter | Business rule calculators (tax, discount) |
| JWT verification utility | Internal DB models or repositories |`,
    codeSnippet: `// ✅ OK:   logging-spring-boot-starter, jwt-validator-lib
// ❌ TRAP: acme-shared-domain-entities.jar`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Storage is cheap; runtime coupling to another team’s database is expensive.',
    mentalModel:
      'Because microservices cannot join across databases, teams deliberately duplicate minimal read-only snapshots (like customerName on an Order) synchronized via domain events. We trade a little disk space and brief eventual consistency for speed, resilience, and autonomy.',
    question: 'What is **data duplication vs cross-service joins** in microservices?',
    answerMarkdown: `### 1. Why Monolith Thinking Breaks Here
In a monolith you write \`SELECT * FROM orders JOIN users ON ...\`. In microservices, **\`orders\`** and **\`users\`** live in **different databases**!

### 2. Your 3 Options (From Best to Most Coupled)
1. **Event-synced local copy (Best for hot reads!)**: \`OrderService\` stores \`customerId\` + \`customerNameSnapshot\` updated by \`UserUpdated\` Kafka events — **1 fast local SQL query, stays UP even if UserService is down!**
2. **API Composition**: Call \`UserService\` live via HTTP (always fresh, but slower & couples availability!).
3. **CQRS Read View**: Separate query service merges events from multiple services into one flat read DB.

### Key Insight
Duplicating a tiny read-only field is **not a sin** in microservices — it's how you achieve **autonomy and high availability**!`,
    codeSnippet: `-- OrderService's OWN table keeps a minimal snapshot (NO cross-DB join!)
CREATE TABLE orders (
    id BIGINT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    customer_name_snapshot VARCHAR(120), -- synced via UserUpdated event (or captured at checkout!)
    total NUMERIC(12,2) NOT NULL
);`,
    codeLang: 'sql',
    tags: ['Microservices', 'Architecture'],
  }),
  q({
    questionId: 'MS-MVM-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Think of the tree that gradually grows around an older tree.',
    mentalModel:
      'The Strangler Fig pattern incrementally replaces a legacy monolith by routing one path or feature at a time through an API Gateway to newly built microservices, drastically lowering migration risk.',
    question: 'Which migration strategy replaces a legacy monolith incrementally by routing one feature at a time through an API Gateway?',
    options: [
      { id: 'A', text: 'Big-Bang Rewrite' },
      { id: 'B', text: 'Strangler Fig Pattern' },
      { id: 'C', text: 'Two-Phase Commit' },
      { id: 'D', text: 'Bulkhead Pattern' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Correct Answer: **B — Strangler Fig Pattern**

- **Strangler Fig**: Incremental, low-risk, zero feature freeze — prove each extracted service in production before moving the next!
- **Big-Bang Rewrite**: High-risk 12–18 month rewrite that often stalls or fails at cutover.
- **Two-Phase Commit**: Distributed transaction locking protocol (unrelated to migration).
- **Bulkhead**: Resilience isolation pattern (prevents one slow pool from starving others).`,
    codeSnippet: `Gateway -> /notifications/**  (new microservice)
        -> /**                (legacy monolith)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'MCQ'],
  }),
  q({
    questionId: 'MS-MVM-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'With 4 engineers, how much time would 18 Kubernetes deployments eat up?',
    mentalModel:
      'I would strongly advise starting with a modular monolith. For a 4-person MVP, 18 microservices would drain most of their velocity on infrastructure and distributed debugging before product-market fit or real domain boundaries even exist.',
    question: 'Scenario: A 4-person startup building an MVP wants to launch 18 microservices on Kubernetes on day one. What would you advise as a senior architect?',
    answerMarkdown: `### 1. The Honest Cost Check
With **4 developers** owning **18 microservices** = **4.5 services per person!**
- 18 repos/pipelines, 18 Dockerfiles, 18 monitoring dashboards, 18 configs, distributed tracing, Saga patterns — **before they even have 100 paying customers!**

### 2. My Recommended Plan
1. **Day 1**: Build **1 clean Modular Monolith** (Spring Boot + Spring Modulith/ArchUnit) + **1 managed Postgres DB** (AWS RDS). Deploy on simple managed platform (ECS/App Runner/Fly.io).
2. **Enforce clean boundaries now**: Keep \`users\`, \`orders\`, \`billing\`, \`notifications\` separated by interfaces & internal events.
3. **Extract later, driven by data**: Only split out a microservice when a specific module hits a **real bottleneck** (e.g., high-CPU video processing, PCI-isolated payments, or 30+ devs stepping on each other).`,
    codeSnippet: `Day 1 (4 devs):   1 Modular Monolith  -> ship MVP in 6 weeks!
Year 2 (40 devs): Extract Search, Payments, Notifications where metrics prove it!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Look for the 3 hidden couplings: shared DB, shared JAR, and breaking API changes.',
    mentalModel:
      'Lockstep releases prove the system is a distributed monolith. I would audit for shared database tables, shared domain JARs, and breaking API changes—then break those couplings with database ownership, contract tests (Pact), and backward-compatible expand-and-contract evolution.',
    question: 'Scenario: Your company split a monolith into 12 microservices, but every sprint still requires a "coordinated release window" where all 12 services deploy together. How do you diagnose and fix this?',
    answerMarkdown: `### 1. Diagnose the 3 Classic Culprits
1. **Shared Database**: Check DB credentials — are multiple services running SQL against the same tables?
2. **Shared Domain JAR**: Check \`pom.xml\` — are services forced to bump \`company-common.jar\` together?
3. **Breaking API / Event Changes**: Do teams rename JSON fields without supporting old consumers?

### 2. Step-by-Step Fix Roadmap
- **Week 1–2**: Stop breaking changes immediately using **Expand-and-Contract** (add new field alongside old, remove old only when metrics hit 0%).
- **Month 1**: Add **Pact / Spring Cloud Contract** tests in CI so PRs fail if a change breaks another service.
- **Month 2–3**: Enforce **one DB user/schema per service**, replacing cross-service SQL joins with APIs or Kafka events.
- **Ongoing metric**: Track **independent deploys per week** — success means any single team deploys anytime on a Tuesday afternoon with zero coordination!`,
    codeSnippet: `// Expand & Contract removes lockstep deploys:
// Release 1 (Service A): return { "phone": "999", "mobile": "999" }  (both!)
// Release 2 (Service B): switch to reading "mobile"
// Release 3 (Service A): drop "phone" once v1 usage == 0%`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Avoid naive dual-writes from Java code; think about CDC (Debezium).',
    mentalModel:
      'During a Strangler Fig transition, never dual-write from application code because partial failures silently corrupt data. Instead, use Change Data Capture (like Debezium) to stream legacy database changes into the new service DB reliably, verify parity, then flip the source of truth.',
    question: 'Scenario: During a monolith-to-microservices migration using Strangler Fig, both the legacy monolith and the new `OrderService` need consistent access to order data during the transition. How do you handle the database?',
    answerMarkdown: `### 1. Why Naive Dual-Write Fails
If the monolith runs \`legacyRepo.save(order)\` **and** \`newOrderClient.save(order)\`:
- One succeeds, the other times out -> **silent data drift** that takes weeks to clean up!

### 2. Safe Production Pattern: CDC (Debezium)
\`\`\`text
Legacy Monolith -> [Legacy Postgres WAL] -> [Debezium CDC] -> [Kafka] -> [New OrderService DB]
\`\`\`
1. Keep Legacy DB as the **single source of truth** initially.
2. **Debezium** streams every committed insert/update/delete cleanly into Kafka → New \`OrderService DB\`.
3. Run a **shadow read comparison** verifying 99.999% data parity.
4. Flip writes to **New \`OrderService\`** (and reverse-sync back to legacy temporarily only if legacy still needs reads).`,
    codeSnippet: `// Safe migration rule:
// Always have ONE source of truth for writes at any moment in time!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Pick the component that is heavy, isolated, async-friendly, and hurting checkout.',
    mentalModel:
      'I would extract the PDF Invoice Generator first because it has a radically different resource profile, causes OOM blast radius for revenue-critical checkout, and is naturally asynchronous via an OrderCompleted event—giving the highest reliability win for the lowest coupling cost.',
    question: 'Scenario: An e-commerce monolith has a **PDF Invoice Generator** that occasionally spikes CPU to 100% and OOM-crashes the entire app, taking Checkout down too. Which single service should you extract first?',
    answerMarkdown: `### Why PDF Invoice Generator Is the PERFECT First Extraction
1. **Huge blast-radius payoff**: It's actively knocking down revenue-generating Checkout!
2. **Different resource profile**: Needs bursty CPU/RAM for PDF rendering; Checkout needs low steady latency.
3. **Zero sync dependency**: Customers do **not** need to wait for PDF generation to finish placing an order!
4. **Tiny interface**: Just consume one \`OrderCompleted\` event from Kafka/SQS, generate PDF, upload to S3, send email link!

### After Extraction
\`\`\`text
[Monolith: Checkout] --OrderCompleted--> [SQS / Kafka] --> [InvoicePdfService (isolated pods)]
   (stays 🟢 99.99% UP!)                                    (if OOM -> restarts & retries safely!)
\`\`\``,
    codeSnippet: `// Bonus benefit: If InvoicePdfService crashes mid-PDF,
// the message stays in SQS/Kafka and auto-retries when the pod restarts!`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Look at sequential HTTP hops adding up latency.',
    mentalModel:
      'Twelve sequential HTTP calls multiply network RTT, TLS, and JSON parsing overhead into hundreds of milliseconds. Fix it by parallelizing independent calls, batching N+1 HTTP lookups, switching hot internal links to gRPC, or replacing live fan-out with a pre-built CQRS/cached read view.',
    question: 'Scenario: After migrating from a monolith to microservices, your `GET /order-details` API latency jumped from **15ms to 420ms** even though DB queries are still fast! Why?',
    answerMarkdown: `### 1. Where the Missing 405ms Went
In the monolith, calling \`user\`, \`product\`, \`shipping\`, and \`payment\` took **15ms** total in memory.
Now, **10–12 sequential HTTP calls** × ~35ms each (TCP/TLS + JSON serialize/deserialize + network RTT) = **420ms**!

### 2. Fix Ladder (From Easiest to Fastest)
1. **Parallelize independent calls** (\`CompletableFuture\` / \`WebClient.zip\`): \`100 + 120 + 80 = 300ms\` drops to **\`max(100, 120, 80) = 120ms\`**!
2. **Eliminate HTTP N+1**: Replace loops of \`GET /products/{id}\` with **1** \`POST /products/batch\`.
3. **Cache hot read data** (Redis for product titles/user names).
4. **Use gRPC/Protobuf** for ultra-hot internal calls.
5. **CQRS read view**: Pre-join via Kafka events -> **~5ms single DB read!**`,
    codeSnippet: `// ❌ Sequential: 100ms + 120ms + 80ms = 300ms
var user = userClient.get(uid);
var ship = shipClient.get(oid);
var pay  = payClient.get(oid);

// ✅ Parallel (CompletableFuture / Virtual Threads): ~120ms!
var fUser = CompletableFuture.supplyAsync(() -> userClient.get(uid));
var fShip = CompletableFuture.supplyAsync(() -> shipClient.get(oid));
var fPay  = CompletableFuture.supplyAsync(() -> payClient.get(oid));
CompletableFuture.allOf(fUser, fShip, fPay).join();`,
    codeLang: 'java',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'You control every caller in a monolith, not in microservices.',
    mentalModel:
      'In a monolith a column rename is a single atomic refactor and deploy. In microservices you must protect independent callers with expand-and-contract: add the new field alongside the old one, migrate consumers over time, verify old usage hits zero, and remove the old field in a later release.',
    question: 'Scenario: Your team wants to rename a column `user_phone` to `mobile_number` in a monolith vs in microservices. Walk through the difference.',
    answerMarkdown: `### 🟢 In a Monolith (1 Deploy)
1. Rename field + DB column.
2. Compiler flags every single caller immediately!
3. Run tests and deploy.

### 🔵 In Microservices (Expand-and-Contract — Zero Downtime!)
External consumers (mobile apps, other teams) **won't update at the same instant**!
1. **Expand (DB + API)**: Add nullable \`mobile_number\`; populate **both** \`user_phone\` and \`mobile_number\` in JSON responses & DB writes.
2. **Backfill**: Copy historical \`user_phone\` values into \`mobile_number\`.
3. **Migrate**: Notify consumers to read \`mobile_number\`; track metrics on \`user_phone\` usage.
4. **Contract**: Once old usage drops to **0%**, drop \`user_phone\` cleanly!`,
    codeSnippet: `// Phase 1 (Expand): return BOTH fields so old & new clients work seamlessly!
{
  "id": 10,
  "user_phone": "+91-9876543210",
  "mobile_number": "+91-9876543210"
}`,
    codeLang: 'json',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: '@Transactional only works inside ONE database.',
    mentalModel:
      'Cross-service consistency replaces a single ACID @Transactional with the Saga pattern and eventual consistency. Each service commits its own local transaction and publishes events; if a later step fails, compensating actions undo earlier reservations.',
    question: 'Scenario: Two microservices (`Order` and `Inventory`) need to keep stock counts accurate when a user buys an item. In a monolith you used `@Transactional`. What replaces it in microservices?',
    answerMarkdown: `### Why \`@Transactional\` Can't Cross Two Services
\`OrderService\` and \`InventoryService\` have **separate databases** — Spring's \`JpaTransactionManager\` cannot roll back another microservice's Postgres DB!

### The Replacement: **Saga Pattern**
\`\`\`text
HAPPY PATH:
  1. Order created as PENDING (Orders DB local tx)
  2. Inventory reserves stock -> StockReserved
  3. Payment charges card     -> PaymentCharged
  4. Order marked CONFIRMED   ✅

FAILURE PATH (if Payment declines!):
  3. Payment emits PaymentFailed ❌
  4. Inventory runs COMPENSATING action: ReleaseStock (+1 back!)
  5. Order marked CANCELLED
\`\`\`
Always pair every Saga step with **idempotency keys** and the **Outbox Pattern** so messages never get lost or double-applied!`,
    codeSnippet: `// Forward steps:      ReserveStock -> ChargePayment -> ConfirmOrder
// Compensating steps: ReleaseStock <- RefundPayment <- CancelOrder`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-028',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Stabilize first, modularize second, extract one pilot service third.',
    mentalModel:
      'I would propose a four-phase zero-freeze roadmap: first add observability and characterization tests around the monolith, second modularize it internally, third stand up an API Gateway and extract one low-risk high-value pilot service via Strangler Fig, and fourth extract remaining services only where business value justifies it.',
    question: 'Scenario: A legacy monolith has 150 tables and zero tests. Management wants it moved to microservices with **zero feature freeze**. How do you pitch a realistic roadmap?',
    answerMarkdown: `### Step-by-Step Roadmap Executives Actually Approve

1. **Phase 1 — Safety Net (Weeks 1–4)**: Add **high-level API characterization tests** (record real inputs/outputs) + centralized logging/metrics. *Never extract code you can't verify!*
2. **Phase 2 — Untangle Internally (Months 1–3)**: Group the 150 tables into clear **domain packages** inside the monolith; block bad imports with ArchUnit.
3. **Phase 3 — Pilot Extraction (Month 4)**: Put an **API Gateway** in front, extract **1** loosely coupled, high-pain service (like Notifications or PDF Export) to prove CI/CD, K8s, monitoring, and on-call!
4. **Phase 4 — Value-Driven Extraction (Ongoing)**: Keep extracting *only* high-scale / fast-changing domains. **Leave stable, boring modules inside the monolith!**`,
    codeSnippet: `Measure success by:
  [x] Faster deploy frequency
  [x] Fewer production outages
  [x] Shorter incident recovery time
(NOT "0 lines left in the monolith"!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One ID carried across every HTTP call, Kafka message, and log line.',
    mentalModel:
      'The missing piece is distributed tracing with correlated structured logs. Using OpenTelemetry or Micrometer Tracing to propagate a single traceId across gateways, REST calls, Kafka headers, and JSON logs turns a four-hour grep hunt into a ten-second waterfall lookup.',
    question: 'Scenario: A new engineer joins your team and complains that a single customer bug now takes **4 hours** to trace instead of 10 minutes in the monolith. What tooling is missing?',
    answerMarkdown: `### What's Happening Today
Without a shared **\`traceId\`**, engineers have to manually SSH/grep through 15 separate services guessing which timestamp belongs to Customer X!

### The Fix Stack (3 Pieces)
1. **OpenTelemetry / Micrometer Tracing** (built into Spring Boot 3!): Generates one unique \`traceId\` at the API Gateway and forwards it automatically in \`traceparent\` HTTP & Kafka headers!
2. **Structured JSON Logs -> ELK / Grafana Loki**: Every log line prints \`traceId\` so **one search** shows logs from all 15 services in exact chronological order!
3. **Trace UI (Jaeger / Grafana Tempo)**: Click the \`traceId\` to view a visual timeline highlighting which exact service threw the error or took 3 seconds!`,
    codeSnippet: `logging:
  pattern:
    level: "%5p [trace=%X{traceId:-},span=%X{spanId:-}]"
management:
  tracing:
    sampling:
      probability: 1.0 # 1.0 in dev; tune (e.g. 0.1) in high-volume prod!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
  q({
    questionId: 'MS-MVM-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Micro means cohesive business capability, not literally 100 lines of code.',
    mentalModel:
      'Services that are too small—called nanoservices—add network latency, operational sprawl, and constant cross-service refactoring without delivering real autonomy. Right-size each service to a cohesive DDD Bounded Context.',
    question: 'Scenario: Should **every** service in a microservices architecture be tiny ("nanoservice" — 100 lines of code, 1 endpoint)? What goes wrong if services are too small?',
    answerMarkdown: `### "Micro" Does NOT Mean "Tiny"!
A good microservice is sized around a **cohesive business capability** (Bounded Context) — NOT a single endpoint or table!

### What Breaks When You Build Nanoservices
- **Latency explodes**: One screen has to hop across 15 tiny services!
- **Operational sprawl**: 80 repos, 80 CI/CD pipelines, 80 alert rules, 80 Docker images for 20 developers!
- **Refactor nightmare**: One tiny feature change requires coordinating PRs in 6 repos!

### Good Sizing Test
Can **one Two-Pizza Team** clearly explain this service's business purpose in **one sentence** and deploy it **independently**? If yes, it's right-sized!`,
    codeSnippet: `// ❌ Nanoservices (way too small):
//    CreateUserEmailService | ValidatePhoneService | SaveZipCodeService
// ✅ Right-sized microservices:
//    UserProfileService | OrderService | PaymentService | NotificationService`,
    codeLang: 'text',
    tags: ['Microservices', 'Architecture', 'Scenario'],
  }),
];
