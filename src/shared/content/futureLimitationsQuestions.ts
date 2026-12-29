import type { Question } from '../types.js';

const TS = '2026-12-29T17:35:00.000Z';
const BATCH = 'CON-FUT-22';
const CONCEPT = 'concurrency.executor-framework.future-and-future-get-limitations';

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
    tags: ['Concurrency', 'Future', 'ExecutorService', 'Async'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const FUTURE_LIMITATIONS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-FUT-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Future in Java, and why is it used in asynchronous programming?',
    hint: 'A **placeholder handle** (`java.util.concurrent.Future<V>`, Java 5) representing the **eventual result (or exception)** of an asynchronous computation — lets the caller **keep working** while the task runs, then **check status, cancel, or fetch the result**!',
    mentalModel:
      'Think of **`Future<V>`** like a **coffee-shop order receipt**: you pay for your latte (`pool.submit(task)`), immediately get a numbered ticket (`Future<Coffee>`), go sit down and answer emails while the barista makes it, and only walk up to pick it up (`future.get()`) when you’re ready! It’s the foundation of Java 5 async programming — letting you **submit work non-blockingly, check completion, cancel slow tasks, and retrieve typed results or exceptions**.',
    answerMarkdown: [
      '- **`Future<V>`** (Java 5, `java.util.concurrent`) is a handle representing the result of an **asynchronous task** that may not have finished yet.',
      '- **Why used:**',
      '  1. Submit work without blocking the caller immediately.',
      '  2. Poll completion (`isDone()`) or cancel (`cancel(true)`).',
      '  3. Retrieve typed results (`get()`) with optional **timeout** (`get(time, unit)`).',
      '  4. Propagate task exceptions safely via `ExecutionException`.',
    ].join('\n'),
    codeSnippet: `try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    // Returns IMMEDIATELY with a placeholder receipt (non-blocking submit!):
    Future<String> receipt = pool.submit(() -> {
        Thread.sleep(300);
        return "Latte ready!";
    });

    System.out.println("Caller continues doing other work immediately...");
    System.out.println("Picked up: " + receipt.get(2, TimeUnit.SECONDS)); // "Latte ready!"
}`,
    rubric: ['Defines Future as async placeholder handle with check/cancel/get capabilities'],
    tags: ['Future', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-FUT-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the important methods provided by the Future interface?',
    hint: 'The **5 classic methods**: `get()`, `get(timeout, unit)`, `isDone()`, `isCancelled()`, `cancel(mayInterruptIfRunning)` — **plus Java 19+ additions**: `state()`, `resultNow()`, `exceptionNow()`!',
    mentalModel:
      'Memorize the **5 classic methods** + flex with the **Java 19+ inspection additions** (`state()`, `resultNow()`, `exceptionNow()`):',
    answerMarkdown: [
      '**Classic 5 methods (Java 5+):**',
      '1. **`V get()`** — Blocks until complete and returns result (or throws exception).',
      '2. **`V get(long timeout, TimeUnit unit)`** — Blocks at most `timeout`; throws `TimeoutException` if still running.',
      '3. **`boolean isDone()`** — Non-blocking; `true` if completed normally, failed, or cancelled.',
      '4. **`boolean isCancelled()`** — Non-blocking; `true` if cancelled before normal completion.',
      '5. **`boolean cancel(boolean mayInterruptIfRunning)`** — Attempts cancellation; returns `false` if already completed/cancelled.',
      '**Modern Java 19+ methods:**',
      '6. **`State state()`** — Returns `RUNNING`, `SUCCESS`, `FAILED`, or `CANCELLED`.',
      '7. **`V resultNow()` / `Throwable exceptionNow()`** — Non-blocking access once already finished.',
    ].join('\n'),
    codeSnippet: `Future<Integer> f = pool.submit(() -> {
    Thread.sleep(100);
    return 42;
});

// Classic Java 5+ inspection & blocking retrieval:
boolean done      = f.isDone();                 // non-blocking check
boolean cancelled = f.isCancelled();            // non-blocking check
Integer val       = f.get(1, TimeUnit.SECONDS); // blocks up to 1s -> returns 42

// Modern Java 19+ non-blocking state inspection (never blocks!):
if (f.state() == Future.State.SUCCESS) {
    System.out.println("Result now: " + f.resultNow()); // 42, zero checked exceptions!
}`,
    rubric: ['Lists all 5 classic methods and notes Java 19+ state/resultNow/exceptionNow'],
    tags: ['Future', 'API', 'Java 19'],
  }),
  q({
    questionId: 'CON-FUT-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Future.get() work, and is it a blocking operation?',
    hint: '**Yes — `get()` IS blocking!** If the task is already finished, it **returns immediately**; if still running, it **parks the calling thread in `WAITING`** (via `LockSupport.park()` inside `FutureTask`) until the task finishes, fails, or is cancelled!',
    mentalModel:
      '**Yes — `Future.get()` is a blocking call!** Internally in `FutureTask`, if the task state is still `NEW`/`COMPLETING`, the calling thread pushes itself onto a **waiter stack (`WaitNode`)** and calls **`LockSupport.park()`** (consuming **~0% CPU**!). When the worker thread finishes computing `result` (or catches an exception), it atomically stores the outcome and calls **`LockSupport.unpark()`** on every waiting thread — guaranteeing a **JMM happens-before** edge so you safely see the complete result!',
    answerMarkdown: [
      '- **Yes — `Future.get()` is a blocking operation.**',
      '- If the task is **already complete**, `get()` returns the cached result immediately.',
      '- If **still running**, the calling thread parks in **`WAITING`** (via `LockSupport.park()` inside `FutureTask`, ~0% CPU).',
      '- Once the task completes/fails/cancels, all waiting threads are unparked and receive the result (with full **JMM happens-before** visibility!).',
    ].join('\n'),
    codeSnippet: `Future<String> f = pool.submit(() -> {
    Thread.sleep(500);
    return "DONE";
});

// Call 1 (task still running): parks caller in WAITING (LockSupport.park(), ~0% CPU!)
// As soon as worker finishes, FutureTask stores "DONE" & unparks caller (happens-before!)
String result = f.get(); // waits ~500ms -> returns "DONE"

// Call 2 (task already finished): returns cached result IMMEDIATELY with zero blocking!
String again  = f.get(); // instant -> returns "DONE"`,
    rubric: ['Confirms get() blocks via LockSupport.park() and returns cached result if already done'],
    tags: ['Future.get()', 'Blocking', 'Internals'],
  }),
  q({
    questionId: 'CON-FUT-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between get() and get(long timeout, TimeUnit unit)?',
    hint: '**`get()`** waits **forever** until completion. **`get(timeout, unit)`** waits **at most `timeout`** and throws checked **`TimeoutException`** — **TRAP: it does NOT auto-cancel the background task!**',
    mentalModel:
      'Always prefer **`get(timeout, unit)`** in production! Unbounded `get()` can hang your HTTP request thread forever if a downstream DB or API freezes. With `get(2, TimeUnit.SECONDS)`, you get a checked **`TimeoutException`** after 2 seconds so you can return a fallback cleanly — **just remember to call `future.cancel(true)` inside `catch (TimeoutException)`** if you don’t want the zombie task to keep hogging a worker thread in the pool!',
    answerMarkdown: [
      '| Aspect | `get()` | `get(long timeout, TimeUnit unit)` |',
      '|---|---|---|',
      '| **Wait duration** | **Indefinite** (`WAITING`) | **Bounded** (`TIMED_WAITING`) |',
      '| **Throws `TimeoutException`?** | No | **Yes** (checked) |',
      '| **Auto-cancels task on timeout?** | N/A | **NO** — call `future.cancel(true)` explicitly! |',
      '| **Production recommendation** | Avoid on external/I/O calls | **Always use timeouts!** |',
    ].join('\n'),
    codeSnippet: `Future<String> f = pool.submit(() -> callSlowExternalService());

try {
    // Bounded wait: throws TimeoutException if still running after 2 seconds!
    String data = f.get(2, TimeUnit.SECONDS);
    System.out.println("Success: " + data);
} catch (TimeoutException e) {
    // CRITICAL TRAP: TimeoutException does NOT cancel the background task automatically!
    f.cancel(true); // Send interrupt so worker doesn't stay stuck hogging the pool!
    System.out.println("Timed out after 2s — cancelled task & returning fallback.");
}`,
    rubric: ['Contrasts unbounded vs timed wait and reminds to call cancel(true) on TimeoutException'],
    tags: ['Future.get()', 'Timeouts', 'Trap'],
  }),
  q({
    questionId: 'CON-FUT-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when Future.get() is called before the task completes?',
    hint: 'The **calling thread suspends (`WAITING`)** with **0% CPU** until the task completes normally, throws an exception (`ExecutionException`), or is cancelled (`CancellationException`) — or the caller itself is interrupted (`InterruptedException`)!',
    mentalModel:
      'The calling thread simply **blocks (parks in `WAITING`)** — it does **not** busy-spin and does **not** throw an error just because the task isn’t ready yet! It wakes up the instant the task transitions to a terminal state (returning `V` on success, or throwing `ExecutionException` / `CancellationException`).',
    answerMarkdown: [
      '- The calling thread **blocks in `WAITING`** (via `LockSupport.park()`).',
      '- Resumes immediately when:',
      '  1. Task succeeds → returns **`V`**.',
      '  2. Task throws → throws **`ExecutionException`**.',
      '  3. Task is cancelled → throws **`CancellationException`**.',
      '  4. Calling thread is interrupted → throws **`InterruptedException`**.',
    ].join('\n'),
    codeSnippet: `Future<Integer> slow = pool.submit(() -> {
    Thread.sleep(1000);
    return 99;
});

// Called at t=0ms (before completion):
//   - Does NOT throw an error
//   - Does NOT busy-spin CPU
//   - Caller parks in WAITING until t=1000ms!
int value = slow.get(); // Wakes at t=1000ms -> returns 99
System.out.println("Got value: " + value);`,
    rubric: ['Covers blocking behavior and all 4 possible outcomes'],
    tags: ['Future.get()', 'Blocking'],
  }),
  q({
    questionId: 'CON-FUT-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between isDone() and isCancelled()?',
    hint: '**`isDone()`** = `true` for **ANY terminal state** (normal finish, exception, **OR cancelled**!). **`isCancelled()`** = `true` **strictly if cancelled** before completing normally! *(So `isCancelled() == true` ALWAYS implies `isDone() == true`!)*',
    mentalModel:
      'Think of **`isDone()`** as *“has this task finished for ANY reason?”* (success, failure, OR cancellation!). **`isCancelled()`** specifically answers *“was it cancelled before finishing normally?”* So whenever **`isCancelled()` is `true`, `isDone()` is automatically `true` too** — while the reverse is NOT true!',
    answerMarkdown: [
      '| Task Outcome | `isDone()` | `isCancelled()` |',
      '|---|---|---|',
      '| Still running / queued | `false` | `false` |',
      '| Completed normally | **`true`** | `false` |',
      '| Failed with exception | **`true`** | `false` |',
      '| Cancelled before normal finish | **`true`** | **`true`** |',
    ].join('\n'),
    codeSnippet: `Future<String> f = pool.submit(() -> {
    Thread.sleep(2000);
    return "ok";
});

boolean stopped = f.cancel(true); // Cancels before normal completion!
System.out.println("cancelled?   " + stopped);          // true
System.out.println("isCancelled: " + f.isCancelled());  // true
System.out.println("isDone:      " + f.isDone());       // ALSO true! (isCancelled => isDone)
// Note: if the task had failed with an exception, isDone==true AND isCancelled==false!`,
    rubric: ['Includes all 4 states and notes isCancelled implies isDone'],
    tags: ['isDone()', 'isCancelled()', 'Comparison'],
  }),
  q({
    questionId: 'CON-FUT-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does the cancel() method work, and what is the difference between cancel(true) and cancel(false)?',
    hint: 'Parameter is **`mayInterruptIfRunning`**: **`cancel(true)`** sends **`interrupt()`** to an already-running worker thread; **`cancel(false)`** **only cancels if still queued** (lets a running task finish!). Returns **`false`** if already completed/cancelled!',
    mentalModel:
      'Check **both cases** cleanly: **(1) Task still queued (not started yet):** Both `cancel(true)` and `cancel(false)` simply remove/mark it cancelled and return **`true`**! **(2) Task already running:** **`cancel(false)`** leaves it alone to finish normally (returns `true` as a state change, though the task finishes running!). **`cancel(true)`** calls **`workerThread.interrupt()`** — which still depends on the task **cooperating** via `isInterrupted()` or `InterruptedException`! **(3) Already finished or cancelled:** Both return **`false`**!',
    answerMarkdown: [
      '| Task State | `cancel(false)` | `cancel(true)` |',
      '|---|---|---|',
      '| **Queued (not started)** | Cancels before start → returns `true` | Cancels before start → returns `true` |',
      '| **Already running** | Does **NOT** interrupt (runs to completion) | Calls **`interrupt()`** on worker thread *(cooperative!)* |',
      '| **Already done / cancelled** | No effect → returns **`false`** | No effect → returns **`false`** |',
      '- After successful `cancel(...)`, calling `future.get()` throws **`CancellationException`**.',
    ].join('\n'),
    codeSnippet: `Future<Void> f = pool.submit(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        // Cooperative loop checks interrupt flag between work units!
        doSmallChunk();
    }
    System.out.println("Worker saw interrupt — exiting cleanly!");
    return null;
});

// cancel(true) sends worker.interrupt() to an already-running task!
// cancel(false) ONLY prevents starting if still queued (lets a running task finish!).
boolean cancelled = f.cancel(true);
System.out.println("Cancel requested: " + cancelled);`,
    rubric: ['Compares queued, running, and completed cases for cancel(true) vs cancel(false)'],
    tags: ['cancel()', 'Future', 'Interruption'],
  }),
  q({
    questionId: 'CON-FUT-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What exceptions can be thrown when calling Future.get()?',
    hint: 'Memorize all **4**: **`ExecutionException`** (checked — task threw!), **`InterruptedException`** (checked — caller interrupted), **`CancellationException`** (unchecked — task cancelled), and **`TimeoutException`** (checked — `get(timeout)` only)!',
    mentalModel:
      'Super crisp list of **3 exceptions for `get()`** + **1 extra for `get(timeout, unit)`**:',
    answerMarkdown: [
      '1. **`ExecutionException`** *(checked)* — Task itself threw an exception (retrieve original via **`e.getCause()`**).',
      '2. **`InterruptedException`** *(checked)* — The *calling* thread was interrupted while waiting inside `get()` (restore flag!).',
      '3. **`CancellationException`** *(unchecked)* — The task was cancelled before completing.',
      '4. **`TimeoutException`** *(checked — timed `get(timeout, unit)` only)* — Task didn’t finish before the timeout.',
    ].join('\n'),
    codeSnippet: `try {
    String result = future.get(2, TimeUnit.SECONDS);
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // Restore flag!
} catch (ExecutionException e) {
    System.err.println("Task threw: " + e.getCause());
} catch (TimeoutException e) {
    future.cancel(true); // Avoid leaving slow task running!
} catch (CancellationException e) {
    System.err.println("Task was cancelled.");
}`,
    rubric: ['Lists all 4 exceptions accurately, noting checked vs unchecked'],
    tags: ['Future.get()', 'Exceptions'],
  }),
  q({
    questionId: 'CON-FUT-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the limitations of Future when handling multiple asynchronous tasks?',
    hint: 'Hit the **6 famous `Future` limitations**: **(1) Blocking `get()`**, **(2) No callbacks (`thenApply`/`thenAccept`)**, **(3) No chaining/composition (`thenCompose`)**, **(4) Cannot combine multiple futures (`allOf`/`anyOf`)**, **(5) No manual completion**, **(6) Weak exception recovery (`exceptionally`)**!',
    mentalModel:
      'This exact list explains **why Java 8 introduced `CompletableFuture`**! Plain `Future<V>` is a **dead end** for modern reactive/microservice orchestration: you can’t attach a callback when it finishes, you can’t chain Step 1 → Step 2 → Step 3 without blocking a thread on `get()`, you can’t combine 3 parallel API calls cleanly, you can’t recover with a fallback value inline, and you can’t manually complete it for testing!',
    answerMarkdown: [
      '1. **Blocking retrieval:** Only way to read the result is blocking `get()` (no non-blocking callback).',
      '2. **No chaining / pipelines:** Cannot attach `thenApply()` / `thenCompose()` / `thenAccept()`.',
      '3. **No combining:** Cannot declaratively combine multiple futures (`allOf()`, `anyOf()`, `thenCombine()`).',
      '4. **No inline error recovery:** Cannot write `.exceptionally()` or `.handle()` fallback stages.',
      '5. **No manual completion:** Cannot externally call `complete(value)` (hurts testing & event bridging).',
      '6. **No completion-order polling** on a `List<Future>` without wrapping in `ExecutorCompletionService`.',
    ].join('\n'),
    codeSnippet: `// Plain Future CANNOT do callbacks, chaining, combining, or inline fallback!
// CompletableFuture solves ALL of those in one fluent non-blocking pipeline:
CompletableFuture.supplyAsync(() -> fetchUser(userId), pool)
    .thenCompose(user -> fetchOrdersAsync(user.id())) // Non-blocking async chaining!
    .thenApply(orders -> orders.size())               // Transform result!
    .exceptionally(ex -> {                            // Inline fallback recovery!
        System.err.println("Error: " + ex.getMessage());
        return 0;
    })
    .thenAccept(count -> System.out.println("Order count: " + count));`,
    rubric: ['Lists blocking get, no callbacks, no chaining, no combining, no error recovery, no manual complete'],
    tags: ['Future', 'Limitations', 'CompletableFuture'],
  }),
  q({
    questionId: 'CON-FUT-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is Future considered less flexible than CompletableFuture?',
    hint: '**`Future`** is a **passive, pull-based, blocking receipt** (no composition!). **`CompletableFuture`** implements **both `Future` AND `CompletionStage`** — **active, push-based, fluent, non-blocking async pipelines!**',
    mentalModel:
      'Summarize it in one killer interview sentence: **“`Future` is *pull-based and blocking*; `CompletableFuture` is *push-based, composable, and non-blocking*!”** Because `CompletableFuture<T>` implements **`CompletionStage<T>`**, you get 50+ fluent operators for transforming (`thenApply`), chaining (`thenCompose`), combining (`thenCombine`, `allOf`, `anyOf`), recovering (`exceptionally`, `handle`), and applying built-in timeouts (`orTimeout`, `completeOnTimeout` — Java 9+)!',
    answerMarkdown: [
      '| Feature | `Future<V>` | `CompletableFuture<V>` |',
      '|---|---|---|',
      '| **Style** | Pull-based (blocking `get()`) | Push-based (callbacks & pipelines) |',
      '| **Chaining / Combining** | Manual blocking code | `thenApply`, `thenCompose`, `thenCombine`, `allOf`, `anyOf` |',
      '| **Exception recovery** | `try/catch (ExecutionException)` | `.exceptionally()`, `.handle()`, `.whenComplete()` |',
      '| **Manual completion** | No | `complete(val)`, `completeExceptionally(ex)` |',
      '| **Non-blocking timeout (Java 9+)** | No | `.orTimeout()`, `.completeOnTimeout()` |',
    ].join('\n'),
    codeSnippet: `// Combining 2 independent async calls + built-in timeout with ZERO blocking:
CompletableFuture<String> userF  = CompletableFuture.supplyAsync(() -> "Alice", pool);
CompletableFuture<Integer> scoreF = CompletableFuture.supplyAsync(() -> 98, pool);

userF.thenCombine(scoreF, (u, s) -> u + ": " + s)
     .completeOnTimeout("default", 2, TimeUnit.SECONDS) // Java 9+ non-blocking timeout!
     .exceptionally(ex -> "fallback")                   // Inline error recovery!
     .thenAccept(System.out::println);                  // Prints: Alice: 98`,
    rubric: ['Contrasts pull/blocking Future vs push/composable CompletionStage'],
    tags: ['Future', 'CompletableFuture', 'Comparison'],
  }),
  q({
    questionId: 'CON-FUT-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a Future be reused to execute multiple tasks or retrieve multiple results? Why or why not?',
    hint: '**One-shot for execution** (represents **strictly ONE task** — cannot be reset/rerun!). **Reusable for reading** (`get()` can be called **multiple times** and returns the **same cached result** immediately!).',
    mentalModel:
      'Nice two-part distinction! **(1) Re-executing a different task? NO** — a `Future` represents a single one-shot state machine (`NEW → COMPLETING → NORMAL/EXCEPTIONAL/CANCELLED`) that can never reset! To run a new task, call `pool.submit(task)` again to get a new `Future`. **(2) Reading the result multiple times? YES** — calling `future.get()` 10 times safely returns the **same cached result** every single time with zero re-execution!',
    answerMarkdown: [
      '- **To execute multiple tasks:** **No** — each `Future` represents a **single one-shot computation** and cannot be reset or rerun.',
      '- **To read the *same* result multiple times:** **Yes** — `future.get()` is idempotent and returns the cached result (or rethrows the same exception) instantly on subsequent calls.',
    ].join('\n'),
    codeSnippet: `Future<Integer> f = pool.submit(() -> expensiveCalc());

// Reading the SAME Future multiple times: SAFE & idempotent!
// The task runs ONCE; subsequent get() calls return the cached result immediately!
Integer r1 = f.get(); // Waits once while task runs
Integer r2 = f.get(); // Instant cached value (no re-execution!)

// To run the computation a SECOND time, submit a brand-new task for a NEW Future:
Future<Integer> f2 = pool.submit(() -> expensiveCalc());`,
    rubric: ['Distinguishes one-shot execution vs idempotent repeated get() reads'],
    tags: ['Future', 'Reuse'],
  }),
  q({
    questionId: 'CON-FUT-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You submit five tasks using ExecutorService and call get() on each Future sequentially. One task takes significantly longer than the others. What performance problem can occur?',
    hint: '**Head-of-Line (HoL) Blocking!** If Task #1 takes 10s while Tasks #2–#5 finished in 100ms, the caller **stalls 10 full seconds waiting for Task #1** before processing ANY of the already-finished results! **Fix:** **`ExecutorCompletionService`** or **`CompletableFuture.anyOf/thenAccept`**!',
    mentalModel:
      'Classic **Head-of-Line Blocking**! Even though Tasks 2, 3, 4, and 5 finished in **100ms**, calling `for (Future f : futures) process(f.get());` blocks on **Task 1 for 10 full seconds**, delaying processing and downstream streaming of all four already-done results! Fix it cleanly with **`ExecutorCompletionService`** (returns futures strictly in **completion order** — fastest first!) or **`CompletableFuture`** callbacks!',
    answerMarkdown: [
      '- **Problem:** **Head-of-Line (HoL) Blocking** — finished fast tasks sit idle waiting behind a slow earlier task in submission order.',
      '- **Impact:** Higher end-to-end latency and delayed downstream processing.',
      '- **Fixes:**',
      '  1. **`ExecutorCompletionService<T>`** — `completionService.take().get()` returns results **as soon as each finishes**!',
      '  2. **`CompletableFuture.thenAccept()`** — reacts immediately on completion with zero blocking.',
    ].join('\n'),
    codeSnippet: `// WITHOUT ExecutorCompletionService (Head-of-Line Blocking!):
//   for (Future<String> f : futures) process(f.get()); // Waits 5s for Slow-1 before seeing Fast-3!

// WITH ExecutorCompletionService (yields results STRICTLY in completion order!):
CompletionService<String> cs = new ExecutorCompletionService<>(pool);
cs.submit(() -> { Thread.sleep(5000); return "Slow-1"; });
cs.submit(() -> { Thread.sleep(100);  return "Fast-2"; });
cs.submit(() -> { Thread.sleep(50);   return "Fast-3"; });

for (int i = 0; i < 3; i++) {
    // Output order: Fast-3 (50ms), then Fast-2 (100ms), then Slow-1 (5000ms)!
    System.out.println("Completed: " + cs.take().get());
}`,
    rubric: ['Names Head-of-Line blocking and shows ExecutorCompletionService fix'],
    tags: ['Scenario', 'Head-of-Line Blocking', 'CompletionService'],
  }),
  q({
    questionId: 'CON-FUT-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your main thread calls Future.get() on a task that never completes. How would you prevent the main thread from blocking indefinitely?',
    hint: 'Always use **`future.get(timeout, TimeUnit)`** — and inside **`catch (TimeoutException e)`**, explicitly call **`future.cancel(true)`** so the hung task doesn’t leak a worker thread!',
    mentalModel:
      'Replace bare `future.get()` with **`future.get(5, TimeUnit.SECONDS)`**! Catch **`TimeoutException`** cleanly, call **`future.cancel(true)`** to send an interrupt to the stuck worker thread (note: the task itself must also honor timeouts/interruption!), and return a fallback value or fail fast.',
    answerMarkdown: [
      '1. Use **`future.get(timeout, TimeUnit)`** instead of unbounded `get()`.',
      '2. Inside `catch (TimeoutException e)`, call **`future.cancel(true)`** (prevents zombie tasks hogging pool threads).',
      '3. Also configure **underlying I/O timeouts** (HTTP/DB socket timeouts) so the worker thread actually unblocks and exits!',
    ].join('\n'),
    codeSnippet: `Future<String> f = pool.submit(() -> fetchReport());
try {
    // Always pass a bounded timeout instead of bare f.get()!
    return f.get(3, TimeUnit.SECONDS);
} catch (TimeoutException e) {
    f.cancel(true); // Cancel hung task so it doesn't leak a pool thread!
    return "CACHED_FALLBACK";
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // Restore cleared interrupt flag!
    throw new IllegalStateException("Caller interrupted while waiting", e);
} catch (ExecutionException e) {
    throw new RuntimeException("Task failed: " + e.getCause().getMessage(), e.getCause());
}`,
    rubric: ['Uses timed get(), calls cancel(true), and mentions underlying I/O timeout'],
    tags: ['Scenario', 'Future.get()', 'Timeouts'],
  }),
  q({
    questionId: 'CON-FUT-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A Future task is cancelled using cancel(true), but the task continues running. Why can this happen, and how should the task handle cancellation?',
    hint: '**`cancel(true)` only sends a cooperative `interrupt()`!** It keeps running if the task **(1) never checks `isInterrupted()`** in a CPU loop, **(2) swallows `InterruptedException`**, or **(3) sits on uninterruptible I/O / `synchronized`!**',
    mentalModel:
      'Java has **no forced thread kill** — `cancel(true)` merely calls `worker.interrupt()`! If your task is running a tight CPU loop without polling `!Thread.currentThread().isInterrupted()`, catching & ignoring `InterruptedException`, or blocked on non-interruptible socket I/O, it will **keep running to the end** (even though `future.isCancelled()` already says `true`!).',
    answerMarkdown: [
      '**Why it keeps running:**',
      '1. Tight CPU loop **never checks** `Thread.currentThread().isInterrupted()`.',
      '2. Code **catches & swallows** `InterruptedException`.',
      '3. Task is blocked on **uninterruptible I/O** or **`synchronized` monitor entry**.',
      '**How to fix inside the task:**',
      '- Poll `!Thread.currentThread().isInterrupted()` between work chunks.',
      '- On `InterruptedException`, call **`Thread.currentThread().interrupt()`** and exit/clean up promptly.',
      '- Configure socket/DB timeouts for blocking I/O.',
    ].join('\n'),
    codeSnippet: `Future<Integer> f = pool.submit(() -> {
    int count = 0;
    while (!Thread.currentThread().isInterrupted()) { // Cooperative check!
        count++;
        try {
            processNextItem();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // Restore flag & exit!
            break;
        }
    }
    return count;
});`,
    rubric: ['Explains cooperative interrupt() and lists all 3 reasons a task ignores cancel(true)'],
    tags: ['Scenario', 'cancel(true)', 'Interruption'],
  }),
  q({
    questionId: 'CON-FUT-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You need to execute multiple independent tasks and collect their results as soon as each task completes, rather than waiting in submission order. How would you approach this?',
    hint: 'Best classic JDK answer: **`ExecutorCompletionService<T>`** (`completionService.take().get()` returns results **in completion order**!) — or modern **`CompletableFuture.thenAccept()`**!',
    mentalModel:
      'Immediately name **`ExecutorCompletionService<T>`**! It wraps your `ExecutorService` with an internal **`LinkedBlockingQueue<Future<T>>` completion queue** — every time *any* task finishes, its `Future` is dropped into that queue automatically! So looping **`completionService.take().get()`** hands you results strictly **fastest-first (completion order)** with zero busy polling and zero head-of-line blocking! *(Or use **`CompletableFuture.supplyAsync().thenAccept()`** for reactive callbacks!)*',
    answerMarkdown: [
      '- **Option 1 (Classic JDK):** **`ExecutorCompletionService<T>`** — wraps `ExecutorService` with a completion queue so `take().get()` yields finished tasks **fastest-first**.',
      '- **Option 2 (Modern Java 8+):** **`CompletableFuture.supplyAsync(..., pool).thenAccept(...)`** — fires your handler the instant each task finishes.',
    ].join('\n'),
    codeSnippet: `ExecutorCompletionService<String> ecs = new ExecutorCompletionService<>(pool);
int total = 3;
ecs.submit(() -> fetchWithDelay("API-A", 800));
ecs.submit(() -> fetchWithDelay("API-B", 100));
ecs.submit(() -> fetchWithDelay("API-C", 300));

for (int i = 0; i < total; i++) {
    Future<String> done = ecs.take(); // Blocks ONLY until the NEXT task finishes!
    System.out.println("Finished: " + done.get());
}
// Output order: API-B (100ms), then API-C (300ms), then API-A (800ms)!`,
    rubric: ['Uses ExecutorCompletionService.take() and mentions CompletableFuture alternative'],
    tags: ['Scenario', 'CompletionService', 'Completion Order'],
  }),
  q({
    questionId: 'CON-FUT-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A task throws an exception inside an ExecutorService, but the application does not log any error. How would you identify and handle the exception through its Future?',
    hint: '**`submit()` swallowed it inside the `Future`!** Call **`future.get()`** inside **`try/catch (ExecutionException e)`** and log **`e.getCause()`** — or wrap task logic in `try/catch` / override `afterExecute()`!',
    mentalModel:
      'That’s the classic **`submit()` silent-exception bug**! Calling `future.get()` immediately exposes the hidden failure inside **`ExecutionException.getCause()`**. For fire-and-forget tasks where nobody calls `.get()`, either **use `execute()`** (with an `UncaughtExceptionHandler`), **wrap the task body in `try/catch` with logging**, or **override `ThreadPoolExecutor.afterExecute(Runnable r, Throwable t)`** to log exceptions centrally!',
    answerMarkdown: [
      '- **Why nothing logged:** `submit()` wraps tasks in `FutureTask`, capturing exceptions silently until `get()` is called.',
      '- **How to identify & handle:**',
      '  1. Call **`future.get()`** and catch **`ExecutionException`** → log `e.getCause()`.',
      '  2. For fire-and-forget work: wrap task body in `try/catch`, use **`execute()`**, or override **`ThreadPoolExecutor.afterExecute()`**.',
    ].join('\n'),
    codeSnippet: `Future<?> f = pool.submit(() -> {
    throw new RuntimeException("Silent bug unless .get() is called!");
});

try {
    f.get(); // Surfaces the swallowed exception wrapped in ExecutionException!
} catch (ExecutionException e) {
    System.err.println("Caught hidden failure: " + e.getCause().getMessage());
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}
// Bonus: for fire-and-forget tasks, override ThreadPoolExecutor.afterExecute() to log!`,
    rubric: ['Explains silent Future capture and shows ExecutionException.getCause() + afterExecute()'],
    tags: ['Scenario', 'Exception Handling', 'Future'],
  }),
  q({
    questionId: 'CON-FUT-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You need to combine the results of two asynchronous tasks, but one task fails. What limitations of Future make this difficult, and what alternative would you consider?',
    hint: '**`Future` has no `thenCombine()`, no `exceptionally()`, and no non-blocking composition!** Switch to **`CompletableFuture.thenCombine()` + `.exceptionally()` / `.handle()`**!',
    mentalModel:
      'With plain `Future`, you have to block on `f1.get()`, then block on `f2.get()`, and wrap both in nested `try/catch (ExecutionException)` blocks — **you can’t declaratively attach per-task fallbacks or combine them non-blockingly!** **`CompletableFuture`** solves this effortlessly: attach **`.exceptionally()`** to each branch for graceful degradation, and merge them with **`.thenCombine()`**!',
    answerMarkdown: [
      '- **`Future` limitations:** No `.thenCombine()`, no `.exceptionally()` / `.handle()` fallback, requires blocking `get()` and nested `try/catch` blocks.',
      '- **Better alternative — `CompletableFuture`:** Attach per-task fallbacks with `.exceptionally()` and combine both non-blockingly via **`.thenCombine()`**.',
    ].join('\n'),
    codeSnippet: `// Graceful degradation + combining 2 async calls cleanly with CompletableFuture:
CompletableFuture<String> userF = CompletableFuture
    .supplyAsync(() -> fetchUserName(), pool)
    .exceptionally(ex -> "Guest User"); // Task 1 fallback!

CompletableFuture<Integer> pointsF = CompletableFuture
    .supplyAsync(() -> fetchLoyaltyPoints(), pool)
    .exceptionally(ex -> 0); // Task 2 fallback!

String banner = userF.thenCombine(pointsF, (name, pts) -> name + " (" + pts + " pts)").join();
// Even if loyalty service fails, returns "Alice (0 pts)" cleanly!`,
    rubric: ['Shows Future limitations and clean CompletableFuture thenCombine + exceptionally solution'],
    tags: ['Scenario', 'CompletableFuture', 'Fault Tolerance'],
  }),
  q({
    questionId: 'CON-FUT-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your application needs to trigger another asynchronous task automatically when a Future completes, without blocking the calling thread. Can you achieve this directly with Future? What would you use instead?',
    hint: '**No!** Plain `Future` has **zero callback/chaining API**. Use **`CompletableFuture`** (`thenApplyAsync`, `thenComposeAsync`, `thenAcceptAsync`)!',
    mentalModel:
      '**No — you cannot register a non-blocking callback directly on a plain `Future`!** You would have to waste a thread blocking on `future.get()` just to start the next task. Switch to **`CompletableFuture`** (which implements **`CompletionStage`**): chain **`thenApplyAsync()`** (transform value), **`thenComposeAsync()`** (trigger another async call), or **`thenAcceptAsync()`** (consume result) — completely non-blocking!',
    answerMarkdown: [
      '- **Can plain `Future` do this?** **No** — no callback, listener, or chaining API exists on `Future`.',
      '- **What to use instead:** **`CompletableFuture<T>`** with `thenApplyAsync()`, `thenComposeAsync()`, or `thenAcceptAsync()`.',
    ].join('\n'),
    codeSnippet: `// Plain Future has NO callback API — use CompletableFuture for non-blocking chaining!
CompletableFuture.supplyAsync(() -> fetchOrder(101), pool)
    .thenComposeAsync(order -> chargePaymentAsync(order), pool) // Triggers async Step 2!
    .thenAcceptAsync(receipt -> sendEmail(receipt), pool)       // Triggers async Step 3!
    .exceptionally(ex -> {
        System.err.println("Pipeline failed: " + ex.getMessage());
        return null;
    });
// Zero threads wasted blocking on future.get()!`,
    rubric: ['Answers No and demonstrates CompletableFuture chaining methods'],
    tags: ['Scenario', 'CompletableFuture', 'Callbacks'],
  }),
  q({
    questionId: 'CON-FUT-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A task is successfully cancelled via future.cancel(true). Which exception does a subsequent call to future.get() throw?',
    hint: 'Note: is it **`CancellationException`** or **`ExecutionException`**?',
    mentalModel:
      'Calling `future.get()` on a cancelled `Future` throws **`CancellationException`** (an **unchecked `RuntimeException`**!), NOT `ExecutionException`!',
    answerMarkdown:
      '**Correct Answer: C.** Calling `get()` on a cancelled `Future` throws **`CancellationException`** (unchecked `RuntimeException`).',
    options: [
      { id: 'A', text: 'ExecutionException' },
      { id: 'B', text: 'InterruptedException' },
      { id: 'C', text: 'CancellationException' },
      { id: 'D', text: 'TimeoutException' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `Future<String> future = pool.submit(() -> {
    Thread.sleep(5000);
    return "OK";
});

future.cancel(true); // Cancels before completion!

try {
    future.get(); // Throws UNCHECKED CancellationException (NOT ExecutionException!)
} catch (CancellationException e) {
    System.out.println("Caught: " + e.getClass().getSimpleName());
}`,
    rubric: ['Knows cancelled Future.get() throws CancellationException'],
    tags: ['MCQ', 'Future', 'CancellationException'],
  }),
  q({
    questionId: 'CON-FUT-020',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'When future.get(2, TimeUnit.SECONDS) throws TimeoutException, what happens to the underlying task running inside the ExecutorService?',
    hint: 'Does **`get(timeout, unit)`** call **`cancel(true)`** automatically?',
    mentalModel:
      'Classic production leak trap! **`get(timeout, unit)` does NOT cancel the running task!** It keeps consuming a worker thread in the pool until it finishes on its own — unless you explicitly call **`future.cancel(true)`** inside `catch (TimeoutException)`!',
    answerMarkdown:
      '**Correct Answer: B.** The background task **keeps running** in the pool until you explicitly call **`future.cancel(true)`** inside `catch (TimeoutException)`.',
    options: [
      { id: 'A', text: 'It is automatically interrupted and removed from the pool.' },
      { id: 'B', text: 'It keeps running unless you explicitly call future.cancel(true).' },
      { id: 'C', text: 'The ExecutorService shuts down automatically.' },
      { id: 'D', text: 'It is put back at the front of the queue.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `Future<String> future = pool.submit(() -> slowCall());
try {
    String data = future.get(2, TimeUnit.SECONDS);
} catch (TimeoutException e) {
    // get(timeout) does NOT stop the running task automatically!
    // MUST call cancel(true) explicitly so the worker doesn't keep running!
    future.cancel(true);
    System.out.println("Timed out & explicitly requested cancellation.");
}`,
    rubric: ['Knows TimeoutException does not auto-cancel the running task'],
    tags: ['MCQ', 'Future.get()', 'TimeoutException', 'Trap'],
  }),
  q({
    questionId: 'CON-FUT-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which JDK utility wraps an ExecutorService so you can retrieve Futures strictly in COMPLETION ORDER (fastest first) instead of submission order?',
    hint: 'Pairs an **`Executor`** with an internal **completion `BlockingQueue`**!',
    mentalModel:
      '**`ExecutorCompletionService<V>`** puts each finished `Future` onto an internal completion queue automatically — calling **`take().get()`** always returns the **fastest finished task first**!',
    answerMarkdown:
      '**Correct Answer: A.** **`ExecutorCompletionService<V>`** delivers finished `Future`s in **completion order**, eliminating Head-of-Line blocking.',
    options: [
      { id: 'A', text: 'ExecutorCompletionService' },
      { id: 'B', text: 'ScheduledExecutorService' },
      { id: 'C', text: 'CountDownLatch' },
      { id: 'D', text: 'ThreadLocal' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `CompletionService<String> cs = new ExecutorCompletionService<>(pool);
cs.submit(() -> fetchFromMirror("Mirror-A", 800));
cs.submit(() -> fetchFromMirror("Mirror-B", 120));

// take() pops whichever Future finished FIRST (ignores submission order!):
Future<String> fastest = cs.take();
System.out.println("Winner: " + fastest.get()); // Mirror-B!`,
    rubric: ['Identifies ExecutorCompletionService for completion-order retrieval'],
    tags: ['MCQ', 'CompletionService', 'Future'],
  }),
  q({
    questionId: 'CON-FUT-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Starting in Java 19, what does future.resultNow() do if the Future has ALREADY completed successfully (State.SUCCESS)?',
    hint: 'Compare with **`future.get()`** in terms of blocking & checked exceptions!',
    mentalModel:
      'Java 19 added **`state()`**, **`resultNow()`**, and **`exceptionNow()`**! If `state() == Future.State.SUCCESS`, `resultNow()` **immediately returns `V` without blocking and without checked exceptions**! (If not yet finished or failed, it throws `IllegalStateException`!)',
    answerMarkdown:
      '**Correct Answer: B.** `future.resultNow()` returns the result **immediately without blocking or checked exceptions** when the task succeeded (throws `IllegalStateException` otherwise).',
    options: [
      { id: 'A', text: 'Blocks until the result is ready, just like get().' },
      { id: 'B', text: 'Returns the result immediately without blocking or checked exceptions (if SUCCESS).' },
      { id: 'C', text: 'Cancels the task and returns null.' },
      { id: 'D', text: 'Resets the Future so it can run again.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `Future<String> future = pool.submit(() -> "Ready!");
// Wait for completion, then inspect Java 19+ Future.State without blocking:
if (future.state() == Future.State.SUCCESS) {
    String value = future.resultNow(); // Instant, NO checked exceptions!
    System.out.println("Got: " + value);
} else if (future.state() == Future.State.FAILED) {
    Throwable err = future.exceptionNow(); // Instant access to failure cause!
    System.err.println("Failed: " + err.getMessage());
}`,
    rubric: ['Knows Java 19 resultNow() non-blocking semantics'],
    tags: ['MCQ', 'Future', 'Java 19'],
  }),
];
