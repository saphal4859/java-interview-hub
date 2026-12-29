import type { Question } from '../types.js';

const TS = '2026-12-29T16:45:00.000Z';
const BATCH = 'CON-LCK-24';
const CONCEPT = 'concurrency.explicit-locks.lock-interface-and-trylock';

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
    tags: ['Concurrency', 'Lock', 'tryLock', 'ReentrantLock'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const LOCK_INTERFACE_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-LCK-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Lock interface in Java, and why was it introduced when synchronized already exists?',
    hint: 'Introduced in **Java 5 (`java.util.concurrent.locks.Lock`)** to give developers **capabilities `synchronized` lacks**: **non-blocking `tryLock()`**, **timed lock waits**, **interruptible waiting (`lockInterruptibly()`)**, **fairness**, and **multiple `Condition` queues**!',
    mentalModel:
      'Think of `synchronized` as an **automatic car** (simple, safe, hard to misuse) and **`Lock`** (Java 5, `java.util.concurrent.locks`) as a **manual sports car** (more control, more responsibility!). `synchronized` works great for simple critical sections, *but* it has 5 hard limits: you **can’t try acquiring without blocking**, you **can’t set a timeout**, you **can’t interrupt a `BLOCKED` thread**, you **can’t choose fairness**, and you only get **one wait set** (`wait`/`notify`). The `Lock` interface (implemented by `ReentrantLock`, `ReentrantReadWriteLock.ReadLock/WriteLock`, etc.) solves all five — in exchange for one strict rule: **always call `unlock()` inside `finally`!**',
    answerMarkdown: [
      '- **`java.util.concurrent.locks.Lock`** (Java 5+) provides explicit, programmable locking with the same JMM memory-visibility guarantees as `synchronized`.',
      '- **Why introduced (5 features `synchronized` lacks):**',
      '  1. **Non-blocking attempt:** `tryLock()`.',
      '  2. **Timed acquisition:** `tryLock(time, unit)`.',
      '  3. **Interruptible acquisition:** `lockInterruptibly()`.',
      '  4. **Optional fairness:** e.g., `new ReentrantLock(true)`.',
      '  5. **Multiple condition queues:** `lock.newCondition()` (targeted signaling instead of `notifyAll()`).',
    ].join('\n'),
    codeSnippet: `// Standard explicit Lock idiom: lock() BEFORE try, unlock() INSIDE finally!
private final Lock lock = new ReentrantLock();

public void doWork() {
    lock.lock(); // Acquire OUTSIDE try!
    try {
        // Critical section (mutual exclusion + JMM happens-before!)
        performStateUpdate();
    } finally {
        lock.unlock(); // MANDATORY — prevents permanent lock leak on exception!
    }
}`,
    rubric: ['Names all 5 capabilities missing from synchronized', 'Shows lock-before-try / unlock-in-finally idiom'],
    tags: ['Lock Interface', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-LCK-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the main differences between Lock and synchronized?',
    hint: 'Compare **API vs keyword**, **auto vs manual unlock**, **tryLock/timeout**, **interruptibility**, **fairness**, **`Condition` queues**, and **lock scope across methods**!',
    mentalModel:
      'I walk through this crisp comparison table — covering every practical difference in 20 seconds!',
    answerMarkdown: [
      '| Aspect | `synchronized` | `Lock` (`ReentrantLock`) |',
      '|---|---|---|',
      '| **Type** | Language keyword (implicit monitor) | Interface in `java.util.concurrent.locks` |',
      '| **Release on exception** | **Automatic** (JVM `monitorexit`) | **Manual** (must call `unlock()` in `finally`!) |',
      '| **Non-blocking / Timeout** | **No** | **Yes** (`tryLock()` / `tryLock(t, unit)`) |',
      '| **Interruptible wait** | **No** | **Yes** (`lockInterruptibly()`) |',
      '| **Fairness** | Always non-fair | Configurable (`new ReentrantLock(true)`) |',
      '| **Condition queues** | **1** (`wait`/`notify`/`notifyAll`) | **Multiple** (`newCondition()`) |',
      '| **Cross-method lock/unlock** | No (block-scoped only) | **Yes** (hand-over-hand / lock coupling!) |',
      '| **Virtual Threads (JDK 21)** | Pins carrier thread *(fixed JDK 24)* | **Unmounts cleanly!** |',
    ].join('\n'),
    codeSnippet: `// Capability ONLY possible with explicit Lock (impossible with synchronized!):
// Hand-over-hand locking (lock coupling) across linked list nodes:
Node curr = head;
curr.lock.lock(); // Acquire node A
try {
    while (curr.next != null) {
        Node next = curr.next;
        next.lock.lock();   // Acquire node B while holding A
        try {
            curr.lock.unlock(); // Release node A BEFORE releasing B! (NOT LIFO!)
            curr = next;
        } catch (RuntimeException e) {
            next.lock.unlock();
            throw e;
        }
    }
} finally {
    curr.lock.unlock();
}`,
    rubric: ['Covers auto vs manual unlock, tryLock, interruptibility, fairness, and Conditions'],
    tags: ['Lock Interface', 'synchronized', 'Comparison'],
  }),
  q({
    questionId: 'CON-LCK-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the important methods provided by the Lock interface?',
    hint: 'There are **exact 6 methods** on `java.util.concurrent.locks.Lock`: `lock()`, `lockInterruptibly()`, `tryLock()`, `tryLock(time, unit)`, `unlock()`, and `newCondition()`!',
    mentalModel:
      'I memorize all **6 exact methods** of `java.util.concurrent.locks.Lock` — super clean and easy to recite: **(1) `lock()`** (wait indefinitely, non-interruptible), **(2) `lockInterruptibly()`** (wait indefinitely, interruptible), **(3) `tryLock()`** (immediate non-blocking boolean), **(4) `tryLock(long time, TimeUnit unit)`** (bounded wait, interruptible!), **(5) `unlock()`** (release lock — call in `finally`), and **(6) `newCondition()`** (create a targeted wait/signal queue bound to this lock)!',
    answerMarkdown: [
      'The `Lock` interface declares **6 methods**:',
      '1. **`void lock()`** — Acquires the lock; waits until available (not interruptible).',
      '2. **`void lockInterruptibly() throws InterruptedException`** — Acquires the lock unless interrupted while waiting.',
      '3. **`boolean tryLock()`** — Acquires immediately if free; returns `true`/`false` without blocking.',
      '4. **`boolean tryLock(long time, TimeUnit unit) throws InterruptedException`** — Waits up to `time` (interruptible); returns `true`/`false`.',
      '5. **`void unlock()`** — Releases the lock (always call in `finally`).',
      '6. **`Condition newCondition()`** — Creates a new `Condition` object (`await()`, `signal()`, `signalAll()`) bound to this lock.',
    ].join('\n'),
    codeSnippet: `// All 6 exact methods declared by java.util.concurrent.locks.Lock:
public interface Lock {
    void lock();                                              // Wait indefinitely (non-interruptible)
    void lockInterruptibly() throws InterruptedException;     // Wait indefinitely (interruptible!)
    boolean tryLock();                                        // Immediate non-blocking (ignores fairness!)
    boolean tryLock(long time, TimeUnit unit)
            throws InterruptedException;                      // Bounded wait (interruptible + fair!)
    void unlock();                                            // Release lock (ALWAYS call in finally!)
    Condition newCondition();                                 // Targeted wait/signal queue bound to lock
}`,
    rubric: ['Names all 6 methods of java.util.concurrent.locks.Lock'],
    tags: ['Lock Interface', 'API'],
  }),
  q({
    questionId: 'CON-LCK-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the lock() method, and how does it work?',
    hint: 'Acquires the lock unconditionally — if busy, parks the thread in **`WAITING`** (via **AQS + `LockSupport.park()`**, *NOT* `BLOCKED`!) until available!',
    mentalModel:
      '`lock()` is the explicit-lock equivalent of entering `synchronized`: if the lock is free, the calling thread claims ownership immediately (in `ReentrantLock`, via an atomic **CAS on AQS `state: 0 → 1`**!). If the lock is already held by another thread, the caller queues inside **AQS’s FIFO CLH wait queue** and parks via **`LockSupport.park()`** (entering **`Thread.State.WAITING`**, *NOT* `BLOCKED`!) until the owner calls `unlock()`. *(And if the current thread already owns a `ReentrantLock`, it increments `state` by 1 immediately!)*',
    answerMarkdown: [
      '- **Purpose:** Acquires the lock unconditionally, blocking until available.',
      '- **How `ReentrantLock.lock()` works internally (AQS):**',
      '  1. **Fast path:** Atomic CAS `state: 0 → 1` and sets `exclusiveOwnerThread = currentThread`.',
      '  2. **Reentrant path:** If already owner, increments `state++`.',
      '  3. **Contended path:** Enqueues thread in AQS’s FIFO node queue and parks via **`LockSupport.park()`** (state: **`WAITING`**).',
      '- **Does NOT respond to `interrupt()`** while waiting (records interrupt flag and returns after eventually acquiring the lock).',
    ].join('\n'),
    codeSnippet: `Lock lock = new ReentrantLock();

// Inside ReentrantLock.lock() (powered by AQS):
//   1. Fast path: atomic CAS on AQS state (0 -> 1); sets exclusiveOwnerThread = currentThread
//   2. Reentrant path: if currentThread already owns lock, increments state++
//   3. Contended path: enqueues thread in AQS FIFO queue & calls LockSupport.park()
//      -> Thread enters Thread.State.WAITING (NOT BLOCKED!)
lock.lock();
try {
    // Only 1 thread here at a time; full JMM happens-before memory visibility!
    sharedBalance += 50;
} finally {
    lock.unlock(); // AQS state 1 -> 0; unparks next waiting thread in queue!
}`,
    rubric: ['Explains AQS CAS state + LockSupport.park() WAITING state'],
    tags: ['lock()', 'AQS', 'Internals'],
  }),
  q({
    questionId: 'CON-LCK-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between lock() and lockInterruptibly()?',
    hint: '**`lock()`** ignores `interrupt()` while waiting (waits until it gets the lock!). **`lockInterruptibly()`** **immediately wakes up and throws `InterruptedException`** when interrupted!',
    mentalModel:
      'Compare how each behaves when Thread A holds a lock for 10 minutes and someone calls **`threadB.interrupt()`** while Thread B is waiting: **`lock()`** *keeps waiting blindly* for the full 10 minutes (it only leaves Thread B’s interrupt flag `true` after it eventually gets the lock!). **`lockInterruptibly()`** **immediately aborts the wait**, removes Thread B from the AQS queue, **throws `InterruptedException`**, and lets Thread B cancel gracefully — essential for **responsive timeouts and deadlock recovery!**',
    answerMarkdown: [
      '| Aspect | `lock()` | `lockInterruptibly()` |',
      '|---|---|---|',
      '| **Responds to `interrupt()` while waiting?** | **No** (keeps waiting until lock acquired) | **Yes** (throws **`InterruptedException`** immediately) |',
      '| **Checked exception?** | No | `throws InterruptedException` |',
      '| **Interrupt flag on exit** | Stays `true` (deferred) | Cleared to `false` when exception thrown |',
      '| **Best use case** | Short, fast critical sections | Cancellable tasks / long waits / deadlock avoidance |',
    ].join('\n'),
    codeSnippet: `// lockInterruptibly(): allows a waiting thread to cancel immediately on interrupt/shutdown!
public void cancellableWork() throws InterruptedException {
    // Place lockInterruptibly() OUTSIDE try so finally won't run if interrupted while waiting!
    lock.lockInterruptibly(); // Immediately throws InterruptedException if interrupted!
    try {
        doWork();
    } finally {
        lock.unlock(); // Runs ONLY because lockInterruptibly() actually succeeded!
    }
}

// Contrast with lock():
//   - If interrupted while waiting in lock(), it IGNORES the interrupt until it gets the lock!`,
    rubric: ['Contrasts deferred interrupt vs immediate InterruptedException'],
    tags: ['lock()', 'lockInterruptibly()', 'Comparison'],
  }),
  q({
    questionId: 'CON-LCK-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is tryLock(), and how does it work?',
    hint: 'A **non-blocking lock attempt**: acquires the lock immediately if free and returns **`true`**, or returns **`false` immediately** if busy — **NEVER blocks!** *(Trap: no-arg `tryLock()` **ignores fairness**!)*',
    mentalModel:
      '`tryLock()` is your **“grab it only if it’s free right now — otherwise walk away immediately!”** button! If the lock is available (or already held by this thread for a reentrant lock), it acquires it atomically and returns **`true`**. If another thread holds it, it returns **`false` in nanoseconds** without parking, blocking, or throwing any exception! **Remember the #1 `tryLock()` trap:** even on a **fair** `new ReentrantLock(true)`, no-arg **`tryLock()` does NOT honor fairness** — it can barge right ahead of queued threads! *(Use `tryLock(0, TimeUnit.SECONDS)` if you need fairness!)*',
    answerMarkdown: [
      '- **`boolean tryLock()`** attempts to acquire the lock **immediately without blocking**.',
      '- Returns **`true`** if acquired (caller **must** call `unlock()` in `finally`!).',
      '- Returns **`false`** immediately if held by another thread (**do NOT** call `unlock()`!).',
      '- **Fairness trap:** No-arg `tryLock()` **ignores the fairness policy** (can barge ahead of waiting threads!). Use `tryLock(0, TimeUnit.SECONDS)` to respect fairness.',
    ].join('\n'),
    codeSnippet: `if (lock.tryLock()) {
    try {
        // Lock acquired immediately! Safe to mutate shared state.
        runScheduledCleanupJob();
    } finally {
        lock.unlock(); // ALWAYS inside the if(tryLock()) branch!
    }
} else {
    // Another thread is already running the cleanup job — skip cleanly without blocking!
    System.out.println("Cleanup already in progress, skipping this tick.");
}`,
    rubric: ['Explains non-blocking true/false return and only unlocking when true', 'Notes barging fairness trap'],
    tags: ['tryLock()', 'Non-Blocking'],
  }),
  q({
    questionId: 'CON-LCK-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between tryLock() and tryLock(long time, TimeUnit unit)?',
    hint: '**`tryLock()`** = **0ms non-blocking**, ignores fairness, **no `InterruptedException`**. **`tryLock(time, unit)`** = **waits up to `time`** (`TIMED_WAITING`), **respects fairness**, **interruptible**!',
    mentalModel:
      'Think of `tryLock()` as **“if the door is open *right now*, walk in; else leave immediately!”** and `tryLock(5, TimeUnit.SECONDS)` as **“wait up to 5 seconds; if it opens (or I’m interrupted), react right away; else give up and return `false`!”** Notice the **3 extra differences** beyond just waiting: timed `tryLock(time, unit)` **(1) throws `InterruptedException`**, **(2) enters `TIMED_WAITING`**, and **(3) respects the lock’s fairness setting**!',
    answerMarkdown: [
      '| Aspect | `tryLock()` | `tryLock(long time, TimeUnit unit)` |',
      '|---|---|---|',
      '| **Waits if busy?** | **No** (returns immediately) | **Yes** — up to `time` (`TIMED_WAITING`) |',
      '| **Interruptible?** | No | **Yes** (`throws InterruptedException`) |',
      '| **Honors fairness?** | **No** (can barge!) | **Yes** (FIFO queue order if fair) |',
      '| **Use case** | Skip/fallback immediately (e.g., cron leader check) | Graceful timeout waiting for busy resource |',
    ].join('\n'),
    codeSnippet: `// 1. Immediate non-blocking attempt (0ms wait; IGNORES fairness queue!):
if (lock.tryLock()) {
    try {
        // Acquired instantly!
        doCriticalWork();
    } finally {
        lock.unlock(); // ALWAYS inside the if(true) branch!
    }
} else {
    System.out.println("Lock busy right now — skipping without blocking!");
}

// 2. Timed attempt (waits up to 2s; interruptible + RESPECTS fairness queue!):
if (lock.tryLock(2, TimeUnit.SECONDS)) {
    try {
        doCriticalWork();
    } finally {
        lock.unlock();
    }
} else {
    System.out.println("Timed out waiting 2s for lock — returning fallback response!");
}`,
    rubric: ['Distinguishes non-blocking vs bounded wait, interruptibility, and fairness'],
    tags: ['tryLock()', 'Timeouts', 'Comparison'],
  }),
  q({
    questionId: 'CON-LCK-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should unlock() always be called inside a finally block?',
    hint: 'Unlike `synchronized`, **`Lock` does NOT auto-release on exceptions!** If an exception skips `unlock()`, the lock stays **held forever**, freezing every other waiting thread!',
    mentalModel:
      'With `synchronized`, the JVM guarantees lock release on every exit path. With explicit **`Lock`**, the JVM does **not** automatically call `unlock()` for you! If your critical section throws a `NullPointerException`, `IllegalArgumentException`, or returns early before `unlock()`, that lock stays **permanently leaked** — every other thread calling `lock()` hangs forever in **`WAITING`**! Always put `lock.unlock();` as the **very first statement inside `finally`** (and acquire `lock.lock()` *right before* `try`)!',
    answerMarkdown: [
      '- Explicit `Lock`s are **NOT automatically released** when an exception is thrown or a method returns early.',
      '- Forgetting `finally { lock.unlock(); }` leaks the lock **permanently**, causing every other waiting thread to hang forever!',
      '- **Golden rule:** Always call `lock.lock()` **immediately before** `try`, and `lock.unlock()` inside **`finally`**.',
    ].join('\n'),
    codeSnippet: `// WITHOUT finally (BUG — lock is LEAKED FOREVER if doRiskyWork throws!):
lock.lock();
doRiskyWork(); // Throws RuntimeException -> lock.unlock() is SKIPPED!
lock.unlock(); // Every other thread now hangs FOREVER in WAITING!

// WITH finally (SAFE — lock is ALWAYS released on return, break, or exception!):
lock.lock(); // Acquire OUTSIDE try!
try {
    doRiskyWork();
} finally {
    lock.unlock(); // Guaranteed to execute even if an Error/RuntimeException is thrown!
}`,
    rubric: ['Explains manual unlock vs automatic synchronized release', 'Shows lock-before-try / unlock-in-finally'],
    tags: ['unlock()', 'finally', 'Best Practice'],
  }),
  q({
    questionId: 'CON-LCK-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a thread calls unlock() without owning the lock?',
    hint: 'Throws **`IllegalMonitorStateException`** (unchecked `RuntimeException`) — same exception as calling `wait()`/`notify()` without owning a monitor!',
    mentalModel:
      'In `ReentrantLock`, `unlock()` checks whether `Thread.currentThread() == getExclusiveOwnerThread()`. If not, it immediately throws **`IllegalMonitorStateException`** (unchecked)! That’s also why you must put `lock.lock()` *outside* `try`, and only call `unlock()` inside the `if (lock.tryLock())` block — otherwise a failed acquisition would enter `finally` and crash with `IllegalMonitorStateException`!',
    answerMarkdown: [
      '- Throws **`java.lang.IllegalMonitorStateException`** (unchecked `RuntimeException`).',
      '- **Common bug:** Calling `lock.unlock()` after `tryLock()` returned `false`, or putting `lock.lockInterruptibly()` *inside* the `try` block.',
      '- **Rule:** Only call `unlock()` when the current thread is **guaranteed** to have acquired the lock!',
    ].join('\n'),
    codeSnippet: `Lock lock = new ReentrantLock();

// WRONG: calling unlock() without owning the lock!
try {
    lock.unlock(); // Throws IllegalMonitorStateException!
} catch (IllegalMonitorStateException e) {
    System.out.println("Caught: " + e.getClass().getSimpleName());
}

// RIGHT: unlock() executes ONLY when tryLock() returned true!
if (lock.tryLock()) {
    try {
        // work
    } finally {
        lock.unlock();
    }
}`,
    rubric: ['Identifies IllegalMonitorStateException and failed tryLock() pitfall'],
    tags: ['unlock()', 'IllegalMonitorStateException'],
  }),
  q({
    questionId: 'CON-LCK-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does the Lock interface support reentrant locking? Which implementation provides it?',
    hint: 'Reentrancy is an **implementation choice**, NOT strictly mandated by the `Lock` interface — **`ReentrantLock`** (and **`ReentrantReadWriteLock.WriteLock`**) provide full reentrancy!',
    mentalModel:
      'Good nuance: the `Lock` **interface itself** does *not* mandate reentrancy (an implementation *can* be non-reentrant!). In the JDK, **`ReentrantLock`** (and **`ReentrantReadWriteLock`’s `WriteLock` / `ReadLock`**) are the standard **reentrant** implementations — tracking a per-owner **`holdCount`** (`lock.getHoldCount()`) so the owning thread can re-enter `N` times and must call `unlock()` exactly `N` times!',
    answerMarkdown: [
      '- The **`Lock` interface** leaves reentrancy up to implementations.',
      '- **Standard reentrant implementations in the JDK:**',
      '  - **`ReentrantLock`** (exposes `getHoldCount()`).',
      '  - **`ReentrantReadWriteLock`** (both read and write locks are reentrant!).',
      '- **Counter-example:** **`StampedLock`** is **NOT reentrant** (re-acquiring its write lock on the same thread deadlocks!).',
    ].join('\n'),
    codeSnippet: `ReentrantLock lock = new ReentrantLock();

lock.lock(); // holdCount = 1
try {
    lock.lock(); // Re-entered safely! holdCount = 2
    try {
        System.out.println("Hold count: " + lock.getHoldCount()); // 2
    } finally {
        lock.unlock(); // holdCount = 1
    }
} finally {
    lock.unlock(); // holdCount = 0 (released!)
}`,
    rubric: ['Names ReentrantLock & ReentrantReadWriteLock', 'Contrasts non-reentrant StampedLock'],
    tags: ['Reentrancy', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-LCK-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can multiple threads acquire the same Lock simultaneously?',
    hint: 'For an **exclusive lock (`ReentrantLock`, `WriteLock`)**: **No** (1 thread at a time!). For a **shared `ReadLock`** (`ReentrantReadWriteLock.readLock()`): **Yes** (multiple concurrent readers when no writer holds the write lock)!',
    mentalModel:
      'I always give the exact distinction: **for an exclusive lock like `ReentrantLock` or `WriteLock`, NO** — strictly one thread at a time! **However, for a shared `ReadLock`** (returned by `ReentrantReadWriteLock.readLock()`, which also implements the `Lock` interface!), **YES** — multiple reader threads can acquire it simultaneously as long as no writer currently holds the `WriteLock`!',
    answerMarkdown: [
      '- **Exclusive `Lock` (`ReentrantLock`, `WriteLock`):** **No** — strictly one owning thread at a time (that owner can re-enter multiple times).',
      '- **Shared `Lock` (`ReentrantReadWriteLock.readLock()`):** **Yes** — multiple **reader** threads can acquire the read lock simultaneously when no writer holds the write lock.',
    ].join('\n'),
    codeSnippet: `ReadWriteLock rwLock = new ReentrantReadWriteLock();
Lock readLock  = rwLock.readLock();  // Shared Lock
Lock writeLock = rwLock.writeLock(); // Exclusive Lock

// Multiple reader threads CAN hold readLock SIMULTANEOUSLY (parallel reads!):
readLock.lock();
try {
    return cache.get(key);
} finally {
    readLock.unlock();
}

// Strictly ONE writer thread can hold writeLock (blocks all readers AND other writers!):
writeLock.lock();
try {
    cache.put(key, value);
} finally {
    writeLock.unlock();
}`,
    rubric: ['Distinguishes exclusive ReentrantLock/WriteLock vs shared ReadLock'],
    tags: ['Lock Interface', 'ReadWriteLock'],
  }),
  q({
    questionId: 'CON-LCK-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages and disadvantages of using explicit locks compared to intrinsic locks?',
    hint: '**Pros:** `tryLock()`, timeouts, `lockInterruptibly()`, fairness, multiple `Condition`s, avoids Java 21 virtual-thread pinning. **Cons:** verbose boilerplate, **easy to forget `finally { unlock(); }`**, slightly more memory (object allocation)!',
    mentalModel:
      'My practical rule of thumb: **“Default to `synchronized` for simple, short, uncontended blocks — reach for `ReentrantLock` whenever you need `tryLock()`, timeouts, interruptibility, fairness, multiple `Condition` queues, or Java 21 virtual-thread I/O!”**',
    answerMarkdown: [
      '- **Advantages of Explicit `Lock`:**',
      '  - Non-blocking `tryLock()` and timed `tryLock(time, unit)`.',
      '  - Interruptible waiting (`lockInterruptibly()`).',
      '  - Optional FIFO fairness.',
      '  - Multiple `Condition` wait queues (`newCondition()`).',
      '  - Non-block-scoped locking (hand-over-hand) & avoids Java 21 virtual-thread pinning.',
      '- **Disadvantages of Explicit `Lock`:**',
      '  - **Must manually `unlock()` in `finally`** — forgetting leaks the lock forever!',
      '  - Slightly more verbose and requires allocating a lock object.',
    ].join('\n'),
    codeSnippet: `// Quick decision guide — synchronized vs ReentrantLock:
//
// Use synchronized when:
//   - Critical section is short, simple, and in-memory
//   - You want zero risk of forgetting unlock()
//   - No timeout, tryLock, interruptibility, or fairness needed
//
// Use ReentrantLock when:
//   - You need tryLock() / tryLock(timeout, unit)
//   - Waiting threads must be cancellable (lockInterruptibly())
//   - You need fairness (new ReentrantLock(true)) or multiple Conditions
//   - Java 21 Virtual Threads perform blocking I/O inside the lock!`,
    rubric: ['Balances flexibility features against manual-unlock leak risk'],
    tags: ['Lock Interface', 'Trade-offs'],
  }),
  q({
    questionId: 'CON-LCK-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A acquires a lock but takes a long time to complete its task. How can Thread B use tryLock() to avoid waiting indefinitely?',
    hint: 'Use **`tryLock(timeout, TimeUnit)`** for a bounded wait (or no-arg **`tryLock()`** to fail fast immediately!) — return a fallback/error if it returns `false`!',
    mentalModel:
      'Thread B replaces blocking `lock.lock()` with **`lock.tryLock(2, TimeUnit.SECONDS)`**! If Thread A finishes within 2 seconds, Thread B acquires the lock and runs normally (unlocking in `finally`). If Thread A is still busy after 2 seconds, `tryLock()` returns **`false`** cleanly so Thread B can log a warning, return a cached fallback, or respond with HTTP `503 Service Unavailable` instead of hanging forever!',
    answerMarkdown: [
      '- Use **`tryLock(timeout, TimeUnit)`** to cap the wait time (or **`tryLock()`** to skip immediately).',
      '- Handle the `false` branch gracefully (fallback value, retry later, alert, or HTTP 429/503).',
      '- Call `lock.unlock()` inside `finally` **only inside the `if (acquired)` block**.',
    ].join('\n'),
    codeSnippet: `public String executeWithTimeout(Lock lock) throws InterruptedException {
    if (lock.tryLock(2, TimeUnit.SECONDS)) {
        try {
            return "Processed with lock";
        } finally {
            lock.unlock(); // Only called when tryLock returned true!
        }
    }
    // Thread A took too long -> fail fast instead of hanging!
    return "Fallback: system busy, please retry";
}`,
    rubric: ['Uses tryLock(timeout, unit) and unlocks only when true'],
    tags: ['Scenario', 'tryLock()', 'Timeouts'],
  }),
  q({
    questionId: 'CON-LCK-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You need to acquire two different locks to perform an operation. How would you use tryLock() to avoid potential deadlocks?',
    hint: 'Acquire `lock1.tryLock()`, then try `lock2.tryLock()` — **if `lock2` fails, IMMEDIATELY release `lock1`**, sleep with **random jitter backoff**, and retry until deadline!',
    mentalModel:
      'I show the classic **try-both-or-back-off pattern** (with **random jitter** to prevent livelock!): inside a loop bounded by a `System.nanoTime()` deadline: **(1)** Try `lock1.tryLock()`. **(2)** If acquired, immediately try `lock2.tryLock()`. **(3)** If **`lock2` fails**, **`lock1.unlock()` right away** in `finally`! **(4)** Sleep a tiny **randomized backoff (1–10ms)** so two competing threads don’t keep colliding in lockstep (**livelock prevention!**) and retry! *(Bonus note: when possible, **deterministic lock ordering by ID** is even simpler and avoids retries altogether!)*',
    answerMarkdown: [
      '1. Try `lock1.tryLock()`.',
      '2. Inside `try`, try `lock2.tryLock()`.',
      '3. If `lock2` is busy, **release `lock1` immediately** (breaks *hold-and-wait*!).',
      '4. Wait a **small randomized jitter** before retrying (prevents **livelock**!).',
      '5. Bound total retries with a **`System.nanoTime()` deadline**.',
    ].join('\n'),
    codeSnippet: `public boolean transferWithTryLock(Account from, Account to, int amt, long timeoutMs)
        throws InterruptedException {
    long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(timeoutMs);

    while (System.nanoTime() < deadline) {
        if (from.lock.tryLock()) {
            try {
                if (to.lock.tryLock()) {
                    try {
                        from.balance -= amt;
                        to.balance   += amt;
                        return true; // Both locks held atomically -> SUCCESS!
                    } finally {
                        to.lock.unlock();
                    }
                }
            } finally {
                from.lock.unlock(); // Releases lock1 if lock2 failed!
            }
        }
        // Random jitter prevents livelock when two threads collide in lockstep!
        Thread.sleep(ThreadLocalRandom.current().nextInt(1, 10));
    }
    return false; // Timed out safely — zero deadlock!
}`,
    rubric: ['Releases lock1 when lock2 fails', 'Includes randomized jitter for livelock prevention'],
    tags: ['Scenario', 'tryLock()', 'Deadlock', 'Livelock'],
  }),
  q({
    questionId: 'CON-LCK-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread acquires a lock and an exception occurs before unlock() is executed. How would you prevent the lock from remaining held indefinitely?',
    hint: 'Always call **`lock.lock()` immediately before `try`**, and call **`lock.unlock()` inside the `finally` block**!',
    mentalModel:
      'Put `lock.lock()` **right before** `try { ... }` and `lock.unlock()` inside **`finally { ... }`**. Java guarantees the `finally` block executes even if an unchecked `RuntimeException` or `Error` is thrown inside `try` — ensuring the lock can never remain stuck held!',
    answerMarkdown: [
      '- Always follow the **`lock(); try { ... } finally { unlock(); }`** idiom.',
      '- Place **`lock.lock()` outside `try`** so `unlock()` never runs if acquisition itself fails.',
      '- `finally` executes on normal return, early return, checked exception, and unchecked exception.',
    ].join('\n'),
    codeSnippet: `// ALWAYS put lock.lock() immediately BEFORE the try block!
lock.lock(); // If an error happens during acquisition, finally will NOT run!
try {
    // Critical section that may throw an exception
    throw new RuntimeException("Unexpected failure inside critical section!");
} finally {
    // Guaranteed to run on normal exit, early return, OR exception!
    lock.unlock(); // Lock is cleanly released for waiting threads!
}`,
    rubric: ['Places lock() before try and unlock() inside finally'],
    tags: ['Scenario', 'unlock()', 'finally'],
  }),
  q({
    questionId: 'CON-LCK-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A is waiting to acquire a lock using lock(). Another thread interrupts Thread A. Will the lock acquisition be interrupted?',
    hint: '**No!** **`lock()` ignores interruption while waiting** — it stays waiting until it gets the lock (then leaves `isInterrupted() == true`)! Use **`lockInterruptibly()`** if you want immediate cancellation!',
    mentalModel:
      '**No — `lock()` is NOT interruptible!** When another thread calls `threadA.interrupt()`, Thread A’s interrupt flag is set to `true`, *but* `lock()` **keeps waiting until the lock becomes free**. Only *after* it finally acquires the lock does it return with `isInterrupted() == true`. If you need Thread A to wake up and throw `InterruptedException` immediately, replace `lock()` with **`lockInterruptibly()`** (or `tryLock(timeout, unit)`)!',
    answerMarkdown: [
      '- **No.** `lock.lock()` does **not** abort on `interrupt()`.',
      '- Thread A remains waiting until it acquires the lock (with its interrupt flag remaining `true`).',
      '- **Fix for interruptible waiting:** Use **`lock.lockInterruptibly()`** (throws `InterruptedException` immediately).',
    ].join('\n'),
    codeSnippet: `// 1. NON-INTERRUPTIBLE: thread keeps waiting even after thread.interrupt()!
lock.lock(); // Interrupt flag stays true, but lock() does NOT abort!
try {
    doWork();
} finally {
    lock.unlock();
}

// 2. INTERRUPTIBLE: thread immediately wakes & throws InterruptedException!
try {
    lock.lockInterruptibly(); // Aborts wait immediately when interrupted!
    try {
        doWork();
    } finally {
        lock.unlock();
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // Preserve interrupt status!
}`,
    rubric: ['Answers No and recommends lockInterruptibly()'],
    tags: ['Scenario', 'lock()', 'Interruption'],
  }),
  q({
    questionId: 'CON-LCK-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You need to acquire a lock but want to wait for a maximum of five seconds. How would you implement this using tryLock()?',
    hint: 'Call **`lock.tryLock(5, TimeUnit.SECONDS)`**, handle **`InterruptedException`** (restoring the interrupt flag!), and unlock in `finally` **only if it returned `true`**!',
    mentalModel:
      'Use the timed overload **`lock.tryLock(5, TimeUnit.SECONDS)`**! Notice the 3 details interviewers look for: **(1)** Wrap work + `finally { lock.unlock(); }` strictly **inside the `if (acquired)` block** (so you never unlock a lock you didn’t acquire!), **(2)** Handle the `else` branch gracefully (timeout fallback/error), and **(3)** If you catch `InterruptedException`, **restore the interrupt flag** with `Thread.currentThread().interrupt()`!',
    answerMarkdown: [
      '- Use **`lock.tryLock(5, TimeUnit.SECONDS)`**.',
      '- Call `lock.unlock()` in `finally` **only** when `tryLock()` returns `true`.',
      '- Restore the interrupt flag in `catch (InterruptedException e)` if not propagating.',
    ].join('\n'),
    codeSnippet: `public boolean runWithFiveSecondTimeout(Lock lock, Runnable task) {
    try {
        if (lock.tryLock(5, TimeUnit.SECONDS)) {
            try {
                task.run();
                return true;
            } finally {
                lock.unlock();
            }
        }
        System.out.println("Could not acquire lock within 5 seconds.");
        return false;
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // Restore interrupt flag!
        return false;
    }
}`,
    rubric: ['Uses tryLock(5, TimeUnit.SECONDS), conditional unlock, and restores interrupt flag'],
    tags: ['Scenario', 'tryLock()', 'Timeouts'],
  }),
  q({
    questionId: 'CON-LCK-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Multiple threads repeatedly attempt to acquire the same lock using tryLock(), but most attempts fail. What performance or correctness issues could arise?',
    hint: '**Issues:** **CPU spin-burn** (tight retry loops at 100% CPU!), **cache-line bouncing**, **starvation** (unfair barging!), and **livelock** (threads repeatedly backing off in sync)! **Fixes:** **bounded backoff + jitter**, **`tryLock(timeout, unit)`**, **fair lock**, or **`lock()`**!',
    mentalModel:
      'Spinning on `while (!lock.tryLock()) {}` is essentially turning a blocking lock into a **terrible homemade spin-lock**! Under heavy contention it causes **(1) 100% CPU burn**, **(2) cache-line bouncing** (every failed attempt reads/writes the AQS `state` line), **(3) starvation** (since no-arg `tryLock()` ignores fairness, unlucky threads lose forever!), and **(4) livelock** if paired with multi-lock rollback! **Fix:** Use **`lock()`** (parks efficiently at 0% CPU!), **`tryLock(timeout, unit)`** (honors fairness & parks!), or **exponential backoff with random jitter**!',
    answerMarkdown: [
      '**Issues:**',
      '1. **CPU waste (busy-spinning):** Tight retry loops burn 100% CPU doing zero useful work.',
      '2. **Cache-line bouncing:** Repeated CAS attempts thrash CPU caches across cores.',
      '3. **Starvation:** No-arg `tryLock()` **ignores fairness**, so queued/retrying threads can lose indefinitely.',
      '4. **Livelock:** In multi-lock retry loops, threads repeatedly acquire/release in sync without progressing.',
      '**Fixes:** Use `tryLock(timeout, unit)` (parks & honors fairness), add **exponential backoff + random jitter**, or simply use blocking `lock()`.',
    ].join('\n'),
    codeSnippet: `// BAD: tight tryLock() spin loop burns 100% CPU & thrashes CPU caches!
while (!lock.tryLock()) {
    // Busy-waiting! Also ignores fairness -> unlucky threads can starve!
}

// GOOD: bounded timed wait parks the thread cleanly (0% CPU) & RESPECTS fairness!
try {
    if (lock.tryLock(500, TimeUnit.MILLISECONDS)) {
        try {
            doWork();
        } finally {
            lock.unlock();
        }
    } else {
        System.out.println("Lock busy after 500ms — returning fallback");
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}`,
    rubric: ['Identifies CPU spin, cache bouncing, starvation, and livelock'],
    tags: ['Scenario', 'tryLock()', 'Livelock', 'Performance'],
  }),
  q({
    questionId: 'CON-LCK-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You have a critical section that should execute only if a lock is immediately available. How would you implement this without blocking the calling thread?',
    hint: 'Use **no-arg `if (lock.tryLock()) { try { ... } finally { lock.unlock(); } }`** — zero blocking, returns immediately!',
    mentalModel:
      'Textbook use case for **no-arg `lock.tryLock()`**! Classic real-world example: a **`@Scheduled` cron job** or **cache-refresh task** where if another thread is *already* running the job right now, incoming triggers should **skip immediately** instead of piling up in a queue!',
    answerMarkdown: [
      '- Wrap the critical section in **`if (lock.tryLock()) { try { ... } finally { lock.unlock(); } }`**.',
      '- If the lock is busy, `tryLock()` immediately returns `false` with **zero blocking**.',
    ].join('\n'),
    codeSnippet: `class CacheRefresher {
    private final Lock refreshLock = new ReentrantLock();

    public void triggerRefreshIfIdle() {
        if (!refreshLock.tryLock()) {
            // Already refreshing — return immediately without blocking!
            return;
        }
        try {
            reloadCacheFromDatabase();
        } finally {
            refreshLock.unlock();
        }
    }

    private void reloadCacheFromDatabase() {}
}`,
    rubric: ['Uses non-blocking if(lock.tryLock()) with finally unlock'],
    tags: ['Scenario', 'tryLock()', 'Non-Blocking'],
  }),
  q({
    questionId: 'CON-LCK-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Two threads acquire multiple locks in opposite orders, causing a deadlock. How can using tryLock() help prevent this situation?',
    hint: 'Breaks **Coffman’s *Hold-and-Wait* condition** — if acquiring Lock 2 fails, **Thread immediately releases Lock 1**, backs off with **random jitter**, and retries! *(Even simpler when possible: enforce **canonical lock ordering**!)*',
    mentalModel:
      'A deadlock requires **all 4 Coffman conditions** (*Mutual Exclusion, Hold-and-Wait, No Preemption, Circular Wait*). **`tryLock()` breaks Hold-and-Wait!** Instead of holding `lockA` forever while waiting blindly for `lockB`, the thread attempts `lockB.tryLock()` — and if busy, **voluntarily drops `lockA`**, pauses for a tiny **randomized jitter** (preventing livelock), and retries! When combined with a timeout deadline, deadlock becomes **impossible**!',
    answerMarkdown: [
      '- `tryLock()` breaks the **Hold-and-Wait** deadlock condition:',
      '  - Thread acquires `lockA`; attempts `lockB.tryLock()`.',
      '  - If `lockB` is unavailable, thread **immediately releases `lockA`** instead of waiting forever.',
      '  - Sleeps a short **random jitter** (prevents livelock) and retries until a deadline.',
      '- **Note:** When lock order is known statically (e.g., sorting accounts by ID), **consistent lock ordering** is usually even cleaner and avoids retries!',
    ].join('\n'),
    codeSnippet: `// Breaks Hold-and-Wait: never holds lockA indefinitely while waiting for lockB!
if (lockA.tryLock()) {
    try {
        if (lockB.tryLock()) {
            try {
                // Both locks acquired -> safe atomic operation!
            } finally {
                lockB.unlock();
            }
        }
    } finally {
        lockA.unlock(); // Dropped immediately if lockB was busy!
    }
}`,
    rubric: ['Explains breaking Hold-and-Wait + jitter for livelock + lock ordering comparison'],
    tags: ['Scenario', 'tryLock()', 'Deadlock Prevention'],
  }),
  q({
    questionId: 'CON-LCK-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Where should lock.lockInterruptibly() be placed relative to the try { ... } finally { lock.unlock(); } block?',
    hint: 'What happens inside **`finally`** if `lockInterruptibly()` throws **`InterruptedException`** before acquiring the lock?',
    mentalModel:
      'Always acquire **`lock.lock()` / `lock.lockInterruptibly()` *OUTSIDE* (immediately before) `try`!** If you put `lockInterruptibly()` *inside* `try` and it throws `InterruptedException` without acquiring the lock, `finally` executes `lock.unlock()` anyway — throwing **`IllegalMonitorStateException`** and **masking the original `InterruptedException`!**',
    answerMarkdown:
      '**Correct Answer: B.** Calling `lockInterruptibly()` **before** `try` guarantees `finally { lock.unlock(); }` executes **only if the lock was actually acquired** — avoiding a masking `IllegalMonitorStateException`.',
    options: [
      { id: 'A', text: 'Inside the try block, right at the first line.' },
      { id: 'B', text: 'Immediately BEFORE the try block.' },
      { id: 'C', text: 'Inside the finally block.' },
      { id: 'D', text: 'Placement makes no difference.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// WRONG: putting lockInterruptibly() INSIDE try masks InterruptedException!
try {
    lock.lockInterruptibly(); // Suppose this throws InterruptedException (lock NOT acquired!)
    doWork();
} finally {
    lock.unlock();            // BUG: throws IllegalMonitorStateException & hides original error!
}

// RIGHT: acquire IMMEDIATELY BEFORE try!
lock.lockInterruptibly();     // If interrupted here, finally does NOT run!
try {
    doWork();
} finally {
    lock.unlock();            // Runs ONLY when lock was genuinely acquired!
}`,
    rubric: ['Knows lock acquisition belongs outside try'],
    tags: ['MCQ', 'Lock Interface', 'Trap'],
  }),
  q({
    questionId: 'CON-LCK-022',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'You create Lock lock = new ReentrantLock(true); (fair mode). If threads are already waiting in the queue and a new thread calls no-arg lock.tryLock(), what happens?',
    hint: 'Check the **Javadoc quirk** of no-arg **`tryLock()`** on fair `ReentrantLock`!',
    mentalModel:
      'Famous senior Java trap! **No-arg `tryLock()` does NOT honor fairness!** Even on `new ReentrantLock(true)`, if the lock happens to be momentarily unlocked when the newcomer calls `tryLock()`, it **barges straight ahead** of waiting threads! *(Use **`tryLock(0, TimeUnit.SECONDS)`** if you want fairness enforced!)*',
    answerMarkdown:
      '**Correct Answer: B.** Even on a **fair** `ReentrantLock(true)`, no-arg **`tryLock()` ignores fairness** and may barge ahead of queued waiters. Use `tryLock(0, TimeUnit.SECONDS)` to respect fairness.',
    options: [
      { id: 'A', text: 'It always returns false if any other thread is queued.' },
      { id: 'B', text: 'It ignores fairness and can barge ahead if the lock is currently free.' },
      { id: 'C', text: 'It throws IllegalStateException in fair mode.' },
      { id: 'D', text: 'It blocks until all queued threads finish.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `ReentrantLock fairLock = new ReentrantLock(true);

// TRAP: no-arg tryLock() IGNORES the fairness flag — can barge ahead of queued threads!
boolean barged = fairLock.tryLock();

// FIX: pass timeout = 0 to honor the FIFO fairness queue without blocking!
boolean fairAttempt = fairLock.tryLock(0, TimeUnit.SECONDS);
if (fairAttempt) {
    try {
        doWork();
    } finally {
        fairLock.unlock();
    }
}`,
    rubric: ['Knows no-arg tryLock() barges even on fair ReentrantLock'],
    tags: ['MCQ', 'tryLock()', 'Fairness', 'Trap'],
  }),
  q({
    questionId: 'CON-LCK-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Two threads repeatedly acquire Lock A, fail tryLock() on Lock B, immediately release Lock A, and retry simultaneously with ZERO delay. What problem occurs?',
    hint: 'Both threads are **actively running**, yet **neither makes progress**!',
    mentalModel:
      'That’s a classic **livelock**! Unlike a deadlock (where threads are stuck `BLOCKED`/`WAITING`), in a **livelock** both threads stay `RUNNABLE` consuming CPU, politely stepping aside for each other forever with zero progress! Fix it with **randomized backoff jitter**.',
    answerMarkdown:
      '**Correct Answer: C.** Continuously acquiring, backing off, and retrying in lockstep without making progress is a **livelock**. Add **randomized jitter / exponential backoff** to break the symmetry.',
    options: [
      { id: 'A', text: 'Deadlock' },
      { id: 'B', text: 'Memory leak' },
      { id: 'C', text: 'Livelock' },
      { id: 'D', text: 'Spurious wakeup' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// Without jitter: T1 and T2 repeatedly collide, drop lockA, retry in lockstep -> LIVELOCK!
// With randomized jitter: symmetry breaks immediately and BOTH threads finish cleanly!
while (System.nanoTime() < deadline) {
    if (tryAcquireBoth(lockA, lockB)) {
        return true; // Progress made!
    }
    // Random sleep (1..15ms) ensures T1 and T2 retry at different instants!
    Thread.sleep(ThreadLocalRandom.current().nextInt(1, 15));
}`,
    rubric: ['Distinguishes livelock from deadlock'],
    tags: ['MCQ', 'Livelock', 'tryLock()'],
  }),
  q({
    questionId: 'CON-LCK-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'How many Condition queues can you create from a single Lock instance via lock.newCondition()?',
    hint: 'Compare with **`synchronized`**, which gives only **1 Wait Set per monitor**!',
    mentalModel:
      'You can create **multiple independent `Condition` objects** from a single `Lock` (for example, `notFull` and `notEmpty` inside `ArrayBlockingQueue`!) — giving you **targeted `signal()` wakeups** instead of waking every thread with `notifyAll()`!',
    answerMarkdown:
      '**Correct Answer: C.** A single `Lock` can create **multiple independent `Condition` objects** (e.g., `notFull` and `notEmpty`), enabling targeted signaling.',
    options: [
      { id: 'A', text: 'Only 1 Condition per Lock.' },
      { id: 'B', text: 'Maximum 2 Conditions per Lock.' },
      { id: 'C', text: 'Multiple (virtually unlimited) independent Conditions per Lock.' },
      { id: 'D', text: '0 — Conditions only work with synchronized.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// A single Lock can create MULTIPLE independent Condition wait queues!
// (Unlike synchronized, which gives ONLY ONE shared Wait Set per monitor!)
Lock lock = new ReentrantLock();
Condition notFull  = lock.newCondition(); // Producers sleep & wake here
Condition notEmpty = lock.newCondition(); // Consumers sleep & wake here

// Targeted wakeup: producer only wakes a CONSUMER (never another producer!):
notEmpty.signal();
// Consumer only wakes a PRODUCER (never another consumer!):
notFull.signal();`,
    rubric: ['Knows Lock supports multiple Condition queues'],
    tags: ['MCQ', 'Condition', 'Lock Interface'],
  }),
];
