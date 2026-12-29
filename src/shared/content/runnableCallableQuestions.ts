import type { Question } from '../types.js';

const TS = '2026-12-29T17:30:00.000Z';
const BATCH = 'CON-RCE-24';
const CONCEPT = 'concurrency.executor-framework.runnable-vs-callable-and-execute-vs-submit';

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
    tags: ['Concurrency', 'Runnable', 'Callable', 'execute vs submit'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const RUNNABLE_CALLABLE_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-RCE-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Runnable and Callable in Java?',
    hint: 'Compare **Package**, **Method**, **Return type**, **Checked exceptions**, **Direct `new Thread(...)` support**, and **`Future` integration**!',
    mentalModel:
      'Think of **`Runnable`** as a **fire-and-forget chore** (“send this email — don’t tell me anything back, and handle your own errors!”) and **`Callable<V>`** as a **contracted calculation** (“compute this total — return me the `V` result, or pass back any checked `Exception` cleanly via `Future<V>`!”). Both are `@FunctionalInterface`s, so both work seamlessly with Java 8 lambdas!',
    answerMarkdown: [
      '| Aspect | `Runnable` | `Callable<V>` |',
      '|---|---|---|',
      '| **Package / Version** | `java.lang` (Java 1.0) | `java.util.concurrent` (Java 5) |',
      '| **Abstract method** | `void run()` | `V call() throws Exception` |',
      '| **Returns a result?** | **No** (`void`) | **Yes** (`V`) |',
      '| **Throws checked exceptions?** | **No** (must catch internally) | **Yes** (`throws Exception`) |',
      '| **Works with `new Thread(...)`?** | **Yes** | **No** (wrap in `FutureTask<V>` or use `ExecutorService`) |',
      '| **Works with `Executor.execute()`?** | **Yes** | **No** (use `submit()`) |',
    ].join('\n'),
    codeSnippet: `// Runnable: no return value, cannot throw checked exceptions
Runnable logTask = () -> System.out.println("Audit log written!");

// Callable<V>: returns a typed result AND can throw checked exceptions!
Callable<Integer> sumTask = () -> {
    return 20 + 22; // Returns Integer 42
};

try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    pool.execute(logTask);
    Future<Integer> future = pool.submit(sumTask);
    System.out.println("Result: " + future.get()); // 42
}`,
    rubric: ['Covers package, method signature, return value, checked exceptions, and Thread/Executor compatibility'],
    tags: ['Runnable', 'Callable', 'Comparison'],
  }),
  q({
    questionId: 'CON-RCE-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why was Callable introduced when Runnable already exists?',
    hint: 'To fix **`Runnable`’s two big limitations**: **(1) cannot return a computed result** (without awkward shared mutable fields!) and **(2) cannot throw checked exceptions** like `IOException` or `SQLException`!',
    mentalModel:
      'In Java 1.0–1.4, if you wanted a background thread to query a DB or compute a result, you had to create a **shared mutable field**, synchronize/join carefully, and wrap every `SQLException`/`IOException` inside a `RuntimeException` just to satisfy `void run()`! Java 5 introduced **`Callable<V>`** (paired with **`Future<V>`** and **`ExecutorService`**) so async tasks can **cleanly return typed values AND propagate checked exceptions** directly to the caller!',
    answerMarkdown: [
      '`Runnable` had **two major design limitations**:',
      '1. **No return value:** Callers had to rely on shared mutable variables + `join()` / locks just to retrieve results.',
      '2. **No checked exceptions:** `run()` cannot declare `throws Exception`, forcing ugly `try/catch` wrapping for `IOException`/`SQLException`.',
      '- `Callable<V>` + `Future<V>` solved both cleanly while keeping type safety!',
    ].join('\n'),
    codeSnippet: `// WITHOUT Callable (awkward shared mutable array + manual try/catch wrapping!):
final String[] holder = new String[1];
Thread t = new Thread(() -> {
    try {
        holder[0] = fetchFromApi();
    } catch (IOException e) {
        throw new UncheckedIOException(e); // Runnable CANNOT throw checked IOException!
    }
});
t.start();
t.join();

// WITH Callable + Future (clean, typed, propagates IOException in ExecutionException!):
Future<String> res = pool.submit(() -> fetchFromApi());
String data = res.get(); // Exact String type, zero shared mutable holder!`,
    rubric: ['Identifies return value and checked exception limitations of Runnable'],
    tags: ['Callable', 'Java 5', 'Design'],
  }),
  q({
    questionId: 'CON-RCE-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a Callable task return a result, and how does it handle exceptions?',
    hint: '**Yes!** `V call() throws Exception` returns **`V`** through **`Future.get()`**. Any exception thrown inside `call()` is **captured inside `Future`** and rethrown wrapped in **`ExecutionException`** when **`future.get()`** is called!',
    mentalModel:
      'Yes! Returning a result is `Callable`’s superpower: **`pool.submit(callable)`** immediately returns a **`Future<V>`** placeholder. When the worker finishes, `future.get()` delivers the **`V`** value! If `call()` throws *any* exception (checked or unchecked — `SQLException`, `IOException`, `RuntimeException`), `FutureTask` **catches and stores it**; the moment the caller invokes **`future.get()`**, it throws **`ExecutionException`**, and calling **`e.getCause()`** gives you the exact original exception!',
    answerMarkdown: [
      '- **Return value:** Returns a generic typed value **`V`**, retrieved via **`future.get()`**.',
      '- **Exception handling:**',
      '  - `call()` declares **`throws Exception`**, so checked exceptions compile directly.',
      '  - Any exception thrown is **captured inside the `Future`** (never crashes the worker thread!).',
      '  - Calling `future.get()` throws **`ExecutionException`** wrapping the original exception (`ex.getCause()`).',
    ].join('\n'),
    codeSnippet: `Callable<String> dbCall = () -> {
    throw new SQLException("DB connection timeout"); // Checked exception allowed!
};

Future<String> future = pool.submit(dbCall);
try {
    String row = future.get();
} catch (ExecutionException ex) {
    Throwable rootCause = ex.getCause(); // Original SQLException!
    System.out.println(rootCause.getClass().getSimpleName() + ": " + rootCause.getMessage());
} catch (InterruptedException ex) {
    Thread.currentThread().interrupt();
}`,
    rubric: ['Explains V return via Future.get() and ExecutionException.getCause()'],
    tags: ['Callable', 'Future', 'Exception Handling'],
  }),
  q({
    questionId: 'CON-RCE-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between the run() method in Runnable and the call() method in Callable?',
    hint: '**`public void run()`** (no return, no checked `throws`) vs **`public V call() throws Exception`** (returns `V`, declares `throws Exception`)!',
    mentalModel:
      'Compare the two exact method signatures side-by-side: `Runnable.run()` is **`void run()`** (cannot return, cannot throw checked exceptions); `Callable.call()` is **`V call() throws Exception`** (returns typed value `V`, can throw checked exceptions directly)!',
    answerMarkdown: [
      '| Aspect | `Runnable.run()` | `Callable.call()` |',
      '|---|---|---|',
      '| **Signature** | `void run()` | `V call() throws Exception` |',
      '| **Return value** | None (`void`) | Generic type `V` |',
      '| **Checked exceptions** | Not allowed | Allowed (`throws Exception`) |',
      '| **Exception on `submit()`** | Captured in `Future<?>` | Captured in `Future<V>` |',
    ].join('\n'),
    codeSnippet: `// Exact JDK functional interface declarations side-by-side:

@FunctionalInterface
public interface Runnable {
    void run();                  // No return value, NO checked exceptions allowed!
}

@FunctionalInterface
public interface Callable<V> {
    V call() throws Exception;   // Returns typed V, CAN throw checked exceptions!
}`,
    rubric: ['States exact signatures of both run() and call()'],
    tags: ['Runnable', 'Callable', 'API'],
  }),
  q({
    questionId: 'CON-RCE-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can Runnable throw checked exceptions directly? How is this different from Callable?',
    hint: '**No!** `Runnable.run()` declares **no `throws` clause**, so checked exceptions must be caught (or wrapped into `RuntimeException`). **`Callable.call()` declares `throws Exception`**, so checked exceptions propagate cleanly!',
    mentalModel:
      '**No** — in Java, an overriding method (or lambda implementing `Runnable`) **cannot throw broader checked exceptions** than the interface declaration! Because `Runnable.run()` has **no `throws` clause**, throwing `IOException` or `SQLException` directly is a **compile-time error**. **`Callable.call()`** declares **`throws Exception`**, letting you write clean code with zero ugly `try/catch` boilerplate — the exception surfaces neatly in `ExecutionException.getCause()` when `future.get()` runs!',
    answerMarkdown: [
      '- **`Runnable`:** **No** — must catch checked exceptions internally or wrap in an unchecked exception (e.g., `UncheckedIOException` / `RuntimeException`).',
      '- **`Callable<V>`:** **Yes** — `call()` declares `throws Exception`, so checked exceptions are thrown directly and delivered via `ExecutionException` on `future.get()`.',
    ].join('\n'),
    codeSnippet: `// Runnable: compile error if IOException isn't caught!
Runnable r = () -> {
    try {
        Files.readString(Path.of("data.txt"));
    } catch (IOException e) {
        throw new UncheckedIOException(e); // Must wrap!
    }
};

// Callable: clean! Checked IOException propagates straight out to Future.get()!
Callable<String> c = () -> Files.readString(Path.of("data.txt"));`,
    rubric: ['Explains overriding throws restriction on Runnable vs Callable'],
    tags: ['Runnable', 'Callable', 'Checked Exception'],
  }),
  q({
    questionId: 'CON-RCE-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between execute() and submit() methods in ExecutorService?',
    hint: '**`execute(Runnable)`** = `void`, `Runnable` only, uncaught exception hits **`UncaughtExceptionHandler`**. **`submit(...)`** = returns **`Future<T>`**, accepts **`Runnable` OR `Callable`**, exception **stored inside `Future`**!',
    mentalModel:
      'I hit the **3 exact distinctions** crisp and fast: **(1) Interface:** `execute()` is declared on `Executor`; `submit()` is declared on `ExecutorService`. **(2) Overloads & return:** `execute(Runnable)` returns `void`; `submit()` has **3 overloads** (`submit(Callable<T>)`, `submit(Runnable)`, `submit(Runnable, T result)`) and always returns **`Future`**. **(3) Exceptions:** `execute()` lets uncaught exceptions bubble to the thread’s `UncaughtExceptionHandler`; `submit()` **silently captures them inside `Future`** until `future.get()` is called!',
    answerMarkdown: [
      '| Aspect | `execute(Runnable)` | `submit(...)` |',
      '|---|---|---|',
      '| **Defined on** | `Executor` | `ExecutorService` |',
      '| **Overloads** | `execute(Runnable)` | `submit(Callable<T>)`, `submit(Runnable)`, `submit(Runnable, T)` |',
      '| **Return type** | `void` | **`Future<T>`** (or `Future<?>`) |',
      '| **Uncaught exception** | Hits `UncaughtExceptionHandler` immediately | **Captured in `Future`** (surfaces only on `.get()`) |',
    ].join('\n'),
    codeSnippet: `// 1. execute(Runnable): fire-and-forget (returns void, uncaught error hits handler!)
pool.execute(() -> System.out.println("Runnable via execute()"));

// 2. submit(Runnable): returns Future<?> (f1.get() returns null)
Future<?> f1 = pool.submit(() -> System.out.println("Runnable via submit()"));

// 3. submit(Runnable, T result): returns Future<T> (f2.get() returns "DONE")
Future<String> f2 = pool.submit(() -> System.out.println("With preset result"), "DONE");

// 4. submit(Callable<T>): returns Future<T> (f3.get() returns 42)
Future<Integer> f3 = pool.submit(() -> 42);`,
    rubric: ['Names all 3 submit() overloads and contrasts exception behavior'],
    tags: ['execute()', 'submit()', 'Comparison'],
  }),
  q({
    questionId: 'CON-RCE-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What does the submit() method return when a Runnable task is submitted?',
    hint: 'Returns **`Future<?>`** — calling **`future.get()`** blocks until completion and returns **`null`** *(or returns the preset `T result` if using **`submit(Runnable, T result)`**!)*',
    mentalModel:
      'There are **two `submit(Runnable)` overloads**! **(1) `pool.submit(runnable)`** returns **`Future<?>`** — you can still use it to **wait for completion (`get()` returns `null`)**, **check status (`isDone()`)**, **cancel (`cancel(true)`)**, or **catch exceptions (`ExecutionException`)**! **(2) `pool.submit(runnable, presetResult)`** returns **`Future<T>`**, returning your exact `presetResult` once the `Runnable` finishes successfully!',
    answerMarkdown: [
      '- **`submit(Runnable task)`:** Returns **`Future<?>`** — `get()` returns **`null`** on normal completion (or throws `ExecutionException` on failure).',
      '- **`submit(Runnable task, T result)`:** Returns **`Future<T>`** — `get()` returns the provided **`result`** on normal completion!',
      '- Both still let you call `isDone()`, `isCancelled()`, and `cancel(true)`.',
    ].join('\n'),
    codeSnippet: `// Overload 1: submit(Runnable) -> Future<?>, get() returns null on completion
Future<?> f1 = pool.submit(() -> System.out.println("Saving audit log..."));
System.out.println("f1 result: " + f1.get()); // prints: null

// Overload 2: submit(Runnable, T preset) -> Future<T>, get() returns preset value!
Future<String> f2 = pool.submit(() -> System.out.println("Exporting CSV..."), "EXPORT_OK");
System.out.println("f2 result: " + f2.get()); // prints: EXPORT_OK

// Both still support isDone(), isCancelled(), cancel(true), and ExecutionException!`,
    rubric: ['Distinguishes Future<?> returning null vs submit(Runnable, T result)'],
    tags: ['submit()', 'Runnable', 'Future'],
  }),
  q({
    questionId: 'CON-RCE-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when an exception occurs inside a task submitted using execute() versus submit()?',
    hint: '**`execute()`:** worker dies, exception goes to **`UncaughtExceptionHandler`** (printed/logged right away!), pool spawns replacement thread. **`submit()`:** `FutureTask` **catches & stores it** — **worker stays alive**, exception **SILENT unless `future.get()` is called!**',
    mentalModel:
      'This is the #1 bug that creates “ghost failures” in Spring Boot apps! With **`execute()`**, the exception escapes the worker thread, triggers `UncaughtExceptionHandler` (default: prints stack trace to stderr!), and the pool spawns a fresh replacement worker. With **`submit()`**, `FutureTask.run()` wraps your task in a `try/catch (Throwable ex)` and **stores `ex` inside the `Future`**! If nobody ever calls `future.get()`, that failure **disappears completely without a single log line!**',
    answerMarkdown: [
      '- **With `execute(Runnable)`:**',
      '  - Uncaught exception propagates to the thread’s **`UncaughtExceptionHandler`** (visible immediately in stderr/logs).',
      '  - Worker thread terminates; pool spawns a replacement worker automatically.',
      '- **With `submit(...)`:**',
      '  - `FutureTask` catches `Throwable` and saves it internally.',
      '  - **Worker thread stays alive** and processes the next task.',
      '  - Exception is **silently ignored unless `future.get()` is called** (which throws `ExecutionException`).',
    ].join('\n'),
    codeSnippet: `// Custom ThreadFactory logs uncaught exceptions from execute() immediately!
ThreadFactory factory = r -> {
    Thread t = new Thread(r, "worker");
    t.setUncaughtExceptionHandler((thr, ex) ->
        System.err.println("Uncaught in " + thr.getName() + ": " + ex.getMessage())
    );
    return t;
};

// With execute(): uncaught error hits handler immediately & pool spawns replacement thread.
// With submit():  error is SWALLOWED inside FutureTask until future.get() is called!
Future<?> f = pool.submit(() -> { throw new RuntimeException("Silent if .get() skipped!"); });
try {
    f.get(); // Throws ExecutionException wrapping RuntimeException!
} catch (ExecutionException e) {
    System.err.println("Caught from submit: " + e.getCause().getMessage());
}`,
    rubric: ['Explains UncaughtExceptionHandler vs FutureTask swallowing exception'],
    tags: ['execute()', 'submit()', 'Exception Handling', 'Trap'],
  }),
  q({
    questionId: 'CON-RCE-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we submit both Runnable and Callable tasks using ExecutorService?',
    hint: '**Yes!** `ExecutorService.submit()` is **overloaded** for both **`Runnable`** and **`Callable<T>`** (and `invokeAll`/`invokeAny` accept `Collection<Callable<T>>`)!',
    mentalModel:
      '**Yes!** `ExecutorService` accepts **both** seamlessly: `execute()` accepts `Runnable`, `submit()` is overloaded for both `Runnable` and `Callable<T>`, and batch methods `invokeAll()`/`invokeAny()` work directly with `Collection<? extends Callable<T>>`!',
    answerMarkdown: [
      '- **Yes.** `ExecutorService` supports both:',
      '  - `execute(Runnable)`',
      '  - `submit(Runnable)` / `submit(Runnable, T)` / `submit(Callable<T>)`',
      '  - `invokeAll(Collection<Callable<T>>)` / `invokeAny(Collection<Callable<T>>)`',
    ].join('\n'),
    codeSnippet: `try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    // Same ExecutorService seamlessly accepts BOTH Runnable and Callable tasks:
    pool.execute(() -> System.out.println("1. Runnable via execute()"));
    Future<?> f1      = pool.submit(() -> System.out.println("2. Runnable via submit()"));
    Future<Integer> f2 = pool.submit(() -> 100 + 200); // 3. Callable via submit()

    System.out.println("f1=" + f1.get() + ", f2=" + f2.get()); // f1=null, f2=300
}`,
    rubric: ['Confirms Yes and lists execute/submit/invokeAll/invokeAny'],
    tags: ['ExecutorService', 'Runnable', 'Callable'],
  }),
  q({
    questionId: 'CON-RCE-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of FutureTask, and how is it related to Runnable and Callable?',
    hint: '**`FutureTask<V>`** implements **`RunnableFuture<V>`** (= **BOTH `Runnable` AND `Future<V>`**)! It is the **adapter/bridge** that lets a **`Callable<V>`** run on any **`Thread`** or **`Executor`**, while holding its result/exception!',
    mentalModel:
      'Think of **`FutureTask<V>`** as a **two-sided plug adapter**! On one side, it implements **`Runnable`** (so you can hand it directly to `new Thread(ft).start()` or `executor.execute(ft)`!). On the other side, it implements **`Future<V>`** (so callers can call `ft.get()`, `ft.isDone()`, and `ft.cancel(true)`!). Internally, **`ExecutorService.submit()` literally wraps your `Callable` or `Runnable` inside a `FutureTask`!**',
    answerMarkdown: [
      '- **`FutureTask<V>`** implements **`RunnableFuture<V>`**, which extends **both `Runnable` and `Future<V>`**.',
      '- **Why it exists:** Bridges `Callable<V>` (cannot be passed to `Thread` directly!) with `Runnable`-based execution (`new Thread(futureTask).start()`).',
      '- **Role inside `ExecutorService`:** `AbstractExecutorService.submit()` wraps every submitted `Callable`/`Runnable` inside a `FutureTask` before calling `execute()`.',
    ].join('\n'),
    codeSnippet: `// FutureTask bridges Callable <-> Thread (implements BOTH Runnable AND Future!):
Callable<String> task = () -> {
    Thread.sleep(200);
    return "Computed without ExecutorService!";
};

FutureTask<String> futureTask = new FutureTask<>(task);
new Thread(futureTask, "manual-worker").start(); // Works because FutureTask IS a Runnable!

System.out.println("Result: " + futureTask.get()); // Works because FutureTask IS a Future!`,
    rubric: ['Identifies RunnableFuture (Runnable + Future) adapter role'],
    tags: ['FutureTask', 'Callable', 'Runnable'],
  }),
  q({
    questionId: 'CON-RCE-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a Callable task be executed without using ExecutorService?',
    hint: '**Yes — two ways!** **(1)** Wrap it in **`new FutureTask<>(callable)`** and pass to **`new Thread(ft).start()`**, OR **(2)** call **`callable.call()`** directly on the current thread *(synchronous, no concurrency!)*!',
    mentalModel:
      'You **cannot** pass a `Callable` straight to `new Thread(callable)` (compile error!), **but you *can* run it without `ExecutorService` by wrapping it in `new FutureTask<>(callable)`** and passing that to **`new Thread(futureTask).start()`**! (Of course, in production, `ExecutorService` is still strongly preferred for thread reuse and bounding!)',
    answerMarkdown: [
      '- **Yes — via `FutureTask<V>` + `Thread`:**',
      '  - `FutureTask<V> ft = new FutureTask<>(callable);`',
      '  - `new Thread(ft).start();`',
      '  - `V result = ft.get();`',
      '- You can also invoke `callable.call()` directly, though that runs **synchronously** on the caller thread (no new thread).',
      '- *Note:* `new Thread(callable)` does **NOT** compile.',
    ].join('\n'),
    codeSnippet: `Callable<Integer> calc = () -> 6 * 7;

// new Thread(calc).start(); // COMPILE ERROR: Thread only accepts Runnable!

// Fix without ExecutorService: wrap Callable in FutureTask (which IS a Runnable + Future!)
FutureTask<Integer> ft = new FutureTask<>(calc);
Thread t = new Thread(ft, "calc-thread");
t.start();

System.out.println("Answer: " + ft.get()); // Blocks until done -> prints: Answer: 42`,
    rubric: ['Shows FutureTask + Thread wrapper and notes new Thread(callable) fails to compile'],
    tags: ['Callable', 'FutureTask'],
  }),
  q({
    questionId: 'CON-RCE-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages of using Callable with ExecutorService over manually creating threads?',
    hint: 'Hit **all 5 wins**: **(1) Typed return values (`Future<V>`)**, **(2) Checked exception propagation**, **(3) Pooled thread reuse & bounded concurrency**, **(4) Batch execution (`invokeAll` / `invokeAny`)**, and **(5) Timeout & cancellation (`get(timeout)`, `cancel(true)`)**!',
    mentalModel:
      'Pairing **`Callable` + `ExecutorService`** gives you the full production concurrency toolkit: you stop creating disposable OS threads, cap memory/CPU safely, get strongly-typed return values, propagate checked exceptions cleanly, cancel/timeout stuck tasks, and fan out/aggregate parallel calls with `invokeAll()` or `invokeAny()`!',
    answerMarkdown: [
      '1. **Typed return values** via `Future<V>` (no shared mutable fields!).',
      '2. **Clean checked exception handling** via `ExecutionException.getCause()`.',
      '3. **Thread reuse & bounded resources** (prevents thread-explosion OOM).',
      '4. **Built-in timeouts & cancellation** (`future.get(t, unit)`, `future.cancel(true)`).',
      '5. **Batch orchestration** (`invokeAll()`, `invokeAny()`).',
    ].join('\n'),
    codeSnippet: `try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    List<Callable<String>> tasks = List.of(
        () -> fetch("users"),
        () -> fetch("orders"),
        () -> fetch("inventory")
    );
    // invokeAll() runs all 3 Callables in parallel & waits until all complete!
    List<Future<String>> futures = pool.invokeAll(tasks, 3, TimeUnit.SECONDS);
    for (Future<String> f : futures) {
        if (!f.isCancelled()) {
            System.out.println("Result: " + f.get());
        }
    }
}`,
    rubric: ['Lists return values, checked exceptions, reuse, timeouts, and invokeAll/Any'],
    tags: ['Callable', 'ExecutorService', 'Benefits'],
  }),
  q({
    questionId: 'CON-RCE-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You need to execute a background task that returns an integer result after completion. Would you use Runnable or Callable, and why?',
    hint: '**`Callable<Integer>`** with `ExecutorService.submit()` — returns **`Future<Integer>`** cleanly with zero shared mutable state!',
    mentalModel:
      '**`Callable<Integer>`!** Passing it to `pool.submit(task)` immediately returns a type-safe **`Future<Integer>`**; calling `future.get()` retrieves the exact integer cleanly (and surfaces any exception inside `ExecutionException`) — no awkward `AtomicInteger` / array-holder hacks needed!',
    answerMarkdown: [
      '- **Choice:** **`Callable<Integer>`** submitted via `ExecutorService.submit()`.',
      '- **Why:** Directly returns a type-safe `Future<Integer>`, supports checked exceptions, and avoids shared mutable holder variables.',
    ].join('\n'),
    codeSnippet: `try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
    // Use Callable<Integer> when the background task must return a computed value:
    Future<Integer> future = pool.submit(() -> {
        Thread.sleep(100);
        return 100 + 200; // Auto-boxed Integer result
    });

    // Zero shared mutable variables needed — type-safe retrieval!
    Integer total = future.get(2, TimeUnit.SECONDS);
    System.out.println("Total = " + total); // prints: Total = 300
}`,
    rubric: ['Picks Callable<Integer> with Future<Integer>'],
    tags: ['Scenario', 'Callable'],
  }),
  q({
    questionId: 'CON-RCE-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You submit a task using submit(), but the task throws a RuntimeException. Where will the exception appear, and how would you handle it?',
    hint: 'It is **captured INSIDE the returned `Future`** and thrown wrapped in **`ExecutionException`** when you call **`future.get()`** — read the original exception via **`e.getCause()`**!',
    mentalModel:
      'With `submit()`, the `RuntimeException` **does NOT print to stderr and does NOT hit `UncaughtExceptionHandler`!** It sits quietly inside the **`Future`** until you call **`future.get()`**, which throws **`ExecutionException`**. Handle it by calling `future.get()` inside a `try/catch (ExecutionException e)` (inspecting `e.getCause()`), **OR** wrapping the task body in `try/catch` to log it immediately!',
    answerMarkdown: [
      '- **Where it appears:** Stored inside the returned **`Future`**; surfaces **only when `future.get()` is called**, wrapped in **`ExecutionException`**.',
      '- **How to handle:**',
      '  1. Call `future.get()` and catch **`ExecutionException`** (inspect `e.getCause()`).',
      '  2. Also log/handle inside the task body if it’s fire-and-forget — or switch to `execute()` with an `UncaughtExceptionHandler`!',
    ].join('\n'),
    codeSnippet: `Future<?> f = pool.submit(() -> {
    throw new IllegalStateException("Payment gateway down!");
});

try {
    f.get(); // Unlocks the stored exception as ExecutionException!
} catch (ExecutionException e) {
    System.err.println("Original cause: " + e.getCause()); // IllegalStateException
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}`,
    rubric: ['States captured inside Future -> ExecutionException.getCause()'],
    tags: ['Scenario', 'submit()', 'Exception Handling'],
  }),
  q({
    questionId: 'CON-RCE-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You submit the same task using execute() instead of submit(). How does exception handling differ?',
    hint: 'The exception is **NOT swallowed** — it propagates straight to the worker thread’s **`UncaughtExceptionHandler`** (logged immediately!), the worker terminates, and the pool **spawns a replacement thread**!',
    mentalModel:
      'With **`execute()`**, there is **no `Future` wrapper** — so the `RuntimeException` immediately escapes out of the worker thread, hits **`Thread.getUncaughtExceptionHandler()`** (printing the stack trace right away!), terminates that worker thread, and the `ExecutorService` automatically replaces it with a fresh worker thread for future tasks!',
    answerMarkdown: [
      '- **No `Future` wrapper:** Exception is **NOT swallowed**.',
      '- Propagates immediately to the worker thread’s **`UncaughtExceptionHandler`**.',
      '- Failing worker exits and the pool **creates a new replacement worker** automatically.',
    ].join('\n'),
    codeSnippet: `// With execute(): NO Future wrapper -> exception is NOT swallowed!
pool.execute(() -> {
    System.out.println("Running task via execute()...");
    throw new IllegalStateException("Immediately visible via UncaughtExceptionHandler!");
});
// What happens next:
//   1. UncaughtExceptionHandler prints stack trace immediately
//   2. Failing worker thread dies
//   3. ExecutorService automatically spawns a replacement worker for the next task!`,
    rubric: ['Contrasts immediate UncaughtExceptionHandler + replacement worker'],
    tags: ['Scenario', 'execute()', 'Exception Handling'],
  }),
  q({
    questionId: 'CON-RCE-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You have five independent tasks that return different results. How would you submit them concurrently and collect their results?',
    hint: 'Submit all **5 `Callable`s** first (collecting their `Future`s), **THEN call `.get()`** on each! *(Or use **`CompletableFuture.supplyAsync()`** + **`CompletableFuture.allOf()`** for non-blocking composition!)*',
    mentalModel:
      '**Critical beginner bug to avoid:** **Never write `pool.submit(task).get()` inside the same loop!** That turns parallel execution straight back into **slow sequential execution!** Always **submit all 5 first** into 5 `Future` variables (or a `List<Future<?>>`), and **only after all 5 are running in parallel**, call `.get()` to collect each result *(with bounded timeouts!)*',
    answerMarkdown: [
      '1. Submit **all 5 `Callable`s first** (stores `Future<T>` handles while all 5 run concurrently!).',
      '2. **Then** call `future.get(timeout, unit)` on each to collect the heterogeneous results.',
      '- **Pitfall:** Calling `pool.submit(t).get()` on the same line **serializes execution** (zero parallelism!).',
      '- **Modern alternative:** **`CompletableFuture.supplyAsync()`** + **`allOf()`**.',
    ].join('\n'),
    codeSnippet: `try (ExecutorService pool = Executors.newFixedThreadPool(5)) {
    // 1. Submit ALL 5 FIRST so they execute IN PARALLEL!
    Future<String> userF      = pool.submit(() -> "Alice");
    Future<Integer> ordersF   = pool.submit(() -> 12);
    Future<Double> balanceF   = pool.submit(() -> 4500.50);
    Future<Boolean> primeF    = pool.submit(() -> true);
    Future<List<String>> tagsF = pool.submit(() -> List.of("VIP"));

    // 2. THEN collect results (total time ≈ slowest single task, NOT sum of all 5!):
    System.out.println(userF.get(2, TimeUnit.SECONDS) + " | orders=" + ordersF.get(2, TimeUnit.SECONDS));
    System.out.println("balance=" + balanceF.get(2, TimeUnit.SECONDS) + " | prime=" + primeF.get() + " | tags=" + tagsF.get());
}`,
    rubric: ['Submits all 5 before calling .get() and warns against inline .submit().get()'],
    tags: ['Scenario', 'Parallelism', 'Future'],
  }),
  q({
    questionId: 'CON-RCE-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A task needs to perform database operations that may throw SQLException. How would you design the task using Runnable versus Callable?',
    hint: '**`Runnable`:** must catch `SQLException` inside `run()` (and handle/wrap it). **`Callable<T>`:** declares `throws Exception` so **`SQLException` propagates cleanly** inside **`ExecutionException.getCause()`**!',
    mentalModel:
      'Prefer **`Callable<T>`** whenever a DB task returns rows/count or you want the caller to react explicitly to **`SQLException`**! With `Runnable`, `SQLException` forces you to catch and either swallow/log or wrap in `RuntimeException` inside `run()`.',
    answerMarkdown: [
      '- **`Runnable`:** Must handle or wrap `SQLException` inside `run()` (cannot declare `throws SQLException`).',
      '- **`Callable<T>` (preferred):** Throws `SQLException` directly; caller catches `ExecutionException` and checks `if (e.getCause() instanceof SQLException sqlEx)`.',
    ].join('\n'),
    codeSnippet: `// Callable<Integer>: throws checked SQLException directly — no ugly wrapping!
Callable<Integer> updateJob = () -> executeSqlUpdate();

Future<Integer> rowsFuture = pool.submit(updateJob);
try {
    int updated = rowsFuture.get(5, TimeUnit.SECONDS);
    System.out.println("Rows updated: " + updated);
} catch (ExecutionException e) {
    if (e.getCause() instanceof SQLException sqlEx) {
        System.err.println("DB error code=" + sqlEx.getErrorCode() + " msg=" + sqlEx.getMessage());
    }
} catch (TimeoutException e) {
    rowsFuture.cancel(true);
}`,
    rubric: ['Contrasts wrapping in Runnable vs clean propagation in Callable'],
    tags: ['Scenario', 'SQLException', 'Callable'],
  }),
  q({
    questionId: 'CON-RCE-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You submit a Runnable task using submit() and want it to return a result through Future. Is this possible? How?',
    hint: '**Yes!** Use the 2-argument overload: **`pool.submit(Runnable task, T result)`** — returns **`Future<T>`** yielding `result` on normal completion!',
    mentalModel:
      '**Yes — with `pool.submit(runnable, presetResult)`!** Pass a pre-agreed result object (or a mutable DTO populated by the `Runnable`), and `future.get()` returns that exact object once `runnable.run()` completes without throwing!',
    answerMarkdown: [
      '- **Yes** — call **`pool.submit(Runnable task, T result)`**.',
      '- When the `Runnable` finishes normally, `future.get()` returns **`result`** (or throws `ExecutionException` if the task failed).',
    ].join('\n'),
    codeSnippet: `Map<String, String> report = new ConcurrentHashMap<>();

// Runnable populates shared thread-safe map (has void return type)
Runnable fillReport = () -> {
    report.put("status", "COMPLETED");
    report.put("rows", "1250");
};

// 2-arg submit(Runnable, T result) returns Future<T> yielding "report" when done!
Future<Map<String, String>> future = pool.submit(fillReport, report);
System.out.println("Final report: " + future.get()); // {status=COMPLETED, rows=1250}`,
    rubric: ['Shows 2-arg submit(Runnable, T result) overload'],
    tags: ['Scenario', 'submit()', 'Runnable'],
  }),
  q({
    questionId: 'CON-RCE-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your application needs to execute tasks that may fail, but the main thread should continue processing other work. How would you use Callable, Future, and ExecutorService?',
    hint: 'Submit each **`Callable`** into a **`List<Future<T>>`**, let **`main` continue its own work immediately**, then later loop over futures catching **`ExecutionException` per task** (so one failure never aborts the rest!)!',
    mentalModel:
      'Submit all tasks via `pool.submit(callable)` and save their `Future<T>` handles — **`submit()` is non-blocking**, so `main` keeps doing useful work right away! Later, when collecting results, wrap **each individual `future.get()` inside its own `try/catch (ExecutionException e)`** so a single failed task logs cleanly without stopping you from collecting every other task’s success!',
    answerMarkdown: [
      '1. Submit each `Callable<T>` via `pool.submit()` — returns immediately so `main` keeps working.',
      '2. Store `Future<T>` handles in a list.',
      '3. When ready, call `future.get(timeout, unit)` inside a **per-task `try/catch (ExecutionException | TimeoutException)`** so one failure never kills the remaining tasks.',
    ].join('\n'),
    codeSnippet: `List<Future<String>> futures = new ArrayList<>();
futures.add(pool.submit(() -> "OK-1"));
futures.add(pool.submit(() -> { throw new RuntimeException("Task-2 failed!"); }));
futures.add(pool.submit(() -> "OK-3"));

// Main thread continues doing other work immediately (submit is non-blocking!)
doOtherMainThreadWork();

// Collect each result independently — Task-2 failure doesn't stop Task-1 or Task-3!
for (Future<String> f : futures) {
    try {
        System.out.println("Success: " + f.get(2, TimeUnit.SECONDS));
    } catch (ExecutionException e) {
        System.err.println("Isolated failure: " + e.getCause().getMessage());
    } catch (TimeoutException e) {
        f.cancel(true);
    }
}`,
    rubric: ['Submits non-blocking, continues main work, isolates ExecutionException per Future'],
    tags: ['Scenario', 'Fault Isolation', 'Future'],
  }),
  q({
    questionId: 'CON-RCE-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You have a long-running task submitted using submit(). The calling thread needs to check whether the task has completed without blocking. Which Future methods would you use?',
    hint: 'Use **`future.isDone()`** (non-blocking — returns `true` for normal finish, exception, OR cancellation!) and **`future.isCancelled()`**! *(Once `isDone()` is `true`, `get()` returns immediately!)*',
    mentalModel:
      'Use **`future.isDone()`** — it is completely **non-blocking** and returns **`true`** whether the task finished *normally*, threw an *exception*, or was *cancelled*! Pair it with **`future.isCancelled()`** to distinguish cancellation from completion before calling `future.get()` (which won’t block once `isDone()` is `true`!).',
    answerMarkdown: [
      '- **`future.isDone()`:** Non-blocking boolean — `true` if completed normally, failed with exception, or cancelled.',
      '- **`future.isCancelled()`:** Non-blocking boolean — `true` if cancelled before completing normally.',
      '- Once `isDone() && !isCancelled()`, calling `future.get()` retrieves the result (or `ExecutionException`) **without blocking**.',
    ].join('\n'),
    codeSnippet: `Future<String> future = pool.submit(longRunningTask);

// Check status NON-BLOCKINGLY using isDone() & isCancelled():
if (!future.isDone()) {
    System.out.println("Still running — caller keeps doing other work!");
} else if (future.isCancelled()) {
    System.out.println("Task was cancelled before finishing.");
} else {
    // Since isDone() == true, get() returns immediately without blocking!
    System.out.println("Completed result: " + future.get());
}`,
    rubric: ['Names isDone() and isCancelled() as non-blocking checks'],
    tags: ['Scenario', 'Future', 'isDone()'],
  }),
  q({
    questionId: 'CON-RCE-021',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'You write: pool.submit(() -> Files.readString(Path.of("a.txt"))); (note: Files.readString throws checked IOException). Which overload of submit() does javac select?',
    hint: 'Which functional interface allows **`throws IOException`**?',
    mentalModel:
      'Because `Runnable.run()` cannot throw checked exceptions while **`Callable.call()` declares `throws Exception`**, the Java compiler automatically resolves the lambda to **`submit(Callable<T>)`** — returning `Future<String>`!',
    answerMarkdown:
      '**Correct Answer: B.** Because the lambda returns a `String` and throws checked `IOException`, javac selects **`submit(Callable<String>)`**, returning `Future<String>`.',
    options: [
      { id: 'A', text: 'submit(Runnable)' },
      { id: 'B', text: 'submit(Callable<String>)' },
      { id: 'C', text: 'execute(Runnable)' },
      { id: 'D', text: 'Compile-time ambiguity error.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Files.readString() returns String AND throws checked IOException!
// - Runnable CANNOT return a value OR throw IOException.
// - Callable<String> CAN do both -> javac unambiguously picks submit(Callable<String>)!
Future<String> f = pool.submit(() -> Files.readString(Path.of("a.txt")));
String content = f.get();`,
    rubric: ['Resolves overload to submit(Callable<T>)'],
    tags: ['MCQ', 'Callable', 'Lambda', 'Trap'],
  }),
  q({
    questionId: 'CON-RCE-022',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does future.get() return when you submit a task via Future<?> future = pool.submit(runnable); and it completes normally?',
    hint: 'Does a plain `Runnable` return a value?',
    mentalModel:
      'For the 1-arg `pool.submit(runnable)`, `future.get()` blocks until the `Runnable` finishes and returns **`null`**!',
    answerMarkdown:
      '**Correct Answer: C.** `future.get()` returns **`null`** upon normal completion of a 1-arg `submit(Runnable)`.',
    options: [
      { id: 'A', text: 'true' },
      { id: 'B', text: '0' },
      { id: 'C', text: 'null' },
      { id: 'D', text: 'Throws NoSuchElementException' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// 1-arg submit(Runnable) returns Future<?> whose .get() yields null on success:
Future<?> f = pool.submit(() -> System.out.println("Done saving!"));
Object res = f.get(); // waits until "Done saving!" prints, then returns null!
System.out.println("Result is: " + res); // prints: Result is: null`,
    rubric: ['Knows Future<?>.get() returns null for 1-arg submit(Runnable)'],
    tags: ['MCQ', 'submit()', 'Future'],
  }),
  q({
    questionId: 'CON-RCE-023',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'If you try to run new Thread(myCallable).start(); directly in Java, what happens?',
    hint: 'Check the constructor signatures of **`java.lang.Thread`**!',
    mentalModel:
      '`Thread` has constructors accepting **`Runnable`**, **NOT `Callable`!** So `new Thread(myCallable)` is a **compile-time error**. Wrap it in **`new FutureTask<>(myCallable)`** first!',
    answerMarkdown:
      '**Correct Answer: A.** **Compile-time error** — `Thread` accepts only `Runnable`. Wrap `Callable` in **`new FutureTask<>(myCallable)`** first.',
    options: [
      { id: 'A', text: 'Compile-time error — Thread constructors accept Runnable, not Callable.' },
      { id: 'B', text: 'Runs normally and discards the return value.' },
      { id: 'C', text: 'Throws ClassCastException at runtime.' },
      { id: 'D', text: 'Returns a Future from start().' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `Callable<Integer> myCallable = () -> 42;

// new Thread(myCallable).start(); // COMPILE ERROR: Thread only accepts Runnable!

// Adapter fix: wrap Callable inside FutureTask (implements Runnable + Future!)
FutureTask<Integer> ft = new FutureTask<>(myCallable);
new Thread(ft).start();
System.out.println("Computed: " + ft.get()); // 42`,
    rubric: ['Knows Thread does not accept Callable directly'],
    tags: ['MCQ', 'Callable', 'Thread'],
  }),
  q({
    questionId: 'CON-RCE-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'A Callable throws SQLException during execution. Which exception is thrown directly when the caller calls future.get()?',
    hint: 'Remember how `Future.get()` **wraps** task exceptions!',
    mentalModel:
      '`Future.get()` **always wraps** any exception thrown by the task inside **`ExecutionException`** — call **`e.getCause()`** to retrieve the original `SQLException`!',
    answerMarkdown:
      '**Correct Answer: B.** `future.get()` throws **`ExecutionException`**, and `e.getCause()` returns the original **`SQLException`**.',
    options: [
      { id: 'A', text: 'SQLException directly' },
      { id: 'B', text: 'ExecutionException (wrapping SQLException as getCause())' },
      { id: 'C', text: 'InterruptedException' },
      { id: 'D', text: 'CancellationException' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `Future<String> future = pool.submit(() -> {
    throw new SQLException("Connection reset"); // Checked exception allowed in Callable!
});

try {
    future.get();
} catch (ExecutionException e) {
    // Future.get() ALWAYS wraps task exceptions inside ExecutionException:
    Throwable original = e.getCause(); // SQLException: Connection reset
    System.err.println(original.getClass().getSimpleName() + ": " + original.getMessage());
}`,
    rubric: ['Identifies ExecutionException wrapper'],
    tags: ['MCQ', 'Future', 'ExecutionException'],
  }),
];
