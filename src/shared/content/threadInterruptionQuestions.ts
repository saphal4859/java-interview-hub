import type { Question } from '../types.js';

const TS = '2026-12-29T15:40:00.000Z';
const BATCH = 'CON-TI-19';
const CONCEPT = 'concurrency.threads-lifecycle.thread-interruption-and-cooperative-cancellation';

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
    groupName: 'Threads & Lifecycle',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'Interruption', 'Cancellation'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const THREAD_INTERRUPTION_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-TI-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is thread interruption in Java, and why is it used?',
    hint: 'A **polite, cooperative signal** (boolean flag) asking a thread to **stop what it’s doing at a safe point** — replacing the dangerous deprecated `Thread.stop()`.',
    mentalModel:
      'Think of thread interruption as **tapping a coworker on the shoulder and saying “hey, we need to stop — please wrap up safely,”** rather than yanking the power cord out of the wall! Java has **no safe forced-kill mechanism** (`Thread.stop()` was deprecated because it corrupts shared state mid-update). Instead, `thread.interrupt()` sets a **boolean interrupt status flag** on the target thread — and wakes it up if it’s blocked in an interruptible method like `sleep()`, `wait()`, or `join()`. It’s used for **request timeouts, graceful shutdowns (`ExecutorService.shutdownNow()`), user cancellations, and cancelling redundant parallel tasks**.',
    answerMarkdown: [
      '- **Definition:** A **cooperative signaling mechanism** built into every Java `Thread` via an internal boolean **interrupt flag**.',
      '- **What it does NOT do:** It never forcibly kills a thread or unwinds its stack mid-operation.',
      '- **Why Java uses it:**',
      '  1. **Graceful shutdown:** `ExecutorService.shutdownNow()` calls `interrupt()` on worker threads.',
      '  2. **Timeout / cancellation:** `Future.cancel(true)` interrupts a slow task.',
      '  3. **Data integrity:** Lets the worker finish/rollback its current step before exiting cleanly.',
    ].join('\n'),
    codeSnippet: `public class InterruptionIntroDemo {
    public static void main(String[] args) throws InterruptedException {
        Thread reportJob = new Thread(() -> {
            int processed = 0;
            // Worker periodically checks the polite cancellation flag:
            while (!Thread.currentThread().isInterrupted()) {
                processed++;
                if (processed % 1_000_000 == 0) {
                    System.out.println("[Worker] Processed rows: " + processed);
                }
            }
            // Safe cleanup before exiting!
            System.out.println("[Worker] Cancellation requested — cleanly exiting at row " + processed);
        }, "report-worker");

        reportJob.start();
        Thread.sleep(50);

        System.out.println("[Main] Sending cooperative interrupt signal...");
        reportJob.interrupt(); // Politely asks reportJob to stop!
        reportJob.join();
        System.out.println("[Main] Worker terminated cleanly.");
    }
}`,
    rubric: ['Frames interruption as cooperative boolean signal', 'Gives real-world uses like shutdownNow() and Future.cancel(true)'],
    tags: ['Interruption', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-TI-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does the interrupt() method work internally?',
    hint: 'It acquires the thread’s internal `interruptLock`, sets **`interrupted = true`**, wakes any **`sleep`/`wait`/`join`/`park`**, or triggers an **`InterruptibleChannel` close**!',
    mentalModel:
      'Under the hood in `java.lang.Thread.interrupt()`, the JVM performs **three clean steps**: **(1)** Checks security permissions (if applicable) and acquires the thread’s internal `interruptLock`. **(2)** Sets the thread’s boolean flag **`interrupted = true`**. **(3)** Calls native `interrupt0()` and invokes any registered `Interruptible` blocker hook — which handles the exact state the thread is in: if **running normally**, only the flag becomes `true`; if blocked in **`sleep()`, `wait()`, or `join()`**, the JVM wakes it up, **clears the flag back to `false`**, and throws **`InterruptedException`**; if parked in **`LockSupport.park()`**, it unparks **with the flag still `true`**; if blocked on an **interruptible NIO channel**, it closes the channel and throws `ClosedByInterruptException`!',
    answerMarkdown: [
      'When `target.interrupt()` runs:',
      '1. **Sets the boolean flag** `target.interrupted = true` (synchronized on internal `interruptLock`).',
      '2. **If target is executing normally (`RUNNABLE`):** Nothing throws — flag stays `true` until checked.',
      '3. **If target is in `sleep()`, `wait()`, `join()`:** JVM wakes it up, **clears flag to `false`**, and throws **`InterruptedException`**.',
      '4. **If target is in `LockSupport.park()`:** Wakes it up immediately, **flag stays `true`** (no exception).',
      '5. **If target is on an NIO `InterruptibleChannel`:** Closes the channel, throws `ClosedByInterruptException`, **flag stays `true`**.',
      '6. **If target is `BLOCKED` on `synchronized`:** Flag becomes `true`, **does NOT wake up** until the monitor is acquired!',
    ].join('\n'),
    codeSnippet: `public class InterruptInternalBehaviorDemo {
    public static void main(String[] args) throws InterruptedException {
        // Case A: Parked thread (LockSupport.park) -> wakes up, flag STAYS true!
        Thread parked = new Thread(() -> {
            System.out.println("[Parked] Going to park...");
            LockSupport.park(); // No InterruptedException thrown!
            System.out.println("[Parked] Woke up! Flag is STILL: " + Thread.currentThread().isInterrupted()); // true
        });
        parked.start();
        Thread.sleep(50);
        parked.interrupt();
        parked.join();

        // Case B: Sleeping thread -> wakes up, throws InterruptedException, flag CLEARED to false!
        Thread sleeping = new Thread(() -> {
            try {
                Thread.sleep(5000);
            } catch (InterruptedException e) {
                System.out.println("[Sleeping] Caught InterruptedException! Flag is now: " + Thread.currentThread().isInterrupted()); // false!
                Thread.currentThread().interrupt(); // Restore it!
            }
        });
        sleeping.start();
        Thread.sleep(50);
        sleeping.interrupt();
        sleeping.join();
    }
}`,
    rubric: ['Distinguishes flag-only vs sleep/wait/join vs park() vs synchronized BLOCKED'],
    tags: ['interrupt()', 'Internals', 'LockSupport'],
  }),
  q({
    questionId: 'CON-TI-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between interrupt(), isInterrupted(), and Thread.interrupted()?',
    hint: '**`interrupt()`** *sets* flag. **`isInterrupted()`** *reads* flag (keeps it). **`Thread.interrupted()`** is **`static`** — *reads AND clears* the **current thread’s** flag!',
    mentalModel:
      'Interviewers test this exact trio constantly! Remember **action + static + side effect**: **(1) `t.interrupt()`** (instance) = **SETS** `t`’s interrupt flag to `true` (and wakes it if blocked). **(2) `t.isInterrupted()`** (instance) = **READS** `t`’s flag **without clearing it**! **(3) `Thread.interrupted()`** (**static!**) = **READS AND CLEARS** (resets to `false`) the **currently executing thread’s** flag! Classic trap: calling `otherThread.interrupted()` still checks and clears the *caller’s* flag, **never** `otherThread`’s!',
    answerMarkdown: [
      '| Method | Instance or Static? | Target Thread | Clears the Flag? | Purpose |',
      '|---|---|---|---|---|',
      '| `t.interrupt()` | Instance | `t` | Sets to `true` | Request interruption / wake blocked thread |',
      '| `t.isInterrupted()` | Instance | `t` | **No** (read-only) | Check if `t` has been interrupted |',
      '| `Thread.interrupted()` | **`static`** | **Current thread only** | **Yes** (resets to `false`) | Read and consume/clear current thread’s flag |',
    ].join('\n'),
    codeSnippet: `public class InterruptMethodsComparison {
    public static void main(String[] args) {
        Thread me = Thread.currentThread();

        // 1. Set interrupt flag on current thread
        me.interrupt();

        // 2. isInterrupted() -> READS flag, DOES NOT CLEAR it!
        System.out.println("isInterrupted() #1: " + me.isInterrupted()); // true
        System.out.println("isInterrupted() #2: " + me.isInterrupted()); // true (unchanged!)

        // 3. Thread.interrupted() -> READS AND CLEARS flag back to false!
        System.out.println("Thread.interrupted() #1: " + Thread.interrupted()); // true (and clears!)
        System.out.println("Thread.interrupted() #2: " + Thread.interrupted()); // false (already cleared!)
        System.out.println("isInterrupted() #3:      " + me.isInterrupted());     // false

        // TRAP: calling worker.interrupted() STILL checks & clears MAIN, NOT worker!
        Thread worker = new Thread(() -> {});
        // worker.interrupted(); // BAD — misleading! Always write Thread.interrupted().
    }
}`,
    rubric: ['Distinguishes set vs read-only vs read-and-clear', 'Highlights Thread.interrupted() is static on current thread'],
    tags: ['interrupt()', 'isInterrupted()', 'Thread.interrupted()'],
  }),
  q({
    questionId: 'CON-TI-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when a thread is interrupted while executing Thread.sleep()?',
    hint: 'It **wakes up immediately**, throws **`InterruptedException`**, and its interrupt flag is **cleared back to `false`**!',
    mentalModel:
      'Three exact things happen in sequence: **(1)** The sleeping thread **immediately wakes up** from `TIMED_WAITING` (it does *not* wait for the remaining sleep time!). **(2)** The JVM **clears its interrupt flag back to `false`**! **(3)** `Thread.sleep()` throws **`InterruptedException`**, transferring control directly into the `catch (InterruptedException e)` block. That’s why if you catch `InterruptedException` and swallow it silently without restoring `Thread.currentThread().interrupt()`, you’ve completely erased the fact that anyone ever asked this thread to stop!',
    answerMarkdown: [
      '1. **Wakes up immediately** from `TIMED_WAITING` (remaining sleep time is skipped).',
      '2. **Interrupt status is cleared** (`isInterrupted()` becomes **`false`**).',
      '3. **`InterruptedException` is thrown** from `Thread.sleep()`.',
      '- **Critical rule:** Inside `catch (InterruptedException e)`, either propagate the exception, cleanly exit the task, or restore the flag with **`Thread.currentThread().interrupt()`**.',
    ].join('\n'),
    codeSnippet: `public class InterruptDuringSleepDemo {
    public static void main(String[] args) throws InterruptedException {
        Thread sleeper = new Thread(() -> {
            long start = System.currentTimeMillis();
            try {
                System.out.println("[Sleeper] Sleeping for 10 seconds...");
                Thread.sleep(10_000);
                System.out.println("[Sleeper] This line will NOT run!");
            } catch (InterruptedException e) {
                long elapsed = System.currentTimeMillis() - start;
                System.out.println("[Sleeper] Woke up early after " + elapsed + " ms!");
                System.out.println("[Sleeper] Flag inside catch: " + Thread.currentThread().isInterrupted()); // false!

                // Restore flag so callers higher up the stack still know we were interrupted:
                Thread.currentThread().interrupt();
                System.out.println("[Sleeper] Flag after restore: " + Thread.currentThread().isInterrupted()); // true!
            }
        }, "sleeper");

        sleeper.start();
        Thread.sleep(200);
        sleeper.interrupt(); // Interrupts sleep after ~200ms!
        sleeper.join();
    }
}`,
    rubric: ['Names immediate wake-up, InterruptedException, and cleared flag'],
    tags: ['sleep()', 'InterruptedException'],
  }),
  q({
    questionId: 'CON-TI-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does calling interrupt() immediately terminate a thread?',
    hint: '**No!** It only **sets a boolean flag** (and wakes interruptible blocking calls). A thread stops **only if its code cooperates**!',
    mentalModel:
      'I answer decisively: “**No — `interrupt()` NEVER immediately terminates a thread.**” It only **sets the thread’s interrupt flag to `true`** and wakes up interruptible blocking methods (like `sleep()`, `wait()`, `join()`). If a thread is running a tight CPU loop or catches and ignores `InterruptedException`, it will **keep running happily forever**! Termination happens **only when the thread’s own code chooses to respond** — by checking `isInterrupted()` or exiting when `InterruptedException` is thrown.',
    answerMarkdown: [
      '- **No.** `interrupt()` is purely a **request**, not a forced kill.',
      '- **If running a non-blocking loop without checking `isInterrupted()`:** The thread **never stops**.',
      '- **If catching and ignoring `InterruptedException`:** The thread swallows the signal and keeps running.',
      '- **Thread stops only when:** Its code explicitly checks `isInterrupted()` / handles `InterruptedException` and returns from `run()`.',
    ].join('\n'),
    codeSnippet: `// WITHOUT cooperation (BUG): thread IGNORES interrupt() and runs forever!
Thread stubborn = new Thread(() -> {
    long count = 0;
    while (count < 5) {
        try {
            Thread.sleep(200);
        } catch (InterruptedException e) {
            // SWALLOWED! Interrupt flag is now false and loop keeps running!
            System.out.println("[Stubborn] Ignoring interrupt...");
        }
        count++;
    }
});

// WITH cooperation (CORRECT): thread checks flag AND exits cleanly on InterruptedException!
Thread cooperative = new Thread(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        try {
            Thread.sleep(200);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // Restore flag
            System.out.println("[Cooperative] Stopping gracefully!");
            break; // Exit loop immediately!
        }
    }
});`,
    rubric: ['Answers No clearly', 'Contrasts swallowed vs cooperative handling'],
    tags: ['interrupt()', 'Cooperative Cancellation'],
  }),
  q({
    questionId: 'CON-TI-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is InterruptedException, and when is it thrown?',
    hint: 'A **checked exception** thrown by blocking methods (`sleep`, `wait`, `join`, `BlockingQueue.take`, `Semaphore.acquire`) when a thread is interrupted **while waiting OR before entering**!',
    mentalModel:
      '`InterruptedException` is a **checked exception** in `java.lang` designed by Java to force developers to explicitly think about cancellation whenever a thread blocks! It is thrown by **interruptible blocking methods** — such as **`Thread.sleep()`**, **`Object.wait()`**, **`Thread.join()`**, **`BlockingQueue.take()/put()`**, **`Semaphore.acquire()`**, **`CountDownLatch.await()`**, and **`ReentrantLock.lockInterruptibly()`**. Subtle bonus detail: if a thread’s interrupt flag is **already `true`** *before* calling `sleep()`/`wait()`/`join()`, those methods throw `InterruptedException` **immediately** without blocking at all!',
    answerMarkdown: [
      '- **Type:** **Checked exception** (`extends Exception`) — compiler forces you to `catch` or `throws` it.',
      '- **Thrown when:** A thread is interrupted **while blocked inside** (or **already has its flag set upon entering**) an interruptible blocking operation:',
      '  - `Thread.sleep()`, `Object.wait()`, `Thread.join()`',
      '  - `BlockingQueue.take()` / `put()`',
      '  - `Semaphore.acquire()`, `CountDownLatch.await()`, `CyclicBarrier.await()`',
      '  - `ReentrantLock.lockInterruptibly()`, `Future.get()`',
      '- **Side effect:** Always **clears the thread’s interrupt flag back to `false`** when thrown.',
    ].join('\n'),
    codeSnippet: `public class AlreadyInterruptedDemo {
    public static void main(String[] args) {
        // Set flag BEFORE calling sleep():
        Thread.currentThread().interrupt();

        try {
            System.out.println("About to sleep 5 seconds...");
            Thread.sleep(5000); // Throws IMMEDIATELY without sleeping!
        } catch (InterruptedException e) {
            System.out.println("Threw InterruptedException immediately!");
            System.out.println("Flag cleared to: " + Thread.currentThread().isInterrupted()); // false
            Thread.currentThread().interrupt(); // Restore!
        }
    }
}`,
    rubric: ['Identifies checked exception and key blocking APIs', 'Notes immediate throw if flag is pre-set'],
    tags: ['InterruptedException', 'Blocking APIs'],
  }),
  q({
    questionId: 'CON-TI-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does InterruptedException clear the thread’s interrupted status?',
    hint: 'So the thread **doesn’t accidentally trigger another `InterruptedException`** inside cleanup code (e.g., logging, closing a connection, releasing a latch) right after catching it!',
    mentalModel:
      'Think about what happens the moment you catch `InterruptedException`: your thread needs to **clean up safely** — maybe write a log message, flush a buffer, or call a quick cleanup method that internally calls `Thread.sleep(10)` or `queue.put()`! **If the interrupt flag stayed `true`**, the very next interruptible method inside your `catch`/`finally` block would *immediately blow up with another `InterruptedException`*, aborting your cleanup halfway through! Clearing the flag means **“I have delivered the interruption event to you via this exception — now *you* decide whether to exit, propagate, or re-set the flag for callers above you.”**',
    answerMarkdown: [
      '1. **Allows safe cleanup:** Once delivered via `InterruptedException`, the cleared flag lets `catch`/`finally` blocks run cleanup calls (flushing buffers, closing resources) without immediately re-throwing another `InterruptedException`.',
      '2. **Follows single-delivery semantics:** Analogous to `Thread.interrupted()` — the signal has been consumed and handed to the catching frame.',
      '3. **Prevents infinite interruption loops:** A caller that chooses to handle and recover from the interruption starts from a clean state.',
      '- **Trade-off:** If you *don’t* propagate `InterruptedException` or stop right away, **you must manually call `Thread.currentThread().interrupt()`** so upper layers don’t lose the cancellation signal!',
    ].join('\n'),
    codeSnippet: `public class ClearedFlagCleanupDemo {
    public static void main(String[] args) {
        Thread.currentThread().interrupt();

        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            // Flag was AUTOMATICALLY cleared to false!
            // That lets cleanup() safely run a brief blocking call without instantly throwing again:
            try {
                System.out.println("Running safe cleanup step (flag=" + Thread.currentThread().isInterrupted() + ")...");
                Thread.sleep(50); // Succeeds because flag is false!
                System.out.println("Cleanup finished cleanly.");
            } catch (InterruptedException ignored) {
                Thread.currentThread().interrupt();
            }

            // Now restore flag so higher-level caller/executor STILL knows we were interrupted!
            Thread.currentThread().interrupt();
            System.out.println("Flag restored for caller: " + Thread.currentThread().isInterrupted()); // true
        }
    }
}`,
    rubric: ['Explains safe cleanup and single-delivery semantics', 'Reminds to restore flag when not propagating'],
    tags: ['InterruptedException', 'Design Rationale'],
  }),
  q({
    questionId: 'CON-TI-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How should you handle InterruptedException when you cannot propagate it further?',
    hint: '**Golden rule:** Never swallow it silently! Always call **`Thread.currentThread().interrupt()`** inside the `catch` block to **restore the interrupt status**!',
    mentalModel:
      'Whenever you’re implementing **`Runnable.run()`** (or a Spring method whose signature can’t declare `throws InterruptedException`), you **must NOT leave the `catch` block empty** — that silently swallows cancellation and breaks `ExecutorService.shutdownNow()`! The **standard Java best practice** is a two-step pattern: **(1) Call `Thread.currentThread().interrupt()`** to immediately restore the cleared interrupt flag, and **(2) Exit/clean up gracefully** (or break out of the loop). That way, higher-level code (like the thread pool or caller framework) still sees that this thread was interrupted!',
    answerMarkdown: [
      '- **Rule 1 — Never swallow it:** An empty `catch (InterruptedException e) {}` breaks cancellation and shutdown.',
      '- **Rule 2 — Restore the flag:** Call **`Thread.currentThread().interrupt();`** inside `catch`.',
      '- **Rule 3 — Stop or clean up:** Break out of your processing loop and release any resources cleanly.',
      '- **Rule 4 — Don’t wrap and discard status:** If you wrap into a `RuntimeException`, restore the flag *before* throwing.',
      '- **Special exception:** Only when you *own* the entire thread lifecycle (e.g., `main()` exiting) is handling without re-interrupting acceptable.',
    ].join('\n'),
    codeSnippet: `// WITHOUT restoring flag (BAD — breaks ExecutorService shutdownNow()!):
Runnable badTask = () -> {
    while (true) {
        try {
            Thread.sleep(500);
        } catch (InterruptedException e) {
            // BAD: swallowed! Flag is false! Loop runs forever and pool hangs on shutdown!
        }
    }
};

// WITH restoring flag (BEST PRACTICE — golden Java concurrency rule!):
Runnable goodTask = () -> {
    while (!Thread.currentThread().isInterrupted()) {
        try {
            Thread.sleep(500);
            System.out.println("Processing next batch...");
        } catch (InterruptedException e) {
            // 1. Restore the cleared interrupt flag immediately
            Thread.currentThread().interrupt();
            // 2. Break out & clean up gracefully!
            System.out.println("Interrupted — stopping batch job cleanly.");
            break;
        }
    }
};`,
    rubric: ['Shows Thread.currentThread().interrupt() restoration', 'Explains why empty catch breaks shutdownNow()'],
    tags: ['InterruptedException', 'Best Practice'],
  }),
  q({
    questionId: 'CON-TI-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is cooperative cancellation, and how is it different from forcibly terminating a thread?',
    hint: '**Cooperative:** Caller *requests* cancellation; worker checks at safe checkpoints & **cleans up / commits atomically**. **Forced:** Kills thread mid-instruction -> **corrupted invariants & leaked locks**!',
    mentalModel:
      'In **cooperative cancellation**, the caller asks a task to stop (using `thread.interrupt()` or a `volatile boolean cancelled` flag), and the **worker itself decides *when* to stop** — right after finishing its current atomic unit of work, closing DB connections, rolling back uncommitted transactions, and releasing locks cleanly! Contrast that with **forcible termination** (like deprecated `Thread.stop()`), which kills the thread mid-bytecode — potentially leaving a bank account debited without being credited, a file half-written, or a monitor lock stuck permanently corrupted!',
    answerMarkdown: [
      '| Aspect | Cooperative Cancellation (`interrupt()` / `volatile`) | Forced Termination (`Thread.stop()`) |',
      '|---|---|---|',
      '| **Who decides stop point?** | The **worker thread** (at a safe checkpoint) | The **external caller** (anywhere mid-instruction) |',
      '| **Shared data safety** | **Safe** — finishes/rolls back current unit of work | **Unsafe** — can leave objects half-mutated/corrupted |',
      '| **Resource cleanup** | Runs `finally`, closes DB/file handles | May corrupt invariants & leak native resources |',
      '| **Works with blocking calls?** | `interrupt()` wakes `sleep`/`wait`/`join`/`BlockingQueue` | Throws async `ThreadDeath` anywhere |',
      '| **Status in Java** | **Recommended standard** | **Deprecated (removed in newer JDKs)** |',
    ].join('\n'),
    codeSnippet: `class OrderBatchProcessor implements Runnable {
    // Option 1: Combine volatile flag (optional) + Thread.isInterrupted() (standard!)
    private volatile boolean cancelled = false;

    public void cancel() {
        cancelled = true;
    }

    @Override
    public void run() {
        int orderId = 1;
        while (!cancelled && !Thread.currentThread().isInterrupted()) {
            // Safe checkpoint: each order is processed atomically before checking cancel again!
            processSingleOrderAtomically(orderId++);
        }
        System.out.println("Safely stopped after order #" + (orderId - 1) + " — ZERO corrupted state!");
    }

    private void processSingleOrderAtomically(int id) {
        try {
            Thread.sleep(50);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // Propagate stop signal to loop condition
        }
    }
}`,
    rubric: ['Contrasts safe checkpoints vs mid-instruction corruption', 'Mentions interrupt() and volatile flag'],
    tags: ['Cooperative Cancellation', 'Safety'],
  }),
  q({
    questionId: 'CON-TI-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why are Thread.stop(), Thread.suspend(), and Thread.resume() deprecated?',
    hint: '**`stop()`** releases all monitors mid-update (**corrupted state!**). **`suspend()`** pauses the thread **while HOLDING all monitors** (**instant deadlock!**).',
    mentalModel:
      'Every interviewer loves this pair because their bugs are **exact opposites**! **`Thread.stop()`** is unsafe because it throws an asynchronous `ThreadDeath` error that **unlocks EVERY monitor lock** the thread currently holds — exposing half-modified, completely inconsistent objects (like a bank transfer where money was subtracted from Account A before being added to Account B!) to other threads! **`Thread.suspend()` / `resume()`** are **deadlock-prone** because a suspended thread **freezes while STILL HOLDING all its monitor locks** — if the thread responsible for calling `resume()` tries to acquire one of those same locks, the entire application deadlocks permanently! *(In modern JDKs, `stop()`, `suspend()`, and `resume()` throw `UnsupportedOperationException`!)*',
    answerMarkdown: [
      '- **`Thread.stop()` — Inherently unsafe (Data Corruption):**',
      '  - Unwinds the stack immediately and **releases all held monitor locks**.',
      '  - Any object modified inside a `synchronized` block is left **half-updated and corrupted** for other threads to see.',
      '- **`Thread.suspend()` & `Thread.resume()` — Deadlock-Prone:**',
      '  - `suspend()` pauses the target thread **WITHOUT releasing its monitor locks**.',
      '  - If the controller thread tries to acquire that same lock before calling `resume()`, both threads **deadlock permanently**!',
      '- **Modern Java replacement:** Use **`interrupt()`** (or `volatile` flags) instead of `stop()`, and **`wait()/notifyAll()` / `Condition` / `LockSupport`** instead of `suspend()/resume()`.',
    ].join('\n'),
    codeSnippet: `// WHY Thread.stop() CORRUPTS DATA (conceptual bank transfer example):
synchronized (accountsLock) {
    accountA.balance -= 500;
    // <--- If Thread.stop() struck RIGHT HERE:
    //      accountsLock is RELEASED automatically,
    //      and ₹500 vanished into thin air!
    accountB.balance += 500;
}

// WHY Thread.suspend() DEADLOCKS:
// 1. Worker acquires System.out (or DB pool) lock, then main calls worker.suspend()
//    -> Worker is frozen WHILE HOLDING the lock!
// 2. Main tries System.out.println("Resuming worker...") before calling worker.resume()
//    -> Main blocks waiting for Worker's lock -> PERMANENT DEADLOCK!

// MODERN REPLACEMENT: Use interrupt() + safe checkpoints (or wait()/notifyAll())!`,
    rubric: ['Explains stop() releases locks causing corruption', 'Explains suspend() keeps locks causing deadlock'],
    tags: ['Deprecated', 'stop()', 'suspend()', 'Safety'],
  }),
  q({
    questionId: 'CON-TI-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread is executing an infinite loop without blocking operations. Another thread calls interrupt() on it. Will the thread stop automatically? How would you implement cancellation?',
    hint: '**No!** Without a blocking call, `interrupt()` only sets the flag to `true` — you **must poll `!Thread.currentThread().isInterrupted()`** in the loop condition!',
    mentalModel:
      '**No — it will NOT stop automatically!** Because there are no blocking operations (`sleep`/`wait`/`join`) inside the loop, calling `worker.interrupt()` merely flips the internal boolean flag to `true` and does nothing else. To cancel it cleanly, simply check **`while (!Thread.currentThread().isInterrupted())`** as the loop condition — and optionally check `isInterrupted()` inside heavy inner steps too! *(Alternative: a `volatile boolean running = true;` flag also works for pure CPU loops, though `interrupt()` is preferred because it handles blocking calls too!)*',
    answerMarkdown: [
      '- **Will it stop automatically?** **No.** Without blocking calls, `interrupt()` only sets the boolean flag to `true`.',
      '- **Fix:** Poll **`!Thread.currentThread().isInterrupted()`** in the loop condition so the thread exits cooperatively.',
      '- **Why prefer `isInterrupted()` over a plain `volatile boolean`?** It uses the standard JDK cancellation contract and works seamlessly even if you later add `sleep()`, `wait()`, or `BlockingQueue.take()` inside the loop.',
    ].join('\n'),
    codeSnippet: `public class CpuLoopCancellationDemo {
    public static void main(String[] args) throws InterruptedException {
        // WITHOUT checking isInterrupted() -> runs FOREVER even after interrupt()!
        // while (true) { computeNextPrime(); }

        // WITH checking isInterrupted() -> stops cleanly within microseconds!
        Thread cpuWorker = new Thread(() -> {
            long iterations = 0;
            while (!Thread.currentThread().isInterrupted()) {
                iterations++; // Pure CPU work, NO sleep()/wait()
            }
            System.out.println("Cancelled cleanly after " + iterations + " iterations!");
        }, "prime-worker");

        cpuWorker.start();
        Thread.sleep(50);
        cpuWorker.interrupt(); // Sets flag -> loop condition turns false!
        cpuWorker.join();
    }
}`,
    rubric: ['States thread will NOT stop automatically', 'Shows while(!Thread.currentThread().isInterrupted())'],
    tags: ['Scenario', 'CPU Loop', 'isInterrupted()'],
  }),
  q({
    questionId: 'CON-TI-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread is sleeping when another thread interrupts it. What happens to the sleeping thread, and what is its interrupt status afterward?',
    hint: 'Wakes up immediately, throws **`InterruptedException`**, and its interrupt status is **`false` (cleared)**!',
    mentalModel:
      'The moment another thread calls `sleeper.interrupt()`, the sleeping thread **immediately wakes up from `TIMED_WAITING`**, the JVM **clears its interrupt flag back to `false`**, and `Thread.sleep()` throws **`InterruptedException`**. Inside the `catch` block, `Thread.currentThread().isInterrupted()` prints **`false`** — unless you explicitly call `Thread.currentThread().interrupt()` to restore it to `true`!',
    answerMarkdown: [
      '1. **Wakes up immediately** (does not finish remaining sleep time).',
      '2. **Throws `InterruptedException`** (jumps to `catch` block).',
      '3. **Interrupt status afterward:** **`false`** (cleared automatically by the JVM when throwing `InterruptedException`).',
      '4. **Action required:** Call `Thread.currentThread().interrupt()` in `catch` if upper callers/executors need to see the interrupted status.',
    ].join('\n'),
    codeSnippet: `Thread sleeper = new Thread(() -> {
    try {
        Thread.sleep(10_000);
    } catch (InterruptedException e) {
        // RIGHT HERE, interrupt status is FALSE (cleared by JVM)!
        System.out.println("In catch block -> isInterrupted(): " + Thread.currentThread().isInterrupted()); // false

        // Restore flag so caller sees true:
        Thread.currentThread().interrupt();
        System.out.println("After restore  -> isInterrupted(): " + Thread.currentThread().isInterrupted()); // true
    }
});

sleeper.start();
Thread.sleep(100);
sleeper.interrupt();
sleeper.join();`,
    rubric: ['Identifies immediate wake-up, InterruptedException, and false status'],
    tags: ['Scenario', 'sleep()', 'Interrupt Flag'],
  }),
  q({
    questionId: 'CON-TI-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You catch an InterruptedException inside a method but cannot throw it to the caller. How should you handle the interruption correctly?',
    hint: 'Restore the interrupt flag with **`Thread.currentThread().interrupt()`** and exit/clean up promptly — **never** write an empty `catch` block!',
    mentalModel:
      'When a method signature cannot declare `throws InterruptedException` (for example, inside `Runnable.run()`, `Consumer.accept()`, or a Spring `@Scheduled` method), you must **never swallow it**! Always do two things: **(1) Call `Thread.currentThread().interrupt()`** to restore the interrupt status that the JVM cleared, and **(2) Return / break out / clean up** (or throw an unchecked exception if your API contract expects failure). That preserves the cancellation signal for the thread pool or any outer loop checking `isInterrupted()`.',
    answerMarkdown: [
      '1. **Restore the cleared flag:** `Thread.currentThread().interrupt();`',
      '2. **Log at appropriate level** (e.g., `log.warn(...)` or `log.debug(...)` — don’t spam stack traces on graceful shutdown).',
      '3. **Stop/exit cleanly** (`break` or `return`), releasing any open resources.',
      '- **Never:** `catch (InterruptedException e) {}` or `e.printStackTrace();` alone — both destroy the interrupt signal!',
    ].join('\n'),
    codeSnippet: `// Example: inside a Runnable or helper method that CANNOT throw InterruptedException
public void fetchWithRetry() {
    for (int attempt = 1; attempt <= 5; attempt++) {
        try {
            if (callRemoteApi()) return;
            Thread.sleep(200L * attempt); // Exponential backoff
        } catch (InterruptedException e) {
            // CORRECT: Restore flag + stop retrying immediately!
            Thread.currentThread().interrupt();
            System.out.println("Retry aborted due to interruption on attempt " + attempt);
            return;
        }
    }
}

private boolean callRemoteApi() { return false; }`,
    rubric: ['Shows Thread.currentThread().interrupt() and immediate exit'],
    tags: ['Scenario', 'InterruptedException', 'Best Practice'],
  }),
  q({
    questionId: 'CON-TI-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A worker thread is performing a long-running task involving multiple processing steps. How would you design it so that it can be cancelled safely without corrupting shared data?',
    hint: 'Break work into **small atomic checkpoints**, poll **`isInterrupted()` between steps**, handle `InterruptedException` cleanly, and **rollback/flush inside `try/finally`**!',
    mentalModel:
      'Think of a multi-step pipeline (like importing a 100k-row CSV or processing a batch of payments): **never check for cancellation in the middle of mutating shared state!** Instead, break the job into **discrete, atomic steps** (Step 1: validate, Step 2: compute, Step 3: persist chunk). Place a **`if (Thread.currentThread().isInterrupted())` checkpoint *between* steps** (or commit chunks in DB transactions!). If cancelled mid-pipeline, **roll back any uncommitted partial work**, close streams in **`try-with-resources`**, restore the interrupt flag if `InterruptedException` occurred, and record the job’s final checkpoint offset so it can even resume later!',
    answerMarkdown: [
      '1. **Chunk into atomic steps:** Each step leaves shared state consistent on completion.',
      '2. **Check cancellation between steps:** Use a small helper `checkCancelled()` checking `Thread.currentThread().isInterrupted()`.',
      '3. **Transactional / staged writes:** Write to a temporary buffer or DB transaction; **commit only complete chunks**, **rollback** partial ones.',
      '4. **Safe resource cleanup:** Wrap files/connections in `try-with-resources` / `finally`.',
      '5. **Record progress:** Save last committed checkpoint ID for resumability/idempotency.',
    ].join('\n'),
    codeSnippet: `class SafeMultiStepJob implements Runnable {
    private final List<String> chunks = List.of("chunk-1", "chunk-2", "chunk-3", "chunk-4");
    private String lastCommitted = "NONE";

    @Override
    public void run() {
        try {
            for (String chunk : chunks) {
                // Safe checkpoint BETWEEN atomic chunks — never mid-write!
                checkCancelled();

                // Atomic unit of work (e.g., DB transaction):
                String staged = validateAndTransform(chunk);
                checkCancelled();

                commitTransaction(staged);
                lastCommitted = chunk;
            }
            System.out.println("All chunks completed! Last committed: " + lastCommitted);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // Restore flag
            rollbackUncommitted();
            System.out.println("Safely cancelled! Clean resume point: " + lastCommitted);
        }
    }

    private void checkCancelled() throws InterruptedException {
        if (Thread.currentThread().isInterrupted()) {
            throw new InterruptedException("Task cancelled at safe checkpoint");
        }
    }

    private String validateAndTransform(String chunk) throws InterruptedException {
        Thread.sleep(150);
        return chunk.toUpperCase();
    }
    private void commitTransaction(String data) { System.out.println("Committed: " + data); }
    private void rollbackUncommitted() { System.out.println("Rolled back uncommitted temp buffer."); }
}`,
    rubric: ['Places checkpoints between atomic units', 'Uses rollback/finally for consistency and resumability'],
    tags: ['Scenario', 'Architecture', 'Safe Cancellation'],
  }),
  q({
    questionId: 'CON-TI-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'You call interrupt() on a thread that is waiting inside Object.wait(). What happens to the thread, its interrupted status, and the monitor lock?',
    hint: 'Must **RE-ACQUIRE the monitor lock first** (may briefly enter **`BLOCKED`**!), then **throws `InterruptedException`** with its interrupt flag **cleared to `false`**!',
    mentalModel:
      'This is a **favorite senior Java concurrency question** because candidates forget the **monitor lock step**! When you call `interrupt()` on a thread waiting inside `obj.wait()`: **(1) Thread leaves the wait set**, but it **cannot enter its `catch (InterruptedException)` block until it RE-ACQUIRES `obj`’s monitor lock!** So if another thread currently holds `obj`, the interrupted thread briefly transitions **`WAITING` → `BLOCKED`**! **(2) Once it re-acquires the monitor**, `wait()` throws **`InterruptedException`** (so inside `catch`, it **holds the monitor lock**!). **(3) Its interrupt status is cleared back to `false`**!',
    answerMarkdown: [
      '1. **Monitor lock:** The thread **must re-acquire `obj`’s monitor lock** before resuming — if another thread still holds it, the thread temporarily enters **`BLOCKED`**. Inside the `catch (InterruptedException)` block, the thread **holds the monitor lock again** (and releases it when exiting `synchronized`).',
      '2. **Exception thrown:** `obj.wait()` throws **`InterruptedException`** once the monitor is re-acquired.',
      '3. **Interrupt status:** **Cleared back to `false`** by the JVM when `InterruptedException` is thrown.',
    ].join('\n'),
    codeSnippet: `public class InterruptWaitDemo {
    private static final Object MONITOR = new Object();

    public static void main(String[] args) throws InterruptedException {
        Thread waiter = new Thread(() -> {
            synchronized (MONITOR) {
                try {
                    System.out.println("[Waiter] Calling MONITOR.wait() (releases monitor)...");
                    MONITOR.wait(); // WAITING
                } catch (InterruptedException e) {
                    // 1. We HOLD MONITOR again right here!
                    System.out.println("[Waiter] Holds MONITOR in catch? " + Thread.holdsLock(MONITOR)); // true!
                    // 2. Interrupt flag was CLEARED back to false!
                    System.out.println("[Waiter] Interrupt flag in catch: " + Thread.currentThread().isInterrupted()); // false!
                    // 3. Restore flag:
                    Thread.currentThread().interrupt();
                }
            } // MONITOR released here
        }, "waiter");

        waiter.start();
        Thread.sleep(100);

        synchronized (MONITOR) {
            waiter.interrupt(); // Waiter moves WAITING -> BLOCKED until main exits synchronized!
            Thread.sleep(100);
            System.out.println("[Main] Waiter state while main still holds MONITOR: " + waiter.getState()); // BLOCKED!
        } // Main releases MONITOR -> Waiter acquires MONITOR -> enters catch block!

        waiter.join();
    }
}`,
    rubric: ['Explains re-acquiring monitor lock via BLOCKED', 'Confirms Thread.holdsLock is true in catch and flag is false'],
    tags: ['Scenario', 'wait()', 'Monitor Lock', 'Trap'],
  }),
  q({
    questionId: 'CON-TI-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside main(), you call worker.interrupt(); and immediately check boolean flag = worker.interrupted();. Which thread’s interrupt status does flag actually contain?',
    hint: 'Check whether **`interrupted()` is `static` or an instance method**!',
    mentalModel:
      'Classic static-method trap! **`Thread.interrupted()` is a `static` method** that ALWAYS checks **and clears** the **currently executing thread (`main`)**, *NOT* `worker`! So `flag` is **`false`** (assuming `main` wasn’t interrupted), and `worker`’s interrupt flag remains **`true`** untouched! Always use **`worker.isInterrupted()`** to inspect another thread!',
    answerMarkdown:
      '**Correct Answer: B.** `interrupted()` is a **`static` method** — calling `worker.interrupted()` still checks and clears **`main`’s** interrupt flag, leaving `worker`’s flag untouched (`true`).',
    options: [
      { id: 'A', text: 'true (checks and clears worker’s interrupt flag).' },
      { id: 'B', text: 'false (checks and clears main’s interrupt flag, NOT worker’s).' },
      { id: 'C', text: 'true (read-only check on worker’s interrupt flag).' },
      { id: 'D', text: 'Throws IllegalThreadStateException.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `Thread worker = new Thread(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        // running...
    }
});
worker.start();
worker.interrupt(); // Sets WORKER's interrupt flag to true

// TRAP: interrupted() is STATIC — calling worker.interrupted() checks & clears MAIN, NOT worker!
boolean wrong = worker.interrupted(); // false (checked main!)
boolean right = worker.isInterrupted(); // true (checked worker, did NOT clear!)
System.out.printf("wrong=%s, right=%s%n", wrong, right);
// Output: wrong=false, right=true`,
    rubric: ['Catches static Thread.interrupted() trap'],
    tags: ['MCQ', 'Thread.interrupted()', 'Trap'],
  }),
  q({
    questionId: 'CON-TI-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'The current thread calls Thread.currentThread().interrupt(); followed by System.out.println(Thread.interrupted() + ", " + Thread.interrupted());. What is printed?',
    hint: '`Thread.interrupted()` **clears** the flag after returning it!',
    mentalModel:
      'The first `Thread.interrupted()` sees `true`, **resets the flag to `false`**, and returns **`true`**. The second `Thread.interrupted()` sees the newly cleared flag and returns **`false`**! So it prints **`true, false`**.',
    answerMarkdown:
      '**Correct Answer: B.** The first call returns `true` **and clears the flag**, so the second call immediately returns `false`.',
    options: [
      { id: 'A', text: 'true, true' },
      { id: 'B', text: 'true, false' },
      { id: 'C', text: 'false, false' },
      { id: 'D', text: 'Throws InterruptedException' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Set interrupt flag on the CURRENT thread:
Thread.currentThread().interrupt();

// 1st call to Thread.interrupted():
//   - Returns TRUE (flag was set)
//   - Side effect: CLEARS the flag back to FALSE!
boolean first = Thread.interrupted();

// 2nd call to Thread.interrupted():
//   - Flag is already cleared -> returns FALSE!
boolean second = Thread.interrupted();

System.out.println(first + ", " + second); // Output: true, false`,
    rubric: ['Understands Thread.interrupted() clears the flag'],
    tags: ['MCQ', 'Thread.interrupted()'],
  }),
  q({
    questionId: 'CON-TI-018',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread B is in the BLOCKED state waiting to enter a synchronized(lock) block held by Thread A. Another thread calls threadB.interrupt(). What happens?',
    hint: 'Can intrinsic **`synchronized` monitor acquisition** be interrupted?',
    mentalModel:
      'No! **Intrinsic `synchronized` lock acquisition is NOT interruptible!** Calling `threadB.interrupt()` sets `threadB`’s flag to `true`, **but Thread B stays stuck in `BLOCKED`** until Thread A releases the monitor — no `InterruptedException` is thrown! *(If you need interruptible lock waiting, use **`ReentrantLock.lockInterruptibly()`** instead!)*',
    answerMarkdown:
      '**Correct Answer: C.** Waiting to enter a `synchronized` block is **not interruptible** — `threadB`’s interrupt flag is set to `true`, but it remains **`BLOCKED`** until Thread A releases the lock. Use **`ReentrantLock.lockInterruptibly()`** when you need interruptible locking.',
    options: [
      { id: 'A', text: 'Thread B immediately throws InterruptedException and exits BLOCKED.' },
      { id: 'B', text: 'Thread B forcibly steals the monitor lock from Thread A.' },
      { id: 'C', text: 'Thread B’s interrupt flag becomes true, but it stays BLOCKED until Thread A releases the lock.' },
      { id: 'D', text: 'Thread B throws IllegalMonitorStateException.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// 1. Intrinsic synchronized lock entry -> NOT interruptible!
//    If Thread B is BLOCKED waiting to enter synchronized(lock):
//    calling threadB.interrupt() sets flag=true, BUT Thread B stays BLOCKED!
synchronized (lock) {
    // Only reached after Thread A releases lock
}

// 2. Explicit ReentrantLock.lockInterruptibly() -> INTERRUPTIBLE!
ReentrantLock explicitLock = new ReentrantLock();
try {
    explicitLock.lockInterruptibly(); // Immediately throws InterruptedException if interrupted!
    try {
        doWork();
    } finally {
        explicitLock.unlock();
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // Restore flag & abort cleanly!
}`,
    rubric: ['Knows synchronized entry is not interruptible', 'Contrasts with ReentrantLock.lockInterruptibly()'],
    tags: ['MCQ', 'synchronized', 'BLOCKED', 'Trap'],
  }),
  q({
    questionId: 'CON-TI-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In ExecutorService, what is the difference between future.cancel(true) and future.cancel(false) if the submitted task is already running?',
    hint: 'Think about the boolean parameter name: **`mayInterruptIfRunning`**!',
    mentalModel:
      'The parameter is literally named **`mayInterruptIfRunning`**! `future.cancel(false)` refuses to interrupt an already-running task (it only stops the task if it’s still sitting in the queue waiting to start). `future.cancel(true)` sends **`interrupt()`** to the worker thread running the task — which still relies on the task cooperating via `isInterrupted()` or `InterruptedException`!',
    answerMarkdown:
      '**Correct Answer: A.** `cancel(true)` calls **`interrupt()`** on the executing worker thread (cooperative cancellation), whereas `cancel(false)` leaves an already-running task untouched.',
    options: [
      { id: 'A', text: 'cancel(true) interrupts the executing thread; cancel(false) lets an already-running task finish.' },
      { id: 'B', text: 'cancel(true) forcibly kills the thread via Thread.stop(); cancel(false) calls interrupt().' },
      { id: 'C', text: 'Both throw CancellationException inside the worker thread.' },
      { id: 'D', text: 'cancel(false) cancels faster than cancel(true).' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `Future<?> future = pool.submit(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        // Cooperative loop checks interrupt flag
        doStep();
    }
});

// Option A: mayInterruptIfRunning = true
//   -> Cancels if queued, OR calls workerThread.interrupt() if ALREADY running!
boolean cancelled1 = future.cancel(true);

// Option B: mayInterruptIfRunning = false
//   -> Cancels ONLY if still queued; if already running, lets it run to completion!
boolean cancelled2 = future.cancel(false);`,
    rubric: ['Explains mayInterruptIfRunning parameter correctly'],
    tags: ['MCQ', 'Future.cancel()', 'ExecutorService'],
  }),
];
