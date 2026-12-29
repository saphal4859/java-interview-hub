import type { Question } from '../types.js';

const TS = '2026-12-29T18:15:00.000Z';
const BATCH = 'CON-CDL-14';
const CONCEPT = 'concurrency.synchronizers.countdownlatch';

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
    tags: ['Concurrency', 'CountDownLatch', 'Synchronizers', 'AQS'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const COUNT_DOWN_LATCH_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-CDL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is CountDownLatch in Java, and why is it used in multithreaded programming?',
    hint: 'A **one-shot countdown gate** (`java.util.concurrent.CountDownLatch`) that lets **one or more threads wait** until a set of **`N` events/tasks** completed in other threads reaches **zero**!',
    mentalModel:
      'Think of a **rocket launch checklist** with 5 systems (fuel, radar, avionics, weather, range): the launch controller (`main` thread) calls **`latch.await()`** and stays parked until every single team checks off its item (**`latch.countDown()`**). The moment the counter hits **`0`**, the gate swings open permanently and all waiting threads proceed! Unlike `Thread.join()`, `CountDownLatch` works cleanly with **thread pools (`ExecutorService`)** where you don’t hold direct `Thread` references, and it lets you wait for *events* rather than thread termination.',
    answerMarkdown: [
      '- **`CountDownLatch`** (`java.util.concurrent`) is a **one-time synchronization aid** initialized with a positive count `N`.',
      '- Threads calling **`await()`** block until other threads call **`countDown()`** `N` times and the count reaches **`0`**.',
      '- **Common uses:** Waiting for startup checks (DB/cache/broker), coordinating parallel worker fan-in, or triggering a **simultaneous starting gun** (`new CountDownLatch(1)`) in concurrency stress tests!',
    ].join('\n'),
    codeSnippet: `CountDownLatch ready = new CountDownLatch(3);

for (String service : List.of("DB", "Redis", "Kafka")) {
    pool.execute(() -> {
        try {
            initService(service);
        } finally {
            ready.countDown(); // Decrement 3 -> 2 -> 1 -> 0
        }
    });
}

ready.await(); // Blocks main until all 3 finish!
System.out.println("All services ready — starting HTTP server!");`,
    rubric: [
      'Defines CountDownLatch as one-shot countdown gate',
      'Explains await() + countDown() coordination',
      'Gives real-world startup/fan-in/starting-gun examples',
    ],
  }),
  q({
    questionId: 'CON-CDL-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does CountDownLatch work internally?',
    hint: 'Built on **AQS (`AbstractQueuedSynchronizer`) in *shared mode***! The countdown value is stored in AQS’s **`volatile int state`**, decremented atomically via **CAS (`compareAndSetState`)** — and when `state == 0`, AQS unparks **all** waiting threads in the FIFO wait queue!',
    mentalModel:
      'Just like `Semaphore`, `CountDownLatch` has a tiny inner class `Sync extends AbstractQueuedSynchronizer`:\n- **Constructor:** Sets AQS `state = count`.\n- **`await()`:** Calls `acquireSharedInterruptibly(1)`. Its `tryAcquireShared()` simply checks **`getState() == 0 ? 1 : -1`**. If `> 0`, the thread walks right through; if `< 0`, AQS parks the thread in the **FIFO CLH wait queue**.\n- **`countDown()`:** Calls `releaseShared(1)`. A loop reads `state`, returns `false` if already `0`, otherwise uses **CAS** to update `state → state - 1`. Only the **exact thread that transitions `state` from `1 → 0`** returns `true`, causing AQS to wake up **every single waiting thread** in a chain (`doReleaseShared`)!',
    answerMarkdown: [
      '- Uses **`AbstractQueuedSynchronizer` (AQS)** in **shared mode**.',
      '- `state` holds the remaining countdown (`volatile int`).',
      '- **`await()`** succeeds immediately when `state == 0`; otherwise parks the thread in AQS’s wait queue (zero CPU spin).',
      '- **`countDown()`** decrements `state` via a **lock-free CAS loop**. When `state` hits **`0`**, AQS unparks **all** waiting threads and establishes a **happens-before** edge!',
    ].join('\n'),
    codeSnippet: `// Mirror of JDK CountDownLatch.Sync internals:
protected int tryAcquireShared(int acquires) {
    return (getState() == 0) ? 1 : -1; // Open permanently once 0!
}

protected boolean tryReleaseShared(int releases) {
    for (;;) {
        int c = getState();
        if (c == 0) return false;       // Already zero — no-op!
        int nextc = c - 1;
        if (compareAndSetState(c, nextc)) {
            return nextc == 0;          // True ONLY for 1 -> 0 transition!
        }
    }
}`,
    rubric: [
      'Identifies AQS shared mode and volatile int state',
      'Explains CAS decrement loop and wake-all on 1->0 transition',
      'Mentions happens-before guarantee',
    ],
  }),
  q({
    questionId: 'CON-CDL-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of countDown() and await() methods?',
    hint: '**`countDown()`** **decrements** the count by `1` (never blocks!). **`await()`** **blocks** until the count reaches `0` (or times out / is interrupted).',
    mentalModel:
      'Think of a **finish line**:\n- **`countDown()`:** Called by **worker threads** when they finish a milestone. It atomically decrements the latch by `1` and **returns immediately** — it never blocks the worker! Calling it when the count is already `0` is a harmless no-op.\n- **`await()` (and `await(timeout, unit)`):** Called by **waiting threads** (often `main`). It parks the thread until `getCount() == 0`. Always prefer **`await(timeout, unit)`** in production so a stuck worker doesn’t hang your service forever!',
    answerMarkdown: [
      '- **`countDown()`:** Decrements the latch count by `1`. **Non-blocking**. If count is already `0`, does nothing. When count reaches `0`, all waiting threads are released.',
      '- **`await()`:** **Blocks** until the count reaches `0`, or throws `InterruptedException`.',
      '- **`await(long timeout, TimeUnit unit)`:** Blocks up to `timeout`; returns **`true`** if count reached `0`, **`false`** if timed out.',
    ].join('\n'),
    codeSnippet: `CountDownLatch latch = new CountDownLatch(2);

// Workers call countDown() when done -> NEVER blocks the worker!
pool.execute(() -> {
    try {
        loadUserCache();
    } finally {
        latch.countDown(); // 2 -> 1, returns immediately
    }
});
pool.execute(() -> {
    try {
        loadProductCatalog();
    } finally {
        latch.countDown(); // 1 -> 0, wakes all waiters!
    }
});

// Waiter calls await() -> BLOCKS until count reaches 0 or timeout expires
// Production habit: always use a bounded timeout!
boolean allDone = latch.await(5, TimeUnit.SECONDS);
if (allDone) {
    System.out.println("Both caches ready — serving traffic!");
} else {
    System.err.println("Timed out! Remaining tasks: " + latch.getCount());
}`,
    rubric: [
      'States countDown() is non-blocking and no-op at 0',
      'States await() blocks until 0 and notes timed await(timeout, unit) boolean return',
    ],
  }),
  q({
    questionId: 'CON-CDL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a thread call await() multiple times on the same CountDownLatch?',
    hint: '**YES!** Before count hits `0`, each call blocks until `0`. **Once count IS `0`, every subsequent `await()` returns immediately** (the latch stays open **forever**)!',
    mentalModel:
      'Yes, totally safe! Because `CountDownLatch` is a **one-shot latch** that stays permanently open once `state == 0`:\n- **If called multiple times *before* 0** (or by 10 different threads simultaneously): all callers block until `0`, and **all** wake up together when the latch opens.\n- **If called *after* 0:** `tryAcquireShared()` immediately sees `getState() == 0` and returns without blocking at all!\n\nIf you need threads to wait again on a **second round**, use **`CyclicBarrier`** or **`Phaser`** instead.',
    answerMarkdown: [
      '- **Yes.** Multiple calls to `await()` (by the same thread or many threads) are completely allowed.',
      '- While `count > 0`, callers block until the count hits `0`.',
      '- Once `count == 0`, the latch stays **permanently open** — every future `await()` returns **immediately**.',
    ].join('\n'),
    codeSnippet: `CountDownLatch latch = new CountDownLatch(1);

// Before countDown(): multiple threads calling await() ALL block together
// Main thread calls countDown() once -> state transitions 1 -> 0 (OPEN forever!)
latch.countDown();
System.out.println("Count is now: " + latch.getCount()); // 0

// After countDown() hits 0, EVERY subsequent await() returns immediately:
latch.await(); // Pass 1 -> returns in ~0 ns!
latch.await(); // Pass 2 -> returns in ~0 ns!
latch.await(); // Pass 3 -> still OPEN permanently!

// Extra countDown() calls when already 0 are harmless no-ops:
latch.countDown();
System.out.println("Still: " + latch.getCount()); // 0`,
    rubric: [
      'Confirms multiple await() calls are allowed',
      'Explains latch stays permanently open at 0',
    ],
  }),
  q({
    questionId: 'CON-CDL-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can the count of a CountDownLatch be increased after initialization?',
    hint: '**No!** `CountDownLatch` is strictly **one-shot and decrement-only** — there is no `reset()` or `increment()` method! Use **`Phaser`** if you need dynamic registration (`register()`) or **`CyclicBarrier`** for fixed-party reuse.',
    mentalModel:
      'No — once you pass `N` into `new CountDownLatch(N)`, that count can **only move downward toward `0`** and can **never be reset or increased**. If you discover mid-flight that you need more tasks to wait on, or need to reuse the barrier across multiple phases/rounds, switch to:\n- **`CyclicBarrier`:** Fixed party count, **reusable** across rounds (auto-resets when all parties arrive).\n- **`Phaser`:** **Dynamic** party count (`register()`, `bulkRegister()`, `arriveAndDeregister()`) + **multi-phase** reusable!',
    answerMarkdown: [
      '- **No.** `CountDownLatch` provides **no** method to reset or increase its count after construction.',
      '- It is strictly **one-time use** (`N → 0`).',
      '- **Alternatives:** **`CyclicBarrier`** (reusable fixed rounds) or **`Phaser`** (dynamic party count + multi-phase).',
    ].join('\n'),
    codeSnippet: `// CountDownLatch is strictly ONE-SHOT and decrement-only:
CountDownLatch latch = new CountDownLatch(3);
System.out.println("Start: " + latch.getCount()); // 3
latch.countDown(); // 2
latch.countDown(); // 1
latch.countDown(); // 0 (gate opens permanently!)
latch.countDown(); // Still 0 — no-op! There is NO reset() or countUp() method!

// Need to synchronize the same 3 workers across Round 1, Round 2, Round 3?
// -> Use CyclicBarrier(3) (auto-resets every round!)
CyclicBarrier reusable = new CyclicBarrier(3);

// Need to ADD/REMOVE threads dynamically at runtime across phases?
// -> Use Phaser (register() / arriveAndDeregister())!
Phaser dynamic = new Phaser(3);
dynamic.register(); // Now 4 parties!`,
    rubric: [
      'Answers No clearly',
      'Names CyclicBarrier (reusable) and Phaser (dynamic/multi-phase) alternatives',
    ],
  }),
  q({
    questionId: 'CON-CDL-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when the latch count reaches zero?',
    hint: '**All waiting threads are unparked immediately**, a **happens-before** memory visibility edge is established (every write before `countDown()` is visible after `await()`!), and the latch stays **permanently open**!',
    mentalModel:
      'Three awesome things happen the exact instant `state` hits `0`:\n1. **All blocked threads wake up:** Every thread parked in `await()` is released to proceed concurrently.\n2. **Memory visibility (JMM happens-before!):** Per the Java Memory Model, every action in a thread **before `countDown()`** *happens-before* actions after a successful **`await()`** returns — so shared results written by workers are guaranteed visible with **no extra `volatile` or `synchronized`**!\n3. **Permanent open gate:** All subsequent `await()` calls return immediately, and extra `countDown()` calls are harmless no-ops.',
    answerMarkdown: [
      '- **All threads blocked in `await()`** are immediately released.',
      '- **JMM happens-before guarantee:** Memory writes made before `countDown()` are guaranteed visible to threads returning from `await()`.',
      '- **Permanently open:** Future `await()` calls return instantly; extra `countDown()` calls do nothing.',
    ].join('\n'),
    codeSnippet: `// Happens-before guarantee: NO extra volatile or synchronized needed!
class ConfigHolder {
    String value; // Plain (non-volatile) field
}

ConfigHolder holder = new ConfigHolder();
CountDownLatch loaded = new CountDownLatch(1);

pool.execute(() -> {
    holder.value = "prod-config-v3"; // (1) Plain write happens-before countDown()
    loaded.countDown();              // (2) Count transitions 1 -> 0
});

loaded.await();                      // (3) Returning from await() establishes happens-before!
System.out.println(holder.value);    // (4) GUARANTEED to print "prod-config-v3"!
// Also: any future loaded.await() returns immediately, and extra countDown() is a no-op.`,
    rubric: [
      'Notes all waiting threads are released',
      'Notes permanent open state',
      'Bonus: mentions JMM happens-before guarantee',
    ],
  }),
  q({
    questionId: 'CON-CDL-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between CountDownLatch and Semaphore?',
    hint: '**`CountDownLatch`** = **one-shot event gate** (`N → 0`, *wait for N things to finish*, **cannot reuse/reset**). **`Semaphore`** = **reusable permit pool** (*allow at most N threads concurrently*, `acquire()` / `release()` **up and down**)!',
    mentalModel:
      'Easy visual analogy:\n- **`CountDownLatch` = Rocket Launch Countdown:** Counts **down only** from `N → 0`. Waiters pause until `0`; workers only call `countDown()`. **One-shot** — once opened, it stays open forever!\n- **`Semaphore` = Parking Garage Gate:** Permits go **down on `acquire()`** and **back up on `release()`**. **Reusable forever** — controls *how many threads* can use a limited resource at the same time!',
    answerMarkdown: [
      '| Feature | `CountDownLatch` | `Semaphore` |',
      '| --- | --- | --- |',
      '| **Purpose** | Wait until **`N` events complete** | Limit concurrent access to **`N` threads** |',
      '| **Counter direction** | **Down only** (`N → 0`) | **Down (`acquire`) & Up (`release`)** |',
      '| **Reusable?** | **No** (one-shot) | **Yes** (continuous reuse) |',
      '| **Wait condition** | Unblocks when count reaches **`0`** | Unblocks when permits **`> 0`** |',
      '| **Fairness option** | N/A | Supports `fair = true/false` |',
    ].join('\n'),
    codeSnippet: `// 1. CountDownLatch: wait for 3 init tasks to finish (DOWN only, ONE-SHOT)
CountDownLatch startup = new CountDownLatch(3);
// Worker:  try { init(); } finally { startup.countDown(); }  // 3 -> 2 -> 1 -> 0 (done forever)
// Main:    startup.await(10, TimeUnit.SECONDS);              // Waits until 0

// 2. Semaphore: allow MAX 3 concurrent DB callers (DOWN + UP, REUSABLE forever)
Semaphore dbLimit = new Semaphore(3, true);
// Caller:
// dbLimit.acquire();          // 3 -> 2 (blocks if 0 available)
// try {
//     runQuery();             // At most 3 threads here simultaneously
// } finally {
//     dbLimit.release();      // 2 -> 3 (slot returns for the next caller!)
// }`,
    rubric: [
      'Contrasts event countdown vs concurrent access permits',
      'Contrasts down-only/one-shot vs down+up/reusable',
    ],
  }),
  q({
    questionId: 'CON-CDL-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have five independent services that must finish initialization before your application starts. How would you use CountDownLatch to coordinate them?',
    hint: 'Create **`new CountDownLatch(5)`**, submit all 5 initializers to an `ExecutorService` with **`latch.countDown()` in `finally`**, and wait on **`latch.await(timeout, SECONDS)`** (plus track any failures in an `AtomicReference` / `ConcurrentLinkedQueue`)!',
    mentalModel:
      'Classic `CountDownLatch` startup barrier:\n1. Create **`new CountDownLatch(5)`**.\n2. Launch all 5 service initializers **in parallel** on an `ExecutorService` so startup takes **`max(T1..T5)`** instead of `T1 + T2 + T3 + T4 + T5`!\n3. Put **`latch.countDown()` inside a `finally` block** so even if one service crashes during init, the main thread doesn’t hang forever — it wakes up, inspects a thread-safe **`errors` queue**, and fails startup cleanly with a clear error message!\n4. Use **`latch.await(30, TimeUnit.SECONDS)`** with a bounded timeout.',
    answerMarkdown: [
      '- Initialize **`new CountDownLatch(5)`** and start all 5 service checks in parallel.',
      '- Record any exception in a **`ConcurrentLinkedQueue<Throwable>`** and **always call `countDown()` in `finally`**.',
      '- Use **`latch.await(30, TimeUnit.SECONDS)`** so a hung dependency fails startup loudly instead of hanging indefinitely.',
    ].join('\n'),
    codeSnippet: `List<String> services = List.of("Postgres", "Redis", "Kafka", "Elastic", "Auth");
CountDownLatch ready = new CountDownLatch(services.size());
Queue<Throwable> errors = new ConcurrentLinkedQueue<>();

try (ExecutorService pool = Executors.newFixedThreadPool(services.size())) {
    for (String svc : services) {
        pool.execute(() -> {
            try {
                initialize(svc);
            } catch (Throwable ex) {
                errors.add(ex);
            } finally {
                ready.countDown(); // ALWAYS runs, even on failure!
            }
        });
    }
    if (!ready.await(30, TimeUnit.SECONDS)) {
        throw new IllegalStateException("Startup timed out waiting for services");
    }
    if (!errors.isEmpty()) {
        throw new IllegalStateException("Startup failed: " + errors.size() + " errors");
    }
}
System.out.println("All 5 services initialized — app is LIVE!");`,
    rubric: [
      'Initializes CountDownLatch(5) and runs initializers in parallel',
      'Calls countDown() inside finally block',
      'Uses timed await() and captures worker errors',
    ],
  }),
  q({
    questionId: 'CON-CDL-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your main thread waits using await(), but one worker thread fails before calling countDown(). What happens, and how would you handle this situation?',
    hint: '**The count never reaches `0`, so `await()` blocks FOREVER (permanent hang)!** Prevent it with **2 mandatory defenses**: (1) **`countDown()` inside `finally`**, and (2) **timed `await(timeout, unit)`** (plus recording errors in a thread-safe queue/atomic ref)!',
    mentalModel:
      'If a worker throws an exception and skips `countDown()`, the latch stays stuck at `1` forever — and **`main` hangs indefinitely on `latch.await()`!** Fix it cleanly with belt-and-suspenders safety:\n1. **Always put `latch.countDown()` in a `finally` block** so exceptions never leak a countdown.\n2. **Always use `latch.await(timeout, TimeUnit.SECONDS)`** so even if a worker is genuinely hung on a dead socket or infinite loop, the main thread wakes up, logs/alerts, and fails fast instead of hanging forever.\n3. **Capture the failure** (`ConcurrentLinkedQueue<Throwable>`) so `main` knows a task *failed* rather than assuming it succeeded just because the latch hit `0`!',
    answerMarkdown: [
      '- **What happens:** The latch count stays **`>= 1`** permanently, so bare `latch.await()` **blocks forever** (hang).',
      '- **Fix 1 — `finally`:** Always invoke `countDown()` in a `finally` block.',
      '- **Fix 2 — Timed `await()`:** Use `await(timeout, unit)` and check the boolean return value.',
      '- **Fix 3 — Track errors:** Store worker exceptions in a thread-safe collection (or use `CompletableFuture.allOf()` if you want automatic exception propagation!).',
    ].join('\n'),
    codeSnippet: `// WITHOUT finally + timeout: hangs FOREVER if worker throws!
// pool.execute(() -> { riskyWork(); latch.countDown(); });
// latch.await(); // DEADLOCKED!

// WITH finally + timed await + error tracking:
Queue<Throwable> errors = new ConcurrentLinkedQueue<>();
pool.execute(() -> {
    try {
        riskyWork();
    } catch (Throwable ex) {
        errors.add(ex);
    } finally {
        latch.countDown(); // Always decrements!
    }
});

if (!latch.await(5, TimeUnit.SECONDS)) {
    throw new TimeoutException("Worker hung!");
}
if (!errors.isEmpty()) {
    throw new RuntimeException("Worker failed", errors.peek());
}`,
    rubric: [
      'Identifies permanent hang on await()',
      'Shows countDown() in finally block',
      'Uses timed await() and captures exception (plus notes CompletableFuture alternative)',
    ],
  }),
  q({
    questionId: 'CON-CDL-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to wait for multiple parallel API calls to complete before processing their combined results. How would you implement this using CountDownLatch?',
    hint: 'Use **`new CountDownLatch(apis.size())`**, store responses in a **thread-safe `ConcurrentHashMap`** (or `CopyOnWriteArrayList`), **`countDown()` in `finally`**, and **`await(timeout, SECONDS)`** — then mention why **`CompletableFuture.allOf()`** is often even cleaner in Java 8+!',
    mentalModel:
      'With `CountDownLatch`: create the latch with count = number of API calls, write each response into a thread-safe **`ConcurrentHashMap<String, String>`**, call `latch.countDown()` in `finally`, and block on `latch.await(5, TimeUnit.SECONDS)` before aggregating the map (remember: `await()` returning gives you a **JMM happens-before** edge, guaranteeing all writes are visible!). **Bonus senior note:** In modern Java, **`CompletableFuture.allOf()`** is usually preferred for API fan-out/fan-in because it is **non-blocking**, carries **typed return values** directly, and propagates **exceptions** natively without manual `ConcurrentHashMap` plumbing!',
    answerMarkdown: [
      '- Create **`CountDownLatch(calls.size())`** + thread-safe **`ConcurrentHashMap`** for responses.',
      '- Execute each API call in an `ExecutorService`; store result and call **`countDown()` in `finally`**.',
      '- Call **`latch.await(timeout, TimeUnit.SECONDS)`**, then combine all results from the map.',
      '- **Modern alternative:** **`CompletableFuture.allOf()`** (non-blocking, native return values & error handling).',
    ].join('\n'),
    codeSnippet: `List<String> services = List.of("pricing", "inventory", "shipping");
CountDownLatch done = new CountDownLatch(services.size());
ConcurrentHashMap<String, String> responses = new ConcurrentHashMap<>();

try (ExecutorService pool = Executors.newFixedThreadPool(services.size())) {
    for (String svc : services) {
        pool.execute(() -> {
            try {
                responses.put(svc, callApi(svc));
            } catch (Exception ex) {
                responses.put(svc, "FALLBACK:" + ex.getMessage());
            } finally {
                done.countDown();
            }
        });
    }
    if (!done.await(3, TimeUnit.SECONDS)) {
        System.err.println("Partial responses (timed out): " + responses.keySet());
    }
}
System.out.println("Combined: " + responses);`,
    rubric: [
      'Uses thread-safe result container + finally countDown() + timed await()',
      'Notes CompletableFuture.allOf() as modern alternative',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-CDL-011',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call latch.countDown() on a CountDownLatch whose count is already 0?',
    hint: 'Does it go negative, throw an exception, or stay at 0?',
    mentalModel:
      'In JDK `CountDownLatch.Sync.tryReleaseShared`, the very first line is **`if (c == 0) return false;`** — so calling `countDown()` at `0` is a completely harmless **no-op**!',
    answerMarkdown: 'It is a harmless **no-op**; the count stays at **`0`** and no exception is thrown.',
    options: [
      { id: 'A', text: 'The count becomes -1' },
      { id: 'B', text: 'Throws IllegalStateException' },
      { id: 'C', text: 'Does nothing (no-op); count remains 0' },
      { id: 'D', text: 'Resets the latch to its initial count' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows countDown() at 0 is a no-op'],
    tags: ['Concurrency', 'CountDownLatch', 'MCQ'],
  }),
  q({
    questionId: 'CON-CDL-012',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which synchronizer allows you to start 50 worker threads at the EXACT same instant for a concurrency stress test?',
    hint: 'A **starting gun** latch initialized to **`1`**!',
    mentalModel:
      'Create **`CountDownLatch startGate = new CountDownLatch(1)`**. All 50 worker threads call `startGate.await()` and wait at the starting line. When the test thread calls **`startGate.countDown()`**, all 50 threads burst forward simultaneously!',
    answerMarkdown: 'A **`CountDownLatch(1)`** acts as a reusable-free **starting gun** that releases all 50 waiting threads simultaneously.',
    options: [
      { id: 'A', text: 'Semaphore(1)' },
      { id: 'B', text: 'CountDownLatch(1)' },
      { id: 'C', text: 'ReentrantLock(true)' },
      { id: 'D', text: 'ThreadLocal<Integer>' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows CountDownLatch(1) starting-gun pattern'],
    tags: ['Concurrency', 'CountDownLatch', 'MCQ'],
  }),
  q({
    questionId: 'CON-CDL-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Can a CountDownLatch be reset to its initial count after reaching 0?',
    hint: 'Is `CountDownLatch` one-shot or reusable?',
    mentalModel:
      'No! `CountDownLatch` is strictly **one-shot**. For reusable barriers, use **`CyclicBarrier`** or **`Phaser`**.',
    answerMarkdown: '**No.** `CountDownLatch` cannot be reset — use `CyclicBarrier` or `Phaser` for reusable synchronization.',
    options: [
      { id: 'A', text: 'Yes, using latch.reset()' },
      { id: 'B', text: 'Yes, automatically when the last thread exits await()' },
      { id: 'C', text: 'No, it is strictly one-shot' },
      { id: 'D', text: 'Yes, by calling countUp()' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows CountDownLatch is one-shot'],
    tags: ['Concurrency', 'CountDownLatch', 'MCQ'],
  }),
  q({
    questionId: 'CON-CDL-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Does a thread calling latch.countDown() block until the count reaches 0?',
    hint: 'Only ONE of `await()` vs `countDown()` blocks!',
    mentalModel:
      '**`countDown()` never blocks** — it simply decrements the atomic counter and returns immediately. Only **`await()`** blocks waiting threads until the count reaches `0`.',
    answerMarkdown: '**No.** `countDown()` is non-blocking and returns immediately; only **`await()`** blocks.',
    options: [
      { id: 'A', text: 'Yes, just like CyclicBarrier.await()' },
      { id: 'B', text: 'No, countDown() returns immediately without blocking' },
      { id: 'C', text: 'Only when count > 1' },
      { id: 'D', text: 'Only if initialized in fair mode' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes non-blocking countDown() from blocking CyclicBarrier.await()'],
    tags: ['Concurrency', 'CountDownLatch', 'MCQ'],
  }),
];
