import type { Question } from '../types.js';

const TS = '2026-12-30T13:15:00.000Z';
const BATCH = 'MS-EC-30-V3';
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
    hint: 'Updates propagate asynchronously, so copies may briefly differ before matching.',
    mentalModel:
      'Eventual consistency guarantees that once updates stop, all services and replicas converge to the same value—typically within milliseconds to seconds—trading brief staleness for lower latency and higher availability.',
    question: 'What is **Eventual Consistency** in plain English?',
    answerMarkdown: `**Eventual consistency** means different copies of your data do not update at the exact same instant, **but** if no new changes arrive, they all converge to the same value shortly after (often milliseconds to a few seconds).

For example, when you update your profile photo, your own screen shows the new photo right away while a comment service takes 200 ms to catch up from an event. Both soon match.`,
    codeSnippet: `t=0ms:   UserService updated     -> avatar="new.png"
t=50ms:  Event sent via Kafka    -> UserAvatarUpdated
t=120ms: CommentService DB still -> avatar="old.png" (briefly stale)
t=200ms: CommentService updated  -> avatar="new.png" (converged)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Foundation'],
  }),
  q({
    questionId: 'MS-EC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Compare freshness, latency, availability, and typical use cases.',
    mentalModel:
      'Strong consistency guarantees every read sees the latest write at the cost of latency and availability during failures. Eventual consistency prioritizes speed and availability, tolerating short sync delays.',
    question: 'Compare **Strong Consistency** vs **Eventual Consistency**.',
    answerMarkdown: `| Aspect | Strong Consistency | Eventual Consistency |
|---|---|---|
| **Read after write** | Always returns latest value | May briefly return previous value |
| **Latency** | Higher (locks / sync replication) | Lower (write locally, propagate async) |
| **Availability** | Drops when required nodes fail | Keeps serving during partial outages |
| **Best for** | Bank balances, seat booking, stock | Feeds, likes, search indexes, emails |

Most systems mix both: strong consistency for critical invariants (money, last seat) and eventual consistency everywhere else.`,
    codeSnippet: `Strong   -> ACID transactions, consensus (Raft/Paxos)
Eventual -> Kafka events, read replicas, caches, DNS`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Foundation'],
  }),
  q({
    questionId: 'MS-EC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'During a network partition, choose Consistency (CP) or Availability (AP).',
    mentalModel:
      'CAP states that during a network partition (P), a distributed system must trade off between strong Consistency (C) and Availability (A). Eventual consistency belongs to AP systems that keep serving data while syncing later.',
    question: 'What is the **CAP Theorem**, and how does it explain Eventual Consistency?',
    answerMarkdown: `The **CAP theorem** says a distributed data store can guarantee at most two of three properties simultaneously:
- **C — Consistency:** Every read returns the most recent write.
- **A — Availability:** Every non-failing node answers requests with a valid response.
- **P — Partition tolerance:** The system keeps working despite dropped messages between nodes.

Because real networks can always partition, you must choose **CP** (reject writes on the minority side to keep data strictly consistent, like \`etcd\`) or **AP** (keep accepting reads/writes and sync later using **eventual consistency**, like Cassandra or Eureka).`,
    codeSnippet: `// Partition happens -> choose CP (strong consistency) or AP (eventual consistency)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Foundation'],
  }),
  q({
    questionId: 'MS-EC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Basically Available, Soft state, Eventual consistency.',
    mentalModel:
      'BASE is the distributed-systems counterpart to ACID: stay Basically Available during failures, allow Soft state that updates asynchronously, and converge toward Eventual consistency.',
    question: 'What does **BASE** stand for (contrast with **ACID**)?',
    answerMarkdown: `Where single relational databases rely on **ACID** (Atomicity, Consistency, Isolation, Durability), distributed systems often adopt **BASE**:
- **Basically Available:** Keeps responding even when parts of the system are degraded.
- **Soft state:** Intermediate data may change over time as background updates arrive.
- **Eventual consistency:** Once updates settle, all copies agree.`,
    codeSnippet: `Single DB (ACID) <-> Distributed services (BASE + Sagas + Idempotency)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Foundation'],
  }),
  q({
    questionId: 'MS-EC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Pick the feature that easily tolerates a second of staleness.',
    mentalModel:
      'Like counts and search indexes easily tolerate brief staleness, making them ideal for eventual consistency without hurting correctness.',
    question: 'Which feature is the **BEST** candidate for **eventual consistency** rather than strong consistency?',
    options: [
      { id: 'A', text: 'Preventing double-booking of the last airplane seat' },
      { id: 'B', text: 'Deducting funds from a bank wallet' },
      { id: 'C', text: 'Updating the "like count" and search index for a blog post' },
      { id: 'D', text: 'Validating a unique username during signup' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `**Correct answer: C.**

Like counts and search indexes do not cause financial or legal harm if they lag by a second. Seat booking, wallet deductions, and unique usernames require strict consistency guarantees.`,
    codeSnippet: `// Money / seats / unique constraints -> strong | Likes / search -> eventual`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'MCQ'],
  }),
  q({
    questionId: 'MS-EC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Make sure a user always sees the change they just saved.',
    mentalModel:
      'Read-your-writes guarantees a user sees their own latest write immediately—usually by routing their reads to the primary DB briefly after a write or updating the UI from the POST/PUT response.',
    question: 'What is **Read-Your-Writes Consistency**, and why does it prevent confused users?',
    answerMarkdown: `If a user submits a comment to the **primary DB** and refreshes right away, hitting a slightly lagging **read replica** makes the comment look like it disappeared.

**Read-your-writes consistency** prevents that. Either route that user's reads to the primary DB for a few seconds after a write, or update the client UI directly from the write API's response payload.`,
    codeSnippet: `// Track lastWriteAt per user; if < 3s ago -> read from Primary, else Read Replica`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Once a user sees newer data, they should never refresh and see older data.',
    mentalModel:
      'Monotonic reads ensure a user never observes time going backward (for example, seeing v2 on one refresh and lagging v1 on the next), usually by pinning reads to the same replica.',
    question: 'What is **Monotonic Reads Consistency**?',
    answerMarkdown: `**Monotonic reads** guarantee that once a user sees a newer version of a record, subsequent reads will never go backward to an older version. Without it, refreshing between a caught-up replica (\`balance = 200\`) and a lagging replica (\`balance = 150\`) looks like data vanished. Pinning a user's reads to the same replica fixes it.`,
    codeSnippet: `// Seen v2 -> future reads must return v2 or newer, never v1`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Adds the normal-operation trade-off: Latency vs Consistency.',
    mentalModel:
      'PACELC extends CAP: if there is a Partition (P), trade off Availability vs Consistency; Else (E, normal operation), trade off Latency vs Consistency.',
    question: 'What is **PACELC Theorem** (an upgrade to CAP)?',
    answerMarkdown: `CAP describes behavior only during rare network partitions. **PACELC** adds the everyday trade-off:
- If there is a **P**artition: choose **A**vailability or **C**onsistency.
- **E**lse (normal operation): choose lower **L**atency or stronger **C**onsistency.

This explains why databases like DynamoDB or Cassandra support eventual consistency even when the network is healthy—to respond faster without waiting for all replicas.`,
    codeSnippet: `P -> A vs C  |  E (normal operation) -> L (latency) vs C (consistency)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Make sure the number of replicas written plus read exceeds total replicas (W + R > N).',
    mentalModel:
      'With N replicas, configuring W + R > N ensures read and write sets overlap by at least one replica—yielding strongly consistent reads over a replicated store.',
    question: 'What is **Quorum Reads & Writes (`W + R > N`)** in distributed databases (Dynamo / Cassandra)?',
    answerMarkdown: `For data stored across **\`N\`** replicas, **\`W\`** is the number of replicas that must confirm a write, and **\`R\`** is the number queried during a read.

Whenever **\`W + R > N\`** (for example, \`N=3, W=2, R=2\`), the write set and read set are guaranteed to overlap on at least one up-to-date replica. When \`W + R <= N\`, reads are faster but eventually consistent.`,
    codeSnippet: `N=3, W=1, R=1 -> fast, eventual  (1 + 1 <= 3)
N=3, W=2, R=2 -> overlap, strong (2 + 2 >  3)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'LWW picks the newest timestamp (can drop edits); CRDTs merge automatically.',
    mentalModel:
      'Last-Write-Wins keeps the update with the latest timestamp—simple but vulnerable to clock skew and lost updates. CRDTs are data structures that merge concurrent updates deterministically without losing changes.',
    question: 'What is **Last-Write-Wins (LWW)** vs **CRDTs** for resolving conflicts in eventually consistent systems?',
    answerMarkdown: `When two nodes edit the same record concurrently:
- **Last-Write-Wins (LWW):** Keeps whichever write carries the higher timestamp. Simple, but clock drift or concurrent edits can silently overwrite one update.
- **CRDT (Conflict-Free Replicated Data Type):** Specialized data structures (like grow-only sets or additive counters) whose operations commute and merge safely without coordination—used in collaborative editors and distributed counters.`,
    codeSnippet: `// Concurrent +1 on two nodes:
// LWW  -> keeps 5 (drops one update)
// CRDT -> merges deltas -> 6 (both preserved)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Monotonic version numbers beat unreliable server wall-clock timestamps.',
    mentalModel:
      'Server clocks drift, so attach a monotonic version number (or vector clock) to events and ignore any incoming update whose version is not newer than the stored version.',
    question: 'What is **Vector Clock / Version Number** conflict detection?',
    answerMarkdown: `Comparing wall-clock timestamps across servers is risky because clocks can drift by milliseconds. Attaching a **monotonic version number** (or vector clock for multi-writer systems) lets consumers reliably tell which update is newer and safely drop stale, out-of-order events.`,
    codeSnippet: `if (event.version() <= entity.getLastAppliedVersion()) {
    return; // ignore stale out-of-order event
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Periodically compare source of truth against derived copies and fix drift.',
    mentalModel:
      'A reconciliation (anti-entropy) job periodically compares authoritative data with derived projections or indexes, automatically repairing any missed or drifted records.',
    question: 'What is **Reconciliation Job (Anti-Entropy)** in eventually consistent microservices?',
    answerMarkdown: `Even with solid event pipelines, unexpected bugs or manual DB fixes can leave a search index or read table slightly out of sync. A scheduled **reconciliation job** compares row counts or checksums against the source of truth and re-emits or repairs any mismatched records automatically.`,
    codeSnippet: `// Nightly check: compare Postgres counts/checksums vs Elasticsearch -> repair drift`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Intermediate steps stay briefly visible until the Saga confirms or compensates.',
    mentalModel:
      'During a Saga, data sits temporarily in an intermediate state such as PENDING before converging to CONFIRMED on success or CANCELLED via compensating actions on failure.',
    question: 'How does **Saga Compensation** relate to eventual consistency?',
    answerMarkdown: `In a Saga, services commit their local transactions at different times, so there is a brief window where an order is \`PENDING\` and stock is reserved before payment completes. On success the state converges to \`CONFIRMED\`; on failure, compensating actions release the reservation and converge the order to \`CANCELLED\`.`,
    codeSnippet: `PENDING -> (payment ok)   -> CONFIRMED
PENDING -> (payment fail) -> ReleaseStock -> CANCELLED`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Expose truthful processing states in the UI instead of hiding async delays.',
    mentalModel:
      'Design UI flows honestly around eventual consistency using Pending/Confirmed badges, optimistic updates with rollback on failure, and async notifications when work finishes.',
    question: 'What is **Business-Level UI Design** for eventual consistency?',
    answerMarkdown: `Good UX makes eventual consistency feel natural instead of buggy: show clear status labels (\`Pending\` → \`Confirmed\`), use optimistic updates in the frontend where safe (reverting with a message if a write fails), and send a push/email alert once background processing completes.`,
    codeSnippet: `// Clear state transitions beat misleading instant "Completed!" messages`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'A cache TTL puts an upper bound on how long stale data can survive.',
    mentalModel:
      'Caching with a TTL creates bounded eventual consistency—even if an invalidation event fails, stale entries expire and refresh once the TTL passes.',
    question: 'What is **Read-Through Cache Staleness** (TTL) as a form of eventual consistency?',
    answerMarkdown: `Storing database results in Redis with a TTL (say, 60 seconds) means reads can serve slightly outdated values for up to that window. Combining explicit cache eviction on writes with a short TTL gives you fast reads **and** a guaranteed upper bound on staleness if an eviction ever fails.`,
    codeSnippet: `// Best practice: explicit evict on update + short TTL safety net`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Resolvers worldwide keep old IPs until DNS TTL expires.',
    mentalModel:
      'DNS propagation is a classic example of eventual consistency: resolvers cache old IP mappings until their TTL runs out, so clients temporarily reach either old or new servers before all converge.',
    question: 'How does **DNS Propagation** teach eventual consistency?',
    answerMarkdown: `When you update a domain's IP record, not every user switches at the same moment. DNS servers worldwide keep serving the cached old IP until their TTL expires, so both old and new servers receive traffic briefly until everyone converges on the new address.`,
    codeSnippet: `// Keep both old and new servers healthy during DNS cutover`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Guard updates with a monotonic version check in SQL.',
    mentalModel:
      'A delayed older event (v2) can overwrite newer state (v3) unless consumers compare versions and update only when incoming version > stored version.',
    question: 'What is **Stale Out-of-Order Event** overwrite bug?',
    answerMarkdown: `If \`PriceChanged(v2, $50)\` gets delayed and arrives after \`PriceChanged(v3, $60)\`, blindly applying every event reverts the price back to \`$50\`. Protect consumers with a conditional version check so updates apply only when the incoming version is strictly newer.`,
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
    hint: 'Preserve cause-before-effect order across related events.',
    mentalModel:
      'Causal consistency guarantees causally linked events (like a post and its reply) appear in order to everyone, while unrelated events can be observed in any order.',
    question: 'What is **Causal Consistency**?',
    answerMarkdown: `**Causal consistency** preserves cause-and-effect ordering: if a user creates a post and someone replies to it, every viewer should see the post before the reply. Two unrelated posts made simultaneously have no causal link and can appear in different orders on different nodes.`,
    codeSnippet: `// Post -> Reply (must stay ordered) | Post A vs Post B (order unimportant)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Avoid eventual consistency when a brief inconsistency causes double-spend or overselling.',
    mentalModel:
      'Require strong consistency for strict business invariants such as bank balances, unique usernames, last-seat inventory, and security revocations.',
    question: 'When should you **reject** eventual consistency and enforce **strong consistency**?',
    answerMarkdown: `Use strong consistency (DB constraints, atomic SQL updates, or locks) whenever brief inconsistency creates serious harm:
- Bank balance deductions (preventing double-spending).
- Limited inventory like concert seats or flight tickets (preventing overselling).
- Unique identifiers like signup emails.
- Security revocations (banned users or revoked tokens).`,
    codeSnippet: `// Enforce strict invariants on the authoritative DB with UNIQUE / locks / atomic SQL`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency'],
  }),
  q({
    questionId: 'MS-EC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Apply W + R > N.',
    mentalModel:
      'With N = 3 replicas, W = 2 and R = 2 satisfies W + R > N (4 > 3), guaranteeing at least one overlapping replica between writes and reads.',
    question: 'In a distributed store with `N = 3` replicas, which `(W, R)` combination guarantees that reads overlap with the latest write?',
    options: [
      { id: 'A', text: 'W = 1, R = 1' },
      { id: 'B', text: 'W = 1, R = 2' },
      { id: 'C', text: 'W = 2, R = 2' },
      { id: 'D', text: 'W = 0, R = 3' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `**Correct answer: C — \`W = 2, R = 2\`.**

Because \`2 + 2 = 4 > 3\`, the read quorum and write quorum must share at least one replica containing the newest write. Option B (\`1 + 2 = 3\`) does not guarantee overlap.`,
    codeSnippet: `// W + R > N  =>  2 + 2 > 3`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'MCQ'],
  }),
  q({
    questionId: 'MS-EC-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Ensure read-your-writes for a short window after updates.',
    mentalModel:
      'Route the user’s reads to the primary DB for a few seconds after a write—or update client state directly from the PUT response—to avoid showing stale read-replica data.',
    question: 'Scenario: A user edits their shipping address (`PUT /address`), clicks Back immediately (`GET /address`), and sees their **OLD** address because reads hit a lagging Postgres read replica! Fix?',
    answerMarkdown: `This breaks **read-your-writes consistency**. Fix it by recording a brief timestamp (e.g., in session or cookie) after a write and routing that user's reads to the **primary DB** for 2–5 seconds—or by updating the frontend state immediately from the \`PUT\` response.`,
    codeSnippet: `// If (now - lastWriteAt < 3s) -> Primary DB; else -> Read Replica`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Repair current drift via backfill, then harden the sync pipeline.',
    mentalModel:
      'Run an idempotent reconciliation job to re-index drifted SKUs from Postgres into Elasticsearch now, then prevent recurrence with Outbox/CDC, version-guarded updates, and scheduled drift checks.',
    question: 'Scenario: An e-commerce `SearchService` (Elasticsearch) drifts out of sync with `CatalogService` (Postgres) after a weekend outage — 200 products show wrong prices! How do you recover AND prevent recurrence?',
    answerMarkdown: `First **recover**: run an idempotent backfill or reconciliation job that reads authoritative rows from Postgres and updates mismatched entries in Elasticsearch.

Then **prevent**: publish updates via the **Outbox pattern or Debezium CDC**, guard Elasticsearch updates with monotonic version checks, and alert on a daily drift metric comparing Postgres against Elasticsearch.`,
    codeSnippet: `// Track drift metric: abs(postgres_count - elastic_count) + sample checksums`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Add a WHERE version < incomingVersion guard.',
    mentalModel:
      'Include a monotonic version in every price event and update the read table only when version < :v so delayed older events never overwrite newer prices.',
    question: 'Scenario: A product price updates `$100 -> $120` (v2) then `$120 -> $90` (v3). Due to retry lag, v2 arrives **after** v3, resetting the displayed price to `$120`! Fix?',
    answerMarkdown: `Carry a monotonic **\`version\`** on every price change event and guard the consumer's SQL update so older versions are silently ignored.`,
    codeSnippet: `UPDATE search_products
SET price = :price, version = :v
WHERE id = :id AND version < :v;`,
    codeLang: 'sql',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Security revocations should not rely on lagging replicas.',
    mentalModel:
      'No—auth revocation and account deletion need near-strong consistency. Check a centralized Redis denylist or primary DB rather than relying on lagging caches or replicas.',
    question: 'Scenario: A user deletes their account, and 500ms later their browser cache/replica still lets them view their old dashboard briefly. Acceptable?',
    answerMarkdown: `Usually **no** for security actions like account deletion, bans, or token revocation. Keep a fast, strongly consistent check (such as a shared **Redis** denylist or primary DB lookup for active session status) so revoked access stops immediately.`,
    codeSnippet: `// Product views -> eventual OK | Auth revocation & bans -> strong`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use atomic increment operations instead of read-modify-write.',
    mentalModel:
      'Concurrent read-modify-write loses increments. Replace it with atomic Redis INCR, SQL SET views = views + 1, or a CRDT counter.',
    question: 'Scenario: Two pods concurrently increment a cached view counter by reading `100`, adding `1`, and writing `101` — losing thousands of views! Fix?',
    answerMarkdown: `Never implement shared counters with read-modify-write across pods. Use an **atomic operation** such as Redis \`INCR\`, a SQL update (\`SET views = views + 1\`), or a CRDT counter so concurrent updates never overwrite one another.`,
    codeSnippet: `INCR post:42:views`,
    codeLang: 'bash',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use the write response directly or fall back briefly while the projection catches up.',
    mentalModel:
      'Return the created order DTO from POST /orders so the UI renders immediately, and show a brief loading state/retry if a direct GET arrives before the CQRS projection updates.',
    question: 'Scenario: A user places an order and is redirected to `/orders/42`, which returns **`404 Not Found`** for 1 second because the CQRS read DB hasn\'t consumed `OrderPlaced` yet! Fix?',
    answerMarkdown: `Return the newly created order summary right inside the \`POST /orders\` response so the frontend renders immediately without waiting for the read DB. If someone loads \`/orders/42\` directly during that brief gap, retry with a short backoff or fall back to the write-side primary database.`,
    codeSnippet: `// Return created OrderDto from POST /orders for instant UI rendering`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Moving backward between a newer and older value on refresh.',
    mentalModel:
      'That is a non-monotonic read caused by load balancing across replicas with different lag. Pin the user’s reads to one replica or serve the counter from one shared cache.',
    question: 'Scenario: A customer in Mumbai refreshes their feed and sees **12 likes**, refreshes again and sees **9 likes**, then **12 likes**. Which consistency anomaly is this?',
    answerMarkdown: `This is a **non-monotonic read**. The load balancer sent consecutive requests to different replicas—one caught up (12) and one lagging (9). Pin reads per user to the same replica or read the count from a single shared Redis cache.`,
    codeSnippet: `// Replica A (12) -> Replica B (9) -> Replica A (12) = non-monotonic read`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Keep browsing and cart available; enforce strong consistency at checkout.',
    mentalModel:
      'Choose AP for the shopping cart so users can always add items during network issues, merging concurrent edits, and apply strong consistency only at final checkout/payment.',
    question: 'Scenario: You\'re designing a **multi-region shopping cart**. Should you pick **CP** or **AP**?',
    answerMarkdown: `Choose **AP (eventual consistency)** for the shopping cart so customers can always add items—blocking cart writes loses sales. Merge concurrent cart updates (union of items), and switch to **strong consistency** only during final inventory reservation and payment.`,
    codeSnippet: `Cart -> AP (always writable) | Checkout & Payment -> strong / Saga`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Measure end-to-end delay between event creation and consumer processing.',
    mentalModel:
      'Export end-to-end convergence lag (now - event.occurredAt()) as a Prometheus metric and alert when p99 lag exceeds your SLA.',
    question: 'Scenario: How do you measure whether your eventually consistent pipeline is healthy in production?',
    answerMarkdown: `Measure **convergence (replication) lag** on consumers by recording \`now - event.occurredAt()\` as a histogram metric (p50/p95/p99), alongside Kafka consumer lag and DLQ counts. Alert whenever p99 sync lag crosses your agreed SLA (for example, 5 seconds).`,
    codeSnippet: `// Alert if p99 convergence_lag_seconds > SLA (e.g. 5s)`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
  q({
    questionId: 'MS-EC-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Explain the latency and outage trade-off of global locking across 15 services.',
    mentalModel:
      'Global strong consistency across 15 services requires distributed locks that slow every request and let one service hiccup stop the whole site. Reserve strong consistency for critical money/stock invariants and use eventual consistency elsewhere.',
    question: 'Scenario: A product manager demands "100% instant strong consistency across ALL 15 microservices." How do you push back constructively?',
    answerMarkdown: `Explain the trade-off in business terms: strict synchronous consistency across 15 services requires distributed locking (like 2PC), which dramatically increases latency and means a single slow service stops everyone from checking out.

Agree on the small set of actions that truly need strict guarantees (payments, last-unit inventory, unique accounts) and use fast, reliable eventual consistency for everything else.`,
    codeSnippet: `// Strong consistency where errors cost money; eventual where speed & uptime win`,
    codeLang: 'text',
    tags: ['Microservices', 'Eventual Consistency', 'Scenario'],
  }),
];
