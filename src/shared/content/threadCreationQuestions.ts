import type { Question } from '../types.js';

const TS = '2026-12-29T15:25:00.000Z';
const BATCH = 'CON-TC-19';
const CONCEPT = 'concurrency.threads-lifecycle.thread-creation-thread-class-vs-runnable';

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
    tags: ['Concurrency', 'Threads', 'Runnable'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const THREAD_CREATION_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-TC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a thread in Java, and why do we need multithreading?',
    hint: 'A **lightweight unit of execution inside a process** — **shares Heap & Metaspace** while owning its own **private Stack & PC Register**! Explain **CPU utilization + responsiveness + I/O overlap**.',
    mentalModel:
      'Think of a **process** (your running Spring Boot JVM) as a **factory**, and **threads** as **workers inside that factory**. All workers share the **same Heap and Metaspace** (cheap communication!), while each gets its own **private JVM Stack and PC Register** (independent execution path!). We need multithreading for **three big reasons**: **(1) Handle concurrent requests** (hundreds of REST API users served simultaneously instead of waiting single-file!); **(2) Overlap waiting/I/O** (while Thread A waits on a slow DB query or HTTP call, Thread B keeps serving other users!); and **(3) Utilize multi-core CPUs** for heavy parallel computation!',
    answerMarkdown: [
      '- **Thread:** Smallest independent unit of execution inside a JVM process.',
      '- **Shared vs Private:** Shares **Heap & Metaspace**; owns **private JVM Stack, PC Register, Native Method Stack**.',
      '- **Why multithreading matters:**',
      '  1. **Higher throughput** (serve many concurrent users simultaneously).',
      '  2. **Better CPU utilization** (use all cores + keep CPU busy during I/O waits).',
      '  3. **Responsiveness** (background tasks don’t block main/UI/request threads).',
      '- **Trade-offs:** Synchronization complexity, race conditions, deadlocks, context-switch overhead.',
    ].join('\n'),
    codeSnippet: `// Every Java program starts with at least one non-daemon thread named "main":
Thread current = Thread.currentThread();
System.out.println("Thread name : " + current.getName());     // main
System.out.println("Thread ID   : " + current.threadId());    // 1 (Java 19+)
System.out.println("Is daemon?  : " + current.isDaemon());    // false
System.out.println("Priority    : " + current.getPriority()); // 5 (NORM_PRIORITY)
System.out.println("State       : " + current.getState());    // RUNNABLE`,
    rubric: ['Distinguishes process vs lightweight thread', 'Covers shared Heap vs private Stack + I/O & multi-core benefits'],
    tags: ['Threads', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-TC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different ways to create a thread in Java?',
    hint: 'Cover **both classic & modern approaches**: `extends Thread`, `implements Runnable`, **Lambda**, **`Callable` + `ExecutorService`**, **`CompletableFuture`**, and **Java 21 Virtual Threads (`Thread.ofVirtual()`)**!',
    mentalModel:
      'I show the **complete evolution from Java 1.0 to Java 21** — interviewers love seeing that you don’t stop at textbook `extends Thread`! **(1)** Extend `Thread` (rarely preferred). **(2)** Implement `Runnable` (or pass a **Lambda**). **(3)** **`Callable<V>` + `ExecutorService`** (production standard — returns results, throws checked exceptions, reuses pooled threads!). **(4)** **`CompletableFuture.supplyAsync()`** (composable non-blocking async pipelines). **(5)** **Java 21 Virtual Threads** (`Thread.ofVirtual().start(...)` or `Executors.newVirtualThreadPerTaskExecutor()` — lightweight JVM-managed threads for massive I/O concurrency!).',
    answerMarkdown: [
      '1. **Extend `Thread`:** Override `run()`, call `start()`.',
      '2. **Implement `Runnable`:** Pass task to `new Thread(runnable).start()`.',
      '3. **Lambda expression:** `new Thread(() -> doWork()).start()` (`Runnable` is a `@FunctionalInterface`).',
      '4. **`Callable<V>` + `FutureTask` / `ExecutorService` *(Production Standard)*:** Returns a value & throws checked exceptions.',
      '5. **`CompletableFuture.supplyAsync()`:** Modern async composition API.',
      '6. **Java 21 Virtual Threads:** `Thread.ofVirtual().start(task)` — millions of cheap threads for blocking I/O!',
    ].join('\n'),
    codeSnippet: `// 1. Extending Thread (tightly coupled — avoid in real apps)
class WorkerThread extends Thread {
    @Override public void run() { System.out.println("Extends Thread"); }
}
new WorkerThread().start();

// 2. Implementing Runnable / Lambda (clean separation of task vs thread)
new Thread(() -> System.out.println("Runnable lambda")).start();

// 3. Callable + ExecutorService (production standard — pooled & returns result!)
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    Future<Integer> future = pool.submit(() -> 21 * 2); // Callable<Integer>
    System.out.println("Result: " + future.get());      // 42
}

// 4. Java 21 Virtual Thread (Project Loom — ultra-lightweight!)
Thread.ofVirtual().name("vt-demo").start(() -> System.out.println("Virtual thread!"));`,
    rubric: ['Lists Thread, Runnable, Lambda, Callable+ExecutorService', 'Bonus: CompletableFuture / Java 21 Virtual Threads'],
    tags: ['Threads', 'Runnable', 'Callable', 'Java21'],
  }),
  q({
    questionId: 'CON-TC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between extending the `Thread` class and implementing the `Runnable` interface?',
    hint: 'Compare **inheritance (single vs multiple), coupling (task vs worker), object sharing, lambda support, and ExecutorService compatibility**.',
    mentalModel:
      'Think **“IS-A worker” vs “HAS-A task”**! Extending **`Thread`** uses up Java’s **one single class inheritance slot** and tightly fuses *what to run* with *how to run it* — so you can’t extend another domain class or cleanly reuse the task across a thread pool. Implementing **`Runnable`** is a **`@FunctionalInterface`** representing purely *the unit of work*: you stay free to extend another class, share one `Runnable` instance across multiple threads, write crisp lambdas, and submit it straight to an **`ExecutorService`**!',
    answerMarkdown: [
      '| Aspect | `extends Thread` | `implements Runnable` |',
      '| :--- | :--- | :--- |',
      '| **Relationship** | IS-A thread (tight coupling) | HAS-A task (**clean separation**) |',
      '| **Multiple inheritance?** | **No** (burns your 1 `extends` slot!) | **Yes** (can extend another class + implement many interfaces) |',
      '| **Functional Interface / Lambda?** | No (it’s a class) | **Yes** (`@FunctionalInterface`) |',
      '| **Sharing same task instance** | Awkward (each object is a distinct thread) | **Natural** (pass 1 `Runnable` to N threads) |',
      '| **`ExecutorService` friendly?** | Poor (thread pools ignore `Thread` subclassing) | **Designed for it!** |',
      '| **Memory overhead** | Heavier (inherits all `Thread` fields) | Lightweight (task data only) |',
    ].join('\n'),
    codeSnippet: `// WITHOUT Runnable (BAD): burns your ONLY "extends" slot & couples task to Thread!
class BadTask extends Thread {
    @Override
    public void run() {
        System.out.println("Tightly coupled — cannot extend another class!");
    }
}

// WITH Runnable (GOOD): extends BaseService AND cleanly submits to Thread OR ExecutorService!
class GoodTask extends BaseService implements Runnable {
    @Override
    public void run() {
        executeBusinessLogic(); // Reusable across threads & thread pools!
    }
}`,
    rubric: ['Contrasts inheritance, coupling, lambda, sharing, and ExecutorService fit'],
    tags: ['Threads', 'Runnable', 'Comparison'],
  }),
  q({
    questionId: 'CON-TC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is implementing `Runnable` generally preferred over extending the `Thread` class?',
    hint: '**Favor composition over inheritance!** Keeps your `extends` slot free, separates **task from execution**, enables **lambdas**, and plugs directly into **`ExecutorService` / Virtual Threads**!',
    mentalModel:
      'It’s literally the OOP principle **“favor composition over inheritance”** in action! You only extend a class when you want to *specialize* the thread mechanism itself — almost never! In 99% of code, you just want to define a **task** and hand it to *some* execution mechanism (a plain `Thread`, a fixed thread pool, a scheduled executor, or a Java 21 Virtual Thread). `Runnable` keeps your class hierarchy flexible, supports lambdas, uses less memory, and decouples *what* runs from *where* it runs.',
    answerMarkdown: [
      '1. **Preserves single inheritance** — class can still `extends` a useful parent class.',
      '2. **Separates task from thread lifecycle** — submit the same task to `Thread`, `ExecutorService`, or Virtual Threads.',
      '3. **Clean OOP design** — composition over inheritance (you’re defining a *job*, not inventing a new OS thread type!).',
      '4. **Lambda-ready** — `@FunctionalInterface` removes boilerplate.',
      '5. **Lower overhead & easy reuse** — 1 task instance can run on multiple threads.',
    ].join('\n'),
    codeSnippet: `// Define the task ONCE using a Runnable lambda — decouples WHAT from HOW!
Runnable task = () ->
    System.out.println("Running on: " + Thread.currentThread().getName());

// Exact same task runs on a plain Thread, a fixed pool, OR a Java 21 Virtual Thread!
new Thread(task, "manual-thread").start();
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    pool.submit(task);
}
Thread.ofVirtual().name("vt-worker").start(task);`,
    rubric: ['Gives composition/inheritance, separation of task vs runner, lambda, and ExecutorService reasons'],
    tags: ['Threads', 'Runnable', 'BestPractices'],
  }),
  q({
    questionId: 'CON-TC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we extend another class and still create a thread using the `Thread` class?',
    hint: '**Not directly by `extends Thread, OtherClass`** (Java forbids multiple class inheritance!) — **YES via composition**: pass a `Runnable` / lambda into **`new Thread(runnable)`**!',
    mentalModel:
      'Java does **not** allow `class MyWorker extends BaseClass, Thread` — multiple **class** inheritance is forbidden to avoid the diamond problem! So you **cannot** directly extend both. Instead, you **extend `BaseClass`** and either **(a)** implement **`Runnable`** and pass `this` to `new Thread(this)`, OR **(b)** keep `BaseClass` untouched and spin up a `new Thread(() -> doWork())` using composition!',
    answerMarkdown: [
      '- **Multiple `extends`?** **No** (compile error — Java allows extending only 1 class).',
      '- **Clean workaround (composition):** `class Worker extends BaseService implements Runnable`, then call **`new Thread(new Worker()).start()`**.',
    ].join('\n'),
    codeSnippet: `class BaseProcessor {
    void process() { System.out.println("Processing..."); }
}

// CANNOT do: class MyWorker extends BaseProcessor, Thread {}  // Compile error!

// CAN do: extend BaseProcessor + compose with Thread via Runnable!
class MyWorker extends BaseProcessor implements Runnable {
    @Override
    public void run() {
        process();
    }
}

new Thread(new MyWorker(), "worker-1").start();`,
    rubric: ['Clarifies no multiple class inheritance + shows composition workaround'],
    tags: ['Threads', 'Inheritance', 'Runnable'],
  }),
  q({
    questionId: 'CON-TC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens internally when we pass a `Runnable` object to a `Thread` constructor?',
    hint: '`Thread` stores your `Runnable` inside its internal **`target` field** (`ThreadHolder.task` in Java 21+) — when `start()` spawns a new OS thread and invokes `Thread.run()`, **`if (target != null) target.run();`** executes!',
    mentalModel:
      'When you call `new Thread(runnable)`, **no OS thread is created yet!** The constructor simply validates/assigns metadata (thread name, group, priority, daemon flag inherited from parent thread) and **saves your `Runnable` inside an internal field called `target`** (in Java 21+, inside `FieldHolder.task`). Later, when you call **`thread.start()`**, the JVM invokes native **`start0()`** to create a real OS thread with its own Stack & PC Register — and that brand-new thread invokes **`Thread.run()`**, which checks **`if (target != null) target.run();`**!',
    answerMarkdown: [
      '1. **`new Thread(runnable)`:** Saves `runnable` in `target` field (`Thread.holder.task` in Java 21+). Sets name (`Thread-N`), daemon flag, priority (inherited from creating thread). **No OS thread starts yet** (state = `NEW`).',
      '2. **`thread.start()`:** Calls native **`start0()`** → allocates OS thread + private JVM Stack → schedules execution.',
      '3. **Inside new thread:** JVM calls `Thread.run()` → delegates directly to **`target.run()`**!',
    ].join('\n'),
    codeSnippet: `// Inside OpenJDK's Thread class (simplified):
//   1. new Thread(runnable) saves runnable in "this.target" (state stays NEW; NO OS thread yet!)
//   2. thread.start() invokes native start0() -> allocates OS thread + private JVM Stack
//   3. New OS thread invokes Thread.run() -> delegates to your target.run()!
@Override
public void run() {
    if (target != null) {
        target.run(); // Executes YOUR Runnable on the brand-new thread!
    }
}`,
    rubric: ['Mentions target field saved on construct (still NEW)', 'Explains start() -> native start0() -> target.run()'],
    tags: ['Threads', 'Runnable', 'Internals'],
  }),
  q({
    questionId: 'CON-TC-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we create multiple threads using the same `Runnable` instance? What happens?',
    hint: '**YES!** Every thread executes `run()` concurrently with its **own separate Stack (local vars are isolated!)** — **but ALL threads share the *same* `Runnable` instance fields** (so mutable fields need synchronization!).',
    mentalModel:
      '**Yes — and it’s completely normal!** You can pass the exact same `Runnable` instance to 3 (or 100) `Thread` objects: `new Thread(task, "T1").start(); new Thread(task, "T2").start();`. Each thread gets its **own private JVM Stack**, so **local variables inside `run()` are completely isolated** per thread. **HOWEVER**, any **instance variable declared on that `Runnable` object lives on the shared Heap** — so if multiple threads *modify* that field without synchronization (`AtomicInteger`, `synchronized`, `Lock`), you immediately get **race conditions and lost updates**!',
    answerMarkdown: [
      '- **Allowed?** **Yes** — multiple threads can share 1 `Runnable` cleanly.',
      '- **Local variables inside `run()`:** Private per thread (on each thread’s own Stack → **safe!**).',
      '- **Instance fields on the `Runnable`:** **Shared on Heap** across all threads (**race condition** if mutable and unsynchronized!).',
      '- **Best practice:** Make `Runnable` tasks **stateless** (or use immutable / thread-safe fields like `AtomicInteger`).',
    ].join('\n'),
    codeSnippet: `Runnable sharedTask = () -> {
    int localCounter = 0; // Private per thread (lives on each thread's own STACK!)
    localCounter++;       // Always becomes 1 for every thread — completely thread-safe!
    System.out.println(Thread.currentThread().getName() + " -> local=" + localCounter);
};

// All 3 threads share the SAME Runnable instance on Heap, each with its own Stack!
new Thread(sharedTask, "T1").start();
new Thread(sharedTask, "T2").start();
new Thread(sharedTask, "T3").start();
// Output (order varies): T1 -> local=1, T2 -> local=1, T3 -> local=1`,
    rubric: ['Answers Yes', 'Clearly separates private Stack locals vs shared Heap instance fields'],
    tags: ['Threads', 'Runnable', 'Concurrency'],
  }),
  q({
    questionId: 'CON-TC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a `Runnable` task be executed by multiple threads simultaneously?',
    hint: '**YES — by design!** (Just like a **singleton Spring `@Service` bean**!) Make it **stateless** or guard shared mutable fields properly.',
    mentalModel:
      '**Yes!** Multiple threads can execute the exact same `Runnable` object’s `run()` method **at the exact same nanosecond** on different CPU cores — `Runnable` has no built-in lock preventing concurrent entry. It’s **100% safe** if `run()` is **stateless** (uses only local variables, parameters, and immutable objects) or uses **thread-safe coordination** (`synchronized`, `ReentrantLock`, `Atomic*`, `ConcurrentHashMap`) whenever touching shared state.',
    answerMarkdown: [
      '- **Simultaneous execution?** **Yes** — no automatic locking around `run()`.',
      '- **When safe:** Stateless tasks, read-only immutable state, or synchronized/atomic shared state.',
      '- **Contrast:** A single `Thread` instance can **only be started once** (calling `start()` twice throws **`IllegalThreadStateException`**!) — whereas a `Runnable` can be run by unlimited threads!',
    ].join('\n'),
    codeSnippet: `// Contrast: Thread is SINGLE-USE, while Runnable is infinitely REUSABLE!
Thread singleUse = new Thread(() -> System.out.println("Once"));
singleUse.start();
// singleUse.start(); // Throws IllegalThreadStateException!

// A single stateless Runnable can be executed simultaneously by N threads:
Runnable reusable = () -> System.out.println("Running on " + Thread.currentThread().getName());
for (int i = 1; i <= 5; i++) {
    new Thread(reusable, "Worker-" + i).start(); // All 5 run concurrently!
}`,
    rubric: ['Confirms simultaneous execution', 'Contrasts single-use Thread vs reusable Runnable'],
    tags: ['Threads', 'Runnable', 'Concurrency'],
  }),
  q({
    questionId: 'CON-TC-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Runnable` and `Callable`?',
    hint: 'Hit **4 exact differences**: **package (`java.lang` vs `java.util.concurrent`)**, **method (`run()` vs `call()`)**, **return value (`void` vs `V`)**, and **checked exceptions (none vs `throws Exception`)**!',
    mentalModel:
      'Both are `@FunctionalInterface`s representing tasks to execute asynchronously — **`Callable<V>`** is simply the **upgraded version** introduced in Java 5 for real backend work! **`Runnable`** (`java.lang`) has **`void run()`**: it **cannot return a result** and **cannot throw checked exceptions**. **`Callable<V>`** (`java.util.concurrent`) has **`V call() throws Exception`**: it **returns a typed value `V`** (wrapped in a **`Future<V>`** when submitted to `ExecutorService`!) and **can throw checked exceptions** directly! *(Note: `new Thread(callable)` does NOT compile — wrap it in a `FutureTask<V>` or submit to an `ExecutorService`!)*',
    answerMarkdown: [
      '| Feature | `Runnable` | `Callable<V>` |',
      '| :--- | :--- | :--- |',
      '| **Package** | `java.lang` (Java 1.0) | `java.util.concurrent` (Java 5) |',
      '| **Method** | `void run()` | `V call() throws Exception` |',
      '| **Returns a value?** | **No (`void`)** | **Yes (`V` via `Future<V>`)** |',
      '| **Checked exceptions?** | **No** (must catch inside) | **Yes** (`throws Exception`) |',
      '| **Works with `new Thread(...)`?** | **Yes** | Wrap in **`FutureTask<V>`** (or use `ExecutorService`) |',
      '| **Executor methods** | `execute()` & `submit()` | **`submit()`** *(and `invokeAll`/`invokeAny`)* |',
    ].join('\n'),
    codeSnippet: `Runnable fireAndForget = () -> System.out.println("Log sent");

Callable<String> fetchUser = () -> {
    // Can throw checked IOException directly & return String!
    return Files.readString(Path.of("user.json"));
};

// Bridge Callable to a plain Thread via FutureTask if not using ExecutorService:
FutureTask<String> ft = new FutureTask<>(fetchUser);
new Thread(ft).start();
String json = ft.get(); // Blocks until done and returns result!`,
    rubric: ['Covers package, method name, return value, checked exceptions, and FutureTask/ExecutorService'],
    tags: ['Runnable', 'Callable', 'Comparison'],
  }),
  q({
    questionId: 'CON-TC-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can we create a thread using a lambda expression in Java?',
    hint: 'Because **`Runnable` is a `@FunctionalInterface`**, write **`new Thread(() -> doWork(), "worker-name").start();`** *(always give threads **meaningful names** for debugging thread dumps!)*',
    mentalModel:
      'Since `Runnable` has exactly one abstract method (`void run()`), Java 8 lets you replace the 6-line anonymous inner class with a crisp one-line lambda: **`new Thread(() -> doWork(), "email-sender").start()`**. Always mention **naming your threads** — when a production incident hits and you run `jstack`, `"payment-retry-1"` beats `"Thread-47"` every single time!',
    answerMarkdown: [
      '- **Syntax:** `new Thread(() -> { /* task */ }, "thread-name").start();`',
      '- **Production habit:** Always set descriptive thread names for logs & `jstack` thread dumps!',
      '- **Java 21+ Virtual Thread:** `Thread.ofVirtual().name("vt-req").start(() -> handle());`',
    ].join('\n'),
    codeSnippet: `// Concise Java 8 lambda + descriptive thread name (huge help in logs & jstack!):
Thread worker = new Thread(() -> {
    System.out.println("Generating invoices on: " + Thread.currentThread().getName());
}, "invoice-generator"); // Always name your threads!

worker.start();
worker.join();
// Output: Generating invoices on: invoice-generator`,
    rubric: ['Shows lambda Runnable + start() + recommends naming threads'],
    tags: ['Threads', 'Lambda', 'Java8'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CON-TC-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to create multiple threads to execute the same task. Would you use `Thread` or `Runnable`, and why?',
    hint: '**`Runnable` (paired with `ExecutorService` in production!)** — define the task **once**, reuse cleanly across N threads, keep it stateless or thread-safe!',
    mentalModel:
      '**`Runnable`** — without hesitation! Define the task logic **once**, pass that single `Runnable` into multiple `Thread` objects (or better yet, submit it to a reusable **`ExecutorService` thread pool** so you don’t pay OS thread creation cost over and over!). With `extends Thread`, you’d be forced to create separate thread subclasses/instances coupling task state to each worker.',
    answerMarkdown: [
      '- **Choice:** **`Runnable`** (stateless/thread-safe) + **`ExecutorService`** in real apps.',
      '- **Why:** Separates the reusable task from worker threads, saves memory, and scales cleanly with thread pools.',
    ].join('\n'),
    codeSnippet: `// Define the stateless task ONCE and reuse it across 4 pooled threads:
Runnable emailTask = () -> {
    System.out.println("Sending pending emails on: " + Thread.currentThread().getName());
};

try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 4; i++) {
        pool.submit(emailTask); // Same Runnable instance executed safely by all 4 workers!
    }
}`,
    rubric: ['Chooses Runnable + mentions stateless/thread-safe + ExecutorService bonus'],
    tags: ['Threads', 'Runnable', 'Scenario'],
  }),
  q({
    questionId: 'CON-TC-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A class already extends another class. You need to make it execute concurrently. How would you achieve this?',
    hint: 'Implement **`Runnable`** (or **`Callable<V>`** if it returns a result!) and pass `this` into **`new Thread(this).start()`** or **`executorService.submit(this)`**!',
    mentalModel:
      'Because Java forbids extending two classes, keep your existing `extends BaseEntity` and **implement `Runnable`** (or **`Callable<V>`** if it needs to return a result or throw checked exceptions!). Then execute it with `new Thread(this).start()` or submit it to an `ExecutorService`.',
    answerMarkdown: [
      '- Keep existing `extends ParentClass`.',
      '- Add **`implements Runnable`** (or **`Callable<V>`** for return value).',
      '- Launch via `new Thread(instance).start()` or `executor.submit(instance)`.',
    ].join('\n'),
    codeSnippet: `class ReportJob extends BaseJob implements Runnable {
    @Override
    public void run() {
        prepareHeader();      // Inherited from BaseJob!
        System.out.println("Generating report on " + Thread.currentThread().getName());
    }
}

new Thread(new ReportJob(), "report-worker").start();`,
    rubric: ['Implements Runnable (or Callable) alongside existing superclass'],
    tags: ['Threads', 'Runnable', 'Scenario'],
  }),
  q({
    questionId: 'CON-TC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You pass the same `Runnable` object to three different threads. All three threads modify a shared instance variable. What problems can occur?',
    hint: '**Race conditions (lost updates!), memory visibility bugs (stale CPU cache reads!), and data inconsistency!** Show **`WITHOUT` vs `WITH` (`AtomicInteger` / `synchronized`)**!',
    mentalModel:
      'Because all three threads share that **one `Runnable` instance on the Heap**, mutating its instance field (like `count++`) causes **two classic concurrency bugs**: **(1) Race condition / lost updates** — `count++` is *NOT atomic* (it’s 3 steps: *read → add 1 → write*), so two threads reading `10` both write back `11`, silently losing an increment! **(2) Memory visibility issues** — without a happens-before edge, one thread’s update may stay stuck in its CPU core’s L1 cache while another keeps reading stale values! **Fixes:** make the task **stateless**, use **`AtomicInteger`** (lock-free CAS!), or protect the mutation with **`synchronized` / `ReentrantLock`**.',
    answerMarkdown: [
      '- **Problems:**',
      '  1. **Race condition / lost updates** (`count++` is non-atomic: read → modify → write).',
      '  2. **Stale reads** (lack of happens-before memory visibility).',
      '  3. **Corrupted compound state** (inconsistent multi-field updates).',
      '- **Fixes:** Prefer **stateless tasks** (local vars only); otherwise use **`AtomicInteger`**, **`synchronized`**, or **`ReentrantLock`**.',
    ].join('\n'),
    codeSnippet: `// WITHOUT sync -> LOST UPDATES (final count often < 3000!)
class UnsafeTask implements Runnable {
    int count = 0; // Shared mutable field on Heap!
    @Override public void run() {
        for (int i = 0; i < 1000; i++) count++; // Non-atomic read-modify-write!
    }
}

// WITH AtomicInteger -> EXACTLY 3000 every single run (lock-free CAS!)
class SafeTask implements Runnable {
    private final AtomicInteger count = new AtomicInteger(0);
    @Override public void run() {
        for (int i = 0; i < 1000; i++) count.incrementAndGet();
    }
}`,
    rubric: ['Explains non-atomic count++ race + visibility issue', 'Shows AtomicInteger / synchronized fix'],
    tags: ['Threads', 'Runnable', 'Concurrency', 'Trap', 'Scenario'],
  }),
  q({
    questionId: 'CON-TC-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer creates a thread by extending `Thread` but directly calls its `run()` method. Will the task execute concurrently? Why or why not?',
    hint: '**NO!** Calling **`run()` directly executes synchronously on the *calling thread*** (just like any ordinary method — **NO new OS thread is created**!). You **MUST call `start()`**!',
    mentalModel:
      '**No — it will run completely sequentially on the current thread (usually `main`)!** Calling `t.run()` directly does **nothing special** — it’s just an ordinary Java method call pushed onto the *caller’s* own Stack frame. **No new OS thread is spawned**, no concurrency happens, and `Thread.currentThread().getName()` will print `"main"`! Always call **`t.start()`**, which invokes native `start0()` to create the new thread and schedule `run()` on it asynchronously.',
    answerMarkdown: [
      '- **Concurrent?** **No!** Executes **synchronously on the caller’s thread** (e.g., `main`).',
      '- **Why:** Only **`start()`** invokes native `start0()` to spawn a real OS thread with its own JVM Stack.',
      '- **Bonus trap:** Calling **`start()` twice** on the same `Thread` throws **`IllegalThreadStateException`**, whereas calling `run()` twice executes twice sequentially with no error!',
    ].join('\n'),
    codeSnippet: `Thread t = new Thread(() ->
    System.out.println("Running inside thread: " + Thread.currentThread().getName())
);

// WRONG: calling run() directly does NOT start a new thread!
t.run();   // Output: "Running inside thread: main"      (synchronous!)

// RIGHT: calling start() spawns a real OS thread & calls run() asynchronously!
t.start(); // Output: "Running inside thread: Thread-0"  (concurrent!)`,
    rubric: ['Answers No (runs on caller thread)', 'Explains start() vs run() + double start() exception'],
    tags: ['Threads', 'Trap', 'Scenario'],
  }),
  q({
    questionId: 'CON-TC-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have a task that needs to return a result after execution. Would you choose `Thread`, `Runnable`, or another approach? Why?',
    hint: '**`Callable<V>` + `ExecutorService.submit()` → `Future<V>`** (or **`CompletableFuture.supplyAsync()`** for non-blocking async chaining!) — *never* raw `Thread` or `Runnable`!',
    mentalModel:
      'Neither raw `Thread` nor `Runnable` can return a value (their `run()` is `void`!) or propagate checked exceptions cleanly. I choose **`Callable<V>` submitted to an `ExecutorService`** (returns a **`Future<V>`** where `future.get(timeout)` retrieves the typed result or rethrows execution exceptions wrapped in `ExecutionException`) — **OR `CompletableFuture.supplyAsync(...)`** when I want to **chain follow-up transforms (`thenApply`, `thenCompose`) without blocking a thread on `.get()`!**',
    answerMarkdown: [
      '- **Choice 1 (classic):** **`Callable<V>` + `ExecutorService.submit()`** → returns **`Future<V>`**.',
      '- **Choice 2 (modern async):** **`CompletableFuture.supplyAsync(supplier, executor)`** → composable, non-blocking callbacks.',
      '- **Why not `Runnable` / `Thread`?** `void run()` cannot return a result or declare checked exceptions.',
    ].join('\n'),
    codeSnippet: `// Option 1: Callable + ExecutorService -> Future<BigDecimal>
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    Future<BigDecimal> priceFuture = pool.submit(() -> fetchLivePrice("AAPL"));
    BigDecimal price = priceFuture.get(3, TimeUnit.SECONDS); // Always pass a timeout!
}

// Option 2: CompletableFuture (modern composable async pipeline!):
CompletableFuture<String> greeting = CompletableFuture
    .supplyAsync(() -> fetchUserName(101))
    .thenApply(name -> "Welcome, " + name);`,
    rubric: ['Recommends Callable + ExecutorService / CompletableFuture', 'Mentions timeout on Future.get()'],
    tags: ['Threads', 'Callable', 'CompletableFuture', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CON-TC-016',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call **`t.start()`** **twice** on the same `Thread` instance `t`?',
    hint: 'A `Thread` instance can transition out of `NEW` **at most once**!',
    mentalModel:
      'Once `t.start()` runs, the thread leaves the `NEW` state permanently. Calling **`t.start()` a second time** — even *after* the thread has already finished (`TERMINATED`)! — immediately throws **`IllegalThreadStateException`**!',
    answerMarkdown: 'Throws **`IllegalThreadStateException`** — a `Thread` object can be started **only once** (create a new `Thread` or use an `ExecutorService` to rerun a `Runnable`).',
    codeSnippet: `Thread t = new Thread(() -> System.out.println("Working..."));
t.start(); // Moves NEW -> RUNNABLE (threadStatus != 0 forever!)

try {
    t.start(); // Calling start() a 2nd time ALWAYS throws IllegalThreadStateException!
} catch (IllegalThreadStateException e) {
    System.out.println("Caught: " + e.getClass().getSimpleName());
}`,
    options: [
      { id: 'A', text: 'Runs the task a second time on a new thread' },
      { id: 'B', text: 'Silently ignores the second call' },
      { id: 'C', text: 'Throws `IllegalThreadStateException`' },
      { id: 'D', text: 'Blocks until the first execution completes, then runs again' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows double start() throws IllegalThreadStateException'],
    tags: ['Threads', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CON-TC-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'If an uncaught **`RuntimeException`** is thrown inside a `Runnable` executed by **`new Thread(r).start()`**, what happens to the **`main` thread**?',
    hint: 'Each thread has its **own independent Stack** — exceptions do **NOT** automatically jump to the spawning thread!',
    mentalModel:
      'The uncaught exception unwinds **only the worker thread’s Stack** — terminating that worker thread (printing via its `UncaughtExceptionHandler`). The **`main` thread keeps running completely unaffected!** *(To catch exceptions from a worker, set `t.setUncaughtExceptionHandler(...)` or use `Callable` + `Future.get()`, which rethrows inside **`ExecutionException`**!)*',
    answerMarkdown: '**Only the worker thread terminates**; the `main` thread continues unaffected (use `UncaughtExceptionHandler` or `Callable` + `Future.get()` to observe failures).',
    codeSnippet: `Thread worker = new Thread(() -> {
    throw new RuntimeException("Boom inside worker!"); // Unwinds ONLY worker's stack!
}, "risky-worker");

worker.setUncaughtExceptionHandler((t, ex) ->
    System.err.println("Caught from " + t.getName() + ": " + ex.getMessage())
);

worker.start();
worker.join();
System.out.println("main thread is STILL alive & running normally!");`,
    options: [
      { id: 'A', text: 'The exception is automatically rethrown on the `main` thread' },
      { id: 'B', text: 'Only the worker thread terminates; `main` continues unaffected' },
      { id: 'C', text: 'The JVM immediately calls `System.exit(1)`' },
      { id: 'D', text: 'The worker thread automatically restarts `run()`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows uncaught worker exception does not crash main thread'],
    tags: ['Threads', 'Exceptions', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CON-TC-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you try to compile **`new Thread(() -> 42).start();`**?',
    hint: 'Which functional interface does `new Thread(...)` accept — **`Runnable`** (`void`) or **`Callable<V>`** (`V`)?',
    mentalModel:
      '`Thread` only accepts **`Runnable`**, whose `run()` returns **`void`**. Returning **`42`** makes the lambda match **`Callable<Integer>`**, NOT `Runnable` — so it **fails to compile!**',
    answerMarkdown: '**Compile error** — `Thread` constructor accepts `Runnable` (`() -> void`), not `Callable<Integer>` (`() -> 42`).',
    codeSnippet: `// new Thread(() -> 42).start(); // COMPILE ERROR: Thread expects Runnable (void), NOT Callable!

// Wrap returning lambda in FutureTask (implements BOTH Runnable AND Future<Integer>!):
FutureTask<Integer> ft = new FutureTask<>(() -> 42);
new Thread(ft, "calc").start();
System.out.println("Result: " + ft.get()); // prints: Result: 42`,
    options: [
      { id: 'A', text: 'Compiles and silently discards `42`' },
      { id: 'B', text: 'Compile error — `Thread` expects `Runnable` (`void`), not `Callable` (`42`)' },
      { id: 'C', text: 'Compiles and prints `42` to stdout' },
      { id: 'D', text: 'Throws `ClassCastException` at runtime' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Thread accepts Runnable only, not Callable'],
    tags: ['Threads', 'Callable', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CON-TC-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In **Java 21**, how do you start a lightweight **Virtual Thread** (Project Loom) for a `Runnable` task?',
    hint: 'Static factory added on `Thread` in **Java 21** — **daemon by default**, multiplexed onto carrier platform threads!',
    mentalModel:
      'Java 21 (JEP 444) introduced **`Thread.ofVirtual().start(runnable)`** (and `Thread.startVirtualThread(runnable)` / `Executors.newVirtualThreadPerTaskExecutor()`!). Virtual threads are **always daemon threads**, cost only a few KB on the Heap (growing dynamically instead of reserving 1 MB off-heap!), and unmount from carrier threads whenever blocking on I/O!',
    answerMarkdown: '**`Thread.ofVirtual().start(task)`** (or `Thread.startVirtualThread(task)`). Virtual threads are always **daemon** and ideal for high-concurrency blocking I/O.',
    codeSnippet: `// Java 21 (JEP 444): ultra-lightweight Virtual Thread (always daemon=true!)
Thread vt = Thread.ofVirtual()
    .name("http-worker")
    .start(() -> System.out.println("Virtual thread: " + Thread.currentThread()));

vt.join();
// Or even simpler one-liner: Thread.startVirtualThread(() -> handleRequest());`,
    options: [
      { id: 'A', text: '`new Thread(task).setVirtual(true).start()`' },
      { id: 'B', text: '`Thread.ofVirtual().start(task)`' },
      { id: 'C', text: '`new VirtualThread(task).run()`' },
      { id: 'D', text: '`Executor.virtual(task)`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Java 21 Thread.ofVirtual().start(task)'],
    tags: ['Threads', 'Java21', 'VirtualThreads', 'MCQ'],
  }),
];
