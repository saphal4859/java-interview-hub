import type { Question } from '../types.js';

const TS = '2026-12-29T18:00:00.000Z';
const BATCH = 'CON-CFE-19';
const CONCEPT = 'concurrency.async-virtual-threads.completablefuture-error-handling-and-timeouts';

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
    groupName: 'Async & Virtual Threads',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'CompletableFuture', 'ErrorHandling', 'Timeouts'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const COMPLETABLE_FUTURE_ERRORS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-CFE-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle exceptions in CompletableFuture?',
    hint: 'Use the **3 recovery/observation operators** — **`exceptionally()`**, **`handle()`**, and **`whenComplete()`** — plus Java 9+ timeouts (**`orTimeout()`**, **`completeOnTimeout()`**) and **`exceptionallyCompose()`** (Java 12+ async fallback)!',
    mentalModel:
      'Because `CompletableFuture` runs asynchronously, a normal `try/catch` around `supplyAsync(...)` **will NOT catch exceptions thrown inside the lambda**! Instead, exceptions are captured inside the future and passed down the pipeline until one of the error-handling stages catches them:\n- **`exceptionally(ex -> fallback)`** — like `catch`: runs **only on failure**, returns a fallback value.\n- **`handle((res, ex) -> ...)`** — like `try/catch` returning a value: runs **always**, can transform *both* success and failure.\n- **`whenComplete((res, ex) -> ...)`** — like `finally`: runs **always**, observes outcome for logging/metrics **without** altering the result or swallowing the exception.\n- **`exceptionallyCompose(ex -> fallbackFuture)`** (Java 12+) — async fallback that returns a new `CompletableFuture`!',
    answerMarkdown: [
      '- **`try/catch` outside `supplyAsync()` does NOT work** — exceptions are captured inside the `CompletableFuture`.',
      '- **Built-in operators:** `exceptionally()`, `handle()`, `whenComplete()`, and `exceptionallyCompose()` (Java 12+).',
      '- **At terminal fetch:** `get()` wraps errors in checked **`ExecutionException`**; `join()` wraps them in unchecked **`CompletionException`**.',
    ].join('\n'),
    codeSnippet: `// WITHOUT proper handler: outer try/catch NEVER catches async errors!
try {
    CompletableFuture<String> bad = CompletableFuture.supplyAsync(() -> {
        throw new IllegalStateException("DB down");
    });
} catch (Exception e) {
    // NEVER reached!
}

// WITH declarative CompletableFuture error handling:
CompletableFuture<String> safe = CompletableFuture
    .supplyAsync(() -> callDb())
    .whenComplete((res, ex) -> {
        if (ex != null) System.err.println("Log metric: " + ex.getMessage());
    })
    .exceptionally(ex -> "cached-fallback");

System.out.println(safe.join()); // "cached-fallback"`,
    rubric: [
      'Notes outer try/catch around supplyAsync does not catch async errors',
      'Names exceptionally, handle, whenComplete (and optionally exceptionallyCompose)',
      'Mentions ExecutionException (get) vs CompletionException (join)',
    ],
  }),
  q({
    questionId: 'CON-CFE-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between exceptionally(), handle(), and whenComplete()?',
    hint: 'Memorize the 3-row matrix: **Runs when?** (error only vs always vs always), **Receives?** (`ex` vs `(res, ex)` vs `(res, ex)`), **Recovers/Transforms?** (yes vs yes vs **NO**)!',
    mentalModel:
      'Think of them as the async equivalents of `catch`, `map/recover`, and `finally`:\n- **`exceptionally(Function<Throwable, T>)`:** Runs **only when the previous stage fails**. Replaces the exception with a fallback value of the **same type `T`**.\n- **`handle(BiFunction<T, Throwable, U>)`:** Runs **whether it succeeded OR failed** (one of `res` or `ex` is `null`). Can return a **different type `U`** and **recovers** from exceptions.\n- **`whenComplete(BiConsumer<T, Throwable>)`:** Runs **whether it succeeded OR failed**, *cannot* change the value, and **does NOT swallow exceptions** — ideal for logging, metrics, and resource cleanup!',
    answerMarkdown: [
      '| Method | Runs When | Parameters | Can Change Result / Type? | Swallows Exception? |',
      '| --- | --- | --- | --- | --- |',
      '| **`exceptionally`** | Failure only | `Throwable ex` | Same type `T` only | **Yes** |',
      '| **`handle`** | Always (success or fail) | `(T res, Throwable ex)` | **Yes** (any type `U`) | **Yes** |',
      '| **`whenComplete`** | Always (success or fail) | `(T res, Throwable ex)` | **No** (passes through) | **No** (re-propagates) |',
    ].join('\n'),
    codeSnippet: `CompletableFuture<Integer> failed = CompletableFuture.failedFuture(new RuntimeException("boom"));

// 1. whenComplete: logs error, STILL propagates exception downstream!
CompletableFuture<Integer> observed = failed.whenComplete((res, ex) ->
    System.err.println("Metric: err=" + (ex != null ? ex.getMessage() : "none")));

// 2. exceptionally: runs ONLY on failure, returns fallback of SAME type (Integer)
Integer recoveredSameType = observed.exceptionally(ex -> -1).join(); // -1

// 3. handle: runs ALWAYS, can map to a DIFFERENT type (ApiResponse)
String apiResult = failed.handle((res, ex) ->
    ex != null ? "ERROR: " + ex.getMessage() : "OK: " + res
).join(); // "ERROR: boom"`,
    rubric: [
      'Accurately compares trigger condition, parameters, return type change, and exception swallowing',
      'Gives real-world use cases (fallback vs transform vs logging/metrics)',
    ],
  }),
  q({
    questionId: 'CON-CFE-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when an exception occurs in one stage of a CompletableFuture pipeline?',
    hint: 'All subsequent **normal stages** (`thenApply`, `thenCompose`, `thenAccept`, `thenRun`) are **skipped**, and the exception flows downstream until caught by `exceptionally()`, `handle()`, `whenComplete()`, or unwrapped by `get()`/`join()`!',
    mentalModel:
      'Think of a train switching onto the **error track**: once any stage throws an uncaught exception, **`thenApply()`, `thenCompose()`, `thenAccept()`, and `thenRun()` are completely bypassed** — they never execute! The exception rides down the pipeline wrapped in `CompletionException` until it either hits a **recovery stage** (`exceptionally()` / `handle()`), which switches the train **back onto the success track**, or reaches the caller’s `.get()` / `.join()`.',
    answerMarkdown: [
      '- The stage’s future transitions to **completed exceptionally**.',
      '- Subsequent **normal stages** (`thenApply`, `thenCompose`, `thenAccept`, `thenRun`) are **skipped**.',
      '- The exception stays captured inside the future and **propagates** to the next error-handling stage (`exceptionally`, `handle`, `whenComplete`) or to the caller calling `get()`/`join()`.',
    ].join('\n'),
    codeSnippet: `CompletableFuture.supplyAsync(() -> "step1")
    .thenApply(s -> { throw new IllegalStateException("step2 failed!"); })
    .thenApply(s -> {
        System.out.println("step3"); // SKIPPED!
        return s + "->step3";
    })
    .thenAccept(s -> System.out.println("step4: " + s)) // SKIPPED!
    .exceptionally(ex -> {
        System.out.println("recovered from: " + ex.getCause().getMessage());
        return null;
    })
    .join();
// Output: recovered from: step2 failed!`,
    rubric: [
      'Explains normal stages are skipped',
      'Notes exception propagates until recovery stage or get()/join()',
    ],
  }),
  q({
    questionId: 'CON-CFE-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does exception propagation work across chained CompletableFuture stages?',
    hint: 'It works just like **normal synchronous `try/catch` propagation** — **plus** know the **`CompletionException` wrapping** subtlety between `getCause()` inside `exceptionally()` vs `completedFuture`!',
    mentalModel:
      'Every chained stage forwards an upstream exception **unchanged** if it isn’t a recovery stage. Two subtle details impress interviewers:\n1. **Wrapping:** Exceptions thrown inside lambda stages (`supplyAsync`, `thenApply`) are automatically wrapped in **`CompletionException`** when passed to `exceptionally(ex -> ...)` / `handle((r, ex) -> ...)` — so always inspect **`ex.getCause()`** when checking for a specific type like `TimeoutException` or `IOException`! (Wait: if completed directly via `completeExceptionally(rawEx)`, it may arrive *unwrapped* — check `ex instanceof CompletionException ? ex.getCause() : ex`.)\n2. **Recovery resets the track:** Once `exceptionally()` or `handle()` returns a normal value, **all stages AFTER it resume normally** as if no error happened!',
    answerMarkdown: [
      '- Exceptions skip all non-error stages and arrive wrapped in **`CompletionException`** (when thrown inside a stage lambda).',
      '- Use a tiny unwrap helper (`ex instanceof CompletionException c && c.getCause() != null ? c.getCause() : ex`) before matching specific exception types.',
      '- Once **`exceptionally()`** or **`handle()`** returns a value, downstream stages **resume normal execution**.',
      '- **`whenComplete()`** does **not** swallow the exception — it keeps propagating downstream.',
    ].join('\n'),
    codeSnippet: `static Throwable unwrap(Throwable ex) {
    return (ex instanceof CompletionException c && c.getCause() != null) ? c.getCause() : ex;
}

String result = CompletableFuture
    .supplyAsync(() -> { throw new IllegalArgumentException("bad id"); })
    .exceptionally(ex -> {
        Throwable root = unwrap(ex);
        return (root instanceof IllegalArgumentException) ? "default-user" : "error";
    })
    .thenApply(String::toUpperCase) // RESUMES normally on the success track!
    .join();
System.out.println(result); // "DEFAULT-USER"`,
    rubric: [
      'Explains wrapping in CompletionException and unwrapping getCause()',
      'Explains downstream stages resume normally after recovery',
      'Notes whenComplete preserves propagation',
    ],
  }),
  q({
    questionId: 'CON-CFE-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between completeExceptionally() and cancel()?',
    hint: '**`completeExceptionally(ex)`** fails the future with **your custom `Throwable`**. **`cancel(mayInterruptIfRunning)`** completes it with **`CancellationException`** — and **crucial trap:** `CompletableFuture.cancel()` **ignores the `mayInterruptIfRunning` boolean** and does **NOT interrupt** the running worker thread!',
    mentalModel:
      'Both transition an incomplete `CompletableFuture` into an exceptional state (and return `true` if they won the race, `false` if already completed):\n- **`completeExceptionally(ex)`:** Completes with **any exception you choose** (e.g., `TimeoutException`, `ServiceUnavailableException`). `isCancelled()` is `false`, `isCompletedExceptionally()` is `true`.\n- **`cancel(boolean mayInterruptIfRunning)`:** Completes with **`CancellationException`**. `isCancelled()` is **`true`**, `isCompletedExceptionally()` is `true`.\n\n**Huge interview gotcha:** Unlike `FutureTask.cancel(true)`, **`CompletableFuture.cancel(true)` does NOT interrupt the underlying thread!** The background task keeps running to completion even though the future is marked cancelled.',
    answerMarkdown: [
      '- **`completeExceptionally(Throwable ex)`:** Sets a custom failure. `isCancelled()` = `false`, `isCompletedExceptionally()` = `true`.',
      '- **`cancel(boolean)`:** Completes with `CancellationException`. `isCancelled()` = `true`, `isCompletedExceptionally()` = `true`.',
      '- **Major JDK gotcha:** `CompletableFuture.cancel(true)` **ignores `mayInterruptIfRunning`** — it does **NOT** send `Thread.interrupt()` to the running task!',
    ].join('\n'),
    codeSnippet: `CompletableFuture<String> cf1 = new CompletableFuture<>();
cf1.completeExceptionally(new IOException("connection reset"));
System.out.println("cf1 cancelled=" + cf1.isCancelled()
    + ", exc=" + cf1.isCompletedExceptionally()); // cancelled=false, exc=true

CompletableFuture<String> cf2 = CompletableFuture.supplyAsync(() -> {
    // Even if cf2.cancel(true) is called, THIS thread is NOT interrupted!
    sleep(300);
    System.out.println("Still ran in background!");
    return "ignored";
});
cf2.cancel(true);
System.out.println("cf2 cancelled=" + cf2.isCancelled()
    + ", exc=" + cf2.isCompletedExceptionally()); // cancelled=true, exc=true`,
    rubric: [
      'Contrasts custom Throwable vs CancellationException',
      'Contrasts isCancelled() vs isCompletedExceptionally()',
      'Calls out that CompletableFuture.cancel(true) does NOT interrupt the worker thread',
    ],
  }),
  q({
    questionId: 'CON-CFE-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you set a timeout for a CompletableFuture using orTimeout()?',
    hint: 'Java 9+ built-in: **`.orTimeout(timeout, unit)`** completes the future **exceptionally with `TimeoutException`** if it hasn’t finished in time — **non-blockingly** (no thread parked waiting!).',
    mentalModel:
      'Before Java 9, people had to write awkward `ScheduledExecutorService` boilerplate just to enforce a timeout without blocking. **`cf.orTimeout(2, TimeUnit.SECONDS)`** registers a lightweight internal delayed task on `CompletableFuture`’s shared delayer: if `cf` hasn’t completed within 2 seconds, it calls `completeExceptionally(new TimeoutException())`. **One subtle note:** `orTimeout()` does **NOT** interrupt the underlying worker thread running the slow HTTP/DB call — always also configure client/socket timeouts!',
    answerMarkdown: [
      '- Added in **Java 9**: `orTimeout(long timeout, TimeUnit unit)` returns **the same `CompletableFuture`** configured to fail with **`TimeoutException`** if not completed in time.',
      '- **Non-blocking:** Uses an internal `ScheduledThreadPoolExecutor` (`Delayer`), not a parked caller thread.',
      '- **Warning:** Does **not** interrupt the underlying task thread — pair it with HTTP/JDBC read timeouts.',
    ].join('\n'),
    codeSnippet: `CompletableFuture<String> apiCall = CompletableFuture
    .supplyAsync(() -> {
        sleep(5000); // Slow external API
        return "real-data";
    }, ioPool)
    .orTimeout(1, TimeUnit.SECONDS) // Non-blocking! Fails with TimeoutException after 1s
    .exceptionally(ex -> {
        if (ex.getCause() instanceof TimeoutException || ex instanceof TimeoutException) {
            return "timeout-fallback";
        }
        return "error-fallback";
    });

System.out.println(apiCall.join()); // Output after ~1s: timeout-fallback`,
    rubric: [
      'Shows Java 9+ orTimeout syntax and non-blocking behavior',
      'Notes it completes exceptionally with TimeoutException',
      'Warns it does not cancel/interrupt underlying worker thread',
    ],
  }),
  q({
    questionId: 'CON-CFE-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between orTimeout() and completeOnTimeout()?',
    hint: '**`orTimeout()`** **fails** with `TimeoutException`. **`completeOnTimeout(defaultValue, time, unit)`** **succeeds normally** with your `defaultValue`!',
    mentalModel:
      'Both are Java 9+ non-blocking timeout methods on `CompletableFuture`:\n- **`orTimeout(2, SECONDS)`:** Use when **timeout is an error** that should be caught, retried, or surfaced (completes exceptionally with `TimeoutException`).\n- **`completeOnTimeout(fallback, 2, SECONDS)`:** Use when you have a **safe degraded default** (like `List.of()` for product recommendations or cached pricing) — it resolves normally so downstream `thenApply()` stages keep running with the fallback value!',
    answerMarkdown: [
      '| Method (Java 9+) | On Timeout | Downstream Stages | Use Case |',
      '| --- | --- | --- | --- |',
      '| **`orTimeout(t, unit)`** | Completes exceptionally with **`TimeoutException`** | Normal stages skipped; goes to `exceptionally`/`handle` | Critical API where caller must know it timed out |',
      '| **`completeOnTimeout(val, t, unit)`** | Completes **normally** with **`val`** | Normal stages continue using `val` | Optional/degradable feature with safe default |',
    ].join('\n'),
    codeSnippet: `// 1. orTimeout(t, unit): FAILS with TimeoutException when deadline expires
//    -> Use when callers MUST know the call timed out (retry, alert, HTTP 504)
CompletableFuture<String> strict = CompletableFuture
    .supplyAsync(() -> { sleep(3000); return "ok"; }, ioPool)
    .orTimeout(500, TimeUnit.MILLISECONDS)
    .exceptionally(ex -> "handled-timeout: " + ex.getClass().getSimpleName());

// 2. completeOnTimeout(defaultVal, t, unit): SUCCEEDS normally with defaultVal!
//    -> Downstream thenApply() keeps running cleanly using the fallback value
CompletableFuture<List<String>> recs = CompletableFuture
    .supplyAsync(() -> { sleep(3000); return List.of("ItemA"); }, ioPool)
    .completeOnTimeout(List.of("Popular-Default"), 500, TimeUnit.MILLISECONDS)
    .thenApply(list -> "Recs=" + list);

System.out.println(strict.join()); // handled-timeout: TimeoutException
System.out.println(recs.join());   // Recs=[Popular-Default]`,
    rubric: [
      'Contrasts TimeoutException vs default normal value',
      'Explains downstream pipeline behavior for each',
    ],
  }),
  q({
    questionId: 'CON-CFE-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle exceptions when combining multiple CompletableFuture instances using allOf()?',
    hint: 'Remember: **`allOf()` still waits for ALL futures** even if one fails — then completes exceptionally with **only one** of the exceptions! Attach **per-future `.exceptionally()` / `.handle()`** if you want **partial success**!',
    mentalModel:
      'There are **two distinct strategies** depending on your business rule:\n1. **All-or-nothing:** Attach `.exceptionally()` / `.handle()` **after** `allOf(...)`. If *any* future fails, `allOf()` still finishes waiting for the others, then triggers the error handler (caveat: `allOf` only reports *one* failure exception — inspect individual futures with `isCompletedExceptionally()` if you need all error details).\n2. **Partial success (best effort):** Attach `.handle()` or `.exceptionally()` **to each individual future *before* passing them to `allOf()`**. That way every future succeeds (with data or a fallback), so `allOf()` completes cleanly and you collect all good results!',
    answerMarkdown: [
      '- **`allOf()` does NOT short-circuit on failure** — it waits for all futures, then fails with *one* exception.',
      '- **All-or-nothing strategy:** Put `.exceptionally()` / `.handle()` **after** `allOf(...)`.',
      '- **Partial-success strategy:** Put `.exceptionally()` / `.handle()` on **each individual future BEFORE** passing them to `allOf(...)` (or use a wrapper record like `Result<T>(T value, Throwable error)`).',
    ].join('\n'),
    codeSnippet: `// Partial-success pattern: isolate each future so one failure doesn't sink the others!
record Outcome<T>(T value, Throwable error) {
    boolean isOk() { return error == null; }
}

List<CompletableFuture<Outcome<String>>> futures = urls.stream()
    .map(url -> CompletableFuture.supplyAsync(() -> callService(url), ioPool)
        .handle((val, ex) -> new Outcome<>(val, ex))) // Never fails!
    .toList();

List<Outcome<String>> all = CompletableFuture
    .allOf(futures.toArray(new CompletableFuture[0]))
    .thenApply(v -> futures.stream().map(CompletableFuture::join).toList())
    .join();

// Inspect both successes AND every individual failure cleanly!`,
    rubric: [
      'Notes allOf waits for all futures even if one fails',
      'Contrasts handler AFTER allOf (all-or-nothing) vs handler ON each future (partial success)',
    ],
  }),
  q({
    questionId: 'CON-CFE-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if one CompletableFuture fails while other futures are still executing?',
    hint: 'Other independent futures **keep running normally to completion**! `CompletableFuture.allOf()` does **NOT** cancel siblings automatically — and `anyOf()` only fails fast if the failing future finishes **first**.',
    mentalModel:
      'Think of `CompletableFuture` instances as **independent actors**:\n- **With `allOf(f1, f2, f3)`:** If `f1` fails at 10ms while `f2` and `f3` take 500ms, **`f2` and `f3` keep executing undisturbed** until 500ms. `allOf()` waits for all three and *then* completes exceptionally with `f1`’s exception.\n- **With `anyOf(f1, f2, f3)`:** If `f1` fails at 10ms, `anyOf()` immediately completes exceptionally at 10ms — **still without cancelling `f2` or `f3`**. (For automatic sibling cancellation / structured concurrency, Java 21 introduced **`StructuredTaskScope.ShutdownOnFailure`**!)',
    answerMarkdown: [
      '- Sibling futures are **completely unaffected** and continue executing until completion.',
      '- **`allOf()`:** Waits for all siblings to finish, then completes exceptionally.',
      '- **`anyOf()`:** Resolves immediately on the first completion (even failure), without cancelling slower siblings.',
      '- **Need auto-cancellation on first failure?** Consider **Java 21 `StructuredTaskScope.ShutdownOnFailure`** (or manually cancel remaining futures in `whenComplete`).',
    ].join('\n'),
    codeSnippet: `CompletableFuture<String> fastFail = CompletableFuture.supplyAsync(() -> {
    sleep(50);
    throw new RuntimeException("Service A failed");
}, ioPool);

CompletableFuture<String> slowOk = CompletableFuture.supplyAsync(() -> {
    sleep(400);
    System.out.println("Service B STILL ran to completion!");
    return "B-OK";
}, ioPool);

CompletableFuture.allOf(fastFail, slowOk)
    .exceptionally(ex -> { System.out.println("allOf failed at ~400ms: " + ex.getMessage()); return null; })
    .join();
// Output:
// Service B STILL ran to completion!
// allOf failed at ~400ms: java.lang.RuntimeException: Service A failed`,
    rubric: [
      'States siblings keep running undisturbed',
      'Explains allOf vs anyOf timing when one fails',
      'Mentions manual cancellation or Java 21 StructuredTaskScope',
    ],
  }),
  q({
    questionId: 'CON-CFE-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can you implement a fallback mechanism when an asynchronous service call fails?',
    hint: 'Choose by **type of fallback**: **static/sync value** → `exceptionally()` / `completeOnTimeout()`; **async fallback (secondary region / cache call)** → **`exceptionallyCompose()` (Java 12+)**!',
    mentalModel:
      'Match the fallback style to the operator:\n1. **Fast cached/default value (sync):** `.exceptionally(ex -> defaultVal)`.\n2. **Async backup call (e.g., primary API failed → call backup region or Redis asynchronously!):** **`.exceptionallyCompose(ex -> callBackupAsync())`** (Java 12+) — stays completely flat and non-blocking instead of nesting futures!\n3. **Timeout fallback:** Combine `.orTimeout(...)` before `.exceptionallyCompose(...)` or use `.completeOnTimeout(defaultVal, ...)` for simple defaults.',
    answerMarkdown: [
      '- **Sync fallback value:** `exceptionally(ex -> cachedValue)`.',
      '- **Timeout fallback:** `completeOnTimeout(defaultVal, timeout, unit)`.',
      '- **Async fallback service (Java 12+):** `exceptionallyCompose(ex -> callSecondaryServiceAsync())` — avoids blocking and avoids nested `CompletableFuture<CompletableFuture<T>>`.',
    ].join('\n'),
    codeSnippet: `// Multi-tier resilience: primary -> async backup -> static default!
CompletableFuture<Price> priceFuture = CompletableFuture
    .supplyAsync(() -> primaryPricingApi.fetch(sku), ioPool)
    .orTimeout(800, TimeUnit.MILLISECONDS)
    // Async fallback (Java 12+): call Redis cache or backup region non-blockingly
    .exceptionallyCompose(ex -> {
        System.err.println("Primary failed (" + ex.getMessage() + "), trying backup...");
        return CompletableFuture.supplyAsync(() -> backupPricingApi.fetch(sku), ioPool)
            .orTimeout(800, TimeUnit.MILLISECONDS);
    })
    // Final safety net if BOTH primary and backup fail:
    .exceptionally(ex -> Price.unavailable(sku));`,
    rubric: [
      'Shows exceptionally for sync fallback',
      'Shows exceptionallyCompose for async fallback (Java 12+)',
      'Combines with orTimeout for complete resilience',
    ],
  }),
  q({
    questionId: 'CON-CFE-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You call three microservices asynchronously using CompletableFuture.allOf(). One service fails while the other two succeed. How would you handle the failure and retrieve the successful results?',
    hint: 'Wrap **each** service future with **`.handle((res, ex) -> ...)`** (or `.exceptionally()`) **BEFORE** calling `allOf()` so `allOf()` finishes cleanly and **you keep both successful responses AND log the failure**!',
    mentalModel:
      'If you attach `.exceptionally()` *after* `allOf()`, you lose easy access to which specific service succeeded vs failed. Instead, **catch per-future BEFORE `allOf()`** using `.handle((value, ex) -> ...)`: either return a safe fallback (e.g., empty list for recommendations) or wrap in an `Optional` / `Result<T>(value, error)` record. Then `allOf()` waits for all three, succeeds cleanly, and your assembly step reads all 2 successful results plus logs the 1 failed service!',
    answerMarkdown: [
      '- Attach `.exceptionally(...)` or `.handle((res, ex) -> ...)` to **each individual future** before passing them to `allOf()`.',
      '- Use a **`PartialResult` / `Optional`** wrapper when you need to distinguish *“succeeded with empty”* from *“failed”*.',
      '- Assemble the response in `.thenApply(...)` after `allOf()` — zero extra blocking.',
    ].join('\n'),
    codeSnippet: `CompletableFuture<Optional<User>> userF = CompletableFuture
    .supplyAsync(() -> userService.get(id), ioPool)
    .thenApply(Optional::of)
    .exceptionally(ex -> { log.warn("userService failed: {}", ex.getMessage()); return Optional.empty(); });

CompletableFuture<Optional<Orders>> ordersF = CompletableFuture
    .supplyAsync(() -> orderService.get(id), ioPool)
    .thenApply(Optional::of)
    .exceptionally(ex -> { log.warn("orderService failed: {}", ex.getMessage()); return Optional.empty(); });

CompletableFuture<Optional<Recs>> recsF = CompletableFuture
    .supplyAsync(() -> recService.get(id), ioPool)
    .thenApply(Optional::of)
    .exceptionally(ex -> { log.warn("recService failed: {}", ex.getMessage()); return Optional.empty(); });

DashboardView view = CompletableFuture.allOf(userF, ordersF, recsF)
    .thenApply(v -> new DashboardView(
        userF.join().orElse(null),
        ordersF.join().orElse(Orders.EMPTY),
        recsF.join().orElse(Recs.EMPTY)
    )).join(); // Keeps the 2 successes even if 1 service threw!`,
    rubric: [
      'Places error handling on each individual future before allOf()',
      'Preserves successful responses and logs/tracks failed one',
    ],
  }),
  q({
    questionId: 'CON-CFE-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application calls an external API that occasionally takes longer than five seconds. How would you configure a timeout and provide a fallback response without blocking the calling thread?',
    hint: 'Use Java 9+ **`.completeOnTimeout(fallback, 5, TimeUnit.SECONDS)`** — or **`.orTimeout(5, TimeUnit.SECONDS).exceptionally(...)`** if you also want to log/emit a timeout metric!',
    mentalModel:
      'Use **`completeOnTimeout(fallback, 5, TimeUnit.SECONDS)`** for the cleanest 1-liner when you just need a default value, OR **`.orTimeout(5, TimeUnit.SECONDS)` followed by `.whenComplete(...)` + `.exceptionally(...)`** when you want to **emit a timeout metric/alert** before returning the fallback! Neither blocks the calling thread. And remember the production caveat: **also set the HTTP client’s own connect/read timeout to ≤ 5s** so the worker thread actually stops waiting on the socket!',
    answerMarkdown: [
      '- **Simple fallback:** `.completeOnTimeout(fallback, 5, TimeUnit.SECONDS)`.',
      '- **With logging/metrics:** `.orTimeout(5, TimeUnit.SECONDS).whenComplete(...).exceptionally(ex -> fallback)`.',
      '- **Always pair** with the HTTP client’s own read timeout (`Duration.ofSeconds(5)`) because `orTimeout()`/`completeOnTimeout()` do **not** interrupt the worker thread.',
    ].join('\n'),
    codeSnippet: `// Option A: Concise non-blocking timeout + fallback
CompletableFuture<String> fast = CompletableFuture
    .supplyAsync(() -> httpClient.fetchData(), ioPool)
    .completeOnTimeout("cached-response", 5, TimeUnit.SECONDS);

// Option B: Timeout + observability metric + fallback
CompletableFuture<String> observable = CompletableFuture
    .supplyAsync(() -> httpClient.fetchData(), ioPool)
    .orTimeout(5, TimeUnit.SECONDS)
    .whenComplete((res, ex) -> {
        if (ex != null) metrics.increment("external.api.timeout");
    })
    .exceptionally(ex -> "cached-response");`,
    rubric: [
      'Uses completeOnTimeout or orTimeout + exceptionally without blocking',
      'Notes need for underlying HTTP client read timeout',
    ],
  }),
  q({
    questionId: 'CON-CFE-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A CompletableFuture pipeline contains five dependent stages. An exception occurs in the second stage. What happens to the remaining stages, and how would you recover from the failure?',
    hint: '**Stages 3, 4, and 5 are skipped** unless you place **`exceptionally()` or `handle()`** right after stage 2 (for mid-pipeline recovery so 3–5 still run!) or at the end (to recover the whole pipeline).',
    mentalModel:
      'If there’s no recovery handler after stage 2, **stages 3, 4, and 5 are completely skipped** and the exception propagates to the caller! Where you put recovery depends on your goal:\n- **Recover locally (right after Stage 2):** Stages **3, 4, and 5 continue running normally** using the fallback value from Stage 2.\n- **Abort remaining work (at the end after Stage 5):** Stages 3, 4, and 5 are skipped, and a single trailing `.exceptionally()` returns a final fallback response.',
    answerMarkdown: [
      '- Without recovery after Stage 2, **Stages 3, 4, and 5 are skipped** and the exception propagates out.',
      '- **Local recovery:** Place `exceptionally()` / `handle()` immediately after **Stage 2** so Stages 3–5 still execute using the recovered value.',
      '- **Global recovery:** Place `exceptionally()` / `handle()` after **Stage 5** to fail fast and skip unnecessary downstream work.',
    ].join('\n'),
    codeSnippet: `// Option A: Local recovery right after Stage 2 -> Stages 3, 4, 5 STILL RUN!
String localRecovered = CompletableFuture.supplyAsync(() -> "S1")
    .thenApply(s -> { throw new RuntimeException("S2 failed"); }) // Stage 2 fails!
    .exceptionally(ex -> "S2-recovered")                         // Switches back to success track!
    .thenApply(s -> s + " -> S3")                                // Runs!
    .thenApply(s -> s + " -> S4")                                // Runs!
    .thenApply(s -> s + " -> S5")                                // Runs!
    .join();
System.out.println("Local:  " + localRecovered); // S2-recovered -> S3 -> S4 -> S5

// Option B: Trailing recovery after Stage 5 -> Stages 3, 4, 5 are ALL SKIPPED!
String globalRecovered = CompletableFuture.supplyAsync(() -> "S1")
    .thenApply(s -> { throw new RuntimeException("S2 failed"); })
    .thenApply(s -> s + " -> S3") // SKIPPED!
    .thenApply(s -> s + " -> S4") // SKIPPED!
    .thenApply(s -> s + " -> S5") // SKIPPED!
    .exceptionally(ex -> "ABORTED-FALLBACK")
    .join();
System.out.println("Global: " + globalRecovered); // ABORTED-FALLBACK`,
    rubric: [
      'States stages 3-5 are skipped if unhandled',
      'Shows placement difference between local recovery (after S2) and global recovery (after S5)',
    ],
  }),
  q({
    questionId: 'CON-CFE-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You use exceptionally() to handle an API failure, but the fallback logic itself throws another exception. What happens to the CompletableFuture?',
    hint: 'The future transitions to **completed exceptionally with the NEW exception** thrown by `exceptionally()` (replacing the original exception)!',
    mentalModel:
      'Think of it like throwing a brand-new exception inside a Java `catch` block: the **`CompletableFuture` fails with the new exception** (wrapped in `CompletionException` when fetched via `join()`), **replacing the original API exception** unless you explicitly chained it as the `cause` or logged it first. Always keep fallback logic **dead simple** — or attach a trailing `whenComplete` / `exceptionally` if the fallback itself calls a secondary I/O store (like Redis)!',
    answerMarkdown: [
      '- The `CompletableFuture` returned by `exceptionally()` completes **exceptionally with the NEW exception** thrown inside the fallback lambda.',
      '- The **original exception is replaced** (unless logged first or passed as `new FallbackException("...", originalEx)`).',
      '- Downstream normal stages are skipped again until another recovery stage catches the new exception.',
    ].join('\n'),
    codeSnippet: `CompletableFuture<String> cf = CompletableFuture
    .supplyAsync(() -> { throw new IOException("Primary API 503"); })
    .exceptionally(original -> {
        // Fallback itself fails!
        throw new IllegalStateException("Fallback cache unreachable!", original); // Chain original!
    })
    .exceptionally(fallbackErr -> {
        System.err.println("Caught: " + fallbackErr.getCause().getMessage());
        System.err.println("Root:   " + fallbackErr.getCause().getCause().getMessage());
        return "static-safe-default";
    });
System.out.println(cf.join());
// Output:
// Caught: Fallback cache unreachable!
// Root:   Primary API 503
// static-safe-default`,
    rubric: [
      'States the future completes exceptionally with the new exception',
      'Notes the original exception is replaced unless chained/logged',
    ],
  }),
  q({
    questionId: 'CON-CFE-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application needs to log asynchronous failures, return a default value when appropriate, and preserve the original exception for monitoring. How would you design the error-handling pipeline using handle(), whenComplete(), and exceptionally()?',
    hint: '**Order matters!** Put **`whenComplete()` FIRST** (to log/emit metrics & preserve the **exact original exception** untouched), then use **`exceptionally()`** (for recoverable errors) or **`handle()`** (to map both outcomes into an `ApiResponse` / domain result)!',
    mentalModel:
      'Cleanest production pipeline order:\n1. **`whenComplete((res, ex) -> ...)` FIRST:** Runs for *both* success and failure. Logs error + increments Micrometer/Sentry counter with the **exact original exception** — and because `whenComplete()` **doesn’t swallow exceptions**, it passes through untouched!\n2. **`exceptionally(ex -> ...)`** (if you only want to catch *recoverable* exceptions like `TimeoutException` and **rethrow fatal ones** like `SecurityException` or programming bugs) — **OR `handle((res, ex) -> ...)`** when converting both success and failure into a uniform response wrapper (`ApiResponse.ok(res)` / `ApiResponse.error(...)`).',
    answerMarkdown: [
      '- **Step 1 — `whenComplete()`:** Observe **raw outcome** (latency timer, error log, alert metric) while **preserving the original exception**.',
      '- **Step 2 — `exceptionally()`:** Return a safe default **only for recoverable errors** (e.g., `TimeoutException` / `IOException`); rethrow unexpected/fatal exceptions.',
      '- **Step 3 — `handle()` (optional at boundary):** Map final `(value, ex)` into a clean HTTP/domain response DTO.',
      '- **Why this order matters:** If you put `whenComplete()` *after* `exceptionally()`, `ex` is already `null` and monitoring **never sees the failure**!',
    ].join('\n'),
    codeSnippet: `CompletableFuture<ApiResponse<String>> pipeline = CompletableFuture
    .supplyAsync(() -> callPaymentService(orderId), ioPool)
    .orTimeout(2, TimeUnit.SECONDS)
    // 1. OBSERVE FIRST: preserves original exception for logs & monitoring!
    .whenComplete((res, ex) -> {
        if (ex != null) {
            Throwable root = unwrap(ex);
            metrics.recordFailure("payment.call", root.getClass().getSimpleName());
            log.error("Payment call failed for order={}", orderId, root);
        } else {
            metrics.recordSuccess("payment.call");
        }
    })
    // 2. SELECTIVE RECOVERY: default only on recoverable timeout/network errors
    .exceptionally(ex -> {
        Throwable root = unwrap(ex);
        if (root instanceof TimeoutException) {
            return "PENDING_RETRY";
        }
        throw (ex instanceof CompletionException c) ? c : new CompletionException(ex);
    })
    // 3. UNIFIED BOUNDARY RESPONSE:
    .handle((res, ex) -> ex == null
        ? ApiResponse.ok(res)
        : ApiResponse.error(503, "Service unavailable: " + unwrap(ex).getMessage()));`,
    rubric: [
      'Places whenComplete BEFORE exceptionally/handle so monitoring sees the original exception',
      'Uses selective recovery in exceptionally (rethrows non-recoverable errors)',
      'Uses handle at boundary to produce uniform response DTO',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-CFE-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which CompletableFuture error-handling method runs on both success and failure, does NOT modify the result, and does NOT swallow exceptions?',
    hint: 'Think of it as the async **`finally` observer**!',
    mentalModel:
      '**`whenComplete(BiConsumer<T, Throwable>)`** is strictly observational — it sees `(res, ex)` for logging/metrics, cannot return a new value, and lets any exception keep propagating downstream.',
    answerMarkdown: '**`whenComplete()`** observes both success and failure without altering the result or swallowing exceptions.',
    options: [
      { id: 'A', text: 'exceptionally()' },
      { id: 'B', text: 'handle()' },
      { id: 'C', text: 'whenComplete()' },
      { id: 'D', text: 'thenAccept()' },
    ],
    correctAnswers: ['C'],
    rubric: ['Identifies whenComplete as non-swallowing observer'],
    tags: ['Concurrency', 'CompletableFuture', 'MCQ'],
  }),
  q({
    questionId: 'CON-CFE-017',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'You call future.cancel(true) on a CompletableFuture running a blocking Thread.sleep(5000) task. What happens to the worker thread?',
    hint: 'Does `CompletableFuture.cancel(boolean mayInterruptIfRunning)` actually honor `true`?',
    mentalModel:
      'Classic JDK interview trap! Unlike `FutureTask`, **`CompletableFuture.cancel(true)` ignores the `mayInterruptIfRunning` flag** and does **NOT** interrupt the executing thread. The future is marked cancelled (`CancellationException`), while the task keeps running in the background!',
    answerMarkdown: '`CompletableFuture.cancel(true)` ignores `mayInterruptIfRunning` and does **NOT** interrupt the worker thread; the task continues running.',
    options: [
      { id: 'A', text: 'The worker thread is interrupted immediately and throws InterruptedException' },
      { id: 'B', text: 'The future is marked cancelled, but the worker thread is NOT interrupted' },
      { id: 'C', text: 'The JVM forcibly stops the thread' },
      { id: 'D', text: 'cancel(true) throws UnsupportedOperationException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows CompletableFuture.cancel ignores mayInterruptIfRunning'],
    tags: ['Concurrency', 'CompletableFuture', 'Cancel', 'MCQ'],
  }),
  q({
    questionId: 'CON-CFE-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the difference between completeOnTimeout(defaultVal, 2, SECONDS) and orTimeout(2, SECONDS)?',
    hint: 'One completes **normally**; the other completes **exceptionally**!',
    mentalModel:
      '`completeOnTimeout` resolves the future **normally with `defaultVal`**, whereas `orTimeout` fails the future with **`TimeoutException`**.',
    answerMarkdown: '`completeOnTimeout` completes **normally** with the default value; `orTimeout` completes **exceptionally** with `TimeoutException`.',
    options: [
      { id: 'A', text: 'completeOnTimeout interrupts the thread; orTimeout does not' },
      { id: 'B', text: 'completeOnTimeout resolves normally with a default value; orTimeout fails with TimeoutException' },
      { id: 'C', text: 'orTimeout blocks the calling thread; completeOnTimeout is non-blocking' },
      { id: 'D', text: 'There is no difference; they are aliases' },
    ],
    correctAnswers: ['B'],
    rubric: ['Contrasts normal default vs TimeoutException'],
    tags: ['Concurrency', 'CompletableFuture', 'Timeouts', 'MCQ'],
  }),
  q({
    questionId: 'CON-CFE-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In a pipeline cf.exceptionally(ex -> "fallback").whenComplete((res, ex) -> log(ex)), if the upstream stage failed with RuntimeException, what is `ex` inside whenComplete()?',
    hint: 'Did `exceptionally()` already recover the pipeline before `whenComplete()` ran?',
    mentalModel:
      'Yes! Because `exceptionally()` ran **first** and returned `"fallback"`, the future is now **completed normally** with `"fallback"` — so `whenComplete()` receives **`res = "fallback"` and `ex = null`**! Always put `whenComplete()` **before** `exceptionally()` if you want to log the failure!',
    answerMarkdown: '`ex` is **`null`** (and `res` is `"fallback"`) because `exceptionally()` already swallowed the error and recovered the pipeline.',
    options: [
      { id: 'A', text: 'The original RuntimeException' },
      { id: 'B', text: 'A CompletionException wrapping RuntimeException' },
      { id: 'C', text: 'null (the exception was already handled by exceptionally)' },
      { id: 'D', text: 'whenComplete() is skipped entirely' },
    ],
    correctAnswers: ['C'],
    rubric: ['Understands stage ordering between exceptionally and whenComplete'],
    tags: ['Concurrency', 'CompletableFuture', 'ErrorHandling', 'MCQ'],
  }),
];
