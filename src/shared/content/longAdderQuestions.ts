import type { Question } from '../types.js';

const TS = '2026-12-29T16:15:00.000Z';
const BATCH = 'CON-LA-16';
const CONCEPT = 'concurrency.visibility-atomicity.longadder-vs-atomiclong';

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
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
    followUps?: Question['followUps'];
    rubric?: string[];
    tags?: string[];
    options?: Question['options'];
    correctAnswers?: string[];
  },
): Question {
  return {
    conceptId: CONCEPT,
    trackId: 'concurrency',
    groupName: 'Visibility & Atomicity',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'LongAdder', 'AtomicLong', 'Performance'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const LONG_ADDER_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-LA-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is LongAdder in Java, and why was it introduced when AtomicLong already exists?',
    hint: 'Introduced in **Java 8** (`java.util.concurrent.atomic`) to solve **`AtomicLong`’s CAS contention bottleneck** under **high concurrency** by **striping updates across a dynamic `Cell[]` array**!',
    mentalModel:
      '`AtomicLong` keeps **one single `volatile long` variable** — so when 32 or 64 CPU cores increment it simultaneously, every core hammers the **exact same CPU cache line**, causing constant **CAS failures, spin retries, and MESI cache-invalidation storms**! **`LongAdder`** (introduced in **Java 8**, extending `Striped64`) flips that design on its head: instead of fighting over one variable, it spreads writes across a **base value + an array of cache-padded `Cell` objects** — each core updates its own cell almost conflict-free! When you finally call **`sum()`**, it simply adds `base + all cells`! That’s why **`LongAdder` runs 5–10× faster** for write-heavy metrics and counters.',
    answerMarkdown: [
      '- **`LongAdder`** (Java 8+, `java.util.concurrent.atomic`) is a **high-throughput, thread-safe counter** designed specifically for **heavy concurrent updates**.',
      '- **Why `AtomicLong` wasn’t enough:** All threads compete via CAS on a **single memory location** → severe cache-line bouncing and wasted spin retries under high contention.',
      '- **How `LongAdder` fixes it:** Distributes increments across a **`base` + dynamic array of `Cell`s** (striping), summing them lazily on `sum()`.',
    ].join('\n'),
    codeSnippet: `// High-throughput HTTP metrics counter (Java 8+):
class MetricsCollector {
    // WITHOUT LongAdder (BOTTLENECK under 64 concurrent request threads):
    private final AtomicLong slowRequests = new AtomicLong();

    // WITH LongAdder (5x-10x FASTER writes — minimal CAS contention!):
    private final LongAdder fastRequests = new LongAdder();

    public void onRequest() {
        fastRequests.increment(); // void — updates thread's striped Cell!
    }

    public long totalRequests() {
        return fastRequests.sum(); // Sums base + all Cells (lazy read!)
    }
}`,
    rubric: ['Explains AtomicLong single-slot bottleneck', 'Notes LongAdder striping in Java 8'],
    tags: ['LongAdder', 'AtomicLong', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-LA-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the internal working mechanism of LongAdder?',
    hint: 'Extends **`Striped64`**: holds **`long base`** + lazily allocated **`Cell[] cells`** (power-of-2 size, capped at CPU count). **No contention? CAS `base`!** **Contention? Hash thread probe → CAS its `Cell`!**',
    mentalModel:
      'I walk through `LongAdder`’s exact **lazy-escalation algorithm** from `Striped64`: **(1) Fast path (no contention):** When threads rarely collide, `LongAdder` doesn’t even allocate `cells[]`! It behaves just like `AtomicLong`, doing a fast CAS directly on **`base`**. **(2) Contention detected:** The moment CAS on `base` fails, `LongAdder` lazily allocates a **`Cell[2]`** array. **(3) Thread hashing:** Each thread gets a pseudo-random `threadLocalRandomProbe` hash that maps it to a specific slot `cells[probe & (len - 1)]`. **(4) Dynamic resizing:** If two threads *still* collide on the same cell, `cells[]` **doubles in size** (up to the nearest power of 2 ≥ number of CPU cores!). **(5) Reading (`sum()`):** Returns `base + Σ cells[i].value`!',
    answerMarkdown: [
      '`LongAdder` extends **`Striped64`** and maintains:',
      '1. **`volatile long base`** — used when there is no contention (identical to `AtomicLong`).',
      '2. **`volatile Cell[] cells`** — lazily allocated power-of-2 array (grows `2 → 4 → 8 → ...` up to nearest power of 2 ≥ `Runtime.availableProcessors()`).',
      '3. **`@Contended` on `Cell`** — pads each `Cell` to its own CPU cache line to eliminate **false sharing**.',
      '- **Update (`add(x)`):** Try CAS on `base` if `cells == null`. On contention, hash thread to `cells[probe & (len - 1)]` and CAS that cell; resize if collision persists.',
      '- **Read (`sum()`):** Computes `base + sum of all non-null cells[i].value` without locking.',
    ].join('\n'),
    codeSnippet: `// Conceptual sketch of LongAdder / Striped64 internals:
//
//   Uncontended:           base  <-- CAS directly here (0 Cell[] allocation!)
//
//   Contended (e.g. 4 CPUs):
//                          base (0)
//                        +---------------------------------------+
//   Thread-1 (hash=0) -> | Cell[0] (@Contended, own cache line!) |
//   Thread-2 (hash=1) -> | Cell[1] (@Contended, own cache line!) |
//   Thread-3 (hash=2) -> | Cell[2] (@Contended, own cache line!) |
//   Thread-4 (hash=3) -> | Cell[3] (@Contended, own cache line!) |
//                        +---------------------------------------+
//
//   sum() = base + Cell[0] + Cell[1] + Cell[2] + Cell[3]`,
    rubric: ['Explains base fast-path, lazy Cell[] striping, power-of-2 growth, and @Contended'],
    tags: ['LongAdder', 'Striped64', 'Internals'],
  }),
  q({
    questionId: 'CON-LA-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does LongAdder reduce contention compared to AtomicLong?',
    hint: 'Two exact hardware optimizations: **(1) Spatial striping** (splits 1 hot memory slot into N independent `Cell` slots) + **(2) Cache-line padding (`@Contended`)** (eliminates false sharing across cores)!',
    mentalModel:
      'Think of a **supermarket checkout**: **`AtomicLong`** is **1 checkout lane** where 64 shoppers stand in line shoving each other to scan their item! **`LongAdder`** opens **multiple parallel checkout lanes** (`Cell[]`) — each shopper picks their own lane and checks out instantly without blocking anyone else! And crucially, each `Cell` is annotated with **`@Contended`** (JDK internal cache-line padding) so two adjacent cells **never share the same 64-byte CPU cache line** — preventing *false sharing* invalidations across CPU cores! At the end of the day, the manager simply adds up the totals from all lanes (`sum()`).',
    answerMarkdown: [
      '1. **Striping (reduces direct CAS contention):** Spreads concurrent writes across multiple `Cell` instances instead of forcing every core to CAS one single `long`.',
      '2. **Cache-line padding (`@Contended`):** Separates each `Cell` onto its own CPU cache line so updating `Cell[0]` on Core 0 doesn’t invalidate `Cell[1]` on Core 1 (**prevents false sharing**).',
      '3. **Deferred aggregation:** Pays the cost of combining values **only when `sum()` is called**, instead of on every single write!',
    ].join('\n'),
    codeSnippet: `// Compare write contention across 16 CPU cores:
//   AtomicLong : 16 cores -> 1 cache line -> constant CAS retries & MESI invalidation!
//   LongAdder  : 16 cores -> 16 @Contended Cells -> nearly ZERO retries!

LongAdder adder = new LongAdder();
adder.increment(); // Fast striped write!
long total = adder.sum(); // O(cells) aggregation cost paid ONLY on read!`,
    rubric: ['Explains striping + @Contended false-sharing prevention + deferred aggregation'],
    tags: ['LongAdder', 'Contention', 'False Sharing'],
  }),
  q({
    questionId: 'CON-LA-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between LongAdder and AtomicLong in terms of thread safety and performance?',
    hint: '**Both are 100% thread-safe!** **`AtomicLong`** gives **exact atomic read-modify-write & sequence IDs**; **`LongAdder`** gives **massively faster high-contention writes** with an **eventually consistent (non-atomic) `sum()`**!',
    mentalModel:
      'Both classes are **completely thread-safe** — zero lost updates under any thread count! The difference is **exactness vs write throughput**: **`AtomicLong`** guarantees strict linearizability (every `incrementAndGet()` returns an exact unique number, every `get()` is an exact point-in-time snapshot) — *at the cost of high contention under many cores*. **`LongAdder`** trades away exact point-in-time `sum()` and `incrementAndGet()` return values in exchange for **dramatically higher write throughput** and **much lower CPU waste** under heavy concurrent increments!',
    answerMarkdown: [
      '| Aspect | `AtomicLong` | `LongAdder` |',
      '|---|---|---|',
      '| **Thread-safe?** | **Yes** (linearizable) | **Yes** (eventual consistency on reads) |',
      '| **Low-contention speed** | Slightly faster / equal | Equal (`base` fast-path) |',
      '| **High-contention writes** | **Slow** (single-slot CAS storms) | **5–10× faster** (striped `Cell[]`) |',
      '| **Read (`get()` vs `sum()`)** | **Exact atomic snapshot** (`O(1)`) | **Non-atomic sum** (`O(cells)`) |',
      '| **Unique sequence IDs?** | **Yes** (`incrementAndGet()`) | **No** (`increment()` returns `void`!) |',
      '| **Memory footprint** | Small (single object) | Higher (padded `Cell[]` when contended) |',
      '| **Supports CAS (`compareAndSet`)?** | **Yes** | **No** |',
    ].join('\n'),
    codeSnippet: `// Exact API difference tells you immediately when to use each:

// 1. AtomicLong: returns exact unique value (supports CAS, IDs, balances!)
AtomicLong seq = new AtomicLong(0);
long uniqueId = seq.incrementAndGet(); // returns 1, 2, 3... (never duplicated!)

// 2. LongAdder: returns VOID (built purely for write-heavy totals & metrics!)
LongAdder metrics = new LongAdder();
metrics.increment();                   // void — striped Cell update
long approxTotal = metrics.sum();      // non-atomic sum across base + Cells`,
    rubric: ['Compares write throughput, read atomicity, memory, and API shape'],
    tags: ['LongAdder', 'AtomicLong', 'Comparison'],
  }),
  q({
    questionId: 'CON-LA-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does LongAdder use multiple cells to distribute concurrent updates?',
    hint: 'Lazy power-of-2 **`Cell[]`** table indexed by **`threadProbe & (cells.length - 1)`** — **doubles on collision** up to `NCPU`, each `Cell` padded with **`@Contended`**!',
    mentalModel:
      'Think of `cells[]` like a mini hash table keyed by **thread identity**: every thread carries a thread-local hash called `threadLocalRandomProbe` inside `Thread`. On `adder.add(x)`, it computes **`index = probe & (cells.length - 1)`** (super-fast bitwise AND because `cells.length` is always a power of 2!). If CAS on `cells[index]` succeeds, done in one shot! If two threads hash to the **same slot** and CAS fails, `Striped64` **rehashes the thread’s probe** or **doubles the `cells[]` array** (capped at the next power of 2 ≥ CPU cores) so future updates land on separate cache-padded cells!',
    answerMarkdown: [
      '1. Starts with `cells == null` (all updates try `base`).',
      '2. On first contention, allocates `Cell[2]` lazily.',
      '3. Maps each thread using its `threadLocalRandomProbe`: **`idx = probe & (cells.length - 1)`**.',
      '4. If CAS on `cells[idx]` fails (collision), **rehashes probe** or **doubles `cells[]`** (up to `>= availableProcessors()`).',
      '5. Each `Cell` holds a single `volatile long value` padded via **`@Contended`** to prevent false sharing.',
    ].join('\n'),
    codeSnippet: `// Bitwise slot selection in Striped64 (super fast because cells.length is ALWAYS power of 2!):
//   length = 2 -> mask = 1 (slots 0..1)
//   length = 4 -> mask = 3 (slots 0..3)
//   length = 8 -> mask = 7 (slots 0..7)
//
//   int slot = threadLocalRandomProbe & (cells.length - 1);
//
// Each Cell is padded via @Contended onto its own 64-byte CPU cache line:
// Updating cells[0] on Core 0 NEVER invalidates cells[1] on Core 1!`,
    rubric: ['Explains probe hashing, bitwise masking, doubling up to NCPU, and @Contended'],
    tags: ['LongAdder', 'Striped64', 'Cells'],
  }),
  q({
    questionId: 'CON-LA-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Is LongAdder.sum() an atomic snapshot of the current value? Explain.',
    hint: '**No!** `sum()` loops over `base` and `cells[]` **without locking** — concurrent updates to already-visited or not-yet-visited cells mean the returned sum **may NOT match any single instant in time!**',
    mentalModel:
      '**No — `sum()` is NOT an atomic snapshot!** Look at its actual JDK implementation: it simply initializes `long sum = base;` and loops `for (Cell c : cells) if (c != null) sum += c.value;` with **zero locks**! So suppose Thread A adds `+1` to `Cell[0]` (already summed!) and `+1` to `Cell[3]` (not summed yet!) *while* your reader is halfway through the loop — **`sum()` can include some concurrent updates and miss others**, returning a value that never existed atomically at any single instant! *(Once all writers stop, however, `sum()` is **100% exact** — zero updates are ever lost!)*',
    answerMarkdown: [
      '- **No.** `LongAdder.sum()` is **NOT an atomic snapshot** while concurrent updates are occurring.',
      '- **Why:** It sums `base` and each `cells[i].value` sequentially **without acquiring any lock** — updates arriving *after* a cell is read are missed, while updates arriving *before* a later cell is read are included.',
      '- **When writes stop (quiescent state):** `sum()` is **100% exact** — no increments are ever lost.',
      '- **Same caveat for `sumThenReset()`:** Also non-atomic under concurrent writes!',
    ].join('\n'),
    codeSnippet: `// Actual JDK implementation logic of LongAdder#sum():
public long sum() {
    Cell[] cs = cells;
    long sum = base;          // Read base at t = 1
    if (cs != null) {
        for (Cell c : cs) {   // Read Cell[0] at t = 2, Cell[1] at t = 3, ...
            if (c != null) {
                sum += c.value; // Concurrent write to Cell[0] at t=3 is MISSED!
            }                   // Concurrent write to Cell[3] at t=2 is INCLUDED!
        }
    }
    return sum; // Valid eventually consistent total — NOT a linearizable snapshot!
}`,
    rubric: ['Clearly answers No and traces cell-by-cell iteration race', 'Notes 100% exact once writers finish'],
    tags: ['LongAdder', 'sum()', 'Consistency'],
  }),
  q({
    questionId: 'CON-LA-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is AtomicLong preferred over LongAdder when an exact atomic value is required?',
    hint: 'Because **`AtomicLong`** provides **(1) linearizable `get()`**, **(2) atomic return value on `incrementAndGet()` / `addAndGet()`**, and **(3) conditional `compareAndSet()`** — none of which `LongAdder` supports!',
    mentalModel:
      'Pick **`AtomicLong`** whenever the **exact value matters right now**! Three concrete cases where **`LongAdder` literally cannot replace `AtomicLong`**: **(1) Unique ID / sequence generators** (`incrementAndGet()` guarantees no two threads ever get the same ID — `LongAdder.increment()` returns `void`!). **(2) Conditional invariants / balances** (`compareAndSet()` / `updateAndGet()` — e.g., “deduct ₹500 *only if* balance ≥ ₹500”!). **(3) Strict real-time snapshots** (where you must observe an exact, consistent point-in-time value!).',
    answerMarkdown: [
      '1. **Atomic return values:** `incrementAndGet()` / `getAndAdd()` atomically mutate *and* return the exact new/old value (essential for **unique IDs / sequence numbers**).',
      '2. **Compare-And-Swap (`compareAndSet`):** Lets you enforce rules like “decrement only if `stock > 0`.” `LongAdder` has **no CAS method**!',
      '3. **Exact linearizable reads:** `AtomicLong.get()` always reflects a single consistent point-in-time value.',
      '4. **Lower memory footprint:** Single `long` field vs allocating a padded `Cell[]` array.',
    ].join('\n'),
    codeSnippet: `// Use case ONLY AtomicLong can solve: unique order IDs & conditional stock deduction!
class OrderInventory {
    private final AtomicLong nextOrderId = new AtomicLong(1000);
    private final AtomicLong stock = new AtomicLong(5);

    public long createOrderIfInStock() {
        while (true) {
            long current = stock.get();
            if (current <= 0) return -1; // Sold out!
            if (stock.compareAndSet(current, current - 1)) {
                return nextOrderId.incrementAndGet(); // Guaranteed unique ID!
            }
        }
    }
}`,
    rubric: ['Cites unique IDs, compareAndSet(), linearizable get(), and smaller footprint'],
    tags: ['AtomicLong', 'Linearizability', 'CAS'],
  }),
  q({
    questionId: 'CON-LA-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages and limitations of LongAdder compared to AtomicLong?',
    hint: '**Pros:** **5–10× faster high-contention writes**, scales with CPU cores, lazy allocation when uncontended. **Cons:** **non-atomic `sum()`**, **no `compareAndSet()` / return values**, **higher memory (`@Contended` `Cell[]`)**, **slower reads (`O(cells)`)**!',
    mentalModel:
      'I summarize it in one memorable rule of thumb: **“`LongAdder` optimizes for *write-heavy statistics*; `AtomicLong` optimizes for *exact state & coordination*!”** `LongAdder` crushes `AtomicLong` on throughput under heavy multi-core increments and wastes zero memory when uncontended — *but* you give up `compareAndSet()`, atomic return values, exact point-in-time reads, and compact memory once `Cell[]` expands.',
    answerMarkdown: [
      '- **Advantages of `LongAdder`:**',
      '  - Dramatically higher throughput under heavy concurrent increments (5–10× faster on many cores).',
      '  - Near-zero contention & cache-line bouncing thanks to striping + `@Contended`.',
      '  - Lazy `Cell[]` allocation — behaves like `AtomicLong` when uncontended.',
      '- **Limitations of `LongAdder`:**',
      '  - `sum()` and `sumThenReset()` are **not atomic snapshots** during concurrent writes.',
      '  - **No `compareAndSet()`**, no `incrementAndGet()` return value (`increment()` returns `void`).',
      '  - Higher memory footprint once padded `Cell[]` is allocated.',
      '  - `sum()` is `O(cells)` instead of `O(1)`.',
    ].join('\n'),
    codeSnippet: `// Quick decision rule:
//   - HTTP metrics, hit counts, telemetry, error totals   -> LongAdder   (5x-10x faster!)
//   - Unique IDs, sequence numbers, balances, CAS state   -> AtomicLong  (exact & atomic!)
//   - High-contention associative ops (max/min/product)   -> LongAccumulator`,
    rubric: ['Clearly balances throughput pros vs consistency/API/memory cons'],
    tags: ['LongAdder', 'AtomicLong', 'Trade-offs'],
  }),
  q({
    questionId: 'CON-LA-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple threads are updating a shared request counter in a high-throughput web application. Would you choose LongAdder or AtomicLong, and why?',
    hint: '**`LongAdder`!** High write concurrency + infrequent reads + no exact sequence ID needed = **`LongAdder`’s #1 textbook use case**!',
    mentalModel:
      '**`LongAdder`!** A web-app request counter is literally **why Doug Lea invented `LongAdder`** — hundreds of Tomcat/Netty worker threads incrementing on *every single HTTP request*, while Prometheus/Actuator only calls `.sum()` every 15–60 seconds! Exact instantaneous consistency during a scrape doesn’t matter, and `LongAdder` eliminates the cache-line bottleneck on hot multi-core servers!',
    answerMarkdown: [
      '- **Choice:** **`LongAdder`**.',
      '- **Why:**',
      '  1. **Write-heavy, read-rarely** workload (hundreds of request threads incrementing; metrics scraped periodically).',
      '  2. **Eliminates CAS contention** and cache-line bouncing across CPU cores.',
      '  3. **Eventual consistency is fine** for request metrics / observability counters.',
    ].join('\n'),
    codeSnippet: `// Ideal Spring Boot / HTTP filter request counter:
@Component
public class RequestMetrics {
    private final LongAdder totalRequests = new LongAdder();
    private final LongAdder errorRequests = new LongAdder();

    public void recordSuccess() { totalRequests.increment(); }
    public void recordError()   { totalRequests.increment(); errorRequests.increment(); }

    public long getTotal()  { return totalRequests.sum(); }
    public long getErrors() { return errorRequests.sum(); }
}`,
    rubric: ['Picks LongAdder and justifies write-heavy/read-rare workload'],
    tags: ['Scenario', 'LongAdder', 'Web App'],
  }),
  q({
    questionId: 'CON-LA-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You are implementing a bank account balance where every update must be immediately visible and accurate. Would you use LongAdder or AtomicLong, and why?',
    hint: '**`AtomicLong`!** *(Or **`synchronized` / `ReentrantLock` / DB transaction** in real banking!)* `LongAdder` cannot do **atomic overdraft checks (`compareAndSet`)** or return an **exact balance snapshot**!',
    mentalModel:
      'Between the two, **definitely `AtomicLong`** (never `LongAdder`!) — because a bank balance requires **exact atomic reads, atomic return values, and conditional overdraft checks (`compareAndSet`)** so two simultaneous withdrawals can’t both succeed and drive the balance negative! *(Real-world caveat: in actual banking code, store money in **minor units like paise/cents (`long`) or `BigDecimal`**, and wrap multi-field ledger entries + audit logs inside a **lock / database transaction** with optimistic locking `@Version`!)*',
    answerMarkdown: [
      '- **Choice (between the two):** **`AtomicLong`** (never `LongAdder`).',
      '- **Why:**',
      '  1. Needs **atomic `compareAndSet()`** to prevent overdrafts (`balance >= amount`).',
      '  2. Needs **exact linearizable `get()`** snapshot — `LongAdder.sum()` is not atomic.',
      '  3. Needs exact updated balance returned immediately after debit/credit.',
      '- **Production banking note:** Store amounts in **cents/paise (`long`)** (avoid floating-point!), and use **DB transactions / `@Version` optimistic locking** for real persistence.',
    ].join('\n'),
    codeSnippet: `class AtomicBankAccount {
    private final AtomicLong balancePaise; // Store minor units (never double!)

    AtomicBankAccount(long initialPaise) {
        this.balancePaise = new AtomicLong(initialPaise);
    }

    public boolean withdraw(long amountPaise) {
        while (true) {
            long current = balancePaise.get();
            if (current < amountPaise) {
                return false; // Insufficient funds — strictly prevented!
            }
            if (balancePaise.compareAndSet(current, current - amountPaise)) {
                return true; // Atomic deduction succeeded!
            }
        }
    }

    public long getBalancePaise() {
        return balancePaise.get(); // Exact atomic snapshot!
    }
}`,
    rubric: ['Picks AtomicLong for CAS overdraft check and exact snapshot', 'Adds cents/paise & DB transaction note'],
    tags: ['Scenario', 'AtomicLong', 'Banking'],
  }),
  q({
    questionId: 'CON-LA-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A monitoring system has thousands of threads frequently incrementing a shared counter. AtomicLong is becoming a performance bottleneck. How would you optimize it?',
    hint: 'Step 1: Replace **`AtomicLong` → `LongAdder`** (biggest instant win!). Step 2: **Local/thread-local batching** (flush periodically). Step 3: **Pre-aggregate per shard/worker** & **avoid calling `sum()` on the hot path**!',
    mentalModel:
      'I give a **layered performance-engineering answer**: **(1) Drop-in win:** Replace `AtomicLong` with **`LongAdder`** (eliminates single cache-line CAS spin storms immediately via striped `@Contended` cells!). **(2) Thread-local / batch flushing:** If a thread increments in a tight loop, accumulate into a **local `long` variable** and call `adder.add(localBatch)` once per batch — cutting cross-thread atomic ops by **1,000×**! **(3) Don’t call `sum()` on the hot path:** Scrape `sum()` only from a background metrics exporter every few seconds. *(4) If tracking max/min latency too, use **`LongAccumulator`**!)*',
    answerMarkdown: [
      '1. **Switch `AtomicLong` → `LongAdder`** (immediate 5–10× throughput boost under high contention).',
      '2. **Batch updates locally:** Accumulate in a local/thread-local variable and flush with `adder.add(batch)` periodically.',
      '3. **Keep `sum()` off the hot path:** Call `sum()` only on a periodic scraper/exporter thread.',
      '4. **Use `LongAccumulator`** if you also track max/min metrics (e.g., peak latency).',
      '5. **Profile first** (JFR / async-profiler / JMH) to verify contention is truly the bottleneck.',
    ].join('\n'),
    codeSnippet: `// Step 1: Switch AtomicLong -> LongAdder (huge instant win!)
LongAdder eventsProcessed = new LongAdder();

// Step 2: Local batching cuts atomic/barrier ops by 100x-1000x in tight loops!
void processBatch(List<Event> events) {
    long localCount = 0; // Plain stack variable — ZERO cross-core traffic!
    for (Event e : events) {
        handle(e);
        localCount++;
    }
    eventsProcessed.add(localCount); // Flush ONCE per batch to striped Cell!
}`,
    rubric: ['Recommends LongAdder, local batching, and keeping sum() off hot path'],
    tags: ['Scenario', 'Optimization', 'LongAdder'],
  }),
  q({
    questionId: 'CON-LA-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You use LongAdder to track the total number of completed tasks. Can calling sum() while other threads are updating the counter return a value that doesn’t represent a single instant in time? Explain.',
    hint: '**Yes!** `sum()` iterates over `base` and `Cell[]` **without a global lock**, so it can **miss updates to already-read cells** while **including updates to later cells** — producing a value that never existed atomically at one instant!',
    mentalModel:
      '**Yes — absolutely!** Because `LongAdder.sum()` adds `base + cells[0] + cells[1] + ...` **without taking a global lock**, concurrent updates happen *during* the loop! Suppose `sum()` already read `Cell[0]`, and then a worker increments `Cell[0]` (missed!) and another worker increments `Cell[3]` before the loop gets to `Cell[3]` (included!). That total doesn’t correspond to *one frozen instant in time* — it’s a **weakly consistent / fuzzy snapshot**. Crucially, **no update is permanently lost** — once all worker threads finish (`join()`/`awaitTermination()`), `sum()` returns the **100% exact total**!',
    answerMarkdown: [
      '- **Yes.** While workers are actively updating `LongAdder`, `sum()` is **not** guaranteed to reflect a single atomic instant in time.',
      '- **Why:** `sum()` loops over `base` and each `Cell` without locking — concurrent writes to **already-visited cells are missed** in this call, while writes to **not-yet-visited cells are included**.',
      '- **Zero data loss:** Once all producers stop updating, calling `sum()` returns the **exact** total.',
    ].join('\n'),
    codeSnippet: `// Example: While tasks are still running, sum() can read a "skewed" intermediate total:
//   t=1: sum() reads base=0, Cell[0]=10
//   t=2: Worker A updates Cell[0] -> 11 (MISSED by this sum()!)
//   t=3: Worker B updates Cell[1] -> 5  (INCLUDED by this sum()!)
//   t=4: sum() reads Cell[1]=5 -> returns 15 (even though real total was 10->11->16 or 10->15->16!)
//
// Once all workers join() / finish:
long exactCompleted = completedTasks.sum(); // 100% EXACT!`,
    rubric: ['Clearly answers Yes with t=1..4 trace', 'Notes exactness once writes stop'],
    tags: ['Scenario', 'LongAdder', 'sum()'],
  }),
  q({
    questionId: 'CON-LA-013',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Why is the internal Cell class inside Striped64 (used by LongAdder) annotated with @Contended?',
    hint: 'Think about **CPU cache lines (64 bytes)** and two adjacent `Cell` objects!',
    mentalModel:
      'Without padding, `Cell[0]` and `Cell[1]` could sit on the **exact same 64-byte CPU cache line** — so even though Thread 1 updates `Cell[0]` and Thread 2 updates `Cell[1]`, the two cores would **still invalidate each other’s cache line** (**false sharing**)! **`@Contended`** adds padding around each `Cell` so each lives on its **own dedicated cache line**!',
    answerMarkdown:
      '**Correct Answer: B.** `@Contended` pads each `Cell` object onto its own CPU cache line to prevent **false sharing** between adjacent cells updated by different CPU cores.',
    options: [
      { id: 'A', text: 'To allow Garbage Collector to collect idle Cells immediately.' },
      { id: 'B', text: 'To add cache-line padding and prevent false sharing between adjacent Cells.' },
      { id: 'C', text: 'To make Cell updates use synchronized locks instead of CAS.' },
      { id: 'D', text: 'To serialize Cells to disk automatically.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Inside java.util.concurrent.atomic.Striped64:
//   @jdk.internal.vm.annotation.Contended
//   static final class Cell {
//       volatile long value;
//   }
// Padding ensures Cell[0] and Cell[1] live on SEPARATE 64-byte CPU cache lines,
// eliminating false sharing invalidations across cores!`,
    rubric: ['Identifies @Contended prevents false sharing'],
    tags: ['MCQ', 'LongAdder', 'False Sharing', 'Trap'],
  }),
  q({
    questionId: 'CON-LA-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Is LongAdder.sumThenReset() atomic when multiple threads are concurrently calling increment()?',
    hint: 'Remember **how `sum()` traverses `base` and `cells[]`**!',
    mentalModel:
      '**No!** Just like `sum()`, **`sumThenReset()`** loops through `base` and each `Cell` one by one **without a global lock**. An increment hitting a cell *between* reading its value and resetting it to `0` can be **lost**! Only call `sumThenReset()` when no concurrent writes are happening (or when approximate metrics are acceptable).',
    answerMarkdown:
      '**Correct Answer: B.** `sumThenReset()` is **not atomic** under concurrent updates — an increment occurring between reading a cell and resetting it can be lost or deferred to the next cycle.',
    options: [
      { id: 'A', text: 'Yes — it locks all cells globally before resetting them.' },
      { id: 'B', text: 'No — concurrent increments during traversal can cause lost or skewed values.' },
      { id: 'C', text: 'It throws ConcurrentModificationException if writers are active.' },
      { id: 'D', text: 'It blocks all writers until reset completes.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// CAUTION: sumThenReset() loops over base + cells[] WITHOUT locking!
// An increment hitting a cell between reading & zeroing it can be LOST!
// Safe ONLY when writers are paused (or minor metrics drift is acceptable):
long windowCount = requestAdder.sumThenReset();
System.out.println("Window total: " + windowCount);`,
    rubric: ['Knows sumThenReset() is non-atomic under concurrent updates'],
    tags: ['MCQ', 'LongAdder', 'sumThenReset()'],
  }),
  q({
    questionId: 'CON-LA-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'You need to generate strictly unique, monotonically increasing order IDs across 20 threads. Which class should you pick?',
    hint: 'Does `LongAdder.increment()` **return** the new ID?',
    mentalModel:
      '**`AtomicLong`!** `LongAdder.increment()` returns **`void`** and offers no way to atomically claim a unique number. `AtomicLong.incrementAndGet()` atomically increments and returns a guaranteed-unique monotonic `long`!',
    answerMarkdown:
      '**Correct Answer: A.** **`AtomicLong.incrementAndGet()`** atomically increments and returns a unique ID. `LongAdder.increment()` returns `void` and cannot be used for ID generation.',
    options: [
      { id: 'A', text: 'AtomicLong' },
      { id: 'B', text: 'LongAdder' },
      { id: 'C', text: 'volatile long' },
      { id: 'D', text: 'LongAccumulator' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// LongAdder.increment() returns void — CANNOT generate unique IDs!
// Use AtomicLong.incrementAndGet() for guaranteed-unique monotonic order IDs:
AtomicLong idGen = new AtomicLong(1000);
long orderId = idGen.incrementAndGet(); // 1001, 1002, 1003... unique across all 20 threads!`,
    rubric: ['Selects AtomicLong for unique ID generation'],
    tags: ['MCQ', 'AtomicLong', 'ID Generation'],
  }),
  q({
    questionId: 'CON-LA-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'How does LongAccumulator relate to LongAdder in Java 8+?',
    hint: 'Think of **`Long::max`, `Long::min`, or custom associative binary operators**!',
    mentalModel:
      '**`LongAccumulator`** is the **generalized form of `LongAdder`**! While `LongAdder` is hardcoded for addition starting at `0`, `LongAccumulator(LongBinaryOperator accumulatorFunction, long identity)` supports **any associative, order-independent binary operation** (like `Long::max`, `Long::min`, or multiplication) using the exact same `Striped64` cell-striping engine!',
    answerMarkdown:
      '**Correct Answer: C.** `LongAccumulator` generalizes `LongAdder` to support **any custom associative `LongBinaryOperator`** (e.g., `Long::max` for tracking peak request latency) using the same striped `Cell[]` design.',
    options: [
      { id: 'A', text: 'LongAccumulator is synchronized while LongAdder is lock-free.' },
      { id: 'B', text: 'LongAccumulator is strictly for single-threaded loops.' },
      { id: 'C', text: 'LongAccumulator generalizes LongAdder with a custom associative LongBinaryOperator (e.g., Long::max).' },
      { id: 'D', text: 'LongAccumulator provides atomic compareAndSet() on striped cells.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// Track peak latency lock-free under high concurrency with LongAccumulator!
LongAccumulator maxLatencyMs = new LongAccumulator(Long::max, 0L);

maxLatencyMs.accumulate(42);
maxLatencyMs.accumulate(187);
maxLatencyMs.accumulate(63);

System.out.println("Peak latency: " + maxLatencyMs.get() + " ms"); // prints: 187 ms`,
    rubric: ['Knows LongAccumulator generalizes LongAdder with LongBinaryOperator'],
    tags: ['MCQ', 'LongAccumulator', 'Java 8'],
  }),
];
