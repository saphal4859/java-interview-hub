import type { Question } from '../types.js';

const TS = '2026-12-29T18:20:00.000Z';
const BATCH = 'CON-CB-16';
const CONCEPT = 'concurrency.synchronizers.cyclicbarrier';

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
    tags: ['Concurrency', 'CyclicBarrier', 'Synchronizers', 'ReentrantLock'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CYCLIC_BARRIER_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-CB-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is CyclicBarrier in Java, and why is it used in concurrent programming?',
    hint: 'A **reusable rendezvous point** (`java.util.concurrent.CyclicBarrier`) where a fixed group of **`N` peer threads wait for *each other*** — once the last thread arrives, **everyone crosses together** and the barrier **auto-resets** for the next round!',
    mentalModel:
      'Think of **4 friends hiking together**: at every trail junction, whoever arrives first waits until **all 4 friends are standing there**. Once the 4th friend arrives, they optionally snap a group photo (**barrier action**), all 4 walk to the next junction together, and the exact same meeting rule works again at the **next** junction! That’s why `CyclicBarrier` is ideal for **multi-phase parallel algorithms** (simulations, matrix computations, batch ETL stages, multiplayer game ticks) where all worker threads must stay in lockstep.',
    answerMarkdown: [
      '- **`CyclicBarrier`** (`java.util.concurrent`) lets a fixed set of **`N` threads** wait for each other at a common synchronization point.',
      '- **Reusable (cyclic):** Automatically resets once all `N` threads arrive, so it works across multiple rounds/phases.',
      '- **Optional barrier action:** Runs a `Runnable` once per round (executed by the **last arriving thread**) before releasing everyone.',
    ].join('\n'),
    codeSnippet: `CyclicBarrier barrier = new CyclicBarrier(
    3,
    () -> System.out.println("=== Phase complete — merging results ===")
);

Runnable worker = () -> {
    try {
        for (int phase = 1; phase <= 2; phase++) {
            System.out.println(Thread.currentThread().getName() + " working on phase " + phase);
            barrier.await(); // Wait for ALL 3 peers before next phase!
        }
    } catch (Exception e) {
        Thread.currentThread().interrupt();
    }
};
// Both Phase 1 and Phase 2 execute the barrier action & release all 3 threads together!`,
    rubric: [
      'Defines CyclicBarrier as reusable rendezvous barrier for N peer threads',
      'Mentions auto-reset and optional barrier action',
    ],
  }),
  q({
    questionId: 'CON-CB-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does CyclicBarrier work internally?',
    hint: 'Unlike `Semaphore`/`CountDownLatch` (which use **AQS shared mode directly**), `CyclicBarrier` uses a **`ReentrantLock` + `Condition` (`trip`)** plus a **`Generation` object** to track resets and broken state!',
    mentalModel:
      'Great interview differentiator! While `CountDownLatch` and `Semaphore` extend AQS directly, **`CyclicBarrier`** is built with:\n1. **`ReentrantLock lock`** + **`Condition trip = lock.newCondition()`**.\n2. **`int count`** (initialized to `parties`, decremented by each arriving thread).\n3. **`Generation generation`** (a tiny object holding `boolean broken = false`) — swapping in a **new `Generation`** object is how `CyclicBarrier` cleanly resets for the next round without confusing old vs new waiters!\n\nWhen a thread calls `await()`, it acquires `lock`, decrements `count`: if `count > 0`, it waits on **`trip.await()`** until the generation changes or breaks. When **`count == 0`** (the last thread!), it runs the optional **`barrierCommand.run()`**, calls **`nextGeneration()`** (`trip.signalAll()`, resets `count = parties`, replaces `generation`), and returns `0`!',
    answerMarkdown: [
      '- Built on **`ReentrantLock` + `Condition` (`trip`)** (not direct AQS subclassing like `CountDownLatch`).',
      '- Tracks remaining arrivals with **`count`** and current round with a **`Generation`** object (`broken` flag).',
      '- Non-last threads wait on **`trip.await()`** inside a loop checking generation change.',
      '- The **last arriving thread** (`count == 0`) runs `barrierCommand`, calls **`trip.signalAll()`**, resets `count = parties`, and allocates a **new `Generation`**.',
    ].join('\n'),
    codeSnippet: `// Simplified mirror of JDK CyclicBarrier.dowait():
lock.lock();
try {
    final Generation g = generation;
    if (g.broken) throw new BrokenBarrierException();

    int index = --count;
    if (index == 0) {                      // LAST thread arrived!
        if (barrierCommand != null) barrierCommand.run();
        nextGeneration();                  // trip.signalAll(); count = parties; generation = new Generation();
        return 0;
    }
    for (;;) {
        trip.await();                      // Wait for last thread (or break/timeout)
        if (g.broken) throw new BrokenBarrierException();
        if (g != generation) return index; // Generation rolled -> proceed to next phase!
    }
} finally {
    lock.unlock();
}`,
    rubric: [
      'Identifies ReentrantLock + Condition (trip) instead of direct AQS',
      'Explains Generation object for cyclic reset and broken detection',
      'Explains last thread runs barrierCommand and calls signalAll()',
    ],
  }),
  q({
    questionId: 'CON-CB-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the await() method in CyclicBarrier?',
    hint: 'It **announces arrival, blocks until all `parties` arrive**, runs the barrier action if you’re the last one, and **returns your arrival index** (`parties - 1` for first … `0` for last)!',
    mentalModel:
      'Think of `barrier.await()` as doing *both* jobs at once (unlike `CountDownLatch` which splits `countDown()` and `await()`): it says **“I’m here!”** *and* **waits for everyone else**. It also returns an `int` arrival index — **`0` for the last thread to arrive** and `parties - 1` for the first (handy if you want one thread to elect itself leader!). There’s also a timed overload **`await(timeout, unit)`** that throws **`TimeoutException`** and **breaks the barrier** for everyone else (`BrokenBarrierException`).',
    answerMarkdown: [
      '- Signals the current thread has reached the barrier and **blocks** until all `parties` threads call `await()`.',
      '- **Return value:** Arrival index (`parties - 1` = first thread, **`0` = last thread**).',
      '- **Exceptions:** `InterruptedException`, **`BrokenBarrierException`** (if barrier broke/reset while waiting), and **`TimeoutException`** (on timed `await(timeout, unit)`).',
    ].join('\n'),
    codeSnippet: `// await() BOTH announces arrival AND blocks until all peers reach the barrier!
try {
    int arrivalIndex = barrier.await(5, TimeUnit.SECONDS); // Always pass a timeout!
    // Return value: parties - 1 for FIRST thread ... 0 for LAST thread!
    if (arrivalIndex == 0) {
        System.out.println("I was the LAST thread to arrive — I triggered the release!");
    } else {
        System.out.println("Arrived earlier with index=" + arrivalIndex);
    }
} catch (TimeoutException | BrokenBarrierException e) {
    System.err.println("Barrier aborted or timed out — cannot proceed with round!");
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}`,
    rubric: [
      'Explains both arrival signaling and blocking wait',
      'Mentions arrival index return value and BrokenBarrierException/TimeoutException',
    ],
  }),
  q({
    questionId: 'CON-CB-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when the required number of threads reaches the barrier?',
    hint: '1. The **last arriving thread** executes the optional **barrier action** (if configured). 2. **`trip.signalAll()` wakes all waiting threads**. 3. The barrier **auto-resets** (`count = parties`, new `Generation`)! **Bonus:** If the barrier action **throws**, the barrier enters the **broken** state!',
    mentalModel:
      'The exact instant thread #N calls `await()`:\n1. **Barrier action runs first:** If you passed a `Runnable` to the constructor, the **last arriving thread** executes it *before* any waiting thread is released — giving it safe, exclusive access to merged results while everyone else is parked!\n2. **If the action succeeds:** All waiting threads are woken up simultaneously (`signalAll()`), **`count` resets to `parties`**, and a fresh `Generation` begins.\n3. **If the action throws an exception:** The barrier is marked **`broken`**, and all waiting threads wake up with **`BrokenBarrierException`**!',
    answerMarkdown: [
      '- If a **barrier action** (`Runnable`) is set, the **last arriving thread** runs it **before** releasing the others.',
      '- All waiting threads wake up and continue concurrently.',
      '- The barrier **resets automatically** for the next cycle (`count = parties`, new `Generation`).',
      '- **Failure edge case:** If the barrier action throws an exception, the barrier breaks and all waiting threads receive **`BrokenBarrierException`**.',
    ].join('\n'),
    codeSnippet: `CyclicBarrier barrier = new CyclicBarrier(3, () -> {
    // Runs ONCE per cycle on the LAST thread to arrive,
    // AFTER all 3 arrive and BEFORE any of the 3 are released!
    System.out.println("Barrier action ran on: " + Thread.currentThread().getName());
});

// What happens when thread #3 calls barrier.await():
//   1. Thread #3 runs the barrier action lambda above (T1 & T2 stay parked!)
//   2. If action succeeds -> signalAll() wakes T1, T2, T3 & resets count = 3 (new Generation!)
//   3. If action THROWS   -> barrier becomes BROKEN; T1 & T2 throw BrokenBarrierException!`,
    rubric: [
      'States barrier action runs on the last arriving thread before release',
      'States all waiting threads wake and barrier auto-resets',
      'Notes BrokenBarrierException if barrier action throws',
    ],
  }),
  q({
    questionId: 'CON-CB-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is CyclicBarrier called reusable or cyclic?',
    hint: 'Because **the instant the last waiting thread trips the barrier, it automatically resets** for the next round — **no new object needed**!',
    mentalModel:
      'It’s called **cyclic** because you can use the **exact same `CyclicBarrier` instance** over and over across 2, 10, or 10,000 iterations/phases! As soon as the `N`-th thread arrives and trips the barrier, `nextGeneration()` resets `count` back to `parties` and starts a fresh `Generation`. You can also manually call **`barrier.reset()`** (for instance, to recover after a `BrokenBarrierException` when no one is waiting).',
    answerMarkdown: [
      '- Automatically resets `count = parties` and rotates `Generation` every time all threads arrive.',
      '- The **same instance** coordinates repeated phases in a loop without re-creating the synchronizer.',
      '- **Contrast:** `CountDownLatch` is strictly **one-shot** and stays permanently open at `0`.',
    ].join('\n'),
    codeSnippet: `CyclicBarrier phaseBarrier = new CyclicBarrier(3, () ->
    System.out.println("=== Round finished — resetting automatically! ===")
);

// Same CyclicBarrier instance reused across 5 consecutive rounds (no new objects!):
for (int round = 1; round <= 5; round++) {
    processChunk(round);
    phaseBarrier.await(5, TimeUnit.SECONDS); // Auto-resets count=3 after all 3 arrive!
}
// Contrast: CountDownLatch is ONE-SHOT and stays permanently open at 0!`,
    rubric: [
      'Explains automatic reset after all parties arrive',
      'Contrasts with one-shot CountDownLatch',
    ],
  }),
  q({
    questionId: 'CON-CB-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a barrier action, and when is it executed?',
    hint: 'An optional **`Runnable`** passed to `new CyclicBarrier(parties, barrierAction)` — executed **once per cycle by the last arriving thread**, *after* all threads arrive and *before* any of them are released!',
    mentalModel:
      'Think of a barrier action as the **checkpoint reducer**: in a 4-thread MapReduce or simulation loop, once all 4 workers finish writing their partial results and arrive at the barrier, the **last thread to arrive** runs `barrierAction.run()` **while the other 3 are safely paused**. That means it can aggregate, log metrics, swap buffers, or advance the round counter **with zero race conditions** — and only *after* `barrierAction` returns do all 4 threads proceed into the next phase!',
    answerMarkdown: [
      '- Optional `Runnable` provided via `new CyclicBarrier(int parties, Runnable barrierAction)`.',
      '- **When:** Runs **once per cycle**, **after** all `parties` have arrived and **before** any waiting thread is released.',
      '- **Which thread:** Executed by the **last thread entering `await()`**.',
      '- **If it throws:** Marks the barrier **broken**, wakes waiting threads with `BrokenBarrierException`, and rethrows the exception in the last thread.',
    ].join('\n'),
    codeSnippet: `int workers = 4;
int[] partialSums = new int[workers]; // Disjoint slots -> zero lock contention during work!

CyclicBarrier barrier = new CyclicBarrier(workers, () -> {
    // Race-free aggregation! All 4 writers are paused at barrier.await() right now!
    int roundTotal = Arrays.stream(partialSums).sum();
    System.out.println("Round total = " + roundTotal + " (computed by "
            + Thread.currentThread().getName() + ")");
    Arrays.fill(partialSums, 0); // Safe reset for the next round!
});`,
    rubric: [
      'Defines optional Runnable executed once per cycle',
      'Identifies last arriving thread and timing (before release)',
      'Notes broken-barrier behavior if it throws',
    ],
  }),
  q({
    questionId: 'CON-CB-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if one thread calls reset() while other threads are waiting at the barrier?',
    hint: '**It breaks the current generation!** Every thread currently parked in `await()` wakes up immediately and throws **`BrokenBarrierException`**, while the barrier resets cleanly for a fresh **new generation**!',
    mentalModel:
      '`reset()` is like **cancelling the current boarding group and immediately opening a fresh one**:\n1. Calls `breakBarrier()` on the **current generation** (`broken = true`, resets `count = parties`, wakes **all waiting threads** via `signalAll()`).\n2. Those woken threads immediately throw **`BrokenBarrierException`**!\n3. Calls `nextGeneration()` so **future callers** can use the clean, unbroken barrier again.\n\n**Production tip:** Only call `reset()` when recovering cleanly after all old waiters are done or aware of the cancellation — otherwise it aborts active peers!',
    answerMarkdown: [
      '- Calls `breakBarrier()` on the current generation → every **currently waiting thread** wakes up and throws **`BrokenBarrierException`**.',
      '- Then calls `nextGeneration()` → resets `count = parties` and marks the **new** generation as healthy (`isBroken() == false`) for future arrivals.',
    ].join('\n'),
    codeSnippet: `// Suppose Thread 1 & Thread 2 are currently parked in barrier.await() (parties = 3):
//   Current generation: [broken=false, count=1]

barrier.reset(); // Explicitly resets the barrier!

// Immediately:
//   1. Old generation marked broken=true -> Thread 1 & 2 throw BrokenBarrierException!
//   2. New generation allocated [broken=false, count=3]
//   3. barrier.isBroken() now returns FALSE — ready for a fresh group of 3 threads!`,
    rubric: [
      'States waiting threads throw BrokenBarrierException',
      'States barrier resets into a clean new generation ready for reuse',
    ],
  }),
  q({
    questionId: 'CON-CB-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between CyclicBarrier and CountDownLatch?',
    hint: 'Memorize the 5 golden contrasts: **Reusable (Yes vs No)**, **Who waits (peers wait for each other vs waiter waits for workers)**, **Method (`await()` vs `countDown()`+`await()`)**, **Barrier Action (Yes vs No)**, **Internals (`ReentrantLock+Condition` vs AQS)**!',
    mentalModel:
      'Think of it in one sentence:\n- **`CountDownLatch`:** *“Wait for **events** to finish — **once**.”* (e.g., main waits for DB + Redis + Kafka init.)\n- **`CyclicBarrier`:** *“Threads wait for **each other** at a checkpoint — **over and over**.”* (e.g., 4 simulation workers sync after every round.)\n\nAlso call out the **broken state**: if one thread times out or gets interrupted at a `CyclicBarrier`, the **entire barrier breaks** and all peers wake up with `BrokenBarrierException` (all-or-nothing coordination!).',
    answerMarkdown: [
      '| Feature | `CyclicBarrier` | `CountDownLatch` |',
      '| --- | --- | --- |',
      '| **Reusable?** | **Yes** (auto-resets every round) | **No** (one-shot) |',
      '| **Coordination** | **Peer threads** wait for each other | One/more waiters wait for **N events** |',
      '| **API** | Single `await()` (decrements + waits) | Separate `countDown()` and `await()` |',
      '| **Barrier action** | **Yes** (optional `Runnable`) | No |',
      '| **Failure mode** | **All-or-nothing** (`BrokenBarrierException`) | Other threads keep waiting unless timed out |',
      '| **Internals** | `ReentrantLock` + `Condition` | AQS (shared mode) |',
    ].join('\n'),
    codeSnippet: `// 1. CountDownLatch (ONE-SHOT): main waits for 3 worker events; workers DO NOT wait!
CountDownLatch latch = new CountDownLatch(3);
// Workers: latch.countDown(); (non-blocking!)
// Main:    latch.await();     (waits ONCE until count == 0 forever!)

// 2. CyclicBarrier (REUSABLE): ALL 3 peers wait for EACH OTHER after every round!
CyclicBarrier barrier = new CyclicBarrier(3, () -> System.out.println("Round done!"));
// All 3 workers: barrier.await(); (auto-resets for the next round!)`,
    rubric: [
      'Contrasts reusability, peer vs event model, API methods, barrier action, failure mode, and internals',
    ],
  }),
  q({
    questionId: 'CON-CB-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have four worker threads processing different parts of a dataset. All threads must finish their current phase before starting the next phase. How would you use CyclicBarrier?',
    hint: 'Create a single **`new CyclicBarrier(4, mergeAction)`**, launch **4 worker threads** (making sure pool size **`>= 4`**, otherwise **deadlock!**), and call **`barrier.await()`** at the end of each phase inside the loop!',
    mentalModel:
      'Pass `4` as the party count (plus an optional `Runnable` merge step!). Inside each worker’s phase loop, process partition `i`, call **`barrier.await()`**, and proceed to `phase + 1` once everyone arrives. **Sneaky production warning interviewers love:** if you run these 4 tasks on a `FixedThreadPool` of size **2** (smaller than `parties = 4`), the first 2 threads block at `barrier.await()` forever waiting for threads 3 & 4 that can’t even start — **instant thread-pool deadlock!** Always ensure **`poolSize >= parties`**!',
    answerMarkdown: [
      '- Initialize **`new CyclicBarrier(4, phaseSummaryAction)`**.',
      '- Launch **4 workers** (ensure `executor` has **at least 4 threads** — fewer causes deadlock!).',
      '- After each phase’s work, call **`barrier.await()`** so all 4 enter the next phase simultaneously.',
    ].join('\n'),
    codeSnippet: `int workers = 4;
CyclicBarrier barrier = new CyclicBarrier(
    workers,
    () -> System.out.println("--- All 4 partitions finished phase! ---")
);

// CRITICAL: pool size MUST be >= barrier parties (4), otherwise DEADLOCK!
try (ExecutorService pool = Executors.newFixedThreadPool(workers)) {
    for (int id = 0; id < workers; id++) {
        int workerId = id;
        pool.execute(() -> {
            try {
                for (int phase = 1; phase <= 3; phase++) {
                    processPartition(workerId, phase);
                    barrier.await(); // Synchronize all 4 before next phase!
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } catch (BrokenBarrierException e) {
                System.err.println("Worker " + workerId + " aborting (broken barrier)");
            }
        });
    }
}`,
    rubric: [
      'Uses CyclicBarrier(4) inside multi-phase loop',
      'Calls out poolSize >= parties deadlock trap',
      'Handles InterruptedException and BrokenBarrierException',
    ],
  }),
  q({
    questionId: 'CON-CB-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: One thread fails before reaching the barrier while other threads are waiting. What happens to the waiting threads, and how would you handle this?',
    hint: 'Without a timeout or `reset()`, **the remaining 3 threads wait FOREVER** (unlike `CountDownLatch`, failing before `await()` doesn’t automatically break the barrier)! Fix with **timed `await(timeout, unit)` + `catch` calling `barrier.reset()`** (or `Phaser.arriveAndDeregister()`)!',
    mentalModel:
      'Huge subtle point: if Thread 4 throws an exception and dies **before** ever calling `barrier.await()`, the barrier does **not** know Thread 4 died! Threads 1, 2, and 3 will **block forever** on bare `barrier.await()`. Fix it with **two layers**:\n1. **Use timed `barrier.await(5, TimeUnit.SECONDS)`** — if Thread 4 fails, the first waiter to time out throws `TimeoutException`, **automatically breaks the barrier**, and immediately wakes the other 2 waiters with `BrokenBarrierException`!\n2. **In the worker’s `catch` block** (when Thread 4 fails *before* `await()`), explicitly call **`barrier.reset()`** (or track a shared `AtomicBoolean failed`) so peers abort **immediately** instead of even waiting 5 seconds!',
    answerMarkdown: [
      '- **What happens:** If a thread dies **before** calling `await()`, the barrier never notices — waiting threads **hang forever** on bare `await()`.',
      '- **How to handle:**',
      '  1. Always use **timed `await(timeout, unit)`** (timeout breaks the barrier and wakes peers with `BrokenBarrierException`).',
      '  2. In each worker’s `catch`, record failure and call **`barrier.reset()`** so waiting peers abort promptly.',
      '  3. Call `reset()` cleanly before retrying a new batch.',
    ].join('\n'),
    codeSnippet: `try {
    doWork();
    barrier.await(5, TimeUnit.SECONDS); // Never wait blindly forever!
} catch (TimeoutException | BrokenBarrierException e) {
    System.err.println("Peer failed or timed out — aborting phase");
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
} catch (RuntimeException fatal) {
    // Worker failed BEFORE reaching barrier -> wake waiting peers immediately!
    barrier.reset();
    throw fatal;
}`,
    rubric: [
      'Notes barrier hangs forever if a thread fails before calling await()',
      'Combines timed await() with explicit reset()/error signaling in catch block',
    ],
  }),
  q({
    questionId: 'CON-CB-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to execute a common aggregation task after all worker threads complete each processing phase. How would you implement this using a barrier action?',
    hint: 'Pass the aggregation lambda directly into **`new CyclicBarrier(workers, aggregateRunnable)`** — it executes **once per phase on the last arriving thread** while all other workers wait safely!',
    mentalModel:
      'Store each worker’s partial result in its own slot (e.g., `int[] phaseResults = new int[workers]` or `ConcurrentHashMap`). Pass a **`Runnable`** to `CyclicBarrier` that sums/merges `phaseResults`, stores or emits the phase summary, and clears the buffer for the next round. Because the barrier action runs **after all workers pause at `await()` and before any resume**, it has **exclusive, race-free visibility** of every worker’s output!',
    answerMarkdown: [
      '- Store each worker’s output in a thread-safe slot (disjoint array index `results[workerId]` or `ConcurrentHashMap`).',
      '- Pass the aggregation `Runnable` to **`new CyclicBarrier(parties, aggregator)`**.',
      '- The **last thread** runs `aggregator` **before** releasing peers into the next phase — guaranteeing race-free aggregation and reset.',
    ].join('\n'),
    codeSnippet: `int workers = 4;
int[] partial = new int[workers];
AtomicInteger phase = new AtomicInteger(1);

CyclicBarrier barrier = new CyclicBarrier(workers, () -> {
    int sum = Arrays.stream(partial).sum(); // Safe: all 4 workers are paused!
    System.out.printf("Phase %d aggregated total = %d (ran on %s)%n",
            phase.getAndIncrement(), sum, Thread.currentThread().getName());
    Arrays.fill(partial, 0); // Safe reset before next phase begins!
});`,
    rubric: [
      'Passes aggregation Runnable into CyclicBarrier constructor',
      'Explains race-free execution before peers resume',
    ],
  }),
  q({
    questionId: 'CON-CB-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A thread waits indefinitely at a CyclicBarrier because another thread is taking too long. How would you implement timeout handling and recover from a broken barrier?',
    hint: 'Use **`barrier.await(timeout, unit)`** — when one thread throws **`TimeoutException`**, the barrier marks itself **broken** and wakes all peers with **`BrokenBarrierException`**. Coordinate recovery by calling **`barrier.reset()`** once the failed round finishes!',
    mentalModel:
      'Step-by-step recovery protocol:\n1. Call **`barrier.await(3, TimeUnit.SECONDS)`** instead of indefinite `await()`.\n2. When the timeout expires, **that thread** throws **`TimeoutException`**, marks the barrier **`broken` (`isBroken() == true`)**, and wakes **every other waiting thread** with **`BrokenBarrierException`**.\n3. Note: a broken barrier **stays broken** — any *new* caller immediately gets `BrokenBarrierException` until you call **`barrier.reset()`**!\n4. To recover cleanly: wait for the failed round’s threads to exit/abort (or log/retry the phase), call **`barrier.reset()`** from **one coordinator**, and start the next round fresh.',
    answerMarkdown: [
      '- Replace `await()` with **`await(timeout, unit)`**.',
      '- On timeout: **timing-out thread** throws `TimeoutException`, marks barrier **`broken`**, and **all other waiters** wake up with **`BrokenBarrierException`**.',
      '- **Recovery:** A broken barrier rejects all future `await()` calls until **`barrier.reset()`** is called (after aborting/draining the failed round) to start a clean generation.',
    ].join('\n'),
    codeSnippet: `try {
    barrier.await(3, TimeUnit.SECONDS);
} catch (TimeoutException te) {
    // This thread timed out -> barrier.isBroken() is now TRUE!
    System.err.println("Timed out! isBroken=" + barrier.isBroken());
    // Trigger retry / notify coordinator to call barrier.reset() once peers exit
} catch (BrokenBarrierException bbe) {
    // Another peer timed out / was interrupted / action threw
    System.err.println("Barrier broken by peer — aborting current round");
} catch (InterruptedException ie) {
    Thread.currentThread().interrupt();
}

// Coordinator recovery (after failed round threads finish):
if (barrier.isBroken()) {
    barrier.reset(); // Fresh generation! isBroken() -> false
}`,
    rubric: [
      'Uses await(timeout, unit) and handles TimeoutException + BrokenBarrierException',
      'Explains barrier stays broken until reset() is called',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-CB-013',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which thread executes the optional barrierAction Runnable in CyclicBarrier?',
    hint: 'Think: first thread, last thread, random thread, or a dedicated background thread?',
    mentalModel:
      'The **last thread to arrive** at the barrier (`--count == 0`) executes `barrierAction.run()` **before** releasing any of the waiting threads.',
    answerMarkdown: 'The **last thread to enter `await()`** executes the barrier action before waking the other waiting threads.',
    options: [
      { id: 'A', text: 'The first thread to reach the barrier' },
      { id: 'B', text: 'The last thread to reach the barrier' },
      { id: 'C', text: 'A dedicated daemon thread owned by CyclicBarrier' },
      { id: 'D', text: 'Every thread runs it once in parallel' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows last arriving thread runs barrier action'],
    tags: ['Concurrency', 'CyclicBarrier', 'MCQ'],
  }),
  q({
    questionId: 'CON-CB-014',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you submit 4 tasks that each call barrier.await() on a new CyclicBarrier(4) to Executors.newFixedThreadPool(2)?',
    hint: 'Only 2 tasks can run at the same time — how many threads does the barrier need?',
    mentalModel:
      'Classic **thread-pool starvation deadlock**! Tasks 1 & 2 occupy both pool threads and block forever at `barrier.await()` waiting for tasks 3 & 4 — which are stuck sitting in the executor queue and can **never** start!',
    answerMarkdown: 'The pool **deadlocks forever** because 2 tasks block inside `await()` while tasks 3 and 4 wait in the queue for a free thread.',
    options: [
      { id: 'A', text: 'The pool automatically scales up to 4 threads' },
      { id: 'B', text: 'Throws BrokenBarrierException immediately' },
      { id: 'C', text: 'Deadlocks permanently (tasks 1 & 2 wait for queued tasks 3 & 4)' },
      { id: 'D', text: 'CyclicBarrier reduces parties to 2 automatically' },
    ],
    correctAnswers: ['C'],
    rubric: ['Identifies poolSize < parties deadlock'],
    tags: ['Concurrency', 'CyclicBarrier', 'Deadlock', 'MCQ'],
  }),
  q({
    questionId: 'CON-CB-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which synchronization primitives does CyclicBarrier use internally in the JDK?',
    hint: 'Does it subclass `AbstractQueuedSynchronizer` directly like `CountDownLatch`?',
    mentalModel:
      '`CyclicBarrier` uses a **`ReentrantLock` + `Condition`** (named `trip`) along with a `Generation` object — unlike `CountDownLatch` and `Semaphore`, which directly extend `AbstractQueuedSynchronizer`.',
    answerMarkdown: '`CyclicBarrier` uses **`ReentrantLock` and `Condition`** internally.',
    options: [
      { id: 'A', text: 'synchronized + wait()/notifyAll()' },
      { id: 'B', text: 'ReentrantLock + Condition' },
      { id: 'C', text: 'Direct subclass of AbstractQueuedSynchronizer (shared mode)' },
      { id: 'D', text: 'StampedLock optimistic reads' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows CyclicBarrier internals (ReentrantLock + Condition)'],
    tags: ['Concurrency', 'CyclicBarrier', 'MCQ'],
  }),
  q({
    questionId: 'CON-CB-016',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'When 3 threads wait on a CyclicBarrier(3) and one waiting thread throws TimeoutException, what do the other 2 waiting threads receive?',
    hint: 'All-or-nothing barrier!',
    mentalModel:
      'When one waiting thread times out, `CyclicBarrier` breaks the current generation (`broken = true`) and wakes all other waiting threads with **`BrokenBarrierException`**.',
    answerMarkdown: 'The other waiting threads wake up and throw **`BrokenBarrierException`**.',
    options: [
      { id: 'A', text: 'They keep waiting indefinitely' },
      { id: 'B', text: 'They return normally with index 0' },
      { id: 'C', text: 'They throw BrokenBarrierException' },
      { id: 'D', text: 'They throw IllegalMonitorStateException' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows timeout breaks barrier for peers with BrokenBarrierException'],
    tags: ['Concurrency', 'CyclicBarrier', 'MCQ'],
  }),
];
