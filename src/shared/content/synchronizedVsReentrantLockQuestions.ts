import type { Question } from '../types.js';

const TS = '2026-12-29T17:05:00.000Z';
const BATCH = 'CON-SVR-14';
const CONCEPT = 'concurrency.explicit-locks.synchronized-vs-reentrantlock';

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
    tags: ['Concurrency', 'synchronized', 'ReentrantLock', 'Comparison'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SYNCHRONIZED_VS_REENTRANT_LOCK_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-SVR-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the differences between synchronized and ReentrantLock in Java?',
    hint: 'Cover **all 8 classic interview dimensions**: **release safety**, **`tryLock`/timeout**, **interruptibility**, **fairness**, **`Condition` queues**, **non-block-scoped locking**, **thread state (`BLOCKED` vs `WAITING`)**, and **Virtual Thread pinning (JDK 21)**!',
    mentalModel:
      'Think of **`synchronized`** as your **safe, zero-boilerplate default** (auto-released by JVM, concise, impossible to leak!) and **`ReentrantLock`** as your **power tool** (explicit `lock()/unlock()` inside `finally`, backed by **AQS**, adding `tryLock()`, timeouts, `lockInterruptibly()`, optional fairness, multiple `Condition`s, cross-method locking, and avoiding Java 21 virtual-thread pinning!). Both give **identical mutual exclusion, reentrancy, and JMM happens-before memory visibility**.',
    answerMarkdown: [
      '| Feature | `synchronized` | `ReentrantLock` |',
      '|---|---|---|',
      '| **Kind** | Language keyword (intrinsic monitor) | Class in `java.util.concurrent.locks` (AQS) |',
      '| **Lock release** | **Automatic** (even on exception) | **Manual** (`unlock()` in `finally`) |',
      '| **Non-blocking / Timeout** | No | **Yes** (`tryLock()`, `tryLock(t, unit)`) |',
      '| **Interruptible acquisition** | No | **Yes** (`lockInterruptibly()`) |',
      '| **Fairness** | Always non-fair | Configurable (`new ReentrantLock(true)`) |',
      '| **Condition queues** | 1 (`wait`/`notify`/`notifyAll`) | **Multiple** (`newCondition()`) |',
      '| **Reentrancy** | Yes | Yes (`getHoldCount()`) |',
      '| **Contended `Thread.State`** | `BLOCKED` | **`WAITING`** (`LockSupport.park()`) |',
      '| **Cross-method lock/unlock** | No (lexical block only) | **Yes** |',
      '| **Java 21 Virtual Threads** | Pins carrier thread *(fixed JDK 24)* | **Unmounts cleanly** |',
    ].join('\n'),
    codeSnippet: `// Both provide IDENTICAL mutual exclusion, reentrancy, and JMM happens-before visibility!
int counter = 0;

// 1. synchronized: concise, JVM auto-releases even on exceptions
synchronized (monitorLock) {
    counter++;
} // Automatic release + memory flush!

// 2. ReentrantLock: explicit control (tryLock, timeout, fairness, Conditions)
reentrantLock.lock(); // Acquire BEFORE try!
try {
    counter++;
} finally {
    reentrantLock.unlock(); // MANDATORY manual release!
}`,
    rubric: ['Covers release safety, tryLock, interruptibility, fairness, Conditions, and Virtual Threads'],
    tags: ['synchronized', 'ReentrantLock', 'Comparison'],
  }),
  q({
    questionId: 'CON-SVR-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does lock acquisition and release differ between synchronized and ReentrantLock?',
    hint: '**`synchronized`:** **Implicit** via `monitorenter`/`monitorexit` (or `ACC_SYNCHRONIZED`), **JVM auto-releases on exception!** **`ReentrantLock`:** **Explicit** `lock()`/`unlock()`, **MUST call `unlock()` inside `finally`** (or leak forever)!',
    mentalModel:
      'With **`synchronized`**, you simply wrap code in a block or mark a method — the JVM handles both acquiring and releasing automatically (even if an unchecked exception blows up mid-block!). With **`ReentrantLock`**, **you own the entire lifecycle**: you call `lock.lock()` (or `tryLock()` / `lockInterruptibly()`) **immediately before `try`**, and you are **100% responsible** for calling **`lock.unlock()` inside `finally`**. Forget `finally`, and the lock stays permanently leaked!',
    answerMarkdown: [
      '- **`synchronized` (Implicit & lexical):**',
      '  - Acquired automatically at block/method entry (`monitorenter` / `ACC_SYNCHRONIZED`).',
      '  - Released automatically on normal return **or** exception (`monitorexit`).',
      '- **`ReentrantLock` (Explicit & programmable):**',
      '  - Acquired explicitly via `lock()`, `lockInterruptibly()`, `tryLock()`, or `tryLock(time, unit)`.',
      '  - **Must** be released explicitly via `unlock()` inside `finally` (never auto-released!).',
      '  - Bonus: Can be acquired in one method and released in another (**hand-over-hand locking**).',
    ].join('\n'),
    codeSnippet: `// Explicit ReentrantLock lifecycle — acquire BEFORE try, release INSIDE finally!
reentrantLock.lock(); // Outside try: if acquire fails, finally won't run!
try {
    processOrder();   // Even if this throws RuntimeException...
} finally {
    reentrantLock.unlock(); // ...finally GUARANTEES lock release!
}

// Contrast: forgetting finally leaks the lock PERMANENTLY, freezing every other thread!`,
    rubric: ['Contrasts implicit auto-release vs explicit lock-before-try/unlock-in-finally'],
    tags: ['Lock Acquisition', 'finally', 'synchronized'],
  }),
  q({
    questionId: 'CON-SVR-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between intrinsic locks and explicit locks?',
    hint: '**Intrinsic locks** are **built into every Java object** (`synchronized` + `Object.wait/notify`). **Explicit locks** are **standalone `java.util.concurrent.locks` objects** (`ReentrantLock`, `ReadWriteLock`, `StampedLock`)!',
    mentalModel:
      'Every Java object on the Heap automatically carries an **intrinsic lock** (managed natively by the JVM `ObjectMonitor` when you write `synchronized`). By contrast, an **explicit lock** is an **ordinary library object** implementing `Lock` (written in Java on top of **AQS**) that you explicitly instantiate, pass around, query (`isHeldByCurrentThread()`, `getQueueLength()`), acquire with timeouts/interruption, and manually release in `finally`!',
    answerMarkdown: [
      '| Aspect | Intrinsic Lock (`synchronized`) | Explicit Lock (`Lock` API) |',
      '|---|---|---|',
      '| **Ownership** | Built into every object header (`Mark Word`) | Dedicated object (`new ReentrantLock()`) |',
      '| **Implementation** | JVM C++ `ObjectMonitor` | Pure Java **AQS (`AbstractQueuedSynchronizer`)** |',
      '| **Condition API** | `Object.wait()` / `notify()` / `notifyAll()` | `Condition.await()` / `signal()` / `signalAll()` |',
      '| **Diagnostics** | `Thread.holdsLock(obj)` | `getHoldCount()`, `getQueueLength()`, `isFair()` |',
      '| **Error-proneness** | Lower (JVM guarantees release) | Higher (must remember `finally { unlock(); }`) |',
    ].join('\n'),
    codeSnippet: `// 1. Intrinsic lock: built into EVERY Java object header (Mark Word)
//    No extra object allocation needed; managed natively by HotSpot ObjectMonitor.
synchronized (this) {
    sharedState++;
}

// 2. Explicit lock: standalone Java object (backed by AQS)
//    More control: tryLock(), timeouts, lockInterruptibly(), fairness, Conditions!
private final ReentrantLock lock = new ReentrantLock();
void update() {
    lock.lock();
    try {
        sharedState++;
    } finally {
        lock.unlock();
    }
}`,
    rubric: ['Distinguishes built-in object monitor vs AQS library object'],
    tags: ['Intrinsic Lock', 'Explicit Lock', 'Comparison'],
  }),
  q({
    questionId: 'CON-SVR-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does ReentrantLock provide features that synchronized does not?',
    hint: 'Hit the **6 signature capabilities**: **(1) `tryLock()`**, **(2) timed `tryLock(t, unit)`**, **(3) `lockInterruptibly()`**, **(4) Fairness (`true`)**, **(5) Multiple `Condition`s**, and **(6) Hand-over-hand non-lexical locking + introspection!**',
    mentalModel:
      'Whenever an interviewer asks this, rattle off the **exact 6 capabilities** cleanly — each one ties directly to a real production use case: **`tryLock()`** (skip busy cron jobs), **`tryLock(time, unit)`** (avoid hanging requests), **`lockInterruptibly()`** (cancel deadlocked/shutdown waiters), **`new ReentrantLock(true)`** (stop thread starvation), **multiple `newCondition()` queues** (targeted Producer-Consumer signaling like `ArrayBlockingQueue`!), and **non-block-scoped locking / diagnostics** (`getQueueLength()`, `isHeldByCurrentThread()`).',
    answerMarkdown: [
      '1. **Non-blocking `tryLock()`** — fail fast instead of blocking.',
      '2. **Timed `tryLock(long time, TimeUnit unit)`** — bounded waits prevent cascading hangs.',
      '3. **Interruptible `lockInterruptibly()`** — responsive cancellation while waiting.',
      '4. **Optional fairness `new ReentrantLock(true)`** — prevents thread starvation.',
      '5. **Multiple `Condition` queues (`newCondition()`)** — targeted `signal()` instead of waking all with `notifyAll()`.',
      '6. **Lock inspection & hand-over-hand locking** — `getHoldCount()`, `getQueueLength()`, unlock in a different method.',
    ].join('\n'),
    codeSnippet: `ReentrantLock lock = new ReentrantLock(true);
Condition notEmpty = lock.newCondition();
Condition notFull  = lock.newCondition();

// Timed + interruptible + fair acquisition:
if (lock.tryLock(500, TimeUnit.MILLISECONDS)) {
    try {
        notEmpty.signal(); // Wakes ONLY a thread waiting on notEmpty!
    } finally {
        lock.unlock();
    }
}`,
    rubric: ['Lists all 6 extra features clearly'],
    tags: ['ReentrantLock', 'Features'],
  }),
  q({
    questionId: 'CON-SVR-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between interruptible lock acquisition and non-interruptible lock acquisition?',
    hint: '**Non-interruptible (`synchronized`, `lock()`):** ignores `interrupt()` while waiting (**keeps waiting forever!**). **Interruptible (`lockInterruptibly()`, `tryLock(t, unit)`):** **aborts wait immediately** and throws **`InterruptedException`**!',
    mentalModel:
      'Imagine two threads stuck in a deadlock during a graceful shutdown: if they waited using **`synchronized` or `lock()`** (**non-interruptible**), calling `thread.interrupt()` **does nothing** — they stay frozen forever! If they waited using **`lockInterruptibly()` or `tryLock(timeout, unit)`** (**interruptible**), calling `thread.interrupt()` **immediately wakes them up, removes them from the queue, and throws `InterruptedException`** so the application can recover or shut down cleanly!',
    answerMarkdown: [
      '- **Non-interruptible (`synchronized`, `ReentrantLock.lock()`):**',
      '  - Thread ignores `interrupt()` while waiting for the lock.',
      '  - Keeps waiting indefinitely until the lock becomes free (interrupt flag stays `true` afterward for `lock()`).',
      '- **Interruptible (`lockInterruptibly()`, `tryLock(time, unit)`):**',
      '  - Calling `thread.interrupt()` **immediately aborts the wait** and throws **`InterruptedException`** (flag cleared to `false`).',
      '  - Essential for graceful shutdown and breaking potential deadlocks.',
    ].join('\n'),
    codeSnippet: `// Non-interruptible (keeps waiting even after thread.interrupt()!):
lock.lock();
try {
    doWork();
} finally {
    lock.unlock();
}

// Interruptible (aborts wait IMMEDIATELY and throws InterruptedException!):
try {
    lock.lockInterruptibly(); // Acquire BEFORE try!
    try {
        doWork();
    } finally {
        lock.unlock();
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // Restore interrupt status!
}`,
    rubric: ['Contrasts non-interruptible vs interruptible lock waiting and shutdown benefits'],
    tags: ['lockInterruptibly()', 'Interruption', 'Comparison'],
  }),
  q({
    questionId: 'CON-SVR-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do fair and unfair locking work in ReentrantLock, and does synchronized support fairness?',
    hint: '**`ReentrantLock`:** default **`false` (unfair)** allows **barging** (higher throughput); **`true` (fair)** checks `hasQueuedPredecessors()` (FIFO, prevents starvation). **`synchronized`:** **ALWAYS unfair** (no fairness option)!',
    mentalModel:
      '**`synchronized` does NOT support fairness** — it is permanently unfair (any newly arriving thread can barge ahead of threads sitting in the Entry Set!). **`ReentrantLock`** lets you choose at construction time: **`new ReentrantLock(false)` (default, unfair)** favors throughput by allowing barging; **`new ReentrantLock(true)` (fair)** grants the lock to the longest-waiting queued thread (`hasQueuedPredecessors()`), preventing starvation at the cost of extra context switches. *(Remember the trap: no-arg **`tryLock()` still barges** even on a fair `ReentrantLock(true)`!)*',
    answerMarkdown: [
      '- **`ReentrantLock(false)` (unfair — default):** New arrivals can **barge** ahead of queued threads → **higher throughput**, possible starvation.',
      '- **`ReentrantLock(true)` (fair):** Checks **`hasQueuedPredecessors()`** so longest-waiting queued thread wins → **prevents starvation**, lower throughput.',
      '- **No-arg `tryLock()` caveat:** Barges even when `isFair() == true` *(use `tryLock(0, TimeUnit.SECONDS)` to enforce fairness!)*.',
      '- **Does `synchronized` support fairness?** **No** — always unfair.',
    ].join('\n'),
    codeSnippet: `// ReentrantLock lets you choose fairness at construction time:
ReentrantLock unfair = new ReentrantLock(false); // Default: allows barging (high throughput!)
ReentrantLock fair   = new ReentrantLock(true);  // FIFO queued order (stops starvation!)

// Caveat: even on fair == true, no-arg fair.tryLock() BARGES!
// Use fair.tryLock(0, TimeUnit.SECONDS) to respect fairness.

// synchronized: NO fairness option — ALWAYS unfair!`,
    rubric: ['Confirms synchronized is always unfair', 'Contrasts ReentrantLock fair vs unfair + tryLock() caveat'],
    tags: ['Fairness', 'synchronized', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-SVR-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the performance considerations when choosing between synchronized and ReentrantLock?',
    hint: 'In **modern JDKs (Java 17/21)**, **uncontended speed is virtually identical!** Choose based on **features, contention profile, fairness cost, and Java 21 virtual-thread pinning** — **NOT outdated Java 5 myths**!',
    mentalModel:
      'Interviewers *love* catching candidates repeating **outdated Java 5 advice** (“`ReentrantLock` is always faster than `synchronized`!”) — **that hasn’t been true for over a decade!** Since Java 6+, HotSpot’s **lightweight CAS locks, adaptive spinning, lock elision, and lock coarsening** made `synchronized` just as fast as unfair `ReentrantLock` in uncontended and moderately contended cases! The real performance considerations today are: **(1) Fair `ReentrantLock(true)`** is *much slower* under contention (lock convoy!). **(2) Critical-section size** dominates raw lock overhead. **(3) In Java 21 Virtual Threads**, `ReentrantLock` avoids **carrier-thread pinning** during blocking I/O *(fixed in JDK 24 / JEP 491)*. **(4) Always benchmark with JMH** and prefer lock-free `ConcurrentHashMap` / `LongAdder` when possible!',
    answerMarkdown: [
      '- **Uncontended / low contention:** `synchronized` and unfair `ReentrantLock` have **virtually identical speed** in modern JVMs (JDK 17/21).',
      '- **Fair `ReentrantLock(true)`:** Significantly **slower** under contention (strict wake-up handoffs / lock convoy).',
      '- **Java 21 Virtual Threads:** `ReentrantLock` scales far better around **blocking I/O** (avoids carrier pinning; fixed in JDK 24).',
      '- **Biggest win overall:** Reducing critical-section hold time (or switching to `ConcurrentHashMap`, `LongAdder`, or `Atomic*`) beats switching lock types!',
    ].join('\n'),
    codeSnippet: `// Modern JDK (17 / 21+) selection guide (forget outdated Java 5 speed myths!):
//
//   1. Simple, short in-memory critical section -> synchronized
//      (JIT-optimized, concise, zero lock-leak risk!)
//   2. Need tryLock / timeout / fair / Conditions -> ReentrantLock
//   3. Java 21 Virtual Threads + blocking I/O     -> ReentrantLock (no carrier pinning!)
//   4. High-contention counter or key-value map   -> LongAdder / ConcurrentHashMap
//      (eliminate the coarse lock completely!)`,
    rubric: ['Debunks outdated Java 5 speed myth', 'Notes fair lock convoy and Java 21 virtual-thread pinning'],
    tags: ['Performance', 'synchronized', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-SVR-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You need to acquire a lock only if it is immediately available, without blocking the current thread. Would you use synchronized or ReentrantLock? Why?',
    hint: '**`ReentrantLock` using `tryLock()`!** `synchronized` has **no non-blocking attempt** — it always blocks until free!',
    mentalModel:
      '**`ReentrantLock`!** Specifically, call no-arg **`if (lock.tryLock())`**. `synchronized` simply cannot do this — entering a `synchronized` block **always blocks** if another thread holds the monitor. With `tryLock()`, your thread gets `false` immediately and can skip, log, or return a fallback without ever stalling!',
    answerMarkdown: [
      '- **Choice:** **`ReentrantLock`** with no-arg **`tryLock()`**.',
      '- **Why:** `synchronized` always blocks unconditionally if the monitor is busy; it has no non-blocking acquire API.',
    ].join('\n'),
    codeSnippet: `if (lock.tryLock()) {
    try {
        executeExclusiveTask();
    } finally {
        lock.unlock(); // Always inside the true branch!
    }
} else {
    System.out.println("Lock busy — skipping without blocking!");
}`,
    rubric: ['Picks ReentrantLock.tryLock() and explains synchronized cannot skip blocking'],
    tags: ['Scenario', 'tryLock()', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-SVR-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your application requires a thread waiting for a lock to be interrupted. Which locking mechanism would you choose, and how would you implement it?',
    hint: '**`ReentrantLock` with `lockInterruptibly()`!** Place **`lock.lockInterruptibly()` right BEFORE `try`**, restore interrupt flag in `catch` if not rethrowing, and call **`lock.unlock()` in `finally`**!',
    mentalModel:
      '**`ReentrantLock` using `lockInterruptibly()`** (or `tryLock(timeout, unit)` if you also want a deadline!). `synchronized` cannot be interrupted while waiting in `BLOCKED`. Make sure to put **`lock.lockInterruptibly()` *before* `try`** so a thrown `InterruptedException` never triggers `finally { lock.unlock(); }` and masks itself with `IllegalMonitorStateException`!',
    answerMarkdown: [
      '- **Choice:** **`ReentrantLock`** using **`lockInterruptibly()`**.',
      '- **Key rules:**',
      '  1. Call `lock.lockInterruptibly()` **outside (before)** the `try` block.',
      '  2. Call `lock.unlock()` inside **`finally`**.',
      '  3. If catching `InterruptedException`, restore the flag via `Thread.currentThread().interrupt()`.',
    ].join('\n'),
    codeSnippet: `public void runCancellable() {
    try {
        lock.lockInterruptibly(); // Immediately throws InterruptedException if interrupted!
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // Restore flag & abort cleanly
        System.out.println("Cancelled while waiting for lock.");
        return;
    }
    try {
        performWork();
    } finally {
        lock.unlock(); // Runs ONLY because lockInterruptibly() succeeded!
    }
}`,
    rubric: ['Picks lockInterruptibly(), places it before try, restores interrupt flag'],
    tags: ['Scenario', 'lockInterruptibly()', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-SVR-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You are designing a high-concurrency application with frequent lock contention. How would you decide between synchronized and ReentrantLock?',
    hint: 'First ask: **can we avoid a coarse lock altogether** (`ConcurrentHashMap`, `LongAdder`, `Atomic*`, `StampedLock`)? Then choose **`synchronized`** for simple short blocks vs **`ReentrantLock`** for `tryLock`/timeouts/fairness/Conditions/virtual threads — **profile with JFR & JMH!**',
    mentalModel:
      'A senior engineer doesn’t just flip a coin between `synchronized` and `ReentrantLock` under heavy contention — **first check if you can eliminate the bottleneck lock completely!** Use `ConcurrentHashMap` for maps, `LongAdder` for counters, `AtomicReference` for snapshots, or `ReadWriteLock`/`StampedLock` for read-heavy state! When you *do* need a mutual-exclusion lock: default to **`synchronized`** for tiny, simple blocks (clean, JIT-optimized, zero leak risk), and pick **`ReentrantLock`** when you need **timeouts (`tryLock`), interruptibility, fairness, multiple `Condition`s, or Java 21 virtual-thread I/O** — verifying with **JFR + JMH**!',
    answerMarkdown: [
      '1. **First eliminate coarse locking:** Shrink critical sections, split/stripe locks, move I/O outside locks, or use `ConcurrentHashMap` / `LongAdder` / `Atomic*` / `StampedLock`.',
      '2. **Choose `synchronized` when:** Critical section is short, simple, no timeouts/fairness/Conditions needed, and not blocking I/O on Java 21 virtual threads.',
      '3. **Choose `ReentrantLock` when:** Need `tryLock()` fallback, bounded timeouts, `lockInterruptibly()`, starvation-preventing fairness, multiple `Condition` queues, or Java 21 virtual-thread I/O.',
      '4. **Measure, don’t guess:** Confirm contention with **JFR (`Monitor Blocked` events)** / `async-profiler` and benchmark with **JMH**.',
    ].join('\n'),
    codeSnippet: `// High-contention triage order (don't just swap synchronized <-> ReentrantLock!):
//
//   1. Remove shared mutable state (immutability / thread confinement)
//   2. Use concurrent/lock-free JDK classes (ConcurrentHashMap, LongAdder, Atomic*)
//   3. Narrow lock scope + split unrelated locks
//   4. Pick synchronized (simple) vs ReentrantLock (timeout/fair/Condition/virtual threads)
//   5. Verify with JFR ("Java Monitor Blocked") + JMH benchmarks!`,
    rubric: ['Prioritizes reducing contention / lock-free tools before picking lock type', 'Recommends JFR/JMH measurement'],
    tags: ['Scenario', 'Architecture', 'Contention'],
  }),
  q({
    questionId: 'CON-SVR-011',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which locking mechanism allows acquiring a lock in method A and releasing it in a completely different method B (hand-over-hand locking)?',
    hint: 'Can a **`synchronized` block** span across two separate non-nested method boundaries?',
    mentalModel:
      'Only **`ReentrantLock`** (explicit `Lock`) lets you acquire a lock in one method and call `unlock()` in another! `synchronized` is strictly bound to lexical block/method boundaries.',
    answerMarkdown:
      '**Correct Answer: B.** **`ReentrantLock`** supports non-block-scoped locking (acquire in one method, unlock in another), whereas `synchronized` is strictly lexically scoped.',
    options: [
      { id: 'A', text: 'synchronized only' },
      { id: 'B', text: 'ReentrantLock only' },
      { id: 'C', text: 'Both synchronized and ReentrantLock' },
      { id: 'D', text: 'Neither — Java forbids cross-method unlocking.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Possible ONLY with ReentrantLock (impossible with synchronized blocks!):
private final ReentrantLock lock = new ReentrantLock();

void acquireInStepOne() {
    lock.lock(); // Lock acquired in method A
}

void releaseInStepTwo() {
    try {
        doWorkUnderLock();
    } finally {
        lock.unlock(); // Lock released in method B! (Use carefully to avoid leaks!)
    }
}`,
    rubric: ['Knows ReentrantLock allows non-lexical locking'],
    tags: ['MCQ', 'ReentrantLock', 'synchronized'],
  }),
  q({
    questionId: 'CON-SVR-012',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'How do the JMM memory-visibility (happens-before) guarantees of ReentrantLock compare to synchronized?',
    hint: 'Compare **unlock → lock** on the same `ReentrantLock` vs **exit → enter** on the same monitor!',
    mentalModel:
      'They are **100% identical**! The JMM specifies that `unlock()` on a `ReentrantLock` **happens-before** every subsequent `lock()` on that **same** `ReentrantLock` — giving the exact same visibility and ordering guarantees as `synchronized`!',
    answerMarkdown:
      '**Correct Answer: A.** `ReentrantLock` provides the **exact same JMM happens-before memory-visibility guarantees** as `synchronized`.',
    options: [
      { id: 'A', text: 'Identical — unlock() happens-before subsequent lock() on the same ReentrantLock.' },
      { id: 'B', text: 'Weaker — you must also declare shared fields volatile with ReentrantLock.' },
      { id: 'C', text: 'Stronger — ReentrantLock flushes unrelated monitors globally.' },
      { id: 'D', text: 'ReentrantLock provides no memory visibility guarantee.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// JMM Happens-Before rule for ReentrantLock (identical to synchronized!):
//
// Thread A:                      Thread B:
//   data = 42;                     lock.lock();
//   lock.unlock();  --hb-->        // Guaranteed to see data == 42!
//                                  int x = data;
//                                  lock.unlock();
//
// You do NOT need to mark "data" volatile when every read/write holds the SAME lock!`,
    rubric: ['Confirms identical JMM happens-before semantics'],
    tags: ['MCQ', 'JMM', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-SVR-013',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In Java 21, when running millions of Virtual Threads that perform blocking I/O inside a guarded section, why is ReentrantLock preferred over synchronized?',
    hint: 'Think about **carrier platform thread pinning**!',
    mentalModel:
      'In Java 21 (prior to JDK 24’s JEP 491), blocking inside `synchronized` **pins the virtual thread** to its OS carrier thread — starving the ForkJoinPool! **`ReentrantLock`** lets the virtual thread **unmount cleanly** while waiting!',
    answerMarkdown:
      '**Correct Answer: B.** In Java 21, blocking inside `synchronized` pins the virtual thread to its carrier OS thread, hurting scalability. **`ReentrantLock`** avoids pinning *(resolved for `synchronized` in JDK 24 / JEP 491)*.',
    options: [
      { id: 'A', text: 'synchronized throws an exception on Virtual Threads.' },
      { id: 'B', text: 'ReentrantLock avoids pinning the virtual thread to its carrier OS thread (fixed in JDK 24).' },
      { id: 'C', text: 'ReentrantLock makes network I/O non-blocking automatically.' },
      { id: 'D', text: 'synchronized cannot protect shared fields on Virtual Threads.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// JDK 21 Virtual Threads:
//   synchronized + blocking I/O -> PINS carrier OS thread (hurts scalability!)
//   ReentrantLock + blocking I/O -> UNMOUNTS cleanly (scales to millions!)
lock.lock();
try {
    String response = callExternalHttpService(); // Virtual thread unmounts while waiting!
    process(response);
} finally {
    lock.unlock();
}
// (Note: JDK 24 / JEP 491 fixes synchronized carrier-thread pinning!)`,
    rubric: ['Explains JDK 21 pinning avoidance with ReentrantLock'],
    tags: ['MCQ', 'Virtual Threads', 'Java 21'],
  }),
  q({
    questionId: 'CON-SVR-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement is TRUE about exception safety when an unexpected RuntimeException is thrown inside a critical section?',
    hint: 'Compare **JVM `monitorexit`** vs **manual `lock.unlock()`**!',
    mentalModel:
      '`synchronized` **ALWAYS releases its monitor automatically** when an exception escapes; `ReentrantLock` **does NOT** release automatically — it leaks permanently unless you explicitly call `lock.unlock()` inside a `finally` block!',
    answerMarkdown:
      '**Correct Answer: C.** `synchronized` releases its lock **automatically** on exception; `ReentrantLock` releases **only if `unlock()` is called inside `finally`**. ',
    options: [
      { id: 'A', text: 'Both synchronized and ReentrantLock automatically release on RuntimeException.' },
      { id: 'B', text: 'Neither releases automatically; both require a finally block.' },
      { id: 'C', text: 'synchronized releases automatically; ReentrantLock requires unlock() inside a finally block.' },
      { id: 'D', text: 'ReentrantLock releases automatically; synchronized requires a finally block.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// 1. synchronized: JVM automatically emits hidden exception-handler monitorexit!
synchronized (obj) {
    throw new RuntimeException("Oops!"); // Lock IS released automatically!
}

// 2. ReentrantLock: NO automatic release — MUST unlock inside finally!
lock.lock();
try {
    throw new RuntimeException("Oops!");
} finally {
    lock.unlock(); // Without this, lock stays HELD FOREVER!
}`,
    rubric: ['Knows auto-release vs manual finally unlock'],
    tags: ['MCQ', 'Exception Safety', 'synchronized'],
  }),
];
