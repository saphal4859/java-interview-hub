import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-EC-30';
const CONCEPT = 'microservices.architecture-and-communication.eventual-consistency';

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
    tags: ['Microservices', 'Eventual Consistency'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const EVENTUAL_CONSISTENCY_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-EC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Eventual Consistency** in plain English?',
    answerMarkdown: `### Bank Transfer / Social Media Likes Analogy!

**Eventual Consistency** guarantees that if no new updates are made, **all copies/services will eventually converge to the exact same value** — usually within milliseconds to seconds!

- **Real-world example**: You change your profile photo on Instagram. For 2 seconds, your mobile app shows the new photo while your friend's browser shows the old one. Then both match! That's **eventual consistency**!`,
    codeSnippet: `t=0ms:   UserService DB updated:  avatar = "new.png"
t=50ms:  Kafka event emitted:     UserAvatarUpdated("new.png")
t=120ms: CommentService DB still: avatar = "old.png"  (briefly stale!)
t=200ms: CommentService updated:  avatar = "new.png"  (CONVERGED! ✅)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Foundation'],
  }),
  q({
    questionId: 'MS-EC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Compare **Strong Consistency** vs **Eventual Consistency**.',
    answerMarkdown: `### Instant Truth vs Speed & Availability

| Feature | 🔒 Strong Consistency | ⚡ Eventual Consistency |
|---|---|---|
| **Read after write** | **Always** sees latest value | May briefly see old value |
| **Latency** | Higher (must wait for all replicas/locks) | **Ultra-low** (write locally, sync async!) |
| **Availability** | Drops if a node/service is down | **Stays UP** even during outages! |
| **Best for** | **Bank balances, seat booking, inventory** | **Feeds, likes, search indexes, email, analytics** |`,
    codeSnippet: `Strong consistency   -> ACID transactions, Raft/Paxos, synchronous locks
Eventual consistency -> Kafka events, read replicas, CDN caches, DNS!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Foundation'],
  }),
  q({
    questionId: 'MS-EC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **CAP Theorem**, and how does it explain Eventual Consistency?',
    answerMarkdown: `### Pick 2 During a Network Partition!

In any distributed system:
- **C — Consistency**: Every read receives the most recent write.
- **A — Availability**: Every request gets a (non-error) response.
- **P — Partition Tolerance**: System keeps working even if network drops packets between nodes (**mandatory in real networks!**).

So during a network split, you must choose:
- **CP** (Strong Consistency — refuse writes on minority side, e.g., etcd/Postgres primary).
- **AP** (**Eventual Consistency** — keep serving slightly stale data, sync later, e.g., Cassandra/DynamoDB/Eureka!).`,
    codeSnippet: `        C (Consistency)
       / \\
     CP   CA (impossible in real distributed networks!)
     /     \\
    P ----- A (Availability)
       AP  <-- Eventual Consistency lives here!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Foundation'],
  }),
  q({
    questionId: 'MS-EC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What does **BASE** stand for (contrast with **ACID**)?',
    answerMarkdown: `### The Philosophy Behind Eventual Consistency

- **ACID** (traditional single DB): Atomicity, Consistency, Isolation, Durability.
- **BASE** (distributed systems):
  - **B**asically **A**vailable — stays up even with partial failures.
  - **S**oft state — state may change over time without new input (syncing!).
  - **E**ventually consistent — converges once updates finish propagating.`,
    codeSnippet: `Single DB (Monolith) -> ACID
Distributed Services -> BASE + Sagas + Idempotency`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Foundation'],
  }),
  q({
    questionId: 'MS-EC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which feature is the **BEST** candidate for **eventual consistency** rather than strong consistency?',
    options: [
      { id: 'A', text: 'Preventing double-booking of the last airplane seat' },
      { id: 'B', text: 'Deducting funds from a bank wallet' },
      { id: 'C', text: 'Updating the "like count" and search index for a blog post' },
      { id: 'D', text: 'Validating a unique username during signup' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### High Scale + Tolerance for 1-Second Staleness

Like counts, view counts, and search indexes tolerate brief staleness effortlessly — avoiding global locks and boosting throughput massively!`,
    codeSnippet: `// Money & Last Seat -> Strong | Likes, Search, Analytics -> Eventual!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'MCQ'],
  }),
  q({
    questionId: 'MS-EC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Read-Your-Writes Consistency**, and why does it prevent confused users?',
    answerMarkdown: `### "I Just Posted a Comment — Where Did It Go?!"

If a user writes to the **Primary DB** and immediately refreshes (reading from a **lagging Read Replica**), their own comment temporarily vanishes!

**Fixes:**
- Route a user's reads to the **Primary DB** for 2–5 seconds right after they perform a write!
- Or **optimistically update** the React UI immediately using the \`POST\` response!`,
    codeSnippet: `// After user writes -> store timestamp "lastWriteAt" in session/cookie
// If (now - lastWriteAt < 3s) -> route GET to Primary DB, else Read Replica!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Monotonic Reads Consistency**?',
    answerMarkdown: `### Never Travel Backward in Time!

If a user reads \`balance = 200\` from **Replica A**, then refreshes and hits **lagging Replica B** showing \`balance = 150\`, it looks like money vanished!

**Fix:** Sticky routing per \`userId\` to the **same replica** (unless it fails)!`,
    codeSnippet: `// Monotonic reads = once you see version V2, you never fall back to V1!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **PACELC Theorem** (an upgrade to CAP)?',
    answerMarkdown: `### Even When There Is NO Network Partition!

> *"If **P**artition, choose **A**vailability vs **C**onsistency; **E**lse (normal day!), choose **L**atency vs **C**onsistency!"*

Explains why systems like **DynamoDB / Cassandra** choose eventual consistency even when the network is healthy — to keep **read/write latency super low**!`,
    codeSnippet: `P -> A vs C  |  E (normal operation) -> L (low latency) vs C (consistency)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Quorum Reads & Writes (`W + R > N`)** in distributed databases (Dynamo / Cassandra)?',
    answerMarkdown: `### Tuning Strong vs Eventual Consistency Per Query!

- \`N\` = total replicas (e.g., **3**).
- \`W\` = replicas that must confirm a **write**.
- \`R\` = replicas queried for a **read**.

Whenever **\`W + R > N\`** (e.g., \`W=2, R=2, N=3\`), the read set and write set **must overlap by at least 1 replica** — guaranteeing you always see the latest write!`,
    codeSnippet: `N=3, W=1, R=1 -> Fast, EVENTUAL consistency (1+1 <= 3)
N=3, W=2, R=2 -> Overlap guaranteed! STRONG read consistency (2+2 > 3)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Last-Write-Wins (LWW)** vs **CRDTs** for resolving conflicts in eventually consistent systems?',
    answerMarkdown: `### Handling Simultaneous Edits

- **Last-Write-Wins (LWW)**: Keep whichever write has the newest timestamp (**simple, but can drop edits** due to clock skew!).
- **CRDT (Conflict-Free Replicated Data Type)**: Math structures (like additive counters / grow-only sets) that **merge automatically without losing edits** — used in **Google Docs, Redis Enterprise, Shopping Carts**!`,
    codeSnippet: `// Simple counter conflict:
// LWW:  Pod A sets 5, Pod B sets 5 -> result 5 (LOST one increment!)
// CRDT: Pod A sends +1, Pod B sends +1 -> result 6 (both kept!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Vector Clock / Version Number** conflict detection?',
    answerMarkdown: `### Never Rely on Wall-Clock Time Alone!

Server clocks drift by milliseconds! Using a monotonic **version number** (or vector clock per node) lets services reliably reject stale out-of-order events:
\`if (event.version() <= current.getVersion()) return; // ignore stale event!\``,
    codeSnippet: `// Ignore out-of-order stale event safely!
if (event.version() <= entity.getLastAppliedVersion()) {
    return; // already have newer state!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Reconciliation Job (Anti-Entropy)** in eventually consistent microservices?',
    answerMarkdown: `### Self-Healing Safety Net!

Even with Outbox + Kafka, rare bugs can cause drift between \`OrderDB\` and \`SearchIndex\`. Run a **nightly/periodic reconciliation job** that compares checksums/counts and automatically repairs any mismatched rows!`,
    codeSnippet: `// Every hour/night: compare source-of-truth vs read projection -> re-emit missing events!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Saga Compensation** relate to eventual consistency?',
    answerMarkdown: `### Embracing Imperfect Intermediate States

In a Saga, there are brief moments where **Order is \`PENDING\`** and **Stock is reserved**, while **Payment hasn't charged yet**.
- If Payment succeeds -> Order converges to **\`CONFIRMED\`**.
- If Payment fails -> compensating **\`ReleaseStock\`** runs and Order converges to **\`CANCELLED\`**!`,
    codeSnippet: `PENDING -> (success) -> CONFIRMED
PENDING -> (fail)    -> ReleaseStock -> CANCELLED`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Business-Level UI Design** for eventual consistency?',
    answerMarkdown: `### Design Honest UX Instead of Hiding Latency!

- Show status badges: **\`🟡 Pending\` -> \`🟢 Confirmed\`** (never lie!).
- Use **optimistic UI updates** in React (with rollback toast if the request fails!).
- Send a confirmation email/push once async processing completes.`,
    codeSnippet: `// Amazon & Uber use eventual consistency everywhere — users love instant feedback!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Read-Through Cache Staleness** (TTL) as a form of eventual consistency?',
    answerMarkdown: `### Bounded Staleness Window

Caching \`GET /products/10\` in Redis with a **60-second TTL** gives you **bounded eventual consistency**: even if an admin edits the price and cache eviction fails, the price converges within **at most 60 seconds**!`,
    codeSnippet: `// Combine explicit eviction on write + short TTL safety net!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **DNS Propagation** teach eventual consistency?',
    answerMarkdown: `### Classic Real-World Example

When you point \`example.com\` to a new IP, resolvers worldwide cache the old IP until TTL expires. Some users hit the old server, some hit the new server — until everyone converges!`,
    codeSnippet: `// Always keep both old & new servers healthy during DNS cutover!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Stale Out-of-Order Event** overwrite bug?',
    answerMarkdown: `### Version 3 Overwritten by Delayed Version 2!

Suppose \`PriceChanged(v2, $50)\` gets delayed in the network and arrives **after** \`PriceChanged(v3, $60)\`. Without version checking, the consumer overwrites \`$60\` back to \`$50\`!

**Fix:** Always carry a monotonic **\`version\` / \`sequenceNumber\`** and ignore events with \`event.version <= db.version\`!`,
    codeSnippet: `UPDATE catalog_view
SET price = :price, version = :version
WHERE product_id = :id AND version < :version;`,
    codeLang: 'sql',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Causal Consistency**?',
    answerMarkdown: `### Preserve Cause-Before-Effect Order!

If **Post Created** causes **Comment Added**, every user should see the **Post** before seeing the **Comment** — while two unrelated posts can appear in any order!`,
    codeSnippet: `// Post -> Comment (causally related: MUST stay ordered!)
// Post A vs Post B (unrelated: order doesn't matter!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When should you **reject** eventual consistency and enforce **strong consistency**?',
    answerMarkdown: `### Invariants That Cost Real Money or Trust!

- Double-spending a bank balance.
- Overselling a unique concert ticket / airplane seat.
- Duplicate unique email/username signup.
- Granting/revoking critical admin security permissions.`,
    codeSnippet: `// Use DB UNIQUE constraints, atomic SQL UPDATE, or pessimistic locks for strict invariants!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In a distributed store with `N = 3` replicas, which `(W, R)` combination guarantees that reads overlap with the latest write?',
    options: [
      { id: 'A', text: 'W = 1, R = 1' },
      { id: 'B', text: 'W = 1, R = 2' },
      { id: 'C', text: 'W = 2, R = 2' },
      { id: 'D', text: 'W = 0, R = 3' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Quorum Overlap: \`W + R > N\`

\`2 + 2 = 4 > 3\`, guaranteeing at least **1 replica** in common between the write and read! (Note: \`W=1, R=2\` gives \`3 = 3\`, not strictly greater — 1 replica could still miss!)`,
    codeSnippet: `// W + R > N  -->  2 + 2 > 3 (strict overlap guaranteed!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'MCQ'],
  }),
  q({
    questionId: 'MS-EC-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user edits their shipping address (`PUT /address`), clicks Back immediately (`GET /address`), and sees their **OLD** address because reads hit a lagging Postgres read replica! Fix?',
    answerMarkdown: `### Read-Your-Writes Consistency!

Right after a user writes, route their reads to the **Primary DB** for ~3 seconds (or return the updated DTO from \`PUT\` and update client state directly)!`,
    codeSnippet: `// Route writer's own reads to Primary briefly -> eliminates "my edit vanished!" bug!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An e-commerce `SearchService` (Elasticsearch) drifts out of sync with `CatalogService` (Postgres) after a weekend outage — 200 products show wrong prices! How do you recover AND prevent recurrence?',
    answerMarkdown: `### Recover + Prevent

1. **Recover now**: Run an **idempotent backfill / reconciliation job** comparing Postgres vs Elasticsearch and re-indexing mismatched SKUs!
2. **Prevent**: Use **Outbox Pattern / Debezium CDC** + **monotonic version guard** (\`version < event.version\`) + **daily checksum reconciliation**!`,
    codeSnippet: `// Detect drift automatically: metric = abs(postgres_count - elastic_count)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A product price updates `$100 -> $120` (v2) then `$120 -> $90` (v3). Due to retry lag, v2 arrives **after** v3, resetting the displayed price to `$120`! Fix?',
    answerMarkdown: `### Version-Guarded Conditional Update!

Include monotonic \`version\` in every event and apply the update **only if \`event.version > stored.version\`**!`,
    codeSnippet: `UPDATE search_products SET price = :price, version = :v WHERE id = :id AND version < :v;`,
    codeLang: 'sql',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user deletes their account, and 500ms later their browser cache/replica still lets them view their old dashboard briefly. Acceptable?',
    answerMarkdown: `### Security Revocation Needs Strong Consistency!

Unlike a product title, **auth revocation** (logout, ban, account delete) must take effect quickly — keep a tiny **Redis denylist/active-session check** (strongly consistent!) rather than waiting on lagging replicas.`,
    codeSnippet: `// Product views -> eventual OK | Security/Auth bans -> strong (Redis/Primary)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two pods concurrently increment a cached view counter by reading `100`, adding `1`, and writing `101` — losing thousands of views! Fix?',
    answerMarkdown: `### Never Do Read-Modify-Write Across Replicas!

Use an **atomic operation** (**Redis \`INCR\`** or SQL **\`SET views = views + 1\`**) or a **CRDT G-Counter**!`,
    codeSnippet: `INCR post:42:views   # Atomic single-step increment in Redis!`,
    codeLang: 'bash',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user places an order and is redirected to `/orders/42`, which returns **`404 Not Found`** for 1 second because the CQRS read DB hasn\'t consumed `OrderPlaced` yet! Fix?',
    answerMarkdown: `### Graceful UI + Fallback Read

1. Show **\`"Creating your order..."\`** spinner and poll with backoff for 1–2s!
2. Or on \`404\` for a fresh ID, fall back to the **write-side primary endpoint** (or include the created order snapshot in the redirect state)!`,
    codeSnippet: `// Return full created OrderDto from POST /orders so UI renders immediately!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A customer in Mumbai refreshes their feed and sees **12 likes**, refreshes again and sees **9 likes**, then **12 likes**. Which consistency anomaly is this?',
    answerMarkdown: `### Non-Monotonic Reads!

The load balancer bounced the user between a caught-up replica (12) and a lagging replica (9)! Stick each user to a single replica or serve from a single shared Redis cache.`,
    codeSnippet: `// Bounce between Replica A (12) and Replica B (9) = broken Monotonic Reads!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You\'re designing a **multi-region shopping cart**. Should you pick **CP** or **AP**?',
    answerMarkdown: `### AP (Always Let Customers Add to Cart!)

Refusing "Add to Cart" during a network blip literally **loses sales**! Use **AP + Eventual Consistency** (like Amazon's Dynamo paper) and **merge cart items** on conflict (union of sets) — switching to **strong consistency** only at final **Payment/Inventory Checkout**!`,
    codeSnippet: `Browse & Cart -> AP (always available!) | Checkout & Payment -> Strong / Saga!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How do you measure whether your eventually consistent pipeline is healthy in production?',
    answerMarkdown: `### Track **Replication / Convergence Lag**!

Expose a Prometheus metric measuring \`now - event.occurredAt()\` on the consumer side (p50, p95, p99 end-to-end sync delay) — alert if p99 lag exceeds your SLA (e.g., > 5 seconds)!`,
    codeSnippet: `// Healthy SLA: p99 convergence lag < 500ms; alert if > 5s!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A product manager demands "100% instant strong consistency across ALL 15 microservices." How do you push back constructively?',
    answerMarkdown: `### Explain the Cost Clearly Using Business Terms!

Global strong consistency across 15 services requires distributed locks/2PC — meaning:
- If **any 1 service** blinks, **the whole site stops**.
- **5x–10x slower** latency for every user.

Identify the **1–2 truly critical operations** (money & final stock) that need strict guarantees, and use fast, reliable **eventual consistency** everywhere else!`,
    codeSnippet: `// Hybrid truth: Strong where money/inventory demands it; Eventual everywhere else!`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
];
