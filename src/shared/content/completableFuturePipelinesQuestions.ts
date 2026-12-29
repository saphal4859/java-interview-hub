import type { Question } from '../types.js';

const TS = '2026-12-29T17:55:00.000Z';
const BATCH = 'CON-CFP-19';
const CONCEPT = 'concurrency.async-virtual-threads.completablefuture-and-async-pipelines';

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
    tags: ['Concurrency', 'CompletableFuture', 'Async', 'Java 8'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const COMPLETABLE_FUTURE_PIPELINES_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-CFP-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is CompletableFuture in Java, and how is it different from Future?',
    hint: '`Future<V>` (Java 5) is a **read-only, blocking receipt**. `CompletableFuture<T>` (Java 8) implements **both `Future<T>` AND `CompletionStage<T>`** — adding **non-blocking callbacks, chaining, combining, manual completion, and rich error handling**!',
    mentalModel:
      'Think of **`Future`** like checking your oven timer over and over (`future.get()` blocks you in the kitchen until the cake is done). **`CompletableFuture`** is like setting a **smart alarm chain**: *"When the user loads, automatically fetch their orders; combine that with inventory; if anything fails, return a fallback; and notify the caller when ready — without blocking a single thread!"* Unlike `Future`, it can also be **completed manually** (`complete(value)` / `completeExceptionally(ex)`), making it easy to bridge callback-based APIs.',
    answerMarkdown: [
      '- **`CompletableFuture<T>`** (Java 8) implements `Future<T>` + **`CompletionStage<T>`**.',
      '- **Key advantages over `Future`:**',
      '  1. **Non-blocking pipelines:** `thenApply`, `thenCompose`, `thenCombine`, `thenAccept`, `thenRun`.',
      '  2. **Manual completion:** `complete(val)` and `completeExceptionally(ex)`.',
      '  3. **Fan-out / Fan-in:** `allOf()` (wait for all) and `anyOf()` (first to finish).',
      '  4. **Built-in error recovery:** `exceptionally()`, `handle()`, `whenComplete()`.',
      '  5. **No checked exceptions** on `join()` (throws unchecked `CompletionException`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT CompletableFuture: blocks main thread at each step!
Future<User> userFuture = pool.submit(() -> fetchUser(42));
User user = userFuture.get(); // BLOCKS thread waiting for user!
Future<Order> orderFuture = pool.submit(() -> fetchLatestOrder(user.id()));
Order order = orderFuture.get(); // BLOCKS again!

// WITH CompletableFuture: non-blocking declarative pipeline!
CompletableFuture<String> summary = CompletableFuture
    .supplyAsync(() -> fetchUser(42), ioPool)
    .thenCompose(u -> CompletableFuture.supplyAsync(() -> fetchLatestOrder(u.id()), ioPool))
    .thenApply(o -> "Order #" + o.id() + " ($" + o.total() + ")")
    .exceptionally(ex -> "Fallback order summary");

// Manual completion example (bridging callbacks):
CompletableFuture<String> manual = new CompletableFuture<>();
manual.complete("Resolved externally!");`,
    rubric: [
      'Notes CompletableFuture implements Future + CompletionStage',
      'Lists chaining, combining, manual completion, allOf/anyOf, and error handling',
      'Contrasts blocking Future.get() with non-blocking callbacks',
    ],
  }),
  q({
    questionId: 'CON-CFP-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between thenApply(), thenAccept(), and thenRun()?',
    hint: 'Mirror Java 8’s functional interfaces: **`thenApply` = `Function<T, R>`** (input → output), **`thenAccept` = `Consumer<T>`** (input → void), **`thenRun` = `Runnable`** (nothing → void)!',
    mentalModel:
      'All three attach a continuation stage that runs when the previous stage completes normally — the **only difference** is whether they **take the previous result** and whether they **return a new value**:\n- **`thenApply(Function<T, U>)`:** Receives `T`, **returns `U`** → transforms data mid-pipeline (`CompletableFuture<U>`).\n- **`thenAccept(Consumer<T>)`:** Receives `T`, **returns nothing** → terminal side effect like logging, saving to DB, or sending an email (`CompletableFuture<Void>`).\n- **`thenRun(Runnable)`:** Ignores the result entirely, **takes nothing and returns nothing** → cleanup or final audit ping (`CompletableFuture<Void>`).',
    answerMarkdown: [
      '| Method | Functional Interface | Input | Output | Return Type |',
      '| --- | --- | --- | --- | --- |',
      '| **`thenApply`** | `Function<T, R>` | Previous result `T` | Transformed `R` | `CompletableFuture<R>` |',
      '| **`thenAccept`** | `Consumer<T>` | Previous result `T` | None (`void`) | `CompletableFuture<Void>` |',
      '| **`thenRun`** | `Runnable` | None | None (`void`) | `CompletableFuture<Void>` |',
    ].join('\n'),
    codeSnippet: `CompletableFuture<Void> pipeline = CompletableFuture
    .supplyAsync(() -> "  alice@example.com  ")
    .thenApply(String::trim)                        // Function: String -> String
    .thenApply(String::toLowerCase)                 // Function: String -> String
    .thenAccept(email -> System.out.println("Sent welcome to: " + email)) // Consumer: String -> void
    .thenRun(() -> System.out.println("Audit log recorded!"));            // Runnable: () -> void

pipeline.join();
// Output:
// Sent welcome to: alice@example.com
// Audit log recorded!`,
    rubric: [
      'Maps thenApply->Function, thenAccept->Consumer, thenRun->Runnable',
      'States return types CompletableFuture<R> vs CompletableFuture<Void>',
    ],
  }),
  q({
    questionId: 'CON-CFP-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between thenApply() and thenCompose()?',
    hint: 'Same relationship as **Stream `map()` vs `flatMap()`**! Use **`thenApply()`** for synchronous transforms (`T -> U`) and **`thenCompose()`** for **dependent async calls** (`T -> CompletableFuture<U>`) to avoid nested `CompletableFuture<CompletableFuture<U>>`!',
    mentalModel:
      'Think of **`thenApply()` = `map()`** and **`thenCompose()` = `flatMap()`**:\n- If your function returns a **plain value** (e.g., `user -> user.name()`), use **`thenApply()`**.\n- If your function returns **another `CompletableFuture`** (e.g., `user -> fetchOrdersAsync(user.id())`), using `thenApply()` accidentally wraps it into a messy **`CompletableFuture<CompletableFuture<Orders>>`**! Use **`thenCompose()`** to **flatten** it cleanly into a single **`CompletableFuture<Orders>`**.',
    answerMarkdown: [
      '- **`thenApply(T -> U)`:** Synchronous transformation (like `Stream.map`). Returns `CompletableFuture<U>`.',
      '- **`thenCompose(T -> CompletableFuture<U>)`:** Chains a **dependent asynchronous** stage and **flattens** the result (like `Stream.flatMap`). Returns `CompletableFuture<U>` instead of `CompletableFuture<CompletableFuture<U>>`.',
    ].join('\n'),
    codeSnippet: `// WITHOUT thenCompose (wrong!): produces nested CompletableFuture<CompletableFuture<List<Order>>>!
CompletableFuture<CompletableFuture<List<String>>> nested =
    fetchUserAsync(42).thenApply(user -> fetchOrdersAsync(user.id()));

// WITH thenCompose (right!): flattened CompletableFuture<List<String>>!
CompletableFuture<List<String>> orders =
    fetchUserAsync(42).thenCompose(user -> fetchOrdersAsync(user.id()));

// Helper stubs:
static CompletableFuture<User> fetchUserAsync(int id) {
    return CompletableFuture.supplyAsync(() -> new User(id, "Alice"));
}
static CompletableFuture<List<String>> fetchOrdersAsync(int userId) {
    return CompletableFuture.supplyAsync(() -> List.of("ORD-1", "ORD-2"));
}`,
    rubric: [
      'Analogizes thenApply/thenCompose to map/flatMap',
      'Shows nested CompletableFuture<CompletableFuture<U>> pitfall',
      'Uses thenCompose for dependent async calls',
    ],
  }),
  q({
    questionId: 'CON-CFP-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between thenCombine() and thenCompose()?',
    hint: '**`thenCompose()`** = **sequential/dependent** (`A`, then `B` needs `A`’s result). **`thenCombine()`** = **parallel/independent** (`A` and `B` run at the same time, then merge both results with a `BiFunction`)!',
    mentalModel:
      'One crisp rule separates them forever:\n- **Dependent (Step 2 needs Step 1’s output) → `thenCompose()`:** *"First fetch the `User`, **then** use `user.id()` to fetch their `Orders`."*\n- **Independent (Both can run simultaneously!) → `thenCombine()`:** *"Fetch `Price` and fetch `Discount` **in parallel**, and once **both** finish, compute `price - discount`!"*\n\nIf you accidentally use `thenCompose()` for independent calls, you throw away concurrency and double your latency (`T1 + T2` instead of `max(T1, T2)`)!',
    answerMarkdown: [
      '- **`thenCompose()` (Sequential dependency):** Stage 2 **starts only after** Stage 1 completes, because it takes Stage 1’s result. Total latency ≈ `T1 + T2`.',
      '- **`thenCombine()` (Parallel fan-in):** Two **independent** `CompletableFuture`s execute concurrently; a `BiFunction<T, U, R>` merges their results once **both** complete. Total latency ≈ `max(T1, T2)`.',
    ].join('\n'),
    codeSnippet: `// DEPENDENT (serial): orders needs user.id() -> thenCompose()
CompletableFuture<List<String>> orders = fetchUserAsync(42)
    .thenCompose(user -> fetchOrdersAsync(user.id())); // T = T_user + T_orders

// INDEPENDENT (parallel): price & discount run simultaneously -> thenCombine()
CompletableFuture<Double> priceFuture = CompletableFuture.supplyAsync(() -> 100.0);    // 200ms
CompletableFuture<Double> discountFuture = CompletableFuture.supplyAsync(() -> 15.0); // 200ms

CompletableFuture<Double> finalPrice = priceFuture.thenCombine(
    discountFuture,
    (price, discount) -> price - discount // Runs once BOTH complete -> ~200ms total!
);
System.out.println("Final price: $" + finalPrice.join()); // Final price: $85.0`,
    rubric: [
      'Distinguishes dependent/sequential (thenCompose) vs independent/parallel (thenCombine)',
      'Mentions latency difference T1+T2 vs max(T1,T2)',
      'Notes thenCombine uses a BiFunction',
    ],
  }),
  q({
    questionId: 'CON-CFP-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between thenApply() and thenApplyAsync()?',
    hint: '**`thenApply()`** runs on the **completing thread** (or the **caller thread** if already done — zero context switch!). **`thenApplyAsync()`** **always submits a fresh task** to the `Executor` (default `ForkJoinPool.commonPool()` or your custom pool).',
    mentalModel:
      'Think of it like passing a baton in a relay race:\n- **`thenApply()`:** The **same runner** who finished Stage 1 immediately runs Stage 2 (and if Stage 1 was *already* finished when you attached `thenApply()`, the **calling thread** runs it right now!). Great for fast, cheap in-memory transforms.\n- **`thenApplyAsync(fn, executor)`:** Hands the work off to a **thread pool queue** as a brand-new task. Use this when Stage 2 is **heavy/blocking** or when you need to **switch thread pools** (e.g., move from an I/O pool to a CPU pool, or avoid blocking the completing thread).',
    answerMarkdown: [
      '- **`thenApply(fn)`:** Executes on the **thread that completed the previous stage**, or on the **calling thread** if the previous stage is already complete. Lower overhead (no scheduling/queueing).',
      '- **`thenApplyAsync(fn)`:** Always schedules execution asynchronously on `ForkJoinPool.commonPool()`.',
      '- **`thenApplyAsync(fn, customExecutor)`:** Always schedules on your **specified `Executor`** — best practice in production for blocking I/O or pool isolation.',
    ].join('\n'),
    codeSnippet: `ExecutorService ioPool = Executors.newFixedThreadPool(4);
ExecutorService cpuPool = Executors.newFixedThreadPool(2);

CompletableFuture<String> cf = CompletableFuture
    .supplyAsync(() -> {
        System.out.println("1. fetch on: " + Thread.currentThread().getName());
        return "raw-payload";
    }, ioPool)
    .thenApply(raw -> {
        // Usually SAME thread (ioPool-thread-1) — zero extra handoff overhead!
        System.out.println("2. light transform on: " + Thread.currentThread().getName());
        return raw.toUpperCase();
    })
    .thenApplyAsync(upper -> {
        // Guaranteed hop to cpuPool!
        System.out.println("3. heavy parse on: " + Thread.currentThread().getName());
        return "PARSED:" + upper;
    }, cpuPool);`,
    rubric: [
      'Explains thenApply runs on completing thread or caller if already done',
      'Explains thenApplyAsync always dispatches to ForkJoinPool.commonPool() or custom executor',
      'Gives practical guidance on when to switch pools',
    ],
  }),
  q({
    questionId: 'CON-CFP-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between supplyAsync() and runAsync()?',
    hint: '**`supplyAsync(Supplier<U>)`** **returns a value** (`CompletableFuture<U>`). **`runAsync(Runnable)`** returns **nothing** (`CompletableFuture<Void>`).',
    mentalModel:
      'These are the two static factory methods to *start* a `CompletableFuture` pipeline:\n- **`supplyAsync(Supplier<T> [, Executor])`:** Use when the async job **produces a result** (e.g., fetch a user, compute a price) → returns `CompletableFuture<T>`.\n- **`runAsync(Runnable [, Executor])`:** Use for **fire-and-forget side effects** that don’t return a value (e.g., write an audit log, flush cache, send notification) → returns `CompletableFuture<Void>`.',
    answerMarkdown: [
      '- **`supplyAsync(Supplier<U>)`:** Returns **`CompletableFuture<U>`** with the computed value (accepts optional custom `Executor`).',
      '- **`runAsync(Runnable)`:** Returns **`CompletableFuture<Void>`** (resolves to `null` on completion; accepts optional custom `Executor`).',
      '- **Note:** Neither `Supplier` nor `Runnable` allows checked exceptions directly — wrap checked exceptions into unchecked ones if needed.',
    ].join('\n'),
    codeSnippet: `// supplyAsync: returns a value (CompletableFuture<Integer>)
CompletableFuture<Integer> totalFuture = CompletableFuture.supplyAsync(
    () -> 25 + 17,
    ioPool
);

// runAsync: side effect only, no return value (CompletableFuture<Void>)
CompletableFuture<Void> auditFuture = CompletableFuture.runAsync(
    () -> System.out.println("Audit saved!"),
    ioPool
);

System.out.println("Total = " + totalFuture.join()); // 42
System.out.println("Audit = " + auditFuture.join()); // null`,
    rubric: [
      'Maps supplyAsync->Supplier->CompletableFuture<U>',
      'Maps runAsync->Runnable->CompletableFuture<Void>',
      'Mentions optional custom Executor overload',
    ],
  }),
  q({
    questionId: 'CON-CFP-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Which thread executes a non-async continuation such as thenApply()?',
    hint: '**Two cases:** (1) If the previous stage is **NOT done yet**, whichever thread **completes it**. (2) If the previous stage is **ALREADY complete**, the **calling thread** registering `thenApply()` executes it immediately!',
    mentalModel:
      'Interviewers *love* testing whether you know **both** cases for non-async continuations (`thenApply`, `thenAccept`, `thenRun`):\n- **Case A (Previous stage still running):** The continuation is pushed onto the future’s internal completion stack. Whichever thread eventually finishes Stage 1 (`complete(...)`) **immediately runs `thenApply()`** right after.\n- **Case B (Previous stage ALREADY finished):** There’s no completing thread left to wait for — so **the thread that calls `thenApply()`** executes it **synchronously right then and there**! (That can even be the `main` thread if `supplyAsync` finished before `thenApply` was chained!)',
    answerMarkdown: [
      '- **Previous stage still running:** Executed by the **thread that completes the previous stage** (e.g., the worker thread running `supplyAsync`).',
      '- **Previous stage already completed:** Executed **synchronously on the calling thread** that invokes `thenApply()`.',
      '- **To guarantee off-thread execution:** Use `thenApplyAsync(fn, executor)`.',
    ].join('\n'),
    codeSnippet: `// Case A: Stage 1 is slow -> worker thread runs thenApply()
CompletableFuture.supplyAsync(() -> { sleep(100); return "A"; })
    .thenApply(s -> s + " on " + Thread.currentThread().getName()) // ForkJoinPool.commonPool-worker-1
    .thenAccept(System.out::println);

// Case B: Stage 1 is ALREADY completed -> calling thread (main) runs thenApply()!
CompletableFuture<String> alreadyDone = CompletableFuture.completedFuture("B");
alreadyDone
    .thenApply(s -> s + " on " + Thread.currentThread().getName()) // main!
    .thenAccept(System.out::println);`,
    rubric: [
      'States completing thread case when previous stage is still running',
      'States calling thread case when previous stage is already complete',
      'Mentions *Async(fn, executor) to force specific pool execution',
    ],
  }),
  q({
    questionId: 'CON-CFP-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which thread pool is used by default for asynchronous CompletableFuture operations?',
    hint: '**`ForkJoinPool.commonPool()`** — with **daemon** threads sized to **`availableProcessors() - 1`** (minimum 1)! That’s why **you must pass a custom `Executor` for blocking I/O**!',
    mentalModel:
      'When you omit the `Executor` argument on `supplyAsync()`, `runAsync()`, or `*Async()`, `CompletableFuture` uses the JVM-wide shared **`ForkJoinPool.commonPool()`**. Two huge gotchas to call out in interviews:\n1. **Tiny & shared:** Default parallelism is **`Runtime.getRuntime().availableProcessors() - 1`**, shared across parallel streams and *every* unconfigured `CompletableFuture` in the app. Blocking I/O (DB/HTTP) inside it **starves the entire JVM**!\n2. **Daemon threads:** Common pool workers are **daemon threads** — if `main()` exits without calling `.join()`/`.get()`, the JVM terminates immediately and silently kills in-flight tasks!',
    answerMarkdown: [
      '- Default pool: **`ForkJoinPool.commonPool()`** (shared across the entire JVM, including parallel streams).',
      '- **Default size:** `availableProcessors() - 1` (minimum 1; on 1-core machines, a new thread per task is used).',
      '- **Daemon threads:** JVM won’t wait for common pool tasks to finish when `main()` exits.',
      '- **Best practice:** Always pass a **dedicated custom `Executor`** (or Java 21 virtual thread executor) for **blocking I/O** tasks.',
    ].join('\n'),
    codeSnippet: `// WITHOUT custom executor: uses shared daemon ForkJoinPool.commonPool()!
// Sizing = availableProcessors() - 1 (meant for CPU work, NOT blocking HTTP/DB I/O!).
CompletableFuture<String> risky = CompletableFuture.supplyAsync(() -> callSlowHttpApi());

// WITH custom I/O executor: isolated pool, named threads, safe for blocking I/O!
ExecutorService ioPool = Executors.newFixedThreadPool(
    32,
    r -> new Thread(r, "http-io-worker")
);
CompletableFuture<String> safe = CompletableFuture.supplyAsync(() -> callSlowHttpApi(), ioPool);
// (On Java 21+, Executors.newVirtualThreadPerTaskExecutor() is even better for I/O!)`,
    rubric: [
      'Names ForkJoinPool.commonPool()',
      'Notes size = availableProcessors() - 1 and daemon thread behavior',
      'Explains why custom Executor is required for blocking I/O',
    ],
  }),
  q({
    questionId: 'CON-CFP-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does CompletableFuture.allOf() work, and how do you collect results from multiple futures?',
    hint: '`allOf(f1, f2, f3)` returns **`CompletableFuture<Void>`** (NOT `List<T>`!). Chain **`thenApply(v -> futures.stream().map(CompletableFuture::join).toList())`** to gather all typed results **without blocking prematurely**!',
    mentalModel:
      'One quirk catches almost everyone the first time: **`CompletableFuture.allOf(f1, f2, f3)` returns `CompletableFuture<Void>`** — it doesn’t return the results directly because the input futures might have different types! The clean, non-blocking pattern is: pass your `CompletableFuture`s to `allOf(...)`, then inside **`.thenApply(v -> ...)`**, call **`.join()`** on each individual future. Because `allOf()` guarantees **every single one is already complete**, those `.join()` calls return **instantaneously with zero blocking**!',
    answerMarkdown: [
      '- **`allOf(CompletableFuture<?>... cfs)`** completes only when **ALL** provided futures complete (or **exceptionally** if *any* one fails — though it still waits for the others to finish!).',
      '- **Return type:** `CompletableFuture<Void>` (no merged values directly).',
      '- **Collecting results cleanly:** Chain `.thenApply(v -> list.stream().map(CompletableFuture::join).toList())` — `.join()` does not block because `allOf` already finished.',
    ].join('\n'),
    codeSnippet: `List<CompletableFuture<String>> futures = List.of(
    CompletableFuture.supplyAsync(() -> "user-data", ioPool),
    CompletableFuture.supplyAsync(() -> "order-data", ioPool),
    CompletableFuture.supplyAsync(() -> "inventory-data", ioPool)
);

// Non-blocking fan-in: collect all results once ALL 3 finish
CompletableFuture<List<String>> allResults = CompletableFuture
    .allOf(futures.toArray(new CompletableFuture[0]))
    .thenApply(ignored -> futures.stream()
        .map(CompletableFuture::join) // Instant! Already completed by allOf
        .toList());

System.out.println(allResults.join());
// Output: [user-data, order-data, inventory-data]`,
    rubric: [
      'Notes allOf returns CompletableFuture<Void>',
      'Shows non-blocking thenApply + join() collection pattern',
      'Notes behavior when one future fails (allOf still waits, then completes exceptionally)',
    ],
  }),
  q({
    questionId: 'CON-CFP-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does CompletableFuture.anyOf() differ from allOf()?',
    hint: '**`allOf()`** waits for **ALL** futures and returns **`CompletableFuture<Void>`**. **`anyOf()`** completes as soon as the **FIRST** future finishes (success *or* failure!) and returns **`CompletableFuture<Object>`** with that winner’s result.',
    mentalModel:
      'Think of querying 3 redundant cache/geo replicas:\n- **`allOf()` (AND gate):** Waits until **every single** future finishes → returns `CompletableFuture<Void>`.\n- **`anyOf()` (OR gate):** Races all futures and completes with the **very first one to finish** — **even if that first one failed with an exception!** — returning `CompletableFuture<Object>`. Note that `anyOf()` does **NOT** automatically cancel the losing slower futures; if you want to save resources, cancel them explicitly afterward.',
    answerMarkdown: [
      '| Feature | `allOf(...)` | `anyOf(...)` |',
      '| --- | --- | --- |',
      '| **Completes when** | **ALL** futures complete | **FIRST** future completes (result or exception) |',
      '| **Return type** | `CompletableFuture<Void>` | `CompletableFuture<Object>` |',
      '| **Use case** | Aggregate dashboard from N services | Hedged requests / fastest mirror wins |',
      '| **Loser cancellation** | N/A | Does **not** auto-cancel remaining futures |',
    ].join('\n'),
    codeSnippet: `CompletableFuture<Object> fastest = CompletableFuture.anyOf(
    CompletableFuture.supplyAsync(() -> { sleep(300); return "US-East"; }, ioPool),
    CompletableFuture.supplyAsync(() -> { sleep(80);  return "EU-West"; }, ioPool),
    CompletableFuture.supplyAsync(() -> { sleep(200); return "AP-South"; }, ioPool)
);

// Resolves in ~80ms with the FIRST completed future ("EU-West")!
// Note: anyOf() is first-COMPLETION-wins (if a future fails first, anyOf fails too!),
//       and it does NOT automatically cancel the slower losing futures!
System.out.println("Winner: " + fastest.join()); // prints: Winner: EU-West`,
    rubric: [
      'Contrasts all vs first completion',
      'Contrasts CompletableFuture<Void> vs CompletableFuture<Object>',
      'Notes anyOf completes exceptionally if the first future fails and does not auto-cancel losers',
    ],
  }),
  q({
    questionId: 'CON-CFP-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to fetch user details and then use the returned user ID to fetch order details asynchronously. How would you implement this pipeline using CompletableFuture?',
    hint: 'Use **`supplyAsync()`** to fetch the user → **`thenCompose()`** to kick off the dependent `fetchOrdersAsync(user.id())` → **`orTimeout()`** + **`exceptionally()`** for resilience!',
    mentalModel:
      'Because fetching orders **depends on `user.id()`**, this is a textbook **`thenCompose()`** pipeline — *not* `thenApply()` (which would nest `CompletableFuture<CompletableFuture<List<Order>>>`) and *not* calling `.join()` inside `thenApply()` (which would block a worker thread!). Wrap it with a custom I/O `Executor`, add `.orTimeout(...)` (Java 9+), and attach `.exceptionally(...)` so downstream failures degrade gracefully.',
    answerMarkdown: [
      '- Use **`supplyAsync(..., ioPool)`** for step 1 (`fetchUser`).',
      '- Use **`thenCompose(...)`** for step 2 (`fetchOrders(user.id())`) so the result stays flat (`CompletableFuture<List<Order>>`).',
      '- Never call `.get()`/`.join()` inside `thenApply()` — that wastes a worker thread!',
      '- Add **`orTimeout()`** and **`exceptionally()`** for production resilience.',
    ].join('\n'),
    codeSnippet: `// Complete pipeline: supplyAsync -> thenCompose (dependent!) -> orTimeout -> fallback!
CompletableFuture<UserOrdersResponse> response = CompletableFuture
    .supplyAsync(() -> userClient.getUser(userId), ioPool)
    .thenCompose(user ->
        CompletableFuture.supplyAsync(
            () -> orderClient.getOrdersByUserId(user.id()),
            ioPool
        ).thenApply(orders -> new UserOrdersResponse(user, orders))
    )
    .orTimeout(3, TimeUnit.SECONDS) // Java 9+: never hang forever!
    .exceptionally(ex -> UserOrdersResponse.empty(userId, ex.getMessage()));`,
    rubric: [
      'Uses thenCompose instead of nested thenApply or blocking join()',
      'Passes custom I/O executor',
      'Adds timeout/error handling',
    ],
  }),
  q({
    questionId: 'CON-CFP-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to call three independent microservices simultaneously and combine their results into a single response. Which CompletableFuture methods would you use?',
    hint: 'Kick off all 3 with **`supplyAsync(..., ioPool)`** right away (so they run **in parallel**!), then wait with **`CompletableFuture.allOf(f1, f2, f3)`** (or chain two **`thenCombine()`** calls) and assemble your DTO in **`thenApply()`**!',
    mentalModel:
      'For **3 independent microservice calls** (say Profile, Orders, and Recommendations), fire all three futures *before* waiting on any of them so total latency is **`max(T1, T2, T3)`** instead of `T1 + T2 + T3`!\n- **`allOf(profileF, ordersF, recsF)`** scales cleanly to **N services** (3, 5, 10…) and keeps code readable — just chain `.thenApply(v -> new Dashboard(profileF.join(), ordersF.join(), recsF.join()))`.\n- **Bonus resilience tip:** Attach per-call **`.exceptionally(...)`** fallbacks if one non-critical service (like Recommendations) is optional, so a partial outage doesn’t fail the whole dashboard!',
    answerMarkdown: [
      '- Start all 3 calls concurrently with **`supplyAsync(..., ioPool)`**.',
      '- Combine with **`CompletableFuture.allOf(f1, f2, f3).thenApply(...)`** (cleanest for 3+ calls) — or nested `thenCombine()`.',
      '- Attach **per-future fallbacks** (`exceptionally()` / `completeOnTimeout()`) for optional dependencies.',
    ].join('\n'),
    codeSnippet: `CompletableFuture<Profile> profileF = CompletableFuture
    .supplyAsync(() -> profileClient.fetch(userId), ioPool)
    .orTimeout(2, TimeUnit.SECONDS);

CompletableFuture<List<Order>> ordersF = CompletableFuture
    .supplyAsync(() -> orderClient.fetch(userId), ioPool)
    .orTimeout(2, TimeUnit.SECONDS);

// Optional service: degrade gracefully to empty list instead of failing whole page!
CompletableFuture<List<Item>> recsF = CompletableFuture
    .supplyAsync(() -> recClient.fetch(userId), ioPool)
    .completeOnTimeout(List.of(), 1, TimeUnit.SECONDS)
    .exceptionally(ex -> List.of());

CompletableFuture<Dashboard> dashboardF = CompletableFuture
    .allOf(profileF, ordersF, recsF)
    .thenApply(ignored -> new Dashboard(
        profileF.join(),
        ordersF.join(),
        recsF.join()
    )); // Total latency ≈ max(profile, orders, recs)!`,
    rubric: [
      'Launches all 3 futures concurrently before awaiting',
      'Uses allOf + thenApply + join() (or thenCombine)',
      'Mentions per-service timeout/fallback for partial degradation',
    ],
  }),
  q({
    questionId: 'CON-CFP-013',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application performs multiple asynchronous operations, but some operations depend on the results of previous operations. How would you design an efficient asynchronous pipeline without blocking threads?',
    hint: 'Model it as a **DAG (Directed Acyclic Graph)**: **fan out independent branches** (`supplyAsync` / `thenCombine` / `allOf`), **chain dependent steps** (`thenCompose`), **never call `.get()`/`.join()` mid-pipeline**, and **isolate pools** (CPU vs I/O)!',
    mentalModel:
      'Picture the workflow as a **dependency graph (DAG)**:\n1. **Start independent roots in parallel** (`fetchUser`, `fetchFeatureFlags`).\n2. **Branch dependent work with `thenCompose()`** as soon as its specific prerequisite finishes (don’t wait for unrelated branches!).\n3. **Merge converging branches with `thenCombine()` or `allOf()`**.\n4. **Keep it truly non-blocking:** **Zero** `.get()`/`.join()` calls inside intermediate lambdas (which risk thread-pool starvation deadlocks!).\n5. **Isolate executors** (I/O pool vs CPU pool) and apply **`.orTimeout()`** + **`.handle()`/`exceptionally()`** at the right granularity.',
    answerMarkdown: [
      '- **Model as a DAG:** Run independent stages in parallel; chain dependent stages with **`thenCompose()`**.',
      '- **Join branches cleanly:** Use **`thenCombine()`** (2 branches) or **`allOf()`** (N branches).',
      '- **Zero intermediate blocking:** Never call `.join()`/`.get()` inside a pipeline stage (prevents pool exhaustion/deadlock).',
      '- **Dedicated executors:** Pass separate I/O vs CPU pools so slow I/O never stalls fast compute.',
    ].join('\n'),
    codeSnippet: `// Real-world DAG:
//   fetchUser ──> fetchOrders ─┐
//             └─> fetchWallet ─┼─> thenCombine ──> buildCheckout
//   fetchPromos ───────────────┘  (runs in parallel from t=0!)

CompletableFuture<User> userF = CompletableFuture.supplyAsync(() -> fetchUser(id), ioPool);
CompletableFuture<List<Promo>> promosF = CompletableFuture.supplyAsync(() -> fetchPromos(), ioPool);

CompletableFuture<List<Order>> ordersF = userF.thenCompose(
    u -> CompletableFuture.supplyAsync(() -> fetchOrders(u.id()), ioPool)
);
CompletableFuture<Wallet> walletF = userF.thenCompose(
    u -> CompletableFuture.supplyAsync(() -> fetchWallet(u.id()), ioPool)
);

CompletableFuture<CheckoutView> checkoutF = CompletableFuture
    .allOf(ordersF, walletF, promosF)
    .thenApplyAsync(v -> new CheckoutView(
        ordersF.join(), walletF.join(), promosF.join()
    ), cpuPool); // Non-blocking all the way!`,
    rubric: [
      'Structures independent calls in parallel and dependent ones via thenCompose',
      'Avoids intermediate blocking get()/join()',
      'Separates I/O and CPU executors and handles timeouts',
    ],
  }),
  q({
    questionId: 'CON-CFP-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You use thenApply() after supplyAsync(), but both operations appear to execute on the same thread. Is this expected? Explain.',
    hint: '**Yes — completely expected!** Non-async **`thenApply()`** reuses the **completing thread** to avoid unnecessary thread context switching and queue overhead.',
    mentalModel:
      'Yes, that’s **intentional optimization** inside `CompletableFuture`! When `supplyAsync()` finishes on `worker-1`, `thenApply()` is already attached to its completion stack, so `worker-1` immediately runs the `thenApply()` lambda — **saving a thread hop, queue lock, and CPU cache miss**. If you *want* it to run on a different thread/pool (for example, switching from an I/O pool to a CPU pool), switch to **`thenApplyAsync(fn, targetExecutor)`**.',
    answerMarkdown: [
      '- **Yes, completely expected.** Non-async continuations (`thenApply`, `thenAccept`, `thenRun`) execute on the **thread that completes the previous stage** (or the calling thread if already complete).',
      '- **Why?** Avoids unnecessary context switching and task scheduling overhead for short transforms.',
      '- **Need a different thread/pool?** Use **`thenApplyAsync(fn, customExecutor)`**.',
    ].join('\n'),
    codeSnippet: `CompletableFuture.supplyAsync(() -> {
    System.out.println("1. supplyAsync ran on: " + Thread.currentThread().getName());
    return 10;
}, ioPool).thenApply(n -> {
    // Non-async thenApply() reuses the completing thread (zero handoff overhead!):
    System.out.println("2. thenApply ran on:   " + Thread.currentThread().getName());
    return n * 2;
}).join();
// Expected output:
//   1. supplyAsync ran on: pool-1-thread-1
//   2. thenApply ran on:   pool-1-thread-1  (SAME thread!)`,
    rubric: [
      'Confirms this is expected and intentional',
      'Explains performance benefit (no context switch/queue overhead)',
      'Notes thenApplyAsync(fn, executor) to force another thread/pool',
    ],
  }),
  q({
    questionId: 'CON-CFP-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to execute multiple independent tasks concurrently and continue processing as soon as the first task completes. How would you implement this using CompletableFuture?',
    hint: 'Use **`CompletableFuture.anyOf(f1, f2, ...)`** — and **proactively cancel losing futures** (plus beware that if the *fastest* task **fails**, `anyOf()` completes exceptionally)!',
    mentalModel:
      'Launch all independent tasks concurrently with `supplyAsync(..., ioPool)`, then pass them to **`CompletableFuture.anyOf(...)`**. As soon as **any one** finishes, `anyOf()` resolves with its value (typed as `Object`) and your downstream `.thenApply(...)` / `.thenAccept(...)` runs immediately! Two senior-level touches:\n1. **Cancel the losers** inside `whenComplete` so slow redundant calls don’t keep wasting CPU/connections.\n2. **Handle first-to-fail:** If Mirror 1 immediately throws `500`, `anyOf()` returns that exception even if Mirror 2 would succeed 20ms later — use a custom wrapper or Java 21 `StructuredTaskScope.ShutdownOnSuccess` if you specifically want **“first SUCCESS wins”**!',
    answerMarkdown: [
      '- Start all independent tasks with **`supplyAsync(..., ioPool)`**.',
      '- Race them with **`CompletableFuture.anyOf(f1, f2, f3)`** → proceeds as soon as the **first completes**.',
      '- **Caveat 1:** Losers are **not** cancelled automatically — call `f.cancel(true)` in cleanup if desired.',
      '- **Caveat 2:** If the fastest task **throws an exception**, `anyOf()` completes exceptionally (it is *first-completion-wins*, not *first-success-wins*).',
    ].join('\n'),
    codeSnippet: `List<CompletableFuture<String>> mirrors = List.of(
    CompletableFuture.supplyAsync(() -> queryMirror("US"), ioPool),
    CompletableFuture.supplyAsync(() -> queryMirror("EU"), ioPool),
    CompletableFuture.supplyAsync(() -> queryMirror("AP"), ioPool)
);

CompletableFuture<String> firstResult = CompletableFuture
    .anyOf(mirrors.toArray(new CompletableFuture[0]))
    .thenApply(String.class::cast)
    .whenComplete((winner, ex) -> {
        // Free up losing tasks that haven't finished yet:
        for (CompletableFuture<String> f : mirrors) {
            if (!f.isDone()) f.cancel(true);
        }
    });

System.out.println("First mirror response: " + firstResult.join());`,
    rubric: [
      'Uses CompletableFuture.anyOf correctly',
      'Cancels losing futures to avoid wasted resources',
      'Calls out first-completion vs first-success edge case',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-CFP-016',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the return type of CompletableFuture.allOf(f1, f2, f3) when f1, f2, and f3 are all CompletableFuture<String>?',
    hint: 'Does `allOf` collect the `String` values into a `List<String>` automatically?',
    mentalModel:
      'No! Because `allOf()` accepts heterogeneous `CompletableFuture<?>...`, its return type is always **`CompletableFuture<Void>`**. You collect each value in a chained `.thenApply(v -> ... f1.join(), f2.join(), ...)`.',
    answerMarkdown: '`CompletableFuture.allOf(...)` always returns **`CompletableFuture<Void>`**.',
    options: [
      { id: 'A', text: 'CompletableFuture<List<String>>' },
      { id: 'B', text: 'CompletableFuture<Object[]>' },
      { id: 'C', text: 'CompletableFuture<Void>' },
      { id: 'D', text: 'List<CompletableFuture<String>>' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows allOf return type is CompletableFuture<Void>'],
    tags: ['Concurrency', 'CompletableFuture', 'MCQ'],
  }),
  q({
    questionId: 'CON-CFP-017',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'You pass two futures to CompletableFuture.anyOf(fastFail, slowSuccess). fastFail throws RuntimeException in 10ms; slowSuccess returns "OK" in 100ms. What happens?',
    hint: 'Is `anyOf()` *first-success-wins* or *first-completion-wins*?',
    mentalModel:
      '`CompletableFuture.anyOf()` is **first-COMPLETION-wins** (whether normal value OR exception!). Since `fastFail` finishes first at 10ms, `anyOf()` immediately completes **exceptionally** with that `RuntimeException`!',
    answerMarkdown: '`anyOf()` completes **exceptionally** with `fastFail`’s exception because it resolves on the **first completed** future (success or failure).',
    options: [
      { id: 'A', text: 'It ignores fastFail and returns "OK" after 100ms' },
      { id: 'B', text: 'It completes exceptionally with fastFail’s exception after 10ms' },
      { id: 'C', text: 'It cancels slowSuccess and returns null' },
      { id: 'D', text: 'It waits for both and returns a combined exception' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows anyOf fails fast on first exceptional completion'],
    tags: ['Concurrency', 'CompletableFuture', 'MCQ'],
  }),
  q({
    questionId: 'CON-CFP-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which method flattens a dependent async call (User -> CompletableFuture<List<Order>>) into CompletableFuture<List<Order>>?',
    hint: 'Think: `Stream.flatMap()` equivalent on `CompletableFuture`!',
    mentalModel:
      '**`thenCompose()`** flattens `T -> CompletableFuture<U>` into a single `CompletableFuture<U>`. Using `thenApply()` would wrap it as `CompletableFuture<CompletableFuture<List<Order>>>`.',
    answerMarkdown: '**`thenCompose()`** chains and flattens dependent asynchronous stages.',
    options: [
      { id: 'A', text: 'thenApply()' },
      { id: 'B', text: 'thenCompose()' },
      { id: 'C', text: 'thenAccept()' },
      { id: 'D', text: 'thenRun()' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes thenCompose from thenApply'],
    tags: ['Concurrency', 'CompletableFuture', 'MCQ'],
  }),
  q({
    questionId: 'CON-CFP-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call CompletableFuture.supplyAsync(() -> { sleep(500); return "done"; }).thenAccept(System.out::println); at the end of main() without calling join() or get()?',
    hint: 'Are `ForkJoinPool.commonPool()` worker threads **user** threads or **daemon** threads?',
    mentalModel:
      '`ForkJoinPool.commonPool()` uses **daemon threads**. When `main()` (the only non-daemon thread) returns immediately, the **JVM shuts down right away** before the 500ms sleep finishes — so `"done"` is **never printed**!',
    answerMarkdown: 'Because `ForkJoinPool.commonPool()` uses **daemon threads**, the JVM exits immediately when `main()` ends and `"done"` is usually **never printed**.',
    options: [
      { id: 'A', text: 'The JVM automatically waits 500ms and prints "done"' },
      { id: 'B', text: 'Throws IllegalStateException on JVM shutdown' },
      { id: 'C', text: 'The JVM exits immediately because commonPool threads are daemon threads' },
      { id: 'D', text: 'supplyAsync runs synchronously on the main thread' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows ForkJoinPool.commonPool() uses daemon threads'],
    tags: ['Concurrency', 'CompletableFuture', 'Daemon', 'MCQ'],
  }),
];
