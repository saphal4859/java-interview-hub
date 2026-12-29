import type { Question } from '../types.js';

const TS = '2026-12-29T18:25:00.000Z';
const BATCH = 'CON-PH-16';
const CONCEPT = 'concurrency.synchronizers.phaser';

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
    tags: ['Concurrency', 'Phaser', 'Synchronizers', 'Java7'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const PHASER_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-PH-001',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is Phaser in Java, and why is it used in concurrent programming?',
    hint: 'A **reusable, multi-phase, *dynamically sized* barrier** (Java 7, `java.util.concurrent.Phaser`) — combining the powers of **`CountDownLatch` AND `CyclicBarrier`**, while letting threads **join (`register()`) and leave (`arriveAndDeregister()`) at runtime**!',
    mentalModel:
      'Think of **`Phaser`** as the **Swiss Army knife of Java barriers**:\n- `CountDownLatch` can’t be reused or resized.\n- `CyclicBarrier` is reusable, **but** its party count is locked forever at construction.\n- **`Phaser`** is **reusable across phases** (`0, 1, 2, ...`), lets threads **dynamically register and deregister mid-flight**, supports **non-blocking arrival (`arrive()`)**, custom termination hooks via **`onAdvance(phase, registeredParties)`**, and even **hierarchical tree-structuring** (parent/child phasers) to avoid contention with thousands of threads!',
    answerMarkdown: [
      '- **`Phaser`** (Java 7, `java.util.concurrent`) is a **flexible, reusable synchronization barrier** supporting **multiple phases** and a **dynamic number of participants (parties)**.',
      '- **Why used:** Replaces `CountDownLatch` or `CyclicBarrier` when worker counts change dynamically, when some workers drop out early, or when you need custom phase-end logic via `onAdvance()`.',
      '- **Termination:** Automatically terminates when `registeredParties` drops to `0` (or when `onAdvance()` returns `true`).',
    ].join('\n'),
    codeSnippet: `Phaser phaser = new Phaser(1); // Register "main" coordinator as 1 party

for (int i = 0; i < 3; i++) {
    phaser.register(); // Dynamically add each worker!
    int id = i;
    pool.execute(() -> {
        System.out.println("Worker " + id + " phase 0");
        phaser.arriveAndAwaitAdvance(); // Wait for all parties (main + 3 workers)

        System.out.println("Worker " + id + " phase 1");
        phaser.arriveAndDeregister();   // Done! Leave the phaser
    });
}
phaser.arriveAndAwaitAdvance(); // Finish phase 0
phaser.arriveAndDeregister();   // Main leaves -> terminates cleanly when all finish!`,
    rubric: [
      'Defines Phaser as reusable multi-phase barrier with dynamic parties',
      'Explains advantage over CountDownLatch and CyclicBarrier',
      'Mentions onAdvance() and automatic termination',
    ],
  }),
  q({
    questionId: 'CON-PH-002',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'How does Phaser work internally using parties and phases?',
    hint: 'Packs **ALL state into a single 64-bit `volatile long state`** updated via **CAS** — storing **`phase` (32 bits)**, **`parties` (16 bits)**, **`unarrived` (16 bits)**, and a **`terminated` sign bit** — plus **Treiber stacks** of waiting threads!',
    mentalModel:
      'Just like `ThreadPoolExecutor` packs state into a single `int`, **`Phaser` packs 4 pieces of data into one `volatile long state`** (max **65,535** registered parties per single `Phaser` — use tiered parent/child phasers for more!):\n- **Bit 63 (sign bit):** `1` if **terminated** (makes `phase` negative).\n- **Bits 32–62:** Current **phase number** (`0, 1, 2, ...`, wrapping after `Integer.MAX_VALUE`).\n- **Bits 16–31:** Total **`registeredParties`** (incremented by `register()`, decremented by `arriveAndDeregister()`).\n- **Bits 0–15:** **`unarrived`** count for the current phase.\n\nWhen `unarrived` drops to **`0`**, the arriving thread invokes **`onAdvance(phase, registeredParties)`**. If it returns `true` (or `registeredParties == 0`), the sign bit flips to **terminated**; otherwise `phase` increments by `1`, `unarrived` resets to `registeredParties`, and all threads parked in the lock-free **Treiber waiter stack** are unparked via `LockSupport.unpark()`!',
    answerMarkdown: [
      '- Stores all state in a single **64-bit `volatile long state`** updated with **lock-free CAS**:',
      '  - **Sign bit:** Terminated flag.',
      '  - **Phase number (31 bits):** Increments each round (`0 → 1 → 2...`).',
      '  - **Parties (16 bits):** Current registered count (max 65,535 per single `Phaser`).',
      '  - **Unarrived (16 bits):** How many parties haven’t arrived yet this phase.',
      '- Waiters are stored in lock-free **Treiber stacks** (even/odd stacks avoid ABA/mixing across consecutive phases) and unparked when the phase advances.',
    ].join('\n'),
    codeSnippet: `// Inspect Phaser's live state (all packed into ONE 64-bit volatile long!):
Phaser phaser = new Phaser(3);
System.out.printf("Before: phase=%d, registered=%d, arrived=%d, unarrived=%d, terminated=%s%n",
    phaser.getPhase(),             // 0
    phaser.getRegisteredParties(), // 3
    phaser.getArrivedParties(),    // 0
    phaser.getUnarrivedParties(),  // 3
    phaser.isTerminated());        // false

phaser.arrive(); // 1st party arrives (non-blocking) -> unarrived drops 3 -> 2
phaser.arrive(); // 2nd party arrives (non-blocking) -> unarrived drops 2 -> 1
System.out.printf("Mid:    phase=%d, arrived=%d, unarrived=%d%n",
    phaser.getPhase(), phaser.getArrivedParties(), phaser.getUnarrivedParties());
// Output: Mid: phase=0, arrived=2, unarrived=1

phaser.arrive(); // 3rd arrives -> unarrived hits 0 -> phase advances 0 -> 1, resets unarrived=3!
System.out.printf("After:  phase=%d, arrived=%d, unarrived=%d%n",
    phaser.getPhase(), phaser.getArrivedParties(), phaser.getUnarrivedParties());
// Output: After: phase=1, arrived=0, unarrived=3`,
    rubric: [
      'Notes 64-bit volatile long state packing phase, parties, unarrived, and terminated flag',
      'Mentions CAS updates and Treiber stack waiters',
      'Mentions onAdvance() transition and 65,535 party limit (tree tiering)',
    ],
  }),
  q({
    questionId: 'CON-PH-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between register(), arrive(), and arriveAndAwaitAdvance()?',
    hint: '**`register()`** **adds +1 party** (doesn’t block). **`arrive()`** **signals arrival WITHOUT blocking** (returns current phase int). **`arriveAndAwaitAdvance()`** **signals arrival AND blocks** until all other registered parties arrive!',
    mentalModel:
      'Think of a **3-method cheat sheet**:\n- **`register()`:** *“Count me in!”* — adds a new unarrived party to the current phase (returns immediately; `bulkRegister(n)` adds `n` at once).\n- **`arrive()`:** *“I’m done with this phase — don’t wait on me, I’m moving on!”* — decrements `unarrived` and returns the arrival phase number **immediately without blocking** (great for coordinators or background loggers).\n- **`arriveAndAwaitAdvance()`:** *“I’m done — wait until everyone else is done too!”* — decrements `unarrived` and **blocks** until the phase advances (equivalent to `CyclicBarrier.await()`).',
    answerMarkdown: [
      '- **`register()`:** Adds **1 new unarrived party** dynamically. Non-blocking. Returns arrival phase (negative if terminated).',
      '- **`arrive()`:** Records arrival for this phase **without blocking** (decrements `unarrived`). Returns arrival phase.',
      '- **`arriveAndAwaitAdvance()`:** Records arrival **and blocks** until all other registered parties arrive and the phase advances. Returns the **next** phase number.',
    ].join('\n'),
    codeSnippet: `Phaser phaser = new Phaser(1); // Coordinator registered (1)
phaser.register();             // Add worker A (now 2)
phaser.register();             // Add worker B (now 3)

// Worker A: arrives and WAITS for others to finish phase 0
int nextPhase = phaser.arriveAndAwaitAdvance();

// Worker B: arrives WITHOUT blocking (can do independent cleanup!)
int arrivedPhase = phaser.arrive();

// Coordinator: triggers phase advance once it arrives too!
phaser.arrive(); // unarrived hits 0 -> phase 0 advances to phase 1!`,
    rubric: [
      'Clearly distinguishes register(), non-blocking arrive(), and blocking arriveAndAwaitAdvance()',
    ],
  }),
  q({
    questionId: 'CON-PH-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of arriveAndDeregister()?',
    hint: 'It **announces you finished the current phase AND unregisters you** (decrements *both* `unarrived` and `registeredParties`) — **without blocking** — so remaining workers aren’t stuck waiting for you in future phases!',
    mentalModel:
      'Imagine a 4-runner relay where Runner 4 pulls out after Lap 1. If Runner 4 just exits without telling anyone, Runners 1, 2, and 3 will wait forever on Lap 2! Calling **`arriveAndDeregister()`** does two things atomically in one shot:\n1. Signals arrival for the **current** phase (unblocking peers if you were the last!).\n2. Decrements **`registeredParties`** by 1 so **future phases only wait for 3 runners**.\n3. Returns immediately without blocking — and if `registeredParties` hits **`0`**, the `Phaser` automatically **terminates**!',
    answerMarkdown: [
      '- Atomically **arrives at the current phase** AND **reduces `registeredParties` by 1**.',
      '- **Non-blocking** — the exiting thread moves on immediately (or ends).',
      '- Future phases no longer wait for the deregistered thread.',
      '- If this call leaves **`registeredParties == 0`**, the `Phaser` **automatically terminates**.',
    ].join('\n'),
    codeSnippet: `Phaser phaser = new Phaser(3); // 3 parties: A, B, C

// Worker C finishes early after Phase 0 and drops out cleanly:
int arrivalPhase = phaser.arriveAndDeregister();
// 1. Current phase (0) unarrived: 3 -> 2 (non-blocking! C moves on right away)
// 2. registeredParties for Phase 1+: 3 -> 2 (A and B will NOT wait for C!)
System.out.println("C exited at phase " + arrivalPhase
    + ", remaining parties=" + phaser.getRegisteredParties()); // 2

// Later, when A and B also call arriveAndDeregister():
// registeredParties drops 2 -> 1 -> 0
// -> Default onAdvance() sees registeredParties == 0 -> terminates Phaser!
System.out.println("After C only, terminated? " + phaser.isTerminated()); // false`,
    rubric: [
      'States it atomically arrives + decrements registeredParties without blocking',
      'Notes automatic termination when registeredParties reaches 0',
    ],
  }),
  q({
    questionId: 'CON-PH-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Phaser support dynamic registration and deregistration of threads?',
    hint: 'Use **`register()`** / **`bulkRegister(int parties)`** to add threads at runtime and **`arriveAndDeregister()`** to remove them — **always register BEFORE handing the task to another thread** (race-condition prevention!)!',
    mentalModel:
      'Unlike `CyclicBarrier` (where `parties` is `final`), `Phaser` lets `registeredParties` rise and fall freely on **every phase**:\n- **Add threads:** `phaser.register()` (1 party) or `phaser.bulkRegister(n)` (`n` parties).\n- **Remove threads:** `phaser.arriveAndDeregister()`.\n\n**Golden concurrency rule:** Always call `phaser.register()` on the **parent/spawning thread *before* calling `executor.execute(childTask)`**! If you call `register()` *inside* the child thread, the parent might already advance the phase and even **terminate** the `Phaser` before the child gets scheduled!',
    answerMarkdown: [
      '- **`register()` / `bulkRegister(n)`:** Dynamically increments `registeredParties` (and `unarrived`) at runtime.',
      '- **`arriveAndDeregister()`:** Dynamically decrements `registeredParties` when a worker finishes early.',
      '- **Critical race-free rule:** Call `register()` on the **spawning thread BEFORE starting the child thread** so the phase doesn’t advance or terminate prematurely.',
    ].join('\n'),
    codeSnippet: `Phaser phaser = new Phaser(1); // Coordinator holds 1 slot while spawning!

for (Task task : tasks) {
    phaser.register(); // RIGHT: register BEFORE submitting child!
    pool.execute(() -> {
        try {
            task.run();
        } finally {
            phaser.arriveAndDeregister();
        }
    });
}
// Now coordinator releases its own slot (if registeredParties > 0, waits or advances):
phaser.arriveAndAwaitAdvance();`,
    rubric: [
      'Names register(), bulkRegister(), and arriveAndDeregister()',
      'Calls out registering BEFORE launching child thread to prevent premature advance/termination',
    ],
  }),
  q({
    questionId: 'CON-PH-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when all registered parties arrive at a phase?',
    hint: 'The last arriving thread calls **`onAdvance(int phase, int registeredParties)`** — if it returns **`true`** (default: when `registeredParties == 0`), the phaser **terminates**; if **`false`**, **`phase` increments by 1**, `unarrived` resets to `registeredParties`, and all waiting threads wake up!',
    mentalModel:
      'Think of **`onAdvance(phase, registeredParties)`** as `Phaser`’s supercharged version of `CyclicBarrier`’s barrier action:\n1. The moment `unarrived` hits `0`, the last arriving thread calls **`onAdvance(currentPhase, registeredParties)`**.\n2. **If `onAdvance()` returns `true`** (default implementation returns `registeredParties == 0`), the `Phaser` enters the **terminated state** (`isTerminated() == true`), wakes all waiters, and every future `arrive*` / `await*` returns a **negative phase number** immediately!\n3. **If `onAdvance()` returns `false`**, `phase` increments (`0 → 1`), `unarrived` resets to `registeredParties`, and all threads parked in `arriveAndAwaitAdvance()` wake up to start the next phase!',
    answerMarkdown: [
      '- The **last arriving thread** invokes **`onAdvance(int phase, int registeredParties)`**.',
      '- If `onAdvance()` returns **`false`**: `phase` increments by `1`, `unarrived` resets to `registeredParties`, and all waiting threads are unparked.',
      '- If `onAdvance()` returns **`true`** (default when `registeredParties == 0`): the `Phaser` **terminates permanently** (`isTerminated() == true`) and unparks all waiters.',
    ].join('\n'),
    codeSnippet: `// Custom onAdvance: run EXACTLY 3 phases (0, 1, 2), then auto-terminate!
Phaser phaser = new Phaser(4) {
    @Override
    protected boolean onAdvance(int phase, int registeredParties) {
        System.out.println("Completed phase " + phase
            + " with " + registeredParties + " registered parties");

        // Return FALSE -> phase increments (0 -> 1 -> 2), unarrived resets, waiters wake up!
        // Return TRUE  -> Phaser terminates permanently (isTerminated() == true)!
        return phase >= 2 || registeredParties == 0;
    }
};

// Timeline for 4 parties looping while (!phaser.isTerminated()) { phaser.arriveAndAwaitAdvance(); }:
// Phase 0 completes -> onAdvance(0, 4) returns false -> advances to phase 1
// Phase 1 completes -> onAdvance(1, 4) returns false -> advances to phase 2
// Phase 2 completes -> onAdvance(2, 4) returns true  -> TERMINATED! (getPhase() < 0)`,
    rubric: [
      'Explains onAdvance() hook and return boolean semantics',
      'Explains phase increment + unarrived reset + unpark waiters',
      'Explains termination condition (registeredParties == 0 or returns true)',
    ],
  }),
  q({
    questionId: 'CON-PH-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Phaser and CyclicBarrier?',
    hint: '**`CyclicBarrier`** = **fixed parties, simpler API, breaks on timeout/error (`BrokenBarrierException`)**. **`Phaser`** = **dynamic parties, non-blocking `arrive()`, `onAdvance()` termination, tiered scaling (no `BrokenBarrierException`)**!',
    mentalModel:
      'Use **`CyclicBarrier`** when you have a **fixed** number of peer threads and want the cleanest, simplest all-or-nothing barrier with built-in `BrokenBarrierException` semantics. Upgrade to **`Phaser`** when the **number of threads changes across phases**, when workers **leave early (`arriveAndDeregister()`)**, when you want **non-blocking arrivals (`arrive()`)**, or when you need **hierarchical (tree) barriers** for huge thread counts!',
    answerMarkdown: [
      '| Feature | `Phaser` | `CyclicBarrier` |',
      '| --- | --- | --- |',
      '| **Party count** | **Dynamic** (`register` / `arriveAndDeregister`) | **Fixed** at construction |',
      '| **Phase action** | Override `onAdvance(phase, parties)` (can terminate!) | Constructor `Runnable` (cannot terminate) |',
      '| **Non-blocking arrival** | **Yes** (`arrive()`) | No (`await()` always blocks) |',
      '| **Broken state** | No `BrokenBarrierException` | **Yes** (`BrokenBarrierException` on failure/timeout) |',
      '| **Scalability** | Supports **tree hierarchy** (parent/child) | Single `ReentrantLock` |',
      '| **Best for** | Dynamic multi-phase workflows | Simple fixed-group lockstep rounds |',
    ].join('\n'),
    codeSnippet: `// 1. CyclicBarrier: FIXED 4 workers, simpler API, throws BrokenBarrierException on error
CyclicBarrier cb = new CyclicBarrier(4, () -> System.out.println("All 4 finished round!"));
// Worker: cb.await(); // Always blocks; CANNOT add a 5th worker or drop out early!

// 2. Phaser: DYNAMIC parties, non-blocking arrive(), custom termination via onAdvance()
Phaser ph = new Phaser(1) {
    @Override
    protected boolean onAdvance(int phase, int parties) {
        System.out.println("Phase " + phase + " merged (" + parties + " active)");
        return phase >= 2 || parties == 0; // Terminate cleanly after 3 phases
    }
};
// Can dynamically register() new workers OR let finished workers call arriveAndDeregister()!`,
    rubric: [
      'Contrasts dynamic vs fixed parties, onAdvance vs Runnable, non-blocking arrive, and broken state',
    ],
  }),
  q({
    questionId: 'CON-PH-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Phaser and CountDownLatch?',
    hint: '**`CountDownLatch`** = **one-shot, fixed countdown (`N → 0`)**. **`Phaser`** = **reusable multi-phase, dynamic parties, custom `onAdvance()`**, and can even mimic `CountDownLatch` using `register()` + `arrive()` + `awaitAdvance(phase)`!',
    mentalModel:
      'Think of `CountDownLatch` as a **single-phase `Phaser` with no dynamic registration**:\n- Use **`CountDownLatch`** when you just need a **simple, one-time** *"wait until N tasks finish"* — less API surface, easier to read.\n- Use **`Phaser`** when you need **multiple phases**, **dynamic task counts** (e.g., tasks spawning sub-tasks dynamically!), or **custom phase-end hooks**.',
    answerMarkdown: [
      '| Feature | `Phaser` | `CountDownLatch` |',
      '| --- | --- | --- |',
      '| **Reusable?** | **Yes** (multi-phase) | **No** (one-shot) |',
      '| **Dynamic count?** | **Yes** (`register` / `deregister`) | **No** (fixed at construction) |',
      '| **Phase numbering** | **Yes** (`0, 1, 2...`, `getPhase()`) | No (just counts down to `0`) |',
      '| **Phase hook** | `onAdvance()` | None |',
      '| **Simplicity** | More flexible / richer API | Minimal & easiest for one-time gates |',
    ].join('\n'),
    codeSnippet: `// Using Phaser to replicate a CountDownLatch-style one-shot wait
// (Even better: works when the number of tasks isn't known up front!)
Phaser doneGate = new Phaser(1); // Coordinator holds 1 slot while registering tasks

for (Runnable task : dynamicTasks) {
    doneGate.register();         // Register BEFORE submitting to pool (no race!)
    pool.execute(() -> {
        try {
            task.run();
        } finally {
            doneGate.arriveAndDeregister(); // Decrement unarrived + leave
        }
    });
}

// Coordinator arrives & waits until ALL registered tasks finish phase 0:
doneGate.arriveAndAwaitAdvance();
System.out.println("All " + dynamicTasks.size() + " tasks finished!");`,
    rubric: [
      'Contrasts reusability, dynamic count, phase numbering, and onAdvance()',
    ],
  }),
  q({
    questionId: 'CON-PH-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have multiple worker threads processing data in three phases. Each phase must finish before the next begins, and the number of workers can change dynamically. How would you use Phaser?',
    hint: 'Subclass `Phaser` and override **`onAdvance(phase, parties)`** to return **`phase >= 2 || parties == 0`** (runs phases **0, 1, 2** then terminates!), register workers with `register()` before starting, and loop `while (!phaser.isTerminated())` calling **`arriveAndAwaitAdvance()`**!',
    mentalModel:
      'Override `onAdvance(phase, registeredParties)` so it logs/merges each completed phase and returns **`true` after phase 2** (`phase >= 2 || registeredParties == 0`). Each worker loops `while (!phaser.isTerminated())`, executes its work for `int p = phaser.getPhase()`, and calls `phaser.arriveAndAwaitAdvance()`! New workers can safely join via `phaser.register()` (before starting) and finishing workers leave via `phaser.arriveAndDeregister()`.',
    answerMarkdown: [
      '- Override **`onAdvance(phase, parties)`** to return **`phase >= 2 || parties == 0`** (exactly 3 phases: `0`, `1`, `2`).',
      '- Register initial & dynamically spawned workers via **`register()`** *before* launching them.',
      '- Workers loop **`while (!phaser.isTerminated())`**, run work for `phaser.getPhase()`, and sync with **`arriveAndAwaitAdvance()`** (or exit early via **`arriveAndDeregister()`**).',
    ].join('\n'),
    codeSnippet: `Phaser phaser = new Phaser(1) {
    @Override
    protected boolean onAdvance(int phase, int parties) {
        System.out.printf("=== Phase %d finished (parties=%d) ===%n", phase, parties);
        return phase >= 2 || parties == 0; // Run phases 0, 1, 2 then terminate!
    }
};

// Spawn workers that all participate across 3 phases:
for (int i = 0; i < 3; i++) {
    phaser.register();
    int id = i;
    pool.execute(() -> {
        while (!phaser.isTerminated()) {
            int p = phaser.getPhase();
            System.out.println("Worker " + id + " running phase " + p);
            phaser.arriveAndAwaitAdvance();
        }
    });
}
phaser.arriveAndDeregister(); // Main steps out so only workers keep phaser alive!`,
    rubric: [
      'Overrides onAdvance to stop cleanly after 3 phases',
      'Shows dynamic register() and while(!isTerminated()) loop',
    ],
  }),
  q({
    questionId: 'CON-PH-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A new worker thread joins the application while other threads are already processing a phase. How would you register it safely with Phaser?',
    hint: '**Call `phaser.register()` from an *already-registered* thread (before spawning the new thread)**, and **check the returned phase `< 0`** (meaning the phaser already terminated)!',
    mentalModel:
      'To avoid the classic race where the existing threads advance or terminate the `Phaser` *right before* the newcomer registers:\n1. **Register from a thread that is *already* holding an unarrived slot in the current phase** — call `int phase = phaser.register()` **before** calling `pool.execute(newWorker)`!\n2. **Always check `if (phase < 0)`** — a negative return value means the `Phaser` has **already terminated**, so don’t launch the worker onto a dead phaser!\n3. Only *after* `register()` returns a non-negative phase do you start the new thread, which will then synchronize at the end of that phase with everyone else.',
    answerMarkdown: [
      '- Call **`int p = phaser.register()`** from an **already-registered** (unarrived) thread **BEFORE** starting the new worker thread.',
      '- Check **`if (p < 0)`** — negative means the `Phaser` is already **terminated**.',
      '- **Why?** Prevents existing parties from completing the phase and terminating the `Phaser` before the newcomer even registers.',
    ].join('\n'),
    codeSnippet: `void spawnDynamicWorker(Phaser phaser, ExecutorService pool, Runnable work) {
    // Call from an ALREADY-registered thread that hasn't arrived yet this phase:
    int registeredPhase = phaser.register();
    if (registeredPhase < 0) {
        System.out.println("Phaser already terminated — skipping new worker");
        return;
    }
    pool.execute(() -> {
        try {
            work.run();
        } finally {
            phaser.arriveAndDeregister();
        }
    });
}`,
    rubric: [
      'Registers from an already-registered thread BEFORE launching worker',
      'Checks negative return value for terminated Phaser',
    ],
  }),
  q({
    questionId: 'CON-PH-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Some worker threads finish their tasks earlier and should not participate in subsequent phases. How would you deregister them without blocking the remaining workers?',
    hint: 'Call **`phaser.arriveAndDeregister()`** (ideally inside a **`finally` block**)! It counts their final arrival **AND** removes them from future phases **immediately without blocking**.',
    mentalModel:
      'Call **`phaser.arriveAndDeregister()`**. It immediately:\n1. Counts the worker’s arrival for the **current** phase (so nobody hangs waiting for it).\n2. Decrements **`registeredParties`** by 1 (so **subsequent phases** proceed with fewer workers).\n3. Returns **without blocking**, allowing the finished worker thread to exit or return to the pool right away!',
    answerMarkdown: [
      '- Call **`phaser.arriveAndDeregister()`** when the worker finishes its last phase (put it in **`finally`** so exceptions never strand peers!).',
      '- It completes the current phase arrival, shrinks `registeredParties` for future phases, and returns **immediately** (non-blocking).',
    ].join('\n'),
    codeSnippet: `pool.execute(() -> {
    boolean doneEarly = false;
    try {
        doPhase0();
        if (noMoreWorkForThisWorker()) {
            doneEarly = true;
            return; // finally calls arriveAndDeregister() — exits cleanly!
        }
        phaser.arriveAndAwaitAdvance(); // Wait for phase 0 -> enter phase 1
        doPhase1();
    } finally {
        if (doneEarly || !phaser.isTerminated()) {
            phaser.arriveAndDeregister(); // Non-blocking exit!
        }
    }
});`,
    rubric: [
      'Calls arriveAndDeregister() in finally block',
      'Explains non-blocking exit and reduced registeredParties for future phases',
    ],
  }),
  q({
    questionId: 'CON-PH-012',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to coordinate a multi-stage parallel processing workflow where the number of participating threads changes during execution. How would you use Phaser to manage synchronization and detect when all phases are complete?',
    hint: 'Combine **4 pieces**: (1) **Coordinator holds `1` initial party** during setup, (2) **`register()` before spawning** any dynamic subtasks, (3) **`arriveAndDeregister()`** in `finally` for finishing tasks, (4) **`onAdvance(phase, parties)`** returning **`phase >= lastPhase || parties == 0`** + **`awaitAdvance()` / `isTerminated()`** to detect completion!',
    mentalModel:
      'Clean production architecture for a dynamic multi-stage pipeline:\n- Create a `Phaser(1)` with `onAdvance(phase, parties)` returning `true` once `phase >= maxPhase` **or** `parties == 0`.\n- **Wait on completion:** Your orchestrator/main thread can deregister itself after spawning initial tasks and wait via **`awaitAdvanceInterruptibly(phase)`** (or check **`phaser.isTerminated()`**).\n- **Every dynamic task:** Calls `phaser.register()` on the spawning thread *before* dispatch, runs its stage, optionally spawns children (which register first!), and calls `phaser.arriveAndDeregister()` in **`finally`** when done.\n- **Observability:** Note `getPhase()` returns a **negative number** once terminated, and `forceTermination()` can abort immediately during emergency shutdown!',
    answerMarkdown: [
      '- Start with **`new Phaser(1)`** and override **`onAdvance(phase, parties)`** to terminate when `phase >= finalPhase || parties == 0`.',
      '- Use **`register()`** *before* launching every dynamic child task, and **`arriveAndDeregister()`** in `finally` when tasks finish.',
      '- Detect full completion using **`phaser.isTerminated()`** (or negative return value from `arrive*` / `register()` / `awaitAdvance()`).',
      '- Use **`forceTermination()`** if you must abort remaining phases during an error/shutdown.',
    ].join('\n'),
    codeSnippet: `Phaser workflow = new Phaser(1) {
    @Override
    protected boolean onAdvance(int phase, int registeredParties) {
        System.out.printf("[Stage %d complete] active parties=%d%n", phase, registeredParties);
        return phase >= 2 || registeredParties == 0;
    }
};

// Stage 0 spawns dynamic Stage 1 subtasks (registered BEFORE execute!):
workflow.register();
pool.execute(() -> {
    try {
        List<Runnable> subTasks = splitDynamicWork();
        for (Runnable sub : subTasks) {
            workflow.register(); // Safe: parent is still registered!
            pool.execute(() -> {
                try { sub.run(); } finally { workflow.arriveAndDeregister(); }
            });
        }
        workflow.arriveAndDeregister(); // Parent hands off to children!
    } catch (Throwable ex) {
        workflow.forceTermination();
    }
});

// Coordinator releases initial party and waits until ALL dynamic phases finish:
int phase = workflow.arriveAndDeregister();
while (!workflow.isTerminated()) {
    phase = workflow.awaitAdvance(phase);
}
System.out.println("All workflow phases finished! terminated=" + workflow.isTerminated());`,
    rubric: [
      'Uses initial party + register-before-spawn + finally arriveAndDeregister()',
      'Overrides onAdvance() to control completion/termination',
      'Detects completion with isTerminated() / negative phase number',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-PH-013',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does a NEGATIVE return value from phaser.register(), phaser.arrive(), or phaser.arriveAndAwaitAdvance() indicate?',
    hint: 'Phases start at `0` and increment `0, 1, 2, ...` — when does the sign bit flip negative?',
    mentalModel:
      'In `Phaser`, the **sign bit (bit 63)** represents the **terminated** state. Any negative return value means the **`Phaser` has already terminated**!',
    answerMarkdown: 'A negative return value indicates that the **`Phaser` has already terminated**.',
    options: [
      { id: 'A', text: 'Another thread timed out at the barrier' },
      { id: 'B', text: 'The Phaser has already terminated' },
      { id: 'C', text: 'The current thread was interrupted' },
      { id: 'D', text: 'No other parties are registered yet' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows negative phase return value means terminated'],
    tags: ['Concurrency', 'Phaser', 'MCQ'],
  }),
  q({
    questionId: 'CON-PH-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Phaser method records a thread’s arrival at the current phase WITHOUT blocking?',
    hint: 'Compare `arrive()`, `arriveAndAwaitAdvance()`, and `register()`.',
    mentalModel:
      '**`arrive()`** decrements the unarrived count and **returns immediately without blocking** (unlike `arriveAndAwaitAdvance()`, which waits until everyone arrives).',
    answerMarkdown: '**`arrive()`** (and `arriveAndDeregister()`) are non-blocking arrivals.',
    options: [
      { id: 'A', text: 'arriveAndAwaitAdvance()' },
      { id: 'B', text: 'awaitAdvance(int phase)' },
      { id: 'C', text: 'arrive()' },
      { id: 'D', text: 'register()' },
    ],
    correctAnswers: ['C'],
    rubric: ['Distinguishes non-blocking arrive() from blocking arriveAndAwaitAdvance()'],
    tags: ['Concurrency', 'Phaser', 'MCQ'],
  }),
  q({
    questionId: 'CON-PH-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'By default, what causes a Phaser to terminate automatically?',
    hint: 'Check the default implementation of `onAdvance(int phase, int registeredParties)`!',
    mentalModel:
      'The default `onAdvance()` literally returns **`registeredParties == 0`**! So as soon as all registered parties deregister (leaving `0`), the `Phaser` automatically terminates.',
    answerMarkdown: 'By default, `Phaser` terminates automatically when **`registeredParties` becomes `0`**.',
    options: [
      { id: 'A', text: 'After completing exactly 1 phase' },
      { id: 'B', text: 'When registeredParties drops to 0' },
      { id: 'C', text: 'When any thread throws an exception' },
      { id: 'D', text: 'When getArrivedParties() equals 0' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows default onAdvance returns registeredParties == 0'],
    tags: ['Concurrency', 'Phaser', 'MCQ'],
  }),
  q({
    questionId: 'CON-PH-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Why should phaser.register() be called on the parent thread BEFORE submitting a child task to an ExecutorService?',
    hint: 'Think about what happens if the parent reaches `arriveAndAwaitAdvance()` before the child thread even starts running!',
    mentalModel:
      'If `register()` were called *inside* the child thread, the parent thread could arrive first, see `unarrived == 0`, **advance the phase**, and even **terminate the `Phaser`** before the child thread gets CPU time!',
    answerMarkdown: 'To prevent existing parties from **advancing the phase or terminating the `Phaser`** before the child thread starts and registers.',
    options: [
      { id: 'A', text: 'Because register() throws IllegalThreadStateException if called from a pool thread' },
      { id: 'B', text: 'Because only the creator thread may call register()' },
      { id: 'C', text: 'To prevent the phase from advancing or terminating before the child thread starts' },
      { id: 'D', text: 'Because register() is not thread-safe' },
    ],
    correctAnswers: ['C'],
    rubric: ['Understands register-before-spawn race prevention'],
    tags: ['Concurrency', 'Phaser', 'MCQ'],
  }),
];
