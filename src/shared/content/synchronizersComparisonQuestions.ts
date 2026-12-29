import type { Question } from '../types.js';

const TS = '2026-12-29T18:30:00.000Z';
const BATCH = 'CON-SYNC-19';
const CONCEPT = 'concurrency.synchronizers.countdownlatch-vs-cyclicbarrier-vs-semaphore-vs-phaser';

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
    tags: ['Concurrency', 'Synchronizers', 'CountDownLatch', 'CyclicBarrier', 'Semaphore', 'Phaser'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SYNCHRONIZERS_COMPARISON_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-SYNC-001',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the main differences between CountDownLatch, CyclicBarrier, Semaphore, and Phaser?',
    hint: 'Memorize the **1-line role** of each: **`CountDownLatch`** = *wait once for N events*; **`CyclicBarrier`** = *fixed peers wait for each other each round*; **`Semaphore`** = *cap concurrent access to N*; **`Phaser`** = *dynamic multi-phase barrier*!',
    mentalModel:
      'Whenever an interviewer asks you to compare all 4, hit them with this crisp **4-way mental map**:\n- **`CountDownLatch`:** **One-shot countdown gate** (`N → 0`). Waiters wait for `N` *events* to finish. Cannot reset or grow.\n- **`CyclicBarrier`:** **Reusable fixed-party rendezvous**. `N` *peer threads* wait for *each other* round after round, with an optional barrier action.\n- **`Semaphore`:** **Reusable permit limiter**. Limits *how many threads* can touch a scarce resource simultaneously (`acquire` ↓ / `release` ↑).\n- **`Phaser`:** **Dynamic multi-phase barrier**. Combines `CountDownLatch` + `CyclicBarrier` and adds runtime `register()` / `arriveAndDeregister()`, non-blocking `arrive()`, and `onAdvance()`.',
    answerMarkdown: [
      '| Feature | `CountDownLatch` | `CyclicBarrier` | `Semaphore` | `Phaser` |',
      '| --- | --- | --- | --- | --- |',
      '| **Core goal** | Wait for `N` events | Sync `N` peer threads | Limit concurrency to `N` | Dynamic multi-phase sync |',
      '| **Reusable?** | **No** (one-shot) | **Yes** (auto-reset) | **Yes** (acquire/release) | **Yes** (multi-phase) |',
      '| **Dynamic count?** | No | No | Permits can grow on `release()` | **Yes** (`register` / `deregister`) |',
      '| **Barrier action** | No | Optional `Runnable` | No | Override `onAdvance()` |',
      '| **Broken state** | No | **Yes** (`BrokenBarrierException`) | No | Terminates (`isTerminated()`) |',
      '| **Internals** | AQS (shared) | `ReentrantLock` + `Condition` | AQS (shared) | CAS 64-bit `state` + Treiber stack |',
    ].join('\n'),
    codeSnippet: `// Quick 1-line mental selector across all 4 Java synchronizers:
//
//   1. Wait ONCE for 5 services to init       -> new CountDownLatch(5)
//      (one-shot countdown gate; signalers call countDown(), waiter calls await())
//   2. 4 workers sync at END of EVERY round   -> new CyclicBarrier(4, mergeRunnable)
//      (reusable fixed-party rendezvous; all peers call await())
//   3. Max 10 concurrent DB/API calls         -> new Semaphore(10, true)
//      (reusable permit limiter; acquire() / finally release())
//   4. Workers join/leave across 3+ phases    -> new Phaser(1)
//      (dynamic multi-phase barrier; register() / arriveAndDeregister())`,
    rubric: [
      'Accurately differentiates purpose, reusability, dynamic count, action hook, and internals',
    ],
  }),
  q({
    questionId: 'CON-SYNC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does CountDownLatch differ from CyclicBarrier in terms of synchronization and reusability?',
    hint: '**`CountDownLatch`** = *waiter(s) wait for **events*** (**one-shot**; `countDown()` doesn’t block). **`CyclicBarrier`** = *peers wait for **each other*** (**reusable**; `await()` blocks everyone until the last arrives).',
    mentalModel:
      'Think of two classic scenes:\n- **`CountDownLatch`:** **1 race director** (`await()`) waiting for **5 runners** to finish (`countDown()` — runners don’t wait at the finish line, they just leave!). Once all 5 finish, the race is over forever (**one-shot**).\n- **`CyclicBarrier`:** **5 runners** who all run Lap 1 and **wait at the lap marker (`await()`)** until the 5th runner catches up — then all 5 start Lap 2 together (**reusable**)!',
    answerMarkdown: [
      '- **Synchronization:** `CountDownLatch` separates **signalers** (`countDown()`, non-blocking) from **waiters** (`await()`, blocking). `CyclicBarrier` has **peer threads** that *all* call `await()` and block until the last arrives.',
      '- **Reusability:** `CountDownLatch` is **one-shot** (permanently open at `0`). `CyclicBarrier` **auto-resets** after every round (and supports `reset()`).',
      '- **Failure behavior:** `CyclicBarrier` breaks all peers with `BrokenBarrierException` on timeout/interrupt; `CountDownLatch` does not.',
    ].join('\n'),
    codeSnippet: `// 1. CountDownLatch (ONE-SHOT): signalers call countDown() & DO NOT wait!
CountDownLatch initDone = new CountDownLatch(3);
// Workers: initDone.countDown();  (returns immediately!)
// Main:    initDone.await();      (blocks ONCE until count == 0 forever!)

// 2. CyclicBarrier (REUSABLE): ALL 3 peer threads wait for EACH OTHER every round!
CyclicBarrier roundGate = new CyclicBarrier(3, () -> System.out.println("Round complete!"));
// All 3 workers: roundGate.await(); (auto-resets for the next round!)`,
    rubric: [
      'Contrasts event/signal separation vs peer rendezvous',
      'Contrasts one-shot vs auto-reset reusability',
    ],
  }),
  q({
    questionId: 'CON-SYNC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Semaphore differ from the other three synchronizers in managing concurrent access?',
    hint: '**`CountDownLatch`, `CyclicBarrier`, and `Phaser` coordinate *WHEN* threads proceed** (waiting for each other / milestones). **`Semaphore` limits *HOW MANY* threads enter a resource simultaneously** (capacity/throttling)!',
    mentalModel:
      'That’s the cleanest conceptual split in all of `java.util.concurrent`:\n- **Coordination barriers (`CountDownLatch`, `CyclicBarrier`, `Phaser`):** *"Don’t cross this line until **everyone** (or `N` events) reaches this point."* — they synchronize **timing/phases**.\n- **Access limiter (`Semaphore`):** *"Up to **`N` threads** can be inside this room **at the same time** — thread `N+1` waits outside until someone leaves."* — it enforces **concurrency capacity**.',
    answerMarkdown: [
      '- **`CountDownLatch` / `CyclicBarrier` / `Phaser`:** Coordinate **timing and execution phases** (threads wait for milestones or peers).',
      '- **`Semaphore`:** Throttles **concurrent access capacity** using reusable permits (`acquire()` decrements, `release()` increments).',
      '- Also supports **fairness** (`fair = true/false`) and non-blocking **`tryAcquire()`** to shed load (HTTP 429/503).',
    ].join('\n'),
    codeSnippet: `// Semaphore limits HOW MANY threads execute inside a section simultaneously:
Semaphore rateLimit = new Semaphore(5, true); // Max 5 concurrent calls, FIFO fair!

if (!rateLimit.tryAcquire()) {
    System.out.println("Capacity full — shedding load immediately (HTTP 429/503)!");
    return;
}
try {
    callExternalApi(); // Strictly <= 5 threads run here at the exact same time!
} finally {
    rateLimit.release(); // ALWAYS release permit in finally!
}`,
    rubric: [
      'Distinguishes capacity/throttling (Semaphore) from timing/phase coordination (other 3)',
    ],
  }),
  q({
    questionId: 'CON-SYNC-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When would you choose Phaser over CyclicBarrier?',
    hint: 'Pick **`Phaser`** whenever you need: **(1) dynamic parties** (`register`/`arriveAndDeregister`), **(2) non-blocking arrivals (`arrive()`)**, **(3) custom phase termination (`onAdvance()`)**, or **(4) hierarchical scaling (parent/child phasers)**!',
    mentalModel:
      'Default to **`CyclicBarrier`** when you have a **fixed** number of threads in a simple lockstep loop (and you *want* `BrokenBarrierException` all-or-nothing abort semantics). Switch to **`Phaser`** the moment **any** of these 4 requirements show up:\n1. Workers **join or leave mid-flight** (dynamic party count).\n2. Some threads should signal completion and **keep moving without blocking** (`arrive()`).\n3. You want a clean **termination condition** inside `onAdvance(phase, parties)`.\n4. Huge thread counts needing **tiered parent/child phasers** to cut contention.',
    answerMarkdown: [
      '- **Dynamic participants:** Workers spawn subtasks (`register()`) or exit early (`arriveAndDeregister()`).',
      '- **Non-blocking arrival:** Coordinators or fast workers call `arrive()` without waiting.',
      '- **Termination control:** `onAdvance(phase, parties)` returns `true` to cleanly end the workflow.',
      '- **Scalability:** Supports parent/child **tree hierarchies** (and >65,535 parties across tiers).',
      '- **Stick with `CyclicBarrier`** when party count is fixed and you want built-in `BrokenBarrierException` handling.',
    ].join('\n'),
    codeSnippet: `// Use Phaser when threads dynamically join/leave AND you want clean phase termination:
Phaser phaser = new Phaser(1) {
    @Override
    protected boolean onAdvance(int phase, int parties) {
        System.out.printf("Phase %d finished with %d active parties%n", phase, parties);
        return phase >= 3 || parties == 0; // Terminate cleanly after 4 phases (0..3)!
    }
};`,
    rubric: [
      'Lists dynamic registration/deregistration, non-blocking arrive(), onAdvance termination, and tree scaling',
      'Notes when CyclicBarrier is still simpler/better',
    ],
  }),
  q({
    questionId: 'CON-SYNC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which of these synchronizers support dynamic registration and deregistration of participating threads?',
    hint: '**ONLY `Phaser`!** (`register()`, `bulkRegister()`, and `arriveAndDeregister()`). `CountDownLatch` and `CyclicBarrier` have fixed counts; `Semaphore` only adjusts *permits*, not registered participant threads.',
    mentalModel:
      'Clean, direct answer: **only `Phaser`** explicitly supports **dynamic registration and deregistration** of participating threads via `register()`, `bulkRegister(n)`, and `arriveAndDeregister()`. `CountDownLatch` and `CyclicBarrier` lock their count in the constructor. (`Semaphore` lets `release()` increase permits, but it tracks *resource capacity*, not participating threads!)',
    answerMarkdown: [
      '- **`Phaser`:** **Yes** — `register()`, `bulkRegister(n)`, and `arriveAndDeregister()`.',
      '- **`CountDownLatch`:** **No** — fixed count at construction.',
      '- **`CyclicBarrier`:** **No** — fixed `parties` at construction.',
      '- **`Semaphore`:** Tracks **resource permits**, not registered participant threads (though `release()` can add permits).',
    ].join('\n'),
    codeSnippet: `// ONLY Phaser supports dynamic participant registration & deregistration at runtime!
Phaser p = new Phaser(1);  // Initial: 1 party
p.register();              // +1 party (now 2)
p.bulkRegister(3);         // +3 parties (now 5)
p.arriveAndDeregister();   // -1 party (now 4 — worker exits early without blocking!)`,
    rubric: [
      'Correctly identifies Phaser as the only one supporting dynamic thread registration/deregistration',
    ],
  }),
  q({
    questionId: 'CON-SYNC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which synchronizers are reusable, and which are one-time use?',
    hint: '**One-time use:** **`CountDownLatch`**. **Reusable:** **`CyclicBarrier`**, **`Semaphore`**, and **`Phaser`** (note: `Phaser` stops being reusable once **terminated**)!',
    mentalModel:
      'Easy 1-second recall:\n- **One-shot:** **`CountDownLatch`** only — once its count reaches `0`, it stays open permanently.\n- **Reusable:**\n  - **`CyclicBarrier`:** Auto-resets after every full round (and supports manual `reset()`).\n  - **`Semaphore`:** Permits cycle down on `acquire()` and back up on `release()` indefinitely.\n  - **`Phaser`:** Advances through phases `0, 1, 2, ...` until `onAdvance()` returns `true` (or `registeredParties == 0`).',
    answerMarkdown: [
      '- **One-time use:** **`CountDownLatch`** (count drops `N → 0`, cannot reset).',
      '- **Reusable:**',
      '  - **`CyclicBarrier`:** Resets automatically after each round.',
      '  - **`Semaphore`:** Continuously reuses permits via `acquire()` / `release()`.',
      '  - **`Phaser`:** Reusable across multiple phases until terminated.',
    ].join('\n'),
    codeSnippet: `// ONE-SHOT (cannot reset once count hits 0):
CountDownLatch once = new CountDownLatch(3); // 3 -> 2 -> 1 -> 0 (permanently open!)

// REUSABLE:
CyclicBarrier cycle = new CyclicBarrier(3);  // Auto-resets after every 3 arrivals
Semaphore permits   = new Semaphore(3);      // Cycles 3 <-> 0 endlessly via acquire/release
Phaser phases       = new Phaser(3);         // Advances phase 0 -> 1 -> 2 -> ... until terminated`,
    rubric: [
      'Classifies CountDownLatch as one-shot and the other 3 as reusable',
    ],
  }),
  q({
    questionId: 'CON-SYNC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do await(), arriveAndAwaitAdvance(), and acquire() differ in their blocking behavior?',
    hint: 'Compare **WHAT unblocks each call**: **`CountDownLatch.await()`** unblocks when `count == 0`; **`CyclicBarrier.await()`** when all `parties` arrive; **`Phaser.arriveAndAwaitAdvance()`** when phase advances; **`Semaphore.acquire()`** when `permits > 0`!',
    mentalModel:
      'Every one of these blocks in `WAITING` (zero CPU spin, and cleanly **unmounts on Java 21 virtual threads**!), **but each waits on a completely different condition**:\n- **`CountDownLatch.await()`:** Blocks until `count` hits **`0`** (returns instantly afterward forever).\n- **`CyclicBarrier.await()`:** First decrements `count`, then blocks until **all `parties` arrive** (or barrier breaks/times out).\n- **`Phaser.arriveAndAwaitAdvance()`:** First marks arrival, then blocks until **all registered parties arrive and phase advances** (returns negative immediately if terminated).\n- **`Semaphore.acquire()`:** Blocks until **at least 1 permit is available** (only **1** waiter wakes per `release()`!).',
    answerMarkdown: [
      '| Method | Side Effect Before Blocking | Unblocks When | Wakes |',
      '| --- | --- | --- | --- |',
      '| **`CountDownLatch.await()`** | None | `count == 0` | **All** waiters |',
      '| **`CyclicBarrier.await()`** | Decrements arrival count | All `parties` arrive (or broken) | **All** waiters |',
      '| **`Phaser.arriveAndAwaitAdvance()`** | Records phase arrival | Phase advances (or terminated) | **All** phase waiters |',
      '| **`Semaphore.acquire()`** | Attempts CAS decrement | `permits >= requested` | **1** waiter per permit |',
    ].join('\n'),
    codeSnippet: `// All 4 park threads with ~0% CPU (and unmount cleanly on Java 21 Virtual Threads!):
//   latch.await()                  -> wakes ALL waiters when count == 0
//   barrier.await()                -> wakes ALL peers when Nth thread arrives
//   phaser.arriveAndAwaitAdvance() -> wakes ALL phase waiters when phase advances
//   semaphore.acquire()            -> wakes ONE waiter per release() permit!`,
    rubric: [
      'States pre-block action, unblock condition, and wake-all vs wake-one for each',
    ],
  }),
  q({
    questionId: 'CON-SYNC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can Semaphore be used to implement a mutex? How does that differ from using ReentrantLock?',
    hint: '**Yes (`new Semaphore(1)`)**, *technically* — **but `ReentrantLock` is strictly safer** because `Semaphore(1)` is **NOT reentrant**, has **no thread ownership**, and can **exceed 1 permit** if over-released!',
    mentalModel:
      'Yes, `new Semaphore(1)` acts like a **non-reentrant binary mutex**. However, always tell the interviewer why **`ReentrantLock` is the right choice for mutual exclusion**:\n1. **Reentrancy:** `ReentrantLock` lets the same thread re-acquire safely; `Semaphore(1)` **self-deadlocks**!\n2. **Ownership:** `ReentrantLock` throws `IllegalMonitorStateException` if the wrong thread calls `unlock()`; `Semaphore` lets *any* thread call `release()`.\n3. **Safety:** Calling `release()` twice on `Semaphore(1)` silently bumps permits to `2`, letting **two threads enter the critical section at once**!',
    answerMarkdown: [
      '- **Yes**, via `new Semaphore(1)` + `acquire()` / `finally { release(); }`.',
      '- **Differences vs `ReentrantLock`:**',
      '  - **Reentrancy:** `Semaphore(1)` is **non-reentrant** (self-deadlocks on nested acquire); `ReentrantLock` is reentrant.',
      '  - **Ownership:** `Semaphore` allows any thread to `release()`; `ReentrantLock` strictly checks owner.',
      '  - **Permit inflation bug:** Extra `release()` pushes `Semaphore(1)` to `2+` permits, breaking mutual exclusion.',
      '  - **Condition variables:** `ReentrantLock` provides `newCondition()`; `Semaphore` does not.',
    ].join('\n'),
    codeSnippet: `// Prefer ReentrantLock over Semaphore(1) for true mutual exclusion:
ReentrantLock lock = new ReentrantLock();
lock.lock();
try {
    // Reentrant (won't self-deadlock), owner-enforced (throws if wrong thread unlocks),
    // and cannot silently inflate to "2 locks" from an accidental extra release()!
} finally {
    lock.unlock();
}`,
    rubric: [
      'Confirms Semaphore(1) works as mutex technically',
      'Contrasts reentrancy, ownership, permit inflation bug, and Condition support',
    ],
  }),
  q({
    questionId: 'CON-SYNC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do these synchronizers handle thread interruption and timeout scenarios?',
    hint: 'All 4 support **interruptible waits and timed waits**, **except** notice **`CyclicBarrier` breaks for ALL peers** (`BrokenBarrierException`), while the other 3 only affect the **interrupted / timing-out caller**!',
    mentalModel:
      'Compare the **blast radius** when one thread gets interrupted or times out:\n- **`CountDownLatch`:** `await(t, unit)` returns **`false`** on timeout (does *not* throw `TimeoutException`); `InterruptedException` affects only that waiter.\n- **`Semaphore`:** `tryAcquire(t, unit)` returns **`false`** on timeout; `InterruptedException` affects only that waiter (no permit consumed!). `acquireUninterruptibly()` ignores interrupts.\n- **`CyclicBarrier`:** **All-or-nothing!** Timeout throws **`TimeoutException`** (and interrupt throws `InterruptedException`) **AND breaks the barrier** so *every* waiting peer wakes up with **`BrokenBarrierException`** until `reset()` is called!\n- **`Phaser`:** `awaitAdvanceInterruptibly(phase, t, unit)` throws **`TimeoutException`** / `InterruptedException` **without** breaking the phaser for other peers (use `forceTermination()` if you want to abort everyone).',
    answerMarkdown: [
      '| Synchronizer | Timeout Method | Timeout Result | Effect on Other Waiters |',
      '| --- | --- | --- | --- |',
      '| **`CountDownLatch`** | `await(t, unit)` | Returns **`false`** | None |',
      '| **`Semaphore`** | `tryAcquire(t, unit)` | Returns **`false`** | None |',
      '| **`CyclicBarrier`** | `await(t, unit)` | Throws **`TimeoutException`** | **Breaks barrier** (`BrokenBarrierException`) |',
      '| **`Phaser`** | `awaitAdvanceInterruptibly(p, t, unit)` | Throws **`TimeoutException`** | None (unless `forceTermination()`) |',
    ].join('\n'),
    codeSnippet: `// Timeout return value vs exception blast radius:
boolean latchOk  = latch.await(2, TimeUnit.SECONDS);       // false on timeout (peers unaffected)
boolean permitOk = semaphore.tryAcquire(2, TimeUnit.SECONDS); // false on timeout (peers unaffected)

// CyclicBarrier: throws TimeoutException AND breaks barrier for ALL peers (BrokenBarrierException)!
// Phaser:        awaitAdvanceInterruptibly(p, 2, SECONDS) throws TimeoutException; peers unaffected!`,
    rubric: [
      'Contrasts boolean false vs TimeoutException',
      'Highlights CyclicBarrier all-or-nothing broken barrier blast radius',
    ],
  }),
  q({
    questionId: 'CON-SYNC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you implement a multi-phase task coordination system using CountDownLatch or CyclicBarrier? What limitations might you encounter?',
    hint: '**Yes — with clear trade-offs!** **`CountDownLatch`** forces you to **allocate a new latch per phase** (no reuse). **`CyclicBarrier`** handles reuse cleanly, **but** cannot change worker count dynamically or let workers exit early!',
    mentalModel:
      'Think of scaling from 1 phase to N dynamic phases:\n- **Using `CountDownLatch`:** You need an **array of latches** (`new CountDownLatch[numPhases]`), one per phase — clunky, allocates extra objects, no built-in barrier action, and workers still can’t register/deregister dynamically.\n- **Using `CyclicBarrier`:** Much cleaner for **fixed** workers looping through phases — **but** hits a wall if (a) workers spawn dynamic subtasks, (b) some workers finish early and want to drop out, or (c) you need hierarchical scaling for thousands of threads.\n- **Winner for dynamic multi-phase:** **`Phaser`** (designed specifically for this)!',
    answerMarkdown: [
      '- **`CountDownLatch` approach:** Create one latch per phase (`CountDownLatch[]`). **Limitations:** Not reusable, verbose boilerplate, no barrier action, fixed count.',
      '- **`CyclicBarrier` approach:** Reuse one barrier across phases. **Limitations:** Fixed `parties` (cannot add/remove workers dynamically), no non-blocking `arrive()`, single lock contention at huge scale, one failure breaks the entire round.',
      '- **Best tool for dynamic multi-phase:** **`Phaser`**.',
    ].join('\n'),
    codeSnippet: `// 1. CountDownLatch multi-phase (clunky: must allocate a brand-new latch per phase!):
CountDownLatch[] phaseLatches = {
    new CountDownLatch(4),
    new CountDownLatch(4),
    new CountDownLatch(4)
};

// 2. CyclicBarrier multi-phase (clean ONLY if worker count is permanently fixed at 4!):
CyclicBarrier barrier = new CyclicBarrier(4, () -> System.out.println("Phase done!"));

// 3. Phaser multi-phase (BEST for dynamic workers + early exits + custom termination!)`,
    rubric: [
      'Explains array-of-latches limitation for CountDownLatch',
      'Explains fixed-party / no-dynamic-exit limitations for CyclicBarrier',
      'Recommends Phaser for dynamic multi-phase systems',
    ],
  }),
  q({
    questionId: 'CON-SYNC-011',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Scenario: Your application starts five independent services, and the main thread must wait until all five are initialized. Which synchronizer would you choose?',
    hint: 'One-time event gate waiting for 5 milestones to complete!',
    mentalModel:
      'One-shot startup wait for 5 services = textbook **`CountDownLatch(5)`** (`countDown()` in each service’s `finally`, `await(timeout)` in `main`).',
    answerMarkdown: '**`CountDownLatch(5)`** — simplest, clearest fit for a one-time startup wait across 5 independent initialization tasks.',
    options: [
      { id: 'A', text: 'Semaphore(5)' },
      { id: 'B', text: 'CountDownLatch(5)' },
      { id: 'C', text: 'CyclicBarrier(5)' },
      { id: 'D', text: 'Phaser(5)' },
    ],
    correctAnswers: ['B'],
    rubric: ['Selects CountDownLatch for one-time startup wait'],
    tags: ['Concurrency', 'Synchronizers', 'Scenario', 'MCQ'],
  }),
  q({
    questionId: 'CON-SYNC-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Scenario: Four worker threads process data in multiple rounds. Every worker must finish the current round before starting the next. Which synchronizer is most suitable?',
    hint: 'Fixed group of 4 peers syncing repeatedly at the end of every round!',
    mentalModel:
      'Fixed 4 peers + repeated lockstep rounds = **`CyclicBarrier(4)`** (optionally with a barrier action to merge results after each round)!',
    answerMarkdown: '**`CyclicBarrier(4)`** — reusable, concise, and supports an optional barrier action for per-round aggregation.',
    options: [
      { id: 'A', text: 'CountDownLatch(4)' },
      { id: 'B', text: 'Semaphore(4)' },
      { id: 'C', text: 'CyclicBarrier(4)' },
      { id: 'D', text: 'ReentrantLock()' },
    ],
    correctAnswers: ['C'],
    rubric: ['Selects CyclicBarrier for fixed-party multi-round sync'],
    tags: ['Concurrency', 'Synchronizers', 'Scenario', 'MCQ'],
  }),
  q({
    questionId: 'CON-SYNC-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Scenario: Your application has only 10 database connections, but 100 threads need access simultaneously. Which synchronizer should limit concurrent access?',
    hint: 'Capacity limiter allowing up to 10 threads inside at once!',
    mentalModel:
      'Enforcing a hard concurrency cap of 10 = **`Semaphore(10, true)`** (`tryAcquire(timeout)` + `finally { release(); }`).',
    answerMarkdown: '**`Semaphore(10, true)`** — limits concurrent access to exactly 10 threads at a time with FIFO fairness.',
    options: [
      { id: 'A', text: 'CountDownLatch(10)' },
      { id: 'B', text: 'CyclicBarrier(10)' },
      { id: 'C', text: 'Semaphore(10, true)' },
      { id: 'D', text: 'Phaser(10)' },
    ],
    correctAnswers: ['C'],
    rubric: ['Selects Semaphore to cap concurrent resource access'],
    tags: ['Concurrency', 'Synchronizers', 'Scenario', 'MCQ'],
  }),
  q({
    questionId: 'CON-SYNC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A parallel processing application dynamically adds and removes worker threads across multiple processing phases. Which synchronizer would you choose, and how would you manage registration and deregistration?',
    hint: '**`Phaser`!** Use **`register()`** on the spawning thread *before* launching new workers, **`arriveAndAwaitAdvance()`** between phases, **`arriveAndDeregister()`** in `finally` when workers leave, and override **`onAdvance()`** to terminate cleanly!',
    mentalModel:
      '**`Phaser`** is built *specifically* for this exact problem. Initialize with `new Phaser(1)` (coordinator holds a guard slot while spawning), call `phaser.register()` **before** submitting any new worker (checking `< 0` for termination), let continuing workers call `arriveAndAwaitAdvance()`, let exiting workers call `arriveAndDeregister()` in `finally`, and override `onAdvance(phase, parties)` to stop after the final phase or when `parties == 0`!',
    answerMarkdown: [
      '- **Choice:** **`Phaser`** (the only Java synchronizer supporting dynamic registration & deregistration across multiple phases).',
      '- **Adding workers:** Call `phaser.register()` from an already-registered thread *before* starting the new thread.',
      '- **Removing workers:** Call `phaser.arriveAndDeregister()` in `finally`.',
      '- **Termination:** Override `onAdvance(phase, parties)` and check `isTerminated()`.',
    ].join('\n'),
    codeSnippet: `Phaser phaser = new Phaser(1) {
    @Override
    protected boolean onAdvance(int phase, int parties) {
        System.out.printf("Phase %d done (%d parties)%n", phase, parties);
        return phase >= 2 || parties == 0; // Terminate cleanly after 3 phases!
    }
};

// Dynamically add a worker (call register() BEFORE launching thread!):
if (phaser.register() >= 0) {
    pool.execute(() -> {
        try {
            phaser.arriveAndAwaitAdvance(); // Phase sync
        } finally {
            phaser.arriveAndDeregister();   // Clean exit so others never hang!
        }
    });
}`,
    rubric: [
      'Chooses Phaser and explains register-before-spawn + arriveAndDeregister() in finally',
      'Uses onAdvance() for termination',
    ],
  }),
  q({
    questionId: 'CON-SYNC-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to coordinate a workflow involving service initialization, limited resource access, and repeated processing phases. How would you combine multiple synchronizers to design the workflow?',
    hint: 'Compose **the right primitive for each job**: **`CountDownLatch`** for **startup**, **`Semaphore`** for **DB/API concurrency cap**, and **`CyclicBarrier` (or `Phaser`)** for **repeated processing rounds**!',
    mentalModel:
      'Great system-design concurrency question! Never force one synchronizer to do three different jobs — **compose them cleanly**:\n1. **Startup phase (`CountDownLatch(3)`):** Wait once until DB, Cache, and Message Broker are initialized.\n2. **Phase loop (`CyclicBarrier(4, merge)` or `Phaser`):** Keep the 4 batch workers synchronized across repeated processing rounds (use `Phaser` if worker count can change).\n3. **Resource guard inside each round (`Semaphore(2, true)`):** Inside the worker’s processing step, acquire a permit before hitting a rate-limited external API / DB connection — guaranteeing at most 2 concurrent calls even if 4 (or 40) workers run!',
    answerMarkdown: [
      '- **`CountDownLatch`:** One-time **service initialization** gate before work starts.',
      '- **`CyclicBarrier` / `Phaser`:** Coordinates **repeated processing phases** across workers (`Phaser` if dynamic).',
      '- **`Semaphore`:** Throttles **limited downstream resource access** inside each phase (`tryAcquire` + `finally release`).',
    ].join('\n'),
    codeSnippet: `CountDownLatch initLatch = new CountDownLatch(3); // 1. Startup gate
Semaphore apiLimit = new Semaphore(2, true);      // 2. Max 2 concurrent API calls
CyclicBarrier phaseBarrier = new CyclicBarrier(4, // 3. 4 workers sync every round
    () -> System.out.println("=== Round aggregated ==="));

// 1. Wait once for DB + Redis + Kafka init:
initLatch.await(30, TimeUnit.SECONDS);

// 2. Each of 4 workers runs multiple rounds while respecting apiLimit:
for (int round = 1; round <= 3; round++) {
    apiLimit.acquire();
    try {
        fetchAndProcessBatch(round); // Max 2 workers call API simultaneously
    } finally {
        apiLimit.release();
    }
    phaseBarrier.await(10, TimeUnit.SECONDS); // Wait for all 4 before next round!
}`,
    rubric: [
      'Composes CountDownLatch (startup), Semaphore (resource cap), and CyclicBarrier/Phaser (repeated phases)',
      'Shows clean try/finally and timeout safety',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-SYNC-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which synchronizer throws TimeoutException AND breaks the synchronization point for all other waiting threads if one waiter times out?',
    hint: 'All-or-nothing peer barrier!',
    mentalModel:
      '**`CyclicBarrier`** marks the current generation `broken = true` on timeout/interrupt and wakes all other waiters with **`BrokenBarrierException`**.',
    answerMarkdown: '**`CyclicBarrier`** breaks for all waiting peers on timeout (`BrokenBarrierException`).',
    options: [
      { id: 'A', text: 'CountDownLatch' },
      { id: 'B', text: 'Semaphore' },
      { id: 'C', text: 'CyclicBarrier' },
      { id: 'D', text: 'Phaser' },
    ],
    correctAnswers: ['C'],
    rubric: ['Identifies CyclicBarrier broken-barrier semantics'],
    tags: ['Concurrency', 'Synchronizers', 'MCQ'],
  }),
  q({
    questionId: 'CON-SYNC-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which synchronizer lets Thread A acquire a permit and Thread B release it without throwing IllegalMonitorStateException?',
    hint: 'Unowned permit counter!',
    mentalModel:
      '**`Semaphore`** has no thread ownership — any thread can call `release()` safely (unlike `ReentrantLock`).',
    answerMarkdown: '**`Semaphore`** has no thread ownership, allowing cross-thread `release()`.',
    options: [
      { id: 'A', text: 'ReentrantLock' },
      { id: 'B', text: 'synchronized monitor' },
      { id: 'C', text: 'Semaphore' },
      { id: 'D', text: 'ReentrantReadWriteLock' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Semaphore allows cross-thread release'],
    tags: ['Concurrency', 'Synchronizers', 'MCQ'],
  }),
  q({
    questionId: 'CON-SYNC-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which pair of synchronizers directly subclasses AbstractQueuedSynchronizer (AQS) in shared mode in the JDK?',
    hint: 'One is a permit pool, one is a one-shot countdown — while `CyclicBarrier` uses `ReentrantLock + Condition`!',
    mentalModel:
      '**`CountDownLatch`** and **`Semaphore`** both extend AQS directly in shared mode. `CyclicBarrier` uses `ReentrantLock` + `Condition`, and `Phaser` uses its own CAS 64-bit `state` + Treiber stacks.',
    answerMarkdown: '**`CountDownLatch` and `Semaphore`** both use AQS in shared mode.',
    options: [
      { id: 'A', text: 'CyclicBarrier and Phaser' },
      { id: 'B', text: 'CountDownLatch and Semaphore' },
      { id: 'C', text: 'CountDownLatch and CyclicBarrier' },
      { id: 'D', text: 'Semaphore and CyclicBarrier' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows JDK internal implementations of all 4 synchronizers'],
    tags: ['Concurrency', 'Synchronizers', 'AQS', 'MCQ'],
  }),
  q({
    questionId: 'CON-SYNC-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which synchronizer is strictly ONE-SHOT and cannot be reset or reused once its condition is met?',
    hint: 'Rocket launch countdown!',
    mentalModel:
      '**`CountDownLatch`** stays permanently open once its count reaches `0`. `CyclicBarrier`, `Semaphore`, and `Phaser` are all reusable.',
    answerMarkdown: '**`CountDownLatch`** is strictly one-shot and cannot be reset.',
    options: [
      { id: 'A', text: 'CountDownLatch' },
      { id: 'B', text: 'CyclicBarrier' },
      { id: 'C', text: 'Semaphore' },
      { id: 'D', text: 'Phaser' },
    ],
    correctAnswers: ['A'],
    rubric: ['Identifies CountDownLatch as the only one-shot synchronizer'],
    tags: ['Concurrency', 'Synchronizers', 'MCQ'],
  }),
];
