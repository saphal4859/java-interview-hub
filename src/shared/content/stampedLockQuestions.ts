import type { Question } from '../types.js';

const TS = '2026-12-29T17:00:00.000Z';
const BATCH = 'CON-SL-19';
const CONCEPT = 'concurrency.explicit-locks.stampedlock-and-optimistic-reads';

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
    tags: ['Concurrency', 'StampedLock', 'Optimistic Read'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const STAMPED_LOCK_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-SL-001',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is StampedLock in Java, and why was it introduced?',
    hint: 'Introduced in **Java 8 (`java.util.concurrent.locks.StampedLock`)** — a **capability-based, non-reentrant lock** adding **lock-free Optimistic Reads** to fix **`ReentrantReadWriteLock`’s reader-CAS cache-line bottleneck!**',
    mentalModel:
      'Why wasn’t `ReentrantReadWriteLock` fast enough for ultra-read-heavy workloads? Because **every single reader** calling `readLock()` **still writes to the shared AQS `state` counter via CAS** — causing **cache-line bouncing across 32–64 CPU cores** even when ZERO writers are running! **`StampedLock`** (Java 8+) fixes that completely with **Optimistic Reading**: a reader simply reads a version stamp (`tryOptimisticRead()`), copies the fields into local variables, and checks `validate(stamp)` — **ZERO writes to shared memory, ZERO cache-line contention!** In return, every locking method returns a **`long stamp`**, and `StampedLock` is **NOT reentrant**.',
    answerMarkdown: [
      '- **`StampedLock`** (Java 8+) is a high-performance, capability-based lock supporting **3 modes** (Writing, Reading, Optimistic Reading).',
      '- **Why introduced:** Even with no writers, `ReentrantReadWriteLock` readers still CAS the shared AQS `state` field on every read/unlock → cache-line bouncing on many-core CPUs.',
      '- **How `StampedLock` wins:** **`tryOptimisticRead()`** performs **zero atomic writes** — pure read + `validate(stamp)`!',
      '- **Note:** Does **NOT** implement `Lock` or `ReadWriteLock`, and is **NOT reentrant**.',
    ].join('\n'),
    codeSnippet: `class Point {
    private double x, y;
    private final StampedLock sl = new StampedLock();

    public double distanceFromOrigin() {
        long stamp = sl.tryOptimisticRead(); // ZERO CAS, ZERO lock acquired!
        double cx = x, cy = y;               // Copy fields to local stack variables!
        if (!sl.validate(stamp)) {           // Did a writer intervene?
            stamp = sl.readLock();           // Fall back to pessimistic read lock
            try {
                cx = x; cy = y;
            } finally {
                sl.unlockRead(stamp);
            }
        }
        return Math.hypot(cx, cy);
    }
}`,
    rubric: ['Explains reader-CAS bottleneck of RWLock and optimistic-read solution'],
    tags: ['StampedLock', 'Fundamentals', 'Java 8'],
  }),
  q({
    questionId: 'CON-SL-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the three locking modes supported by StampedLock?',
    hint: '**(1) Writing (`writeLock()`)**, **(2) Pessimistic Reading (`readLock()`)**, and **(3) Optimistic Reading (`tryOptimisticRead()`)** — each returning a **`long stamp`**!',
    mentalModel:
      'Memorize these **3 exact modes**: **(1) Writing (`writeLock()`)** — **exclusive** mode (blocks all readers & writers; bumps the version stamp!). **(2) Reading (`readLock()`)** — **non-exclusive / shared** pessimistic mode (blocks writers; multiple readers run concurrently). **(3) Optimistic Reading (`tryOptimisticRead()`)** — **lock-free** mode! Never blocks, returns `0L` if a writer holds the lock right now, or a non-zero version stamp to check afterward with **`validate(stamp)`**!',
    answerMarkdown: [
      '1. **Writing (`writeLock()` / `tryWriteLock()`):** Exclusive lock; blocks all readers and other writers. Must release with `unlockWrite(stamp)`.',
      '2. **Reading (`readLock()` / `tryReadLock()`):** Shared pessimistic lock; allows concurrent readers, blocks writers. Must release with `unlockRead(stamp)`.',
      '3. **Optimistic Reading (`tryOptimisticRead()`):** **Lock-free** read attempt returning a version stamp (`0L` if write-locked). Verify consistency via **`validate(stamp)`** — **never call `unlock()` on an optimistic stamp!**',
    ].join('\n'),
    codeSnippet: `StampedLock sl = new StampedLock();

// Mode 1: Exclusive Write Lock (blocks readers AND other writers)
long ws = sl.writeLock();
try {
    sharedData = 42;
} finally {
    sl.unlockWrite(ws); // Pass EXACT write stamp!
}

// Mode 2: Shared Pessimistic Read Lock (allows concurrent readers, blocks writers)
long rs = sl.readLock();
try {
    int val = sharedData;
} finally {
    sl.unlockRead(rs); // Pass EXACT read stamp!
}

// Mode 3: Lock-Free Optimistic Read (ZERO CAS, ZERO lock, NO unlock!)
long os = sl.tryOptimisticRead();
int localCopy = sharedData;
if (sl.validate(os)) {
    // Consistent read with zero locking overhead!
}`,
    rubric: ['Names all 3 modes and unlock rules'],
    tags: ['StampedLock', 'Modes'],
  }),
  q({
    questionId: 'CON-SL-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is optimistic reading in StampedLock, and how does it work?',
    hint: '**Read first, check version second!** Call **`tryOptimisticRead()`** → **copy shared fields to local variables** → call **`validate(stamp)`** (load-acquire fence) → if `false`, **fall back to `readLock()`**!',
    mentalModel:
      'Think of **optimistic reading** like **taking a quick photo of a scoreboard and glancing back to verify the score didn’t change while your shutter clicked!** **(1)** Call **`long stamp = sl.tryOptimisticRead();`** (just reads a `volatile long` state — **zero CAS write!**). **(2)** **Copy** the shared fields (`x`, `y`) into **local stack variables** (`cx`, `cy`). **(3)** Call **`sl.validate(stamp)`** — which executes a **load-load memory barrier** and checks that *no writer modified the version stamp* since step 1 (and `stamp != 0L`!). **(4)** If `validate()` returns **`true`**, your local copy `(cx, cy)` is **100% consistent**! If **`false`**, a writer intervened — simply fall back to a pessimistic `sl.readLock()` and re-read safely!',
    answerMarkdown: [
      '1. Call **`long stamp = sl.tryOptimisticRead()`** — returns a version stamp (or `0L` if write-locked).',
      '2. **Copy** shared fields into **local variables** (never operate directly on shared fields after `validate()`!).',
      '3. Call **`sl.validate(stamp)`** — issues a memory fence and verifies no write lock was acquired since step 1.',
      '4. If **`true`**: proceed using the **local copies** (zero lock overhead!).',
      '5. If **`false`**: fall back to **`sl.readLock()`** (or retry optimistic read) and re-read.',
    ].join('\n'),
    codeSnippet: `// IMPORTANT: ALWAYS copy fields into locals BEFORE calling validate(stamp)!
// Never use the shared fields directly AFTER validate() returns true!
public Point snapshot() {
    long stamp = sl.tryOptimisticRead();
    double localX = x; // (1) copy to stack local
    double localY = y; // (2) copy to stack local
    if (!sl.validate(stamp)) { // (3) verify no write occurred between (0) and (3)!
        stamp = sl.readLock(); // (4) fallback on conflict
        try {
            localX = x;
            localY = y;
        } finally {
            sl.unlockRead(stamp);
        }
    }
    return new Point(localX, localY); // (5) use ONLY local copies!
}`,
    rubric: ['Explains copy-to-locals before validate() and fallback to readLock()'],
    tags: ['Optimistic Read', 'StampedLock'],
  }),
  q({
    questionId: 'CON-SL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between StampedLock and ReentrantReadWriteLock?',
    hint: 'Compare **Optimistic Reads**, **Reentrancy**, **Lock Conversion (upgrade/downgrade)**, **`Condition` support**, **Interfaces implemented**, and **Read Throughput**!',
    mentalModel:
      'I walk cleanly through this exact side-by-side table:',
    answerMarkdown: [
      '| Aspect | `ReentrantReadWriteLock` | `StampedLock` |',
      '|---|---|---|',
      '| **Java version** | Java 5+ | Java 8+ |',
      '| **Optimistic reads (lock-free)?** | **No** | **Yes (`tryOptimisticRead()`)** |',
      '| **Reentrant?** | **Yes** | **No (self-deadlocks!)** |',
      '| **Lock upgrading (read → write)?** | **No** (deadlocks) | **Yes (`tryConvertToWriteLock()`)** |',
      '| **Lock downgrading (write → read)?** | **Yes** | **Yes (`tryConvertToReadLock()`)** |',
      '| **`Condition` support?** | Yes (on `writeLock()`) | **No** |',
      '| **Implements `Lock`/`ReadWriteLock`?** | Yes | **No** (provides `.asReadLock()` / `.asWriteLock()` views) |',
      '| **Ultra-read-heavy throughput** | Good (CAS per read) | **Best** (zero CAS on optimistic read!) |',
    ].join('\n'),
    codeSnippet: `// Need standard Lock interface compatibility for an existing helper API?
// StampedLock exposes NON-REENTRANT Lock views:
Lock readView  = stampedLock.asReadLock();
Lock writeView = stampedLock.asWriteLock();

readView.lock();
try {
    readSharedState();
} finally {
    readView.unlock();
}
// Note: readView.newCondition() and writeView.newCondition() throw UnsupportedOperationException!`,
    rubric: ['Covers optimistic reads, reentrancy, lock conversion, Conditions, and throughput'],
    tags: ['StampedLock', 'ReentrantReadWriteLock', 'Comparison'],
  }),
  q({
    questionId: 'CON-SL-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the stamp returned by readLock(), writeLock(), and tryOptimisticRead()?',
    hint: 'A **`long` capability token** encoding **both the lock MODE (read/write bits) AND a VERSION number** — used to **unlock the exact lock**, **validate optimistic reads**, or **convert lock modes**!',
    mentalModel:
      'Think of the **`long stamp`** as a **numbered museum ticket**! It encodes **two pieces of data in 64 bits**: the **version counter** (upper bits, bumped every time a write lock is acquired/released!) and the **lock mode** (lower 8 bits: `0x80` = write bit, `0x01..0x7F` = read count!). You hand that exact ticket back when calling **`unlockWrite(stamp)`**, **`unlockRead(stamp)`**, **`validate(stamp)`**, or **`tryConvertToWriteLock(stamp)`** — proving you actually hold that mode & version (and `0L` always means **failure / invalid stamp!**).',
    answerMarkdown: [
      '- The **`long stamp`** is a **capability token** representing both the **lock state/mode** and a **monotonic version number**.',
      '- **Uses of the stamp:**',
      '  1. **Unlocking:** Passed to `unlockRead(stamp)`, `unlockWrite(stamp)`, or generic `unlock(stamp)`.',
      '  2. **Validation:** Passed to `validate(stamp)` to verify no write intervened since `tryOptimisticRead()`.',
      '  3. **Mode conversion:** Passed to `tryConvertToWriteLock(stamp)` / `tryConvertToReadLock(stamp)` / `tryConvertToOptimisticRead(stamp)`.',
      '- **Special value `0L`:** Always indicates **invalid / failed acquisition** (e.g., `tryOptimisticRead()` while a writer holds the lock).',
    ].join('\n'),
    codeSnippet: `// tryWriteLock() returns 0L on failure (never blocks!):
long stamp = sl.tryWriteLock();
if (stamp != 0L) { // Valid capability token (encodes mode + version!)
    try {
        updateState();
    } finally {
        sl.unlockWrite(stamp); // Hand the exact ticket back to release!
    }
} else {
    System.out.println("Write lock busy — skipping update.");
}

// Same ticket pattern for lock mode conversions:
//   long ws = sl.tryConvertToWriteLock(readStamp); // Returns 0L if conversion failed!`,
    rubric: ['Explains mode+version token, unlock/validate/convert uses, and 0L failure value'],
    tags: ['StampedLock', 'Stamp', 'Internals'],
  }),
  q({
    questionId: 'CON-SL-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does validate() work in StampedLock?',
    hint: 'Emits a **load-load memory fence (`VarHandle.loadLoadFence()`)** and checks: **`stamp != 0L && (stamp & SBITS) == (state & SBITS)`** — verifying **no write lock was acquired** since the stamp was issued!',
    mentalModel:
      'Look how remarkably fast `sl.validate(stamp)` is — literally **two lines in the JDK source**: **(1)** **`VarHandle.loadLoadFence()`** (ensuring all your local-variable copies of the shared fields finish *before* checking the lock state!), and **(2)** **`return (stamp & SBITS) == (state & SBITS);`** (where `stamp != 0L` and `SBITS` masks out the reader-count bits, leaving **only the write-lock bit + version bits**!). So **concurrent *readers* do NOT invalidate your stamp — only a *writer* acquiring the write lock does!**',
    answerMarkdown: [
      '1. Executes a **load-load memory barrier** (`VarHandle.loadLoadFence()`) so all prior field reads into locals are ordered before the version check.',
      '2. Compares the **version + write-bit** portions of `stamp` against current `state`: **`(stamp & SBITS) == (state & SBITS)`**.',
      '3. Returns **`false`** immediately if **`stamp == 0L`** (a writer already held the lock when `tryOptimisticRead()` was called).',
      '4. **Concurrent readers** never invalidate an optimistic stamp — **only writers do**!',
    ].join('\n'),
    codeSnippet: `// Inside JDK StampedLock#validate(long stamp):
//
//   public boolean validate(long stamp) {
//       VarHandle.loadLoadFence();                  // 1. Finish copying fields to locals FIRST!
//       return (stamp & SBITS) == (state & SBITS);  // 2. Compare version + write-bit ONLY!
//   }
//
// Why this is SO fast:
//   - Zero atomic writes (pure read!) -> zero cache-line bouncing across cores!
//   - Reader-count bits are masked out by SBITS -> concurrent READERS never invalidate
//     your optimistic stamp; ONLY a WRITER acquiring writeLock() does!
//   - If stamp == 0L (write-locked during tryOptimisticRead), validate(0L) returns false.`,
    rubric: ['Explains loadLoadFence() and write/version bit comparison'],
    tags: ['StampedLock', 'validate()', 'Internals'],
  }),
  q({
    questionId: 'CON-SL-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is StampedLock not reentrant, unlike ReentrantLock?',
    hint: 'To maximize **simplicity and raw speed**! `StampedLock` tracks **no owner thread reference** and **no per-thread `HoldCounter`** — just a single **`volatile long state`**!',
    mentalModel:
      'Making a lock **reentrant** forces it to store **who owns it (`exclusiveOwnerThread`)** and maintain **per-thread `HoldCounter` maps** for readers — adding extra branches, `ThreadLocal` lookups, and memory overhead on every single acquire/release! `StampedLock` intentionally **drops reentrancy** to keep its entire fast-path state inside **one lean `volatile long state`** (plus its version/stamp protocol simply wasn’t designed to stack multiple nested stamps for one owner!). **Trade-off:** calling `writeLock()` twice on the same thread **immediately deadlocks forever**!',
    answerMarkdown: [
      '- **No owner-thread tracking:** `StampedLock` does **not** record which thread holds the lock or maintain per-thread `HoldCounter`s.',
      '- **Why:** Eliminates owner checks & `ThreadLocal` overhead, keeping the lock fast and compact inside a single **`volatile long state`**.',
      '- **Warning:** Re-acquiring `writeLock()` on the same thread (or acquiring `writeLock()` while holding `readLock()`) **causes an instant self-deadlock!**',
    ].join('\n'),
    codeSnippet: `StampedLock sl = new StampedLock();

// DANGER: StampedLock tracks NO owner thread and NO HoldCounter!
long s1 = sl.writeLock();
try {
    // Calling writeLock() AGAIN on the EXACT SAME thread:
    long s2 = sl.writeLock(); // INSTANT SELF-DEADLOCK! Hangs forever!
    try {
        doNestedWork();
    } finally {
        sl.unlockWrite(s2);
    }
} finally {
    sl.unlockWrite(s1);
}`,
    rubric: ['Explains lack of owner tracking/HoldCounter for performance and warns of self-deadlock'],
    tags: ['StampedLock', 'Non-Reentrant', 'Trap'],
  }),
  q({
    questionId: 'CON-SL-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if an optimistic read overlaps with a write operation?',
    hint: 'The **writer is NOT blocked!** It modifies data immediately and bumps the version stamp — so the reader’s **`validate(stamp)` returns `false`**, telling the reader to **discard the torn local read and retry with `readLock()`**!',
    mentalModel:
      'Because optimistic reads **acquire NO lock**, the writer proceeds immediately without waiting for any optimistic reader! As soon as the writer acquires `writeLock()`, it **flips the write bit / bumps the version**, so when the overlapping optimistic reader finishes copying fields and calls **`sl.validate(stamp)`**, `validate()` returns **`false`**! **Crucial rule:** While inside the optimistic read (before `validate()` succeeds!), you might see **torn/inconsistent values** — so **never throw exceptions, divide by zero, or mutate state using optimistic values *before* `validate(stamp)` returns `true`!**',
    answerMarkdown: [
      '1. Writer acquires `writeLock()` **immediately** (optimistic readers never block writers).',
      '2. Writer modifies shared state and releases `writeLock()`, **bumping the version stamp**.',
      '3. Reader’s **`sl.validate(stamp)` returns `false`**.',
      '4. Reader **discards** its potentially inconsistent local copies and falls back to **`sl.readLock()`** (or retries optimistic read).',
      '- **Safety rule:** Never perform side effects or risky dereferences (like `a.method()` on a potentially half-updated ref) *until* `validate(stamp)` returns **`true`**!',
    ].join('\n'),
    codeSnippet: `long stamp = sl.tryOptimisticRead();
double localX = x; // Could be OLD x (before writer)
double localY = y; // Could be NEW y (after writer)!
// DO NOT call side effects or assume (localX, localY) is consistent yet!

if (!sl.validate(stamp)) {
    // Overlap detected! Discard (localX, localY) and re-read safely under readLock():
    stamp = sl.readLock();
    try {
        localX = x;
        localY = y;
    } finally {
        sl.unlockRead(stamp);
    }
}
// NOW (localX, localY) is 100% consistent!`,
    rubric: ['Explains writer is unblocked, validate() returns false, and warns against pre-validate side effects'],
    tags: ['Optimistic Read', 'Consistency', 'StampedLock'],
  }),
  q({
    questionId: 'CON-SL-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you convert an optimistic read into a regular read lock using tryConvertToReadLock()?',
    hint: 'Call **`long rs = sl.tryConvertToReadLock(stamp)`** — if **`rs != 0L`**, conversion succeeded (now unlock with **`rs`**, NOT `stamp`!). If **`rs == 0L`**, fall back to **`sl.readLock()`**!',
    mentalModel:
      '`tryConvertToReadLock(stamp)` attempts to **atomically upgrade** your optimistic stamp into a full pessimistic read lock! If no writer holds the lock right now (and the stamp is valid), it returns a **new non-zero read-lock stamp `rs`** — meaning **you now hold a real read lock and MUST unlock it with `sl.unlockRead(rs)` in `finally`!** If a writer intervened (`rs == 0L`), simply fall back to `rs = sl.readLock()` and re-read!',
    answerMarkdown: [
      '1. Start with `long stamp = sl.tryOptimisticRead();` and copy fields to locals.',
      '2. If `!sl.validate(stamp)` (or you need a guaranteed read lock for longer work), call **`long rs = sl.tryConvertToReadLock(stamp);`**.',
      '3. If **`rs != 0L`**: conversion succeeded! Update `stamp = rs;` — you now hold a read lock (unlock via **`sl.unlockRead(stamp)`**).',
      '4. If **`rs == 0L`**: conversion failed — acquire **`stamp = sl.readLock();`** explicitly and re-read.',
    ].join('\n'),
    codeSnippet: `public double readSafely() {
    long stamp = sl.tryOptimisticRead();
    double cx = x, cy = y;

    if (!sl.validate(stamp)) {
        long readStamp = sl.tryConvertToReadLock(stamp);
        if (readStamp != 0L) {
            // Converted successfully! Use readStamp to unlock!
            stamp = readStamp;
        } else {
            // Conversion failed (writer active) -> fall back to blocking readLock()
            stamp = sl.readLock();
        }
        try {
            cx = x;
            cy = y;
        } finally {
            sl.unlockRead(stamp); // Always unlock with the CURRENT stamp!
        }
    }
    return Math.hypot(cx, cy);
}`,
    rubric: ['Checks rs != 0L, falls back to readLock(), and unlocks with updated stamp'],
    tags: ['tryConvertToReadLock()', 'StampedLock', 'Pattern'],
  }),
  q({
    questionId: 'CON-SL-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages and limitations of StampedLock compared to ReentrantReadWriteLock?',
    hint: '**Pros:** **Lock-free optimistic reads**, **blazing throughput on many cores**, supports **both upgrade (`tryConvertToWriteLock`) & downgrade (`tryConvertToReadLock`)**. **Cons:** **NOT reentrant**, **no `Condition`**, **no fairness mode**, **easy to misuse stamps / forget `unlock(stamp)`**, **Java 8 interrupt CPU-spin quirk**!',
    mentalModel:
      'I frame `StampedLock` as a **precision Formula 1 tool**: **insanely fast for ultra-read-heavy, flat, non-nested critical sections** (coordinates, caches, pricing snapshots!), *but* much sharper edges than `ReentrantReadWriteLock` — **not reentrant**, **no `Condition`s**, **no fairness**, and **strict stamp discipline**!',
    answerMarkdown: [
      '- **Advantages of `StampedLock`:**',
      '  - **Lock-free optimistic reads** (zero CAS writes → huge throughput on many-core CPUs).',
      '  - Supports **lock upgrading** (`tryConvertToWriteLock`) and **downgrading** (`tryConvertToReadLock`).',
      '  - Low memory footprint (no per-thread `HoldCounter`).',
      '- **Limitations of `StampedLock`:**',
      '  - **Not reentrant** (easy to self-deadlock if methods call each other).',
      '  - **No `Condition` support** (`newCondition()` unsupported).',
      '  - **No fairness option** (can starve writers/readers under pathological load).',
      '  - **API footguns:** forgetting `unlockWrite(stamp)`, unlocking with wrong stamp, or calling non-interruptible `readLock()` when interruption is expected.',
    ].join('\n'),
    codeSnippet: `// Quick lock-selection guide:
//
// Choose StampedLock when:
//   - 95%+ reads, tiny flat data (e.g., coordinates, pricing ticks, stats)
//   - NO nested reentrant calls, NO Condition queues, NO fairness needed
//
// Choose ReentrantReadWriteLock when:
//   - You need reentrancy (methods calling other locked methods)
//   - You need fairness (prevent writer starvation) or Condition queues
//   - You want a simpler, harder-to-misuse API (no raw long stamp bugs)
//
// Choose ConcurrentHashMap when:
//   - You just need a concurrent key-value map!`,
    rubric: ['Balances optimistic-read speed vs non-reentrant/no-Condition/stamp-complexity cons'],
    tags: ['StampedLock', 'Trade-offs'],
  }),
  q({
    questionId: 'CON-SL-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple threads frequently read a shared object, while occasional writes happen. How would you use optimistic reads to improve performance?',
    hint: 'Use **`tryOptimisticRead()` → copy fields to locals → `validate(stamp)` → fallback to `readLock()`** (and **`writeLock()`** for the rare writer)!',
    mentalModel:
      'Classic `StampedLock` showcase! Writers acquire **`writeLock()`** and unlock with **`unlockWrite(stamp)`**; readers try **`tryOptimisticRead()`** (zero CAS, zero lock contention!), copy the fields to local variables, verify **`validate(stamp)`**, and fall back to **`readLock()`** only in the rare case where a write overlapped!',
    answerMarkdown: [
      '- Protect rare writes with **`writeLock()` / `unlockWrite(stamp)`**.',
      '- Optimize frequent reads with **`tryOptimisticRead()` → copy to local vars → `validate(stamp)`**.',
      '- Fall back to **`readLock()` / `unlockRead(stamp)`** only if `validate()` returns `false`.',
    ].join('\n'),
    codeSnippet: `class PriceTicker {
    private final StampedLock lock = new StampedLock();
    private double bid = 100.0;
    private double ask = 100.5;

    public void updateQuote(double newBid, double newAsk) {
        long stamp = lock.writeLock();
        try {
            bid = newBid;
            ask = newAsk;
        } finally {
            lock.unlockWrite(stamp);
        }
    }

    public double midPrice() {
        long stamp = lock.tryOptimisticRead();
        double b = bid, a = ask; // Copy to locals!
        if (!lock.validate(stamp)) {
            stamp = lock.readLock();
            try {
                b = bid; a = ask;
            } finally {
                lock.unlockRead(stamp);
            }
        }
        return (b + a) / 2.0; // Guaranteed consistent spread!
    }
}`,
    rubric: ['Implements clean optimistic read + fallback + writeLock'],
    tags: ['Scenario', 'Optimistic Read', 'StampedLock'],
  }),
  q({
    questionId: 'CON-SL-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread performs an optimistic read, but another thread modifies the shared data before validate() is called. What should the reading thread do?',
    hint: '**Discard the local values**, do **NOT** call `unlock()`, and **re-read safely** using a pessimistic **`readLock()`** (or retry optimistic read in a small bounded loop before falling back)!',
    mentalModel:
      'When `sl.validate(stamp)` returns **`false`**, the reader **must discard those stale/torn local copies immediately** — and remember, **do NOT call `unlockRead(stamp)`** because no lock was acquired! Simply fall back to **`stamp = sl.readLock();`** (inside `try { ... } finally { sl.unlockRead(stamp); }`) and re-read fresh, consistent values!',
    answerMarkdown: [
      '1. **Discard** the local variables read during the invalidated optimistic attempt.',
      '2. **Do NOT unlock** the optimistic stamp (no lock was acquired).',
      '3. **Re-read under `sl.readLock()`** (with `try { ... } finally { sl.unlockRead(stamp); }`) — or optionally retry optimistic read 1–2 times first before falling back.',
    ].join('\n'),
    codeSnippet: `// Always write the fallback path cleanly when validate(stamp) returns false:
long stamp = sl.tryOptimisticRead();
double cx = x;
double cy = y;

if (!sl.validate(stamp)) {
    // A writer modified (x, y) while we were reading!
    // 1. Do NOT call unlock() on the optimistic stamp (no lock was acquired!)
    // 2. Discard stale/torn (cx, cy) and re-read safely under readLock():
    stamp = sl.readLock();
    try {
        cx = x;
        cy = y;
    } finally {
        sl.unlockRead(stamp);
    }
}
double distance = Math.hypot(cx, cy);`,
    rubric: ['Discards torn copy, does not unlock optimistic stamp, falls back to readLock()'],
    tags: ['Scenario', 'validate()', 'Fallback'],
  }),
  q({
    questionId: 'CON-SL-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You acquire a write lock using writeLock() but forget to release it. What happens to other threads attempting to read or write the same data?',
    hint: '**All future `readLock()` and `writeLock()` callers hang FOREVER**, and **`tryOptimisticRead()` always returns `0L`** (forcing fallback into the same hung `readLock()`!) — permanent application hang!',
    mentalModel:
      'If you forget `unlockWrite(stamp)` in a `finally` block (or an exception bypasses it), **the entire `StampedLock` is permanently wedged**: **(1)** Every `writeLock()` caller hangs forever. **(2)** Every `readLock()` caller hangs forever. **(3)** Every `tryOptimisticRead()` returns **`0L`**, causing `validate(0L)` to return **`false`** and pushing those readers straight into the hung `readLock()` too! Always pair **`writeLock()` immediately before `try` and `unlockWrite(stamp)` inside `finally`!**',
    answerMarkdown: [
      '- Every thread calling **`writeLock()`** blocks **forever**.',
      '- Every thread calling **`readLock()`** blocks **forever**.',
      '- Every **`tryOptimisticRead()`** returns **`0L`** (`validate(0L)` is `false`), so optimistic readers fall back to `readLock()` and **hang forever too!**',
      '- **Fix:** Always acquire `long stamp = sl.writeLock();` right before `try` and call **`sl.unlockWrite(stamp);` in `finally`**.',
    ].join('\n'),
    codeSnippet: `// Always acquire writeLock() right BEFORE try and unlockWrite(stamp) INSIDE finally!
long stamp = sl.writeLock();
try {
    mutateSharedState();
    // Even if an exception occurs here, finally runs and releases the write lock!
} finally {
    sl.unlockWrite(stamp); // Without this: ALL readers & writers hang FOREVER
                           // AND tryOptimisticRead() returns 0L forever!
}`,
    rubric: ['Notes all readers/writers hang and tryOptimisticRead returns 0L'],
    tags: ['Scenario', 'writeLock()', 'Leak'],
  }),
  q({
    questionId: 'CON-SL-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your application uses StampedLock inside a method that calls another method requiring the same lock. What problem can occur because StampedLock is not reentrant?',
    hint: '**Instant permanent SELF-DEADLOCK!** Even on the **exact same thread**, the inner `writeLock()` hangs forever waiting for the outer `writeLock()` to unlock! **Fix:** extract an **unlocked private helper** (`doWorkLocked()`), or switch to **`ReentrantReadWriteLock`**!',
    mentalModel:
      'Because `StampedLock` has **zero owner-thread tracking**, calling `methodA()` (which acquires `writeLock()`) → `methodB()` (which *also* acquires `writeLock()` on the same `StampedLock`) **deadlocks immediately on that single thread!** The clean architectural fix is to keep the locking strictly at the **public API boundary** and delegate to a **private `doWorkLocked()` helper** that assumes the caller already holds the lock — or switch to **`ReentrantReadWriteLock`** if cross-method reentrancy is required!',
    answerMarkdown: [
      '- **Problem:** **Self-deadlock** — the same thread blocks forever trying to re-acquire the same `StampedLock`.',
      '- **Fixes:**',
      '  1. **Refactor:** Lock once in public entry methods and call unlocked private `...Locked()` helpers internally.',
      '  2. **Or switch** to `ReentrantReadWriteLock` if nested reentrant acquisition is truly needed.',
    ].join('\n'),
    codeSnippet: `// WITHOUT refactor (SELF-DEADLOCK!):
// public void a() { long s = sl.writeLock(); try { b(); } finally { sl.unlockWrite(s); } }
// public void b() { long s = sl.writeLock(); ... } // HANGS FOREVER!

// WITH private unlocked helper (CLEAN & FAST!):
public void a() {
    long s = sl.writeLock();
    try {
        bLocked(); // Assumes caller already holds writeLock!
    } finally {
        sl.unlockWrite(s);
    }
}
private void bLocked() {
    // Performs work without re-acquiring StampedLock!
}`,
    rubric: ['Identifies self-deadlock and shows private unlocked helper refactor'],
    tags: ['Scenario', 'Non-Reentrant', 'Deadlock'],
  }),
  q({
    questionId: 'CON-SL-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You are choosing between StampedLock and ReentrantReadWriteLock for a read-heavy application. What factors would influence your decision?',
    hint: 'Evaluate **6 concrete factors**: **(1) Read/Write ratio**, **(2) Reentrancy needed?**, **(3) Fairness needed?**, **(4) `Condition` queues needed?**, **(5) Read critical-section size (flat copy vs long op)**, and **(6) Team maintainability & stamp safety**!',
    mentalModel:
      'I walk through a crisp **decision checklist**: pick **`StampedLock`** when you have **95%+ reads**, **short flat field copies** (great for optimistic reads!), **no reentrancy**, **no `Condition` queues**, and **measured contention** on `ReentrantReadWriteLock`! Pick **`ReentrantReadWriteLock`** when you need **reentrancy**, **fairness** (preventing writer starvation), **`Condition` objects**, **safer API**, or **readers that do long work** where optimistic reads would frequently fail validation!',
    answerMarkdown: [
      '1. **Read-to-write ratio:** Extremely read-heavy (95%+ reads) → favors `StampedLock` optimistic reads.',
      '2. **Reentrancy:** Needed? → **`ReentrantReadWriteLock`** (`StampedLock` deadlocks!).',
      '3. **Fairness:** Needed to stop writer starvation? → **`ReentrantReadWriteLock(true)`**.',
      '4. **`Condition` queues:** Needed? → **`ReentrantReadWriteLock`** (`writeLock().newCondition()`).',
      '5. **Lock upgrading:** Need atomic read → write upgrade? → **`StampedLock.tryConvertToWriteLock()`**.',
      '6. **Simplicity & safety:** `ReentrantReadWriteLock` is harder to misuse (no raw `long` stamp bugs).',
      '- *Bonus:* Always benchmark both with **JMH** before committing to `StampedLock`!',
    ].join('\n'),
    codeSnippet: `// Quick decision matrix:
//
//   Use Case                                         |  Best Choice
//   -------------------------------------------------+---------------------------
//   Coords / stats / pricing (99% reads, flat copy)  |  StampedLock (optimistic!)
//   Nested calls / fairness / Conditions needed      |  ReentrantReadWriteLock
//   Key-value cache / lookup table                   |  ConcurrentHashMap
//   Immutable whole-config reload                    |  volatile record swap
//
// Always benchmark with JMH before committing to StampedLock's extra complexity!`,
    rubric: ['Lists reentrancy, fairness, Conditions, upgrade, read/write ratio, and JMH benchmarking'],
    tags: ['Scenario', 'StampedLock', 'Decision Guide'],
  }),
  q({
    questionId: 'CON-SL-016',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does stampedLock.tryOptimisticRead() return if another thread currently holds the write lock?',
    hint: 'Remember **`tryOptimisticRead()` NEVER blocks** — what is the invalid stamp value?',
    mentalModel:
      '`tryOptimisticRead()` **never blocks**! If a writer currently holds the write lock, it immediately returns **`0L`** — and calling `sl.validate(0L)` always returns **`false`**, sending your reader straight into its `readLock()` fallback!',
    answerMarkdown:
      '**Correct Answer: B.** It returns **`0L`** immediately without blocking; `validate(0L)` always returns **`false`**.',
    options: [
      { id: 'A', text: 'Blocks until the write lock is released.' },
      { id: 'B', text: 'Returns 0L immediately (invalid stamp; validate(0L) returns false).' },
      { id: 'C', text: 'Throws IllegalMonitorStateException.' },
      { id: 'D', text: 'Returns -1L.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// If a writer currently holds sl.writeLock():
long stamp = sl.tryOptimisticRead(); // Returns 0L IMMEDIATELY (never blocks!)
double cx = x, cy = y;

if (!sl.validate(stamp)) { // validate(0L) is ALWAYS false!
    // Fall back to blocking readLock() until the writer finishes:
    stamp = sl.readLock();
    try {
        cx = x; cy = y;
    } finally {
        sl.unlockRead(stamp);
    }
}`,
    rubric: ['Knows tryOptimisticRead() returns 0L when write-locked'],
    tags: ['MCQ', 'StampedLock', 'Optimistic Read'],
  }),
  q({
    questionId: 'CON-SL-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'After calling long stamp = sl.tryOptimisticRead(); and verifying sl.validate(stamp) == true, what should you call to release the optimistic read?',
    hint: 'Did `tryOptimisticRead()` actually **acquire a lock**?',
    mentalModel:
      '**Call nothing!** An optimistic read **never acquires a lock** — there is nothing to unlock! Calling `sl.unlockRead(stamp)` on an optimistic stamp throws **`IllegalMonitorStateException`**!',
    answerMarkdown:
      '**Correct Answer: C.** **Do NOT call any unlock method!** Optimistic reads never acquire a lock; calling `unlockRead(stamp)` on an optimistic stamp throws `IllegalMonitorStateException`.',
    options: [
      { id: 'A', text: 'sl.unlockRead(stamp);' },
      { id: 'B', text: 'sl.unlock(stamp);' },
      { id: 'C', text: 'Nothing — optimistic reads never acquire a lock.' },
      { id: 'D', text: 'sl.unlockWrite(stamp);' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `long stamp = sl.tryOptimisticRead();
double cx = x, cy = y;

if (sl.validate(stamp)) {
    // Success! NO lock was ever acquired, so do NOT call unlockRead(stamp)!
    // (Calling sl.unlockRead(stamp) here throws IllegalMonitorStateException!)
    return cx + cy;
}`,
    rubric: ['Knows optimistic reads must not be unlocked'],
    tags: ['MCQ', 'StampedLock', 'Trap'],
  }),
  q({
    questionId: 'CON-SL-018',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Which famous bug occurred in Java 8 when calling thread.interrupt() on a thread blocked inside StampedLock.readLock() or writeLock()?',
    hint: 'Remember **non-interruptible `readLock()` vs `readLockInterruptibly()`**!',
    mentalModel:
      'Classic production war story! In **Java 8**, calling `interrupt()` on a thread waiting in `StampedLock.readLock()` or `writeLock()` caused `LockSupport.park()` to return immediately inside a tight retry loop — causing **100% CPU busy-spinning!** Always use **`readLockInterruptibly()` / `writeLockInterruptibly()`** if waiting threads can be interrupted!',
    answerMarkdown:
      '**Correct Answer: B.** In Java 8, interrupting a thread waiting in `readLock()`/`writeLock()` could cause **100% CPU busy-spinning** because `park()` kept returning without exiting the loop. Use **`readLockInterruptibly()` / `writeLockInterruptibly()`** when interruption is needed.',
    options: [
      { id: 'A', text: 'It permanently corrupted the JVM Heap.' },
      { id: 'B', text: 'It could cause 100% CPU usage due to continuous unpark/re-looping.' },
      { id: 'C', text: 'It automatically converted the lock into a ReentrantLock.' },
      { id: 'D', text: 'It threw OutOfMemoryError.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// In Java 8, interrupting a thread waiting in non-interruptible writeLock()/readLock()
// could cause 100% CPU busy-spinning!
//
// SAFER when threads must respond to interruption/shutdown:
try {
    long stamp = sl.writeLockInterruptibly(); // Properly throws InterruptedException!
    try {
        updateState();
    } finally {
        sl.unlockWrite(stamp);
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // Restore interrupt flag!
}`,
    rubric: ['Knows Java 8 StampedLock interrupt CPU-spin issue'],
    tags: ['MCQ', 'StampedLock', 'Java 8', 'Trap'],
  }),
  q({
    questionId: 'CON-SL-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Does StampedLock support Condition objects (e.g., await() / signal())?',
    hint: 'Check whether **`StampedLock` even implements `Lock` or `ReadWriteLock`**!',
    mentalModel:
      '**No!** `StampedLock` does **NOT** implement `Lock` or `ReadWriteLock`, and even its `.asWriteLock().newCondition()` and `.asReadLock().newCondition()` views throw **`UnsupportedOperationException`**!',
    answerMarkdown:
      '**Correct Answer: B.** `StampedLock` does **not** support `Condition` variables — calling `newCondition()` on its lock views throws **`UnsupportedOperationException`**.',
    options: [
      { id: 'A', text: 'Yes — via sl.newCondition().' },
      { id: 'B', text: 'No — Condition is not supported by StampedLock.' },
      { id: 'C', text: 'Yes — only for optimistic reads.' },
      { id: 'D', text: 'Only on Java 21+.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// StampedLock has NO Condition support:
//   stampedLock.asReadLock().newCondition();  // Throws UnsupportedOperationException!
//   stampedLock.asWriteLock().newCondition(); // Throws UnsupportedOperationException!

// If you need Condition queues (await / signal / signalAll):
ReentrantLock lock = new ReentrantLock();
Condition dataAvailable = lock.newCondition(); // Use ReentrantLock or RWLock.writeLock()!`,
    rubric: ['Knows StampedLock has no Condition support'],
    tags: ['MCQ', 'StampedLock', 'Condition'],
  }),
];
