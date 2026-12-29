import type { Question } from '../types.js';

const TS = '2026-12-29T17:45:00.000Z';
const BATCH = 'CON-TPE-19';
const CONCEPT = 'concurrency.executor-framework.threadpoolexecutor-internals-and-sizing';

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
    tags: ['Concurrency', 'ThreadPoolExecutor', 'ExecutorService', 'Sizing'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const THREAD_POOL_EXECUTOR_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-TPE-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is ThreadPoolExecutor in Java, and how is it different from ExecutorService?',
    hint: '`ExecutorService` is the **interface (contract)**; `ThreadPoolExecutor` is the **workhorse concrete class** behind `Executors.newFixedThreadPool()`, `newCachedThreadPool()`, and `newSingleThreadExecutor()` — giving you **full control** over sizing, queue bounds, thread naming, and rejection policy.',
    mentalModel:
      'Think of **`ExecutorService`** as the **steering wheel and pedals contract** (submit, shutdown, awaitTermination), while **`ThreadPoolExecutor`** is the **actual configurable engine under the hood**. When you call `Executors.newFixedThreadPool(4)`, Java is literally just returning a `new ThreadPoolExecutor(...)` with a dangerous unbounded `LinkedBlockingQueue`! In production, interviewers expect you to construct `ThreadPoolExecutor` **directly** so you explicitly control the core size, max size, keep-alive time, **bounded** queue, custom `ThreadFactory`, and `RejectedExecutionHandler`.',
    answerMarkdown: [
      '- **`ExecutorService`:** Interface defining lifecycle and submission methods (`submit()`, `invokeAll()`, `shutdown()`, `shutdownNow()`).',
      '- **`ThreadPoolExecutor`:** Concrete implementation of `ExecutorService` that actually manages worker threads, the work queue, idle expiration, and rejection handling.',
      '- **Why construct it directly in production:** `Executors` factory methods hide dangerous defaults (like unbounded queues causing OOM or unbounded thread counts crashing the OS).',
    ].join('\n'),
    codeSnippet: `// WITHOUT direct control: hides an unbounded LinkedBlockingQueue (Integer.MAX_VALUE)!
ExecutorService hidden = Executors.newFixedThreadPool(4);

// WITH explicit ThreadPoolExecutor: every production safety knob is visible
ExecutorService prodPool = new ThreadPoolExecutor(
    4,                                      // corePoolSize
    8,                                      // maximumPoolSize
    60L, TimeUnit.SECONDS,                  // keepAliveTime for non-core threads
    new ArrayBlockingQueue<>(100),          // BOUNDED queue (prevents OOM!)
    new NamedThreadFactory("order-worker"), // Meaningful names in thread dumps
    new ThreadPoolExecutor.CallerRunsPolicy() // Explicit backpressure
);
// Output: Bounded memory, bounded threads, debuggable names, safe backpressure`,
    rubric: [
      'Distinguishes interface (ExecutorService) vs implementation (ThreadPoolExecutor)',
      'Explains Executors factory methods wrap ThreadPoolExecutor',
      'Mentions explicit control over queue bounds, sizing, factory, and rejection handler',
    ],
  }),
  q({
    questionId: 'CON-TPE-002',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Explain the internal working mechanism of ThreadPoolExecutor when a task is submitted using execute().',
    hint: 'Memorize the **exact 3-step `execute()` decision pipeline** + the `ctl` `AtomicInteger` packing **runState (top 3 bits)** and **workerCount (bottom 29 bits)**!',
    mentalModel:
      'Every time someone asks how `ThreadPoolExecutor` works internally, walk them through the **3-step `execute(Runnable command)` flowchart** from the JDK source — interviewers *love* the exact order:\n1. **Check core pool:** If `workerCount < corePoolSize`, call `addWorker(command, true)` to spin up a new **core worker** and run this task immediately.\n2. **Try queueing:** Otherwise, if the pool is `RUNNING` and `workQueue.offer(command)` succeeds, the task waits in the queue. `ThreadPoolExecutor` then **re-checks `ctl`** (in case the pool shut down concurrently — if so, remove and reject; or if `workerCount == 0`, start a worker so the queued task isn’t stranded).\n3. **Check max pool or reject:** If `offer()` fails (queue is full!), try `addWorker(command, false)` to create a **non-core worker** up to `maximumPoolSize`. If that also fails (at max or not running), invoke `reject(command)` (`RejectedExecutionHandler`).\n\n**Bonus flex:** Internally, `ctl` is a single **`AtomicInteger`** packing `runState` in the top 3 bits (`RUNNING`, `SHUTDOWN`, `STOP`, `TIDYING`, `TERMINATED`) and `workerCount` in the lower 29 bits (~536M max threads) so state transitions are atomic without a heavy lock!',
    answerMarkdown: [
      '- **Step 1:** `workerCount < corePoolSize` → `addWorker(task, true)` (create core thread).',
      '- **Step 2:** Else if `isRunning && workQueue.offer(task)` → queued, then **re-check** state (rollback + reject if shutdown; start worker if `workerCount == 0`).',
      '- **Step 3:** Else `addWorker(task, false)` (create non-core thread up to `maximumPoolSize`). If that fails → `handler.rejectedExecution(task, this)`.',
      '- **Internals:** Each `Worker` wraps a `Thread`, runs the `firstTask`, then loops calling `getTask()` (`workQueue.take()` or `poll(keepAliveTime)`).',
    ].join('\n'),
    codeSnippet: `// Simplified mirror of JDK ThreadPoolExecutor.execute(Runnable command):
public void execute(Runnable command) {
    if (command == null) throw new NullPointerException();

    int c = ctl.get();
    // 1. Fewer than corePoolSize workers? Start a new CORE worker.
    if (workerCountOf(c) < corePoolSize) {
        if (addWorker(command, true)) return;
        c = ctl.get();
    }
    // 2. Otherwise try to enqueue while RUNNING.
    if (isRunning(c) && workQueue.offer(command)) {
        int recheck = ctl.get();
        if (!isRunning(recheck) && remove(command)) {
            reject(command); // Pool shut down after offer
        } else if (workerCountOf(recheck) == 0) {
            addWorker(null, false); // Prevent stranded queued task
        }
    }
    // 3. Queue is FULL: try to scale up to maximumPoolSize (NON-CORE worker).
    else if (!addWorker(command, false)) {
        reject(command); // Max threads busy + queue full (or pool stopping)
    }
}
// Note: Workers execute firstTask, then pull next tasks via workQueue.take()/poll()`,
    rubric: [
      'States exact 3-step order: core -> queue -> max -> reject',
      'Mentions double-check after workQueue.offer()',
      'Mentions ctl AtomicInteger packing runState + workerCount',
    ],
  }),
  q({
    questionId: 'CON-TPE-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are corePoolSize, maximumPoolSize, and keepAliveTime?',
    hint: 'Think of a **call center**: `corePoolSize` = full-time staff always on shift; `maximumPoolSize` = full-time + peak-hour temps; `keepAliveTime` = how long an idle temp waits before going home.',
    mentalModel:
      'These three numbers define the **elasticity** of a `ThreadPoolExecutor`:\n- **`corePoolSize`:** The steady-state baseline number of worker threads kept alive even when idle (unless `allowCoreThreadTimeOut(true)` is enabled). Note: they are created **lazily** as tasks arrive unless you call `prestartAllCoreThreads()`.\n- **`maximumPoolSize`:** The hard upper ceiling on total live worker threads (core + non-core combined). Non-core threads are **only** spawned when **both** all core threads are busy **and** the `workQueue` is full!\n- **`keepAliveTime` (+ `TimeUnit`):** How long an idle **non-core** thread (`workerCount > corePoolSize`) waits on `workQueue.poll(keepAliveTime, unit)` before terminating to reclaim OS memory.',
    answerMarkdown: [
      '- **`corePoolSize`:** Minimum/baseline threads kept alive even when idle (created lazily by default).',
      '- **`maximumPoolSize`:** Absolute cap on total concurrent threads (core + temporary burst threads).',
      '- **`keepAliveTime`:** Idle timeout before excess threads (`> corePoolSize`) exit and free memory/stack space.',
    ].join('\n'),
    codeSnippet: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
    4,                     // corePoolSize: baseline workers kept alive (even when idle)
    12,                    // maximumPoolSize: hard cap = 4 core + 8 temporary burst workers
    30, TimeUnit.SECONDS,  // keepAliveTime: idle burst workers exit after 30s
    new ArrayBlockingQueue<>(50)
);

// Core threads are created LAZILY as tasks arrive:
System.out.println("Before prestart: " + pool.getPoolSize()); // 0

// Optional warmup to avoid cold-start latency on first requests:
int started = pool.prestartAllCoreThreads();
System.out.println("Prestarted core threads: " + started);    // 4
System.out.println("After prestart:  " + pool.getPoolSize()); // 4`,
    rubric: [
      'Defines corePoolSize accurately including lazy creation',
      'Defines maximumPoolSize as core + burst ceiling',
      'Defines keepAliveTime for idle non-core threads',
    ],
  }),
  q({
    questionId: 'CON-TPE-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ThreadPoolExecutor decide whether to create a new thread or place a task in the work queue?',
    hint: '**Counter-intuitive interview trap!** Many candidates think it scales to `maximumPoolSize` first and queues second. **Wrong!** It does: **Core → Queue → Max → Reject**!',
    mentalModel:
      'This is the single most common `ThreadPoolExecutor` misconception in interviews! People intuitively assume: *"When all core threads are busy, spin up more threads up to max, and only queue when max is full."* **Java actually does the exact opposite**: **Core → Queue → Max → Reject**. Why? Because spawning an OS thread is expensive (memory + kernel call + context-switching overhead), so Java prefers **buffering a spike in the queue** first and only hires extra non-core threads if the queue is completely full! (If you *do* want Tomcat-style "scale threads before queueing," you have to use a `SynchronousQueue` or a custom queue that rejects `offer()` when threads < max.)',
    answerMarkdown: [
      '- **`workerCount < corePoolSize`:** Create a **new core thread** immediately (even if an existing core thread happens to be idle!).',
      '- **`workerCount >= corePoolSize` and queue has space:** **Enqueue** the task (`workQueue.offer(task)`). Do **not** create a non-core thread yet.',
      '- **`workerCount >= corePoolSize` and queue is FULL and `workerCount < maximumPoolSize`:** Create a **new non-core thread** and hand it this task directly (it bypasses the queue!).',
      '- **Queue is FULL and `workerCount == maximumPoolSize`:** Reject via `RejectedExecutionHandler`.',
    ].join('\n'),
    codeSnippet: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
    2, 4, 30, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(2) // Queue capacity = 2
);

// Submit 6 slow tasks (each sleeps 2s) and watch thread count vs queue size:
for (int i = 1; i <= 6; i++) {
    int id = i;
    pool.execute(() -> {
        System.out.println("Task " + id + " on " + Thread.currentThread().getName());
        try { Thread.sleep(2000); } catch (InterruptedException ignored) {}
    });
    System.out.printf("After submit #%d -> poolSize=%d, queued=%d%n",
        id, pool.getPoolSize(), pool.getQueue().size());
}
// Output trace:
// After submit #1 -> poolSize=1, queued=0  (core #1)
// After submit #2 -> poolSize=2, queued=0  (core #2)
// After submit #3 -> poolSize=2, queued=1  (queued, NOT thread #3!)
// After submit #4 -> poolSize=2, queued=2  (queue now FULL)
// After submit #5 -> poolSize=3, queued=2  (non-core #3 runs task #5 directly!)
// After submit #6 -> poolSize=4, queued=2  (non-core #4 runs task #6 directly!)`,
    rubric: [
      'Explicitly states Core -> Queue -> Max order',
      'Notes core threads are created even if another core thread is idle',
      'Notes non-core thread receives the triggering task directly (bypasses queue)',
    ],
  }),
  q({
    questionId: 'CON-TPE-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when the work queue becomes full and the number of running threads reaches maximumPoolSize?',
    hint: 'Saturation! `ThreadPoolExecutor` calls `reject(command)`, delegating to the configured **`RejectedExecutionHandler`** (default: **`AbortPolicy`**, which throws `RejectedExecutionException`).',
    mentalModel:
      'When both the **thread pool (`maximumPoolSize`)** and the **`workQueue`** are completely saturated, the executor refuses to allocate more resources and invokes its **`RejectedExecutionHandler.rejectedExecution(Runnable r, ThreadPoolExecutor executor)`**. By default, that’s **`AbortPolicy`**, which immediately throws the unchecked **`RejectedExecutionException`**. You can swap in `CallerRunsPolicy` (natural backpressure — caller runs the task itself), `DiscardPolicy` (silent drop), `DiscardOldestPolicy` (evicts head of queue and retries), or a **custom handler** that logs metrics, increments a Micrometer counter, or pushes to a dead-letter queue.',
    answerMarkdown: [
      '- The executor is **saturated** — `addWorker(task, false)` returns `false`, triggering **`RejectedExecutionHandler`**.',
      '- **4 built-in policies:**',
      '  - **`AbortPolicy` (default):** Throws `RejectedExecutionException`.',
      '  - **`CallerRunsPolicy`:** Submitter thread runs the task synchronously (slows producers = backpressure).',
      '  - **`DiscardPolicy`:** Silently drops the new task.',
      '  - **`DiscardOldestPolicy`:** Drops the oldest queued task and re-executes the new one.',
    ].join('\n'),
    codeSnippet: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
    1, 1, 0L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(1),
    // Custom handler: observable metric + fail-fast or fallback
    (task, exec) -> {
        System.err.println("REJECTED! active=" + exec.getActiveCount()
            + " queued=" + exec.getQueue().size());
        throw new RejectedExecutionException("Pool saturated for " + task);
    }
);

pool.execute(() -> sleep(1000)); // runs on worker-1
pool.execute(() -> sleep(1000)); // sits in queue (1/1 full)
pool.execute(() -> sleep(1000)); // triggers RejectedExecutionHandler!
// Output:
// REJECTED! active=1 queued=1
// Exception in thread "main" java.util.concurrent.RejectedExecutionException`,
    rubric: [
      'States RejectedExecutionHandler is invoked',
      'Names default AbortPolicy + RejectedExecutionException',
      'Mentions CallerRunsPolicy, DiscardPolicy, DiscardOldestPolicy',
    ],
  }),
  q({
    questionId: 'CON-TPE-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of BlockingQueue in ThreadPoolExecutor, and what queue implementations can be used?',
    hint: 'It decouples task **producers** from **worker consumers**, smooths bursts, and puts idle workers to sleep efficiently via `take()`/`poll()`. Pick carefully between **`ArrayBlockingQueue`**, **`LinkedBlockingQueue`**, **`SynchronousQueue`**, **`PriorityBlockingQueue`**, and **`DelayQueue`**!',
    mentalModel:
      'The `BlockingQueue<Runnable>` is the **shock absorber** between fast task submitters and busy worker threads. Workers call `take()` (or `poll(keepAliveTime)` for excess threads), which parks the thread with zero CPU spinning until a task is offered. Choosing the **right queue** completely changes how your pool behaves:\n- **`ArrayBlockingQueue`:** Fixed-capacity array-backed FIFO queue. Predictable memory and unlocks `maximumPoolSize` scaling — **best default for production**.\n- **`LinkedBlockingQueue`:** Node-based FIFO queue. Unbounded (`Integer.MAX_VALUE`) by default (used by `newFixedThreadPool`) — silently **disables `maximumPoolSize`** and risks **OOM** unless you pass an explicit capacity!\n- **`SynchronousQueue`:** Zero-capacity direct handoff (used by `newCachedThreadPool`). Forces immediate creation of a new thread (up to `maximumPoolSize`) or rejection.\n- **`PriorityBlockingQueue`:** Unbounded priority-ordered queue (needs `Comparable` / `Comparator`).\n- **`DelayQueue`:** Used internally by `ScheduledThreadPoolExecutor` for delayed/periodic tasks.',
    answerMarkdown: [
      '- **Purpose:** Buffers tasks when core threads are busy and parks idle workers safely without busy-waiting.',
      '- **Main implementations:**',
      '  - **`ArrayBlockingQueue(cap)`:** Bounded, single-lock array FIFO. Great for bounded memory & burst scaling.',
      '  - **`LinkedBlockingQueue(cap)`:** Two-lock FIFO (higher throughput under contention). **Always pass a capacity!**',
      '  - **`SynchronousQueue`:** Zero storage; direct thread-to-thread handoff (scales to `max` immediately).',
      '  - **`PriorityBlockingQueue`:** Unbounded priority order (beware OOM and starvation of low-priority tasks).',
      '  - **`DelayedWorkQueue` / `DelayQueue`:** Time-based scheduling (`ScheduledThreadPoolExecutor`).',
    ].join('\n'),
    codeSnippet: `// 1. Bounded FIFO (RECOMMENDED for most backend services):
BlockingQueue<Runnable> bounded = new ArrayBlockingQueue<>(200);

// 2. Bounded LinkedBlockingQueue (higher producer/consumer concurrency via 2 locks):
BlockingQueue<Runnable> twoLock = new LinkedBlockingQueue<>(500);

// 3. Direct handoff (zero queueing - scale threads immediately up to max):
BlockingQueue<Runnable> handoff = new SynchronousQueue<>();

// 4. Priority queue (wrap tasks with Comparable priority!):
BlockingQueue<Runnable> priority = new PriorityBlockingQueue<>();

// ⚠️ Trap: new LinkedBlockingQueue<>() with NO arg = Integer.MAX_VALUE (OOM risk!)`,
    rubric: [
      'Explains producer-consumer decoupling and blocking wait',
      'Covers ArrayBlockingQueue, LinkedBlockingQueue, SynchronousQueue',
      'Warns unbounded queues disable maximumPoolSize and risk OOM',
    ],
  }),
  q({
    questionId: 'CON-TPE-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between core threads and non-core threads?',
    hint: 'Same `Worker` class under the hood! The only difference is **when they are created** and whether `getTask()` calls **`take()` (stay alive forever)** or **`poll(keepAliveTime)` (exit when idle)**.',
    mentalModel:
      'Interviewers love this subtle truth: **there is NO special "core" flag stored inside a `Worker` thread!** Both core and non-core threads are identical `Worker` objects. Every time a worker finishes a task and calls `getTask()`, `ThreadPoolExecutor` simply checks: *"Is the current `workerCount > corePoolSize` (or is `allowCoreThreadTimeOut` true)?"* If **yes**, that worker calls `workQueue.poll(keepAliveTime, NANOSECONDS)` and terminates if it times out! If **no**, it calls `workQueue.take()` and waits indefinitely. So **"core" vs "non-core" is just a dynamic headcount rule, not a permanent label on a specific thread!**',
    answerMarkdown: [
      '- **Creation trigger:** Core threads spawn while `workerCount < corePoolSize`; non-core threads spawn only when **all core threads are busy AND the work queue is full**.',
      '- **Idle behavior:** Core threads block indefinitely on `workQueue.take()` (unless `allowCoreThreadTimeOut(true)`). Non-core threads block on `workQueue.poll(keepAliveTime)` and exit when idle.',
      '- **JDK nuance:** Threads are **not permanently tagged** as core or non-core — whichever thread times out first shrinks `workerCount` back down to `corePoolSize`.',
    ].join('\n'),
    codeSnippet: `// Inside JDK ThreadPoolExecutor.getTask() — NO permanent "core" flag exists on Worker!
// On every loop iteration after finishing a task, the worker checks current headcount:
boolean timed = allowCoreThreadTimeOut || wc > corePoolSize;

// - If timed == true  (excess worker OR allowCoreThreadTimeOut enabled):
//     waits at most keepAliveTime via poll(), returns null & exits if idle!
// - If timed == false (baseline core worker):
//     blocks indefinitely via take() waiting for the next task!
Runnable nextTask = timed
    ? workQueue.poll(keepAliveTime, TimeUnit.NANOSECONDS)
    : workQueue.take();

// Whichever worker times out first reduces workerCount back toward corePoolSize.`,
    rubric: [
      'Contrasts creation trigger (below core vs full queue)',
      'Contrasts idle lifetime (take vs poll with keepAliveTime)',
      'Adds JDK nuance that threads are not permanently labeled core/non-core',
    ],
  }),
  q({
    questionId: 'CON-TPE-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you configure ThreadPoolExecutor with a custom thread factory?',
    hint: 'Pass a **`ThreadFactory`** implementation to the constructor to set **descriptive thread names**, **daemon status**, **priority**, and an **`UncaughtExceptionHandler`**!',
    mentalModel:
      'Never leave production thread pools named `pool-1-thread-1`! When you take a thread dump (`jstack`) during an outage, seeing `payment-http-worker-3` immediately tells you which subsystem is blocked. A custom `ThreadFactory` is a tiny functional interface (`Thread newThread(Runnable r)`) where you also set `setDaemon(false)` (or `true` for background telemetry), normalize priority, and attach an `UncaughtExceptionHandler` (which fires for `execute()` failures!).',
    answerMarkdown: [
      '- Implement `ThreadFactory` (`Thread newThread(Runnable r)`) and pass it to the `ThreadPoolExecutor` constructor.',
      '- **Production must-haves:**',
      '  1. **Meaningful name prefix + `AtomicInteger` counter** (`"payment-worker-1"`).',
      '  2. **Explicit `daemon` flag** (`false` for business work so JVM waits on shutdown; `true` for background metrics).',
      '  3. **`UncaughtExceptionHandler`** to log unexpected `RuntimeException`s thrown by `execute()`.',
    ].join('\n'),
    codeSnippet: `public final class NamedThreadFactory implements ThreadFactory {
    private final String prefix;
    private final boolean daemon;
    private final AtomicInteger counter = new AtomicInteger(1);

    public NamedThreadFactory(String prefix, boolean daemon) {
        this.prefix = prefix;
        this.daemon = daemon;
    }

    @Override
    public Thread newThread(Runnable r) {
        Thread t = new Thread(r, prefix + "-" + counter.getAndIncrement());
        t.setDaemon(daemon);
        t.setPriority(Thread.NORM_PRIORITY);
        t.setUncaughtExceptionHandler((thread, ex) ->
            System.err.println("Uncaught in " + thread.getName() + ": " + ex));
        return t;
    }
}

ThreadPoolExecutor pool = new ThreadPoolExecutor(
    4, 8, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100),
    new NamedThreadFactory("payment-worker", false),
    new ThreadPoolExecutor.CallerRunsPolicy()
);
// Thread dump now shows: "payment-worker-1", "payment-worker-2", ...`,
    rubric: [
      'Shows ThreadFactory implementation with AtomicInteger counter',
      'Sets daemon flag and UncaughtExceptionHandler',
      'Explains observability benefit in thread dumps/logs',
    ],
  }),
  q({
    questionId: 'CON-TPE-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you determine the optimal thread pool size for CPU-bound and I/O-bound tasks?',
    hint: 'Use **Brian Goetz’s formula**: **`N_threads = N_cpu × U_cpu × (1 + W / C)`** — and always remember to **benchmark** with real production latency and downstream connection limits!',
    mentalModel:
      'Start with the classic **Brian Goetz formula** from *Java Concurrency in Practice*:\n`N_threads = N_cpu × U_cpu × (1 + W / C)`\n- **`N_cpu`:** `Runtime.getRuntime().availableProcessors()` (watch out for container cgroups — modern Java 17/21 respects container CPU limits!).\n- **`U_cpu`:** Target CPU utilization (0 to 1, e.g. `0.8` to leave headroom for GC and OS).\n- **`W / C`:** Ratio of **wait time** to **compute time**.\n\n**Two golden rules:**\n1. **CPU-bound (`W ≈ 0`):** `N_cpu` or **`N_cpu + 1`** (the extra `+1` keeps the CPU busy if a thread hits an occasional page fault). More threads only add **context switching** and hurt throughput!\n2. **I/O-bound (`W >> C`):** Much larger (e.g., if a task spends 90ms waiting on DB and 10ms computing, `W/C = 9`, so `1 + 9 = 10 × N_cpu`) — **capped** by downstream limits (HikariCP pool size, remote API rate limits, memory per stack ~1 MB) — or better yet, consider **Virtual Threads (Java 21)** for massive blocking I/O!',
    answerMarkdown: [
      '- **Formula:** `N = N_cpu × U_cpu × (1 + W / C)` (where `W` = wait time, `C` = compute time).',
      '- **CPU-bound (`W ≈ 0`):** `N_cpu` to **`N_cpu + 1`** threads (minimizes context switching and cache thrashing).',
      '- **I/O-bound (`W >> C`):** Significantly higher than `N_cpu`, **bounded by downstream capacity** (DB connection pool, HTTP client limits, RAM) — or use **Java 21 Virtual Threads**.',
      '- **Always validate:** Formulas give a **starting point**; load-test with real traffic and measure p95/p99 latency + CPU + GC.',
    ].join('\n'),
    codeSnippet: `int cores = Runtime.getRuntime().availableProcessors();

// CPU-bound (e.g., JSON parsing, image compression, encryption):
int cpuPoolSize = cores + 1;

// I/O-bound (e.g., 10ms compute + 90ms DB/HTTP wait, target 80% CPU):
double targetCpu = 0.8;
double waitToComputeRatio = 90.0 / 10.0; // W/C = 9.0
int ioPoolSize = (int) Math.ceil(cores * targetCpu * (1.0 + waitToComputeRatio));

// Always clamp against downstream bottlenecks (e.g., DB pool = 50):
int safeIoPoolSize = Math.min(ioPoolSize, 50);

System.out.printf("cores=%d -> CPU pool=%d, IO formula=%d, clamped=%d%n",
    cores, cpuPoolSize, ioPoolSize, safeIoPoolSize);
// On 8 cores: cores=8 -> CPU pool=9, IO formula=64, clamped=50`,
    rubric: [
      'States Brian Goetz formula accurately',
      'Gives N_cpu / N_cpu+1 for CPU-bound and explains why',
      'Mentions downstream limits (DB pool, memory) and load testing for I/O-bound',
    ],
  }),
  q({
    questionId: 'CON-TPE-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between allowCoreThreadTimeOut() and the default core thread behavior?',
    hint: 'By default, core threads stay parked **forever** even if completely idle (`false`). Calling **`allowCoreThreadTimeOut(true)`** lets **core threads expire too** after `keepAliveTime` — reclaiming memory during long idle windows!',
    mentalModel:
      'By default, `ThreadPoolExecutor` keeps `corePoolSize` threads alive permanently once created — even if your batch job runs once an hour and sits idle for 59 minutes. Calling **`pool.allowCoreThreadTimeOut(true)`** (with `keepAliveTime > 0`, otherwise it throws `IllegalArgumentException`!) applies the same idle expiration rule to core threads as non-core threads, letting the pool shrink all the way down to **0 threads** when idle. When traffic returns, new core threads spin up lazily on demand.',
    answerMarkdown: [
      '- **Default (`false`):** Core threads wait indefinitely on `workQueue.take()` and **never** terminate due to idleness.',
      '- **Enabled (`true`):** Core threads wait on `workQueue.poll(keepAliveTime)` and **terminate when idle** — pool can shrink to **`0` threads**.',
      '- **Gotcha:** `keepAliveTime` **must be `> 0`**; calling `allowCoreThreadTimeOut(true)` when `keepAliveTime == 0` throws **`IllegalArgumentException`**.',
    ].join('\n'),
    codeSnippet: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
    4, 8,
    30, TimeUnit.SECONDS, // MUST be > 0 when allowCoreThreadTimeOut(true)!
    new ArrayBlockingQueue<>(50)
);
pool.allowCoreThreadTimeOut(true); // Core threads now expire after 30s idle too!

pool.execute(() -> System.out.println("Bursty job ran"));
// Immediately after: poolSize == 1
// After 30s of zero new tasks: poolSize shrinks to 0 (frees thread stack RAM)!

// GOTCHA: passing keepAliveTime == 0 with allowCoreThreadTimeOut(true):
//   -> Throws IllegalArgumentException("Core threads must have nonzero keep alive times")!
// Trade-off: saves idle RAM vs slight cold-start latency when traffic returns.`,
    rubric: [
      'Contrasts default (stay alive forever) vs true (shrink to 0 after keepAliveTime)',
      'Mentions IllegalArgumentException if keepAliveTime is 0',
      'Notes trade-off: saves RAM during idle periods vs cold-start latency on next burst',
    ],
  }),
  q({
    questionId: 'CON-TPE-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You configure a ThreadPoolExecutor with corePoolSize = 5, maximumPoolSize = 10, and an unbounded queue. You submit 100 tasks. How many threads will typically be created, and why?',
    hint: '**Classic interview trap!** Only **5** threads! Because an unbounded queue **never fills up**, step 3 (`addWorker` for non-core threads) is **never reached**.',
    mentalModel:
      'Walk through the 3-step `execute()` flow: tasks **1–5** create the **5 core threads**. Tasks **6–100** see `workerCount == corePoolSize (5)`, so Java calls `workQueue.offer(task)`. Because the queue is **unbounded** (`Integer.MAX_VALUE`), `offer()` **always returns `true`**! As a result, tasks 6–100 sit in memory waiting, **`maximumPoolSize = 10` is completely ignored**, and no rejection handler will ever fire until the JVM dies with **`OutOfMemoryError`**. Fix: use a **bounded queue** like `new ArrayBlockingQueue<>(N)`!',
    answerMarkdown: [
      '- **Answer:** Only **5 threads** will be created.',
      '- **Why:** An unbounded queue (`LinkedBlockingQueue()` default capacity `Integer.MAX_VALUE`) **never becomes full**, so `workQueue.offer()` always succeeds.',
      '- **Consequences:** `maximumPoolSize = 10` and `RejectedExecutionHandler` are **effectively dead config**, and memory can grow until `OutOfMemoryError`.',
    ].join('\n'),
    codeSnippet: `// WITHOUT bound: maximumPoolSize = 10 is DEAD CONFIG!
ThreadPoolExecutor trapped = new ThreadPoolExecutor(
    5, 10, 60, TimeUnit.SECONDS,
    new LinkedBlockingQueue<>() // Unbounded (2,147,483,647)
);
// Submit 100 tasks: 5 running, 95 queued, poolSize NEVER exceeds 5!

// WITH bound: pool scales from 5 -> 10 when queue (20) fills up
ThreadPoolExecutor healthy = new ThreadPoolExecutor(
    5, 10, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(20)
);
// Tasks 1-5 -> core (5), 6-25 -> queue (20), 26-30 -> burst (5 non-core = 10 total)`,
    rubric: [
      'Correctly answers 5 threads',
      'Explains unbounded queue never fills so maxPoolSize is never reached',
      'Mentions OOM risk and bounded queue fix',
    ],
  }),
  q({
    questionId: 'CON-TPE-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You configure a thread pool with corePoolSize = 5, maximumPoolSize = 10, and a bounded queue of capacity 10. You submit 30 long-running tasks. How will the executor distribute these tasks among threads and the queue?',
    hint: 'Do the exact math: **5 core + 10 queue + 5 non-core = 20 accepted**, and the remaining **10 tasks (21–30) hit the `RejectedExecutionHandler`**!',
    mentalModel:
      'Break down all **30 tasks** step by step so the interviewer sees zero hesitation:\n- **Tasks 1–5:** Create **5 core threads** and execute immediately (`pool=5, queue=0`).\n- **Tasks 6–15:** Core pool is full, so they are placed into the **bounded queue of capacity 10** (`pool=5, queue=10`).\n- **Tasks 16–20:** Queue is now **full**, so the executor creates **5 non-core threads** (`max - core = 5`) and runs tasks 16–20 **directly on those new threads** (`pool=10, queue=10`).\n- **Tasks 21–30 (10 tasks):** Both `maximumPoolSize (10)` and `queue (10)` are **full** → all 10 trigger **`RejectedExecutionHandler`** (throwing `RejectedExecutionException` under the default `AbortPolicy`, or running on the submitter thread under `CallerRunsPolicy`).',
    answerMarkdown: [
      '- **Tasks 1–5 (5 tasks):** Run on **5 core threads**.',
      '- **Tasks 6–15 (10 tasks):** Wait in the **bounded queue** (capacity 10).',
      '- **Tasks 16–20 (5 tasks):** Run immediately on **5 newly created non-core threads** (total 10 threads).',
      '- **Tasks 21–30 (10 tasks):** **Rejected** via `RejectedExecutionHandler` (`AbortPolicy` throws `RejectedExecutionException`).',
      '- **Max in-flight capacity:** `maximumPoolSize (10) + queueCapacity (10) = 20 tasks`.',
    ].join('\n'),
    codeSnippet: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
    5, 10, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(10),
    new ThreadPoolExecutor.AbortPolicy()
);

int accepted = 0, rejected = 0;
for (int i = 1; i <= 30; i++) {
    try {
        pool.execute(() -> { try { Thread.sleep(5000); } catch (InterruptedException ignored) {} });
        accepted++;
    } catch (RejectedExecutionException ex) {
        rejected++;
    }
}
System.out.printf("accepted=%d (active=%d + queued=%d), rejected=%d%n",
    accepted, pool.getActiveCount(), pool.getQueue().size(), rejected);
// Output: accepted=20 (active=10 + queued=10), rejected=10`,
    rubric: [
      'Maps tasks 1-5 to core, 6-15 to queue, 16-20 to non-core, 21-30 to rejected',
      'Notes total accepted capacity = max + queue = 20',
      'Mentions non-core threads run tasks 16-20 directly (before queued 6-15)',
    ],
  }),
  q({
    questionId: 'CON-TPE-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application has 8 CPU cores and executes CPU-intensive tasks. How would you choose the initial thread pool size, and what factors would influence your decision?',
    hint: 'Start at **`8` or `9` threads** (`N_cpu` or `N_cpu + 1`) — then account for **GC threads, co-located services/pools, container CPU limits, and p99 latency vs throughput**!',
    mentalModel:
      'With 8 CPU cores and pure CPU-bound work (say image encoding, hashing, or heavy computation), only 8 threads can physically execute at any instant. So I start with **`8` or `9` threads (`N_cpu` to `N_cpu + 1`)**. Giving it 64 threads won’t run 8× faster — it will actually run **slower** because of OS context switching, CPU cache (L1/L2) misses, and GC pressure. Factors that nudge me up or down:\n1. **Other active pools & JVM threads** on the same host (Netty/Tomcat request threads, G1GC workers).\n2. **Kubernetes/Docker CPU quota** (`availableProcessors()` in Java 17+ respects cgroups).\n3. **Hyper-threading** (8 logical vCPUs might only be 4 physical cores!).\n4. **Occasional I/O or page faults** (justifies `+1`).\n5. **Target latency vs throughput** (benchmark with JMH or k6/JMeter).',
    answerMarkdown: [
      '- **Starting point:** **`8` or `9` threads** (`corePoolSize = maxPoolSize = 8` or `9`).',
      '- **Why not higher?** Extra threads cannot add CPU cycles; they only cause **context switching** and **L1/L2 cache thrashing**.',
      '- **Key influencing factors:**',
      '  - Container/cgroup CPU limits vs host physical cores (and hyper-threading).',
      '  - Shared CPU budget with **GC threads**, OS, and other thread pools in the same JVM.',
      '  - Whether tasks have tiny hidden blocking phases (e.g., logging, locking).',
      '  - Queue bound tuned to acceptable **tail latency (p99)** instead of massive buffering.',
    ].join('\n'),
    codeSnippet: `int cores = Runtime.getRuntime().availableProcessors(); // 8 in container (Java 17+ respects cgroups)

// Pure CPU-bound pool: core == max == cores + 1 (minimizes context switching & cache thrashing)
ThreadPoolExecutor cpuPool = new ThreadPoolExecutor(
    cores + 1, cores + 1,
    0L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100), // Small bound: fail fast instead of stalling p99 tail latency
    new NamedThreadFactory("cpu-compute", false),
    new ThreadPoolExecutor.AbortPolicy()
);

// Example trade-off on 8 cores:
//   9 threads  -> high CPU utilization, minimal context switching, sharp p99 latency
//   64 threads -> excessive context switches & L1/L2 cache misses -> SLOWER overall!`,
    rubric: [
      'Chooses 8 or 9 as initial size',
      'Explains context switching and cache thrashing penalty',
      'Lists container limits, hyper-threading, GC/other pools, and benchmarking',
    ],
  }),
  q({
    questionId: 'CON-TPE-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application processes thousands of database and HTTP requests. Tasks spend most of their time waiting for I/O. How would you size the thread pool differently from a CPU-bound workload?',
    hint: 'Use a **much larger pool than `N_cpu`** (guided by `N_cpu × U × (1 + W/C)`), **isolate pools (bulkhead)** for DB vs slow HTTP, **cap by downstream limits**, and mention **Java 21 Virtual Threads**!',
    mentalModel:
      'Because threads blocked on DB queries or HTTP calls release the CPU, an 8-thread pool on 8 cores would sit at **~5% CPU utilization** while requests pile up in the queue! So I size the pool **much larger than `N_cpu`** using `N_cpu × U_cpu × (1 + W/C)` — for example, if requests spend 95ms waiting and 5ms on CPU (`W/C = 19`), an 8-core box can theoretically sustain `~128–160` threads. **Critically**, I never size it blindly in isolation: I **cap it** by the **HikariCP DB connection pool size** (no point having 300 threads fighting for 30 DB connections!), external HTTP rate limits, and stack RAM (~1 MB per platform thread). I also **separate (bulkhead)** fast DB pools from slow external HTTP pools so one flaky API can’t starve everything — or on **Java 21+**, move blocking I/O onto **Virtual Threads** (`newVirtualThreadPerTaskExecutor()`).',
    answerMarkdown: [
      '- **Larger pool:** Scale well beyond `N_cpu` using **`N_cpu × U_cpu × (1 + W/C)`** so threads keep the CPU busy while others wait on I/O.',
      '- **Respect downstream limits:** Align with **DB connection pool size**, downstream API rate limits, and heap/stack memory (~1 MB/thread).',
      '- **Bulkhead isolation:** Use **separate pools** for DB vs slow external HTTP calls so a slow dependency cannot starve healthy endpoints.',
      '- **Modern alternative:** On **Java 21+**, prefer **Virtual Threads** (with a `Semaphore` for downstream concurrency limits).',
    ].join('\n'),
    codeSnippet: `// Bulkhead: separate DB pool vs slow external HTTP pool!
ThreadPoolExecutor dbPool = new ThreadPoolExecutor(
    20, 30, 60, TimeUnit.SECONDS, // Aligned with HikariCP maxPoolSize=30
    new ArrayBlockingQueue<>(200),
    new NamedThreadFactory("db-io", false),
    new ThreadPoolExecutor.CallerRunsPolicy()
);

ThreadPoolExecutor httpPool = new ThreadPoolExecutor(
    32, 128, 60, TimeUnit.SECONDS, // Higher for slow network round-trips
    new ArrayBlockingQueue<>(500),
    new NamedThreadFactory("ext-http", false),
    new ThreadPoolExecutor.AbortPolicy()
);

// Java 21+ alternative for thousands of concurrent blocking I/O calls:
// try (ExecutorService vPool = Executors.newVirtualThreadPerTaskExecutor()) { ... }`,
    rubric: [
      'Uses much larger pool than N_cpu with wait/compute ratio reasoning',
      'Caps pool size by DB connections, rate limits, and thread stack memory',
      'Mentions bulkhead isolation and Java 21 Virtual Threads',
    ],
  }),
  q({
    questionId: 'CON-TPE-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your production application experiences high task latency even though CPU utilization is low. How would you investigate whether thread pool sizing, queue capacity, or blocked worker threads are responsible?',
    hint: 'Low CPU + high latency = **threads are WAITING, not computing!** Check **4 signals in order**: (1) Pool & queue metrics, (2) Thread dump (`jstack`), (3) Lock/downstream waits, (4) Queue wait time vs execution time.',
    mentalModel:
      'Low CPU + high latency is a textbook sign of **starvation or blocking**, not compute saturation! Here’s my exact production triage playbook:\n1. **Check Executor metrics (Micrometer / JMX):** Compare `executor.active`, `executor.pool.size`, `executor.queued`, and `executor.queue.remaining`. If **`active == maxPoolSize`** and **`queued` is huge**, tasks are spending most of their latency **just sitting in the queue** (also measure `queueWaitTime = startTime - submitTime` vs `executionTime`).\n2. **Take 2–3 thread dumps (`jstack <pid>` / `jcmd <pid> Thread.print`) spaced 5–10s apart:** Inspect your named worker threads (`order-worker-*`).\n   - **`RUNNABLE` stuck in socket read** → slow DB query or missing HTTP read timeout.\n   - **`BLOCKED` on monitor** → lock contention (`synchronized`) or deadlock.\n   - **`WAITING` / `TIMED_WAITING`** → waiting for `HikariPool.getConnection()`, `Future.get()` (possible **thread-pool deadlock** when parent waits on child in the same pool!), or rate limiter.\n3. **Inspect downstream dependencies:** DB slow query log, connection pool exhaustion (`hikaricp.connections.pending`), GC pauses.\n4. **Fix the root cause:** Add timeouts, increase pool/connection size, shrink oversized queues, or split parent/child tasks onto separate pools.',
    answerMarkdown: [
      '- **1. Check Executor metrics:** `active == max` + growing `queueSize` proves tasks are **waiting in the queue** before even starting.',
      '- **2. Split latency:** Log **`queueWaitTime`** (`start - submit`) vs **`execTime`** (`end - start`). High `queueWaitTime` = under-sized pool or oversized queue; high `execTime` = blocked/slow work.',
      '- **3. Take 2–3 thread dumps (`jstack` / `jcmd`):**',
      '  - `RUNNABLE` in socket I/O → missing HTTP/DB timeout.',
      '  - `BLOCKED` → synchronized lock contention.',
      '  - `WAITING` → DB pool exhaustion or **nested `Future.get()` pool starvation deadlock**.',
      '- **4. Check downstream & GC:** DB connection pool pending count, slow queries, and GC pause logs.',
    ].join('\n'),
    codeSnippet: `// Lightweight diagnostic snapshot you can expose via Actuator / JMX / log timer:
static void logPoolHealth(String name, ThreadPoolExecutor pool) {
    System.out.printf(
        "[%s] pool=%d (core=%d, max=%d) active=%d queued=%d (remCap=%d) completed=%d%n",
        name,
        pool.getPoolSize(),
        pool.getCorePoolSize(),
        pool.getMaximumPoolSize(),
        pool.getActiveCount(),
        pool.getQueue().size(),
        pool.getQueue().remainingCapacity(),
        pool.getCompletedTaskCount()
    );
}
// Red flag example:
// [order-pool] pool=10 (core=10, max=10) active=10 queued=980 (remCap=20) completed=412
// -> Low CPU + active==max + huge queue => run jstack to see what those 10 workers are waiting on!`,
    rubric: [
      'Checks active, poolSize, max, and queueSize metrics',
      'Separates queueWaitTime from executionTime',
      'Uses multiple thread dumps to diagnose WAITING/BLOCKED/socket reads/pool deadlock',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-TPE-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A ThreadPoolExecutor has corePoolSize = 3, maximumPoolSize = 6, and ArrayBlockingQueue<>(4). Task #1 through #7 are submitted simultaneously and each takes 10 seconds. Where is task #5?',
    hint: 'Trace the exact order: Core (1–3) → Queue (4–7) → Max (8–10) → Reject (11+).',
    mentalModel:
      '`ThreadPoolExecutor` fills **core threads first (tasks 1–3)**, then fills the **work queue (tasks 4–7)**. Non-core threads (`4`, `5`, `6`) are **not** created until **task #8** arrives and sees a full queue!',
    answerMarkdown: 'Tasks 1–3 run on core threads; tasks **4–7 wait in the `ArrayBlockingQueue`**. Non-core threads only spawn starting at task #8.',
    options: [
      { id: 'A', text: 'Running immediately on a newly created 5th thread' },
      { id: 'B', text: 'Waiting in the ArrayBlockingQueue' },
      { id: 'C', text: 'Rejected with RejectedExecutionException' },
      { id: 'D', text: 'Running on the main/caller thread' },
    ],
    correctAnswers: ['B'],
    rubric: ['Correctly applies Core -> Queue -> Max ordering'],
    tags: ['Concurrency', 'ThreadPoolExecutor', 'MCQ'],
  }),
  q({
    questionId: 'CON-TPE-017',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call pool.allowCoreThreadTimeOut(true) on a ThreadPoolExecutor created with keepAliveTime = 0L?',
    hint: 'A core thread can’t have a “wait 0 nanoseconds then immediately die” timeout — `ThreadPoolExecutor` validates this!',
    mentalModel:
      'In JDK `ThreadPoolExecutor.allowCoreThreadTimeOut(boolean value)`, if `value && keepAliveTime <= 0`, it **immediately throws `IllegalArgumentException("Core threads must have nonzero keep alive times")`**.',
    answerMarkdown: 'Calling `allowCoreThreadTimeOut(true)` with `keepAliveTime <= 0` throws **`IllegalArgumentException`** at runtime.',
    options: [
      { id: 'A', text: 'Core threads exit immediately after completing one task' },
      { id: 'B', text: 'Throws IllegalArgumentException' },
      { id: 'C', text: 'Silently defaults keepAliveTime to 60 seconds' },
      { id: 'D', text: 'Is ignored silently' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows keepAliveTime > 0 invariant for allowCoreThreadTimeOut'],
    tags: ['Concurrency', 'ThreadPoolExecutor', 'MCQ'],
  }),
  q({
    questionId: 'CON-TPE-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which BlockingQueue makes ThreadPoolExecutor create non-core threads (up to maximumPoolSize) immediately whenever all core threads are busy?',
    hint: 'Think: zero internal capacity = `offer()` fails immediately unless another thread is waiting right now to take the task!',
    mentalModel:
      '**`SynchronousQueue`** has **capacity 0**. When all core threads are busy, `workQueue.offer(task)` immediately returns `false`, forcing step 3 (`addWorker(task, false)`) to spawn a new non-core thread right away (up to `maximumPoolSize`).',
    answerMarkdown: '**`SynchronousQueue`** performs direct handoff with zero buffering, forcing immediate thread creation up to `maximumPoolSize` (this is how `Executors.newCachedThreadPool()` works).',
    options: [
      { id: 'A', text: 'LinkedBlockingQueue (default constructor)' },
      { id: 'B', text: 'PriorityBlockingQueue' },
      { id: 'C', text: 'SynchronousQueue' },
      { id: 'D', text: 'ArrayBlockingQueue<>(100)' },
    ],
    correctAnswers: ['C'],
    rubric: ['Identifies SynchronousQueue as zero-capacity direct handoff'],
    tags: ['Concurrency', 'ThreadPoolExecutor', 'BlockingQueue', 'MCQ'],
  }),
  q({
    questionId: 'CON-TPE-019',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside ThreadPoolExecutor, when a task executes with RejectedExecutionHandler = CallerRunsPolicy and the pool is saturated, what happens to task submission rate?',
    hint: 'Which thread executes the rejected task when `CallerRunsPolicy` fires?',
    mentalModel:
      'Under **`CallerRunsPolicy`**, the **calling/submitter thread itself** runs the rejected task synchronously. While it’s busy executing that task, it **cannot submit any new tasks** — creating automatic, natural **backpressure** that slows producers down to match consumers!',
    answerMarkdown: '`CallerRunsPolicy` executes the task on the **caller thread** (unless the pool is shut down), throttling the producer and providing natural **backpressure**.',
    options: [
      { id: 'A', text: 'The task is silently discarded to protect the caller' },
      { id: 'B', text: 'The caller thread executes the task itself, naturally throttling submissions' },
      { id: 'C', text: 'A temporary thread beyond maximumPoolSize is created' },
      { id: 'D', text: 'The oldest task in the queue is dropped and replaced' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains CallerRunsPolicy backpressure mechanism'],
    tags: ['Concurrency', 'ThreadPoolExecutor', 'Backpressure', 'MCQ'],
  }),
];
