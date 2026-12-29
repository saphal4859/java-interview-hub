import type { Question } from '../types.js';

const TS = '2026-12-29T16:55:00.000Z';
const BATCH = 'CON-RWL-19';
const CONCEPT = 'concurrency.explicit-locks.readwritelock-and-reentrantreadwritelock';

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
    groupName: 'Explicit Locks',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'ReadWriteLock', 'ReentrantReadWriteLock'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const READ_WRITE_LOCK_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-RWL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the ReadWriteLock interface in Java, and why is it used?',
    hint: 'Maintains a **pair of correlated locks**: a **shared `readLock()`** (many readers concurrently!) and an **exclusive `writeLock()`** (1 writer alone!) — boosting throughput for **read-heavy workloads**!',
    mentalModel:
      'Imagine a **reference library**: **100 people can read the same book simultaneously** without interfering with each other — only when a **librarian needs to rewrite a page** does everyone have to step aside! Standard `synchronized` or `ReentrantLock` forces even readers to wait *single-file*! `ReadWriteLock` (`java.util.concurrent.locks`) splits locking into **`readLock()` (shared)** and **`writeLock()` (exclusive)** so read-heavy caches, configs, and lookup tables scale cleanly across CPU cores!',
    answerMarkdown: [
      '- **`ReadWriteLock`** maintains a pair of linked locks:',
      '  - **`Lock readLock()`** — **Shared:** multiple reader threads can hold it simultaneously when no writer holds the write lock.',
      '  - **`Lock writeLock()`** — **Exclusive:** strictly **1 writer** alone (blocks all other readers *and* writers).',
      '- **Why used:** Maximizes concurrency in **read-heavy, write-rare** scenarios (in-memory caches, routing tables, app config).',
    ].join('\n'),
    codeSnippet: `public interface ReadWriteLock {
    Lock readLock();  // Shared lock for concurrent readers
    Lock writeLock(); // Exclusive lock for a single writer
}

// Usage pattern:
ReadWriteLock rw = new ReentrantReadWriteLock();
// Readers:  rw.readLock().lock();  try { return map.get(k); } finally { rw.readLock().unlock(); }
// Writers:  rw.writeLock().lock(); try { map.put(k, v);     } finally { rw.writeLock().unlock(); }`,
    rubric: ['Distinguishes shared readLock vs exclusive writeLock and read-heavy motivation'],
    tags: ['ReadWriteLock', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-RWL-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is ReentrantReadWriteLock, and how does it work internally?',
    hint: 'The standard JDK implementation of `ReadWriteLock`, backed by **AQS** — packs **BOTH counts into ONE 32-bit `volatile int state`**: **upper 16 bits = shared read count**, **lower 16 bits = exclusive write hold count**!',
    mentalModel:
      'I love sharing the **32-bit bit-packing trick** inside `ReentrantReadWriteLock` — interviewers are always impressed by this! It extends **AQS (`AbstractQueuedSynchronizer`)**, which has just **one 32-bit `volatile int state`** field. So Doug Lea **splits those 32 bits in half**: **Upper 16 bits** = total number of **shared read holds** (`state >>> 16`, max `65,535`!), and **Lower 16 bits** = **exclusive write hold count** (`state & 0xFFFF`, max `65,535`!). Each individual reader thread’s *personal* reentrant read count is tracked in a `ThreadLocal` `HoldCounter` (with a fast-path cache for the most recent reader)!',
    answerMarkdown: [
      '- Standard reentrant implementation of `ReadWriteLock`, built on **AQS**.',
      '- **Bit-packed 32-bit AQS `state`:**',
      '  - **Upper 16 bits (`>>> 16`):** Shared **read lock** hold count (max `65,535`).',
      '  - **Lower 16 bits (`& 0xFFFF`):** Exclusive **write lock** hold count (max `65,535`).',
      '- **Per-thread read count:** Tracked via a `ThreadLocal` `HoldCounter` (plus cached last reader for zero-overhead lookups).',
      '- **Supports:** Reentrancy (both read & write), optional fairness, interruptibility, timed `tryLock()`, and **lock downgrading** (write → read), but **NOT upgrading** (read → write).',
    ].join('\n'),
    codeSnippet: `// Exact 32-bit AQS "state" bit-packing inside ReentrantReadWriteLock:
//
//   |<--- Upper 16 bits (SHARED READ) --->|<--- Lower 16 bits (EXCLUSIVE WRITE) --->|
//   |      0000 0000 0000 0011  (3)       |        0000 0000 0000 0000  (0)         |
//
//   sharedCount    = state >>> 16;          // 3 active read holds (max 65,535!)
//   exclusiveCount = state & 0xFFFF;        // 0 active write holds (max 65,535!)
//
// Each individual reader thread's own reentrant hold count is tracked in a
// ThreadLocal<HoldCounter> (with a fast-path cache for the most recent reader)!`,
    rubric: ['Explains 16-bit read / 16-bit write AQS state split and HoldCounter'],
    tags: ['ReentrantReadWriteLock', 'AQS', 'Internals'],
  }),
  q({
    questionId: 'CON-RWL-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a read lock and a write lock?',
    hint: '**Read lock** = **shared** (multiple readers allowed, no writer allowed, **no `Condition` support!**). **Write lock** = **exclusive** (1 writer only, blocks all readers & writers, **supports `Condition`**)!',
    mentalModel:
      'Think of the **4-cell compatibility matrix**: `Read + Read = ALLOWED`! `Read + Write = BLOCKED`, `Write + Read = BLOCKED`, `Write + Write = BLOCKED`! Also don’t forget the API surprise: **`readLock.newCondition()` throws `UnsupportedOperationException`** — only `writeLock.newCondition()` works!',
    answerMarkdown: [
      '| Aspect | Read Lock (`readLock()`) | Write Lock (`writeLock()`) |',
      '|---|---|---|',
      '| **Mode** | **Shared** | **Exclusive** |',
      '| **Multiple readers allowed?** | **Yes** | No |',
      '| **Allows concurrent writer?** | **No** | **No** |',
      '| **Reentrant?** | **Yes** | **Yes** |',
      '| **`newCondition()` supported?** | **No** (`UnsupportedOperationException`) | **Yes** |',
    ].join('\n'),
    codeSnippet: `// ReadWriteLock 4-cell compatibility matrix:
//
//   Active Holder  |  New Request  |  Result
//   ---------------+---------------+----------------------------
//   Reader         |  Reader       |  ALLOWED (run in parallel!)
//   Reader         |  Writer       |  WAITING (blocks until 0 readers)
//   Writer         |  Reader       |  WAITING (blocks until write unlocks)
//   Writer         |  Writer       |  WAITING (strictly 1 writer at a time)
//
// API gotcha: readLock().newCondition() throws UnsupportedOperationException!
//             Only writeLock().newCondition() is supported.`,
    rubric: ['Covers compatibility matrix and readLock.newCondition() restriction'],
    tags: ['ReadLock', 'WriteLock', 'Comparison'],
  }),
  q({
    questionId: 'CON-RWL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can multiple threads acquire a read lock simultaneously?',
    hint: '**Yes!** As long as **no writer currently holds the write lock** *(and in fair mode, no writer is waiting ahead in the queue)*!',
    mentalModel:
      '**Yes!** That is literally the entire purpose of `ReadWriteLock`: dozens of reader threads can hold `readLock()` **at the exact same time** and read shared data in parallel with zero blocking! *(Minor caveat: in **fair mode**, if a writer is already queued ahead, newly arriving readers wait behind the writer so the writer never starves!)*',
    answerMarkdown: [
      '- **Yes** — multiple threads can hold `readLock()` simultaneously when no writer holds `writeLock()`.',
      '- **Nuance:** In **fair mode**, new readers wait behind an already-queued writer (prevents writer starvation). In **unfair mode**, a new reader also defers if the *head* of the queue is waiting for a write lock.',
    ].join('\n'),
    codeSnippet: `class ProductCatalog {
    private final ReadWriteLock rwLock = new ReentrantReadWriteLock();
    private final Map<String, Double> prices = new HashMap<>();

    // 100 reader threads can execute getPrice() AT THE EXACT SAME TIME!
    public Double getPrice(String sku) {
        rwLock.readLock().lock();
        try {
            return prices.get(sku); // Zero blocking among concurrent readers!
        } finally {
            rwLock.readLock().unlock();
        }
    }
}`,
    rubric: ['Answers Yes and notes fair-mode queued-writer nuance'],
    tags: ['ReadLock', 'Concurrency'],
  }),
  q({
    questionId: 'CON-RWL-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a thread acquire a write lock while other threads hold read locks?',
    hint: '**No!** The writer must wait in **`WAITING`** until **ALL active read locks are released** (read count drops to `0`) — guaranteeing readers never see half-written state!',
    mentalModel:
      '**No — NEVER!** If a writer could sneak in while readers were still reading, readers would observe **torn, half-updated, inconsistent data**! So the writer blocks in **`WAITING`** until **every single active reader releases its `readLock()`** (read count = `0`). Only then does the writer acquire the exclusive `writeLock()` and mutate safely! *(Note: if the thread calling `writeLock()` itself holds a `readLock()`, it **deadlocks with itself** because Java forbids upgrading read → write!)*',
    answerMarkdown: [
      '- **No.** A writer must wait until **all** existing read locks are released (read count hits `0`).',
      '- Once acquired, the write lock excludes all readers and other writers until unlocked.',
      '- **Self-deadlock trap:** If the *same* thread holds a `readLock()` and tries to acquire `writeLock()`, it **deadlocks permanently** (read → write upgrade is NOT supported!).',
    ].join('\n'),
    codeSnippet: `// Timeline showing writer waiting for ALL active readers to finish:
//
// t=0: Reader R1 acquires readLock()   -> readCount = 1
// t=1: Reader R2 acquires readLock()   -> readCount = 2 (runs in parallel with R1!)
// t=2: Writer W1 calls writeLock().lock() -> BLOCKS in WAITING (readCount != 0)
// t=3: Reader R1 calls readLock().unlock() -> readCount = 1 (W1 STILL waiting!)
// t=4: Reader R2 calls readLock().unlock() -> readCount = 0 -> W1 wakes & acquires writeLock()!
//      (Now ALL new readers wait until W1 calls writeLock().unlock()!)`,
    rubric: ['Answers No, notes waiting until read count == 0, and flags upgrade deadlock'],
    tags: ['WriteLock', 'Mutual Exclusion'],
  }),
  q({
    questionId: 'CON-RWL-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between ReentrantReadWriteLock and ReentrantLock?',
    hint: '**`ReentrantLock`** = single **exclusive lock** (readers block readers!). **`ReentrantReadWriteLock`** = **shared `readLock` + exclusive `writeLock`** (higher read concurrency, slightly higher overhead/complexity)!',
    mentalModel:
      'Use **`ReentrantLock`** as your simple default: it’s **lighter-weight** and faster when reads and writes are roughly balanced or critical sections are super tiny (nanoseconds!). Switch to **`ReentrantReadWriteLock`** when **reads vastly outnumber writes (e.g., 90%+ reads)** AND the read critical section does enough work to justify the extra AQS `HoldCounter` overhead! *(For ultra-read-heavy short reads like coordinates/stats, consider **`StampedLock`**!)*',
    answerMarkdown: [
      '| Aspect | `ReentrantLock` | `ReentrantReadWriteLock` |',
      '|---|---|---|',
      '| **Lock structure** | Single exclusive lock | Pair: shared `readLock()` + exclusive `writeLock()` |',
      '| **Concurrent readers** | **No** (1 thread total) | **Yes** (many readers concurrently) |',
      '| **Overhead** | Lower (simpler AQS state) | Higher (bit-packing + `HoldCounter` `ThreadLocal`) |',
      '| **Lock downgrading** | N/A | **Supported** (write → read) |',
      '| **Best workload** | Balanced / write-heavy / very short ops | **Read-heavy (90%+ reads), moderate hold time** |',
    ].join('\n'),
    codeSnippet: `// Choosing the right lock by read/write workload profile:
//
//   Workload                         |  Best Choice
//   ---------------------------------+-------------------------------------------
//   Balanced / write-heavy / tiny op |  synchronized or ReentrantLock (lowest overhead)
//   Key-value concurrent map         |  ConcurrentHashMap (striped / lock-free reads!)
//   90%+ reads, moderate read work   |  ReentrantReadWriteLock (parallel readers!)
//   99%+ reads, tiny flat fields     |  StampedLock (optimistic reads — zero CAS!)
//   Rarely-mutated immutable config  |  volatile AppConfig record swap (lock-free!)`,
    rubric: ['Compares concurrency model, overhead, downgrading, and ideal workload'],
    tags: ['ReentrantReadWriteLock', 'ReentrantLock', 'Comparison'],
  }),
  q({
    questionId: 'CON-RWL-007',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is lock downgrading in ReentrantReadWriteLock, and how is it performed?',
    hint: 'Downgrading from **Write Lock → Read Lock** atomically: **(1)** hold `writeLock`, **(2)** update data, **(3)** **acquire `readLock` BEFORE releasing `writeLock`**, **(4)** **release `writeLock`**!',
    mentalModel:
      'Think of **lock downgrading** as **“keeping one hand on the data while switching from pen to magnifying glass!”** Suppose a thread sees a cache miss, acquires `writeLock()`, loads the fresh value from the DB, and now wants to **read/return it consistently** without letting *another* writer swoop in and overwrite it first! The exact **4-step downgrade sequence** is: **(1)** Acquire `writeLock()`. **(2)** Write updated data. **(3)** Acquire **`readLock()` *while still holding `writeLock()`***! **(4)** **Release `writeLock()`**! Now you safely hold `readLock()` — other readers can join you immediately in parallel, while no writer can sneak in before you finish reading!',
    answerMarkdown: [
      '- **Lock downgrading:** Safely transitioning from holding a **write lock** to holding a **read lock** without opening a window for another writer to slip in.',
      '- **Exact 4-step sequence (ORDER MATTERS!):**',
      '  1. Acquire **`writeLock()`** and update shared data.',
      '  2. **Acquire `readLock()`** *before* releasing `writeLock()`.',
      '  3. **Release `writeLock()`** (other readers can now enter immediately!).',
      '  4. Read the data safely, then release **`readLock()`** in `finally`.',
    ].join('\n'),
    codeSnippet: `class CachedData {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private volatile boolean cacheValid = false;
    private Object data;

    public Object getDataWithDowngrade() {
        rw.readLock().lock();
        if (!cacheValid) {
            // MUST release readLock BEFORE acquiring writeLock (upgrading deadlocks!)
            rw.readLock().unlock();
            rw.writeLock().lock();
            try {
                // Re-check state in case another writer populated it first!
                if (!cacheValid) {
                    data = loadFromDatabase();
                    cacheValid = true;
                }
                // STEP 1 of downgrade: acquire readLock WHILE holding writeLock!
                rw.readLock().lock();
            } finally {
                // STEP 2 of downgrade: release writeLock (still safely holding readLock!)
                rw.writeLock().unlock();
            }
        }
        try {
            return data; // Guaranteed consistent — no writer could sneak in!
        } finally {
            rw.readLock().unlock();
        }
    }

    private Object loadFromDatabase() { return "FreshDBData"; }
}`,
    rubric: ['Shows exact acquire readLock BEFORE unlock writeLock order', 'Re-checks cacheValid under writeLock'],
    tags: ['Lock Downgrading', 'ReentrantReadWriteLock', 'Pattern'],
  }),
  q({
    questionId: 'CON-RWL-008',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is lock upgrading, and why is upgrading from a read lock to a write lock problematic?',
    hint: 'Acquiring **`writeLock()` while holding `readLock()`** → **INSTANT DEADLOCK!** Because `writeLock()` waits for **all read locks (including your own!) to be released!** *(Use `StampedLock.tryConvertToWriteLock()` or release-read → acquire-write → re-check!)*',
    mentalModel:
      'Think about **what happens if Thread A holds `readLock()` and calls `writeLock().lock()`**: `writeLock()` waits until the read count drops to **`0`** — **which can never happen because Thread A itself is holding `readLock()`!** Instant **self-deadlock**! And even if the JDK tried to allow upgrading, imagine **Thread A and Thread B both holding `readLock()` and both trying to upgrade to `writeLock()` simultaneously** — A waits for B’s read lock, B waits for A’s read lock → **classic two-thread deadlock!** **Correct solution:** Release `readLock()` *first*, acquire `writeLock()`, and **re-check the condition** (since another thread may have modified it in the gap!) — or use **`StampedLock.tryConvertToWriteLock()`**!',
    answerMarkdown: [
      '- **Lock upgrading:** Trying to acquire **`writeLock()`** while already holding **`readLock()`** on the same thread.',
      '- **Why `ReentrantReadWriteLock` forbids it (DEADLOCK):**',
      '  1. **Single thread:** `writeLock()` waits until read count = `0`, which includes the calling thread’s own `readLock()` → **instant self-deadlock**!',
      '  2. **Two threads:** If both T1 and T2 hold `readLock()` and try upgrading, each waits for the other’s `readLock()` → **mutual deadlock**!',
      '- **Proper solution:** **Release `readLock()` first**, then acquire `writeLock()`, and **re-verify the condition** (or use `StampedLock.tryConvertToWriteLock()`).',
    ].join('\n'),
    codeSnippet: `// DEADLOCK (DO NOT DO THIS!):
rw.readLock().lock();
try {
    rw.writeLock().lock(); // HANGS FOREVER waiting for its OWN readLock to unlock!
} finally {
    rw.readLock().unlock();
}

// SAFE ALTERNATIVE: release readLock -> acquire writeLock -> RE-CHECK condition!
rw.readLock().lock();
if (needsUpdate()) {
    rw.readLock().unlock();   // Release BEFORE requesting writeLock!
    rw.writeLock().lock();
    try {
        if (needsUpdate()) {  // MUST re-check! Another thread may have updated in the gap!
            performUpdate();
        }
    } finally {
        rw.writeLock().unlock();
    }
} else {
    rw.readLock().unlock();
}`,
    rubric: ['Explains self-deadlock and two-thread deadlock', 'Shows release-then-acquire-and-recheck fix'],
    tags: ['Lock Upgrading', 'Deadlock', 'Trap'],
  }),
  q({
    questionId: 'CON-RWL-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does ReentrantReadWriteLock support fair and unfair locking? What is the difference?',
    hint: '**Yes!** `new ReentrantReadWriteLock(true)` = **fair** (FIFO order, prevents writer starvation, lower throughput). Default **`false`** = **unfair** (higher throughput, slight starvation risk — though still defers readers if head of queue is a writer!).',
    mentalModel:
      '**Yes!** Just like `ReentrantLock`, `ReentrantReadWriteLock` defaults to **`false` (unfair)** for maximum throughput and accepts **`true`** for **fair** mode. In **fair mode**, threads enter roughly in arrival order: a writer blocks incoming readers from jumping ahead, preventing **writer starvation**! In **unfair mode**, HotSpot/AQS prioritizes throughput (allowing barging) *while still including a smart heuristic*: if the very first thread waiting in the queue is a **writer**, incoming non-reentrant readers yield behind it to reduce writer starvation!',
    answerMarkdown: [
      '- **Yes** — constructor `new ReentrantReadWriteLock(boolean fair)` (default is **`false` / unfair**).',
      '- **Fair (`true`):** Longest-waiting reader group or writer goes next (prevents writer starvation; lower peak throughput).',
      '- **Unfair (`false`, default):** Higher throughput via barging, while still deferring new readers when a **writer is already at the head of the queue**.',
    ].join('\n'),
    codeSnippet: `// Default constructor: UNFAIR (false) -> higher peak read throughput via barging
// (Note: still defers new readers if a writer is already waiting at the head of queue!)
ReentrantReadWriteLock unfair = new ReentrantReadWriteLock();      // fair = false
ReentrantReadWriteLock fair   = new ReentrantReadWriteLock(true);  // fair = true

// Use fair = true ONLY when metrics prove continuous readers are starving writers!
// Check live state with helper methods:
//   rw.isFair()            -> true / false
//   rw.getReadLockCount()  -> active reader holds
//   rw.getQueueLength()    -> waiting threads (readers + writers)`,
    rubric: ['Explains fair vs unfair and writer-at-head heuristic'],
    tags: ['Fairness', 'ReentrantReadWriteLock'],
  }),
  q({
    questionId: 'CON-RWL-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When should you use ReentrantReadWriteLock instead of synchronized or ReentrantLock?',
    hint: 'When **reads are 90%+**, the **read critical section is non-trivial**, and **multiple writers don’t constantly starve readers** — otherwise prefer **`ConcurrentHashMap`**, **`CopyOnWriteArrayList`**, or plain **`synchronized`/`ReentrantLock`**!',
    mentalModel:
      'Use `ReentrantReadWriteLock` when **three conditions align**: **(1) Heavy read-to-write ratio** (e.g., 90–99% reads, rare writes), **(2) Multiple threads actually read concurrently**, and **(3) Read operations take long enough** that parallelizing them outweighs the extra `HoldCounter` overhead! Always check if a ready-made concurrent collection (`ConcurrentHashMap`, `CopyOnWriteArrayList`) or an immutable **`volatile` record swap** solves it even more cleanly with zero locking!',
    answerMarkdown: [
      '- **Choose `ReentrantReadWriteLock` when:**',
      '  - Reads vastly outnumber writes (e.g., 90%+ reads).',
      '  - Read critical sections take long enough to benefit from parallelism.',
      '  - You need multi-field consistency across reads/writes that a single `volatile` reference swap can’t express cleanly.',
      '- **Prefer simpler/faster alternatives when possible:**',
      '  - Key-value cache → `ConcurrentHashMap`.',
      '  - Rarely modified config snapshot → **`volatile` immutable `record`**. ',
      '  - Balanced reads/writes or tiny ops → `synchronized` or `ReentrantLock`.',
    ].join('\n'),
    codeSnippet: `// Quick lock-selection guide:
//
// GOOD fit for ReentrantReadWriteLock:
//   - In-memory routing table / complex multi-field index (95% reads, 5% batch updates)
//   - Read operations take long enough to benefit from running in parallel
//
// BETTER alternatives exist for:
//   - Simple counters        -> LongAdder or AtomicLong (lock-free!)
//   - Key-value cache        -> ConcurrentHashMap (no global write lock!)
//   - Immutable config swap  -> volatile Config record (zero locks at all!)`,
    rubric: ['Identifies read-heavy threshold + hold-time nuance + simpler alternatives'],
    tags: ['Design', 'ReentrantReadWriteLock', 'Trade-offs'],
  }),
  q({
    questionId: 'CON-RWL-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple threads frequently read a shared configuration object, while one thread occasionally updates it. How would you use ReentrantReadWriteLock to optimize concurrent access?',
    hint: 'Guard **all getters with `readLock()`** (parallel!) and **the updater with `writeLock()`** (exclusive!) — unlocking in `finally`! *(Bonus tip: if the config object is immutable, a **`volatile` reference swap** is even faster!)*',
    mentalModel:
      'I show the clean **`ConfigStore`** class using `readLock()` for all concurrent readers and `writeLock()` for the occasional reload — and then add the **senior architect flex**: *“If all config fields live inside one immutable Java `record`, replacing `ReentrantReadWriteLock` with a single **`volatile Config config`** gives completely **lock-free** reads at nanosecond speed!”*',
    answerMarkdown: [
      '- Wrap all reader methods (`get(key)`, `getAll()`) inside **`rw.readLock()`** → all reader threads run **in parallel**.',
      '- Wrap the updater (`reload(...)`) inside **`rw.writeLock()`** → exclusive update, safe visibility to subsequent readers.',
      '- Always unlock inside **`finally`**.',
      '- *Even faster bonus:* For whole-object immutable config replacement, a single **`volatile AppConfig`** is lock-free!',
    ].join('\n'),
    codeSnippet: `class ConfigStore {
    private final ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
    private final Map<String, String> config = new HashMap<>();

    public String get(String key) {
        rw.readLock().lock();
        try {
            return config.get(key); // Many readers execute IN PARALLEL!
        } finally {
            rw.readLock().unlock();
        }
    }

    public void reload(Map<String, String> freshConfig) {
        rw.writeLock().lock();
        try {
            config.clear();
            config.putAll(freshConfig); // Atomic replacement — zero partial reads!
        } finally {
            rw.writeLock().unlock();
        }
    }
}`,
    rubric: ['Uses readLock for reads and writeLock for reload with finally unlocks'],
    tags: ['Scenario', 'ReadWriteLock', 'Config'],
  }),
  q({
    questionId: 'CON-RWL-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A holds a read lock, and Thread B attempts to acquire a write lock. What happens, and when can Thread B proceed?',
    hint: '**Thread B parks in `WAITING`** until **Thread A (and EVERY other active reader!) releases its `readLock()`** so read count drops to `0`!',
    mentalModel:
      'Thread B **cannot acquire `writeLock()`** while Thread A holds `readLock()` — so Thread B enters **`WAITING`** inside the AQS queue! Only when **Thread A (and every other thread holding a read lock) calls `readLock().unlock()`** (bringing read count to `0`) does the JVM unpark Thread B so it can acquire the exclusive `writeLock()`!',
    answerMarkdown: [
      '- **What happens:** Thread B blocks in **`WAITING`** inside the AQS queue.',
      '- **When Thread B proceeds:** Only after **ALL active read locks** (including Thread A’s) are released and the shared read count hits **`0`**.',
    ].join('\n'),
    codeSnippet: `// Sequence when Reader A holds readLock() and Writer B calls writeLock().lock():
//
// t=0: Thread A calls rw.readLock().lock()   -> succeeds (readCount = 1)
// t=1: Thread B calls rw.writeLock().lock()  -> CANNOT acquire while readCount > 0
//                                            -> B parks in AQS queue (Thread.State.WAITING)
// t=2: Thread A calls rw.readLock().unlock() -> readCount drops 1 -> 0
//                                            -> AQS unparks Thread B!
// t=3: Thread B acquires writeLock()         -> exclusive access; writes safely!`,
    rubric: ['States Thread B waits in WAITING until read count reaches 0'],
    tags: ['Scenario', 'WriteLock', 'ReadLock'],
  }),
  q({
    questionId: 'CON-RWL-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A thread acquires a read lock and then attempts to acquire the write lock without releasing the read lock. What problem can occur?',
    hint: '**Instant permanent SELF-DEADLOCK!** `ReentrantReadWriteLock` **does NOT support lock upgrading (read → write)**!',
    mentalModel:
      'The thread **deadlocks permanently with itself!** `writeLock().lock()` waits until the shared read count drops to `0` — **which can never happen because this very thread is still holding `readLock()` and is now stuck inside `writeLock().lock()`!** **Fix:** Always call **`readLock().unlock()` *before*** calling `writeLock().lock()`, and re-check your condition once the write lock is acquired!',
    answerMarkdown: [
      '- **Problem:** **Self-deadlock** (thread hangs forever in `WAITING`).',
      '- **Why:** `ReentrantReadWriteLock` does **not** support upgrading a read lock to a write lock; `writeLock()` waits for the thread’s own `readLock()` to be released.',
      '- **Fix:** Release `readLock()` **first**, then acquire `writeLock()` and re-check the condition.',
    ].join('\n'),
    codeSnippet: `// DEADLOCK (DO NOT DO THIS): upgrading readLock -> writeLock on the SAME thread!
rw.readLock().lock();
rw.writeLock().lock(); // HANGS FOREVER waiting for its OWN readLock to unlock!

// SAFE ALTERNATIVE: release readLock FIRST, acquire writeLock, THEN re-check condition!
rw.readLock().lock();
if (needsRefresh()) {
    rw.readLock().unlock();     // 1. Release readLock BEFORE requesting writeLock!
    rw.writeLock().lock();      // 2. Acquire exclusive writeLock
    try {
        if (needsRefresh()) {   // 3. Re-check! Another writer may have refreshed in the gap!
            performRefresh();
        }
    } finally {
        rw.writeLock().unlock();
    }
} else {
    rw.readLock().unlock();
}`,
    rubric: ['Identifies permanent self-deadlock and shows release-before-write fix'],
    tags: ['Scenario', 'Lock Upgrading', 'Deadlock'],
  }),
  q({
    questionId: 'CON-RWL-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A holds the write lock while Thread B attempts to acquire a read lock. Can Thread B proceed? Explain.',
    hint: '**No!** Write lock is **exclusive** — Thread B waits in **`WAITING`** until Thread A calls **`writeLock().unlock()`** (ensuring Thread B never observes partially written state)!',
    mentalModel:
      '**No — Thread B cannot proceed!** Because the write lock is **strictly exclusive**, no reader (and no other writer) can enter until Thread A finishes writing and calls **`writeLock().unlock()`**! That guarantees Thread B never sees a half-updated object — and via the JMM happens-before edge on unlock → readLock, Thread B is **guaranteed to see all of Thread A’s completed writes!** *(Note: the *only* thread allowed to acquire `readLock()` while `writeLock()` is held is **Thread A itself** — that’s lock downgrading!)*',
    answerMarkdown: [
      '- **No.** Thread B parks in **`WAITING`** until Thread A releases `writeLock()`.',
      '- **Why:** Prevents reading inconsistent, partially written state; guarantees Thread B sees Thread A’s completed writes (happens-before).',
      '- **Exception:** Only **Thread A itself** can acquire `readLock()` while holding `writeLock()` (**lock downgrading**).',
    ].join('\n'),
    codeSnippet: `// Thread A holds writeLock() -> Thread B calling readLock().lock() parks in WAITING!
//
// t=0: Thread A writes newData under writeLock() (exclusive)
// t=1: Thread B calls readLock().lock() -> WAITING (cannot see half-written newData!)
// t=2: Thread A calls writeLock().unlock() -> JMM Store-Release barrier flushes writes!
// t=3: Thread B wakes, acquires readLock()  -> Load-Acquire guarantees B sees fresh newData!
//
// Exception: ONLY Thread A itself may acquire readLock() while holding writeLock()
//            (that is called LOCK DOWNGRADING).`,
    rubric: ['Answers No with consistency/happens-before reason', 'Mentions Thread A downgrade exception'],
    tags: ['Scenario', 'WriteLock', 'ReadLock'],
  }),
  q({
    questionId: 'CON-RWL-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Your application experiences heavy read traffic and occasional write operations. How would you decide whether to use a fair or unfair ReentrantReadWriteLock?',
    hint: '**Default to unfair (`false`)** for peak read throughput. Switch to **fair (`true`)** if **continuous overlapping reads are starving your occasional writer** (stale data / writer timeouts)!',
    mentalModel:
      'Start with **unfair (`false`)** — because in read-heavy systems, allowing readers to stream through delivers maximum throughput! Then **monitor writer wait latency** (e.g., via JFR/metrics). If continuous overlapping reads delay your occasional writer so badly that updates take seconds (**writer starvation** / stale cache!), **switch to fair (`true`)** — which guarantees the waiting writer gets its turn as soon as current readers finish! *(Or better yet, if writes are whole-object immutable refreshes, swap a **`volatile` reference** and eliminate locks altogether!)*',
    answerMarkdown: [
      '- **Use unfair (`false`, default)** when peak read throughput is paramount and writers get regular turns.',
      '- **Use fair (`true`)** when **writer starvation** is observed (constant read stream keeps delaying writes / causing stale reads).',
      '- **Measure first:** Track write-lock wait times (P95/P99) with metrics/JFR before trading throughput for fairness.',
    ].join('\n'),
    codeSnippet: `// Step 1: Default to UNFAIR (false) for maximum read throughput
ReadWriteLock rw = new ReentrantReadWriteLock(false);

// Step 2: Monitor write-lock wait latency (P95 / P99) in production!
long startNanos = System.nanoTime();
rw.writeLock().lock();
long waitMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - startNanos);
try {
    if (waitMs > 100) {
        System.out.println("Writer waited " + waitMs + "ms — consider fair=true!");
    }
    reloadData();
} finally {
    rw.writeLock().unlock();
}
// Step 3: If continuous overlapping reads starve writers -> new ReentrantReadWriteLock(true);`,
    rubric: ['Balances read throughput vs writer starvation with measurement-first mindset'],
    tags: ['Scenario', 'Fairness', 'ReadWriteLock'],
  }),
  q({
    questionId: 'CON-RWL-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'How does ReentrantReadWriteLock store BOTH the read-lock count AND the write-lock hold count inside AQS’s single 32-bit int state?',
    hint: 'Split **32 bits** right down the middle!',
    mentalModel:
      'Doug Lea splits the 32-bit `state` `int` into **two 16-bit halves**: **upper 16 bits** = shared **read lock** hold count (`max 65,535`), **lower 16 bits** = exclusive **write lock** hold count (`max 65,535`)!',
    answerMarkdown:
      '**Correct Answer: B.** `ReentrantReadWriteLock` packs the **read count in the upper 16 bits** and the **write hold count in the lower 16 bits** of AQS’s single 32-bit `int state` (max `65,535` holds each).',
    options: [
      { id: 'A', text: 'Uses two separate long fields inside AQS.' },
      { id: 'B', text: 'Upper 16 bits hold the shared read count; lower 16 bits hold the exclusive write count.' },
      { id: 'C', text: 'Upper 16 bits hold the write count; lower 16 bits hold the read count.' },
      { id: 'D', text: 'Stores both counts in a ConcurrentHashMap.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Inside ReentrantReadWriteLock.Sync (extends AbstractQueuedSynchronizer):
static final int SHARED_SHIFT   = 16;
static final int MAX_COUNT      = (1 << 16) - 1;       // 65,535 max holds each!
static final int EXCLUSIVE_MASK = (1 << 16) - 1;       // 0x0000FFFF

static int sharedCount(int state)    { return state >>> SHARED_SHIFT; }   // Upper 16 bits
static int exclusiveCount(int state) { return state & EXCLUSIVE_MASK; }   // Lower 16 bits`,
    rubric: ['Knows exact 16-bit upper-read / lower-write split'],
    tags: ['MCQ', 'AQS', 'ReentrantReadWriteLock'],
  }),
  q({
    questionId: 'CON-RWL-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call rwLock.readLock().newCondition() on a ReentrantReadWriteLock?',
    hint: 'Can a **shared read lock** support exclusive `await()`/`signal()` condition queues?',
    mentalModel:
      'Calling **`readLock().newCondition()`** ALWAYS throws **`UnsupportedOperationException`**! Only **`writeLock().newCondition()`** supports `Condition` objects (because signaling/waiting requires exclusive ownership to mutate state safely).',
    answerMarkdown:
      '**Correct Answer: C.** `readLock().newCondition()` throws **`UnsupportedOperationException`**. Only **`writeLock().newCondition()`** is supported.',
    options: [
      { id: 'A', text: 'Returns a valid Condition bound to the read lock.' },
      { id: 'B', text: 'Returns null.' },
      { id: 'C', text: 'Throws UnsupportedOperationException.' },
      { id: 'D', text: 'Throws IllegalMonitorStateException.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `ReentrantReadWriteLock rw = new ReentrantReadWriteLock();

// rw.readLock().newCondition();
//   -> Throws java.lang.UnsupportedOperationException! (shared locks can't own Conditions)

// Only the exclusive writeLock supports Condition objects:
Condition dataUpdated = rw.writeLock().newCondition();
rw.writeLock().lock();
try {
    dataUpdated.signalAll(); // Valid!
} finally {
    rw.writeLock().unlock();
}`,
    rubric: ['Knows readLock does not support newCondition()'],
    tags: ['MCQ', 'ReadWriteLock', 'Condition', 'Trap'],
  }),
  q({
    questionId: 'CON-RWL-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the CORRECT step sequence to safely downgrade a ReentrantReadWriteLock from write lock to read lock?',
    hint: 'Make sure **no other writer can sneak in** between releasing write and acquiring read!',
    mentalModel:
      'You **MUST acquire `readLock()` *BEFORE* releasing `writeLock()`**! If you unlock `writeLock()` first, another writer can jump in and overwrite your data before you grab `readLock()`!',
    answerMarkdown:
      '**Correct Answer: A.** **Acquire `readLock()` while still holding `writeLock()`**, then **release `writeLock()`** — guaranteeing no other writer can modify the data in between.',
    options: [
      { id: 'A', text: 'Acquire writeLock -> write -> acquire readLock -> release writeLock -> read -> release readLock' },
      { id: 'B', text: 'Acquire writeLock -> write -> release writeLock -> acquire readLock -> read -> release readLock' },
      { id: 'C', text: 'Acquire readLock -> write -> acquire writeLock -> release readLock' },
      { id: 'D', text: 'Lock downgrading is forbidden in ReentrantReadWriteLock.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// CORRECT atomic lock downgrading (Write -> Read):
rw.writeLock().lock();
try {
    updateData();
    rw.readLock().lock();     // 1. Acquire readLock WHILE STILL holding writeLock!
} finally {
    rw.writeLock().unlock();  // 2. THEN release writeLock (no other writer can sneak in!)
}
try {
    return readUpdatedData(); // Safely read with other readers joining in parallel!
} finally {
    rw.readLock().unlock();   // 3. Finally release readLock!
}`,
    rubric: ['Selects exact atomic downgrade sequence'],
    tags: ['MCQ', 'Lock Downgrading', 'ReentrantReadWriteLock'],
  }),
  q({
    questionId: 'CON-RWL-019',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does an unfair ReentrantReadWriteLock(false) still check whether the FIRST thread waiting in the AQS queue is an exclusive writer before letting a new reader barge in?',
    hint: 'Think about what happens to a writer if **100 overlapping readers** keep barging nonstop!',
    mentalModel:
      'Even in unfair mode, if a **writer is already waiting at the very head of the queue**, `ReentrantReadWriteLock` applies a smart heuristic (`apparentlyFirstQueuedIsExclusive()`) that **makes brand-new readers wait behind that writer** — preventing **infinite writer starvation** under continuous heavy read traffic!',
    answerMarkdown:
      '**Correct Answer: B.** Even in unfair mode, deferring new readers when a writer is at the head of the queue helps **prevent writer starvation** under heavy overlapping read traffic.',
    options: [
      { id: 'A', text: 'To allow read-to-write lock upgrading.' },
      { id: 'B', text: 'To prevent writer starvation when overlapping reads arrive continuously.' },
      { id: 'C', text: 'Because readers cannot run concurrently in unfair mode.' },
      { id: 'D', text: 'To reduce memory used by HoldCounter.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Inside unfair ReentrantReadWriteLock (NonfairSync):
//
//   final boolean readerShouldBlock() {
//       return apparentlyFirstQueuedIsExclusive();
//   }
//
// If a WRITER is already waiting at the very head of the AQS queue,
// newly arriving non-reentrant readers queue behind it instead of barging forever!
// Result: high read throughput + strong protection against infinite writer starvation.`,
    rubric: ['Understands apparentlyFirstQueuedIsExclusive() anti-starvation heuristic'],
    tags: ['MCQ', 'ReentrantReadWriteLock', 'Starvation'],
  }),
];
