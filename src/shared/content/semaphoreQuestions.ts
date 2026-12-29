import type { Question } from '../types.js';

const TS = '2026-12-29T18:10:00.000Z';
const BATCH = 'CON-SEM-19';
const CONCEPT = 'concurrency.synchronizers.semaphore';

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
    groupName: 'Synchronizers',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'Semaphore', 'Synchronizers', 'AQS'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SEMAPHORE_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-SEM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Semaphore in Java, and why is it used in concurrent programming?',
    hint: 'A **`Semaphore`** (`java.util.concurrent.Semaphore`, built on **AQS**) is a **permit-based concurrency limiter** — unlike a lock (which allows only **1** thread), it lets up to **`N` threads** access a scarce resource **at the same time**!',
    mentalModel:
      'Think of a **`Semaphore(5)`** like a **parking garage with 5 spaces**: up to **5 cars** can be inside simultaneously. When the 6th car arrives, the gate stays down (`acquire()` blocks) until one car exits and frees a ticket (`release()`). In backend Java, `Semaphore` is the go-to tool for **throttling access to finite resources** — DB connection pools, rate-limited third-party APIs, expensive PDF generators, or bounding concurrent calls on **Java 21 Virtual Threads**!',
    answerMarkdown: [
      '- **`Semaphore`** (`java.util.concurrent`) controls how many threads can concurrently access a resource using a fixed set of **permits**.',
      '- **Why used:** Rate limiting, bounded resource pools (DB connections, sockets, buffers), and protecting downstream services from overload.',
      '- **Supports:** Fair/unfair modes, multi-permit acquisition (`acquire(n)`), timed `tryAcquire()`, and non-blocking checks.',
    ].join('\n'),
    codeSnippet: `Semaphore gate = new Semaphore(3); // Max 3 concurrent workers

Runnable task = () -> {
    try {
        gate.acquire(); // Take 1 permit (blocks if 0 available)
        System.out.println(Thread.currentThread().getName() + " entered (left="
            + gate.availablePermits() + ")");
        Thread.sleep(200);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally {
        gate.release(); // ALWAYS return the permit in finally!
    }
};`,
    rubric: [
      'Defines permit-based concurrency limiter allowing up to N threads',
      'Gives real-world use cases (connection pools, API rate limits, virtual thread throttling)',
    ],
  }),
  q({
    questionId: 'CON-SEM-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does a semaphore work internally using permits?',
    hint: 'Built on **AQS (`AbstractQueuedSynchronizer`) in *shared mode***! The permit count is simply AQS’s **`volatile int state`**, updated atomically via **CAS (`compareAndSetState`)**, with waiting threads parked in the **FIFO CLH wait queue**!',
    mentalModel:
      'Under the hood, `Semaphore` doesn’t actually allocate "permit objects" — **it’s just an atomic integer counter inside AQS (`state`)!**\n- **`acquire()`** calls `acquireSharedInterruptibly(1)`: it tries to **CAS-decrement `state`** from `c` to `c - 1`. If `c - 1 >= 0`, the thread walks right in! If `c - 1 < 0` (no permits left), the thread is **parked via `LockSupport.park()`** in AQS’s FIFO wait queue.\n- **`release()`** calls `releaseShared(1)`: it **CAS-increments `state`** from `c` to `c + 1` and unparks the next waiting thread.\n- **Important subtlety:** Java doesn’t cap `state` at the initial count — calling `release()` extra times simply increases the permit count!',
    answerMarkdown: [
      '- Backed by **`AbstractQueuedSynchronizer` (AQS)** in **shared mode**.',
      '- **No permit objects exist:** permits are just the atomic **`volatile int state`** counter inside AQS.',
      '- **`acquire()`:** Atomically decrements `state` via **CAS**; if insufficient permits, parks the thread in AQS’s wait queue.',
      '- **`release()`:** Atomically increments `state` via **CAS** and wakes waiting threads (no thread ownership check!).',
    ].join('\n'),
    codeSnippet: `// Conceptual AQS logic inside Semaphore.Sync (nonfairTryAcquireShared):
protected int tryAcquireShared(int acquires) {
    for (;;) {
        int available = getState();           // Current permit count
        int remaining = available - acquires;
        // Negative remaining -> not enough permits, AQS parks thread in queue
        // Non-negative -> CAS update succeeds, thread proceeds immediately
        if (remaining < 0 || compareAndSetState(available, remaining)) {
            return remaining;
        }
    }
}`,
    rubric: [
      'Identifies AQS shared mode and volatile int state counter',
      'Explains CAS decrement/increment and parking in wait queue',
      'Notes permits are NOT capped at the initial constructor value',
    ],
  }),
  q({
    questionId: 'CON-SEM-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Semaphore and ReentrantLock?',
    hint: '4 killer contrasts: **Concurrency (N vs 1)**, **Ownership (none vs owning thread)**, **Reentrancy (NO vs YES)**, and **Cross-thread release (allowed vs `IllegalMonitorStateException`)**!',
    mentalModel:
      'Interviewers *always* ask this pair together! Remember the 4 golden differences:\n1. **Concurrency limit:** `Semaphore(N)` allows up to **`N` threads** simultaneously; `ReentrantLock` is strictly **mutual exclusion (1 thread)**.\n2. **Ownership:** `Semaphore` has **no concept of an owning thread** — Thread A can `acquire()` and Thread B can `release()`! `ReentrantLock` tracks the exact owner thread; only the owner can `unlock()` (otherwise `IllegalMonitorStateException`).\n3. **Reentrancy:** `Semaphore(1)` is **NOT reentrant** — if the same thread calls `acquire()` twice without releasing, it **deadlocks itself!** `ReentrantLock` is reentrant (tracks hold count).\n4. **Use case:** `Semaphore` = **resource throttling / signaling**; `ReentrantLock` = **protecting critical-section state**.',
    answerMarkdown: [
      '| Feature | `Semaphore` | `ReentrantLock` |',
      '| --- | --- | --- |',
      '| **Concurrent threads** | Up to **`N`** permits | Strictly **1** (mutual exclusion) |',
      '| **Thread ownership** | **None** (any thread can `release()`) | **Yes** (only owner can `unlock()`) |',
      '| **Reentrant?** | **No** (double `acquire()` on `Semaphore(1)` deadlocks!) | **Yes** (increments hold count) |',
      '| **Primary use case** | Limit resource concurrency / signaling | Protect shared mutable state |',
    ].join('\n'),
    codeSnippet: `// ReentrantLock: same thread can re-acquire safely
ReentrantLock lock = new ReentrantLock();
lock.lock();
lock.lock(); // OK! holdCount == 2
lock.unlock();
lock.unlock();

// Semaphore(1): NOT reentrant! Calling acquire() twice on the SAME thread DEADLOCKS!
Semaphore binary = new Semaphore(1);
binary.acquire(); // permits: 1 -> 0
// binary.acquire(); // DEADLOCK! Blocks forever waiting for itself to release!
binary.release(); // permits: 0 -> 1`,
    rubric: [
      'Contrasts N vs 1 threads, ownership, reentrancy, and cross-thread release',
      'Mentions Semaphore(1) self-deadlock trap',
    ],
  }),
  q({
    questionId: 'CON-SEM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between acquire(), release(), and tryAcquire()?',
    hint: '**`acquire()`** **blocks** (interruptibly) until a permit is available. **`tryAcquire()`** **never blocks** (or waits up to a timeout) and returns **`boolean`**. **`release()`** **adds/returns** a permit and wakes a waiter!',
    mentalModel:
      'Think of getting a parking spot:\n- **`acquire()`:** Wait at the gate until a spot opens up (throws `InterruptedException` if interrupted while waiting). Use `acquireUninterruptibly()` if you must ignore interrupts.\n- **`tryAcquire()`:** Peek right now — if a spot is free, grab it and return **`true`**; if full, immediately return **`false`** so you can fail fast (HTTP 429/503) or do fallback work! Also has a timed overload: `tryAcquire(2, TimeUnit.SECONDS)`.\n- **`release()`:** Drive out and add a permit back (+1), waking up one waiting thread. Always call inside **`finally`**!',
    answerMarkdown: [
      '- **`acquire()` (or `acquire(n)`):** **Blocks** until `n` permits are available or thread is interrupted (`InterruptedException`).',
      '- **`tryAcquire()` (or `tryAcquire(timeout, unit)`):** **Non-blocking** (or bounded wait). Returns **`true`** if permit(s) acquired, **`false`** otherwise.',
      '- **`release()` (or `release(n)`):** Returns `n` permits to the semaphore, waking waiting threads. Never blocks.',
    ].join('\n'),
    codeSnippet: `Semaphore sem = new Semaphore(2);

// 1. Non-blocking fast-fail:
if (!sem.tryAcquire()) {
    System.out.println("Busy - shedding load (HTTP 429)");
    return;
}
try {
    // 2. Work with permit...
} finally {
    sem.release(); // 3. Always return permit!
}

// Timed acquire (bounded wait):
if (sem.tryAcquire(500, TimeUnit.MILLISECONDS)) {
    try { doWork(); } finally { sem.release(); }
}`,
    rubric: [
      'Contrasts blocking acquire(), boolean/timed tryAcquire(), and non-blocking release()',
      'Mentions InterruptedException and finally block',
    ],
  }),
  q({
    questionId: 'CON-SEM-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a fair and unfair semaphore?',
    hint: '**`new Semaphore(permits, false)` (default, unfair)** allows **barging** for **higher throughput** (risking starvation). **`new Semaphore(permits, true)` (fair)** enforces **FIFO arrival order** (`hasQueuedPredecessors()`) — preventing starvation at lower throughput!',
    mentalModel:
      'Think of a coffee counter:\n- **Unfair (default, `fair = false`):** When a permit frees up, a brand-new arriving thread can **cut in front** of sleeping queued threads and grab it immediately! Why is this the default? **Huge throughput win** — the arriving thread is already hot on the CPU, avoiding an OS context switch to wake a parked thread. Downside: under heavy contention, waiting threads can **starve**.\n- **Fair (`fair = true`):** Strictly serves threads in **FIFO order** (checks `!hasQueuedPredecessors()` before acquiring). Prevents starvation, at the cost of extra context switching and lower peak throughput.\n\n**Subtle caveat:** Un-timed **`tryAcquire()`** (with **no timeout**) **ignores fairness** and can still barge even on a fair semaphore! Use `tryAcquire(0, TimeUnit.SECONDS)` if you need fairness honored.',
    answerMarkdown: [
      '- **Unfair (`new Semaphore(n)` / `false`, default):** Newly arriving threads may **barge** ahead of queued threads. **Higher throughput**, possible **starvation**.',
      '- **Fair (`new Semaphore(n, true)`):** Permits granted strictly in **FIFO arrival order**. **Prevents starvation**, slightly **lower throughput** due to context switches.',
      '- **JDK gotcha:** No-arg **`tryAcquire()`** does **NOT** honor fairness! Use **`tryAcquire(0, TimeUnit.SECONDS)`** to respect FIFO ordering.',
    ].join('\n'),
    codeSnippet: `// Unfair (default): newly arriving thread may BARGE ahead of sleeping waiters
// -> Higher throughput, but waiters can starve under heavy contention
Semaphore unfair = new Semaphore(2);        // same as new Semaphore(2, false)

// Fair: strictly FIFO order (checks !hasQueuedPredecessors())
// -> Prevents starvation, slightly lower throughput due to extra context switches
Semaphore fair = new Semaphore(2, true);

// CLASSIC JDK TRAP — no-arg tryAcquire() IGNORES fairness even on a fair semaphore!
boolean barged = fair.tryAcquire();                    // Can jump the queue!
boolean strict = fair.tryAcquire(0, TimeUnit.SECONDS); // HONORS FIFO fairness!
if (strict) {
    try {
        doWork();
    } finally {
        fair.release();
    }
}`,
    rubric: [
      'Contrasts barging/throughput vs FIFO/anti-starvation',
      'Notes default is unfair (false)',
      'Bonus: notes no-arg tryAcquire() ignores fairness',
    ],
  }),
  q({
    questionId: 'CON-SEM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Semaphore(1) and a binary semaphore?',
    hint: '**Trick / clarity question!** In Java, **`new Semaphore(1)` IS a binary semaphore** — except watch out for **one subtle trap**: calling `release()` without `acquire()` pushes permits to **`2, 3, ...`**, turning it into a **counting** semaphore!',
    mentalModel:
      'Conceptually, a **binary semaphore** is a semaphore that holds only **0 or 1** permit (used for mutual exclusion or signaling). Java does **not** have a separate `BinarySemaphore` class — so **`new Semaphore(1)`** is how you create one! The classic interview catch is that Java’s `Semaphore(1)` does **NOT enforce an upper bound of `1`**: if a buggy code path calls `release()` twice (or releases without acquiring), `availablePermits()` silently jumps to **`2`**, breaking mutual exclusion! That’s why **`synchronized` or `ReentrantLock`** is much safer for strict mutual exclusion.',
    answerMarkdown: [
      '- **`new Semaphore(1)` IS Java’s binary semaphore** (there is no separate `BinarySemaphore` class in `java.util.concurrent`).',
      '- **Key pitfall:** Unlike a textbook binary semaphore (clamped to `0` or `1`), Java’s `Semaphore(1)` **can exceed 1** if `release()` is called more times than `acquire()` — silently breaking mutual exclusion!',
      '- **Recommendation:** Use **`ReentrantLock`** or **`synchronized`** for true mutual exclusion; use `Semaphore` for permit counting and cross-thread signaling.',
    ].join('\n'),
    codeSnippet: `// Java has NO BinarySemaphore class — you create one with Semaphore(1):
Semaphore binary = new Semaphore(1);
System.out.println("Initial permits: " + binary.availablePermits()); // 1

// Normal usage: 1 -> 0 -> 1
binary.acquire();
try {
    System.out.println("Inside critical section, left=" + binary.availablePermits()); // 0
} finally {
    binary.release();
}

// PITFALL: Java does NOT cap Semaphore(1) at 1!
// An accidental extra release() silently breaks mutual exclusion:
binary.release();
System.out.println("After extra release: " + binary.availablePermits()); // 2!
// Now TWO threads can enter the critical section simultaneously!
// -> Use synchronized or ReentrantLock for strict mutual exclusion.`,
    rubric: [
      'Clarifies Semaphore(1) is how Java creates a binary semaphore',
      'Calls out unbounded permit growth on extra release()',
      'Recommends ReentrantLock/synchronized for mutual exclusion',
    ],
  }),
  q({
    questionId: 'CON-SEM-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can a thread release a semaphore permit without acquiring it first? How is this different from ReentrantLock?',
    hint: '**YES!** `Semaphore` has **NO thread ownership** — any thread can call `release()` anytime, **even increasing permits above the initial value**! In contrast, `ReentrantLock.unlock()` by a non-owner throws **`IllegalMonitorStateException`**!',
    mentalModel:
      'Because a `Semaphore` is just an **unowned atomic counter**, **any thread** can call `release()` even if it never called `acquire()`. This is actually a **feature** for producer-consumer / signaling patterns (e.g., `new Semaphore(0)` where Thread B calls `release()` to signal Thread A that work is ready!) — **but a dangerous bug** for resource pools if you accidentally call `release()` twice inside a `finally` block (corrupting your concurrency limit!). Contrast that with **`ReentrantLock`**, which strictly enforces ownership and immediately throws **`IllegalMonitorStateException`** if a non-owner tries to `unlock()`.',
    answerMarkdown: [
      '- **Yes.** `Semaphore` does **not** track which thread acquired a permit — any thread can call `release()`.',
      '- **Consequence:** Permits can **silently grow beyond** the initial count (e.g., `new Semaphore(0)` + `release()` = `1` permit!).',
      '- **Contrast with `ReentrantLock`:** Strictly owner-bound. Calling `unlock()` from a thread that does not hold the lock throws **`IllegalMonitorStateException`**.',
    ].join('\n'),
    codeSnippet: `// Cross-thread signaling (VALID with Semaphore, IMPOSSIBLE with ReentrantLock!):
Semaphore signal = new Semaphore(0); // Starts with 0 permits!

Thread waiter = new Thread(() -> {
    try {
        signal.acquire(); // Blocks until notifier releases!
        System.out.println("Waiter unblocked!");
    } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});
Thread notifier = new Thread(() -> {
    sleep(100);
    signal.release(); // Thread never called acquire(), STILL valid!
});
waiter.start(); notifier.start();`,
    rubric: [
      'Answers Yes and explains lack of thread ownership',
      'Explains permit count can exceed initial value',
      'Contrasts with ReentrantLock throwing IllegalMonitorStateException',
    ],
  }),
  q({
    questionId: 'CON-SEM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when a thread calls acquire() but no permits are available?',
    hint: 'The thread **blocks in the `WAITING` state** inside AQS’s wait queue (on Java 21 virtual threads, it **unmounts cleanly**!) until another thread calls `release()` OR the thread is interrupted (`InterruptedException`).',
    mentalModel:
      'When `availablePermits() == 0` and a thread calls **`acquire()`**:\n1. The thread enters the **`WAITING`** state (via `LockSupport.park()`) inside the semaphore’s internal AQS FIFO queue — consuming **zero CPU** (no busy-waiting!).\n2. If it’s a **Java 21 virtual thread**, it **unmounts** from its carrier thread cleanly.\n3. It wakes up only when **another thread calls `release()`** (and this thread gets the permit) **OR** when another thread calls **`interrupt()`** on it (throwing **`InterruptedException`** without taking a permit!).',
    answerMarkdown: [
      '- The calling thread **blocks** in the **`WAITING`** state (zero CPU spin) inside the AQS wait queue.',
      '- On **virtual threads (Java 21)**, waiting on `acquire()` **unmounts** cleanly without pinning the carrier.',
      '- Wakes up when: (1) another thread calls `release()` and grants it a permit, or (2) the thread is **interrupted** (`InterruptedException`).',
    ].join('\n'),
    codeSnippet: `Semaphore sem = new Semaphore(0); // 0 permits available!

Thread waiter = new Thread(() -> {
    try {
        System.out.println("Waiter calling acquire()...");
        sem.acquire(); // Enters WAITING state (zero CPU spin; unmounts if virtual thread!)
        System.out.println("Waiter acquired permit!");
    } catch (InterruptedException e) {
        // Woken by interrupt() — NO permit was taken, so do NOT call release()!
        Thread.currentThread().interrupt();
        System.out.println("Waiter interrupted while waiting");
    }
}, "waiter");

waiter.start();
Thread.sleep(50);
System.out.println("State while blocked: " + waiter.getState()); // WAITING
waiter.interrupt(); // Wakes waiter with InterruptedException`,
    rubric: [
      'States thread enters WAITING state (no busy-wait)',
      'Explains wake-up via release() or InterruptedException',
    ],
  }),
  q({
    questionId: 'CON-SEM-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between availablePermits() and drainPermits()?',
    hint: '**`availablePermits()`** is a **read-only snapshot** (leaves permits untouched). **`drainPermits()`** **atomically takes ALL remaining permits and resets the count to `0`**, returning how many it grabbed!',
    mentalModel:
      'Both tell you how many permits are free right now, **with one huge difference**:\n- **`availablePermits()`:** Strictly **informational/monitoring** (e.g., for metrics/logging). Never rely on `if (availablePermits() > 0) acquire()` — that’s a classic **check-then-act race condition**!\n- **`drainPermits()`:** **Atomically acquires and consumes every currently available permit** in one shot, setting the count to `0`, and returns how many permits it drained (useful for resetting/flushing a semaphore or grabbing a variable batch of permits!).',
    answerMarkdown: [
      '- **`availablePermits()`:** Returns the current estimate of free permits **without modifying** the semaphore. Best for debugging/metrics (non-atomic check-then-act if used for decisions).',
      '- **`drainPermits()`:** **Atomically acquires and returns ALL** currently available permits, immediately setting `availablePermits()` to **`0`**. Does not block (returns `0` if none available).',
    ].join('\n'),
    codeSnippet: `Semaphore sem = new Semaphore(5);

// 1. availablePermits(): READ-ONLY snapshot (does NOT modify count)
System.out.println("Snapshot 1: " + sem.availablePermits()); // 5
System.out.println("Snapshot 2: " + sem.availablePermits()); // 5 (still 5!)

// WARNING: check-then-act race condition!
// if (sem.availablePermits() > 0) { sem.acquire(); } // Another thread may steal it between lines!

// 2. drainPermits(): ATOMICALLY consumes ALL currently available permits -> sets to 0
int drained = sem.drainPermits();
System.out.println("Drained: " + drained);                 // 5
System.out.println("Left:    " + sem.availablePermits());  // 0

// Non-blocking: calling again when 0 simply returns 0
System.out.println("Second drain: " + sem.drainPermits()); // 0`,
    rubric: [
      'Contrasts read-only snapshot vs atomic consumption to 0',
      'Warns against check-then-act race with availablePermits()',
    ],
  }),
  q({
    questionId: 'CON-SEM-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Semaphore help control access to limited resources in a multithreaded application?',
    hint: 'It **caps maximum concurrent access at `N`** (matching the actual capacity of the resource) while letting excess threads **wait cleanly** or **fail fast** via `tryAcquire()`!',
    mentalModel:
      'Whenever a resource has a hard capacity `N` — say **10 DB connections**, **5 license seats**, or **4 GPU slots** — wrapping access with `new Semaphore(N, true)` guarantees **at most `N` threads touch the resource concurrently**, regardless of whether 50 or 50,000 threads arrive! You pair it with `acquire()` (queue excess callers) or `tryAcquire(timeout, unit)` (load-shed excess callers with HTTP 429/503) and always `release()` in **`finally`**.',
    answerMarkdown: [
      '- Initializes permits equal to resource capacity (`new Semaphore(capacity, fair)`).',
      '- Each thread acquires a permit **before** using the resource and releases it in a **`finally` block**.',
      '- Excess threads **block without spinning** (or fail fast with `tryAcquire(timeout, unit)`), preventing overload and thrashing.',
    ].join('\n'),
    codeSnippet: `public class ApiRateLimiter {
    private final Semaphore concurrencyCap = new Semaphore(10, true);

    public String callPartnerApi(String payload) throws InterruptedException {
        if (!concurrencyCap.tryAcquire(500, TimeUnit.MILLISECONDS)) {
            throw new IllegalStateException("Rate limit busy - try again (429)");
        }
        try {
            return sendHttpRequest(payload); // Max 10 in flight simultaneously!
        } finally {
            concurrencyCap.release();
        }
    }
}`,
    rubric: [
      'Explains permit count matched to resource capacity',
      'Shows acquire/tryAcquire + try-finally release pattern',
    ],
  }),
  q({
    questionId: 'CON-SEM-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application has a database connection pool with only 10 available connections, but 100 threads need database access simultaneously. How would you use Semaphore to limit concurrent access?',
    hint: 'Initialize **`new Semaphore(10, true)`**, call **`tryAcquire(timeout, unit)`** (NOT bare `acquire()` in production!), and **always `release()` in `finally`** — only **10 threads** touch the pool at once while the other 90 wait cleanly (or fail fast)!',
    mentalModel:
      'Create a **`Semaphore(10, true)`** (fair so no thread starves waiting for a DB connection!). Every thread acquires a permit **before** borrowing a connection and releases it in a **`finally` block** after returning the connection. Two production-grade details interviewers love:\n1. Use **`tryAcquire(2, TimeUnit.SECONDS)`** instead of indefinite `acquire()` so an outage fails fast with HTTP `503` instead of piling up hung threads.\n2. Notice that modern pools like **HikariCP already manage this internally** — so mention you’d use `Semaphore` specifically when building a custom pool, gating non-Hikari resources, or putting an upper bound in front of **Java 21 virtual threads**!',
    answerMarkdown: [
      '- Create **`new Semaphore(10, true)`** matching the 10 DB connections.',
      '- Call **`tryAcquire(timeout, unit)`** to avoid indefinite waiting during spikes.',
      '- Borrow/use the connection inside `try`, and **always call `release()` inside `finally`**.',
      '- Ensure you **do NOT call `release()`** if `tryAcquire()` returned `false` or threw `InterruptedException`!',
    ].join('\n'),
    codeSnippet: `private final Semaphore dbGate = new Semaphore(10, true);

public Result query(String sql) throws InterruptedException {
    if (!dbGate.tryAcquire(2, TimeUnit.SECONDS)) {
        throw new ServiceUnavailableException("DB pool saturated (503)");
    }
    try {
        try (Connection conn = dataSource.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            return mapResult(ps.executeQuery());
        }
    } finally {
        dbGate.release(); // Only called when tryAcquire() returned true!
    }
}`,
    rubric: [
      'Initializes Semaphore(10, true)',
      'Places acquire() OUTSIDE try block so release() only runs if acquired',
      'Uses timed tryAcquire for fail-fast protection',
    ],
  }),
  q({
    questionId: 'CON-SEM-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A thread acquires a semaphore permit and encounters an exception before releasing it. What problem can occur, and how would you prevent it?',
    hint: '**Permit leak!** The semaphore permanently loses 1 permit — if this happens `N` times, **`availablePermits()` hits `0` and the entire app deadlocks forever!** Fix: put `acquire()` **before `try`** and `release()` **inside `finally`**!',
    mentalModel:
      'A **permit leak** is one of the sneakiest production outages in Java: every time an exception skips `release()`, your `Semaphore(10)` silently shrinks to `9`, then `8`, … then **`0`**, and every future request hangs forever! **Prevent it with 2 strict rules:**\n1. Call **`semaphore.acquire()` *before* entering `try`**, and put **`semaphore.release()` in `finally`** (if `acquire()` itself throws `InterruptedException`, you never got a permit, so you must *NOT* accidentally release one!).\n2. Better yet, wrap it in a tiny **`AutoCloseable` helper** (so `try (var permit = limiter.open())` makes leaks literally impossible!).',
    answerMarkdown: [
      '- **Problem — Permit leak:** Permanently reduces capacity. Repeated leaks reduce permits to **`0`**, causing all future threads to **block forever (hang/deadlock)**.',
      '- **Prevention 1:** Always place `acquire()` **immediately BEFORE** `try { ... } finally { sem.release(); }` (never put `acquire()` *inside* `try`, or an `InterruptedException` causes an extra bogus `release()`!).',
      '- **Prevention 2:** Wrap acquire/release in an **`AutoCloseable`** guard for `try`-with-resources.',
    ].join('\n'),
    codeSnippet: `// WITHOUT try-finally: exception leaks permit permanently -> eventual hang!
sem.acquire();
riskyOperation(); // throws RuntimeException!
sem.release();    // NEVER REACHED! Permit leaked forever!

// WITH try-finally (acquire OUTSIDE try!):
sem.acquire();    // If InterruptedException thrown here, finally does NOT run!
try {
    riskyOperation();
} finally {
    sem.release(); // GUARANTEED to return the exact permit acquired!
}`,
    rubric: [
      'Identifies permit leak leading to permanent hang when permits hit 0',
      'Places acquire() OUTSIDE try block and release() inside finally',
    ],
  }),
  q({
    questionId: 'CON-SEM-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You initialize a semaphore with three permits. Five threads simultaneously call acquire(). What happens to each thread?',
    hint: '**3 threads** succeed immediately (`permits: 3 → 0`) and run concurrently. The other **2 threads block in `WAITING`** until one of the first 3 calls `release()`!',
    mentalModel:
      'Trace it step by step:\n- **First 3 threads** to win the CAS decrement take the 3 permits (`3 → 2 → 1 → 0`) and enter the critical section **concurrently**.\n- **Remaining 2 threads** see `0` permits left and enter the **`WAITING`** state inside AQS’s wait queue.\n- As soon as **one** running thread calls `release()`, **one** waiting thread wakes up and enters (in FIFO order if `fair = true`; potentially letting a newcomer barge if `fair = false`).\n- When the **second** finishes and releases, the **fifth** thread enters.',
    answerMarkdown: [
      '- **3 threads** immediately acquire permits (`availablePermits()` drops from `3` to **`0`**) and execute concurrently.',
      '- **2 threads** block in the **`WAITING`** state (zero CPU spin) until permits are released.',
      '- Each `release()` wakes **1 waiting thread** (FIFO if `fair = true`).',
    ].join('\n'),
    codeSnippet: `Semaphore sem = new Semaphore(3, true); // 3 permits, FIFO order

// Launch 5 threads all calling sem.acquire() at the same time:
for (int i = 1; i <= 5; i++) {
    int id = i;
    new Thread(() -> {
        try {
            sem.acquire(); // First 3 pass immediately; last 2 park in WAITING
            System.out.println("T" + id + " running (left=" + sem.availablePermits() + ")");
            Thread.sleep(200);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            sem.release(); // Wakes 1 queued thread (T4, then T5)
        }
    }).start();
}
// Timeline:
// t=0ms:   T1, T2, T3 RUNNING  | T4, T5 WAITING (availablePermits=0)
// t=200ms: T1 releases -> T4 wakes; T2 releases -> T5 wakes
// t=400ms: All 5 finished      | availablePermits=3`,
    rubric: [
      'States 3 proceed immediately and 2 block in WAITING',
      'Explains release() wakes waiting threads one by one',
    ],
  }),
  q({
    questionId: 'CON-SEM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to allow only one thread at a time to access a critical section using Semaphore. How would you implement this, and how does it compare with synchronized?',
    hint: 'Use **`new Semaphore(1)`** with `acquire()` + `try/finally release()` — **but explain clearly why `synchronized` / `ReentrantLock` is usually better** (reentrancy, ownership, compiler-guaranteed unlock, no permit-inflation bug)!',
    mentalModel:
      'You *can* implement mutual exclusion with **`new Semaphore(1)`**, wrapping the critical section in `acquire()` / `try { ... } finally { release(); }`. However, in interviews always call out the **3 reasons `synchronized` (or `ReentrantLock`) is preferred for pure mutual exclusion**:\n1. **Auto-release & ownership:** `synchronized` automatically releases on exception and prevents another thread from unlocking it.\n2. **Reentrancy:** Calling another guarded method from the same thread works with `synchronized`, **but self-deadlocks with `Semaphore(1)`**!\n3. **Permit safety:** An accidental extra `release()` on `Semaphore(1)` bumps permits to `2`, silently breaking mutual exclusion.\n\n(Where `Semaphore(1)` *does* shine: when you want **fairness**, **interruptible acquire**, **non-blocking `tryAcquire()`**, or **cross-thread release** — though `ReentrantLock` covers the first three even more safely!)',
    answerMarkdown: [
      '- **Implementation:** `new Semaphore(1, true)` with `acquire()` before `try` and `release()` inside `finally`.',
      '- **Comparison with `synchronized`:**',
      '  - `synchronized` is **reentrant**, **owner-checked**, and **auto-released** by JVM bytecode (`monitorexit`).',
      '  - `Semaphore(1)` is **NOT reentrant**, has **no owner**, and can silently exceed `1` permit if over-released.',
      '  - `Semaphore(1)` adds interruptibility, `tryAcquire(timeout)`, fairness, and cross-thread release.',
    ].join('\n'),
    codeSnippet: `// Option A: Mutual exclusion using Semaphore(1)
// Works, BUT NOT reentrant, NO owner check, and extra release() silently allows 2 threads!
private final Semaphore mutex = new Semaphore(1, true);

public void updateWithSemaphore() throws InterruptedException {
    mutex.acquire(); // OUTSIDE try — if interrupted, we never got a permit!
    try {
        // Only 1 thread at a time (DO NOT call another method that acquires mutex -> self-deadlock!)
        mutateSharedState();
    } finally {
        mutex.release();
    }
}

// Option B: Preferred for pure mutual exclusion (reentrant + owner-checked + auto-unlock!)
public synchronized void updateWithSynchronized() {
    mutateSharedState();
}`,
    rubric: [
      'Shows correct Semaphore(1) + try/finally implementation',
      'Contrasts reentrancy, ownership, auto-release, and over-release risk vs synchronized',
    ],
  }),
  q({
    questionId: 'CON-SEM-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application experiences starvation because some threads wait too long for semaphore permits. How would you configure and troubleshoot the semaphore to improve fairness?',
    hint: 'Enable **`new Semaphore(permits, true)`** (FIFO fairness), **audit no-arg `tryAcquire()`** (it bypasses fairness!), **instrument wait time & `getQueueLength()`**, and **reduce hold duration** so permits turn over quickly!',
    mentalModel:
      'When threads wait abnormally long for a semaphore, troubleshoot systematically:\n1. **Turn on FIFO fairness:** Switch `new Semaphore(N)` → **`new Semaphore(N, true)`** so newly arriving threads cannot continuously barge ahead of older waiters.\n2. **Check for the sneaky `tryAcquire()` bypass:** Remember no-arg `tryAcquire()` ignores fairness even when `fair = true`! Replace it with **`tryAcquire(0, TimeUnit.SECONDS)`** if strict FIFO matters.\n3. **Measure metrics:** Log **`sem.getQueueLength()`**, **`sem.availablePermits()`**, and **permit wait duration** (`startWait` → `acquired`) plus **hold duration** (`acquired` → `released`).\n4. **Shrink hold times & detect leaks:** Keep slow unrelated work (logging, JSON formatting) *outside* the permit section, add **timeouts** on external I/O inside the permit, and inspect thread dumps (`jstack`) for leaked or stalled permit holders.',
    answerMarkdown: [
      '- **1. Enable fairness:** `new Semaphore(permits, true)` to enforce FIFO ordering and stop barging.',
      '- **2. Fix `tryAcquire()` bypass:** Use `tryAcquire(timeout, unit)` (even `0`!) instead of no-arg `tryAcquire()` so fairness is respected.',
      '- **3. Instrument & diagnose:** Track `getQueueLength()`, `hasQueuedThreads()`, permit **wait time**, and permit **hold time**; take thread dumps if `availablePermits()` stays `0`.',
      '- **4. Shrink critical sections:** Do only the scarce-resource call while holding the permit; verify zero permit leaks (`finally`).',
    ].join('\n'),
    codeSnippet: `Semaphore fairGate = new Semaphore(5, true); // Enforce FIFO fairness

long waitStart = System.nanoTime();
// Use timed tryAcquire so FIFO fairness IS honored!
if (!fairGate.tryAcquire(1, TimeUnit.SECONDS)) {
    System.err.printf("Timeout! queueLen=%d, available=%d%n",
        fairGate.getQueueLength(), fairGate.availablePermits());
    throw new ServiceBusyException("Too many waiters");
}
long waitMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - waitStart);
long holdStart = System.nanoTime();
try {
    useLimitedResource(); // Keep hold duration as short as possible!
} finally {
    fairGate.release();
    long holdMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - holdStart);
    if (waitMs > 500 || holdMs > 500) {
        System.out.printf("Slow permit: wait=%dms, hold=%dms, qLen=%d%n",
            waitMs, holdMs, fairGate.getQueueLength());
    }
}`,
    rubric: [
      'Switches to fair semaphore (fair=true)',
      'Notes no-arg tryAcquire() bypasses fairness',
      'Instruments wait time, hold time, and getQueueLength()',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-SEM-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A Semaphore is created with new Semaphore(2). One thread calls release() three times WITHOUT ever calling acquire(). What does availablePermits() return?',
    hint: 'Does Java cap `Semaphore` permits at the initial constructor count?',
    mentalModel:
      'No! `Semaphore` has no upper bound and no thread ownership — `availablePermits()` simply becomes `2 + 3 = 5`!',
    answerMarkdown: 'Permits are **not** capped at the initial count, so `availablePermits()` returns **`5`**.',
    options: [
      { id: 'A', text: '2 (capped at initial count)' },
      { id: 'B', text: '5' },
      { id: 'C', text: 'Throws IllegalMonitorStateException' },
      { id: 'D', text: 'Throws IllegalStateException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Semaphore permits are uncapped and unowned'],
    tags: ['Concurrency', 'Semaphore', 'MCQ'],
  }),
  q({
    questionId: 'CON-SEM-017',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if the SAME thread calls sem.acquire() twice in a row on new Semaphore(1) without releasing in between?',
    hint: 'Is `Semaphore` reentrant like `ReentrantLock`?',
    mentalModel:
      '**`Semaphore` is NOT reentrant!** The first `acquire()` drops permits `1 → 0`; the second `acquire()` blocks forever waiting for itself to call `release()` — **self-deadlock!**',
    answerMarkdown: 'Because `Semaphore` is **not reentrant**, the thread **blocks forever (self-deadlocks)** on the second `acquire()`.',
    options: [
      { id: 'A', text: 'Succeeds and increments a hold count to 2' },
      { id: 'B', text: 'Throws IllegalMonitorStateException' },
      { id: 'C', text: 'Blocks forever (self-deadlock)' },
      { id: 'D', text: 'Automatically releases the first permit' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Semaphore is non-reentrant'],
    tags: ['Concurrency', 'Semaphore', 'MCQ'],
  }),
  q({
    questionId: 'CON-SEM-018',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'On a fair semaphore created with new Semaphore(2, true), which method can STILL barge ahead of queued waiting threads?',
    hint: 'Check the JDK Javadoc for `tryAcquire()` vs `tryAcquire(timeout, unit)`!',
    mentalModel:
      'No-argument **`tryAcquire()`** deliberately **ignores the fairness setting** and may acquire a permit immediately even when other threads are waiting in the FIFO queue! Use **`tryAcquire(0, TimeUnit.SECONDS)`** to honor fairness.',
    answerMarkdown: 'No-arg **`tryAcquire()`** does **not** honor fairness and may barge ahead of waiting threads.',
    options: [
      { id: 'A', text: 'acquire()' },
      { id: 'B', text: 'tryAcquire()' },
      { id: 'C', text: 'tryAcquire(0, TimeUnit.SECONDS)' },
      { id: 'D', text: 'acquireUninterruptibly()' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows no-arg tryAcquire() ignores FIFO fairness'],
    tags: ['Concurrency', 'Semaphore', 'Fairness', 'MCQ'],
  }),
  q({
    questionId: 'CON-SEM-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does sem.drainPermits() do when a semaphore currently has 4 available permits?',
    hint: 'Does it only read `4`, or does it also consume them?',
    mentalModel:
      '**`drainPermits()`** atomically acquires **all currently available permits**, returning **`4`** and leaving `availablePermits() == 0`.',
    answerMarkdown: '`drainPermits()` returns **`4`** and atomically sets `availablePermits()` to **`0`**.',
    options: [
      { id: 'A', text: 'Returns 4 and leaves 4 available' },
      { id: 'B', text: 'Returns 4 and sets available permits to 0' },
      { id: 'C', text: 'Blocks until all 4 permits are released by other threads' },
      { id: 'D', text: 'Resets the semaphore to its initial permit count' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows drainPermits() consumes all available permits atomically'],
    tags: ['Concurrency', 'Semaphore', 'MCQ'],
  }),
];
