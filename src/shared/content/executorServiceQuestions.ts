import type { Question } from '../types.js';

const TS = '2026-12-29T17:25:00.000Z';
const BATCH = 'CON-EX-24';
const CONCEPT = 'concurrency.executor-framework.executorservice-and-thread-pools';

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
    tags: ['Concurrency', 'ExecutorService', 'Thread Pool'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const EXECUTOR_SERVICE_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-EX-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Executor Framework in Java, and why was it introduced?',
    hint: 'Introduced in **Java 5 (`java.util.concurrent`)** to **decouple task submission (`Runnable`/`Callable`) from thread lifecycle & execution policy** — reusing pooled threads, returning **`Future` results**, and enabling **graceful shutdown**!',
    mentalModel:
      'Before Java 5, every time you wanted concurrent work you manually called `new Thread(task).start()` — mixing **business logic** with **thread creation, sizing, queueing, error handling, and shutdown**! Under load, spawning unbounded threads blew up memory (~1 MB stack per platform thread!) and crashed JVMs with `OutOfMemoryError`. The **Executor Framework** (`Executor`, `ExecutorService`, `ScheduledExecutorService`, `ThreadPoolExecutor`, `Future`) cleanly separates **“WHAT to run”** (*tasks*) from **“HOW & WHEN to run it”** (*thread pools & queues*)!',
    answerMarkdown: [
      '- Introduced in **Java 5** (`java.util.concurrent`) to manage asynchronous task execution.',
      '- **Core separation:** Decouples **task definition/submission** (`Runnable`/`Callable`) from **thread management & scheduling** (thread pools).',
      '- **Key problems it solves:**',
      '  1. **Eliminates expensive per-task thread creation** (reuses worker threads).',
      '  2. **Bounds concurrency** (protects CPU & memory from thread explosions).',
      '  3. **Supports results & exceptions** (`Callable<V>` + `Future<V>`).',
      '  4. **Standardizes lifecycle management** (`shutdown()`, `awaitTermination()`).',
    ].join('\n'),
    codeSnippet: `// Java 19+: ExecutorService extends AutoCloseable!
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<String> result = pool.submit(() ->
        "Processed on " + Thread.currentThread().getName()
    );
    System.out.println(result.get(2, TimeUnit.SECONDS));
} // close() AUTOMATICALLY calls shutdown() & awaits completion of submitted tasks!`,
    rubric: ['Explains decoupling task submission from thread lifecycle', 'Notes reuse, bounding, Future, and shutdown'],
    tags: ['Executor Framework', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-EX-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is ExecutorService, and how is it different from manually creating threads using the Thread class?',
    hint: '**`Thread`:** 1-to-1 disposable worker, no return value, no queue, no graceful pool shutdown. **`ExecutorService`:** managed **thread pool** with **reuse, queueing, `Callable`/`Future` results, batch APIs (`invokeAll`), and clean shutdown**!',
    mentalModel:
      'Think of `new Thread(task).start()` as **hiring a brand-new employee, training them, letting them send one email, and firing them immediately**! **`ExecutorService`** is a **permanent team** pulling tasks off a shared queue, returning results via `Future`, capping max concurrency, and clocking out cleanly at shutdown.',
    answerMarkdown: [
      '| Aspect | Manual `new Thread()` | `ExecutorService` |',
      '|---|---|---|',
      '| **Thread lifecycle** | Created & destroyed per task | **Reused** across thousands of tasks |',
      '| **Concurrency limit** | Unbounded (easy `OOM`!) | **Controlled** by pool size & queue |',
      '| **Return value / checked exception** | Not directly supported | **`Callable<V>` + `Future<V>`** |',
      '| **Batch coordination** | Manual `join()` loops | `invokeAll()`, `invokeAny()` |',
      '| **Graceful shutdown** | Manual tracking | Built-in `shutdown()`, `awaitTermination()` |',
    ].join('\n'),
    codeSnippet: `// WITHOUT ExecutorService (BAD for 10,000 tasks): spawns 10,000 OS threads (~10 GB stack)!
// for (Runnable t : tasks) new Thread(t).start();

// WITH ExecutorService (GOOD): 10,000 tasks served smoothly by 8 reusable threads!
try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
    for (Runnable t : tasks) {
        pool.submit(t);
    }
}`,
    rubric: ['Contrasts reuse, bounds, Future, invokeAll, and shutdown'],
    tags: ['ExecutorService', 'Comparison'],
  }),
  q({
    questionId: 'CON-EX-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a thread pool, and why should we use thread pools instead of creating a new thread for every task?',
    hint: 'A **managed group of pre-created, reusable worker threads** pulling tasks from a queue — saves **OS thread-creation latency**, **stack memory (~1 MB/thread)**, and prevents **context-switch thrashing**!',
    mentalModel:
      'Creating a platform OS thread isn’t free: each one costs **~1 MB of native stack memory**, triggers an **OS kernel syscall**, and forces **CPU cache thrashing & context switches** if too many run at once! A **thread pool** keeps a bounded set of workers alive: submit a task → it drops into a `BlockingQueue` → an idle worker picks it up immediately with **zero thread-creation overhead**, executes it, and loops back for the next task!',
    answerMarkdown: [
      '- **Thread Pool:** A bounded collection of reusable worker threads backed by a task queue.',
      '- **4 big benefits over per-task threads:**',
      '  1. **Lower latency:** No OS thread creation/teardown cost on every request.',
      '  2. **Predictable memory:** Caps native stack memory (platform threads default ~1 MB each).',
      '  3. **Peak throughput:** Avoids excessive context switching by sizing pools to CPU cores / I/O wait.',
      '  4. **Stability / Backpressure:** Bounded queues + rejection policies protect the JVM under traffic spikes.',
    ].join('\n'),
    codeSnippet: `// Core mental model of a Thread Pool (reusable workers + task queue):
//
//   submit(task1..taskN)
//          |
//          v
//   [  BlockingQueue  ]  -->  Worker-1  (reused across thousands of tasks!)
//                        -->  Worker-2  (no ~1 MB stack allocation per task!)
//                        -->  Worker-3  (zero OS thread creation latency!)
//
// Result: predictable memory, lower latency, and peak CPU throughput!`,
    rubric: ['Cites latency, stack memory, context switching, and stability'],
    tags: ['Thread Pool', 'Performance'],
  }),
  q({
    questionId: 'CON-EX-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different types of thread pools provided by the Executors factory class?',
    hint: 'Cover the **6 key `Executors` factories**: `newFixedThreadPool`, `newCachedThreadPool`, `newSingleThreadExecutor`, `newScheduledThreadPool`, `newWorkStealingPool` (**Java 8**), and **`newVirtualThreadPerTaskExecutor` (Java 21!)**!',
    mentalModel:
      'Always include **Java 8 `newWorkStealingPool()`** and **Java 21 `newVirtualThreadPerTaskExecutor()`** alongside the classic 4 — interviewers love seeing up-to-date JDK knowledge!',
    answerMarkdown: [
      '1. **`newFixedThreadPool(n)`:** Fixed `n` threads + **unbounded** `LinkedBlockingQueue`.',
      '2. **`newCachedThreadPool()`:** `0` core, **`Integer.MAX_VALUE`** max threads (60s idle timeout) + `SynchronousQueue`.',
      '3. **`newSingleThreadExecutor()`:** Exactly `1` worker thread (strict FIFO sequential execution) + **unbounded** queue.',
      '4. **`newScheduledThreadPool(n)`:** Delayed & periodic tasks (`schedule`, `scheduleAtFixedRate`, `scheduleWithFixedDelay`).',
      '5. **`newWorkStealingPool()`** *(Java 8+)*: `ForkJoinPool` with work-stealing queues for CPU-bound parallel tasks.',
      '6. **`newVirtualThreadPerTaskExecutor()`** *(Java 21+)*: Lightweight virtual thread per task — ideal for massive **blocking I/O** concurrency!',
    ].join('\n'),
    codeSnippet: `// All 6 Executors factory methods (know what each creates under the hood!):
ExecutorService fixed       = Executors.newFixedThreadPool(4);          // Fixed 4 threads, unbounded queue
ExecutorService cached      = Executors.newCachedThreadPool();          // 0..MAX threads, SynchronousQueue
ExecutorService single      = Executors.newSingleThreadExecutor();      // 1 thread, FIFO unbounded queue
ScheduledExecutorService sc = Executors.newScheduledThreadPool(2);      // Delayed & periodic tasks
ExecutorService stealing    = Executors.newWorkStealingPool();          // ForkJoinPool (Java 8+)
ExecutorService virtual     = Executors.newVirtualThreadPerTaskExecutor(); // Virtual threads (Java 21+)!`,
    rubric: ['Lists classic 4 plus WorkStealingPool and Java 21 VirtualThreadPerTaskExecutor'],
    tags: ['Executors', 'Factory Methods'],
  }),
  q({
    questionId: 'CON-EX-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between newFixedThreadPool(), newCachedThreadPool(), and newSingleThreadExecutor()?',
    hint: 'Compare **Core/Max threads**, **Queue type**, **Risk under load**, and **Best use case** across all three!',
    mentalModel:
      'One crisp table separates all three cleanly — paying special attention to the **backing queue** and **exact production OOM risk** of each!',
    answerMarkdown: [
      '| Pool | Core / Max Threads | Backing Queue | Idle Keep-Alive | Production Risk | Best For |',
      '|---|---|---|---|---|---|',
      '| `newFixedThreadPool(n)` | `n` / `n` | **Unbounded** `LinkedBlockingQueue` | Never expires | Queue grows → **`OOM` (heap)** | Known steady load *(prefer explicit bounded `ThreadPoolExecutor`!)* |',
      '| `newCachedThreadPool()` | `0` / **`Integer.MAX_VALUE`** | `SynchronousQueue` (0 buffer) | `60s` | Thread explosion → **`OOM` (native stacks)** | Short-lived, bursty internal tasks |',
      '| `newSingleThreadExecutor()` | `1` / `1` | **Unbounded** `LinkedBlockingQueue` | Never expires | Queue grows → **`OOM` (heap)** | Strict FIFO ordering (e.g., event writer, log appender) |',
    ].join('\n'),
    codeSnippet: `// DANGER: All 3 Executors factory methods hide unbounded limits!
//   newFixedThreadPool(n)      -> UNBOUNDED LinkedBlockingQueue (Heap OOM risk!)
//   newSingleThreadExecutor()  -> UNBOUNDED LinkedBlockingQueue (Heap OOM risk!)
//   newCachedThreadPool()      -> Integer.MAX_VALUE max threads (Native stack OOM risk!)

// PRODUCTION BEST PRACTICE: construct ThreadPoolExecutor explicitly with BOUNDED queue!
ExecutorService safePool = new ThreadPoolExecutor(
    4, 8, 60L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100),            // Bounded capacity!
    new ThreadPoolExecutor.CallerRunsPolicy() // Explicit backpressure!
);`,
    rubric: ['Compares core/max, queue type, keep-alive, and OOM risks'],
    tags: ['Fixed', 'Cached', 'Single', 'Comparison'],
  }),
  q({
    questionId: 'CON-EX-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Executor and ExecutorService?',
    hint: '**`Executor`** = tiny base interface with **1 method (`void execute(Runnable)`)**. **`ExecutorService`** extends **`Executor`** adding **`submit(Callable/Runnable)`**, **`Future`**, **`invokeAll/Any`**, **`shutdown()`/`shutdownNow()`**, and **`AutoCloseable`** (Java 19+)!',
    mentalModel:
      '**`Executor`** is the minimal functional interface — just **`void execute(Runnable command)`** (fire-and-forget, zero lifecycle control!). **`ExecutorService`** extends `Executor` and turns it into a **full production pool API**: returning **`Future<T>`** via `submit()`, accepting **`Callable<T>`**, batch execution (`invokeAll`/`invokeAny`), and clean lifecycle management (`shutdown()`, `shutdownNow()`, `awaitTermination()`, `isTerminated()`).',
    answerMarkdown: [
      '| Aspect | `Executor` | `ExecutorService` |',
      '|---|---|---|',
      '| **Methods** | Just **1**: `void execute(Runnable)` | Adds `submit()`, `invokeAll()`, `invokeAny()`, `shutdown()`, `shutdownNow()`, `awaitTermination()`, `isShutdown()`, `isTerminated()` |',
      '| **Supports `Callable` / `Future`?** | No | **Yes** |',
      '| **Lifecycle / Shutdown API?** | No | **Yes** |',
      '| **`AutoCloseable` (Java 19+)?** | No | **Yes** |',
    ].join('\n'),
    codeSnippet: `// 1. Executor: minimal single-method interface (void execute(Runnable))
Executor basic = command -> new Thread(command).start();
basic.execute(() -> System.out.println("Fire-and-forget via Executor!"));

// 2. ExecutorService: extends Executor with submit(), Future, invokeAll(), shutdown()!
try (ExecutorService service = Executors.newFixedThreadPool(2)) {
    Future<Integer> ans = service.submit(() -> 42); // Returns Future<Integer>
    System.out.println("Answer: " + ans.get());
} // Auto-shuts down cleanly (Java 19+ AutoCloseable)!`,
    rubric: ['Distinguishes single-method Executor vs full lifecycle ExecutorService'],
    tags: ['Executor', 'ExecutorService', 'Comparison'],
  }),
  q({
    questionId: 'CON-EX-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between execute() and submit()?',
    hint: '**`execute()`** = `Runnable` only, returns **`void`**, **uncaught exception goes to `UncaughtExceptionHandler`**. **`submit()`** = `Runnable` or `Callable`, returns **`Future<T>`**, **exception captured INSIDE `Future`** (surfaces only on `future.get()`!)!',
    mentalModel:
      'I always hit the **3 exact differences** — especially the **silent-exception trap**! **(1) Defined in:** `execute()` is on `Executor`; `submit()` is on `ExecutorService`. **(2) Signature & return:** `execute(Runnable)` returns `void`; `submit(...)` accepts `Runnable` OR `Callable<T>` and returns **`Future<T>`**. **(3) Exception handling (HUGE TRAP!):** If a task fails inside **`execute()`**, the exception hits the thread’s `UncaughtExceptionHandler` and logs immediately! If it fails inside **`submit()`**, **it is silently swallowed inside the `Future`** — you’ll NEVER know it failed unless you call **`future.get()`** (which throws `ExecutionException`)!',
    answerMarkdown: [
      '| Aspect | `execute(Runnable)` | `submit(Runnable / Callable)` |',
      '|---|---|---|',
      '| **Defined on** | `Executor` | `ExecutorService` |',
      '| **Accepts** | `Runnable` only | `Runnable` **or** `Callable<T>` |',
      '| **Return type** | `void` | **`Future<T>`** (or `Future<?>`) |',
      '| **Uncaught exception** | Propagates to thread’s `UncaughtExceptionHandler` | **Swallowed inside `Future`** — thrown as `ExecutionException` only on `future.get()`! |',
    ].join('\n'),
    codeSnippet: `ExecutorService pool = Executors.newSingleThreadExecutor();

// 1. execute(): exception logged immediately by UncaughtExceptionHandler!
pool.execute(() -> { throw new RuntimeException("Visible immediately!"); });

// 2. submit(): exception SILENTLY captured inside Future until you call .get()!
Future<?> f = pool.submit(() -> { throw new RuntimeException("Silent unless f.get() called!"); });
try {
    f.get(); // NOW throws ExecutionException wrapping RuntimeException!
} catch (ExecutionException e) {
    System.out.println("Caught cause: " + e.getCause().getMessage());
}
pool.shutdown();`,
    rubric: ['Compares parameters, return type, and silent Future exception trap'],
    tags: ['execute()', 'submit()', 'Comparison', 'Trap'],
  }),
  q({
    questionId: 'CON-EX-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ExecutorService manage task submission and execution?',
    hint: 'Trace the **`ThreadPoolExecutor` 4-step pipeline**: **(1) `< corePoolSize`** → spawn worker → **(2) Queue not full** → enqueue → **(3) `< maximumPoolSize`** → spawn extra worker → **(4) Both full** → invoke **`RejectedExecutionHandler`**!',
    mentalModel:
      'Every interviewer loves this exact **4-step decision flow** inside `ThreadPoolExecutor.execute()`: **(1)** If active workers **`< corePoolSize`**, spawn a new core thread *immediately* (even if other threads are idle!). **(2)** Else if the **work queue is NOT full**, push the task into the queue! **(3)** Else *(queue IS full!)* if active workers **`< maximumPoolSize`**, spawn an extra temporary worker! **(4)** Else *(queue full AND pool at max!)* trigger the **`RejectedExecutionHandler`** (default: `AbortPolicy` throws `RejectedExecutionException`)!',
    answerMarkdown: [
      'When a task is submitted to `ThreadPoolExecutor`:',
      '1. **Running threads `< corePoolSize`?** → Create a **new core worker** immediately.',
      '2. **Else, queue has space?** → Add task to the **`BlockingQueue`**.',
      '3. **Else (queue full), running threads `< maximumPoolSize`?** → Create a **temporary non-core worker**.',
      '4. **Else (pool & queue both full):** Invoke **`RejectedExecutionHandler`** (default: `AbortPolicy` throws `RejectedExecutionException`).',
    ].join('\n'),
    codeSnippet: `// Step-by-step task flow for:
//   new ThreadPoolExecutor(core=2, max=4, queue=new ArrayBlockingQueue<>(10))
//
//   Tasks  1 -  2  -> Spawn CORE workers      (poolSize: 0 -> 2)
//   Tasks  3 - 12  -> Added to BOUNDED QUEUE  (queue:    0 -> 10, poolSize STILL 2!)
//   Tasks 13 - 14  -> Queue full! Spawn EXTRA (poolSize: 2 -> 4)
//   Task  15       -> Pool & queue BOTH full  -> RejectedExecutionHandler fires!`,
    rubric: ['Traces exact core -> queue -> max -> reject sequence'],
    tags: ['ThreadPoolExecutor', 'Internals', 'Task Flow'],
  }),
  q({
    questionId: 'CON-EX-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when more tasks are submitted than the available worker threads in a fixed thread pool?',
    hint: 'The extra tasks **sit in the pool’s `BlockingQueue` (FIFO)** waiting until an active worker thread finishes and pulls the next task!',
    mentalModel:
      'Because `newFixedThreadPool(n)` uses a fixed `n` worker threads and an **unbounded `LinkedBlockingQueue`**, extra tasks are simply **enqueued in FIFO order**! As soon as any of the `n` worker threads finishes its current task, it immediately dequeues the next waiting task and executes it. *(Warning: in production, if tasks arrive faster than they complete, that unbounded queue keeps growing until **`OutOfMemoryError`**!)*',
    answerMarkdown: [
      '- Extra tasks are **queued** in the pool’s `LinkedBlockingQueue` (FIFO order).',
      '- They wait until one of the `n` active worker threads finishes its current task and pulls the next task.',
      '- **Risk:** Because `newFixedThreadPool()` uses an **unbounded** queue, sustained overload can cause **`OutOfMemoryError`** — use a bounded `ArrayBlockingQueue` in production!',
    ].join('\n'),
    codeSnippet: `ExecutorService fixed = Executors.newFixedThreadPool(3);
// Submit 10 tasks:
//   - Tasks 1..3  run immediately on pool-1-thread-1, pool-1-thread-2, pool-1-thread-3
//   - Tasks 4..10 wait FIFO inside LinkedBlockingQueue until a worker becomes free!
for (int i = 1; i <= 10; i++) {
    int id = i;
    fixed.submit(() -> System.out.println("Running task " + id + " on " + Thread.currentThread().getName()));
}
fixed.shutdown();`,
    rubric: ['Explains FIFO queueing in LinkedBlockingQueue and unbounded OOM risk'],
    tags: ['FixedThreadPool', 'Queue'],
  }),
  q({
    questionId: 'CON-EX-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between shutdown() and shutdownNow()?',
    hint: '**`shutdown()`** = **graceful** (rejects *new* tasks, **lets running + queued tasks finish**). **`shutdownNow()`** = **immediate/forceful** (rejects *new* tasks, **interrupts running tasks**, **drains & returns unstarted queued tasks** as `List<Runnable>`)!',
    mentalModel:
      'Always use the **two-phase graceful shutdown idiom** in production: **(1)** call **`pool.shutdown()`** (stop taking new tasks, let in-flight + queued work finish), **(2)** call **`pool.awaitTermination(30, TimeUnit.SECONDS)`**, and **(3)** only if it still hasn’t finished after the grace period, escalate to **`pool.shutdownNow()`** (which interrupts running workers and returns the unstarted `List<Runnable>` so you can log/requeue them!).',
    answerMarkdown: [
      '| Aspect | `shutdown()` | `shutdownNow()` |',
      '|---|---|---|',
      '| **Accepts new tasks?** | **No** (`RejectedExecutionException`) | **No** (`RejectedExecutionException`) |',
      '| **Running tasks** | Allowed to finish | Sent **`interrupt()`** (cooperative!) |',
      '| **Queued (unstarted) tasks** | **Executed normally** | **Removed & returned** as `List<Runnable>` |',
      '| **Return type** | `void` | `List<Runnable>` (unexecuted tasks) |',
      '| **Use case** | Normal graceful shutdown | Forceful / timeout escalation |',
    ].join('\n'),
    codeSnippet: `// Standard 2-phase graceful shutdown idiom (from ExecutorService Javadoc!):
public void gracefulShutdown(ExecutorService pool) {
    pool.shutdown(); // Phase 1: reject new tasks, finish running & queued
    try {
        if (!pool.awaitTermination(30, TimeUnit.SECONDS)) {
            List<Runnable> dropped = pool.shutdownNow(); // Phase 2: interrupt & drain!
            System.out.println("Forced shutdown; dropped tasks: " + dropped.size());
        }
    } catch (InterruptedException e) {
        pool.shutdownNow();
        Thread.currentThread().interrupt(); // Preserve interrupt status!
    }
}`,
    rubric: ['Distinguishes graceful vs forceful shutdown and shows 2-phase awaitTermination pattern'],
    tags: ['shutdown()', 'shutdownNow()', 'Comparison'],
  }),
  q({
    questionId: 'CON-EX-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you check whether an ExecutorService has terminated or is still running?',
    hint: '**`isShutdown()`** (`true` right after `shutdown()` — tasks may *still be running*!). **`isTerminated()`** (`true` ONLY after **ALL tasks finished**!). **`awaitTermination(timeout, unit)`** blocks until terminated or timeout!',
    mentalModel:
      'Watch out for the classic **`isShutdown()` vs `isTerminated()`** mix-up! Calling `pool.shutdown()` flips **`isShutdown()` to `true` immediately** — even if 50 tasks are still running! **`isTerminated()`** stays **`false`** until `shutdown()` was called **AND** every single running + queued task has actually completed! To wait cleanly instead of spinning, call **`pool.awaitTermination(timeout, unit)`**.',
    answerMarkdown: [
      '- **`isShutdown()`:** `true` as soon as `shutdown()` or `shutdownNow()` is called *(tasks may still be running!)*.',
      '- **`isTerminated()`:** `true` **only after** shutdown was initiated **and all tasks have finished**.',
      '- **`awaitTermination(timeout, unit)`:** Blocks until all tasks complete, timeout elapses, or interrupted (returns `true` if terminated).',
    ].join('\n'),
    codeSnippet: `pool.shutdown(); // Stops accepting NEW tasks; lets running + queued tasks finish!

// Common mix-up: isShutdown() vs isTerminated()!
System.out.println("isShutdown right after shutdown():   " + pool.isShutdown());   // true immediately!
System.out.println("isTerminated while tasks run:        " + pool.isTerminated()); // false!

// Block cleanly until ALL tasks complete (or timeout expires):
boolean done = pool.awaitTermination(10, TimeUnit.SECONDS);
System.out.println("All tasks finished cleanly?          " + done);                // true!`,
    rubric: ['Distinguishes isShutdown(), isTerminated(), and awaitTermination()'],
    tags: ['ExecutorService', 'Lifecycle'],
  }),
  q({
    questionId: 'CON-EX-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the risks of using Executors.newFixedThreadPool() and other factory methods in production applications?',
    hint: '**Alibaba Java Coding Guidelines Rule #1:** Never use `Executors.new*` blindly in production! **`Fixed` & `Single`** use **unbounded queues → Heap OOM**. **`Cached` & `Scheduled`** allow **`Integer.MAX_VALUE` threads → Native OOM**! Also **no custom thread names** & **silent default `AbortPolicy`**!',
    mentalModel:
      'This is a **favorite senior Spring Boot / backend interview question**! Every one of the classic `Executors` factory methods hides an **unbounded resource limit** that can crash your pod under traffic spikes: **`newFixedThreadPool` & `newSingleThreadExecutor`** use an **unbounded `LinkedBlockingQueue` (`Integer.MAX_VALUE`)** → Heap **`OutOfMemoryError`**! **`newCachedThreadPool` & `newScheduledThreadPool`** set max threads to **`Integer.MAX_VALUE`** → **thread explosion / native stack OOM!** In production, construct **`new ThreadPoolExecutor(...)` explicitly** with a **bounded `ArrayBlockingQueue`**, **meaningful thread names** (for `jstack` & logs!), and an **intentional `RejectedExecutionHandler`**!',
    answerMarkdown: [
      '- **`newFixedThreadPool(n)` / `newSingleThreadExecutor()`:** Unbounded `LinkedBlockingQueue` (`Integer.MAX_VALUE`) → **Heap `OutOfMemoryError`** under traffic bursts.',
      '- **`newCachedThreadPool()`:** `maximumPoolSize = Integer.MAX_VALUE` → **thread explosion & native stack `OOM`**.',
      '- **`newScheduledThreadPool(n)`:** `Integer.MAX_VALUE` max threads / unbounded delayed queue.',
      '- **Default thread names (`pool-1-thread-1`):** Hard to read in logs and `jstack` dumps.',
      '- **Production fix:** Construct **`ThreadPoolExecutor`** directly with **bounded queue**, **custom `ThreadFactory` names**, and an explicit **`RejectedExecutionHandler`**.',
    ].join('\n'),
    codeSnippet: `// PRODUCTION-SAFE ThreadPoolExecutor (bounded queue + named threads + explicit rejection!):
ExecutorService safePool = new ThreadPoolExecutor(
    8,                                      // corePoolSize
    16,                                     // maximumPoolSize
    60L, TimeUnit.SECONDS,                  // keepAliveTime
    new ArrayBlockingQueue<>(200),          // BOUNDED queue (prevents Heap OOM!)
    r -> new Thread(r, "order-worker-" + idGen.incrementAndGet()), // Clear names for jstack!
    new ThreadPoolExecutor.CallerRunsPolicy() // Natural backpressure instead of dropping!
);`,
    rubric: ['Identifies unbounded queue OOM and Integer.MAX_VALUE thread explosion', 'Shows explicit ThreadPoolExecutor'],
    tags: ['Production', 'OOM', 'ThreadPoolExecutor'],
  }),
  q({
    questionId: 'CON-EX-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your application receives 10,000 tasks, but you want only 10 tasks to execute concurrently. How would you implement this using ExecutorService?',
    hint: 'Create a pool with **10 worker threads** (e.g., bounded `ThreadPoolExecutor(10, 10, ...)` or `newFixedThreadPool(10)`), submit all 10,000 tasks, and **shut down gracefully**!',
    mentalModel:
      'Use a **`ThreadPoolExecutor` with `corePoolSize = 10` and `maximumPoolSize = 10`** (or `Executors.newFixedThreadPool(10)` for simple scripts)! At most **10 tasks** run concurrently at any moment; the rest queue safely and execute as workers finish!',
    answerMarkdown: [
      '- Configure a fixed pool of **`10`** worker threads (`newFixedThreadPool(10)` or bounded `ThreadPoolExecutor(10, 10, ...)`).',
      '- Submit all 10,000 tasks; only **10** ever run concurrently.',
      '- Always call `shutdown()` + `awaitTermination()` (or use Java 19+ `try-with-resources`).',
    ].join('\n'),
    codeSnippet: `try (ExecutorService pool = Executors.newFixedThreadPool(10)) {
    for (int i = 1; i <= 10_000; i++) {
        final int taskId = i;
        pool.submit(() -> {
            // At most 10 tasks run here at the exact same time!
            System.out.println("Task " + taskId + " on " + Thread.currentThread().getName());
        });
    }
} // Automatically shuts down & waits for all 10,000 tasks to complete!`,
    rubric: ['Uses fixed size 10 pool and clean shutdown'],
    tags: ['Scenario', 'FixedThreadPool'],
  }),
  q({
    questionId: 'CON-EX-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You create a fixed thread pool with five threads and submit 100 tasks. What happens to the remaining 95 tasks?',
    hint: 'They wait in the pool’s **unbounded FIFO `LinkedBlockingQueue`** until one of the **5 worker threads** becomes free!',
    mentalModel:
      'Immediately, **5 tasks** start running on the 5 worker threads (`pool-1-thread-1..5`). The remaining **95 tasks** are placed in the pool’s internal **`LinkedBlockingQueue` (FIFO order)**! Each time a worker finishes a task, it dequeues and runs the next task until all 100 finish!',
    answerMarkdown: [
      '- **5 tasks** execute immediately on the 5 worker threads.',
      '- **95 tasks** wait in the pool’s **FIFO `LinkedBlockingQueue`**.',
      '- No tasks are rejected (queue is unbounded), and they run as workers finish earlier tasks.',
    ].join('\n'),
    codeSnippet: `// Fixed pool(5) with 100 tasks submitted:
//   Active workers : 5   (running tasks 1..5 immediately)
//   Queued tasks   : 95  (waiting FIFO in unbounded LinkedBlockingQueue: tasks 6..100)
//   Rejected tasks : 0   (unbounded queue never triggers rejection — watch Heap RAM!)
try (ExecutorService pool = Executors.newFixedThreadPool(5)) {
    for (int i = 1; i <= 100; i++) {
        int id = i;
        pool.submit(() -> processTask(id));
    }
}`,
    rubric: ['States 5 run immediately and 95 wait FIFO in LinkedBlockingQueue'],
    tags: ['Scenario', 'FixedThreadPool'],
  }),
  q({
    questionId: 'CON-EX-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A task submitted to an ExecutorService takes significantly longer than expected. How would you identify whether the thread pool is exhausted?',
    hint: 'Check **4 signals**: **(1) `ThreadPoolExecutor` metrics** (`getActiveCount()`, `getQueue().size()`, `getPoolSize()`), **(2) `jcmd <pid> Thread.print`**, **(3) Rising queue depth / `RejectedExecutionException`**, and **(4) Micrometer / Actuator metrics** (`executor.active`, `executor.queued`)!',
    mentalModel:
      'Look for the **exact pool-exhaustion signature**: **`activeCount == maximumPoolSize` AND `queue.size()` steadily climbing** (or hitting max capacity + firing rejections)! In Spring Boot/Micrometer, expose **`ExecutorServiceMetrics`** to Grafana/Prometheus (`executor.active`, `executor.queued`, `executor.completed`). For live debugging, run **`jcmd <pid> Thread.print -l`** — you’ll immediately see **all `pool-name-*` threads stuck on the exact same slow DB/HTTP call or lock**!',
    answerMarkdown: [
      '1. **Inspect `ThreadPoolExecutor` metrics:** `getActiveCount() == getMaximumPoolSize()` while `getQueue().size()` keeps growing.',
      '2. **Check rejections / timeouts:** Watch for `RejectedExecutionException` or rising task wait latency.',
      '3. **Thread dump (`jcmd <pid> Thread.print -l`):** See if every worker thread is stuck on a slow downstream HTTP/DB call or lock.',
      '4. **Expose via Micrometer / Actuator:** Alert on `executor.active / executor.pool.max > 0.85` and sustained queue growth.',
    ].join('\n'),
    codeSnippet: `if (pool instanceof ThreadPoolExecutor tpe) {
    System.out.printf("active=%d / max=%d | queued=%d | completed=%d%n",
        tpe.getActiveCount(),
        tpe.getMaximumPoolSize(),
        tpe.getQueue().size(),
        tpe.getCompletedTaskCount());
    // Exhausted when active == max AND queued keeps climbing!
}`,
    rubric: ['Checks active == max + growing queue + jcmd thread dump + Micrometer metrics'],
    tags: ['Scenario', 'Monitoring', 'Pool Exhaustion'],
  }),
  q({
    questionId: 'CON-EX-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your application creates a new thread for every incoming HTTP request, causing excessive resource consumption. How would you redesign it using a thread pool?',
    hint: 'Replace `new Thread(req).start()` with a **single shared bounded `ThreadPoolExecutor`** (bounded queue + named threads + `CallerRunsPolicy` / 503 backpressure + graceful shutdown) — or **Java 21 Virtual Threads** for I/O-heavy HTTP traffic!',
    mentalModel:
      'Classic architecture upgrade! Never spawn a raw OS thread per HTTP request — a 5,000-RPS spike crashes the server with ~5 GB of thread stacks! Redesign using a **shared bounded `ThreadPoolExecutor`** (core/max tuned for workload, bounded `ArrayBlockingQueue`, meaningful thread names, `AbortPolicy` returning **HTTP `503 Service Unavailable`** with retry-after so overload sheds gracefully, and graceful shutdown hook!). *(Bonus: on **Java 21+**, Tomcat/Spring Boot can enable **Virtual Threads** via `spring.threads.virtual.enabled=true` for ultra-cheap massive I/O concurrency!)*',
    answerMarkdown: [
      '- Replace `new Thread(...)` with a **shared bounded `ThreadPoolExecutor`** (or Spring `ThreadPoolTaskExecutor`).',
      '- Use a **bounded queue** + explicit **rejection policy** (e.g., return HTTP `503` / `429` instead of crashing with OOM).',
      '- Name worker threads clearly and register a **graceful shutdown** (`@PreDestroy` / shutdown hook).',
      '- *Modern Java 21+ option:* Enable **Virtual Threads** (`spring.threads.virtual.enabled=true`) for I/O-bound HTTP services.',
    ].join('\n'),
    codeSnippet: `@Bean(destroyMethod = "shutdown")
public ExecutorService httpWorkerPool() {
    return new ThreadPoolExecutor(
        16, 64, 60L, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(500),
        r -> new Thread(r, "api-worker-" + id.incrementAndGet()),
        new ThreadPoolExecutor.AbortPolicy() // Controller maps RejectedExecutionException -> HTTP 503!
    );
}`,
    rubric: ['Uses bounded ThreadPoolExecutor + rejection->503 + graceful shutdown + Virtual Threads mention'],
    tags: ['Scenario', 'HTTP Server', 'ThreadPoolExecutor'],
  }),
  q({
    questionId: 'CON-EX-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You need to process multiple independent tasks concurrently but want to ensure that the application shuts down gracefully without losing submitted tasks. How would you implement this?',
    hint: 'Use the **2-phase shutdown idiom**: **`pool.shutdown()`** → **`pool.awaitTermination(timeout, TimeUnit)`** → fallback **`pool.shutdownNow()`** (and log/persist any unstarted returned tasks!) — registered with `Runtime.getRuntime().addShutdownHook(...)` or Spring `@PreDestroy`!',
    mentalModel:
      'Use **`shutdown()`** (never jump straight to `shutdownNow()`!) so every task already accepted finishes cleanly. Wait up to a sensible deadline with **`awaitTermination(30, SECONDS)`** — and *only* if hung tasks refuse to finish, call **`shutdownNow()`** and **log/requeue the returned `List<Runnable>`** so nothing is silently lost! Wire it into Spring’s **`@PreDestroy`** or a JVM shutdown hook.',
    answerMarkdown: [
      '1. Call **`pool.shutdown()`** — stops accepting new tasks, finishes all running and queued tasks.',
      '2. Call **`pool.awaitTermination(timeout, TimeUnit)`** — waits cleanly for completion.',
      '3. On timeout or `InterruptedException`, escalate to **`pool.shutdownNow()`** and capture/log the returned unexecuted `List<Runnable>`.',
      '4. Register inside **`@PreDestroy`** (Spring) or **`Runtime.getRuntime().addShutdownHook(...)`**.',
    ].join('\n'),
    codeSnippet: `Runtime.getRuntime().addShutdownHook(new Thread(() -> {
    pool.shutdown(); // 1. Stop new submissions; let submitted tasks complete!
    try {
        if (!pool.awaitTermination(30, TimeUnit.SECONDS)) {
            List<Runnable> pending = pool.shutdownNow(); // 2. Escalate after 30s
            System.err.println("Shutdown timeout — unexecuted tasks: " + pending.size());
        }
    } catch (InterruptedException e) {
        pool.shutdownNow();
        Thread.currentThread().interrupt();
    }
}, "pool-shutdown-hook"));`,
    rubric: ['Uses shutdown() + awaitTermination() + shutdownNow() fallback + shutdown hook'],
    tags: ['Scenario', 'Graceful Shutdown'],
  }),
  q({
    questionId: 'CON-EX-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A task submitted to a single-thread executor throws an exception. Will the executor stop accepting and executing subsequent tasks?',
    hint: '**No!** The executor **keeps accepting and running subsequent tasks!** If submitted via `execute()`, the crashed worker dies and the pool **automatically spawns a fresh replacement worker thread**; if via `submit()`, the same thread stays alive and stores the exception in `Future`!',
    mentalModel:
      '**No — `newSingleThreadExecutor()` is designed to survive task crashes!** Trace both paths: **(1) Via `execute()`:** The uncaught exception terminates that worker thread (firing `UncaughtExceptionHandler`), and **`ThreadPoolExecutor` immediately creates a brand-new replacement thread** to pull the next task from the queue! **(2) Via `submit()`:** The exception is caught inside `FutureTask` and stored inside the returned `Future` — **the worker thread doesn’t even die**, and immediately moves on to the next task! *(Contrast with `ScheduledExecutorService.scheduleAtFixedRate()`, where an uncaught exception **does** cancel future runs of that periodic task!)*',
    answerMarkdown: [
      '- **No** — the executor continues accepting and executing all subsequent tasks normally.',
      '- **With `execute()`:** Failing worker thread terminates → pool **automatically creates a replacement thread**.',
      '- **With `submit()`:** Exception is captured inside the returned **`Future`** → worker thread **stays alive** and runs the next task.',
      '- *(Contrast: in `ScheduledExecutorService`, an uncaught exception **silently cancels** future repeats of THAT specific periodic task!)*',
    ].join('\n'),
    codeSnippet: `ExecutorService single = Executors.newSingleThreadExecutor();

// Task 1 crashes with uncaught exception (execute() hits UncaughtExceptionHandler!)
single.execute(() -> {
    throw new RuntimeException("Task 1 failed!");
});

// Pool AUTOMATICALLY spawns a fresh replacement worker thread — Task 2 STILL runs!
single.execute(() -> System.out.println("Task 2 ran on: " + Thread.currentThread().getName()));
single.shutdown();`,
    rubric: ['Answers No and distinguishes execute() replacement thread vs submit() Future capture'],
    tags: ['Scenario', 'SingleThreadExecutor', 'Exception'],
  }),
  q({
    questionId: 'CON-EX-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Your application uses newCachedThreadPool() and experiences a sudden increase in the number of threads under heavy traffic. What could cause this, and how would you prevent it?',
    hint: '**Cause:** `newCachedThreadPool()` uses **`maximumPoolSize = Integer.MAX_VALUE`** + **`SynchronousQueue` (zero buffering)** — slow tasks keep every worker busy, forcing a **brand-new OS thread for EVERY concurrent request**! **Fix:** Switch to a **bounded `ThreadPoolExecutor`** (capped `maxPoolSize` + bounded queue + rejection policy) or **Java 21 Virtual Threads**!',
    mentalModel:
      'Think of `newCachedThreadPool()` as **having zero waiting room and unlimited hiring**: the moment a downstream DB or API slows down by 2 seconds, every incoming request finds all existing threads busy — so **`SynchronousQueue` refuses to buffer** and the pool spawns **thousands of brand-new OS threads** (eating ~1 MB stack each!), causing massive context-switch thrashing and **`OutOfMemoryError: unable to create native thread`!** Fix: replace with an **explicit bounded `ThreadPoolExecutor`** with a capped `maxPoolSize` and bounded `ArrayBlockingQueue`!',
    answerMarkdown: [
      '- **Root cause:** `newCachedThreadPool()` has **`maxPoolSize = Integer.MAX_VALUE`** and a **`SynchronousQueue`** (capacity 0). When tasks run slowly or traffic spikes, it spawns a new OS thread for *every* concurrent task → CPU thrashing & native **`OutOfMemoryError`**!',
      '- **Fix:**',
      '  1. Replace with a **bounded `ThreadPoolExecutor`** (explicit `core`, `max`, bounded `ArrayBlockingQueue`, `RejectedExecutionHandler`).',
      '  2. Add downstream **timeouts / circuit breakers** so slow external calls don’t tie up workers.',
      '  3. *(Java 21+ I/O-bound workloads)* Consider **Virtual Threads** with a `Semaphore` to cap downstream concurrency.',
    ].join('\n'),
    codeSnippet: `// BEFORE (UNBOUNDED — SynchronousQueue + Integer.MAX_VALUE threads -> OOM on spike!):
// ExecutorService pool = Executors.newCachedThreadPool();

// AFTER (BOUNDED — predictable CPU & native thread memory under ANY traffic spike!):
ExecutorService pool = new ThreadPoolExecutor(
    8,                                        // corePoolSize
    32,                                       // maximumPoolSize (hard cap!)
    60L, TimeUnit.SECONDS,                    // idle non-core timeout
    new ArrayBlockingQueue<>(200),            // bounded buffer
    new ThreadPoolExecutor.CallerRunsPolicy() // backpressure when saturated!
);`,
    rubric: ['Identifies SynchronousQueue + Integer.MAX_VALUE maxPoolSize and replaces with bounded pool'],
    tags: ['Scenario', 'CachedThreadPool', 'Thread Explosion'],
  }),
  q({
    questionId: 'CON-EX-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You have a production application where tasks arrive faster than the thread pool can process them. How would you control task submission, queue growth, and resource consumption?',
    hint: 'Apply **layered backpressure**: **(1) Bounded queue** (`ArrayBlockingQueue`), **(2) Explicit `RejectedExecutionHandler`** (`CallerRunsPolicy` or `AbortPolicy` → HTTP 429/503), **(3) Rate limiting / `Semaphore`**, **(4) External durable queue (Kafka/RabbitMQ)** for spikes, and **(5) Metrics + Autoscaling**!',
    mentalModel:
      'When arrival rate > processing rate, **an unbounded queue only delays the crash until OOM**! Build **true end-to-end backpressure**: **(1) Cap the pool & queue** (`ThreadPoolExecutor` with bounded `ArrayBlockingQueue`). **(2) Apply backpressure on saturation:** use **`CallerRunsPolicy`** (slows the producer thread directly!) for internal batch jobs, or **`AbortPolicy`** mapped to **HTTP `429` / `503`** for public APIs (fast load shedding!). **(3) Rate-limit / shed** low-priority work. **(4) Decouple spikes with Kafka / SQS** for durable async buffering. **(5) Alert on queue depth** and auto-scale horizontally!',
    answerMarkdown: [
      '1. **Bound the queue:** Use `ArrayBlockingQueue<>(capacity)` — never unbounded `LinkedBlockingQueue`.',
      '2. **Choose intentional backpressure:**',
      '   - **`CallerRunsPolicy`** for internal pipelines (submitting thread runs the task, naturally throttling producers!).',
      '   - **`AbortPolicy`** → HTTP **`429` / `503`** for web APIs (fail fast, protect latency!).',
      '3. **Rate limit incoming requests** (token bucket / Bucket4j / API Gateway).',
      '4. **Offload bursty async work to Kafka/Queues** for durable disk-backed buffering.',
      '5. **Monitor queue depth & active ratio**; tune pool size and add horizontal autoscaling.',
    ].join('\n'),
    codeSnippet: `// Layered backpressure with bounded queue + CallerRunsPolicy:
ExecutorService pool = new ThreadPoolExecutor(
    8, 16, 60L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100),            // Hard RAM cap: max 100 queued tasks!
    new ThreadPoolExecutor.CallerRunsPolicy() // When full, PRODUCER runs the task itself
                                              // -> naturally slows producer down!
);
// For public HTTP APIs, swap CallerRunsPolicy -> AbortPolicy & return HTTP 429/503!`,
    rubric: ['Covers bounded queue, CallerRunsPolicy/AbortPolicy, rate limiting, and Kafka/metrics'],
    tags: ['Scenario', 'Backpressure', 'Production'],
  }),
  q({
    questionId: 'CON-EX-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which BlockingQueue implementation does Executors.newFixedThreadPool(n) use internally?',
    hint: 'Remember why `newFixedThreadPool()` can cause **Heap `OutOfMemoryError`**!',
    mentalModel:
      '`Executors.newFixedThreadPool(n)` uses an **unbounded `LinkedBlockingQueue<>()`** (capacity `Integer.MAX_VALUE`) — so under sustained overload, memory keeps growing until `OutOfMemoryError`!',
    answerMarkdown:
      '**Correct Answer: B.** `newFixedThreadPool(n)` uses an **unbounded `LinkedBlockingQueue`** (`Integer.MAX_VALUE`), risking Heap `OutOfMemoryError` under sustained spikes.',
    options: [
      { id: 'A', text: 'Bounded ArrayBlockingQueue(100)' },
      { id: 'B', text: 'Unbounded LinkedBlockingQueue (capacity Integer.MAX_VALUE)' },
      { id: 'C', text: 'SynchronousQueue' },
      { id: 'D', text: 'PriorityBlockingQueue' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Exact JDK source inside Executors.newFixedThreadPool(int nThreads):
//
//   public static ExecutorService newFixedThreadPool(int nThreads) {
//       return new ThreadPoolExecutor(
//           nThreads, nThreads,
//           0L, TimeUnit.MILLISECONDS,
//           new LinkedBlockingQueue<Runnable>() // UNBOUNDED (Integer.MAX_VALUE)!
//       );
//   }`,
    rubric: ['Knows newFixedThreadPool uses unbounded LinkedBlockingQueue'],
    tags: ['MCQ', 'FixedThreadPool', 'Queue'],
  }),
  q({
    questionId: 'CON-EX-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A Runnable throws a RuntimeException inside pool.submit(task), and the caller NEVER calls future.get(). What happens?',
    hint: 'Compare **`execute()`** vs **`submit()`** exception handling!',
    mentalModel:
      'Classic production silent-failure trap! `submit()` wraps the `Runnable` in a **`FutureTask`**, which **catches and stores the exception inside the `Future`**. If nobody ever calls `future.get()`, the exception is **silently swallowed** (never reaches `UncaughtExceptionHandler` or logs)!',
    answerMarkdown:
      '**Correct Answer: B.** `submit()` captures the exception inside the returned **`Future`** — it is **silently swallowed** unless `future.get()` is called (or the task logs it inside `try/catch`).',
    options: [
      { id: 'A', text: 'It immediately crashes the JVM.' },
      { id: 'B', text: 'It is silently swallowed inside the Future until future.get() is called.' },
      { id: 'C', text: 'It triggers the thread’s UncaughtExceptionHandler immediately.' },
      { id: 'D', text: 'It shuts down the ExecutorService.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// SILENT FAILURE TRAP with submit():
Future<?> f = pool.submit(() -> {
    throw new RuntimeException("Swallowed unless .get() is called!");
});

// FIX 1: Call f.get() and catch ExecutionException
// FIX 2: Wrap fire-and-forget task body in try/catch with logging
// FIX 3: Use pool.execute() with an UncaughtExceptionHandler!`,
    rubric: ['Knows submit() swallows exceptions inside Future'],
    tags: ['MCQ', 'submit()', 'Exception', 'Trap'],
  }),
  q({
    questionId: 'CON-EX-023',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Starting in Java 19, which interface does ExecutorService extend so it can be used directly in a try-with-resources block?',
    hint: 'What interface enables **`try (var pool = ...) { ... }`**?',
    mentalModel:
      'Since **Java 19**, `ExecutorService` extends **`AutoCloseable`** — its default `close()` method calls `shutdown()` and waits via `awaitTermination()` until submitted tasks complete!',
    answerMarkdown:
      '**Correct Answer: A.** Starting in Java 19, `ExecutorService extends AutoCloseable`, allowing clean **`try (ExecutorService pool = ...) { ... }`** automatic shutdown.',
    options: [
      { id: 'A', text: 'AutoCloseable' },
      { id: 'B', text: 'Serializable' },
      { id: 'C', text: 'Comparable' },
      { id: 'D', text: 'Cloneable' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// Java 19+: ExecutorService extends AutoCloseable!
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    pool.submit(() -> System.out.println("Runs safely!"));
    pool.submit(() -> System.out.println("Also runs safely!"));
} // Exiting try block AUTOMATICALLY calls shutdown() and awaits termination!`,
    rubric: ['Knows ExecutorService extends AutoCloseable since Java 19'],
    tags: ['MCQ', 'ExecutorService', 'Java 19'],
  }),
  q({
    questionId: 'CON-EX-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'You submit 20 tasks to a fixed thread pool of 4 threads and immediately call pool.shutdown(). What happens to the 16 tasks still waiting in the queue?',
    hint: 'Remember the difference between **`shutdown()`** and **`shutdownNow()`**!',
    mentalModel:
      '**`shutdown()` is graceful**: it refuses *new* submissions (`RejectedExecutionException`), **while allowing ALL already-submitted tasks (both the 4 running AND the 16 queued!) to run and finish cleanly!**',
    answerMarkdown:
      '**Correct Answer: C.** `shutdown()` rejects **new** tasks, but **all previously submitted running and queued tasks (all 20) finish executing** cleanly.',
    options: [
      { id: 'A', text: 'The 16 queued tasks are discarded immediately.' },
      { id: 'B', text: 'All 20 tasks are interrupted immediately.' },
      { id: 'C', text: 'All 20 already-submitted tasks finish executing; only new tasks are rejected.' },
      { id: 'D', text: 'shutdown() throws RejectedExecutionException.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `ExecutorService pool = Executors.newFixedThreadPool(4);
for (int i = 1; i <= 20; i++) {
    int id = i;
    pool.submit(() -> System.out.println("Task " + id));
}

pool.shutdown(); // ALL 20 already-submitted tasks (4 running + 16 queued) FINISH cleanly!
// pool.submit(() -> System.out.println("Task 21")); // Throws RejectedExecutionException!`,
    rubric: ['Knows shutdown() finishes queued tasks'],
    tags: ['MCQ', 'shutdown()', 'ExecutorService'],
  }),
];
