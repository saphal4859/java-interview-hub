import type { Question } from '../types.js';

const TS = '2026-12-29T15:30:00.000Z';
const BATCH = 'CON-TL-19';
const CONCEPT = 'concurrency.threads-lifecycle.thread-lifecycle-and-states';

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
    tags: ['Concurrency', 'Thread Lifecycle', 'Thread.State'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const THREAD_LIFECYCLE_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-TL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different states in the Java thread lifecycle?',
    hint: 'There are **6 exact enum constants** in `Thread.State`: `NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, and `TERMINATED`.',
    mentalModel:
      'I always anchor this immediately to the exact Java API: “Java defines **6 states** in the `java.lang.Thread.State` enum — `NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, and `TERMINATED`.” Notice the classic trap interviewers watch for: there is **no separate `RUNNING` state** in Java! Both “ready to run in the OS scheduler queue” and “currently executing on a CPU core” are represented together as **`RUNNABLE`**.',
    answerMarkdown: [
      'Java defines **6 states** in `java.lang.Thread.State`:',
      '1. **`NEW`** — Thread object created, `start()` not yet called.',
      '2. **`RUNNABLE`** — Eligible to run or currently executing in the JVM/OS.',
      '3. **`BLOCKED`** — Waiting to acquire an intrinsic **`synchronized` monitor lock**.',
      '4. **`WAITING`** — Waiting indefinitely for another thread to perform a specific action (`wait()`, `join()`, `park()`).',
      '5. **`TIMED_WAITING`** — Waiting up to a specified timeout (`sleep(ms)`, `wait(ms)`, `join(ms)`, `parkNanos()`).',
      '6. **`TERMINATED`** — `run()` has exited (normally or via uncaught exception); cannot be restarted.',
    ].join('\n'),
    codeSnippet: `// All 6 official Java thread states live in java.lang.Thread.State:
for (Thread.State state : Thread.State.values()) {
    System.out.println(state);
}
// Output (notice there is NO "RUNNING" enum constant!):
//   NEW
//   RUNNABLE       (covers BOTH ready-to-run AND currently executing!)
//   BLOCKED        (waiting for intrinsic synchronized monitor lock)
//   WAITING        (wait(), join(), park(), ReentrantLock contention)
//   TIMED_WAITING  (sleep(ms), wait(ms), join(ms), parkNanos())
//   TERMINATED     (finished permanently)`,
    rubric: ['Lists all 6 Thread.State enum values accurately', 'Mentions there is no RUNNING enum constant'],
    tags: ['Thread.State', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-TL-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Explain the Java thread lifecycle with a state transition diagram.',
    hint: 'Walk **left-to-right**: `NEW` -> `start()` -> `RUNNABLE` <-> (`BLOCKED` | `WAITING` | `TIMED_WAITING`) -> `run()` finishes -> `TERMINATED`.',
    mentalModel:
      'In an interview, I draw the lifecycle as a **hub-and-spoke diagram** with **`RUNNABLE`** at the center! Every thread begins at **`NEW`**, enters **`RUNNABLE`** once `start()` is called, bounces between `RUNNABLE` and the three waiting/blocked states (`BLOCKED`, `WAITING`, `TIMED_WAITING`) depending on locks/signals/timeouts, and finally exits to **`TERMINATED`** (a one-way terminal state!). Also mention the subtle transition: when a `WAITING` or `TIMED_WAITING` thread inside `Object.wait()` is notified, it briefly moves to **`BLOCKED`** if another thread still holds the monitor lock before returning to **`RUNNABLE`**!',
    answerMarkdown: [
      '```text',
      '   new Thread()',
      '        │',
      '        ▼',
      '     [ NEW ]',
      '        │ start()',
      '        ▼',
      '  ┌─► [ RUNNABLE ] ──────────────────────────────► [ TERMINATED ]',
      '  │    │   │   │          run() returns / throws',
      '  │    │   │   └── synchronized lock busy ──► [ BLOCKED ] ── lock acquired ──┐',
      '  │    │   └────── wait()/join()/park() ────► [ WAITING ] ── notify/done ────┼─►',
      '  │    └────────── sleep(t)/wait(t)/join(t) ► [ TIMED_WAITING ] ─ timeout ───┘',
      '  │                                                                           ',
      '  └────────────────── notified while monitor held: WAITING -> BLOCKED ────────┘',
      '```',
      '- **One-way start & end:** `NEW -> RUNNABLE` happens once; `-> TERMINATED` is permanent.',
      '- **Round-trip hub:** Threads enter `BLOCKED`, `WAITING`, or `TIMED_WAITING` **only from `RUNNABLE`**, and return to `RUNNABLE` (with `wait()` re-acquiring the monitor via `BLOCKED` if contended).',
    ].join('\n'),
    codeSnippet: `// Observing the main transitions live:
Thread t = new Thread(() -> {
    try {
        Thread.sleep(200); // TIMED_WAITING
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});

System.out.println("1. Before start: " + t.getState()); // NEW
t.start();
System.out.println("2. After start:  " + t.getState()); // RUNNABLE
Thread.sleep(50);
System.out.println("3. Sleeping:     " + t.getState()); // TIMED_WAITING
t.join();
System.out.println("4. After join:   " + t.getState()); // TERMINATED`,
    rubric: ['Shows all valid transitions into/out of RUNNABLE', 'Highlights NEW and TERMINATED are one-way'],
    tags: ['Diagram', 'State Transitions'],
  }),
  q({
    questionId: 'CON-TL-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, and TERMINATED states?',
    hint: 'Compare **trigger to enter**, **lock ownership**, and **what wakes/moves it back**.',
    mentalModel:
      'I contrast these in a quick mental table so the interviewer can verify every nuance fast: **`NEW`** means just an object on the Heap (no OS thread yet); **`RUNNABLE`** means executing or waiting for CPU time (includes blocking OS I/O like socket reads!); **`BLOCKED`** is strictly waiting to enter/re-enter a **`synchronized` monitor**; **`WAITING`** is waiting indefinitely for a **signal/event** (`wait()`, `join()`, `park()`); **`TIMED_WAITING`** is waiting with a **deadline** (`sleep(ms)`, `wait(ms)`, `join(ms)`, `parkNanos()`); and **`TERMINATED`** means the thread’s execution is completely finished.',
    answerMarkdown: [
      '| State | Entered When | Keeps Monitor Lock? | Exits When |',
      '|---|---|---|---|',
      '| **`NEW`** | `new Thread(...)` created | N/A | `start()` called |',
      '| **`RUNNABLE`** | `start()` called, or lock/signal acquired | Yes (if acquired) | `run()` ends, lock contended, wait/sleep |',
      '| **`BLOCKED`** | Entering/re-entering `synchronized` held by another thread | No (wants lock) | Holder exits monitor & this thread wins it |',
      '| **`WAITING`** | `wait()`, `join()`, `LockSupport.park()` | `wait()` **releases**; `join()` does not release unrelated locks | `notify()`/`notifyAll()`, target ends, `unpark()`, interrupt |',
      '| **`TIMED_WAITING`** | `sleep(ms)`, `wait(ms)`, `join(ms)`, `parkNanos()` | `sleep()` **keeps**; `wait(ms)` **releases** | Timeout expires, signal, or interrupt |',
      '| **`TERMINATED`** | `run()` completes or throws uncaught exception | No (released) | Never (terminal state) |',
    ].join('\n'),
    codeSnippet: `Object monitor = new Object();

// Quick state cheat-sheet:
//   new Thread(r)                      -> NEW
//   t.start()                          -> RUNNABLE (includes blocking OS socket I/O!)
//   entering synchronized(monitor)     -> BLOCKED  (if another thread owns monitor)
//   monitor.wait()                     -> WAITING  (RELEASES monitor!)
//   monitor.wait(1000)                 -> TIMED_WAITING (RELEASES monitor!)
//   Thread.sleep(1000)                 -> TIMED_WAITING (KEEPS monitor!)
//   run() returns or throws uncaught   -> TERMINATED (cannot restart!)`,
    rubric: ['Distinguishes trigger and exit condition for all 6 states', 'Correctly notes lock release behavior for wait() vs sleep()'],
    tags: ['Comparison', 'Thread.State'],
  }),
  q({
    questionId: 'CON-TL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When does a thread move from NEW to RUNNABLE?',
    hint: 'Strictly when **`thread.start()`** is invoked — **never** by constructing `Thread` or calling `run()` directly.',
    mentalModel:
      'A thread moves from **`NEW` to `RUNNABLE`** **only when `start()` is invoked** on that `Thread` instance! Calling `new Thread(task)` only allocates a Java object on the Heap. Calling `task.run()` or `t.run()` directly is just an ordinary synchronous method call on the *caller* thread — `t` itself stays stuck in **`NEW`**! Inside `start()`, the JVM validates that the thread is still `NEW` (otherwise throws `IllegalThreadStateException`), calls native `start0()`, registers the thread with the OS scheduler, and invokes `run()` on the new call stack.',
    answerMarkdown: [
      '- Transition **`NEW -> RUNNABLE`** happens **only** when `thread.start()` is called.',
      '- **What `start()` does internally:** Checks `threadStatus == 0` (`NEW`), calls native `start0()`, asks the OS to allocate a native stack and schedule execution, then executes `run()` on that new thread.',
      '- **Common mistake:** Calling `t.run()` directly executes on the **current** thread and leaves `t.getState()` as **`NEW`**.',
      '- **Note:** `RUNNABLE` means *eligible to run*; the OS scheduler decides the exact nanosecond it gets a CPU core.',
    ].join('\n'),
    codeSnippet: `// WITHOUT start(): stays NEW forever, runs synchronously on "main"!
Thread bad = new Thread(() -> System.out.println("Runs on: " + Thread.currentThread().getName()));
bad.run(); // Prints "Runs on: main"
System.out.println("State after run(): " + bad.getState()); // NEW

// WITH start(): moves NEW -> RUNNABLE, runs on a brand new thread!
Thread good = new Thread(() -> System.out.println("Runs on: " + Thread.currentThread().getName()));
good.start(); // Prints "Runs on: Thread-1"
System.out.println("State after start(): " + good.getState()); // RUNNABLE (or TERMINATED if super fast)`,
    rubric: ['States start() is the sole trigger', 'Contrasts start() vs direct run()'],
    tags: ['start()', 'NEW', 'RUNNABLE'],
  }),
  q({
    questionId: 'CON-TL-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does Java have a separate RUNNING state in its thread lifecycle?',
    hint: '**No!** Java’s `Thread.State` merges **Ready-to-run** and **Currently-executing** into **`RUNNABLE`**.',
    mentalModel:
      'I answer decisively: “**No.** Textbooks draw separate `READY` and `RUNNING` OS states, but Java’s `Thread.State` enum intentionally merges both into **`RUNNABLE`**.” Why? Because modern JVMs map platform threads onto **preemptive OS threads**, where the OS switches threads on/off CPU cores in microseconds! Tracking CPU-level `RUNNING` inside Java would immediately be stale by the time `getState()` returned — so Java reports **`RUNNABLE`** to mean *“executing or ready to execute whenever the OS gives it a CPU slice”*. Bonus point: **blocking OS I/O** (like reading a socket or file) also shows up as **`RUNNABLE`** in Java thread dumps!',
    answerMarkdown: [
      '- **No** — there is **no `RUNNING` constant** in `java.lang.Thread.State`.',
      '- **`RUNNABLE`** covers both:',
      '  1. **Ready:** Waiting in the OS run queue for a CPU core.',
      '  2. **Running:** Actively executing bytecode on a CPU core.',
      '- **Why Java merged them:** OS thread scheduling is preemptive and changes in microseconds; a separate `RUNNING` state would be inaccurate and costly to synchronize across cores.',
      '- **Bonus insight:** Threads waiting on **blocking socket/file I/O** are also reported as **`RUNNABLE`** in JVM thread dumps (`jstack`).',
    ].join('\n'),
    codeSnippet: `// Even while actively executing on a CPU core inside run(),
// Java's Thread.State reports RUNNABLE — there is NO "RUNNING" state!
Thread worker = new Thread(() -> {
    Thread.State state = Thread.currentThread().getState();
    System.out.println("State while executing run(): " + state); // prints: RUNNABLE
}, "cpu-worker");

worker.start();
worker.join();`,
    rubric: ['Clearly answers No', 'Explains OS preemptive scheduling reason and blocking I/O nuance'],
    tags: ['RUNNABLE', 'OS Scheduler'],
  }),
  q({
    questionId: 'CON-TL-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between BLOCKED and WAITING states?',
    hint: '**`BLOCKED`** = involuntarily stuck waiting for a **`synchronized` monitor lock**. **`WAITING`** = voluntarily paused waiting for a **signal/condition** (`wait()`, `join()`, `park()`).',
    mentalModel:
      'Here is the clearest way I explain it in an interview: **`BLOCKED` is about lock contention** (involuntary), while **`WAITING` is about coordination** (voluntary)! A thread enters **`BLOCKED`** when it *tries to enter* (or re-enter after `wait()`) a `synchronized` block/method whose monitor lock is already held by another thread. A thread enters **`WAITING`** when *it itself calls* `Object.wait()`, `Thread.join()`, or `LockSupport.park()` with no timeout to pause until another thread signals it! Senior bonus point: **`ReentrantLock.lock()` contention puts a thread in `WAITING`**, *not* `BLOCKED` — because `java.util.concurrent.locks` uses `LockSupport.park()` internally instead of intrinsic monitors!',
    answerMarkdown: [
      '| Aspect | `BLOCKED` | `WAITING` |',
      '|---|---|---|',
      '| **Cause** | Waiting to acquire a **`synchronized` monitor lock** | Waiting for another thread’s **action/signal** |',
      '| **Nature** | Involuntary (lock contention) | Voluntary (thread coordination) |',
      '| **Common Triggers** | Entering `synchronized` block/method; re-acquiring monitor after `wait()` | `obj.wait()`, `t.join()`, `LockSupport.park()`, `ReentrantLock.lock()` contention |',
      '| **How It Exits** | Lock holder exits monitor & OS grants it | `notify()`/`notifyAll()`, target terminates, `unpark()`, interrupt |',
    ].join('\n'),
    codeSnippet: `Object lock = new Object();

// 1. Intrinsic monitor contention -> BLOCKED!
//    While Thread 1 sleeps inside synchronized(lock), Thread 2 trying synchronized(lock) is BLOCKED.

// 2. Coordination wait -> WAITING!
//    Inside synchronized(lock), calling lock.wait() releases lock and enters WAITING.

// 3. ReentrantLock contention -> WAITING (NOT BLOCKED!)
ReentrantLock rLock = new ReentrantLock();
rLock.lock(); // Thread B calling rLock.lock() parks via LockSupport.park() -> WAITING!`,
    rubric: ['Separates monitor contention vs explicit coordination', 'Notes ReentrantLock contention is WAITING, not BLOCKED'],
    tags: ['BLOCKED', 'WAITING', 'synchronized'],
  }),
  q({
    questionId: 'CON-TL-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between WAITING and TIMED_WAITING?',
    hint: '**`WAITING`** waits **indefinitely** (no timeout); **`TIMED_WAITING`** wakes up automatically after a **bounded timeout**.',
    mentalModel:
      'The difference is simply **unbounded vs bounded waiting**: **`WAITING`** has *no timeout* — if the signal (`notify()`, `join()` completion, or `unpark()`) never arrives, the thread waits forever (a classic cause of hung apps!). **`TIMED_WAITING`** accepts a timeout parameter — such as `Thread.sleep(5000)`, `obj.wait(2000)`, `t.join(1000)`, or `LockSupport.parkNanos(...)` — so even if nobody notifies it, the thread wakes up automatically when the timer expires! In production microservices, we almost always prefer **bounded `TIMED_WAITING`** (timeouts) to prevent cascading thread starvation.',
    answerMarkdown: [
      '- **`WAITING` (Indefinite):**',
      '  - Entered by: `Object.wait()`, `Thread.join()`, `LockSupport.park()`.',
      '  - Exits only when signaled, target thread terminates, or interrupted.',
      '  - Risk: Can hang forever on missed signals or slow dependencies.',
      '- **`TIMED_WAITING` (Bounded Timeout):**',
      '  - Entered by: `Thread.sleep(ms)`, `Object.wait(ms)`, `Thread.join(ms)`, `LockSupport.parkNanos(ns)`, `parkUntil(deadline)`.',
      '  - Exits on signal, interrupt, **or when the timeout elapses**.',
      '  - Production tip: Always prefer timeouts in distributed calls to avoid exhausting thread pools.',
    ].join('\n'),
    codeSnippet: `Object lock = new Object();

// Indefinite -> WAITING (hangs forever if nobody notifies!)
synchronized (lock) {
    // lock.wait();
}

// Bounded -> TIMED_WAITING (self-recovers after 2 seconds even with no notify!)
synchronized (lock) {
    lock.wait(2000);
}

// Thread.sleep(ms) -> TIMED_WAITING (does NOT release any monitor lock!)
Thread.sleep(500);`,
    rubric: ['Compares indefinite vs timeout-bounded waiting', 'Gives accurate API examples for both states'],
    tags: ['WAITING', 'TIMED_WAITING', 'Timeouts'],
  }),
  q({
    questionId: 'CON-TL-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Under what circumstances does a thread enter the BLOCKED state?',
    hint: 'There are **only two exact JVM cases**: entering a **`synchronized`** block/method held by another thread, or **re-entering** one after `Object.wait()` returns!',
    mentalModel:
      'Interviewers love this precision question because people often confuse `BLOCKED` with sleeping or waiting for I/O! In Java, there are **strictly two cases** where a thread enters **`BLOCKED`**: **(1)** it tries to **enter** a `synchronized` block or method whose intrinsic monitor lock is currently owned by another thread, OR **(2)** it was woken up from `Object.wait()` (by `notify()`, `notifyAll()`, or timeout) and must **re-acquire the intrinsic monitor lock**, which is still held by another thread! Nothing else — not `Thread.sleep()`, not blocking socket I/O, not `CountDownLatch.await()`, and not `ReentrantLock.lock()` — produces `BLOCKED`.',
    answerMarkdown: [
      'A thread enters **`BLOCKED`** in **exactly two scenarios**:',
      '1. **Initial monitor acquisition:** Entering a `synchronized` block/method while another thread holds that object’s (or class’s) intrinsic monitor lock.',
      '2. **Re-acquisition after `wait()`:** After `notify()`, `notifyAll()`, or `wait(timeout)` expires, the thread must re-acquire the monitor lock before resuming — if another thread still holds it, it enters `BLOCKED`.',
      '- **What does NOT cause `BLOCKED`:**',
      '  - `Thread.sleep(ms)` → `TIMED_WAITING`',
      '  - `Object.wait()` / `Thread.join()` → `WAITING`',
      '  - `ReentrantLock.lock()` contention → `WAITING` (uses `LockSupport.park()`)',
      '  - Socket/file I/O read → `RUNNABLE`',
    ].join('\n'),
    codeSnippet: `Object monitor = new Object();

Thread holder = new Thread(() -> {
    synchronized (monitor) {
        try { Thread.sleep(1000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
});

Thread contender = new Thread(() -> {
    synchronized (monitor) { // Enters BLOCKED while "holder" owns monitor!
        System.out.println("Acquired lock!");
    }
});

holder.start();
Thread.sleep(50);
contender.start();
Thread.sleep(50);
System.out.println("Contender state: " + contender.getState()); // BLOCKED`,
    rubric: ['Names both synchronized entry and post-wait re-entry', 'Excludes sleep, I/O, and ReentrantLock'],
    tags: ['BLOCKED', 'Monitor Lock'],
  }),
  q({
    questionId: 'CON-TL-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a terminated thread be restarted? Why?',
    hint: '**No!** Calling `start()` again throws **`IllegalThreadStateException`**. Create a **new `Thread` instance** or use an **`ExecutorService`**.',
    mentalModel:
      'I give a crisp two-part answer: “**No — a `TERMINATED` thread cannot be restarted.** Calling `start()` a second time throws **`IllegalThreadStateException`**.” Internally, `Thread.start()` checks `if (threadStatus != 0) throw new IllegalThreadStateException();` — once a thread has moved out of `NEW` (even while it’s `RUNNABLE` or after it’s `TERMINATED`), its native OS stack and execution context have already been initialized or torn down and cannot be reset. If you want to rerun work, either **create a new `Thread(sameRunnable)`** or — much better in production — **submit the `Runnable`/`Callable` repeatedly to an `ExecutorService` thread pool**!',
    answerMarkdown: [
      '- **No.** A thread in `TERMINATED` (or any non-`NEW` state) **cannot be restarted**.',
      '- **What happens:** Calling `t.start()` again immediately throws **`IllegalThreadStateException`** (unchecked).',
      '- **Why:** Native thread resources and call stacks are bound once during `start0()` and destroyed upon exit; Java’s internal `threadStatus` flag never resets to `0` (`NEW`).',
      '- **Correct solution:** Wrap the task in a reusable `Runnable` and pass it to a new `Thread` — or better, submit it to an **`ExecutorService` thread pool**.',
    ].join('\n'),
    codeSnippet: `Runnable task = () -> System.out.println("Executing on " + Thread.currentThread().getName());

// WITHOUT reuse (BAD): calling start() twice crashes with IllegalThreadStateException!
Thread t = new Thread(task);
t.start();
t.join();
// t.start(); // Throws java.lang.IllegalThreadStateException!

// WITH ExecutorService (GOOD): reuse pooled threads to run the task as many times as needed!
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    pool.submit(task);
    pool.submit(task); // Reuses an alive worker thread — no IllegalThreadStateException!
}`,
    rubric: ['Identifies IllegalThreadStateException', 'Explains threadStatus != 0 and ExecutorService reuse'],
    tags: ['TERMINATED', 'IllegalThreadStateException'],
  }),
  q({
    questionId: 'CON-TL-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can you check the current state of a thread programmatically?',
    hint: 'Use **`thread.getState()`** for the `Thread.State` enum, **`isAlive()`** for active check, and **`jstack` / `ThreadMXBean`** in production diagnostics.',
    mentalModel:
      'In Java code, the direct API is **`thread.getState()`**, which returns a **`Thread.State` enum value** (`NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, or `TERMINATED`). For quick liveness checks, **`thread.isAlive()`** returns `true` for anything between `start()` and termination (i.e., `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`). I also mention the important **caveat**: `getState()` is a **point-in-time snapshot** strictly for **monitoring, logging, and debugging** — never for synchronization control! For inspecting *all* JVM threads in production, use **`Thread.getAllStackTraces()`**, **`ThreadMXBean`**, or **`jstack <pid>` / `jcmd <pid> Thread.print`**.',
    answerMarkdown: [
      '1. **`thread.getState()`:** Returns the exact `Thread.State` enum value (snapshot at that instant).',
      '2. **`thread.isAlive()`:** Returns `true` if started and not yet `TERMINATED`.',
      '3. **`ManagementFactory.getThreadMXBean()`:** Inspects all threads programmatically (and detects monitor deadlocks!).',
      '4. **CLI tools in production:** `jstack <pid>` or `jcmd <pid> Thread.print` prints every thread’s state and stack trace.',
      '- **Rule:** Never build synchronization logic (`while (t.getState() != ...)`) on `getState()` — it is racy and strictly for diagnostics.',
    ].join('\n'),
    codeSnippet: `Thread worker = new Thread(() -> {
    try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
}, "order-worker");

worker.start();
Thread.sleep(50);

// Direct inspection APIs:
System.out.println("Name:  " + worker.getName());   // order-worker
System.out.println("State: " + worker.getState());  // TIMED_WAITING
System.out.println("Alive: " + worker.isAlive());   // true

// Production-style dump of all live threads via JMX:
ThreadMXBean mxBean = ManagementFactory.getThreadMXBean();
for (ThreadInfo info : mxBean.dumpAllThreads(false, false)) {
    System.out.println(info.getThreadName() + " -> " + info.getThreadState());
}`,
    rubric: ['Covers getState() and isAlive()', 'Mentions snapshot-only caveat and ThreadMXBean/jstack'],
    tags: ['getState()', 'Diagnostics', 'JMX'],
  }),
  q({
    questionId: 'CON-TL-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: "A thread is created but its start() method is never called. What will be its state?",
    hint: 'It remains **`NEW`** — and `isAlive()` returns **`false`**.',
    mentalModel:
      'Its state is **`NEW`**, and **`isAlive()` returns `false`**! Until `start()` is invoked, no OS thread is allocated and the thread is just an ordinary Java object sitting in Heap memory. If you drop all references to it without ever calling `start()`, the Garbage Collector cleans it up like any other object with zero OS overhead.',
    answerMarkdown: [
      '- **State:** **`NEW`**',
      '- **`isAlive()`:** **`false`**',
      '- **Why:** Creating `new Thread(task)` only initializes the Java object on the Heap; no OS thread or native stack exists until `start()` is invoked.',
    ].join('\n'),
    codeSnippet: `Thread t = new Thread(() -> System.out.println("Hello from thread!"));

// start() is NEVER called -> remains NEW forever, zero OS thread allocated!
System.out.println("State before start: " + t.getState()); // prints: NEW
System.out.println("Alive before start: " + t.isAlive());  // prints: false`,
    rubric: ['Identifies NEW state and isAlive() == false'],
    tags: ['Scenario', 'NEW'],
  }),
  q({
    questionId: 'CON-TL-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread calls Thread.sleep(5000). What will be its state during those five seconds?',
    hint: '**`TIMED_WAITING`** — and crucial bonus detail: it **does NOT release any monitor locks** it currently holds!',
    mentalModel:
      'During those five seconds, the thread is in **`TIMED_WAITING`**! Interviewers almost always follow up with the **lock trap**: *“If that thread was inside a `synchronized` block when it called `Thread.sleep(5000)`, can another thread enter that same `synchronized` block?”* The answer is **NO** — `Thread.sleep()` **keeps every monitor lock** it holds, forcing competing threads into **`BLOCKED`** until it wakes up and exits the block! (Contrast that with `Object.wait(5000)`, which also enters `TIMED_WAITING` *but releases the monitor lock*!)',
    answerMarkdown: [
      '- **State:** **`TIMED_WAITING`** for ~5 seconds (or until interrupted with `InterruptedException`).',
      '- **Lock behavior:** **`Thread.sleep()` does NOT release any monitor lock** (`synchronized` or `ReentrantLock`) held by the thread.',
      '- **Exit path:** Returns to **`RUNNABLE`** when 5 seconds elapse (or when interrupted), waiting for the OS scheduler to resume it.',
    ].join('\n'),
    codeSnippet: `Thread sleeper = new Thread(() -> {
    try {
        // Enters TIMED_WAITING for 5 seconds; KEEPS any monitor locks it holds!
        Thread.sleep(5000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // Restore cleared interrupt flag!
    }
}, "sleeper");

sleeper.start();
Thread.sleep(100);
System.out.println("State during sleep: " + sleeper.getState()); // prints: TIMED_WAITING`,
    rubric: ['Identifies TIMED_WAITING', 'Highlights that sleep() retains monitor locks'],
    tags: ['Scenario', 'sleep()', 'TIMED_WAITING'],
  }),
  q({
    questionId: 'CON-TL-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A calls join() on Thread B. What will be the state of Thread A while waiting for Thread B to finish?',
    hint: '**`WAITING`** for `threadB.join()`, or **`TIMED_WAITING`** for `threadB.join(timeoutMs)`.',
    mentalModel:
      'When Thread A calls **`threadB.join()`** with no timeout, **Thread A enters `WAITING`** until Thread B reaches `TERMINATED` (or Thread A is interrupted). Internally, `join()` loops `while (isAlive()) wait(0);` synchronized on Thread B’s own monitor object! Note the distinction: if Thread A calls **`threadB.join(2000)`**, Thread A enters **`TIMED_WAITING`** instead — waking up after 2 seconds even if Thread B is still running!',
    answerMarkdown: [
      '- **`threadB.join()` (no timeout):** Thread A enters **`WAITING`** until Thread B finishes (`TERMINATED`).',
      '- **`threadB.join(2000)` (with timeout):** Thread A enters **`TIMED_WAITING`** until Thread B finishes *or* 2 seconds elapse.',
      '- **How it works internally:** `join()` calls `wait(0)` inside a `while (isAlive())` loop on the `threadB` object; when Thread B terminates, the JVM calls `notifyAll()` on `threadB`.',
    ].join('\n'),
    codeSnippet: `Thread threadB = new Thread(() -> {
    try { Thread.sleep(1000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});

Thread threadA = new Thread(() -> {
    try {
        threadB.join(); // Thread A -> WAITING (use join(2000) for TIMED_WAITING)
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});

threadB.start();
threadA.start();
Thread.sleep(100);
System.out.println("Thread A state: " + threadA.getState()); // WAITING
System.out.println("Thread B state: " + threadB.getState()); // TIMED_WAITING`,
    rubric: ['Identifies WAITING for unbounded join()', 'Contrasts with TIMED_WAITING for join(ms)'],
    tags: ['Scenario', 'join()', 'WAITING'],
  }),
  q({
    questionId: 'CON-TL-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A acquires an object’s monitor lock. Thread B tries to enter another synchronized method using the same object. What will be Thread B’s state?',
    hint: '**`BLOCKED`** — both synchronized instance methods share the **exact same `this` monitor lock**!',
    mentalModel:
      'Thread B enters **`BLOCKED`**! Why? Because in Java, **every non-static `synchronized` method locks on `this`** (the same object instance monitor). It doesn’t matter that Thread B is calling a *different* synchronized method — because both methods guard on the same object monitor held by Thread A, Thread B is parked in **`BLOCKED`** until Thread A exits its synchronized method and releases the monitor. Bonus contrast: if Thread B called a **`static synchronized`** method (which locks on `MyClass.class`), or a non-synchronized method, it would **not** block on Thread A’s instance lock!',
    answerMarkdown: [
      '- **State of Thread B:** **`BLOCKED`**.',
      '- **Why:** All instance `synchronized` methods on the same object share **one intrinsic monitor lock (`this`)** — so Thread B cannot enter *any* synchronized method on that instance while Thread A holds it.',
      '- **Exceptions that would NOT block:**',
      '  - Calling a **non-synchronized** method on the same object.',
      '  - Calling a synchronized method on a **different object instance**.',
      '  - Calling a **`static synchronized`** method (locks on `ClassName.class`, a separate monitor).',
    ].join('\n'),
    codeSnippet: `class Account {
    public synchronized void withdraw() { // Locks on "this"
        try { Thread.sleep(1000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
    public synchronized void checkBalance() { // Also locks on "this"!
        System.out.println("Balance checked");
    }
}

Account shared = new Account();
Thread a = new Thread(shared::withdraw);     // Acquires "shared" monitor
Thread b = new Thread(shared::checkBalance); // Tries to acquire SAME "shared" monitor -> BLOCKED!
a.start();
Thread.sleep(50);
b.start();
Thread.sleep(50);
System.out.println("Thread B state: " + b.getState()); // BLOCKED`,
    rubric: ['Identifies BLOCKED state', 'Explains shared "this" monitor across instance synchronized methods'],
    tags: ['Scenario', 'BLOCKED', 'Monitor Lock'],
  }),
  q({
    questionId: 'CON-TL-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread completes its run() method successfully. What happens to its state, and can it transition to another state afterward?',
    hint: 'It moves permanently to **`TERMINATED`** — **no further transitions** are ever possible.',
    mentalModel:
      'Once `run()` finishes (either returning normally or exiting via an uncaught exception), the thread transitions permanently to **`TERMINATED`**, `isAlive()` flips to **`false`**, any waiting `join()` callers are woken up via `notifyAll()`, and the OS reclaims its native stack! **It can never transition to any other state afterward.** Attempting to call `start()` again throws `IllegalThreadStateException`. Note that the *Java `Thread` object* itself stays on the Heap until no strong references remain — so you can still safely call `getState()` or `getName()` on it even after it’s `TERMINATED`!',
    answerMarkdown: [
      '- **New state:** **`TERMINATED`** (`isAlive()` becomes `false`).',
      '- **Can it transition again?** **No** — `TERMINATED` is strictly final and irreversible.',
      '- **What happens on exit:** Native OS stack/resources are freed, any monitor locks exited cleanly, and any threads blocked in `t.join()` are notified.',
      '- **Calling `t.start()` again:** Throws `IllegalThreadStateException`.',
      '- **Object lifetime:** The `Thread` Java object stays in Heap until GC collects it (so `t.getState()` continues returning `TERMINATED`).',
    ].join('\n'),
    codeSnippet: `Thread t = new Thread(() -> System.out.println("Work complete!"));
t.start();
t.join();

System.out.println("State: " + t.getState()); // TERMINATED
System.out.println("Alive: " + t.isAlive());  // false

try {
    t.start(); // Cannot transition TERMINATED -> RUNNABLE!
} catch (IllegalThreadStateException e) {
    System.out.println("Caught: " + e.getClass().getSimpleName()); // IllegalThreadStateException
}`,
    rubric: ['Confirms permanent TERMINATED state', 'Notes join() notification and IllegalThreadStateException'],
    tags: ['Scenario', 'TERMINATED'],
  }),
  q({
    questionId: 'CON-TL-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A thread is inside a synchronized block holding monitor lock M. Which statement accurately compares calling M.wait() vs Thread.sleep(1000)?',
    hint: 'Compare **two things**: **Thread.State** entered and **whether monitor M is released**.',
    mentalModel:
      'One of the most frequent concurrency interview traps! **`M.wait()`** puts the thread into **`WAITING`** and **RELEASES monitor `M`** so other threads can enter synchronized blocks on `M`. **`Thread.sleep(1000)`** puts the thread into **`TIMED_WAITING`** and **KEEPS monitor `M` locked**, forcing any other thread trying to acquire `M` into **`BLOCKED`**!',
    answerMarkdown:
      '**Correct Answer: B.** `M.wait()` enters **`WAITING`** and **releases monitor `M`**, whereas `Thread.sleep(1000)` enters **`TIMED_WAITING`** and **retains monitor `M`**.',
    options: [
      { id: 'A', text: 'Both enter WAITING and release monitor lock M.' },
      { id: 'B', text: 'M.wait() enters WAITING and releases M; Thread.sleep(1000) enters TIMED_WAITING and keeps M.' },
      { id: 'C', text: 'M.wait() enters BLOCKED and keeps M; Thread.sleep(1000) enters TIMED_WAITING and releases M.' },
      { id: 'D', text: 'Both enter TIMED_WAITING and keep monitor lock M.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `Object lock = new Object();

synchronized (lock) {
    // 1. lock.wait()       -> State: WAITING       | Monitor lock: RELEASED!
    // 2. lock.wait(1000)   -> State: TIMED_WAITING | Monitor lock: RELEASED!
    // 3. Thread.sleep(1000)-> State: TIMED_WAITING | Monitor lock: KEPT (blocks others!)
    lock.wait(1000);
}`,
    rubric: ['Correctly differentiates wait() vs sleep() state and lock release'],
    tags: ['MCQ', 'wait()', 'sleep()'],
  }),
  q({
    questionId: 'CON-TL-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call start() a second time on a Thread instance that is currently RUNNABLE or already TERMINATED?',
    hint: '`Thread.start()` checks `threadStatus != 0` right at the start of the method.',
    mentalModel:
      'Java **never** silently ignores a duplicate `start()` call and never restarts the thread! Any call to `start()` when `threadStatus != 0` (i.e., anything other than `NEW`, including `RUNNABLE` or `TERMINATED`) immediately throws **`IllegalThreadStateException`**.',
    answerMarkdown:
      '**Correct Answer: C.** Calling `start()` on any thread that is not in the `NEW` state immediately throws **`IllegalThreadStateException`** (an unchecked `RuntimeException`).',
    options: [
      { id: 'A', text: 'The call is silently ignored and the thread keeps running.' },
      { id: 'B', text: 'The thread restarts run() from the beginning on a new stack.' },
      { id: 'C', text: 'IllegalThreadStateException is thrown immediately.' },
      { id: 'D', text: 'It causes a compile-time error.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `Thread t = new Thread(() -> System.out.println("Running once"));
t.start(); // threadStatus changes from 0 (NEW) -> non-zero!

try {
    t.start(); // Even while RUNNABLE or after TERMINATED -> CRASH!
} catch (IllegalThreadStateException e) {
    System.out.println("Caught: " + e.getClass().getSimpleName());
}`,
    rubric: ['Identifies IllegalThreadStateException for duplicate start()'],
    tags: ['MCQ', 'start()', 'Exception'],
  }),
  q({
    questionId: 'CON-TL-018',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread A holds a ReentrantLock. Thread B calls lock.lock() on the same ReentrantLock instance and has to wait. What is Thread B’s Thread.State?',
    hint: 'Think about **intrinsic `synchronized` monitor** vs **`LockSupport.park()`** inside AQS!',
    mentalModel:
      'Classic senior Java interview trap! Most candidates guess `BLOCKED`, **but the answer is `WAITING`!** Why? Because `Thread.State.BLOCKED` is reserved exclusively for **JVM intrinsic monitor locks (`synchronized`)**. `ReentrantLock` is implemented in pure Java using **AQS (`AbstractQueuedSynchronizer`)**, which parks contending threads using **`LockSupport.park()`** — placing them in **`WAITING`** (or `TIMED_WAITING` for `tryLock(timeout, unit)`!).',
    answerMarkdown:
      '**Correct Answer: B.** Because `ReentrantLock` uses `LockSupport.park()` internally (via AQS) instead of an intrinsic `synchronized` monitor, Thread B enters **`WAITING`**, **not** `BLOCKED`.',
    options: [
      { id: 'A', text: 'BLOCKED' },
      { id: 'B', text: 'WAITING' },
      { id: 'C', text: 'TIMED_WAITING' },
      { id: 'D', text: 'RUNNABLE' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Classic jstack Thread.State distinction:
ReentrantLock lock = new ReentrantLock();

// Thread A holds lock.lock()
// Thread B calls lock.lock() -> AQS parks via LockSupport.park() -> Thread.State.WAITING!
// (Thread B would be BLOCKED ONLY for intrinsic synchronized(obj) monitor contention!)`,
    rubric: ['Knows ReentrantLock contention yields WAITING via LockSupport.park()'],
    tags: ['MCQ', 'ReentrantLock', 'Trap'],
  }),
  q({
    questionId: 'CON-TL-019',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread A calls obj.wait(2000) inside synchronized(obj). At 500ms, Thread B calls obj.notify() while still holding obj’s monitor for another 1 second. What state does Thread A enter at 500ms?',
    hint: 'Can Thread A resume inside `synchronized(obj)` while Thread B still owns `obj`?',
    mentalModel:
      'Another favorite senior trap! When Thread B calls `obj.notify()` at 500ms, Thread A is removed from the **wait set** and placed into the **entry set** — *it cannot resume executing inside `synchronized(obj)` until Thread B releases the monitor!* Because Thread B still holds `obj` for another second, Thread A transitions from **`TIMED_WAITING` → `BLOCKED`** until Thread B exits the synchronized block, at which point Thread A re-acquires the monitor and transitions **`BLOCKED` → `RUNNABLE`**!',
    answerMarkdown:
      '**Correct Answer: A.** After notification (or timeout), a waiting thread must **re-acquire the intrinsic monitor lock** before continuing. Since Thread B still holds `obj`, Thread A transitions to **`BLOCKED`** until Thread B exits the synchronized block.',
    options: [
      { id: 'A', text: 'BLOCKED (until Thread B releases the monitor lock)' },
      { id: 'B', text: 'RUNNABLE immediately at 500ms' },
      { id: 'C', text: 'Stays in TIMED_WAITING until 2000ms elapses' },
      { id: 'D', text: 'TERMINATED with IllegalMonitorStateException' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// Timeline:
// t =    0ms: Thread A calls obj.wait(2000) -> TIMED_WAITING (releases obj's monitor)
// t =  500ms: Thread B calls obj.notify() while STILL inside synchronized(obj)
//             -> Thread A leaves Wait Set, enters Entry Set -> state becomes BLOCKED!
// t = 1500ms: Thread B exits synchronized(obj) -> releases obj's monitor
//             -> Thread A re-acquires obj -> state becomes RUNNABLE and resumes!`,
    rubric: ['Understands notify() moves thread to BLOCKED if monitor is still held'],
    tags: ['MCQ', 'notify()', 'BLOCKED', 'Trap'],
  }),
];
