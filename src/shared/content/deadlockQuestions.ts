import type { Question } from '../types.js';

const TS = '2026-12-29T17:10:00.000Z';
const BATCH = 'CON-DL-19';
const CONCEPT = 'concurrency.deadlocks-safety-issues.deadlock-conditions-detection-and-prevention';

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
    groupName: 'Deadlocks & Safety Issues',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'Deadlock', 'ThreadMXBean', 'Prevention'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const DEADLOCK_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-DL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a deadlock in Java, and how does it occur in multithreaded applications?',
    hint: 'Two or more threads **permanently stuck waiting for each other to release locks** — **0% CPU, zero progress forever**, and the **JVM does NOT auto-recover!**',
    mentalModel:
      'Picture **two cars meeting head-on on a one-lane bridge** where neither driver is willing to reverse! In Java, a **deadlock** occurs when Thread A holds `Lock 1` and waits for `Lock 2`, while Thread B holds `Lock 2` and waits for `Lock 1`. Both threads sit permanently in **`BLOCKED`** (for `synchronized`) or **`WAITING`** (for `ReentrantLock`), burning **0% CPU** and **never recovering on their own** — because the JVM never forcibly steals monitor locks! In production, deadlocks often look like a “frozen” service with healthy low CPU and climbing queued HTTP requests.',
    answerMarkdown: [
      '- **Definition:** A permanent stall where two or more threads wait indefinitely for resources/locks held by each other (a **cycle** in the wait-for graph).',
      '- **Typical symptom:** Request threads hang, latency explodes, **CPU usage drops near 0%**.',
      '- **No auto-recovery:** The JVM does **not** detect and kill/rollback deadlocked threads automatically — prevention is critical!',
      '- **Note:** Deadlocks can also involve **resource pools** (e.g., database connection pools) or **thread pool starvation** (a task waiting on `future.get()` of a subtask stuck in the same pool!).',
    ].join('\n'),
    codeSnippet: `// Classic 2-thread AB-BA deadlock wait-for cycle:
//
//   Thread A ──holds──> Lock 1 <──waits for── Thread B
//      |                                         ^
//      +────waits for──> Lock 2 <────holds───────+
//
//   CPU usage: ~0% | Thread states: BLOCKED / WAITING
//   JVM does NOT auto-recover — permanent stall until process restart!`,
    rubric: ['Defines cyclic permanent wait and notes JVM has no auto-recovery'],
    tags: ['Deadlock', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-DL-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the four necessary conditions for a deadlock to occur?',
    hint: 'The **4 Coffman Conditions** — break **ANY ONE** of them and a deadlock becomes **mathematically impossible**: **(1) Mutual Exclusion**, **(2) Hold and Wait**, **(3) No Preemption**, **(4) Circular Wait**!',
    mentalModel:
      'Every interviewer expects you to name all **4 Coffman Conditions** cleanly — and **pair each one with how to break it in Java**: **(1) Mutual Exclusion** (only 1 thread holds a lock at a time — break with *immutability / lock-free CAS / `ThreadLocal`*). **(2) Hold and Wait** (thread holds Lock 1 while waiting for Lock 2 — break with *`tryLock()` releasing Lock 1 if Lock 2 fails!*). **(3) No Preemption** (locks can’t be forcibly taken away — break with *timed `tryLock(timeout)` / `lockInterruptibly()`*). **(4) Circular Wait** (cycle A → B → A — break with *strict global **lock ordering***!).',
    answerMarkdown: [
      'A deadlock can happen **if and only if ALL 4 Coffman conditions hold simultaneously**:',
      '1. **Mutual Exclusion:** Resource can be held by only one thread at a time *(break via immutability / `Atomic*` / `ConcurrentHashMap`)*.',
      '2. **Hold and Wait:** A thread holds at least one lock while waiting for another *(break via `tryLock()` dropping held lock on failure)*.',
      '3. **No Preemption:** Locks cannot be forcibly reclaimed; only the owner releases them *(break via timed `tryLock(t, unit)` / cooperative timeout)*.',
      '4. **Circular Wait:** A closed cycle of threads waiting on each other *(break via **canonical global lock ordering** — the #1 practical fix!)*.',
    ].join('\n'),
    codeSnippet: `// Memory hook for Coffman's 4 necessary conditions: "M - H - N - C"
//   M - Mutual Exclusion  -> break via immutability / Atomic* / ThreadLocal
//   H - Hold and Wait     -> break via tryLock() dropping lock1 if lock2 fails
//   N - No Preemption     -> break via timed tryLock(timeout, unit) backoff
//   C - Circular Wait     -> break via consistent global LOCK ORDERING (#1 practical fix!)
//
// Break ANY ONE of these 4 -> deadlock is mathematically IMPOSSIBLE!`,
    rubric: ['Names all 4 Coffman conditions accurately and pairs each with a prevention strategy'],
    tags: ['Deadlock', 'Coffman Conditions'],
  }),
  q({
    questionId: 'CON-DL-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can you create a deadlock using synchronized blocks in Java?',
    hint: 'Create **`lock1`** and **`lock2`**. Thread 1 locks **`lock1` → sleeps 50ms → locks `lock2`**. Thread 2 locks **`lock2` → sleeps 50ms → locks `lock1`**!',
    mentalModel:
      'Easy classic demo to reproduce in 15 lines (and super useful for testing `jstack` / `ThreadMXBean`!): Thread 1 acquires `LOCK_1`, sleeps briefly (so Thread 2 reliably grabs `LOCK_2`), then tries to acquire `LOCK_2`. Thread 2 acquires `LOCK_2`, sleeps briefly, then tries to acquire `LOCK_1`. Instant deterministic **AB–BA deadlock**!',
    answerMarkdown: [
      '- Define two shared lock objects: `LOCK_1` and `LOCK_2`.',
      '- Thread 1 acquires `LOCK_1`, pauses briefly, then attempts `LOCK_2`.',
      '- Thread 2 acquires `LOCK_2`, pauses briefly, then attempts `LOCK_1`.',
      '- Result: Both threads hang permanently in **`BLOCKED`** state.',
    ].join('\n'),
    codeSnippet: `public class DeadlockDemo {
    private static final Object LOCK_1 = new Object();
    private static final Object LOCK_2 = new Object();

    public static void main(String[] args) {
        Thread t1 = new Thread(() -> {
            synchronized (LOCK_1) {
                System.out.println("[T1] Acquired LOCK_1, waiting for LOCK_2...");
                sleepQuietly(100); // Ensures T2 acquires LOCK_2 first
                synchronized (LOCK_2) {
                    System.out.println("[T1] Acquired LOCK_2!"); // NEVER reached!
                }
            }
        }, "worker-1");

        Thread t2 = new Thread(() -> {
            synchronized (LOCK_2) {
                System.out.println("[T2] Acquired LOCK_2, waiting for LOCK_1...");
                sleepQuietly(100);
                synchronized (LOCK_1) {
                    System.out.println("[T2] Acquired LOCK_1!"); // NEVER reached!
                }
            }
        }, "worker-2");

        t1.start();
        t2.start();
    }

    private static void sleepQuietly(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }
}`,
    rubric: ['Demonstrates clean reproducible AB-BA deadlock with two synchronized blocks'],
    tags: ['Deadlock', 'synchronized', 'Demo'],
  }),
  q({
    questionId: 'CON-DL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a deadlock and a thread being blocked while waiting for a lock?',
    hint: '**Normal `BLOCKED`:** **temporary** — owner is making progress and **will eventually release the lock**. **Deadlock:** **permanent cycle** — **nobody can ever release the lock!**',
    mentalModel:
      'Think of a **normal `BLOCKED` thread** as **waiting at a red traffic light** — annoying for a moment, *but* traffic is moving and the light will turn green! A **deadlock** is **gridlock in all four directions** — nobody can move *ever*, so the light never turns green! In a thread dump, both show up as **`BLOCKED` (or `WAITING`)**, so the key clue is **taking 2–3 thread dumps spaced 5 seconds apart** and checking whether the exact same cycle of threads hasn’t moved!',
    answerMarkdown: [
      '| Aspect | Normal Contention (`BLOCKED`) | Deadlock |',
      '|---|---|---|',
      '| **Duration** | **Temporary** | **Permanent** (until process killed) |',
      '| **Lock owner status** | Making progress; will exit & unlock | Also stuck waiting on a lock held by another cycle member |',
      '| **Wait-for graph** | Acyclic (tree/chain) | **Contains a cycle** |',
      '| **Multiple thread dumps** | Stack traces & lock owners change over time | **Identical cycle frozen forever** |',
    ].join('\n'),
    codeSnippet: `// Normal contention (TEMPORARY — acyclic chain):
//   Thread-B [BLOCKED] waiting for Lock-1 <-- Thread-A holds Lock-1 (progressing, will release!)
//
// Deadlock (PERMANENT — closed cycle!):
//   Thread-A holds Lock-1, waits for Lock-2
//   Thread-B holds Lock-2, waits for Lock-1  <-- Neither can ever finish!
//
// Tip: take 2-3 thread dumps 5s apart — deadlock shows the EXACT same frozen cycle!`,
    rubric: ['Distinguishes temporary acyclic contention vs permanent wait-for cycle'],
    tags: ['Deadlock', 'BLOCKED', 'Comparison'],
  }),
  q({
    questionId: 'CON-DL-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can you detect a deadlock in a Java application?',
    hint: 'Cover **CLI, GUI, programmatic, and APM tools**: **`jstack <pid>` / `jcmd <pid> Thread.print`**, **`ThreadMXBean.findDeadlockedThreads()`**, **`JConsole` / `VisualVM`**, and **`kill -3 <pid>`** on Linux!',
    mentalModel:
      'I always name the **4 fastest real-world ways** to catch a deadlock: **(1) CLI (fastest in production):** **`jstack <pid>`** or **`jcmd <pid> Thread.print`** — it literally prints `Found one Java-level deadlock:` with exact thread names, stack traces, and line numbers! **(2) Linux signal:** **`kill -3 <pid>`** dumps threads directly to stdout/logs (even without JDK CLI tools installed!). **(3) Programmatic health-check:** **`ManagementFactory.getThreadMXBean().findDeadlockedThreads()`** (catches *both* `synchronized` monitors AND `ReentrantLock`s!). **(4) Visual GUI:** **JConsole / VisualVM** (“Detect Deadlock” button) or **Spring Boot Actuator `/actuator/threaddump`**!',
    answerMarkdown: [
      '1. **`jcmd <pid> Thread.print`** or **`jstack -l <pid>`** — fastest CLI check; explicitly prints `Found 1 deadlock.` with exact lock IDs and line numbers.',
      '2. **`ThreadMXBean.findDeadlockedThreads()`** — programmatic detection (ideal for scheduled watchdog alerts!).',
      '3. **Spring Boot Actuator** — `GET /actuator/threaddump` for remote live inspection.',
      '4. **JConsole / VisualVM** — built-in GUI “Detect Deadlock” button.',
      '5. **`kill -3 <pid>`** (Linux/macOS) — triggers a JVM thread dump to stdout.',
    ].join('\n'),
    codeSnippet: `# Find your Java process PID:
jps -l

# Print full thread dump including ownable synchronizers (ReentrantLock!):
jstack -l <PID>
# OR modern preferred command:
jcmd <PID> Thread.print -l

# Output automatically flags:
# Found one Java-level deadlock:
# "worker-1": waiting to lock monitor 0x... (LOCK_2), held by "worker-2"
# "worker-2": waiting to lock monitor 0x... (LOCK_1), held by "worker-1"`,
    rubric: ['Lists jstack/jcmd, ThreadMXBean, Actuator/VisualVM, and kill -3'],
    tags: ['Deadlock', 'Detection', 'jstack'],
  }),
  q({
    questionId: 'CON-DL-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can you use ThreadMXBean to programmatically detect deadlocks?',
    hint: 'Call **`ManagementFactory.getThreadMXBean().findDeadlockedThreads()`** (NOT just `findMonitorDeadlockedThreads()`!) — returns **`long[]` deadlocked thread IDs** (or `null`), then fetch details via **`getThreadInfo(ids, true, true)`**!',
    mentalModel:
      'Highlight the **classic `ThreadMXBean` gotcha** interviewers love: **always call `findDeadlockedThreads()`**, *not* `findMonitorDeadlockedThreads()`! Why? Because `findMonitorDeadlockedThreads()` **only detects `synchronized` monitor deadlocks** — it completely misses **`ReentrantLock` / `ReentrantReadWriteLock` deadlocks**! `findDeadlockedThreads()` catches **both** intrinsic monitors *and* ownable synchronizers! Pass the returned `long[]` IDs to **`getThreadInfo(ids, true, true)`** (or `dumpAllThreads`) to log full stack traces and fire an alert!',
    answerMarkdown: [
      '1. Obtain `ThreadMXBean bean = ManagementFactory.getThreadMXBean();`.',
      '2. Call **`long[] ids = bean.findDeadlockedThreads();`** *(detects BOTH `synchronized` monitors AND `ReentrantLock`s!)*',
      '3. If `ids != null`, pass them to **`bean.getThreadInfo(ids, true, true)`** to log thread names, states, lock owners, and stack traces.',
      '4. Schedule this inside a **low-overhead daemon watchdog** (e.g., every 30s) to emit metrics/PagerDuty alerts immediately!',
    ].join('\n'),
    codeSnippet: `public class DeadlockWatchdog {
    public static void checkForDeadlocks() {
        ThreadMXBean mxBean = ManagementFactory.getThreadMXBean();
        // Use findDeadlockedThreads() — catches BOTH synchronized AND ReentrantLock deadlocks!
        long[] deadlockedIds = mxBean.findDeadlockedThreads();

        if (deadlockedIds != null && deadlockedIds.length > 0) {
            ThreadInfo[] infos = mxBean.getThreadInfo(deadlockedIds, true, true);
            System.err.println("ALERT: Detected " + infos.length + " deadlocked threads!");
            for (ThreadInfo info : infos) {
                System.err.printf("Thread '%s' [%s] waiting for %s owned by '%s'%n",
                    info.getThreadName(),
                    info.getThreadState(),
                    info.getLockName(),
                    info.getLockOwnerName());
            }
        }
    }
}`,
    rubric: ['Uses findDeadlockedThreads() instead of findMonitorDeadlockedThreads() and prints ThreadInfo'],
    tags: ['ThreadMXBean', 'Deadlock', 'Detection'],
  }),
  q({
    questionId: 'CON-DL-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a thread dump, and how can it help identify deadlocks?',
    hint: 'A **point-in-time snapshot of every JVM thread** (name, `Thread.State`, stack trace, held/waited locks) — HotSpot automatically appends a **`Found one Java-level deadlock:`** report at the bottom!',
    mentalModel:
      'A **thread dump** is an **X-ray snapshot of every single thread running inside the JVM** at one exact moment — showing each thread’s **name, state (`RUNNABLE`/`BLOCKED`/`WAITING`), exact Java stack trace, locks it *holds* (`- locked <0x...>`), and the lock it is *waiting for* (`- waiting to lock <0x...>`)**! Best of all, HotSpot automatically runs deadlock cycle detection and prints **`Found one Java-level deadlock:`** right at the bottom showing the exact circular chain!',
    answerMarkdown: [
      '- A **thread dump** is a snapshot of all live threads in the JVM, showing:',
      '  - Thread name, ID, daemon flag, and **`Thread.State`**.',
      '  - Complete stack trace (exact class & line number).',
      '  - Held locks (`- locked <addr>`) and waited locks (`- waiting to lock <addr>`).',
      '- **How it pinpoints deadlocks:**',
      '  - HotSpot appends a **`Found one Java-level deadlock:`** section showing the exact circular wait.',
      '  - Taking **2–3 dumps 5–10 seconds apart** confirms threads are truly frozen (and catches *non-monitor* deadlocks like thread-pool starvation or `wait()` hangs too!).',
    ].join('\n'),
    codeSnippet: `// Sample snippet from "jcmd <PID> Thread.print -l":
//
// Found one Java-level deadlock:
// =============================
// "worker-1":
//   waiting to lock monitor 0x00007f8a1c004a00 (object 0x0000000712ab34c0, a java.lang.Object),
//   which is held by "worker-2"
// "worker-2":
//   waiting to lock monitor 0x00007f8a1c004900 (object 0x0000000712ab34b0, a java.lang.Object),
//   which is held by "worker-1"`,
    rubric: ['Explains thread dump contents and recommends taking 2-3 snapshots'],
    tags: ['Thread Dump', 'Deadlock', 'Diagnostics'],
  }),
  q({
    questionId: 'CON-DL-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different techniques to prevent deadlocks in Java?',
    hint: 'Hit the **6 practical techniques**: **(1) Consistent lock ordering**, **(2) `tryLock(timeout)` + backoff**, **(3) Reduce lock scope / avoid nesting**, **(4) Use lock-free / concurrent classes (`ConcurrentHashMap`, `Atomic*`)**, **(5) Open calls** (don’t call external callbacks while holding locks!), and **(6) Private final locks**!',
    mentalModel:
      'I organize deadlock prevention by **impact** so interviewers see real engineering judgment: **(1) Eliminate locks where possible** (immutability, `Atomic*`, `ConcurrentHashMap`). **(2) Global lock ordering** (the #1 most reliable fix — breaks Circular Wait!). **(3) Avoid nested locks & *open calls*** (never invoke alien callbacks, listeners, or HTTP/DB I/O while holding a lock!). **(4) `tryLock(timeout, unit)` + random jitter** (breaks Hold-and-Wait & No Preemption!). **(5) Private `final Object` locks** (prevents external code from grabbing your monitor!). **(6) Separate thread pools** for parent vs child tasks (prevents executor-pool starvation deadlocks!).',
    answerMarkdown: [
      '1. **Consistent global lock ordering:** Always acquire multiple locks in the exact same order (breaks *Circular Wait*).',
      '2. **`tryLock()` with timeout + jitter:** Release held lock and back off if the second lock is unavailable (breaks *Hold-and-Wait* & *No Preemption*).',
      '3. **Avoid nested locks / shrink scope:** Acquire one lock at a time wherever possible.',
      '4. **Open calls:** Never call external/callback methods or blocking I/O while holding a lock.',
      '5. **Prefer lock-free / concurrent utilities:** `ConcurrentHashMap`, `Atomic*`, `LongAdder`, immutable records.',
      '6. **Private `final` lock objects:** Prevent external code from contending on `this` or `String` literals.',
    ].join('\n'),
    codeSnippet: `// Open call pattern: release the lock BEFORE calling external listeners/callbacks!
public void updateStatus(Status newStatus) {
    List<Runnable> snapshot;
    synchronized (lock) {
        this.status = newStatus;
        snapshot = List.copyOf(listeners); // Snapshot inside lock
    } // Lock released BEFORE calling unknown external code!

    // External listener can safely acquire its own locks — ZERO deadlock cycle possible!
    snapshot.forEach(Runnable::run);
}`,
    rubric: ['Names lock ordering, tryLock timeout, open calls, lock-free tools, and private locks'],
    tags: ['Deadlock Prevention', 'Best Practice'],
  }),
  q({
    questionId: 'CON-DL-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can consistent lock ordering help prevent deadlocks?',
    hint: 'By imposing a **strict total order on all locks** (e.g., `lock1 < lock2` by unique ID), **Circular Wait becomes mathematically impossible** — a cycle can never form!',
    mentalModel:
      'Think of it like a **one-way street system**: if **every single thread** acquires locks in **strictly increasing order** (e.g., `Account#1` *always* before `Account#2`), a thread holding `Account#2` can **never** wait for `Account#1`! Therefore, a closed **cycle (A → B → A) is mathematically impossible** — completely eliminating Coffman’s **Circular Wait** condition with **zero runtime retry overhead!** *(For arbitrary objects without a natural ID, sort by `System.identityHashCode(obj)` with a static `TIE_LOCK` for hash collisions!)*',
    answerMarkdown: [
      '- Assign every lock a **global ordering** (e.g., database ID, account number, or `System.identityHashCode()` + tie-breaker lock).',
      '- Require **every thread** to acquire locks in **strictly ascending order**.',
      '- **Why it works:** Breaks Coffman’s **Circular Wait** condition — a thread holding lock `k` only ever waits for locks `> k`, so a cycle can **never** exist!',
      '- **Bonus:** Zero retry/backoff overhead (unlike `tryLock()` loops).',
    ].join('\n'),
    codeSnippet: `// Consistent lock ordering using domain ID (zero deadlock, zero retry overhead!):
public void transfer(Account from, Account to, int amount) {
    if (from.id == to.id) return;

    Account first  = from.id < to.id ? from : to;
    Account second = from.id < to.id ? to   : from;

    synchronized (first) {
        synchronized (second) {
            if (from.balance < amount) throw new IllegalStateException("Insufficient funds");
            from.balance -= amount;
            to.balance   += amount;
        }
    }
}`,
    rubric: ['Explains breaking Circular Wait mathematically and shows ID-ordered locking'],
    tags: ['Lock Ordering', 'Deadlock Prevention'],
  }),
  q({
    questionId: 'CON-DL-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can tryLock() with a timeout help avoid deadlocks when acquiring multiple locks?',
    hint: 'Breaks **Hold-and-Wait** and **No Preemption**: if `lock2.tryLock(timeout)` fails, **release `lock1` immediately**, sleep a **random jitter** (prevents livelock!), and retry until an overall deadline!',
    mentalModel:
      'When static lock ordering isn’t possible (for example, dynamic user-supplied lock sets), **`tryLock(timeout, TimeUnit)`** prevents indefinite waiting by **backing out gracefully**: acquire `lock1`, attempt `lock2.tryLock(50, MILLISECONDS)`, and if it returns `false`, **immediately release `lock1` in `finally`**, pause a **tiny random jitter** (so two colliding threads don’t livelock!), and retry until an overall `System.nanoTime()` deadline!',
    answerMarkdown: [
      '- Breaks **Hold-and-Wait** (drops `lock1` immediately when `lock2` is busy) and **No Preemption** (timed backoff).',
      '- Add **randomized jitter** between retries to prevent **livelock**.',
      '- Bound total retry time with a **`System.nanoTime()` deadline** so callers return cleanly instead of hanging.',
    ].join('\n'),
    codeSnippet: `public boolean acquireBothAndRun(Lock l1, Lock l2, Runnable action, long maxWaitMs)
        throws InterruptedException {
    long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(maxWaitMs);
    while (System.nanoTime() < deadline) {
        if (l1.tryLock(10, TimeUnit.MILLISECONDS)) {
            try {
                if (l2.tryLock(10, TimeUnit.MILLISECONDS)) {
                    try {
                        action.run();
                        return true;
                    } finally {
                        l2.unlock();
                    }
                }
            } finally {
                l1.unlock(); // Always drop l1 if l2 timed out!
            }
        }
        Thread.sleep(ThreadLocalRandom.current().nextInt(1, 12)); // Jitter prevents livelock!
    }
    return false;
}`,
    rubric: ['Drops l1 on l2 failure, adds jitter for livelock, and bounds retries with nanoTime'],
    tags: ['tryLock()', 'Deadlock Prevention', 'Livelock'],
  }),
  q({
    questionId: 'CON-DL-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A acquires Lock 1 and waits for Lock 2, while Thread B acquires Lock 2 and waits for Lock 1. How would you identify and resolve this deadlock?',
    hint: '**Identify:** `jcmd <pid> Thread.print -l` / `jstack -l <pid>` or `ThreadMXBean.findDeadlockedThreads()`. **Resolve:** Change **Thread B to acquire `Lock 1 → Lock 2`** (same order as Thread A!) — or use `tryLock(timeout)` with jitter!',
    mentalModel:
      'Step 1 (**Identify**): Run **`jcmd <pid> Thread.print -l`** (or `jstack -l <pid>`) — it explicitly reports `Thread A` waiting for `Lock 2` held by `Thread B`, and `Thread B` waiting for `Lock 1` held by `Thread A`! Step 2 (**Resolve**): Enforce **consistent lock ordering** so **both Thread A and Thread B acquire `Lock 1` *before* `Lock 2`**. Add an automated integration test or `ThreadMXBean` watchdog to guard against regressions!',
    answerMarkdown: [
      '- **Identify:** Capture thread dump (`jcmd <pid> Thread.print -l` / `jstack -l <pid>`) or query `ThreadMXBean.findDeadlockedThreads()`.',
      '- **Resolve:** Enforce **consistent ordering** — both Thread A and Thread B must acquire **`Lock 1` first, then `Lock 2`** (or use `tryLock(timeout)` with jitter).',
    ].join('\n'),
    codeSnippet: `// BEFORE (DEADLOCK — opposite acquisition orders!):
//   Thread A: synchronized (LOCK_1) { synchronized (LOCK_2) { doWork(); } }
//   Thread B: synchronized (LOCK_2) { synchronized (LOCK_1) { doWork(); } }

// AFTER (DEADLOCK-FREE — BOTH threads acquire LOCK_1 FIRST, then LOCK_2!):
//   Thread A: synchronized (LOCK_1) { synchronized (LOCK_2) { doWork(); } }
//   Thread B: synchronized (LOCK_1) { synchronized (LOCK_2) { doWork(); } }`,
    rubric: ['Shows both identification (jcmd/jstack) and resolution (consistent order)'],
    tags: ['Scenario', 'Deadlock', 'Lock Ordering'],
  }),
  q({
    questionId: 'CON-DL-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Your production Java application suddenly becomes unresponsive, but CPU utilization is very low. How would you investigate whether a deadlock is responsible?',
    hint: '**Classic deadlock signature: frozen responses + near-0% CPU!** Take **3 thread dumps 5–10s apart** via **`jcmd <pid> Thread.print -l`**, check the **`Found one Java-level deadlock:`** section, count **`BLOCKED` / `WAITING`** threads, and also check **DB/HTTP connection pool exhaustion**!',
    mentalModel:
      'Low CPU + frozen app is the **#1 textbook signature of a deadlock (or downstream connection-pool stall)**! Here is my exact **production runbook**: **(1)** Find PID with `jps -l`. **(2)** Take **2–3 thread dumps 5–10 seconds apart** using **`jcmd <pid> Thread.print -l`** (saves evidence *before* restarting!). **(3)** Search for **`Found one Java-level deadlock:`** first — that immediately shows classic monitor/`ReentrantLock` cycles! **(4)** If none appears, check whether **all Tomcat/worker threads** are stuck in `WAITING` on a **DB connection pool (`HikariPool`)**, **`Future.get()`** (thread-pool starvation deadlock!), or **external HTTP socket read**!',
    answerMarkdown: [
      '1. **Capture evidence before restarting:** Run `jcmd <pid> Thread.print -l` **3 times** (5–10s apart).',
      '2. **Check automatic deadlock report:** Look for `Found one Java-level deadlock:` at the bottom.',
      '3. **Compare thread states across dumps:** Look for clusters of threads stuck on the **exact same stack trace / lock address** (`BLOCKED` or `WAITING`).',
      '4. **Check non-monitor deadlocks too:** DB connection pool exhaustion (`HikariCP`), thread-pool starvation (`Future.get()` waiting on same pool), or stuck external I/O.',
      '5. *(After saving dumps, restart to restore service if needed, then fix root cause!)*',
    ].join('\n'),
    codeSnippet: `# Production triage runbook (ALWAYS capture dumps BEFORE restarting!):
PID=$(jps -l | grep MyApp | awk '{print $1}')
for i in 1 2 3; do
  jcmd "$PID" Thread.print -l > "threaddump_$i.txt"
  sleep 5
done

# Inspect automatic HotSpot deadlock report + BLOCKED threads:
grep -n -A 4 "deadlock\|BLOCKED" threaddump_1.txt | head -n 40`,
    rubric: ['Saves 2-3 thread dumps before restart', 'Checks both monitor deadlocks and pool/I/O hangs'],
    tags: ['Scenario', 'Production', 'Deadlock', 'Runbook'],
  }),
  q({
    questionId: 'CON-DL-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You have multiple bank accounts, and two threads transfer money between the same accounts in opposite directions. How would you design the locking mechanism to prevent deadlocks?',
    hint: 'Sort the two `Account` locks by **unique `accountId`** (or **`System.identityHashCode()` + static `TIE_LOCK`** if IDs aren’t unique!) so **`transfer(A, B)`** and **`transfer(B, A)`** **always acquire locks in the exact same order!**',
    mentalModel:
      'The **most famous Java concurrency interview coding problem**! Never lock `from` then `to` — because `transfer(A, B)` and `transfer(B, A)` immediately deadlock! Instead, compare **`from.getId()` vs `to.getId()`** and always lock the **smaller ID first, larger ID second**! *(Bonus flex: if no unique ID exists, use **`System.identityHashCode(from)` vs `System.identityHashCode(to)`** with a global **`private static final Object TIE_LOCK`** strictly for the rare 1-in-2³² hash collision!)*',
    answerMarkdown: [
      '- Handle self-transfer (`if (from == to) return;`).',
      '- Order locks deterministically by **unique immutable `accountId`** (`first = min ID`, `second = max ID`).',
      '- Lock `first`, then `second`, validate `from.balance >= amount`, update both balances.',
      '- **Bonus edge case:** If no unique ID exists, order by `System.identityHashCode()` and use a static `TIE_LOCK` if both hashes collide!',
      '- *(Alternative: use `tryLock(timeout)` with random jitter, or DB optimistic locking `@Version` for persisted accounts!)*',
    ].join('\n'),
    codeSnippet: `record AccountId(long value) {}

class BankAccount {
    final long id;
    final Object lock = new Object(); // Private per-account lock (no external hijack!)
    long balancePaise;

    BankAccount(long id, long balancePaise) {
        this.id = id;
        this.balancePaise = balancePaise;
    }

    public static void transfer(BankAccount from, BankAccount to, long amount) {
        if (from.id == to.id) return; // Ignore self-transfer

        // Canonical order: ALWAYS lock lower ID first -> deadlock IMPOSSIBLE!
        BankAccount first  = from.id < to.id ? from : to;
        BankAccount second = from.id < to.id ? to   : from;

        synchronized (first.lock) {
            synchronized (second.lock) {
                if (from.balancePaise < amount) {
                    throw new IllegalStateException("Insufficient funds");
                }
                from.balancePaise -= amount;
                to.balancePaise   += amount;
            }
        }
    }
}`,
    rubric: ['Uses deterministic ID-based lock ordering, private lock, and self-transfer check'],
    tags: ['Scenario', 'Bank Transfer', 'Lock Ordering'],
  }),
  q({
    questionId: 'CON-DL-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Your application uses multiple synchronized methods that acquire different object locks. Occasionally, threads become stuck waiting for each other. How would you redesign the locking strategy?',
    hint: '**5 clean redesign levers:** **(1) Eliminate lock nesting** (snapshot + **open calls** outside lock), **(2) Document & enforce a strict global lock hierarchy**, **(3) Switch to private `final` locks** (stop exposing `this`), **(4) Use `ReentrantLock.tryLock(timeout)`** where dynamic order is unavoidable, and **(5) Replace coarse locks with `ConcurrentHashMap` / `Atomic*`!**',
    mentalModel:
      'When synchronized methods call across objects, **hidden lock cycles creep in silently** — Class A calls Class B while Class B fires a listener back into Class A! My redesign playbook: **(1) Open calls** — copy the needed data inside the lock, *release the lock*, and only then call the other object! **(2) Define a strict lock hierarchy** (e.g., Layer 1 locks may acquire Layer 2 locks, *never* the reverse). **(3) Replace `synchronized` on `this` with `private final Object` locks** so external callers can’t introduce surprise lock edges. **(4) Use `ConcurrentHashMap` / immutable snapshots** to eliminate locking completely where possible. **(5) Add `tryLock(timeout)`** for unavoidable dynamic multi-lock operations.',
    answerMarkdown: [
      '1. **Open calls:** Copy state inside lock, **release lock**, *then* invoke other objects/callbacks.',
      '2. **Global lock hierarchy:** Document & enforce strict acquisition order (e.g., `OrderLock -> InventoryLock -> AuditLock`).',
      '3. **Private final locks:** Stop synchronizing on `this` so external code can’t hijack your monitor.',
      '4. **Concurrent / immutable data structures:** Use `ConcurrentHashMap`, `AtomicReference`, and immutable `record`s to cut lock count.',
      '5. **Timeouts:** Use `ReentrantLock.tryLock(timeout)` with jitter when lock order is truly dynamic.',
    ].join('\n'),
    codeSnippet: `// WITHOUT open call (DEADLOCK risk: holds serviceLock while calling external listener!):
public synchronized void completeOrderBad(Order o) {
    orders.remove(o.id());
    listener.onOrderCompleted(o); // Alien call might lock listener -> then call back into us!
}

// WITH open call (SAFE: lock released BEFORE invoking external listener!):
public void completeOrderGood(Order o) {
    synchronized (ordersLock) {
        orders.remove(o.id());
    } // Released BEFORE calling listener!
    listener.onOrderCompleted(o);
}`,
    rubric: ['Recommends open calls, lock hierarchy, private locks, and concurrent utilities'],
    tags: ['Scenario', 'Redesign', 'Open Calls'],
  }),
  q({
    questionId: 'CON-DL-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A deadlock occurs in production, and restarting the application temporarily resolves it. How would you identify the root cause and prevent the issue from happening again?',
    hint: '**Never just restart blindly!** **(1) Capture thread dumps (`jcmd Thread.print -l`) BEFORE restarting**, **(2) Map the exact lock cycle** in the code, **(3) Fix root cause** (lock ordering / open calls / timeouts), **(4) Add `ThreadMXBean` watchdog + stress tests** in CI, and **(5) Document lock hierarchy**!',
    mentalModel:
      'Restarting only hides the crime scene! My disciplined post-incident workflow: **(1) Capture evidence first:** Always trigger **`jcmd <pid> Thread.print -l`** (and save logs/metrics) *before* restarting — automated Kubernetes/shell hooks can do this on liveness-probe failure! **(2) Root-cause analysis:** Trace the exact two (or more) stack frames in the deadlock cycle and identify which Coffman condition allowed it (inverted lock order, callback under lock, pool starvation). **(3) Permanent fix:** Enforce canonical lock ordering, convert to open calls, or use `tryLock(timeout)` / `ConcurrentHashMap`. **(4) Guardrails against regression:** Add a **`ThreadMXBean.findDeadlockedThreads()` watchdog** emitting alerts + **multi-threaded stress tests** in CI!',
    answerMarkdown: [
      '1. **Preserve evidence before restart:** Automate `jcmd <pid> Thread.print -l` before pod/service restarts.',
      '2. **Analyze the cycle:** Trace exact classes, lines, and lock acquisition order inside the dump.',
      '3. **Apply structural fix:** Canonical lock ordering, open calls, `tryLock(timeout)` with jitter, or lock-free utilities.',
      '4. **Add monitoring:** Schedule a **`ThreadMXBean.findDeadlockedThreads()`** watchdog exposing a metric/alert.',
      '5. **Prevent regressions:** Write a multi-threaded stress test (using `CountDownLatch` to maximize simultaneous contention!) and document lock-ordering invariants.',
    ].join('\n'),
    codeSnippet: `// Stress test pattern: force ALL threads to collide at the exact same instant!
CountDownLatch ready = new CountDownLatch(20);
CountDownLatch startGate = new CountDownLatch(1);
// All 20 workers call:
//   ready.countDown();
//   startGate.await();
//   transfer(A, B, 10); // half call (A, B), half call (B, A)!
ready.await();
startGate.countDown(); // Unleashes all 20 simultaneously -> catches hidden deadlocks in CI!`,
    rubric: ['Saves evidence before restart, fixes root cause, adds watchdog + stress test'],
    tags: ['Scenario', 'Production', 'Post-Mortem', 'Prevention'],
  }),
  q({
    questionId: 'CON-DL-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which ThreadMXBean method detects deadlocks involving BOTH synchronized monitors AND ReentrantLock (ownable synchronizers)?',
    hint: 'Compare **`findMonitorDeadlockedThreads()`** vs **`findDeadlockedThreads()`**!',
    mentalModel:
      '**`findMonitorDeadlockedThreads()`** *only* finds deadlocks on **`synchronized` intrinsic monitors** — it misses `ReentrantLock`! Always use **`findDeadlockedThreads()`** to detect **both**!',
    answerMarkdown:
      '**Correct Answer: B.** **`findDeadlockedThreads()`** detects deadlocks involving **both `synchronized` monitors and ownable synchronizers** (like `ReentrantLock`).',
    options: [
      { id: 'A', text: 'findMonitorDeadlockedThreads()' },
      { id: 'B', text: 'findDeadlockedThreads()' },
      { id: 'C', text: 'getBlockedThreadIds()' },
      { id: 'D', text: 'detectAllCycles()' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `ThreadMXBean mx = ManagementFactory.getThreadMXBean();

// findDeadlockedThreads() detects BOTH synchronized monitors AND ReentrantLock deadlocks!
// (findMonitorDeadlockedThreads() ONLY checks synchronized — misses ReentrantLock!)
long[] ids = mx.findDeadlockedThreads();
if (ids != null) {
    System.err.println("Deadlocked thread count: " + ids.length);
}`,
    rubric: ['Knows findDeadlockedThreads() vs findMonitorDeadlockedThreads()'],
    tags: ['MCQ', 'ThreadMXBean', 'Detection', 'Trap'],
  }),
  q({
    questionId: 'CON-DL-017',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'When ordering two arbitrary objects with NO unique ID using System.identityHashCode(a) vs System.identityHashCode(b), how do you safely handle the rare case where both hash codes are EQUAL?',
    hint: 'Remember two distinct objects can still have the **exact same `identityHashCode()`**!',
    mentalModel:
      'If `hashA == hashB` (rare hash collision!), ordering by hash alone leaves the tie unresolved — two threads could still acquire `a` and `b` in opposite orders! The classic textbook fix (from *Java Concurrency in Practice*) is to acquire a **third `private static final Object TIE_LOCK`** *first* whenever `hashA == hashB`!',
    answerMarkdown:
      '**Correct Answer: B.** When `System.identityHashCode(a) == System.identityHashCode(b)`, acquire a **shared static `TIE_LOCK` first** before locking `a` and `b`, guaranteeing no circular wait even on hash collisions.',
    options: [
      { id: 'A', text: 'Ignore it because identityHashCode() is guaranteed globally unique.' },
      { id: 'B', text: 'Acquire a static TIE_LOCK first before locking both objects.' },
      { id: 'C', text: 'Call System.gc() to regenerate the hash codes.' },
      { id: 'D', text: 'Lock the objects in parameter order (a then b).' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Ordering two arbitrary objects when no unique domain ID exists:
private static final Object TIE_LOCK = new Object();

int h1 = System.identityHashCode(a);
int h2 = System.identityHashCode(b);
if (h1 < h2)      { synchronized (a) { synchronized (b) { work(); } } }
else if (h1 > h2) { synchronized (b) { synchronized (a) { work(); } } }
else {
    // Rare hash collision: global TIE_LOCK guarantees no circular wait!
    synchronized (TIE_LOCK) {
        synchronized (a) { synchronized (b) { work(); } }
    }
}`,
    rubric: ['Knows TIE_LOCK pattern for identityHashCode collisions'],
    tags: ['MCQ', 'Lock Ordering', 'identityHashCode', 'Trap'],
  }),
  q({
    questionId: 'CON-DL-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'If two threads are deadlocked on synchronized blocks in a running JVM, what does the JVM do automatically?',
    hint: 'Does HotSpot kill one of the threads or roll back the lock?',
    mentalModel:
      'The JVM **does NOT automatically resolve or recover from deadlocks**! It can *report* them if you ask (`jstack`, `jcmd`, `ThreadMXBean`), *but* the deadlocked threads remain frozen forever until the process is restarted!',
    answerMarkdown:
      '**Correct Answer: C.** The JVM **takes no automatic recovery action** — deadlocked threads stay permanently `BLOCKED` until the process is restarted.',
    options: [
      { id: 'A', text: 'Automatically terminates the younger thread after 30 seconds.' },
      { id: 'B', text: 'Preemptively steals one monitor lock and retries.' },
      { id: 'C', text: 'Nothing — deadlocked threads remain permanently blocked until restarted.' },
      { id: 'D', text: 'Throws DeadlockError in both threads.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// Unlike some relational databases (which detect a deadlock and abort one victim tx),
// the JVM takes NO automatic recovery action!
// Deadlocked threads remain permanently BLOCKED/WAITING until the process is restarted.`,
    rubric: ['Knows JVM does not auto-recover from deadlocks'],
    tags: ['MCQ', 'Deadlock', 'JVM'],
  }),
  q({
    questionId: 'CON-DL-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Coffman deadlock condition is directly eliminated by enforcing consistent global lock ordering?',
    hint: 'Think: can a thread holding lock #2 ever wait for lock #1?',
    mentalModel:
      'Consistent global lock ordering makes a closed wait cycle (`A → B → A`) **mathematically impossible**, directly eliminating the **Circular Wait** condition!',
    answerMarkdown:
      '**Correct Answer: D.** Consistent lock ordering directly breaks the **Circular Wait** condition. *(In contrast, `tryLock()` breaks Hold-and-Wait / No Preemption.)*',
    options: [
      { id: 'A', text: 'Mutual Exclusion' },
      { id: 'B', text: 'Hold and Wait' },
      { id: 'C', text: 'No Preemption' },
      { id: 'D', text: 'Circular Wait' },
    ],
    correctAnswers: ['D'],
    codeSnippet: `// Enforcing global order Lock-1 -> Lock-2 -> Lock-3 makes cycles IMPOSSIBLE:
// A thread holding Lock-2 can ONLY wait for Lock-3 (never back to Lock-1)!
// Directly eliminates Coffman's "Circular Wait" condition.`,
    rubric: ['Maps lock ordering directly to breaking Circular Wait'],
    tags: ['MCQ', 'Coffman Conditions', 'Lock Ordering'],
  }),
];
