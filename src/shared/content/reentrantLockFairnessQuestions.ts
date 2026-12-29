import type { Question } from '../types.js';

const TS = '2026-12-29T16:50:00.000Z';
const BATCH = 'CON-RL-19';
const CONCEPT = 'concurrency.explicit-locks.reentrantlock-and-fairness';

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
    tags: ['Concurrency', 'ReentrantLock', 'Fairness', 'AQS'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const REENTRANT_LOCK_FAIRNESS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-RL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is ReentrantLock in Java, and how is it different from the synchronized keyword?',
    hint: 'The flagship implementation of **`Lock`** (backed by **AQS `AbstractQueuedSynchronizer`**) — same mutual exclusion + reentrancy + JMM visibility as `synchronized`, **plus fairness, `tryLock()`, timeouts, `lockInterruptibly()`, multiple `Condition`s, and inspection methods (`getHoldCount`, `hasQueuedThreads`)**!',
    mentalModel:
      '`ReentrantLock` is the **explicit, programmable twin of `synchronized`** inside `java.util.concurrent.locks` — built on Doug Lea’s **AQS (AbstractQueuedSynchronizer)**! It gives you the exact same **mutual exclusion, reentrancy, and JMM happens-before visibility** as `synchronized`, *plus* **fairness control**, **non-blocking & timed `tryLock()`**, **`lockInterruptibly()`**, **multiple `Condition` queues**, and **diagnostic helpers** (`getHoldCount()`, `isHeldByCurrentThread()`, `getQueueLength()`). The trade-off: **you must always call `unlock()` inside `finally`**!',
    answerMarkdown: [
      '| Aspect | `synchronized` | `ReentrantLock` |',
      '|---|---|---|',
      '| **Backed by** | JVM intrinsic `ObjectMonitor` | Pure Java **AQS (`AbstractQueuedSynchronizer`)** |',
      '| **Release mechanism** | Automatic (`monitorexit`) | **Manual (`unlock()` in `finally`)** |',
      '| **Fairness** | Always unfair | Configurable (`new ReentrantLock(true)`) |',
      '| **Try / Timeout** | No | `tryLock()`, `tryLock(time, unit)` |',
      '| **Interruptible wait** | No | `lockInterruptibly()` |',
      '| **Condition variables** | 1 (`wait`/`notify`) | **Multiple** (`newCondition()`) |',
      '| **Contended thread state** | `BLOCKED` | **`WAITING`** (`LockSupport.park()`) |',
      '| **Introspection** | `Thread.holdsLock(obj)` | `getHoldCount()`, `isFair()`, `getQueueLength()` |',
    ].join('\n'),
    codeSnippet: `private final ReentrantLock lock = new ReentrantLock(false); // default: unfair

public void updateBalance() {
    lock.lock(); // Acquire BEFORE try!
    try {
        // Mutual exclusion + JMM happens-before visibility!
        System.out.println("Held by me? " + lock.isHeldByCurrentThread() + " | count=" + lock.getHoldCount());
    } finally {
        lock.unlock(); // ALWAYS release in finally!
    }
}`,
    rubric: ['Mentions AQS backing, manual unlock, and key differentiators vs synchronized'],
    tags: ['ReentrantLock', 'synchronized', 'Comparison'],
  }),
  q({
    questionId: 'CON-RL-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is ReentrantLock called a reentrant lock?',
    hint: 'Because the thread that **already owns the lock** can **re-enter (`lock()` again)** any number of times without blocking or deadlocking itself — tracked via its **hold count**!',
    mentalModel:
      'Because **lock ownership is per thread**, the owning thread can call `lock.lock()` (or `tryLock()`) **multiple times in a row** — for example, across nested method calls, recursion, or overridden methods calling `super` — and **walk right in without deadlocking itself**! Each nested `lock()` increments the **hold count (`1 → 2 → 3`)**, and each matching `unlock()` decrements it (`3 → 2 → 1 → 0`), releasing the lock for other threads only when it hits `0`.',
    answerMarkdown: [
      '- Named **reentrant** because the thread currently holding the lock can **acquire it again repeatedly** without blocking or self-deadlocking.',
      '- Enables safe **nested synchronized calls**, **recursion**, and **subclass-calling-super** patterns.',
      '- Tracked by an internal **hold count** (`lock.getHoldCount()`).',
    ].join('\n'),
    codeSnippet: `class ReentrantAccount {
    private final ReentrantLock lock = new ReentrantLock();
    private int balance = 100;

    public void processBonus(int amt) {
        lock.lock(); // holdCount: 0 -> 1
        try {
            credit(amt); // Calls another locked method on SAME lock!
        } finally {
            lock.unlock(); // holdCount: 1 -> 0 (released!)
        }
    }

    public void credit(int amt) {
        lock.lock(); // Re-enters! holdCount: 1 -> 2 (NO deadlock!)
        try {
            balance += amt;
        } finally {
            lock.unlock(); // holdCount: 2 -> 1 (still held!)
        }
    }
}`,
    rubric: ['Explains per-thread ownership and nested re-entry without deadlock'],
    tags: ['ReentrantLock', 'Reentrancy'],
  }),
  q({
    questionId: 'CON-RL-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ReentrantLock allow the same thread to acquire the same lock multiple times?',
    hint: 'Inside **AQS**: checks **`current == getExclusiveOwnerThread()`** — if true, simply increments the **`volatile int state`** field (`state + acquires`) without entering the wait queue!',
    mentalModel:
      'Look directly at AQS’s `tryAcquire()` in `ReentrantLock`: **(1)** It reads `int c = getState();` (a `volatile int`!). **(2)** If **`c == 0`**, the lock is free — it runs a CAS `state: 0 → 1` and records `setExclusiveOwnerThread(current)`. **(3)** If **`c != 0`** and **`current == getExclusiveOwnerThread()`**, it simply does **`setState(c + acquires)`** (no CAS even needed, because only the owning thread executes this path!) and returns **`true`** immediately! **(4)** Otherwise, it returns **`false`** and parks the thread in AQS’s FIFO CLH queue via `LockSupport.park()`!',
    answerMarkdown: [
      'Inside `ReentrantLock` (built on **`AbstractQueuedSynchronizer`**):',
      '1. **`state == 0`:** Free → CAS `0 → 1` and store `exclusiveOwnerThread = currentThread`.',
      '2. **`state > 0` AND `currentThread == exclusiveOwnerThread`:** Reentrant → simply increment `state++` (no blocking, no CAS needed!).',
      '3. **Otherwise:** Enqueue thread in AQS’s CLH FIFO queue and park with `LockSupport.park()`.',
      '4. **On `unlock()`:** Decrement `state--`; when `state == 0`, clear `exclusiveOwnerThread = null` and unpark the next queued waiter.',
    ].join('\n'),
    codeSnippet: `// Actual AQS logic inside ReentrantLock.Sync (simplified):
protected final boolean tryAcquire(int acquires) {
    Thread current = Thread.currentThread();
    int c = getState();
    if (c == 0) {
        if (!hasQueuedPredecessors() && compareAndSetState(0, acquires)) {
            setExclusiveOwnerThread(current);
            return true;
        }
    } else if (current == getExclusiveOwnerThread()) {
        int nextc = c + acquires; // Simple reentrancy increment!
        if (nextc < 0) throw new Error("Maximum lock count exceeded"); // int overflow!
        setState(nextc);
        return true;
    }
    return false;
}`,
    rubric: ['Traces AQS state == 0, owner match reentrancy increment, and int overflow check'],
    tags: ['ReentrantLock', 'AQS', 'Internals'],
  }),
  q({
    questionId: 'CON-RL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between fair and unfair locking in ReentrantLock?',
    hint: '**Fair (`true`):** Longest-waiting thread gets the lock (**FIFO**, checks `hasQueuedPredecessors()`), **prevents starvation**, **lower throughput**. **Unfair (`false`, default):** Newcomers can **barge** ahead, **higher throughput**, **starvation possible**!',
    mentalModel:
      'Think of a **coffee shop line**: **Fair lock (`new ReentrantLock(true)`)** forces every newcomer to walk to the **back of the line** (`hasQueuedPredecessors()`) — nobody cuts ahead, so nobody starves, *but* waking up sleeping threads in strict turn adds extra latency and context switches! **Unfair lock (`new ReentrantLock(false)`, the DEFAULT)** lets a thread *already running hot on a CPU core* grab the lock immediately if it just became free (*barging!*) — **avoiding a costly park/unpark context switch**, delivering **dramatically higher throughput** at the small risk of starving a queued thread under extreme load!',
    answerMarkdown: [
      '| Aspect | Unfair Lock (`false` — **default**) | Fair Lock (`true`) |',
      '|---|---|---|',
      '| **Acquisition policy** | Allows **barging** (new thread can grab free lock immediately) | Checks **`hasQueuedPredecessors()`** (grants to longest waiter) |',
      '| **Throughput** | **Significantly higher** (fewer park/unpark switches) | Lower (strict handoffs cause extra context switches) |',
      '| **Starvation risk** | Possible under heavy contention | **Strongly prevented** |',
      '| **When to use** | **Default for almost all apps** | Strict SLA/latency fairness or long-held locks where starvation occurs |',
    ].join('\n'),
    codeSnippet: `// Unfair (DEFAULT — best throughput for most microservices via barging!):
ReentrantLock unfair = new ReentrantLock();      // equivalent to new ReentrantLock(false)

// Fair (FIFO preference — prevents starvation, lower peak throughput):
ReentrantLock fair   = new ReentrantLock(true);

System.out.println("unfair.isFair(): " + unfair.isFair()); // false
System.out.println("fair.isFair():   " + fair.isFair());   // true

// How they differ when lock becomes free:
//   - unfair: a thread already running on CPU may GRAB it immediately (barge!)
//   - fair:   checks hasQueuedPredecessors() -> grants to the longest-waiting thread!`,
    rubric: ['Contrasts barging vs hasQueuedPredecessors() and throughput vs starvation'],
    tags: ['Fairness', 'ReentrantLock', 'Comparison'],
  }),
  q({
    questionId: 'CON-RL-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you create a fair ReentrantLock in Java?',
    hint: 'Pass **`true`** to the constructor: **`new ReentrantLock(true)`** — no-arg constructor defaults to **`false` (unfair)**!',
    mentalModel:
      'One line: **`new ReentrantLock(true)`**! Always remember: the **no-arg constructor `new ReentrantLock()` creates an *unfair* lock (`false`)**, and fairness **cannot be changed later** after construction. You can inspect it anytime with `lock.isFair()`.',
    answerMarkdown: [
      '- Call **`new ReentrantLock(true)`**.',
      '- Default `new ReentrantLock()` creates an **unfair** lock (`isFair() == false`).',
      '- Fairness is **immutable** once constructed.',
    ].join('\n'),
    codeSnippet: `// Default constructor is UNFAIR (false) — fairness CANNOT be changed later!
ReentrantLock defaultLock = new ReentrantLock();
System.out.println("default isFair: " + defaultLock.isFair()); // false

// Pass true explicitly for a FAIR lock (FIFO preference for queued threads):
ReentrantLock fairLock = new ReentrantLock(true);
System.out.println("fair    isFair: " + fairLock.isFair());    // true

fairLock.lock();
try {
    // Runs with longest-waiting thread preference
} finally {
    fairLock.unlock();
}`,
    rubric: ['Shows new ReentrantLock(true) and notes default is false'],
    tags: ['Fairness', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-RL-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does a fair ReentrantLock guarantee that threads acquire the lock strictly in FIFO order?',
    hint: '**Almost — NOT strictly 100%!** **Two exact exceptions** break strict FIFO: **(1) No-arg `tryLock()` barges!** and **(2) OS scheduling timing** between calling `lock()` and actually entering the AQS queue!',
    mentalModel:
      'Great senior-level nuance: **“It favors the longest-waiting thread in the AQS queue, *but it is NOT a 100% ironclad FIFO guarantee for thread start order!*”** There are **two exact caveats**: **(1)** The infamous **no-arg `tryLock()` loophole** — Javadoc explicitly states `tryLock()` **does NOT honor fairness** and will barge right ahead of queued threads! *(Use `tryLock(0, TimeUnit.SECONDS)` to enforce fairness!)* **(2)** Calling `lock()` happens *before* the thread registers itself in the AQS queue, so OS scheduling decides which racing thread actually *enqueues* first! Also note: **fairness does not guarantee fair OS thread scheduling** after waking up.',
    answerMarkdown: [
      '- **Not strictly 100% FIFO** — it guarantees **longest-waiting-queued** thread wins among *queued* threads, with **two important exceptions**:',
      '  1. **No-arg `tryLock()` barges!** It explicitly ignores fairness even on `new ReentrantLock(true)` *(use `tryLock(0, TimeUnit.SECONDS)` instead!)*.',
      '  2. **Enqueue race / OS scheduling:** The order threads *call* `lock()` may differ from the order they actually *enter* the AQS queue.',
    ].join('\n'),
    codeSnippet: `ReentrantLock fairLock = new ReentrantLock(true);

// EXCEPTION #1 (famous JDK trap!):
// Even on a FAIR ReentrantLock(true), no-arg tryLock() IGNORES fairness and BARGES!
boolean barged = fairLock.tryLock();

// FIX: Passing ANY timeout (even 0!) forces tryLock to RESPECT the fairness queue!
boolean fairAttempt = fairLock.tryLock(0, TimeUnit.SECONDS);
if (fairAttempt) {
    try {
        doWork();
    } finally {
        fairLock.unlock();
    }
}
// EXCEPTION #2: OS thread scheduling can reorder threads BEFORE they enter the AQS queue.`,
    rubric: ['Identifies no-arg tryLock() barging loophole and OS enqueue timing'],
    tags: ['Fairness', 'tryLock()', 'Trap'],
  }),
  q({
    questionId: 'CON-RL-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between lock(), lockInterruptibly(), and tryLock() in ReentrantLock?',
    hint: 'Compare **Blocking**, **Interruptible**, **Honors fairness**, and **Return type** across all 4 variants (`lock`, `lockInterruptibly`, `tryLock`, `tryLock(t, unit)`)!',
    mentalModel:
      'Quick mental cheat-sheet for all 4 acquisition methods on `ReentrantLock`:',
    answerMarkdown: [
      '| Method | Blocks? | Interruptible? | Honors Fairness? | Returns |',
      '|---|---|---|---|---|',
      '| `lock()` | Yes (until free) | **No** (defers interrupt) | Yes | `void` |',
      '| `lockInterruptibly()` | Yes (until free/interrupted) | **Yes** (`InterruptedException`) | Yes | `void` |',
      '| `tryLock()` | **No** (immediate) | No | **NO (barges!)** | `boolean` |',
      '| `tryLock(time, unit)` | Up to `time` (`TIMED_WAITING`) | **Yes** (`InterruptedException`) | Yes | `boolean` |',
    ].join('\n'),
    codeSnippet: `ReentrantLock lock = new ReentrantLock(true);

// 1. lock(): waits indefinitely, IGNORES interrupt while waiting, honors fairness
lock.lock();
try { /* work */ } finally { lock.unlock(); }

// 2. lockInterruptibly(): waits indefinitely, throws InterruptedException, honors fairness
lock.lockInterruptibly();
try { /* work */ } finally { lock.unlock(); }

// 3. tryLock(): instant non-blocking true/false, BARGES (ignores fairness!)
if (lock.tryLock()) {
    try { /* work */ } finally { lock.unlock(); }
}

// 4. tryLock(time, unit): bounded wait, interruptible, HONORS fairness!
if (lock.tryLock(2, TimeUnit.SECONDS)) {
    try { /* work */ } finally { lock.unlock(); }
}`,
    rubric: ['Accurately compares blocking, interruptibility, fairness, and return type'],
    tags: ['ReentrantLock', 'API', 'Comparison'],
  }),
  q({
    questionId: 'CON-RL-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of the hold count in ReentrantLock?',
    hint: 'Tracks **how many nested times the current owning thread has acquired the lock** (stored in AQS **`state`**). Unlocks **only when hold count returns to `0`**!',
    mentalModel:
      'The **hold count** (accessible via **`lock.getHoldCount()`**) is simply the **number of unmatched `lock()` / `tryLock()` calls** currently held by the owning thread (stored directly in AQS’s `volatile int state`)! It makes **reentrancy work**: entering increments `holdCount++`, calling `unlock()` decrements `holdCount--`, and **the lock is released to other threads strictly when `holdCount` drops to `0`**! For any thread that does *not* own the lock, `getHoldCount()` returns **`0`**.',
    answerMarkdown: [
      '- Tracks the number of **nested (reentrant) holds** of the lock by its current owner thread.',
      '- Exposed via **`lock.getHoldCount()`** (returns `0` if current thread does not hold the lock).',
      '- Every `lock()` / successful `tryLock()` increments it by `1`; every `unlock()` decrements it by `1`.',
      '- The lock becomes available to other threads **only when the hold count hits `0`**.',
    ].join('\n'),
    codeSnippet: `ReentrantLock lock = new ReentrantLock();

// Before acquiring: holdCount = 0
System.out.println("Initial:         " + lock.getHoldCount()); // 0

lock.lock(); // AQS state: 0 -> 1
System.out.println("After 1st lock:  " + lock.getHoldCount()); // 1

lock.lock(); // Re-entry! AQS state: 1 -> 2 (NO deadlock!)
System.out.println("After 2nd lock:  " + lock.getHoldCount()); // 2

lock.unlock(); // AQS state: 2 -> 1 (STILL owned by current thread!)
System.out.println("After 1st unlock:" + lock.getHoldCount()); // 1

lock.unlock(); // AQS state: 1 -> 0 (NOW FREE for other threads!)
System.out.println("After 2nd unlock:" + lock.getHoldCount()); // 0`,
    rubric: ['Explains hold count tracking and release strictly at 0'],
    tags: ['ReentrantLock', 'Hold Count'],
  }),
  q({
    questionId: 'CON-RL-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a thread calls unlock() multiple times without acquiring the lock the corresponding number of times?',
    hint: 'On the **extra `unlock()`** (when hold count is already `0` and thread no longer owns the lock), **`ReentrantLock` throws `IllegalMonitorStateException`!**',
    mentalModel:
      'Suppose you called `lock()` **once** (hold count = `1`) and accidentally called `unlock()` **twice**: the **first `unlock()`** decrements hold count `1 → 0` and clears `exclusiveOwnerThread = null` (succeeds!). The **second `unlock()`** sees `Thread.currentThread() != getExclusiveOwnerThread()` and immediately throws **`IllegalMonitorStateException`** (unchecked `RuntimeException`)!',
    answerMarkdown: [
      '- The matching `unlock()` calls succeed until hold count reaches `0` (ownership cleared).',
      '- The **very next extra `unlock()`** immediately throws **`IllegalMonitorStateException`** (unchecked).',
      '- **Prevention:** Always pair every single `lock()` (or `if (tryLock())`) with **exactly one** `finally { lock.unlock(); }`.',
    ].join('\n'),
    codeSnippet: `ReentrantLock lock = new ReentrantLock();

lock.lock();    // holdCount: 0 -> 1 (current thread is owner)
lock.unlock();  // holdCount: 1 -> 0 (owner cleared to null — OK!)

try {
    // Calling unlock() a 2nd time when holdCount is already 0:
    lock.unlock(); // NOT the owner anymore -> throws IllegalMonitorStateException!
} catch (IllegalMonitorStateException e) {
    System.out.println("Caught: " + e.getClass().getSimpleName());
}
// Prevention: pair every lock() with EXACTLY one finally { lock.unlock(); }!`,
    rubric: ['Identifies IllegalMonitorStateException on unmatched extra unlock()'],
    tags: ['ReentrantLock', 'unlock()', 'Exception'],
  }),
  q({
    questionId: 'CON-RL-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the performance trade-offs of using fair versus unfair ReentrantLock?',
    hint: '**Unfair:** **Much higher throughput** (allows **barging** while thread is still hot on CPU, avoids expensive park/unpark context switches) — risk of starvation. **Fair:** **Predictable latency / zero starvation** — **severe throughput drop** due to strict handoffs & cold-cache wakeups!',
    mentalModel:
      'Think about **why `new ReentrantLock(false)` is the default**: when Thread A releases a lock, there’s a tiny delay while the OS wakes up Thread B from sleep (`LockSupport.unpark()`). During that microsecond gap, **Thread C (already running hot on a CPU core!)** can grab the lock, finish its 100ns work, and release it *before Thread B even finishes waking up*! That’s **barging** — it keeps CPU cores productive and dramatically boosts **throughput** (often **5×–100× higher** for short critical sections!). **Fair locks** disable barging, forcing every thread to wait for the sleeping thread to wake up and load cold caches — **hurting throughput**, though giving **smoother P99 fairness** when lock hold times are long!',
    answerMarkdown: [
      '- **Unfair (`false`, default):**',
      '  - **Pros:** Dramatically higher throughput (avoids waking suspended threads when an active thread can grab & finish quickly; better CPU cache locality).',
      '  - **Cons:** Possible thread starvation / higher worst-case wait times under extreme contention.',
      '- **Fair (`true`):**',
      '  - **Pros:** Prevents starvation; more predictable wait-time distribution.',
      '  - **Cons:** Heavy throughput penalty under contention (strict wake-up handoffs + context switches + cold CPU caches).',
      '- **Rule of thumb:** Stick with **unfair** unless you *measure* starvation and hold times are relatively long.',
    ].join('\n'),
    codeSnippet: `// Why UNFAIR is often 5x-100x faster than FAIR under short critical sections:
//
// Suppose Thread A unlocks while Thread B is sleeping in the AQS queue:
//   - UNFAIR: Thread C (already hot on CPU!) grabs lock, finishes in 100ns, releases
//             BEFORE Thread B even finishes waking up -> massive throughput win!
//   - FAIR:   Thread C MUST park; CPU sits waiting for OS to wake Thread B with
//             cold L1/L2 caches -> LOCK CONVOY kills throughput!
//
// Rule: default to new ReentrantLock(false); use true ONLY if starvation is proven!`,
    rubric: ['Explains barging, park/unpark wakeup lag, cache locality, and throughput vs starvation'],
    tags: ['Fairness', 'Performance', 'Trade-offs'],
  }),
  q({
    questionId: 'CON-RL-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Multiple threads are waiting for a fair ReentrantLock. In what order will they acquire the lock, and can any thread bypass the waiting queue?',
    hint: 'Queued threads acquire in **approximate FIFO (longest-waiting) order**. **Yes — ONE method can bypass the queue:** **no-arg `tryLock()`** (explicitly ignores fairness and **barges**)!',
    mentalModel:
      'For **`lock()`**, **`lockInterruptibly()`**, and **`tryLock(time, unit)`**, a fair `ReentrantLock(true)` grants the lock to the **longest-waiting thread in the AQS FIFO queue** — newcomers cannot cut in line! **The ONE sneaky exception** that can bypass the waiting queue is **no-arg `tryLock()`** — if the lock happens to be momentarily free between release and wake-up, `tryLock()` grabs it right out from under the waiting queue! *(Use `tryLock(0, TimeUnit.SECONDS)` if you want to block barging!)*',
    answerMarkdown: [
      '- **Order:** Queued threads acquire in **FIFO (longest-waiting first)** order for `lock()`, `lockInterruptibly()`, and `tryLock(time, unit)`.',
      '- **Can any thread bypass the queue?** **Yes — via no-arg `tryLock()`**, which explicitly ignores fairness and can barge if the lock is momentarily unheld.',
      '- **Also:** The owning thread itself can always re-enter (reentrancy) without going to the back of the queue.',
    ].join('\n'),
    codeSnippet: `ReentrantLock fair = new ReentrantLock(true);

// Queued threads via lock() / lockInterruptibly() / tryLock(time, unit)
// acquire strictly in FIFO (longest-waiting) order!

// ONLY bypass: no-arg tryLock() can barge right past waiting threads!
boolean barged = fair.tryLock();                    // BYPASSES queue!

// Safe non-blocking attempt that HONORS the fair queue:
boolean respected = fair.tryLock(0, TimeUnit.SECONDS); // RESPECTS queue!`,
    rubric: ['Identifies FIFO order for queued threads and no-arg tryLock() bypass'],
    tags: ['Scenario', 'Fairness', 'tryLock()'],
  }),
  q({
    questionId: 'CON-RL-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread acquires a ReentrantLock three times through nested method calls. How many times must it call unlock() before another thread can acquire the lock?',
    hint: 'Exactly **3 times** — the hold count must drop **`3 → 2 → 1 → 0`**!',
    mentalModel:
      '**Exactly 3 times!** Each nested `lock()` incremented the hold count (`0 → 1 → 2 → 3`). Calling `unlock()` once or twice only drops it to `2` or `1` — the thread **still owns the lock**, and every other thread keeps waiting until the **3rd `unlock()`** drops the hold count to **`0`**!',
    answerMarkdown: [
      '- It must call **`unlock()` exactly 3 times** (`3 → 2 → 1 → 0`).',
      '- Other threads stay waiting in `WAITING` until the hold count reaches **`0`**.',
      '- Best practice: Put one `finally { lock.unlock(); }` in **every single method** that calls `lock.lock()`.',
    ].join('\n'),
    codeSnippet: `// Trace of 3 nested acquisitions on the SAME ReentrantLock:
void a() {
    lock.lock();          // holdCount: 0 -> 1
    try {
        b();
    } finally {
        lock.unlock();    // holdCount: 1 -> 0  (NOW another thread can acquire!)
    }
}
void b() {
    lock.lock();          // holdCount: 1 -> 2
    try {
        c();
    } finally {
        lock.unlock();    // holdCount: 2 -> 1  (other threads STILL waiting!)
    }
}
void c() {
    lock.lock();          // holdCount: 2 -> 3
    try {
        doWork();
    } finally {
        lock.unlock();    // holdCount: 3 -> 2  (other threads STILL waiting!)
    }
}`,
    rubric: ['States 3 times and explains hold count reaching 0'],
    tags: ['Scenario', 'Reentrancy', 'Hold Count'],
  }),
  q({
    questionId: 'CON-RL-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your application has high lock contention, and some threads rarely get a chance to execute. Would you use a fair or unfair ReentrantLock, and why?',
    hint: 'To specifically fix **starvation** when threads rarely run, choose a **fair `ReentrantLock(true)`** — while also investigating **reducing lock hold time / contention** first!',
    mentalModel:
      'I give the **balanced senior answer**: **“Directly between fair and unfair, I would switch to a fair `ReentrantLock(true)` to eliminate starvation** (since fairness guarantees the longest-waiting thread gets its turn!). **However, fair locks lower peak throughput** — so in parallel, I’d also investigate *why* contention is so high (move I/O outside the lock, shrink the critical section, split/stripe the lock, or switch to concurrent/lock-free structures like `ConcurrentHashMap` or `LongAdder`!).”',
    answerMarkdown: [
      '- **Choice:** **Fair `ReentrantLock(true)`** — specifically prevents thread starvation by serving longest-waiting threads first.',
      '- **Trade-off to mention:** Expect lower overall throughput due to extra context switches.',
      '- **Root-cause optimization alongside it:** Shrink the critical section, avoid I/O under locks, or split/stripe the lock so high contention disappears in the first place!',
    ].join('\n'),
    codeSnippet: `// Step 1: Switch to FAIR ReentrantLock(true) to stop starvation immediately:
private final ReentrantLock fairLock = new ReentrantLock(true);

// Step 2: Check contention metrics in production — also shorten the critical section!
public void executeWithMonitoring() {
    fairLock.lock();
    try {
        // Move slow I/O outside lock so fewer threads queue up in the first place!
        if (fairLock.getQueueLength() > 20) {
            System.out.println("High contention detected! Queue=" + fairLock.getQueueLength());
        }
        updateSharedStateFast();
    } finally {
        fairLock.unlock();
    }
}`,
    rubric: ['Picks fair lock for starvation and mentions reducing contention/throughput trade-off'],
    tags: ['Scenario', 'Fairness', 'Starvation'],
  }),
  q({
    questionId: 'CON-RL-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A thread acquires a ReentrantLock and gets interrupted while performing a long-running operation. How would you safely release the lock and handle the interruption?',
    hint: 'Check **`Thread.currentThread().isInterrupted()`** (and catch **`InterruptedException`** restoring the flag!), exit the critical section cleanly, and **always release the lock inside `finally { lock.unlock(); }`**!',
    mentalModel:
      'Notice the thread **already owns the lock** while doing the long-running work — so **two things must happen cleanly**: **(1)** Handle interruption **cooperatively** (check `isInterrupted()` between steps; if a blocking call throws `InterruptedException`, **restore the interrupt flag** with `Thread.currentThread().interrupt()` and abort gracefully leaving shared state consistent!), and **(2)** Release the lock **unconditionally inside `finally { lock.unlock(); }`** so no other thread is left starved!',
    answerMarkdown: [
      '1. Acquire lock **before `try`** (use `lockInterruptibly()` if waiting should also be cancellable).',
      '2. Inside the critical section, check `Thread.currentThread().isInterrupted()` between safe atomic checkpoints.',
      '3. On `InterruptedException`, **restore the flag** (`Thread.currentThread().interrupt()`) and exit/rollback cleanly.',
      '4. Always release the lock in **`finally { lock.unlock(); }`**.',
    ].join('\n'),
    codeSnippet: `public void processCancellableBatch() throws InterruptedException {
    lock.lockInterruptibly(); // Also cancellable while waiting!
    try {
        for (int step = 1; step <= 10; step++) {
            if (Thread.currentThread().isInterrupted()) {
                System.out.println("Interrupted before step " + step + " — aborting safely.");
                return; // Jumps straight to finally -> unlocks cleanly!
            }
            executeAtomicStep(step);
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // Restore cleared flag!
        System.out.println("Interrupted during step — rolling back & releasing lock.");
    } finally {
        lock.unlock(); // GUARANTEED release in ALL cases!
    }
}

private void executeAtomicStep(int step) throws InterruptedException { Thread.sleep(100); }`,
    rubric: ['Checks isInterrupted(), restores flag on InterruptedException, and unlocks in finally'],
    tags: ['Scenario', 'Interruption', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-RL-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You switch from synchronized to a fair ReentrantLock, but application throughput decreases. What could be causing this performance difference?',
    hint: '**Strict FIFO fairness disables barging!** Every handoff forces **expensive OS `park()`/`unpark()` context switches** + **cold CPU caches** — creating a **lock convoy**! Switching to **`new ReentrantLock(false)`** (or shrinking the lock) restores throughput!',
    mentalModel:
      'Classic production surprise! When you switch from `synchronized` (which is **unfair**) to **`new ReentrantLock(true)` (fair)**, throughput often drops sharply because **barging is disabled**: **(1)** When Thread A unlocks, it **must wait for the sleeping queued Thread B to wake up** (*context-switch latency!*), leaving the lock sitting idle even when Thread C is already hot on a CPU core! **(2)** Thread B wakes up with **cold L1/L2 CPU caches**! **(3)** Under heavy traffic, this creates a **lock convoy** (threads spend more time switching in/out than executing work!). **Fix:** Benchmark with **`new ReentrantLock(false)`** first — and profile with JFR to shrink the critical section!',
    answerMarkdown: [
      '1. **No barging:** Fair locks forbid already-running threads from grabbing a freshly freed lock ahead of sleeping queued threads.',
      '2. **Heavy context-switch overhead:** Every unlock triggers OS thread parking/unparking (**lock convoy effect**).',
      '3. **Cold CPU caches:** Waking a different thread repeatedly misses L1/L2 caches.',
      '4. **Fix:** Switch to **unfair `new ReentrantLock(false)`** (unless starvation is a proven issue), or reduce critical-section duration / split locks.',
    ].join('\n'),
    codeSnippet: `// BEFORE: Fair lock caused strict wake-up handoffs (lock convoy) -> throughput dropped!
private final ReentrantLock fairLock = new ReentrantLock(true);

// AFTER: Unfair lock restores barging (hot-CPU threads skip park/unpark lag)!
private final ReentrantLock unfairLock = new ReentrantLock(false);

// Always verify both throughput (ops/sec) and tail latency (P99) under load!`,
    rubric: ['Explains disabled barging, lock convoy context switches, and cold caches'],
    tags: ['Scenario', 'Fairness', 'Throughput'],
  }),
  q({
    questionId: 'CON-RL-016',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the default fairness mode of new ReentrantLock() when no boolean argument is passed?',
    hint: 'Which mode optimizes for **throughput**?',
    mentalModel:
      '`new ReentrantLock()` defaults to **`false` (non-fair)** — matching `synchronized` because unfair locking delivers dramatically higher throughput by allowing barging!',
    answerMarkdown:
      '**Correct Answer: B.** The default constructor `new ReentrantLock()` creates an **unfair (`false`)** lock for higher throughput.',
    options: [
      { id: 'A', text: 'Fair (true)' },
      { id: 'B', text: 'Unfair (false)' },
      { id: 'C', text: 'Adaptive (switches automatically)' },
      { id: 'D', text: 'FIFO only for single-core CPUs' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// No-arg constructor defaults to UNFAIR (false) — matches synchronized!
ReentrantLock lock = new ReentrantLock();
System.out.println("isFair? " + lock.isFair()); // prints: false

// Pass true explicitly only when you need FIFO starvation prevention:
ReentrantLock fairLock = new ReentrantLock(true);
System.out.println("isFair? " + fairLock.isFair()); // prints: true`,
    rubric: ['Knows default ReentrantLock is unfair (false)'],
    tags: ['MCQ', 'Fairness', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-RL-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if a thread calls condition.await() (from lock.newCondition()) without currently holding that ReentrantLock?',
    hint: 'Same rule as calling **`Object.wait()`** without holding the monitor!',
    mentalModel:
      'Just like `Object.wait()`/`notify()`, calling **`condition.await()`** or **`condition.signal()`** without owning the associated `ReentrantLock` immediately throws **`IllegalMonitorStateException`**!',
    answerMarkdown:
      '**Correct Answer: A.** Calling `await()`, `signal()`, or `signalAll()` without holding the owning `ReentrantLock` throws **`IllegalMonitorStateException`**.',
    options: [
      { id: 'A', text: 'Throws IllegalMonitorStateException.' },
      { id: 'B', text: 'Automatically acquires the lock and waits.' },
      { id: 'C', text: 'Returns immediately as a no-op.' },
      { id: 'D', text: 'Throws IllegalThreadStateException.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `ReentrantLock lock = new ReentrantLock();
Condition ready = lock.newCondition();

// WRONG: calling await() without holding the parent lock!
// ready.await(); // Throws IllegalMonitorStateException!

// RIGHT: always hold lock.lock() around await() / signal()!
lock.lock();
try {
    ready.signalAll(); // Safe — current thread owns lock!
} finally {
    lock.unlock();
}`,
    rubric: ['Knows Condition methods require holding the parent Lock'],
    tags: ['MCQ', 'Condition', 'Exception'],
  }),
  q({
    questionId: 'CON-RL-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which method respects the FIFO fairness policy on a new ReentrantLock(true)?',
    hint: 'Remember the **one method that barges** even when `isFair() == true`!',
    mentalModel:
      'On a fair `ReentrantLock(true)`, **`tryLock()` (0-arg)** **ignores fairness** and barges! Passing a timeout — even **`tryLock(0, TimeUnit.SECONDS)`** — **DOES honor fairness**!',
    answerMarkdown:
      '**Correct Answer: B.** `tryLock(0, TimeUnit.SECONDS)` honors the fairness queue, whereas no-arg `tryLock()` explicitly barges even on a fair `ReentrantLock(true)`.',
    options: [
      { id: 'A', text: 'No-arg lock.tryLock()' },
      { id: 'B', text: 'lock.tryLock(0, TimeUnit.SECONDS)' },
      { id: 'C', text: 'Neither respects fairness.' },
      { id: 'D', text: 'Only unlock() respects fairness.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `ReentrantLock fair = new ReentrantLock(true);

// BARGES (ignores fairness queue even though fair == true!):
boolean b1 = fair.tryLock();

// HONORS fairness queue without blocking (waits 0ns):
boolean b2 = fair.tryLock(0, TimeUnit.SECONDS);
if (b2) {
    try {
        doWork();
    } finally {
        fair.unlock();
    }
}`,
    rubric: ['Distinguishes tryLock() barging vs tryLock(0, SECONDS) fairness'],
    tags: ['MCQ', 'Fairness', 'tryLock()', 'Trap'],
  }),
  q({
    questionId: 'CON-RL-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the Thread.State of Thread B when it is parked waiting to acquire a ReentrantLock currently held by Thread A?',
    hint: 'Contrast intrinsic **`synchronized`** (`BLOCKED`) vs AQS **`LockSupport.park()`**!',
    mentalModel:
      'Classic thread-dump distinction: **`BLOCKED`** is strictly for **intrinsic `synchronized` monitors**. Because `ReentrantLock` uses AQS and **`LockSupport.park()`**, Thread B enters **`WAITING`** (or `TIMED_WAITING` for `tryLock(timeout, unit)`)!',
    answerMarkdown:
      '**Correct Answer: B.** Because `ReentrantLock` parks waiting threads using `LockSupport.park()` inside AQS, Thread B enters **`WAITING`** (not `BLOCKED`).',
    options: [
      { id: 'A', text: 'BLOCKED' },
      { id: 'B', text: 'WAITING' },
      { id: 'C', text: 'TIMED_WAITING' },
      { id: 'D', text: 'NEW' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// In jstack thread dumps — classic distinction:
//
//   Waiting on synchronized(obj):
//     java.lang.Thread.State: BLOCKED (on object monitor)
//
//   Waiting on ReentrantLock.lock():
//     java.lang.Thread.State: WAITING (parking)
//       at jdk.internal.misc.Unsafe.park(Native Method)
//       at java.util.concurrent.locks.LockSupport.park(...)
//
//   Waiting on ReentrantLock.tryLock(5, SECONDS):
//     java.lang.Thread.State: TIMED_WAITING (parking)`,
    rubric: ['Knows ReentrantLock contention reports WAITING in Thread.State'],
    tags: ['MCQ', 'ReentrantLock', 'Thread.State', 'Trap'],
  }),
];
