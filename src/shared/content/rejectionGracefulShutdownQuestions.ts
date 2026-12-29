import type { Question } from '../types.js';

const TS = '2026-12-29T17:50:00.000Z';
const BATCH = 'CON-RGS-19';
const CONCEPT = 'concurrency.executor-framework.rejection-policies-and-graceful-shutdown';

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
    groupName: 'Executor Framework',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'ThreadPoolExecutor', 'RejectedExecutionHandler', 'Shutdown'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const REJECTION_GRACEFUL_SHUTDOWN_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-RGS-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are rejection policies in Java’s ThreadPoolExecutor, and why are they needed?',
    hint: 'They are your **circuit breaker / overflow rule** (`RejectedExecutionHandler`) when a pool is **completely saturated** (queue full + at `maximumPoolSize`) **or shutting down**.',
    mentalModel:
      'Think of a restaurant kitchen with **max chefs (`maximumPoolSize`)** and a **ticket rail of fixed length (`workQueue`)**. When both are completely full — or the kitchen is closing (`shutdown()`) — you *must* have a clear policy for the next order: refuse it loudly, ask the waiter to cook it, throw it away, or throw away the oldest ticket. In Java, **`RejectedExecutionHandler`** is that rule. Without it (using unbounded queues instead), your app silently buffers millions of tasks in RAM until an **`OutOfMemoryError` crashes the entire JVM**!',
    answerMarkdown: [
      '- A **rejection policy** (`RejectedExecutionHandler`) defines what `ThreadPoolExecutor` does when it **cannot accept** a newly submitted task.',
      '- **Two triggers:**',
      '  1. **Saturation:** `workerCount == maximumPoolSize` **and** `workQueue` is **full**.',
      '  2. **Lifecycle:** Executor is no longer `RUNNING` (i.e., `shutdown()` or `shutdownNow()` was called).',
      '- **Why needed:** Protects memory/CPU from unbounded task buildup, enforces explicit backpressure, and keeps failures observable.',
    ].join('\n'),
    codeSnippet: `// WITHOUT a bounded queue + rejection policy:
// Unbounded LinkedBlockingQueue silently buffers millions of tasks -> OutOfMemoryError!
ExecutorService unsafe = Executors.newFixedThreadPool(4);

// WITH an explicit bounded queue + rejection policy:
// Both capacity and overflow behavior are predictable and observable!
ThreadPoolExecutor safe = new ThreadPoolExecutor(
    4,                                        // corePoolSize
    8,                                        // maximumPoolSize
    60, TimeUnit.SECONDS,                     // idle keepAliveTime for non-core threads
    new ArrayBlockingQueue<>(100),            // bounded queue (max 100 waiting tasks)
    new ThreadPoolExecutor.CallerRunsPolicy() // explicit overflow rule (backpressure)
);
// Triggers rejection when: (active == 8 AND queue == 100) OR executor is shutting down.`,
    rubric: [
      'Defines RejectedExecutionHandler purpose',
      'States both triggers: saturation AND shutdown state',
      'Explains OOM/overload protection',
    ],
  }),
  q({
    questionId: 'CON-RGS-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the four built-in rejection policies provided by Java’s RejectedExecutionHandler?',
    hint: 'All 4 live as `public static` nested classes inside `ThreadPoolExecutor`: **`AbortPolicy`**, **`CallerRunsPolicy`**, **`DiscardPolicy`**, and **`DiscardOldestPolicy`**.',
    mentalModel:
      'Every interviewer expects you to rattle off all four built-ins cleanly — plus **when you’d actually pick each one**:\n1. **`AbortPolicy` (DEFAULT):** Throws `RejectedExecutionException`. Best when **callers must know** immediately so they can retry, return HTTP `429`/`503`, or trigger a fallback.\n2. **`CallerRunsPolicy`:** Submitter thread executes the task itself. Best for **natural backpressure** in batch/internal pipelines (be careful on HTTP/Netty event-loop threads — never block an event loop!).\n3. **`DiscardPolicy`:** Silently drops the incoming task. Only safe for **best-effort, loss-tolerant** work like non-critical metrics or debug beacons.\n4. **`DiscardOldestPolicy`:** Drops the **head (oldest)** task in the queue and retries `execute(newTask)`. Great for **freshness-sensitive** telemetry/price-ticks where the newest sample matters most (danger: watch out with `submit()` + `Future.get()` — the dropped future hangs forever!).',
    answerMarkdown: [
      '- **`AbortPolicy` (default):** Throws `RejectedExecutionException`. Fail-fast and explicit.',
      '- **`CallerRunsPolicy`:** Runs the task synchronously on the submitting thread (natural backpressure).',
      '- **`DiscardPolicy`:** Silently drops the new task without exception.',
      '- **`DiscardOldestPolicy`:** Polls/drops the oldest waiting task from the queue and retries `execute(task)`.',
    ].join('\n'),
    codeSnippet: `// All 4 built-in policies on ThreadPoolExecutor:
RejectedExecutionHandler abort         = new ThreadPoolExecutor.AbortPolicy();         // default
RejectedExecutionHandler callerRuns    = new ThreadPoolExecutor.CallerRunsPolicy();
RejectedExecutionHandler discard       = new ThreadPoolExecutor.DiscardPolicy();
RejectedExecutionHandler discardOldest = new ThreadPoolExecutor.DiscardOldestPolicy();

// Pass whichever fits your SLA:
ThreadPoolExecutor pool = new ThreadPoolExecutor(
    2, 4, 30, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(10),
    abort // Swap per workload!
);`,
    rubric: [
      'Names all 4 built-in policies accurately',
      'Identifies AbortPolicy as the default',
      'Matches each policy to a real-world use case',
    ],
  }),
  q({
    questionId: 'CON-RGS-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does AbortPolicy work, and which exception does it throw?',
    hint: 'It’s the **default** policy — literally one line of code throwing **`RejectedExecutionException`** (an **unchecked** `RuntimeException`)!',
    mentalModel:
      '`AbortPolicy` is the simplest and safest **fail-fast** default: when `rejectedExecution(r, executor)` fires, it throws **`java.util.concurrent.RejectedExecutionException`** (unchecked). Nothing is silently lost! In a REST API or microservice, you catch `RejectedExecutionException` at the boundary and return **`503 Service Unavailable`** or **`429 Too Many Requests`** with a `Retry-After` header — keeping the service healthy instead of queuing requests until timeouts cascade.',
    answerMarkdown: [
      '- **Default policy** of `ThreadPoolExecutor` when no handler is specified.',
      '- Throws **`RejectedExecutionException`** (subclass of `RuntimeException`, so unchecked).',
      '- **Benefit:** Never drops work silently — callers can catch it, log/alert, retry with backoff, or return HTTP `429`/`503`.',
    ].join('\n'),
    codeSnippet: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
    1, 1, 0L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(1),
    new ThreadPoolExecutor.AbortPolicy()
);

try {
    pool.execute(() -> sleep(1000)); // runs on worker-1
    pool.execute(() -> sleep(1000)); // queued (1/1)
    pool.execute(() -> sleep(1000)); // OVERFLOW -> throws!
} catch (RejectedExecutionException ex) {
    // Convert cleanly into backpressure / shed load response:
    System.err.println("Load shed (503): " + ex.getMessage());
}
// Output: Load shed (503): Task ... rejected from java.util.concurrent.ThreadPoolExecutor@...`,
    rubric: [
      'Identifies RejectedExecutionException as unchecked RuntimeException',
      'Notes AbortPolicy is the default',
      'Mentions handling at API boundary (429/503, metrics, retry)',
    ],
  }),
  q({
    questionId: 'CON-RGS-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does CallerRunsPolicy work, and how does it provide backpressure?',
    hint: 'If the executor isn’t shut down, **`r.run()` runs directly on the submitting thread** — pausing the producer from submitting more tasks until the task finishes!',
    mentalModel:
      'In **`CallerRunsPolicy`**, Java checks `if (!executor.isShutdown()) { r.run(); }`. That one line creates **automatic feedback-loop backpressure**: when the pool is saturated, the producer thread itself gets drafted to help do the work. While the producer is busy executing `r.run()`, it **cannot call `execute()` again**, naturally throttling the arrival rate down to match the consumers’ speed — with **zero dropped tasks**!\n\n**Production warning interviewers love:** Never use `CallerRunsPolicy` on a **non-blocking event loop** (like Netty/WebFlux) or a latency-sensitive main request thread if the task does slow blocking I/O — it will freeze the caller thread!',
    answerMarkdown: [
      '- Calls `r.run()` synchronously on the **thread that called `execute()`** (as long as `!executor.isShutdown()`).',
      '- **How it provides backpressure:** While the producer is executing the task, it **cannot submit new tasks** — automatically throttling input rate to match processing capacity.',
      '- **Gotcha:** If the executor **is** shut down, `CallerRunsPolicy` **silently discards** the task! Also avoid running slow blocking tasks on event-loop/UI threads.',
    ].join('\n'),
    codeSnippet: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
    1, 1, 0L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(1),
    new ThreadPoolExecutor.CallerRunsPolicy()
);

for (int i = 1; i <= 4; i++) {
    int id = i;
    pool.execute(() -> {
        System.out.println("Task " + id + " running on " + Thread.currentThread().getName());
        sleep(200);
    });
}
// Output trace:
// Task 1 running on pool-1-thread-1  (core worker)
// Task 3 running on main             (overflow! main throttles itself for 200ms!)
// Task 2 running on pool-1-thread-1  (was waiting in queue)
// Task 4 running on pool-1-thread-1  (submitted after main finished Task 3)`,
    rubric: [
      'Explains r.run() executes on caller thread',
      'Explains how blocking the producer throttles submissions (backpressure)',
      'Mentions !isShutdown() silent-drop edge case and event-loop warning',
    ],
  }),
  q({
    questionId: 'CON-RGS-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between DiscardPolicy and DiscardOldestPolicy?',
    hint: '**`DiscardPolicy`** drops the **newest** task (just submitted). **`DiscardOldestPolicy`** evicts the **oldest** queued task (`poll()`) and re-submits the **newest** task!',
    mentalModel:
      'Think of a full security-camera buffer:\n- **`DiscardPolicy`:** Throws away the **brand-new frame** that just arrived (`rejectedExecution` is literally an **empty method body**!). Zero exception, zero queue mutation.\n- **`DiscardOldestPolicy`:** Calls `e.getQueue().poll()` to evict the **oldest waiting frame** at the head of the queue, then calls `e.execute(r)` to submit the fresh frame instead (only if `!e.isShutdown()`).\n\n**Huge real-world trap with `DiscardOldestPolicy` + `submit()`:** If the evicted task was submitted with `submit()`, nobody calls `future.cancel()` on it — so any caller blocked on **`future.get()` will HANG FOREVER!**',
    answerMarkdown: [
      '- **`DiscardPolicy`:** Silently ignores the **incoming (new)** task. Queue untouched; no exception.',
      '- **`DiscardOldestPolicy`:** If `!executor.isShutdown()`, removes the **oldest (head)** task from `workQueue` via `poll()` and retries `executor.execute(newTask)`.',
      '- **Use cases:** `DiscardPolicy` for disposable events; `DiscardOldestPolicy` when **latest state wins** (live sensors/prices).',
      '- **Major trap:** Never combine `DiscardOldestPolicy` (or `DiscardPolicy`) with **`Future.get()` without a timeout** — a silently dropped `FutureTask` hangs forever!',
    ].join('\n'),
    codeSnippet: `// DiscardPolicy: drops the NEWEST task (Task 3 lost)
//   [running: Task 1]  queue: [Task 2]  + Task 3 -> Task 3 DROPPED

// DiscardOldestPolicy: drops the OLDEST queued task (Task 2 lost, Task 3 kept!)
//   [running: Task 1]  queue: [Task 2]  + Task 3 -> poll() drops Task 2, queue: [Task 3]

// TRAP with submit() + DiscardOldestPolicy:
Future<String> f = pool.submit(() -> "important");
// If evicted by DiscardOldestPolicy:
// f.get() blocks FOREVER! Always use f.get(timeout, unit) or AbortPolicy!`,
    rubric: [
      'Contrasts newest dropped vs oldest queued evicted + retried',
      'Notes neither throws an exception',
      'Warns about hanging Future.get() when combined with submit()',
    ],
  }),
  q({
    questionId: 'CON-RGS-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can you implement a custom RejectedExecutionHandler?',
    hint: 'Implement the single-method functional interface **`RejectedExecutionHandler`** (`rejectedExecution(Runnable r, ThreadPoolExecutor e)`) — ideal for **metrics, structured logging, bounded blocking retry, or dead-letter queue (DLQ) fallback**!',
    mentalModel:
      'Because `RejectedExecutionHandler` is a **functional interface**, you can write it as a class or lambda. In real microservices, built-in `AbortPolicy` is a good start, while a **custom handler** lets you emit a **Micrometer counter** (`executor.rejected.count`), log structured context (pool size, active, queue depth), and then either:\n1. **Fail fast** (`throw new RejectedExecutionException(...)`),\n2. **Block briefly with timeout** (`e.getQueue().offer(r, 200, TimeUnit.MILLISECONDS)`) for soft backpressure, or\n3. **Persist to a Dead-Letter Queue (DLQ) / Kafka retry topic** so zero business events are lost!',
    answerMarkdown: [
      '- Implement `void rejectedExecution(Runnable r, ThreadPoolExecutor executor)`.',
      '- **Common production patterns:**',
      '  - **Observable abort:** Increment metric + log pool state + throw `RejectedExecutionException`.',
      '  - **Timed blocking offer:** Wait briefly on `queue.offer(r, timeout, unit)` before giving up (don’t forget `!executor.isShutdown()`!).',
      '  - **DLQ / fallback storage:** Write the task payload to Kafka/DB for async replay.',
    ].join('\n'),
    codeSnippet: `public final class TimedRetryRejectionHandler implements RejectedExecutionHandler {
    private final long waitMs;
    private final AtomicLong rejectedCount = new AtomicLong();

    public TimedRetryRejectionHandler(long waitMs) {
        this.waitMs = waitMs;
    }

    @Override
    public void rejectedExecution(Runnable r, ThreadPoolExecutor executor) {
        if (executor.isShutdown()) {
            throw new RejectedExecutionException("Executor is shutting down");
        }
        try {
            // Give the pool a brief window to drain one slot instead of failing instantly:
            boolean offered = executor.getQueue().offer(r, waitMs, TimeUnit.MILLISECONDS);
            if (!offered) {
                long total = rejectedCount.incrementAndGet();
                System.err.printf("Rejected #%d (active=%d, queued=%d)%n",
                    total, executor.getActiveCount(), executor.getQueue().size());
                throw new RejectedExecutionException("Queue still full after " + waitMs + "ms");
            }
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt(); // Always restore interrupt flag!
            throw new RejectedExecutionException("Interrupted waiting for queue space", ie);
        }
    }
}`,
    rubric: [
      'Implements RejectedExecutionHandler.rejectedExecution()',
      'Checks executor.isShutdown() first',
      'Shows metrics/logging/DLQ or timed queue offer with interrupt restoration',
    ],
  }),
  q({
    questionId: 'CON-RGS-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between shutdown() and shutdownNow() in ExecutorService?',
    hint: '**`shutdown()`** = **graceful stop** (stops new tasks, **finishes running + queued**). **`shutdownNow()`** = **abrupt stop** (stops new tasks, **interrupts running**, **returns unstarted queued tasks** as `List<Runnable>`).',
    mentalModel:
      'Think of closing a coffee shop:\n- **`shutdown()`** = **Flip the sign to “CLOSED”** at 9:00 PM. No new customers are allowed in, **but** everyone currently waiting in line (queued tasks) and every drink already being made (running tasks) **finishes normally**.\n- **`shutdownNow()`** = **Pull the fire alarm.** Stops accepting new tasks, **calls `Thread.interrupt()`** on all active workers (remember: interruption is *cooperative*, not a hard kill!), drains the queue without running it, and **returns the unstarted `List<Runnable>`** so you can log or persist them.\n\n**Critical:** Both `shutdown()` and `shutdownNow()` return **immediately** (non-blocking)! Call `awaitTermination()` to actually wait.',
    answerMarkdown: [
      '- **`shutdown()` (graceful):**',
      '  - Rejects new submissions.',
      '  - **Running tasks** continue normally; **queued tasks** are drained and executed.',
      '  - Returns `void` immediately (does **not** wait).',
      '- **`shutdownNow()` (forceful):**',
      '  - Rejects new submissions.',
      '  - **Interrupts** all running worker threads (`interrupt()`).',
      '  - **Does NOT execute** queued tasks — removes and **returns them as `List<Runnable>`**.',
      '  - Returns immediately (still relies on cooperative interruption).',
    ].join('\n'),
    codeSnippet: `// 1. GRACEFUL shutdown():
//    - Rejects NEW submissions immediately
//    - Finishes ALL currently running + queued tasks
pool.shutdown();
// pool.execute(newTask); // -> RejectedExecutionException!
boolean finished = pool.awaitTermination(30, TimeUnit.SECONDS);

// 2. FORCEFUL shutdownNow():
//    - Rejects NEW submissions immediately
//    - Calls Thread.interrupt() on running workers (cooperative, NOT a hard kill!)
//    - Drains and RETURNS unstarted queued tasks so you can log/persist them
if (!finished) {
    List<Runnable> neverStarted = pool.shutdownNow();
    System.err.println("Force-stopped; unstarted queued tasks: " + neverStarted.size());
}`,
    rubric: [
      'Contrasts new tasks, running tasks, and queued tasks for both methods',
      'Notes shutdownNow() returns List<Runnable> of unstarted tasks',
      'Notes both are non-blocking and shutdownNow relies on cooperative interruption',
    ],
  }),
  q({
    questionId: 'CON-RGS-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do awaitTermination() and isTerminated() work during executor shutdown?',
    hint: '**`awaitTermination(timeout, unit)`** **blocks** until all tasks finish, timeout expires, or the calling thread is interrupted. **`isTerminated()`** is a **non-blocking check** that returns `true` **only when shutdown was requested AND every task has finished**!',
    mentalModel:
      'Think of `isShutdown()`, `awaitTermination()`, and `isTerminated()` as the 3 lifecycle checks after closing:\n- **`isShutdown()`:** `true` immediately after `shutdown()` or `shutdownNow()` is called (tasks may *still* be running!).\n- **`awaitTermination(30, SECONDS)`:** Blocks the calling thread until **either** all tasks complete (`returns true`), the timeout runs out (`returns false`), **or** the calling thread is interrupted (`throws InterruptedException`).\n- **`isTerminated()`:** Non-blocking boolean — `true` **only after** shutdown has been initiated **and** every single task (running + queued) has completely finished. It can **never** become `true` unless `shutdown()` or `shutdownNow()` was called first!',
    answerMarkdown: [
      '- **`awaitTermination(timeout, unit)`:** Blocking wait. Returns `true` if the executor reached `TERMINATED` before timeout; `false` if timeout elapsed first.',
      '- **`isTerminated()`:** Non-blocking status check. Returns `true` **only if** shutdown was requested **and** all tasks have finished.',
      '- **`isShutdown()` vs `isTerminated()`:** Right after `shutdown()`, `isShutdown()` is `true` while `isTerminated()` is still `false` until the last worker exits.',
    ].join('\n'),
    codeSnippet: `pool.shutdown();
System.out.println("isShutdown=" + pool.isShutdown());     // true immediately!
System.out.println("isTerminated=" + pool.isTerminated()); // false while tasks still run

try {
    // Blocks up to 10s waiting for all running + queued tasks to complete:
    boolean finished = pool.awaitTermination(10, TimeUnit.SECONDS);
    System.out.println("Finished cleanly? " + finished);
    System.out.println("isTerminated=" + pool.isTerminated()); // true if finished == true
} catch (InterruptedException e) {
    pool.shutdownNow();
    Thread.currentThread().interrupt();
}`,
    rubric: [
      'Explains awaitTermination blocking behavior and boolean return value',
      'Distinguishes isShutdown() vs isTerminated()',
      'Notes isTerminated() is never true without prior shutdown()/shutdownNow()',
    ],
  }),
  q({
    questionId: 'CON-RGS-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens to queued tasks and running tasks when an executor is shut down?',
    hint: 'It depends entirely on **which method** you called (`shutdown()` vs `shutdownNow()`) and **whether your tasks respond to `Thread.interrupt()`**!',
    mentalModel:
      'Keep a crisp 3-row mental table ready:\n- **Newly submitted tasks:** Rejected immediately under **both** `shutdown()` and `shutdownNow()`.\n- **Already-queued tasks:** Under `shutdown()`, they **are drained and executed** in order. Under `shutdownNow()`, they are **never started** — they are drained out of the queue and returned as `List<Runnable>`.\n- **Currently running tasks:** Under `shutdown()`, they **run uninterrupted to completion**. Under `shutdownNow()`, each worker thread is **interrupted (`interrupt()`)** — well-behaved tasks exit early; tasks that ignore interrupts keep running!',
    answerMarkdown: [
      '| Task State | `shutdown()` | `shutdownNow()` |',
      '| --- | --- | --- |',
      '| **New submissions** | Rejected | Rejected |',
      '| **Queued (unstarted)** | Executed until empty | Removed & returned as `List<Runnable>` |',
      '| **Currently running** | Run to completion | Sent `Thread.interrupt()` |',
    ].join('\n'),
    codeSnippet: `ExecutorService pool = Executors.newSingleThreadExecutor();
pool.execute(() -> {
    try {
        Thread.sleep(300);
        System.out.println("Running task finished");
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        System.out.println("Running task interrupted!");
    }
});
pool.execute(() -> System.out.println("Queued task executed"));

// Option A: pool.shutdown();
//   -> Prints BOTH:
//      "Running task finished"
//      "Queued task executed"

// Option B: List<Runnable> dropped = pool.shutdownNow();
//   -> Prints: "Running task interrupted!"
//   -> "Queued task executed" NEVER runs; dropped.size() == 1`,
    rubric: [
      'Clearly compares new, queued, and running tasks for both shutdown() and shutdownNow()',
      'Mentions List<Runnable> return value for queued tasks under shutdownNow()',
    ],
  }),
  q({
    questionId: 'CON-RGS-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the best practices for implementing graceful shutdown in a production Java application?',
    hint: 'Use the **two-phase JDK shutdown idiom**: `shutdown()` → `awaitTermination(grace)` → `shutdownNow()` → `awaitTermination(short)` + **restore interrupt flag**, wired into **Spring `@PreDestroy` / JVM shutdown hook** and **coordinated with Kubernetes `terminationGracePeriodSeconds`**!',
    mentalModel:
      'Production graceful shutdown isn’t just calling `pool.shutdown()`. It’s a **staged sequence** that matches your orchestrator (Kubernetes / Docker):\n1. **Stop accepting upstream traffic first** (fail readiness probe / drain load balancer / pause Kafka listener).\n2. **Phase 1 — Drain gracefully:** Call `pool.shutdown()` and `awaitTermination(graceSeconds)` (set *shorter* than K8s `terminationGracePeriodSeconds`, e.g., 20s vs 30s).\n3. **Phase 2 — Force if timed out:** Call `List<Runnable> pending = pool.shutdownNow()`, log/persist `pending`, and do a short second `awaitTermination(5s)`.\n4. **Restore interrupt status** in `catch (InterruptedException)`.\n5. **Make tasks idempotent and interrupt-aware**, and note **Java 19+ `ExecutorService` implements `AutoCloseable`** (for scoped pools, `try (var pool = ...)` calls `close()`, which does graceful `shutdown()` + `awaitTermination`).',
    answerMarkdown: [
      '- **Use the official two-phase shutdown pattern:** `shutdown()` → `awaitTermination(timeout)` → if false, `shutdownNow()` + log unstarted tasks + brief `awaitTermination()`.',
      '- **Stop upstream producers first** (readiness probe `DOWN` / pause Kafka consumers) before shutting down worker pools.',
      '- **Align timeout** below Kubernetes `terminationGracePeriodSeconds` (e.g., 20s drain inside a 30s pod grace window).',
      '- **Restore `Thread.currentThread().interrupt()`** inside `catch (InterruptedException)`.',
      '- **Hook into lifecycle:** Spring `ThreadPoolTaskExecutor` (`setWaitForTasksToCompleteOnShutdown(true)` + `setAwaitTerminationSeconds(20)`), `@PreDestroy`, or `Runtime.getRuntime().addShutdownHook(...)`.',
    ].join('\n'),
    codeSnippet: `// Official JDK two-phase graceful shutdown utility:
static void shutdownGracefully(ExecutorService pool, String name, long graceSeconds) {
    pool.shutdown(); // Phase 1: stop new submissions, finish running + queued
    try {
        if (!pool.awaitTermination(graceSeconds, TimeUnit.SECONDS)) {
            List<Runnable> dropped = pool.shutdownNow(); // Phase 2: interrupt + drain
            System.err.printf("[%s] Forced shutdown; dropped %d queued tasks%n",
                name, dropped.size());
            if (!pool.awaitTermination(5, TimeUnit.SECONDS)) {
                System.err.printf("[%s] Pool did NOT terminate (uninterruptible task?)%n", name);
            }
        }
    } catch (InterruptedException ie) {
        pool.shutdownNow();
        Thread.currentThread().interrupt(); // Preserve interrupt status!
    }
}`,
    rubric: [
      'Shows official two-phase shutdown pattern (shutdown -> await -> shutdownNow -> await)',
      'Restores interrupt flag in catch block',
      'Mentions upstream drain order, K8s terminationGracePeriodSeconds, and Spring/@PreDestroy/shutdown hook',
    ],
  }),
  q({
    questionId: 'CON-RGS-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your thread pool has reached its maximum thread count, and its bounded queue is full. A new task is submitted. What happens under each of the four built-in rejection policies?',
    hint: 'Compare all 4 side-by-side on that **single overflowing task `T_new`**!',
    mentalModel:
      'Give the interviewer a lightning-fast, crystal-clear comparison of what happens to that **one overflowing task `T_new`**:\n- **`AbortPolicy`:** `T_new` is rejected and **`RejectedExecutionException`** is thrown to the caller.\n- **`CallerRunsPolicy`:** The **caller thread itself** executes `T_new.run()` synchronously (blocking the caller until done, applying backpressure).\n- **`DiscardPolicy`:** `T_new` is **silently thrown away**; no exception, caller continues unaware.\n- **`DiscardOldestPolicy`:** The **oldest waiting task at the head of the queue** is evicted (`queue.poll()`), and **`T_new` is retried** via `executor.execute(T_new)`.',
    answerMarkdown: [
      '- **`AbortPolicy`:** Throws `RejectedExecutionException` (nothing dropped silently).',
      '- **`CallerRunsPolicy`:** Submitting thread executes `T_new` itself (natural backpressure).',
      '- **`DiscardPolicy`:** `T_new` is silently dropped.',
      '- **`DiscardOldestPolicy`:** Oldest queued task is evicted; `T_new` is re-submitted via `execute(T_new)`.',
    ].join('\n'),
    codeSnippet: `// Suppose pool is COMPLETELY SATURATED:
//   active workers == maxPoolSize (2)
//   bounded queue  == FULL [T_old, T_mid]
// Now a producer thread submits T_new:

// 1. AbortPolicy (default)
//    -> Throws RejectedExecutionException; queue stays [T_old, T_mid]
//
// 2. CallerRunsPolicy
//    -> Submitting thread runs T_new.run() itself; queue stays [T_old, T_mid]
//    -> (If executor is already shut down, silently discards T_new!)
//
// 3. DiscardPolicy
//    -> T_new is silently thrown away; NO exception; queue stays [T_old, T_mid]
//
// 4. DiscardOldestPolicy
//    -> queue.poll() drops T_old, then retries execute(T_new)
//    -> queue becomes [T_mid, T_new] (CAUTION: dropped Future.get() hangs forever!)`,
    rubric: [
      'Accurately states outcome for T_new and queue under all 4 policies',
    ],
  }),
  q({
    questionId: 'CON-RGS-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application receives tasks faster than the thread pool can process them. How would you use CallerRunsPolicy to apply backpressure?',
    hint: 'Pair **`CallerRunsPolicy`** with a **small bounded queue** and **explicitly check which thread is the caller** (great for Kafka consumer / batch producer threads; **dangerous** on Netty event-loop threads!).',
    mentalModel:
      'To make `CallerRunsPolicy` actually throttle a fast producer, you **must combine it with a bounded queue** (an unbounded queue would never trigger it!). Once the queue fills up, the producer thread itself runs the next task — automatically pausing ingestion until the pool catches up. One crucial production check: **only do this when slowing the caller is desirable** (e.g., a dedicated ingestion/Kafka poller thread). Also watch out for Kafka’s `max.poll.interval.ms` — if `CallerRunsPolicy` blocks the poller thread too long, the consumer group will rebalance!',
    answerMarkdown: [
      '- Configure **`CallerRunsPolicy` + a bounded `ArrayBlockingQueue`** (sized so bursts are buffered without blowing RAM).',
      '- When saturated, the producer thread executes the task synchronously → **self-throttles** input rate with zero dropped tasks.',
      '- **Production caveats:**',
      '  - **Do NOT** use on non-blocking event loops (Netty/WebFlux).',
      '  - With **Kafka consumers**, ensure worst-case task duration stays well under `max.poll.interval.ms` (or use `pause()`/`resume()`).',
    ].join('\n'),
    codeSnippet: `ThreadPoolExecutor ingestionPool = new ThreadPoolExecutor(
    4, 8, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(50),             // REQUIRED: bounded queue triggers policy!
    Executors.defaultThreadFactory(),
    new ThreadPoolExecutor.CallerRunsPolicy() // Overflow runs on producer -> backpressure!
);

// Fast producer loop reading records:
for (String record : incomingRecords) {
    ingestionPool.execute(() -> process(record));
    // Once all 8 workers are busy AND 50 tasks are queued:
    //   -> THIS producer thread executes process(record) synchronously!
    //   -> While running it, the loop pauses -> automatic throttling, 0 dropped tasks!
    // CAVEAT: Never do this on Netty/WebFlux event-loop threads!
}`,
    rubric: [
      'Pairs CallerRunsPolicy with a bounded queue',
      'Explains self-throttling feedback loop',
      'Mentions Netty/event-loop or Kafka max.poll.interval.ms caveat',
    ],
  }),
  q({
    questionId: 'CON-RGS-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application is shutting down while 100 tasks are queued and 5 tasks are running. How would you ensure that submitted tasks get a chance to complete before the application exits?',
    hint: 'Use **`shutdown()`** (NOT `shutdownNow()`!) + **`awaitTermination(timeout, unit)`** inside a **shutdown hook / `@PreDestroy`**, and make sure worker threads are **non-daemon**!',
    mentalModel:
      'If you exit `main()` or call `shutdownNow()`, those 100 queued tasks vanish! Instead:\n1. Make sure workers are **non-daemon** threads (so the JVM doesn’t kill them mid-flight).\n2. Call **`pool.shutdown()`** — this blocks *new* tasks while guaranteeing the **5 running tasks and all 100 queued tasks** are drained and executed.\n3. Call **`pool.awaitTermination(graceSeconds, TimeUnit.SECONDS)`** with enough headroom for all 105 tasks to finish (calculate roughly `105 / 5 * avgTaskTime`).\n4. Register this in **Spring’s `@PreDestroy` / `ThreadPoolTaskExecutor`** or a **JVM shutdown hook** — and only fall back to `shutdownNow()` (saving any remaining unstarted tasks to disk/DLQ) if the grace window runs out.',
    answerMarkdown: [
      '- Call **`pool.shutdown()`** so all **5 running + 100 queued tasks** continue executing while rejecting new submissions.',
      '- Block with **`pool.awaitTermination(graceTime, unit)`** sized to cover remaining drain time (within your container’s grace period).',
      '- Use **non-daemon worker threads** and wire shutdown into `@PreDestroy` or `Runtime.addShutdownHook(...)`.',
      '- Only if `awaitTermination()` returns `false`, invoke `shutdownNow()` and **persist/log** the returned unstarted tasks.',
    ].join('\n'),
    codeSnippet: `// Register JVM shutdown hook (or use Spring @PreDestroy / ThreadPoolTaskExecutor)
Runtime.getRuntime().addShutdownHook(new Thread(() -> {
    pool.shutdown(); // 5 running + 100 queued will all execute!
    try {
        boolean drained = pool.awaitTermination(60, TimeUnit.SECONDS);
        if (!drained) {
            List<Runnable> remaining = pool.shutdownNow();
            saveForReplay(remaining); // Persist unstarted tasks instead of losing them
        }
    } catch (InterruptedException ie) {
        pool.shutdownNow();
        Thread.currentThread().interrupt();
    }
}, "graceful-shutdown-hook"));`,
    rubric: [
      'Chooses shutdown() over shutdownNow() so all 105 tasks run',
      'Calls awaitTermination with appropriate timeout',
      'Mentions non-daemon threads and persisting remaining tasks if timeout expires',
    ],
  }),
  q({
    questionId: 'CON-RGS-014',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You call shutdownNow() on an executor, but some running tasks do not stop. Why does this happen, and how should tasks handle interruption?',
    hint: '`shutdownNow()` only calls **`Thread.interrupt()`** — it is **cooperative**, NOT a hard kill! Tasks keep running if they **ignore `isInterrupted()`** in loops, **swallow `InterruptedException`**, or block on **uninterruptible I/O**.',
    mentalModel:
      'There is no safe way in Java to forcibly kill a thread (`Thread.stop()` was deprecated and removed!). So `shutdownNow()` simply sets the **interrupt flag** on each active worker thread via `Thread.interrupt()`. Tasks refuse to stop for 3 classic reasons:\n1. **Tight CPU loop** that never checks `!Thread.currentThread().isInterrupted()`.\n2. **Swallowed `InterruptedException`:** Catching `InterruptedException` and just logging it **clears** the interrupt flag, so the loop keeps running forever!\n3. **Uninterruptible blocking call:** Classic `InputStream.read()`, JDBC driver query without timeout, or `synchronized` lock wait (unlike `lockInterruptibly()`).\n\n**Fix:** Check `isInterrupted()` in loops, **always exit cleanly + restore the flag** (`Thread.currentThread().interrupt()`) when catching `InterruptedException`, and configure **socket/statement timeouts**!',
    answerMarkdown: [
      '- **Why they don’t stop:** `shutdownNow()` only invokes `Thread.interrupt()` (cooperative cancellation), not a forced kill.',
      '- **3 common culprits:**',
      '  1. Compute loops never polling `Thread.currentThread().isInterrupted()`.',
      '  2. Catching and **swallowing `InterruptedException`** (which clears the interrupt flag!).',
      '  3. Uninterruptible calls (blocking socket reads without timeout, `synchronized` entry, slow native/JDBC calls).',
      '- **How tasks should respond:** Poll `isInterrupted()`, break/return cleanly on `InterruptedException`, restore the flag if you can’t rethrow, and set I/O timeouts.',
    ].join('\n'),
    codeSnippet: `// WITHOUT cooperative handling: ignores shutdownNow() forever!
pool.execute(() -> {
    while (hasMoreWork()) {
        try {
            processNextItem(); // Even if sleep() throws InterruptedException...
        } catch (InterruptedException e) {
            log.warn("Ignored!"); // BUG: flag cleared, loop keeps running forever!
        }
    }
});

// WITH proper cooperative cancellation: stops promptly on shutdownNow()!
pool.execute(() -> {
    while (hasMoreWork() && !Thread.currentThread().isInterrupted()) {
        try {
            processNextItem();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // Restore flag!
            break; // Exit cleanly + release resources
        }
    }
});`,
    rubric: [
      'Explains shutdownNow() uses cooperative Thread.interrupt()',
      'Identifies ignored flag, swallowed InterruptedException, and uninterruptible I/O',
      'Shows clean exit + restoring interrupt flag in code',
    ],
  }),
  q({
    questionId: 'CON-RGS-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your production application occasionally loses tasks during deployment because the executor shuts down before processing them. How would you design a reliable graceful shutdown mechanism?',
    hint: 'Combine **4 layers of defense**: (1) **Drain upstream traffic** first (SIGTERM → readiness DOWN), (2) **Two-phase `ExecutorService` shutdown** within K8s grace period, (3) **Durable queue / outbox** for critical tasks (in-memory queues always vanish on `SIGKILL`/OOM!), (4) **Idempotent consumers**!',
    mentalModel:
      'Think like a Staff Engineer: an **in-memory `ThreadPoolExecutor` queue is inherently volatile** — even with perfect `SIGTERM` handling, an OOM kill, node crash, or slow task exceeding `terminationGracePeriodSeconds` will still drop queued tasks. So I design **4 layers**:\n1. **Stop the tap first:** On `SIGTERM`, flip K8s readiness probe to `DOWN` (and stop Kafka polling / HTTP ingress) and wait briefly for load balancer endpoints to drain.\n2. **Drain the pool cleanly:** Two-phase shutdown (`shutdown()` → `awaitTermination(20s)` → `shutdownNow()` + log/persist leftovers), aligned *inside* K8s `terminationGracePeriodSeconds: 45`.\n3. **Durability for critical work:** Move business-critical async tasks **out of in-memory queues** into a **persistent broker/table** (Kafka, SQS, or Postgres Transactional Outbox) so a crash never loses work.\n4. **Idempotency:** Make task handlers safe to retry (idempotency keys) in case a pod dies mid-execution.',
    answerMarkdown: [
      '- **1. Drain upstream traffic first:** Mark readiness `DOWN` (and pause Kafka/SQS listeners) before stopping the pool.',
      '- **2. Tuned two-phase shutdown:** `shutdown()` → `awaitTermination()` (e.g., 25s) inside a larger Kubernetes **`terminationGracePeriodSeconds`** (e.g., 45s).',
      '- **3. Externalize critical queues:** Never rely solely on an in-memory `BlockingQueue` for must-not-lose work — use **Kafka / SQS / DB Transactional Outbox**.',
      '- **4. Idempotency + fallback persistence:** Design tasks with idempotency keys and persist any `List<Runnable>` returned by `shutdownNow()`.',
    ].join('\n'),
    codeSnippet: `// Spring Boot + Kubernetes friendly configuration:
// application.yml:
//   server.shutdown: graceful
//   spring.lifecycle.timeout-per-shutdown-phase: 25s
// k8s deployment:
//   terminationGracePeriodSeconds: 45  (must be > shutdown phase timeout!)

@Bean(name = "orderExecutor")
public ThreadPoolTaskExecutor orderExecutor() {
    ThreadPoolTaskExecutor exec = new ThreadPoolTaskExecutor();
    exec.setCorePoolSize(8);
    exec.setMaxPoolSize(16);
    exec.setQueueCapacity(200);
    exec.setThreadNamePrefix("order-worker-");
    exec.setWaitForTasksToCompleteOnShutdown(true); // Calls shutdown(), NOT shutdownNow()!
    exec.setAwaitTerminationSeconds(25);            // Wait up to 25s for in-flight + queued
    exec.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
    exec.initialize();
    return exec;
}`,
    rubric: [
      'Drains upstream traffic before shutting down executor',
      'Aligns awaitTermination timeout below Kubernetes terminationGracePeriodSeconds',
      'Recommends durable broker/outbox + idempotency for zero task loss',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-RGS-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What does ThreadPoolExecutor.CallerRunsPolicy do if a task is submitted AFTER executor.shutdown() has already been called?',
    hint: 'Check the exact one-line body of `CallerRunsPolicy.rejectedExecution(r, e)`!',
    mentalModel:
      'Many candidates assume `CallerRunsPolicy` always runs `r.run()` on the caller thread. In reality, JDK’s exact code is: **`if (!e.isShutdown()) { r.run(); }`**! So after `shutdown()`, it **silently discards** the task without throwing an exception.',
    answerMarkdown: '`CallerRunsPolicy` checks `if (!e.isShutdown())` before executing `r.run()`. After `shutdown()`, it **silently does nothing** (discards the task).',
    options: [
      { id: 'A', text: 'Executes the task on the calling thread anyway' },
      { id: 'B', text: 'Throws RejectedExecutionException' },
      { id: 'C', text: 'Silently discards the task without throwing an exception' },
      { id: 'D', text: 'Enqueues the task until the executor restarts' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows CallerRunsPolicy !e.isShutdown() guard'],
    tags: ['Concurrency', 'RejectedExecutionHandler', 'MCQ'],
  }),
  q({
    questionId: 'CON-RGS-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement about ExecutorService.shutdown() is TRUE?',
    hint: 'Does calling `shutdown()` block the calling thread until every queued task completes?',
    mentalModel:
      '**`shutdown()` is non-blocking** — it flips the pool state to `SHUTDOWN`, rejects future submissions, allows already-running and queued tasks to finish, and **returns immediately**. You must call **`awaitTermination()`** if you want to wait.',
    answerMarkdown: '`shutdown()` **returns immediately** without waiting for running or queued tasks to complete. Call `awaitTermination()` to block until completion.',
    options: [
      { id: 'A', text: 'It blocks until all queued and running tasks finish executing' },
      { id: 'B', text: 'It interrupts all running threads immediately' },
      { id: 'C', text: 'It returns immediately while allowing already-submitted tasks to finish' },
      { id: 'D', text: 'It removes queued tasks and returns them as List<Runnable>' },
    ],
    correctAnswers: ['C'],
    rubric: ['Distinguishes non-blocking shutdown() from awaitTermination() and shutdownNow()'],
    tags: ['Concurrency', 'Shutdown', 'MCQ'],
  }),
  q({
    questionId: 'CON-RGS-018',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'You use pool.submit(callable) with DiscardOldestPolicy on a saturated ThreadPoolExecutor. A caller invokes future.get() on an evicted task. What happens?',
    hint: 'Does `DiscardOldestPolicy` call `cancel()` on the `FutureTask` it removes from the queue?',
    mentalModel:
      'No! `DiscardOldestPolicy` simply calls `e.getQueue().poll()` and drops the `FutureTask` reference without completing or cancelling it. So any thread blocked on **`future.get()` (without a timeout) will wait FOREVER!**',
    answerMarkdown: 'The evicted `FutureTask` is never completed or cancelled, so **`future.get()` blocks indefinitely** unless a timeout is provided.',
    options: [
      { id: 'A', text: 'future.get() throws CancellationException immediately' },
      { id: 'B', text: 'future.get() throws RejectedExecutionException' },
      { id: 'C', text: 'future.get() returns null' },
      { id: 'D', text: 'future.get() blocks forever (unless a timeout is used)' },
    ],
    correctAnswers: ['D'],
    rubric: ['Identifies silent FutureTask eviction hang'],
    tags: ['Concurrency', 'DiscardOldestPolicy', 'Future', 'MCQ'],
  }),
  q({
    questionId: 'CON-RGS-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Immediately after calling pool.shutdown() while 5 tasks are still running, what do isShutdown() and isTerminated() return?',
    hint: '`isShutdown()` = shutdown was **requested**; `isTerminated()` = shutdown **completed** (0 active, 0 queued).',
    mentalModel:
      '`isShutdown()` flips to **`true`** the moment `shutdown()` or `shutdownNow()` is called. `isTerminated()` remains **`false`** until every running and queued task has completely finished.',
    answerMarkdown: '`isShutdown()` returns **`true`**, while `isTerminated()` returns **`false`** until all tasks finish executing.',
    options: [
      { id: 'A', text: 'isShutdown() = true, isTerminated() = true' },
      { id: 'B', text: 'isShutdown() = true, isTerminated() = false' },
      { id: 'C', text: 'isShutdown() = false, isTerminated() = true' },
      { id: 'D', text: 'isShutdown() = false, isTerminated() = false' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes isShutdown() vs isTerminated()'],
    tags: ['Concurrency', 'Shutdown', 'MCQ'],
  }),
];
