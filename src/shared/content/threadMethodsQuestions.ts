import type { Question } from '../types.js';

const TS = '2026-12-29T15:35:00.000Z';
const BATCH = 'CON-TM-19';
const CONCEPT = 'concurrency.threads-lifecycle.start-vs-run-join-sleep-and-daemon-threads';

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
    tags: ['Concurrency', 'start vs run', 'join', 'sleep', 'Daemon Threads'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const THREAD_METHODS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-TM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between start() and run() methods in Java?',
    hint: '**`start()`** creates a **brand-new OS thread & call stack** (callable **once**). **`run()`** is just a **normal synchronous method call** on the *caller’s* stack!',
    mentalModel:
      'I contrast these along **three exact dimensions**: **(1) Thread creation:** `start()` asks the JVM/OS (via native `start0()`) to allocate a new thread, new stack, and PC register, then invokes `run()` on that new thread — moving the thread `NEW -> RUNNABLE`. Calling `run()` directly creates **no new thread**; it executes synchronously inside the *current* thread’s call stack! **(2) Concurrency:** `start()` enables true concurrent/parallel execution; `run()` blocks the caller sequentially. **(3) Reusability:** `start()` can be called **only once** (a second call throws `IllegalThreadStateException`); `run()` can be called as many times as you like like any ordinary method.',
    answerMarkdown: [
      '| Aspect | `thread.start()` | `thread.run()` |',
      '|---|---|---|',
      '| **Creates a new thread?** | **Yes** (via native `start0()`) | **No** (runs on caller’s thread) |',
      '| **Execution** | Asynchronous / concurrent | Synchronous / sequential |',
      '| **State change** | `NEW -> RUNNABLE` | Remains `NEW` |',
      '| **Callable multiple times?** | **No** (`IllegalThreadStateException`) | **Yes** (normal method call) |',
      '| **Defined in** | `java.lang.Thread` | `Runnable` interface & `Thread` |',
    ].join('\n'),
    codeSnippet: `public class StartVsRunDemo {
    public static void main(String[] args) {
        Thread worker = new Thread(() -> {
            System.out.println("Executing task on thread: " + Thread.currentThread().getName());
        }, "billing-worker");

        // WITHOUT concurrency (MISTAKE): direct run() executes on "main"!
        worker.run();
        System.out.println("After run() -> state: " + worker.getState());
        // Output:
        // Executing task on thread: main
        // After run() -> state: NEW

        // WITH concurrency (CORRECT): start() creates a new thread & call stack!
        worker.start();
        System.out.println("After start() -> state: " + worker.getState());
        // Output (interleaved concurrently):
        // After start() -> state: RUNNABLE
        // Executing task on thread: billing-worker
    }
}`,
    rubric: ['Distinguishes new call stack vs caller stack', 'Mentions IllegalThreadStateException and state change'],
    tags: ['start()', 'run()', 'Comparison'],
  }),
  q({
    questionId: 'CON-TM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we call the start() method twice on the same thread? What happens?',
    hint: '**No!** The second `start()` always throws **`IllegalThreadStateException`** — even while the thread is still running OR after it has finished!',
    mentalModel:
      'I answer firmly: “**No.** Calling `start()` more than once on the same `Thread` instance **always throws `IllegalThreadStateException`** — whether the thread is currently `RUNNABLE`, `WAITING`, or already `TERMINATED`.” Inside `java.lang.Thread.start()`, the very first guard checks `if (threadStatus != 0) throw new IllegalThreadStateException();`. Once started, `threadStatus` never returns to `0` (`NEW`). If you need to execute the same work multiple times, either wrap the task in a **`Runnable`** and spawn a new `Thread(task)` — or better, submit it repeatedly to an **`ExecutorService`** thread pool.',
    answerMarkdown: [
      '- **No.** A second `start()` throws **`java.lang.IllegalThreadStateException`** (unchecked `RuntimeException`).',
      '- **Applies everywhere:** Happens even if the thread is still running, blocked, waiting, or already `TERMINATED`.',
      '- **Why:** `Thread.start()` checks `if (threadStatus != 0) throw new IllegalThreadStateException();` — a thread’s lifecycle transition out of `NEW` is irreversible.',
      '- **How to rerun a task:** Create a new `Thread(runnable)` or submit the `Runnable` repeatedly to an **`ExecutorService`**.',
    ].join('\n'),
    codeSnippet: `public class DoubleStartDemo {
    public static void main(String[] args) throws InterruptedException {
        Runnable emailJob = () ->
            System.out.println("Sending email on: " + Thread.currentThread().getName());

        // WITHOUT pool (BAD): reusing the same Thread instance crashes!
        Thread t = new Thread(emailJob, "email-1");
        t.start(); // OK: NEW -> RUNNABLE
        t.join();  // Wait until TERMINATED

        try {
            t.start(); // BOOM! threadStatus != 0
        } catch (IllegalThreadStateException ex) {
            System.out.println("Cannot restart thread: " + ex.getClass().getSimpleName());
        }

        // WITH ExecutorService (GOOD): reuse pooled worker threads safely!
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            pool.submit(emailJob); // Runs on pool-1-thread-1
            pool.submit(emailJob); // Runs on pool-1-thread-2
            pool.submit(emailJob); // Reuses an idle worker thread cleanly!
        }
    }
}`,
    rubric: ['Identifies IllegalThreadStateException', 'Shows ExecutorService or new Thread(runnable) solution'],
    tags: ['start()', 'IllegalThreadStateException'],
  }),
  q({
    questionId: 'CON-TM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we override the run() method in a thread? What happens if we don’t override it?',
    hint: '**Yes**, overriding `run()` is normal. If you **don’t override it** and pass **no `Runnable`**, the thread starts, executes an empty `run()`, and **immediately terminates** silently!',
    mentalModel:
      'Yes, you can override `run()` — that’s literally the entry point executed on the new thread! What happens if you **don’t** override it? Look at `Thread.run()` in the JDK source: it simply does **`if (target != null) target.run();`**. So there are **two cases**: **(1)** If you passed a `Runnable` (`new Thread(task)`), `Thread.run()` delegates to your `task.run()` — that’s actually the *recommended* design! **(2)** If you extended `Thread` with **neither** a `Runnable` **nor** an overridden `run()`, the thread starts, sees `target == null`, does absolutely nothing, and exits straight to `TERMINATED` with **no error or exception**! Also bonus trap: if you **overload** `run(int x)`, `start()` only ever invokes the **no-arg `run()`**.',
    answerMarkdown: [
      '- **Yes**, you can override `run()` (with exact signature `public void run()`).',
      '- **If you don’t override `run()`:**',
      '  - **Case A — Passed a `Runnable`:** `Thread.run()` calls `target.run()` (normal, preferred pattern).',
      '  - **Case B — Subclassed `Thread` with no `Runnable`:** `target` is `null`, so the thread starts, does **nothing**, and terminates cleanly with no error.',
      '- **Overloading trap:** `start()` **only** calls the no-arg `run()`. Any overloaded `run(String arg)` is ignored unless you invoke it manually.',
    ].join('\n'),
    codeSnippet: `// Case 1: Extending Thread WITHOUT overriding run() -> runs & exits silently!
class EmptyThread extends Thread {}

public class RunOverrideDemo {
    public static void main(String[] args) throws InterruptedException {
        Thread silent = new EmptyThread();
        silent.start();
        silent.join();
        System.out.println("EmptyThread finished with state: " + silent.getState()); // TERMINATED

        // Case 2: Passing a Runnable -> Thread.run() delegates to target.run()!
        Thread withTask = new Thread(() -> System.out.println("Delegated Runnable ran!"));
        withTask.start();
        withTask.join();

        // Case 3: Overloading run(int) -> start() ONLY invokes no-arg run()!
        Thread overloaded = new Thread() {
            @Override public void run() { System.out.println("No-arg run() called by start()"); }
            public void run(int count)  { System.out.println("Overloaded run(" + count + ") NEVER called by start()"); }
        };
        overloaded.start();
        overloaded.join();
    }
}`,
    rubric: ['Explains target.run() delegation vs no-op termination', 'Mentions overloaded run(args) is ignored by start()'],
    tags: ['run()', 'Overriding', 'Overloading'],
  }),
  q({
    questionId: 'CON-TM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the join() method in Java?',
    hint: 'Makes the **calling thread wait** until the **target thread finishes (`TERMINATED`)** (or timeout expires) — guarantees **execution order AND happens-before memory visibility**!',
    mentalModel:
      'I always highlight **both** purposes of `join()` because senior interviewers look for the second one! **(1) Ordering/coordination:** `worker.join()` pauses the *calling* thread (e.g., `main`) in **`WAITING`** (or `TIMED_WAITING` for `join(ms)`) until `worker` terminates — perfect when you launch parallel subtasks (fetch user, fetch orders) and must wait before aggregating! **(2) Memory visibility (happens-before):** Under the **Java Memory Model**, *all writes made by `worker` before it terminates are guaranteed to be visible to the thread whose `worker.join()` returns* — even without `volatile` or `synchronized`!',
    answerMarkdown: [
      '- **Primary purpose:** Forces the **current (calling) thread** to pause until the target thread reaches **`TERMINATED`** (or until timeout elapses for `join(ms)`).',
      '- **Overloads:**',
      '  - `join()` → waits indefinitely (`WAITING`).',
      '  - `join(long millis)` → waits at most `millis` (`TIMED_WAITING`).',
      '  - `join(long millis, int nanos)` → nanosecond precision variant.',
      '- **JMM guarantee:** Actions inside `threadB` **happen-before** `threadB.join()` returns in `threadA` — guaranteeing visibility of `threadB`’s results.',
      '- **Interruptible:** Throws `InterruptedException` if the *waiting* thread is interrupted.',
    ].join('\n'),
    codeSnippet: `public class JoinAggregationDemo {
    static int userCount = 0;
    static int orderCount = 0;

    public static void main(String[] args) throws InterruptedException {
        Thread userLoader = new Thread(() -> {
            sleepQuietly(400);
            userCount = 120; // Visible to main after join() due to happens-before!
        }, "user-loader");

        Thread orderLoader = new Thread(() -> {
            sleepQuietly(600);
            orderCount = 450;
        }, "order-loader");

        userLoader.start();
        orderLoader.start();

        // WITHOUT join(): main might print "Users: 0, Orders: 0"!
        // WITH join(): main waits for BOTH parallel workers (~600ms total, NOT 1000ms)!
        userLoader.join();
        orderLoader.join();

        System.out.println("Users: " + userCount + ", Orders: " + orderCount);
        // Output: Users: 120, Orders: 450
    }

    private static void sleepQuietly(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}`,
    rubric: ['Explains ordering coordination', 'Notes happens-before visibility guarantee in JMM'],
    tags: ['join()', 'Happens-Before', 'Coordination'],
  }),
  q({
    questionId: 'CON-TM-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between join() and sleep()?',
    hint: '**`sleep()`** pauses for a **fixed duration** (static method). **`join()`** pauses until **another thread finishes** (instance method) — plus **JMM visibility**!',
    mentalModel:
      'Think of `sleep()` as **“take a blind nap for N milliseconds”** and `join()` as **“wait right here until Bob finishes his work.”** In real apps, `Thread.sleep()` is a **terrible** way to wait for another thread because if the worker takes longer, you read stale data; if it finishes faster, you waste time! `join()` adapts dynamically to the worker’s exact completion time and gives you a **happens-before** memory guarantee. Also note the API shape: `sleep()` is **`static`** (always pauses the current thread), while `join()` is an **instance method** called on the *target* thread object.',
    answerMarkdown: [
      '| Aspect | `Thread.sleep(ms)` | `target.join()` / `join(ms)` |',
      '|---|---|---|',
      '| **Method type** | **`static`** (`Thread.sleep`) | **Instance** (`worker.join`) |',
      '| **Waits for** | A fixed clock duration | Target thread to terminate (or timeout) |',
      '| **State entered** | Always `TIMED_WAITING` | `WAITING` (or `TIMED_WAITING` with timeout) |',
      '| **Monitor locks** | **Keeps** all held locks | Internally calls `target.wait()` (releases `target`’s lock, NOT unrelated locks) |',
      '| **Happens-before** | No inter-thread visibility guarantee | **Yes** — target writes visible after `join()` returns |',
      '| **Real-world use** | Polling delay / retry backoff | Waiting for worker completion |',
    ].join('\n'),
    codeSnippet: `public class JoinVsSleepDemo {
    static volatile String result = "NOT_READY";

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            try { Thread.sleep(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            result = "REPORT_DONE";
        });
        worker.start();

        // WITHOUT join (FRAGILE): guessing with sleep(200) wakes up too early!
        // Thread.sleep(200); -> prints "NOT_READY"
        // Thread.sleep(5000); -> wastes 4.5 seconds!

        // WITH join (EXACT): wakes up the moment worker finishes (~500ms)!
        worker.join();
        System.out.println("Result after join(): " + result); // REPORT_DONE
    }
}`,
    rubric: ['Distinguishes static sleep vs instance join', 'Explains why join beats sleep for coordination'],
    tags: ['join()', 'sleep()', 'Comparison'],
  }),
  q({
    questionId: 'CON-TM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a thread calls sleep() while holding a synchronized lock?',
    hint: 'It **KEEPS the lock** the entire time it sleeps — starving every other thread waiting for that monitor in **`BLOCKED`** state!',
    mentalModel:
      'If a thread calls `Thread.sleep()` while holding a `synchronized` monitor lock (or a `ReentrantLock`), **it does NOT release the lock!** The sleeping thread enters **`TIMED_WAITING`**, and every other thread trying to enter a synchronized block guarded by that same monitor gets stuck in **`BLOCKED`** until the sleeper wakes up and exits the block! In production, calling `sleep()` or blocking I/O inside a `synchronized` block is a classic **throughput killer** — keep synchronized sections as tiny as possible, or use **`wait()`** when you actually need to release the lock while waiting for a condition.',
    answerMarkdown: [
      '- The sleeping thread enters **`TIMED_WAITING`** and **retains ownership of every lock** it holds.',
      '- Other threads trying to acquire the same monitor lock enter **`BLOCKED`** until the sleeper wakes up *and* exits the `synchronized` block.',
      '- **Also true for `ReentrantLock`:** `sleep()` never releases explicit locks either.',
      '- **Fix:** Move `sleep()` **outside** the `synchronized` block — or use `lock.wait(ms)` if you want to release the monitor while waiting.',
    ].join('\n'),
    codeSnippet: `public class SleepHoldsLockDemo {
    private static final Object LOCK = new Object();

    public static void main(String[] args) throws InterruptedException {
        Thread holder = new Thread(() -> {
            synchronized (LOCK) {
                System.out.println("[Holder] Acquired LOCK, sleeping 2s...");
                try { Thread.sleep(2000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                System.out.println("[Holder] Woke up and releasing LOCK!");
            }
        }, "holder");

        Thread waiter = new Thread(() -> {
            System.out.println("[Waiter] Trying to acquire LOCK...");
            synchronized (LOCK) { // Stuck BLOCKED for the FULL 2 seconds!
                System.out.println("[Waiter] Finally acquired LOCK!");
            }
        }, "waiter");

        holder.start();
        Thread.sleep(100);
        waiter.start();
        Thread.sleep(100);

        System.out.println("Holder state: " + holder.getState()); // TIMED_WAITING
        System.out.println("Waiter state: " + waiter.getState()); // BLOCKED
    }
}`,
    rubric: ['Clearly states lock is NOT released', 'Shows waiter enters BLOCKED and how to avoid it'],
    tags: ['sleep()', 'synchronized', 'Lock Contention'],
  }),
  q({
    questionId: 'CON-TM-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Thread.sleep() and Object.wait()?',
    hint: 'Hit the **5 core differences**: **Class**, **Monitor requirement**, **Lock release**, **How it wakes up**, and **Thread.State**!',
    mentalModel:
      'I always hit these **5 crisp differences**: **(1) Class:** `sleep()` is a static method on `Thread`; `wait()` is an instance method on `Object`. **(2) Lock requirement:** `sleep()` can be called anywhere; `wait()` **must** be called inside a `synchronized` block holding *that object’s* monitor (else `IllegalMonitorStateException`). **(3) Lock release:** `sleep()` **keeps** all locks; `wait()` **releases** that object’s monitor lock! **(4) Wake-up:** `sleep()` wakes up automatically after time expires (or interrupt); `wait()` wakes up on `notify()`/`notifyAll()` (or timeout/interrupt). **(5) State:** `sleep(ms)` → `TIMED_WAITING`; `wait()` → `WAITING` (`wait(ms)` → `TIMED_WAITING`).',
    answerMarkdown: [
      '| Aspect | `Thread.sleep(ms)` | `obj.wait()` / `obj.wait(ms)` |',
      '|---|---|---|',
      '| **Defined on** | `Thread` (`static`) | `Object` (instance) |',
      '| **Requires `synchronized`?** | **No** | **Yes** (else `IllegalMonitorStateException`) |',
      '| **Releases monitor lock?** | **No — keeps all locks** | **Yes — releases `obj`’s monitor** |',
      '| **Wake-up mechanism** | Timeout expires or `interrupt()` | `notify()` / `notifyAll()`, timeout, or `interrupt()` |',
      '| **State entered** | `TIMED_WAITING` | `WAITING` (or `TIMED_WAITING` with timeout) |',
      '| **Primary purpose** | Delay / pause execution | Inter-thread condition signaling |',
    ].join('\n'),
    codeSnippet: `public class SleepVsWaitDemo {
    private static final Object MONITOR = new Object();
    private static boolean ready = false;

    public static void main(String[] args) throws InterruptedException {
        Thread consumer = new Thread(() -> {
            synchronized (MONITOR) {
                // ALWAYS guard wait() inside a while loop (handles spurious wakeups!)
                while (!ready) {
                    try {
                        System.out.println("[Consumer] Waiting & RELEASING monitor...");
                        MONITOR.wait(); // Releases MONITOR so Producer can enter!
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        return;
                    }
                }
                System.out.println("[Consumer] Resumed! Data is ready.");
            }
        }, "consumer");

        Thread producer = new Thread(() -> {
            synchronized (MONITOR) { // Succeeds immediately because wait() released MONITOR!
                System.out.println("[Producer] Preparing data & notifying...");
                ready = true;
                MONITOR.notifyAll();
            }
        }, "producer");

        consumer.start();
        Thread.sleep(100);
        producer.start();
        consumer.join();
        producer.join();
    }
}`,
    rubric: ['Covers all 5 key differences accurately', 'Includes while(!condition) guard around wait()'],
    tags: ['sleep()', 'wait()', 'Comparison'],
  }),
  q({
    questionId: 'CON-TM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are daemon threads in Java, and how are they different from user threads?',
    hint: '**User (non-daemon) threads** keep the JVM alive. **Daemon threads** are **low-priority background helpers** (like GC!) — the JVM exits as soon as **zero user threads** remain!',
    mentalModel:
      'Think of **user threads** as **main chefs** in a kitchen and **daemon threads** as **janitors/background helpers**! As long as even **one user thread** is still running, the JVM stays alive. The instant the **last user thread terminates**, the JVM **immediately shuts down without waiting for daemon threads to finish**! Classic JVM examples of daemon threads are the **Garbage Collector**, **JIT compiler threads**, and **health-check/cache-cleanup timers**. Because daemon threads can be killed mid-execution, **never** run critical DB writes, file flushes, or transactions inside a daemon thread!',
    answerMarkdown: [
      '| Aspect | User Thread (Non-Daemon) | Daemon Thread |',
      '|---|---|---|',
      '| **Default?** | Yes (e.g., `main` and threads spawned from it) | No (must call `setDaemon(true)` before `start()`) |',
      '| **Keeps JVM alive?** | **Yes** — JVM waits until ALL finish | **No** — JVM exits when last user thread ends |',
      '| **On JVM exit** | Finishes normally | **Abruptly terminated** (`finally` may NOT run!) |',
      '| **Examples** | Request handlers, batch jobs, `main` | GC, JIT compiler, metrics/heartbeat background tasks |',
    ].join('\n'),
    codeSnippet: `public class DaemonVsUserDemo {
    public static void main(String[] args) throws InterruptedException {
        Thread daemon = new Thread(() -> {
            try {
                while (true) {
                    System.out.println("[Daemon] Heartbeat check...");
                    Thread.sleep(300);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                // WARNING: Typically NEVER executes when JVM exits!
                System.out.println("[Daemon] Cleanup finally block!");
            }
        }, "heartbeat-daemon");

        daemon.setDaemon(true); // MUST be called BEFORE start()!
        daemon.start();

        System.out.println("Is daemon? " + daemon.isDaemon()); // true
        Thread.sleep(700);
        System.out.println("[Main] Exiting — JVM will terminate daemon automatically!");
    }
}`,
    rubric: ['Distinguishes JVM shutdown behavior', 'Notes unsafe for I/O/DB writes and finally caveat'],
    tags: ['Daemon Threads', 'User Threads'],
  }),
  q({
    questionId: 'CON-TM-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you create a daemon thread, and what happens if all user threads terminate while daemon threads are still running?',
    hint: 'Call **`t.setDaemon(true)` BEFORE `t.start()`** (or use a `ThreadFactory` in `ExecutorService`). When all user threads finish, the **JVM terminates immediately**!',
    mentalModel:
      'Creating a daemon thread takes **one line**: call **`thread.setDaemon(true)` BEFORE calling `thread.start()`**! (With `ExecutorService`, pass a custom `ThreadFactory` that calls `t.setDaemon(true)` before returning the thread.) Note that **daemon status is inherited** — any new thread spawned *by* a daemon thread is automatically a daemon too unless you explicitly call `setDaemon(false)`. And when the last user thread finishes, the **JVM does NOT wait** for daemon threads: it stops them abruptly and exits, meaning **`finally` blocks and resource closes inside daemon threads may never run**!',
    answerMarkdown: [
      '- **How to create:**',
      '  1. Call `thread.setDaemon(true)` **before** `thread.start()`.',
      '  2. For thread pools: supply a custom `ThreadFactory` that sets `t.setDaemon(true)`.',
      '  3. Note: **Child threads inherit** their parent’s daemon status by default.',
      '- **When all user threads terminate:** The JVM **exits immediately**, abandoning all running daemon threads — **`finally` blocks are NOT guaranteed to execute**.',
    ].join('\n'),
    codeSnippet: `// 1. Standalone daemon thread
Thread cleanup = new Thread(() -> System.out.println("Cleaning temp cache..."));
cleanup.setDaemon(true); // MUST precede start()
cleanup.start();

// 2. Production pattern: ExecutorService with daemon ThreadFactory
ThreadFactory daemonFactory = runnable -> {
    Thread t = new Thread(runnable, "metrics-daemon");
    t.setDaemon(true); // Marks every pooled worker as daemon
    return t;
};

ExecutorService scheduler = Executors.newSingleThreadExecutor(daemonFactory);
scheduler.submit(() -> System.out.println("Pushing metrics asynchronously..."));
// Even if main forgets scheduler.shutdown(), this pool won't block JVM exit!`,
    rubric: ['Shows setDaemon(true) before start() and ThreadFactory', 'Notes immediate JVM exit and unexecuted finally blocks'],
    tags: ['Daemon Threads', 'ThreadFactory'],
  }),
  q({
    questionId: 'CON-TM-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we change a thread from daemon to user thread or vice versa after it has started?',
    hint: '**No!** Calling `setDaemon(...)` after `start()` **immediately throws `IllegalThreadStateException`**.',
    mentalModel:
      'I answer immediately: “**No.** Calling `setDaemon(true)` or `setDaemon(false)` after `start()` has been invoked **throws `IllegalThreadStateException`** — and that includes calling `Thread.currentThread().setDaemon(...)` on the already-running `main` thread!” Internally, `Thread.setDaemon()` checks `if (isAlive()) throw new IllegalThreadStateException();`. The daemon flag must be decided while the thread is still in the **`NEW`** state.',
    answerMarkdown: [
      '- **No.** You cannot toggle daemon/user status once a thread has started.',
      '- **What happens:** Throws **`IllegalThreadStateException`** (unchecked).',
      '- **Why:** `Thread.setDaemon()` checks `if (isAlive()) throw new IllegalThreadStateException();` — the JVM needs to know which threads keep the process alive from the moment the thread begins.',
      '- **Includes `main`:** `Thread.currentThread().setDaemon(true)` throws immediately because `main` is already alive!',
    ].join('\n'),
    codeSnippet: `Thread worker = new Thread(() -> {
    try { Thread.sleep(200); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});

// RIGHT: change BEFORE start() while thread is NEW
worker.setDaemon(true);
worker.start();

// WRONG: change AFTER start() -> IllegalThreadStateException!
try {
    worker.setDaemon(false);
} catch (IllegalThreadStateException e) {
    System.out.println("Caught after start(): " + e.getClass().getSimpleName());
}

// WRONG: even main is already alive!
try {
    Thread.currentThread().setDaemon(true);
} catch (IllegalThreadStateException e) {
    System.out.println("Cannot make main daemon: " + e.getClass().getSimpleName());
}`,
    rubric: ['Identifies IllegalThreadStateException', 'Notes applies to both true->false and false->true and main'],
    tags: ['Daemon Threads', 'setDaemon()', 'Exception'],
  }),
  q({
    questionId: 'CON-TM-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You create a thread and call its run() method directly instead of start(). What happens to the execution, and which thread executes the code?',
    hint: 'No new thread is created — it runs **synchronously on the caller’s thread** (e.g., `main`), leaving the `Thread` object in **`NEW`** state!',
    mentalModel:
      'If you call `worker.run()` directly, **zero new thread is created**! Java treats it like any plain method call: it executes **synchronously on the caller’s thread** (usually `main`), blocks the caller until `run()` finishes, prints `main` for `Thread.currentThread().getName()`, and leaves `worker.getState()` permanently in **`NEW`**! In real applications, this silently destroys concurrency — everything runs single-threaded.',
    answerMarkdown: [
      '- **Which thread executes?** The **calling thread** (e.g., `main`), **NOT** the new `worker` thread.',
      '- **Execution behavior:** Strictly **synchronous / sequential** — the caller waits for `run()` to return before executing the next line.',
      '- **State of `worker`:** Remains **`NEW`** (`worker.isAlive()` is `false`).',
      '- **Exception impact:** Any uncaught exception propagates directly up the caller’s stack (can be caught by the caller’s `try/catch`!).',
    ].join('\n'),
    codeSnippet: `public class DirectRunTrap {
    public static void main(String[] args) {
        Thread worker = new Thread(() -> {
            System.out.println("Step 2: inside run() on -> " + Thread.currentThread().getName());
            throw new RuntimeException("Oops!");
        }, "worker-1");

        System.out.println("Step 1: before worker.run()");
        try {
            // Executes synchronously on "main"! Exception IS caught here!
            worker.run();
        } catch (RuntimeException e) {
            System.out.println("Step 3: main caught exception because NO new thread was started!");
        }
        System.out.println("Worker state: " + worker.getState()); // NEW
    }
}`,
    rubric: ['Identifies caller thread execution and NEW state', 'Mentions synchronous order and exception propagation'],
    tags: ['Scenario', 'run()', 'Trap'],
  }),
  q({
    questionId: 'CON-TM-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A starts Thread B and immediately calls join() on it. What happens if Thread B takes 10 seconds to complete?',
    hint: 'Thread A waits in **`WAITING`** for the full **10 seconds** (unless interrupted) — use **`join(timeoutMs)`** in production to avoid indefinite blocking!',
    mentalModel:
      'Thread A enters **`WAITING`** and **blocks for the entire 10 seconds** until Thread B finishes (`TERMINATED`). Only then does Thread A transition back to `RUNNABLE` and execute the line right after `threadB.join()` — with full visibility of Thread B’s memory writes! If Thread B *hangs forever* (say, stuck on a dead HTTP endpoint), Thread A hangs forever too — which is why in production microservices we always pass a **bounded timeout** (`threadB.join(3000)` or `future.get(3, TimeUnit.SECONDS)`) so callers stay resilient!',
    answerMarkdown: [
      '- **Thread A’s state:** **`WAITING`** for all ~10 seconds until Thread B finishes.',
      '- **After 10 seconds:** Thread B reaches `TERMINATED`, JVM notifies waiters on Thread B, and Thread A wakes back into **`RUNNABLE`**.',
      '- **Risk:** If Thread B hangs indefinitely, Thread A hangs forever too (thread starvation).',
      '- **Production fix:** Use a bounded timeout (`threadB.join(2000)` or `CompletableFuture.orTimeout(...)`).',
    ].join('\n'),
    codeSnippet: `Thread threadB = new Thread(() -> {
    System.out.println("[B] Starting 10-second job...");
    try { Thread.sleep(10_000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    System.out.println("[B] Finished!");
}, "thread-B");

long start = System.currentTimeMillis();
threadB.start();
threadB.join(); // Caller (Thread A) waits ~10,000ms in WAITING state!
long elapsed = System.currentTimeMillis() - start;

System.out.println("[A] Resumed after " + elapsed + " ms");
// Output: [A] Resumed after ~10002 ms`,
    rubric: ['States Thread A waits 10s in WAITING', 'Recommends bounded timeout for production safety'],
    tags: ['Scenario', 'join()', 'Timeouts'],
  }),
  q({
    questionId: 'CON-TM-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A acquires a synchronized lock and calls Thread.sleep(5000). Can Thread B acquire the same lock during those five seconds? Why?',
    hint: '**No!** `Thread.sleep()` **never releases locks** — Thread B stays **`BLOCKED`** until Thread A wakes up AND exits the synchronized block.',
    mentalModel:
      '**No — Thread B cannot acquire that lock during those 5 seconds!** Because `Thread.sleep()` only pauses CPU execution (moving Thread A to **`TIMED_WAITING`**) and **does NOT release any intrinsic monitor lock** (`synchronized`) or explicit `Lock`! So Thread B stays stuck in **`BLOCKED`** for the entire 5 seconds until Thread A wakes up and exits the `synchronized` block.',
    answerMarkdown: [
      '- **Answer:** **No.**',
      '- **Why:** `Thread.sleep(5000)` pauses Thread A in **`TIMED_WAITING`** while **keeping ownership of the monitor lock**.',
      '- **Thread B’s state:** **`BLOCKED`** waiting at the `synchronized` entry boundary until Thread A finishes sleeping *and* exits the synchronized block.',
      '- **If you want Thread B to acquire the lock while A waits:** Use **`lock.wait(5000)`** instead of `Thread.sleep(5000)`.',
    ].join('\n'),
    codeSnippet: `Object sharedLock = new Object();

Thread threadA = new Thread(() -> {
    synchronized (sharedLock) {
        System.out.println("[A] Holding lock & sleeping 5s (lock NOT released!)");
        try { Thread.sleep(5000); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
    System.out.println("[A] Exited synchronized block -> lock finally released!");
}, "thread-A");

Thread threadB = new Thread(() -> {
    long waitStart = System.currentTimeMillis();
    synchronized (sharedLock) {
        System.out.println("[B] Acquired lock after waiting " + (System.currentTimeMillis() - waitStart) + " ms");
    }
}, "thread-B");

threadA.start();
Thread.sleep(100);
threadB.start();
// Thread B prints: [B] Acquired lock after waiting ~4900 ms`,
    rubric: ['Answers No with lock retention reason', 'Contrasts sleep() vs wait()'],
    tags: ['Scenario', 'sleep()', 'BLOCKED'],
  }),
  q({
    questionId: 'CON-TM-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Your application has only daemon threads running, and the main thread has completed execution. What happens to those daemon threads?',
    hint: 'Once `main` (the last user thread) exits, the **JVM shuts down immediately** and **abruptly kills all daemon threads**!',
    mentalModel:
      'Since `main` was the last **user (non-daemon) thread**, the instant it finishes, **zero user threads remain** — so the **JVM shuts down immediately and terminates all remaining daemon threads abruptly**! They do **not** get to finish their loops, and their **`finally` blocks are NOT guaranteed to run**. If those daemon threads were halfway through flushing a file or writing a database transaction, that data could be lost or corrupted — which is why daemons should strictly run safe, disposable background tasks.',
    answerMarkdown: [
      '- The **JVM terminates immediately** as soon as the last user thread (`main`) exits.',
      '- All remaining **daemon threads are killed abruptly** without waiting for them to complete.',
      '- **`finally` blocks** and `try-with-resources` closes inside daemon threads are **not guaranteed to execute**.',
      '- **Design rule:** Keep critical persistence/cleanup on **non-daemon** threads (with graceful shutdown hooks if needed).',
    ].join('\n'),
    codeSnippet: `public class DaemonExitScenario {
    public static void main(String[] args) throws InterruptedException {
        Thread daemon = new Thread(() -> {
            try {
                for (int i = 1; i <= 10; i++) {
                    System.out.println("[Daemon] tick " + i);
                    Thread.sleep(400);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                // Usually NEVER printed when main exits!
                System.out.println("[Daemon] finally block executed");
            }
        });
        daemon.setDaemon(true);
        daemon.start();

        Thread.sleep(1000);
        System.out.println("[Main] Done! JVM exits right now.");
        // Output stops around tick 2 or 3 — tick 4..10 and finally NEVER run!
    }
}`,
    rubric: ['Explains immediate JVM shutdown', 'Notes finally blocks are not guaranteed to run'],
    tags: ['Scenario', 'Daemon Threads', 'JVM Exit'],
  }),
  q({
    questionId: 'CON-TM-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You call join(2000) on a thread, but that thread is still running after two seconds. What happens to the calling thread?',
    hint: 'The calling thread **wakes up and resumes execution** — **it does NOT throw a `TimeoutException`** and **does NOT cancel the target thread**!',
    mentalModel:
      'After 2 seconds, the **calling thread wakes up from `TIMED_WAITING` and resumes normal execution**! Here are the **two traps** interviewers check right after: **(1)** `join(2000)` does **NOT throw a `TimeoutException`** — it returns silently (`void`), so you **must** check `if (worker.isAlive())` if you want to know whether the worker actually finished or timed out! **(2)** `join(2000)` does **NOT stop or interrupt** the target thread — `worker` keeps running in the background until it finishes on its own (or you explicitly call `worker.interrupt()`)!',
    answerMarkdown: [
      '- The **calling thread resumes execution** normally after ~2 seconds (exits `TIMED_WAITING` → `RUNNABLE`).',
      '- **No exception is thrown:** Unlike `Future.get(2, SECONDS)`, `Thread.join(2000)` returns `void` silently on timeout!',
      '- **Target thread keeps running:** `join(2000)` does **not** cancel or interrupt the target thread.',
      '- **How to detect timeout:** Check `worker.isAlive()` right after `worker.join(2000)` returns.',
    ].join('\n'),
    codeSnippet: `Thread slowWorker = new Thread(() -> {
    try { Thread.sleep(5000); } catch (InterruptedException e) {
        System.out.println("[Worker] Interrupted & stopping!");
        Thread.currentThread().interrupt();
    }
    System.out.println("[Worker] Worker exiting.");
}, "slow-worker");

slowWorker.start();
slowWorker.join(2000); // Waits at most 2s (TIMED_WAITING) — returns void!

// IMPORTANT: Always check isAlive() because join(ms) does NOT throw TimeoutException!
if (slowWorker.isAlive()) {
    System.out.println("[Caller] Timed out after 2s! Worker is still running.");
    slowWorker.interrupt(); // Explicitly ask worker to cancel if you don't want a stray thread
} else {
    System.out.println("[Caller] Worker completed within 2s!");
}`,
    rubric: ['Notes caller resumes silently without TimeoutException', 'Checks isAlive() and notes target thread keeps running'],
    tags: ['Scenario', 'join(timeout)', 'Trap'],
  }),
  q({
    questionId: 'CON-TM-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call worker.setDaemon(true) AFTER calling worker.start()?',
    hint: '`Thread.setDaemon()` checks `isAlive()` first.',
    mentalModel:
      'Changing daemon status on an already-started thread **always throws `IllegalThreadStateException`**. Daemon status must be configured strictly while the thread is still in the `NEW` state.',
    answerMarkdown:
      '**Correct Answer: B.** `Thread.setDaemon()` checks `if (isAlive()) throw new IllegalThreadStateException();` — you can only set daemon status before calling `start()`.',
    options: [
      { id: 'A', text: 'The thread smoothly switches to daemon mode on its next context switch.' },
      { id: 'B', text: 'IllegalThreadStateException is thrown immediately.' },
      { id: 'C', text: 'The call is silently ignored.' },
      { id: 'D', text: 'It causes a compile-time error.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `Thread worker = new Thread(() -> {
    try {
        Thread.sleep(500);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});

// RIGHT: configure daemon flag BEFORE start() while state == NEW
worker.setDaemon(true);
worker.start();

// WRONG: calling setDaemon() after start() ALWAYS throws IllegalThreadStateException!
try {
    worker.setDaemon(false);
} catch (IllegalThreadStateException ex) {
    System.out.println("Cannot change daemon flag after start(): " + ex.getClass().getSimpleName());
}`,
    rubric: ['Identifies IllegalThreadStateException'],
    tags: ['MCQ', 'Daemon Threads', 'Trap'],
  }),
  q({
    questionId: 'CON-TM-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A daemon thread is running inside a try { ... } finally { closeDbConnection(); } block when the last user thread finishes. What is guaranteed?',
    hint: 'Remember **how abruptly the JVM exits** when zero user threads remain.',
    mentalModel:
      'When the last user thread terminates, the JVM **halts immediately without unwinding daemon thread stacks** — so `finally` blocks inside daemon threads are **NOT guaranteed to run**! That’s why you should never trust daemon threads with critical database writes or resource flushing.',
    answerMarkdown:
      '**Correct Answer: C.** The JVM exits immediately when the last user thread terminates and **does not guarantee** execution of `finally` blocks in daemon threads.',
    options: [
      { id: 'A', text: 'The JVM always waits for the daemon thread’s finally block to complete.' },
      { id: 'B', text: 'The JVM waits up to 30 seconds before killing the daemon thread.' },
      { id: 'C', text: 'The JVM exits immediately; the finally block is NOT guaranteed to execute.' },
      { id: 'D', text: 'The daemon thread automatically promotes itself to a user thread during finally.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// NEVER put critical DB flushes, transactions, or file writes in a daemon thread!
Thread daemon = new Thread(() -> {
    try {
        writeAuditLogToDisk(); // Might be killed mid-write!
    } finally {
        // NOT guaranteed to execute when the last user thread exits!
        closeDbConnection();
    }
});
daemon.setDaemon(true);
daemon.start();

// As soon as main (last user thread) finishes, JVM shuts down immediately!`,
    rubric: ['Knows daemon finally blocks are not guaranteed on JVM exit'],
    tags: ['MCQ', 'Daemon Threads', 'finally'],
  }),
  q({
    questionId: 'CON-TM-018',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when the main thread executes Thread.currentThread().join(); with no timeout?',
    hint: 'Think about **what `join()` waits for**: the target thread to reach `TERMINATED`.',
    mentalModel:
      'Classic self-deadlock trap! `main` waits for `main` to terminate — which can never happen because `main` itself is stuck waiting in `WAITING`! There is **no exception thrown**; the program simply hangs forever until killed externally (or interrupted by another thread).',
    answerMarkdown:
      '**Correct Answer: B.** Calling `join()` on the current thread causes a **permanent self-deadlock** — the thread waits forever in **`WAITING`** for itself to terminate!',
    options: [
      { id: 'A', text: 'It throws IllegalThreadStateException immediately.' },
      { id: 'B', text: 'It deadlocks forever (the thread waits in WAITING for itself to terminate).' },
      { id: 'C', text: 'It returns immediately as a no-op.' },
      { id: 'D', text: 'It throws DeadlockDetectedException.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `public static void main(String[] args) throws InterruptedException {
    System.out.println("Before self-join — main state: " + Thread.currentThread().getState());

    // SELF-DEADLOCK FOREVER!
    // main enters WAITING waiting for main to reach TERMINATED — which can never happen!
    // No exception is thrown; the JVM hangs indefinitely until killed externally.
    Thread.currentThread().join();

    System.out.println("This line is NEVER reached!");
}
// Output:
// Before self-join — main state: RUNNABLE
// (... hangs forever ...)`,
    rubric: ['Recognizes self-join deadlock trap'],
    tags: ['MCQ', 'join()', 'Deadlock', 'Trap'],
  }),
  q({
    questionId: 'CON-TM-019',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside main(), you create Thread worker = new Thread(task); worker.start(); and then call worker.sleep(3000);. Which thread actually sleeps for 3 seconds?',
    hint: 'Check whether **`sleep()` is `static` or an instance method** on `java.lang.Thread`!',
    mentalModel:
      'One of Java’s trickiest classic interview gotchas! **`Thread.sleep()` is a `static` method!** Even though Java lets you write `worker.sleep(3000)`, the compiler resolves it strictly to **`Thread.sleep(3000)`** — which **always puts the *currently executing* thread (`main`) to sleep**, NOT `worker`! Always write `Thread.sleep(...)` on the class name so nobody gets misled.',
    answerMarkdown:
      '**Correct Answer: A.** Because `Thread.sleep()` is **`static`**, calling `worker.sleep(3000)` compiles to `Thread.sleep(3000)` and pauses the **currently executing thread (`main`)**, leaving `worker` running unaffected!',
    options: [
      { id: 'A', text: 'The main thread sleeps for 3 seconds; worker keeps running unaffected.' },
      { id: 'B', text: 'The worker thread sleeps for 3 seconds; main continues immediately.' },
      { id: 'C', text: 'Both main and worker sleep for 3 seconds.' },
      { id: 'D', text: 'It throws IllegalMonitorStateException at runtime.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `public static void main(String[] args) throws InterruptedException {
    Thread worker = new Thread(() -> {
        System.out.println("[Worker] Running freely without sleeping!");
    }, "worker-1");
    worker.start();

    // TRAP: sleep() is a STATIC method on Thread!
    // Even written as worker.sleep(3000), javac compiles it to Thread.sleep(3000),
    // which ALWAYS pauses the CURRENTLY executing thread (main), NOT worker!
    worker.sleep(3000);

    System.out.println("[Main] Just woke up after 3 seconds!");
}
// Best practice: always call Thread.sleep(...) on the class name, never on an instance.`,
    rubric: ['Identifies Thread.sleep() is static and always pauses current thread'],
    tags: ['MCQ', 'sleep()', 'Static Trap'],
  }),
];
