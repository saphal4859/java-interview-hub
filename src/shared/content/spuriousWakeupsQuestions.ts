import type { Question } from '../types.js';

const TS = '2026-12-29T15:55:00.000Z';
const BATCH = 'CON-SW-19';
const CONCEPT = 'concurrency.thread-communication.spurious-wakeups-and-wait-vs-sleep';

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
    groupName: 'Thread Communication',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'Spurious Wakeups', 'wait()', 'sleep()'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SPURIOUS_WAKEUPS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-SW-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are spurious wakeups in Java, and why do they occur?',
    hint: 'A thread waking up from **`wait()`, `await()`, or `park()`** with **NO `notify()`, NO timeout, and NO interrupt** — permitted by the OS/JVM (**POSIX `pthread_cond_wait`**) for kernel efficiency!',
    mentalModel:
      'A **spurious wakeup** is when a thread sitting inside `obj.wait()` (or `Condition.await()` / `LockSupport.park()`) **wakes up for seemingly no reason** — nobody called `notify()`, nobody called `notifyAll()`, no timeout expired, and nobody interrupted it! Why do OSes and JVMs allow this? Because under the hood on Linux/macOS/Windows, Java maps waits onto OS primitives like **POSIX `pthread_cond_wait`**. On multi-core CPUs, making OS condition waits 100% immune to rare kernel signal races would slow down *every* wakeup — so POSIX and the Java spec explicitly allow occasional false wakeups and put a tiny, zero-cost requirement on us: **always wrap `wait()` in a `while (!condition)` loop!**',
    answerMarkdown: [
      '- **Definition:** A thread returns from `Object.wait()`, `Condition.await()`, or `LockSupport.park()` **without** any `notify()`, `notifyAll()`, signal, timeout, or interrupt.',
      '- **Why they occur:**',
      '  1. **OS/POSIX design (`pthread_cond_wait`):** Kernel signal delivery and SMP CPU races can occasionally unblock a waiter prematurely.',
      '  2. **Performance trade-off:** Eliminating rare spurious wakeups inside the OS kernel adds synchronization overhead to *every* normal wakeup.',
      '  3. **Java Memory Model & spec:** Explicitly allows spurious wakeups — documented directly in `Object.wait()` Javadoc.',
    ].join('\n'),
    codeSnippet: `// Directly from java.lang.Object#wait() contract:
// "A thread can wake up without being notified, interrupted, or timing out,
//  a so-called spurious wakeup. Always wait in a loop!"

final Object lock = new Object();
boolean conditionIsTrue = false;

synchronized (lock) {
    // Re-check predicate EVERY time wait() returns — even if nobody called notify()!
    while (!conditionIsTrue) {
        lock.wait(); // Releases lock & waits in Wait Set
    }
    System.out.println("Condition is genuinely true — safe to proceed!");
}`,
    rubric: ['Defines spurious wakeup accurately', 'Explains POSIX pthread_cond_wait and performance trade-off'],
    tags: ['Spurious Wakeup', 'Fundamentals', 'POSIX'],
  }),
  q({
    questionId: 'CON-SW-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why must wait() always be called inside a while loop instead of an if statement?',
    hint: '**`if`** checks the condition **only once** (breaks on spurious wakeups AND stolen conditions!). **`while`** re-checks the condition **every single time** `wait()` returns!',
    mentalModel:
      'Because **`wait()` returning does NOT prove the condition is true!** There are **three exact scenarios** where `wait()` returns with the condition still `false`: **(1) Spurious wakeup** (OS woke the thread for no reason), **(2) Stolen condition** (multiple consumers woke up via `notifyAll()`, Consumer-1 grabbed the only item, Consumer-2 enters next to an empty queue), and **(3) Wrong-condition wakeup** (both producers and consumers share the same monitor). An **`if`** statement blindly falls through and crashes with `NoSuchElementException` or corrupts invariants; a **`while`** loop simply re-checks the predicate under the lock and goes right back to `wait()`!',
    answerMarkdown: [
      'A thread can return from `wait()` while the condition is **still `false`** due to:',
      '1. **Spurious wakeups** (OS wakes thread with zero notification).',
      '2. **Stolen condition** (another thread woke up first and consumed the item / filled the slot).',
      '3. **Unrelated condition notification** (multiple predicates sharing one monitor via `notifyAll()`).',
      '- **Rule:** `if` checks **once** → buggy; **`while`** re-checks **every wakeup** → rock-solid!',
    ].join('\n'),
    codeSnippet: `// WITHOUT while (BUG — fails on spurious wakeup OR 2+ consumers!):
synchronized (queue) {
    if (queue.isEmpty()) {
        queue.wait(); // Wakes up spuriously OR after another consumer took the last item!
    }
    // Proceeds blindly even though queue IS EMPTY -> NoSuchElementException!
    return queue.remove();
}

// WITH while (SAFE — re-checks invariant every time the lock is re-acquired!):
synchronized (queue) {
    while (queue.isEmpty()) {
        queue.wait(); // If still empty, safely returns to WAITING!
    }
    return queue.remove(); // Guaranteed non-empty!
}`,
    rubric: ['Covers spurious wakeups, stolen condition, and unrelated notifyAll()'],
    tags: ['while Loop', 'if vs while', 'Best Practice'],
  }),
  q({
    questionId: 'CON-SW-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a thread wake up from wait() without receiving a notify() or notifyAll()?',
    hint: '**Yes — in 4 distinct ways!** **(1) Spurious wakeup**, **(2) Timeout expiry (`wait(ms)`)**, **(3) `interrupt()`**, and **(4) JVM internal signals** (e.g., `Thread.join()` finishing)!',
    mentalModel:
      'Yes! I give the **exact 4 reasons** a thread can exit `wait()` without `notify()` or `notifyAll()`: **(1) Timeout expires** when calling `wait(millis)` / `wait(millis, nanos)`. **(2) Thread interruption** when another thread calls `target.interrupt()` (throws `InterruptedException` after re-acquiring the monitor). **(3) Spurious wakeup** (OS/kernel wakes the thread arbitrarily with no signal). **(4) Internal JVM notifications** — for example, `join()` uses `wait(0)` internally and the JVM automatically calls `notifyAll()` when that target thread dies!',
    answerMarkdown: [
      '**Yes.** A thread can return from `wait()` without an explicit `notify()` / `notifyAll()` in **4 cases**:',
      '1. **Spurious wakeup:** OS/JVM wakes the thread with no external trigger.',
      '2. **Timeout expired:** `wait(timeoutMillis)` elapses without notification.',
      '3. **Interruption:** Another thread calls `interrupt()` → throws `InterruptedException` (after re-acquiring the monitor).',
      '4. **JVM-triggered `notifyAll()`:** e.g., when a thread terminates, the JVM notifies callers waiting inside `thread.join()`.',
    ].join('\n'),
    codeSnippet: `// All 4 ways a thread leaves wait():
synchronized (lock) {
    while (!ready) {
        try {
            lock.wait(2000);
            // Returned because of:
            //  - notify()/notifyAll(), OR
            //  - 2000ms timeout expired, OR
            //  - spurious wakeup!
            // If !ready is still true, we handle timeout or loop back to wait()!
        } catch (InterruptedException e) {
            // Returned because of: interrupt()!
            Thread.currentThread().interrupt();
            return;
        }
    }
}`,
    rubric: ['Lists spurious wakeup, timeout, interrupt, and JVM join notification'],
    tags: ['wait()', 'Spurious Wakeup'],
  }),
  q({
    questionId: 'CON-SW-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a spurious wakeup and a normal notification?',
    hint: 'Compare **cause**, **condition state**, **how your code reacts** (same `while` loop handles both cleanly!).',
    mentalModel:
      'In a **normal notification**, another thread intentionally **updated the shared state** (e.g., added an item to a queue) and called **`notify()` / `notifyAll()`** — so when the waiter re-acquires the monitor, its condition is usually `true`! In a **spurious wakeup**, **no thread updated the state or called `notify()`** — the OS just unblocked the waiter randomly, so the condition is almost always still `false`! The beauty of `while (!condition) lock.wait();` is that **your code doesn’t even need to tell them apart** — it simply re-evaluates the condition and proceeds only when it’s genuinely `true`!',
    answerMarkdown: [
      '| Aspect | Normal Notification | Spurious Wakeup |',
      '|---|---|---|',
      '| **Trigger** | Explicit `notify()` / `notifyAll()` by another thread | OS/kernel/JVM (no thread called `notify`) |',
      '| **Shared state changed?** | Usually **yes** (e.g., item added, flag flipped) | **No** (condition usually still `false`) |',
      '| **Reproducible?** | Deterministic when coordinated | Rare, unpredictable, OS-dependent |',
      '| **How code handles it** | Re-check `while (!condition)` → proceed if `true` | Re-check `while (!condition)` → loop back to `wait()` |',
    ].join('\n'),
    codeSnippet: `// Whether wakeup was NORMAL or SPURIOUS, the SAME while loop handles both seamlessly!
synchronized (lock) {
    while (!dataAvailable) {
        lock.wait();
        if (!dataAvailable) {
            // Either a spurious wakeup OR another thread consumed data first!
            System.out.println("Woke up but data still unavailable — waiting again.");
        }
    }
    process(data); // Reached ONLY when dataAvailable is genuinely true!
}`,
    rubric: ['Distinguishes trigger and condition state', 'Notes while loop handles both uniformly'],
    tags: ['Spurious Wakeup', 'notify()', 'Comparison'],
  }),
  q({
    questionId: 'CON-SW-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How should you write thread-safe code to handle spurious wakeups?',
    hint: 'Follow the **4-part defensive pattern**: **(1)** `while (!condition)`, **(2)** hold the **same lock** across check & wait, **(3)** handle **`wait(timeout)` with remaining deadline** (`System.nanoTime()`!), and **(4)** restore `interrupt()` flag!',
    mentalModel:
      'For **unbounded waits**, a simple `while (!condition) lock.wait();` is enough. **Senior bonus point:** What about a **bounded timeout wait** like “wait *at most* 5 seconds for `ready == true`”? If you wake up spuriously at 1 second and carelessly loop back into `lock.wait(5000)`, you just **reset the timer and waited 6 seconds (or forever under repeated spurious wakeups!)**! The production-grade fix is to compute an **absolute deadline using `System.nanoTime()`** (monotonic clock — never `currentTimeMillis()`, which jumps on NTP clock sync!) and pass only **`remainingMillis`** to `lock.wait(remainingMillis)`!',
    answerMarkdown: [
      '1. **Unbounded wait:** Always guard `wait()` / `Condition.await()` / `LockSupport.park()` inside **`while (!condition)`**.',
      '2. **Hold the exact same lock** for both checking the condition and calling `wait()`.',
      '3. **Timed wait (deadline pattern):** Track an absolute deadline with **`System.nanoTime()`** (monotonic clock!) and recompute `remaining` on every loop iteration so spurious wakeups don’t reset the timeout.',
      '4. **Restore interrupt flag** or propagate `InterruptedException` cleanly.',
    ].join('\n'),
    codeSnippet: `// PRODUCTION-GRADE timed wait immune to spurious wakeups & clock jumps!
public boolean awaitReady(long timeoutMillis) throws InterruptedException {
    long deadlineNanos = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(timeoutMillis);

    synchronized (lock) {
        while (!ready) {
            long remainingNanos = deadlineNanos - System.nanoTime();
            if (remainingNanos <= 0L) {
                return false; // Genuine timeout reached!
            }
            long remainingMillis = Math.max(1L, TimeUnit.NANOSECONDS.toMillis(remainingNanos));
            // Spurious wakeup? Loop recomputes remainingNanos — NEVER resets full timeout!
            lock.wait(remainingMillis);
        }
        return true; // Condition genuinely became true before deadline!
    }
}`,
    rubric: ['Shows while loop and monotonic System.nanoTime() deadline tracking'],
    tags: ['Spurious Wakeup', 'nanoTime', 'Best Practice'],
  }),
  q({
    questionId: 'CON-SW-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between wait() and sleep() in Java?',
    hint: '**`wait()`** = `Object` instance method, **requires `synchronized`**, **RELEASES monitor**, wakes on `notify()`/`notifyAll()`. **`sleep()`** = `Thread` static method, **no lock needed**, **KEEPS locks**, wakes on timer!',
    mentalModel:
      'One crisp table covers every interview follow-up: **`wait()`** is for **inter-thread coordination** (defined on `Object`, must own monitor, **releases that object’s monitor**, wakes on `notify()`/`notifyAll()`/timeout/interrupt, enters `WAITING` or `TIMED_WAITING`). **`sleep()`** is for **pausing the current thread for a fixed time** (static on `Thread`, no monitor needed, **keeps ALL locks**, wakes on timer/interrupt, always enters `TIMED_WAITING`).',
    answerMarkdown: [
      '| Aspect | `Object.wait()` / `wait(ms)` | `Thread.sleep(ms)` |',
      '|---|---|---|',
      '| **Defined in** | `java.lang.Object` (instance) | `java.lang.Thread` (`static`) |',
      '| **Requires `synchronized`?** | **Yes** (`IllegalMonitorStateException` otherwise) | **No** |',
      '| **Monitor lock** | **Releases** receiver’s monitor | **Keeps** ALL held locks |',
      '| **Wake-up trigger** | `notify()` / `notifyAll()`, timeout, interrupt, spurious wakeup | Timer expires or interrupt |',
      '| **Thread state** | `WAITING` (`wait()`) / `TIMED_WAITING` (`wait(ms)`) | Always `TIMED_WAITING` |',
      '| **Use inside `while` loop?** | **Yes** (spurious wakeups & re-checks) | No (only checks time elapsed) |',
    ].join('\n'),
    codeSnippet: `Object monitor = new Object();

// wait(): Object method -> MUST own monitor -> RELEASES monitor -> coordination
synchronized (monitor) {
    while (!ready) {
        monitor.wait(); // Releases monitor; wakes on notifyAll()
    }
}

// sleep(): static Thread method -> NO monitor needed -> KEEPS all locks -> fixed pause
try {
    Thread.sleep(1000); // Pauses current thread ~1s; never releases any lock!
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // Restore cleared flag!
}`,
    rubric: ['Covers class, lock requirement, lock release, wake-up, and state'],
    tags: ['wait()', 'sleep()', 'Comparison'],
  }),
  q({
    questionId: 'CON-SW-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which lock does a thread release when it calls wait()? Does it release the lock when it calls sleep()?',
    hint: '**`wait()`** releases **ONLY the monitor lock of the exact object it was called on** (keeps all other locks!). **`sleep()`** releases **ZERO locks**!',
    mentalModel:
      'I answer with surgical precision: **“When a thread calls `obj.wait()`, it releases *strictly* `obj`’s intrinsic monitor lock — even if it entered `synchronized(obj)` multiple times (reentrancy), its hold count drops to zero and is restored when it resumes! Any *other* locks the thread holds remain LOCKED. And when a thread calls `Thread.sleep()`, it releases **no locks at all** — neither `synchronized` monitors nor `ReentrantLock`s!”**',
    answerMarkdown: [
      '- **`obj.wait()`:** Releases **ONLY `obj`’s intrinsic monitor lock** (including all reentrant holds on `obj`). **Any other locks** held by the thread remain **held**!',
      '- **`Thread.sleep()`:** Releases **NO locks whatsoever** — keeps all `synchronized` monitors and `ReentrantLock`s.',
    ].join('\n'),
    codeSnippet: `Object lockA = new Object();
Object lockB = new Object();

synchronized (lockA) {
    synchronized (lockB) {
        // 1. Thread.sleep(1000): holds BOTH lockA AND lockB the entire time!
        //    Thread.sleep(1000);

        // 2. lockB.wait(1000): releases ONLY lockB! lockA stays HELD!
        lockB.wait(1000);
        // Check from another thread:
        // - synchronized(lockB) -> SUCCEEDS immediately!
        // - synchronized(lockA) -> BLOCKED!
    }
}`,
    rubric: ['Distinguishes target-only lock release for wait() vs zero release for sleep()'],
    tags: ['wait()', 'sleep()', 'Monitor Lock'],
  }),
  q({
    questionId: 'CON-SW-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can sleep() be called without a synchronized block, whereas wait() cannot? Why?',
    hint: '**Yes!** **`sleep()`** is a self-contained thread pause (no shared state/monitor involved). **`wait()`** coordinates shared state and **must release a monitor atomically** to prevent the **lost wake-up race condition**!',
    mentalModel:
      'Yes — **`Thread.sleep()` requires zero `synchronized` block** because sleeping only affects the *current thread’s own execution clock*; it doesn’t inspect any shared condition, release any monitor lock, or wait for another thread’s signal! By contrast, **`obj.wait()` MUST be inside `synchronized (obj)`** for two reasons: **(1)** it releases `obj`’s monitor lock (you can’t release a lock you don’t own → `IllegalMonitorStateException`), and **(2)** holding the monitor prevents the **lost wake-up race condition** where a producer calls `notify()` right between your condition check and entering `wait()`!',
    answerMarkdown: [
      '- **`Thread.sleep()` without `synchronized`:** **Yes.** Only pauses the current thread’s clock — touches no monitor lock and no shared condition.',
      '- **`Object.wait()` without `synchronized`:** **No** — throws **`IllegalMonitorStateException`**.',
      '- **Why `wait()` requires `synchronized`:**',
      '  1. Must own `obj`’s monitor to atomically release it and enter `obj`’s Wait Set.',
      '  2. Prevents the **lost wake-up race condition** between checking the predicate and going to sleep.',
    ].join('\n'),
    codeSnippet: `// sleep() works anywhere — NO lock needed:
public void delay() throws InterruptedException {
    Thread.sleep(250); // OK!
}

// wait() MUST be inside synchronized(sameObject):
public void waitForSignal(Object lock) throws InterruptedException {
    // lock.wait(); // CRASH: IllegalMonitorStateException!

    synchronized (lock) {
        while (!ready) {
            lock.wait(); // OK: atomically checks condition & releases lock!
        }
    }
}`,
    rubric: ['Explains why sleep() needs no lock vs wait() preventing lost wake-up'],
    tags: ['synchronized', 'wait()', 'sleep()'],
  }),
  q({
    questionId: 'CON-SW-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does calling wait() or sleep() guarantee that a thread will resume execution after the specified time?',
    hint: '**No exact timing guarantee!** Both guarantee waiting *at least* (sleep) / *at most* (wait before waking) — **exact execution time depends on OS scheduling, CPU load, and monitor re-acquisition**!',
    mentalModel:
      '**No — Java is NOT a real-time OS!** When you call **`Thread.sleep(1000)`**, the thread is guaranteed *not* to finish sleeping before ~1000ms (unless interrupted), **but it might not actually get a CPU core until 1015ms or 1200ms** if the machine is busy or GC runs a Stop-The-World pause! With **`obj.wait(1000)`**, it can be *even later* — first because of OS scheduling, and second because it **must re-acquire `obj`’s monitor lock** (if another thread still holds `obj`, it stays **`BLOCKED`** even after 1000ms!). Plus, `wait(1000)` can wake *earlier* due to `notify()`, `interrupt()`, or a **spurious wakeup**!',
    answerMarkdown: [
      '- **No exact real-time guarantee for either method.**',
      '- **`Thread.sleep(ms)`:** Sleeps for *approximately at least* `ms` (unless interrupted), then becomes `RUNNABLE` — actual resume depends on OS scheduler & CPU load (or GC STW pauses).',
      '- **`obj.wait(ms)`:** Can wake **earlier** (`notify()`, `interrupt()`, spurious wakeup) OR **later** (must wait in **`BLOCKED`** to re-acquire `obj`’s monitor lock + OS scheduling delay!).',
    ].join('\n'),
    codeSnippet: `long start = System.nanoTime();
Thread.sleep(100);
long elapsedMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
System.out.println("Slept ~" + elapsedMs + "ms (typically 100..115ms, or more under load!)");

// For obj.wait(100):
//   - Can wake EARLIER on notify(), interrupt(), or spurious wakeup!
//   - Can wake LATER if another thread holds obj's monitor when 100ms expires
//     (must re-acquire obj's monitor in BLOCKED before wait(100) can return!).`,
    rubric: ['Distinguishes OS scheduling delay and wait() monitor re-acquisition delay'],
    tags: ['Timing', 'OS Scheduler', 'wait()', 'sleep()'],
  }),
  q({
    questionId: 'CON-SW-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when a thread is interrupted while executing wait() versus sleep()?',
    hint: 'Both throw **`InterruptedException`** and **clear the interrupt flag to `false`** — **the big difference is monitor lock re-acquisition!** `sleep()` throws immediately; `wait()` must **re-acquire the monitor lock first**!',
    mentalModel:
      'Both look similar on the surface: both **throw `InterruptedException`** and both **clear the thread’s interrupt flag back to `false`**. Now here’s the **senior-level difference** interviewers love: **`Thread.sleep()` wakes up and enters `catch` right away** (it never released its locks anyway!). **`Object.wait()` cannot enter `catch` until it FIRST RE-ACQUIRES `obj`’s monitor lock!** So if another thread currently holds `obj`, the interrupted thread moves **`WAITING` → `BLOCKED`**, waits for the holder to exit `synchronized`, re-acquires the monitor, and *only then* throws `InterruptedException`!',
    answerMarkdown: [
      '| Aspect | Interrupted in `Thread.sleep()` | Interrupted in `Object.wait()` |',
      '|---|---|---|',
      '| **Exception thrown** | `InterruptedException` | `InterruptedException` |',
      '| **Interrupt flag afterward** | **Cleared (`false`)** | **Cleared (`false`)** |',
      '| **Must re-acquire monitor first?** | **No** (never released it) | **Yes** (may briefly enter **`BLOCKED`** first!) |',
      '| **Holds monitor inside `catch`?** | Only if it already held it | **Yes** (`Thread.holdsLock(obj) == true`) |',
    ].join('\n'),
    codeSnippet: `// Interrupted in sleep(): jumps straight to catch (no lock re-acquisition needed).
// Interrupted in wait(): MUST re-acquire monitor FIRST before entering catch!
synchronized (monitor) {
    try {
        monitor.wait();
    } catch (InterruptedException e) {
        // Inside catch for wait(), we ALWAYS hold "monitor" again!
        System.out.println("Holds monitor? " + Thread.holdsLock(monitor)); // true!
        System.out.println("Flag cleared?  " + Thread.currentThread().isInterrupted()); // false!
        Thread.currentThread().interrupt(); // Always restore flag!
    }
}`,
    rubric: ['Highlights wait() must re-acquire monitor lock before throwing InterruptedException'],
    tags: ['InterruptedException', 'wait()', 'sleep()'],
  }),
  q({
    questionId: 'CON-SW-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread calls wait() inside an if condition and wakes up without receiving a notification. What problem can occur, and how would you fix it?',
    hint: 'It **skips re-checking the condition** and acts on **invalid/empty state** (e.g., `NoSuchElementException`, `NullPointerException`, corrupted data). Fix: replace **`if` with `while`**!',
    mentalModel:
      'Because it used **`if`** instead of **`while`**, the thread **assumes the condition is now true** the moment `wait()` returns! So it executes the next line immediately even though the shared state was never updated — causing **`NoSuchElementException`** on an empty queue, **`NullPointerException`** on an uninitialized object, or **violating business invariants** (like withdrawing from an empty balance)! **One-word fix:** change **`if`** to **`while`** so the predicate is always re-verified under the lock.',
    answerMarkdown: [
      '- **Problem:** The thread proceeds **assuming the condition is true** even though it is still `false` → causes `NoSuchElementException`, `NullPointerException`, or corrupted state/invariants.',
      '- **Fix:** Replace **`if (!condition)`** with **`while (!condition)`** so the thread re-checks the state upon every wakeup and calls `wait()` again if still false.',
    ].join('\n'),
    codeSnippet: `// WITHOUT while (BUG): spurious wakeup causes NullPointerException / wrong state!
synchronized (lock) {
    if (sharedData == null) {
        lock.wait(); // Spurious wakeup! sharedData is STILL null!
    }
    System.out.println(sharedData.toUpperCase()); // BOOM: NullPointerException!
}

// WITH while (FIXED):
synchronized (lock) {
    while (sharedData == null) {
        lock.wait(); // Re-checks sharedData == null -> TRUE -> sleeps safely again!
    }
    System.out.println(sharedData.toUpperCase()); // 100% guaranteed non-null!
}`,
    rubric: ['Names concrete failure and one-line if -> while fix'],
    tags: ['Scenario', 'Spurious Wakeup', 'if vs while'],
  }),
  q({
    questionId: 'CON-SW-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A consumer thread is waiting for items in a shared buffer. Another thread calls notifyAll(), but the buffer is still empty. What should the consumer do?',
    hint: 'Re-check **`while (buffer.isEmpty())`** and **go straight back to `buffer.wait()`** — never try to consume from an empty buffer!',
    mentalModel:
      'That’s **completely normal in concurrent Java** (it happens every time multiple consumers wake up on `notifyAll()` and another consumer grabs the item first — or on a spurious wakeup!). The consumer must simply **re-check `buffer.isEmpty()` inside its `while` loop**, see that it is still `true`, and **call `buffer.wait()` again** — releasing the monitor lock and returning safely to `WAITING` without throwing any error!',
    answerMarkdown: [
      '- It should **re-check `buffer.isEmpty()`** inside its `while` loop.',
      '- Seeing `true`, it simply **calls `buffer.wait()` again** (releases monitor and returns to `WAITING`).',
      '- It must **never** call `remove()`/`take()` until `buffer.isEmpty()` is verified `false` while holding the lock.',
    ].join('\n'),
    codeSnippet: `synchronized (buffer) {
    while (buffer.isEmpty()) {
        // Woken by notifyAll(), but another consumer grabbed the last item
        // (or a spurious wakeup occurred)! Loop repeats cleanly & waits again:
        buffer.wait();
    }
    String item = buffer.remove(); // Guaranteed non-empty under the lock!
    System.out.println("Safely consumed: " + item);
}`,
    rubric: ['Explains re-checking buffer.isEmpty() and calling wait() again'],
    tags: ['Scenario', 'Consumer', 'notifyAll()'],
  }),
  q({
    questionId: 'CON-SW-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A acquires an object’s monitor and calls sleep(5000). Thread B tries to acquire the same monitor during this period. What happens?',
    hint: '**Thread B enters `BLOCKED`** and waits the **entire 5 seconds** until Thread A wakes up AND exits its `synchronized` block — because **`sleep()` NEVER releases monitor locks**!',
    mentalModel:
      'Thread A enters **`TIMED_WAITING`** while **keeping the object’s monitor lock**. Thread B tries to enter `synchronized(obj)`, sees the monitor is still owned by Thread A, and sits stuck in **`BLOCKED`** for the **entire 5 seconds**! Only when Thread A wakes up *and* exits the `synchronized` block is the monitor released so Thread B can transition `BLOCKED -> RUNNABLE` and proceed.',
    answerMarkdown: [
      '- **Thread A:** In **`TIMED_WAITING`** — **retains the monitor lock**.',
      '- **Thread B:** Enters **`BLOCKED`** for the full ~5 seconds until Thread A wakes up *and* exits the `synchronized` block.',
      '- **Contrast:** If Thread A had called `obj.wait(5000)` instead, it would have released the monitor so Thread B could acquire it right away!',
    ].join('\n'),
    codeSnippet: `Object monitor = new Object();

// Thread A acquires monitor & calls Thread.sleep(5000):
Thread a = new Thread(() -> {
    synchronized (monitor) {
        try {
            Thread.sleep(5000); // TIMED_WAITING — monitor is NOT released!
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
});

// Thread B starts 100ms later -> BLOCKED for ~4900ms until Thread A exits synchronized!
Thread b = new Thread(() -> {
    synchronized (monitor) {
        System.out.println("Thread B finally acquired monitor after ~5 seconds!");
    }
});`,
    rubric: ['States Thread A TIMED_WAITING keeps lock and Thread B is BLOCKED'],
    tags: ['Scenario', 'sleep()', 'BLOCKED'],
  }),
  q({
    questionId: 'CON-SW-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A thread calls wait(3000) and receives a notification after one second. Will it resume immediately, and what must happen before it continues execution?',
    hint: 'It **cancels the 3s wait**, **MUST re-acquire the monitor lock first** (may briefly sit in **`BLOCKED`**), then **re-check its `while` condition**!',
    mentalModel:
      'The 3-second timer is **cancelled right at 1 second**, *but* execution does **not** resume instantly if the monitor lock is busy! **Two things must happen first:** **(1) Re-acquire the object’s monitor lock** — if the notifying thread (or another thread) still holds it, the woken thread enters **`BLOCKED`** until it wins the monitor and gets scheduled on a CPU core! **(2) Re-check its `while (!condition)` predicate** — confirming the condition is truly `true` before moving on!',
    answerMarkdown: [
      '- **Will it resume immediately?** **Not guaranteed** — the 3-second timer stops at 1s, *but* the thread must wait if the monitor lock is still held.',
      '- **What must happen first:**',
      '  1. Move from **Wait Set → Entry Set** (`BLOCKED` if monitor busy).',
      '  2. **Re-acquire the object’s monitor lock** and receive CPU time (`RUNNABLE`).',
      '  3. **Re-check its `while (!condition)` guard** to verify the condition actually holds.',
    ].join('\n'),
    codeSnippet: `// Timeline:
// t =    0ms: Thread A calls lock.wait(3000) -> TIMED_WAITING (releases lock)
// t = 1000ms: Thread B calls lock.notifyAll() inside synchronized(lock)
//             -> Thread A's 3s timer cancels; moves TIMED_WAITING -> BLOCKED (B holds lock!)
// t = 1400ms: Thread B exits synchronized(lock) -> releases lock
//             -> Thread A re-acquires lock -> re-checks while(!condition) -> resumes!`,
    rubric: ['Notes monitor re-acquisition via BLOCKED and while re-check'],
    tags: ['Scenario', 'wait(timeout)', 'Monitor Lock'],
  }),
  q({
    questionId: 'CON-SW-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You have implemented a thread coordination mechanism using sleep() in a loop to check whether a shared resource is available. What problems can this approach cause, and how would you redesign it using wait() and notifyAll()?',
    hint: '**Problems:** **(1) wasted latency** (oversleeping!), **(2) wasted CPU/wakeups** (polling when nothing changed), **(3) lock retention bug** if `sleep()` is inside `synchronized`, **(4) visibility bug** if flag isn’t `volatile`/locked! **Fix:** event-driven **`synchronized` + `while (!available) wait()` + `notifyAll()`**!',
    mentalModel:
      'Polling with `Thread.sleep(100)` inside a loop is a classic **anti-pattern** because you’re stuck in a lose-lose trade-off: **sleep too long** (e.g., 500ms) and your app reacts sluggishly even though the resource became ready in 2ms; **sleep too short** (e.g., 1ms) and you burn CPU waking up 1,000 times/second checking nothing! Worse, if developers accidentally put `sleep()` *inside* `synchronized`, it deadlocks/starves the producer! Redesigning with **`wait()` / `notifyAll()`** (or `BlockingQueue` / `CountDownLatch`) gives you **zero wasted wakeups AND near-instant sub-millisecond reaction time**!',
    answerMarkdown: [
      '**Problems with `sleep()` polling loop:**',
      '1. **Latency vs CPU trade-off:** Long sleep = slow response; short sleep = constant useless wakeups & CPU waste.',
      '2. **Lock starvation bug:** Calling `sleep()` inside `synchronized` blocks the producer from making the resource available.',
      '3. **Visibility bugs:** Checking a non-`volatile` flag outside a lock can loop forever reading a stale CPU cache value!',
      '**Redesign using `wait()` / `notifyAll()`:** Event-driven, 0% CPU while idle, instant wake-up on state change, guaranteed happens-before visibility.',
    ].join('\n'),
    codeSnippet: `// WITHOUT wait/notify (BAD — polling loop with sleep!):
while (!resourceAvailable) {
    Thread.sleep(100); // If resource ready at 2ms, wastes 98ms! If idle 1hr, wakes 36,000 times!
}

// WITH wait()/notifyAll() (GOOD — event-driven, 0% CPU idle, instant wake-up!):
class ResourceCoordinator {
    private final Object lock = new Object();
    private boolean available = false;

    public void markAvailable() {
        synchronized (lock) {
            available = true;
            lock.notifyAll(); // Instantly wakes waiting consumers!
        }
    }

    public void awaitAvailable() throws InterruptedException {
        synchronized (lock) {
            while (!available) {
                lock.wait(); // 0% CPU while waiting; wakes the moment markAvailable() runs!
            }
        }
    }
}`,
    rubric: ['Explains latency vs CPU trade-off, visibility, and lock risk', 'Provides clean event-driven wait()/notifyAll() redesign'],
    tags: ['Scenario', 'Polling Anti-Pattern', 'Redesign'],
  }),
  q({
    questionId: 'CON-SW-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Java waiting primitive(s) can experience spurious wakeups and therefore require a while (!condition) loop?',
    hint: 'Remember what **all three** map onto at the OS kernel level (POSIX `pthread_cond_wait` / futex)!',
    mentalModel:
      'All three — **`Object.wait()`**, **`Condition.await()`**, and **`LockSupport.park()`** — are documented in the JDK Javadoc to allow **spurious wakeups** because they rely on OS-level wait mechanisms (`pthread_cond_wait` / `futex`). Always guard all three inside a `while (!condition)` loop!',
    answerMarkdown:
      '**Correct Answer: D.** The JDK explicitly allows spurious wakeups on **all three**: `Object.wait()`, `Condition.await()`, and `LockSupport.park()`. Always check your predicate in a `while` loop.',
    options: [
      { id: 'A', text: 'Only Object.wait()' },
      { id: 'B', text: 'Only Object.wait() and Condition.await()' },
      { id: 'C', text: 'Only LockSupport.park()' },
      { id: 'D', text: 'All three: Object.wait(), Condition.await(), and LockSupport.park()' },
    ],
    correctAnswers: ['D'],
    codeSnippet: `// ALL THREE waiting primitives can wake spuriously (per JDK Javadoc!):
// 1. Intrinsic monitor:
synchronized (lock) {
    while (!ready) lock.wait();
}
// 2. Explicit Condition:
rLock.lock();
try {
    while (!ready) cond.await();
} finally {
    rLock.unlock();
}
// 3. Low-level LockSupport:
while (!ready) LockSupport.park();`,
    rubric: ['Knows spurious wakeups apply to wait(), await(), and park()'],
    tags: ['MCQ', 'Spurious Wakeup', 'Trap'],
  }),
  q({
    questionId: 'CON-SW-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread A calls obj.wait(0) inside synchronized(obj). What does passing 0 mean?',
    hint: 'Be careful! `obj.wait(0)` does **NOT** mean “return immediately”!',
    mentalModel:
      'Classic Javadoc trap! **`obj.wait(0)`** means **“wait *indefinitely* until notified or interrupted”** — identical to `obj.wait()` with no arguments! (In contrast, `Thread.sleep(0)` returns right away / yields.)',
    answerMarkdown:
      '**Correct Answer: B.** In Java, `obj.wait(0)` means **wait indefinitely** until `notify()`, `notifyAll()`, or `interrupt()` — identical to `obj.wait()`.',
    options: [
      { id: 'A', text: 'It returns immediately without waiting.' },
      { id: 'B', text: 'It waits indefinitely (just like calling obj.wait() with no arguments).' },
      { id: 'C', text: 'It throws IllegalArgumentException.' },
      { id: 'D', text: 'It releases the monitor and exits the synchronized block permanently.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// CLASSIC JAVADOC TRAP:
synchronized (obj) {
    // wait(0) does NOT return immediately!
    // It means WAIT INDEFINITELY until notify(), notifyAll(), or interrupt()!
    obj.wait(0);
}
// (By contrast, Thread.sleep(0) returns right away / yields.)`,
    rubric: ['Knows wait(0) waits indefinitely'],
    tags: ['MCQ', 'wait(0)', 'Trap'],
  }),
  q({
    questionId: 'CON-SW-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'If a timed wait uses System.currentTimeMillis() instead of System.nanoTime() to track remaining timeout across spurious wakeups, what bug can happen?',
    hint: 'Think about **NTP clock sync** or **manual system clock changes**!',
    mentalModel:
      '`System.currentTimeMillis()` is **wall-clock time** — it can **jump backward or forward** during NTP clock synchronization or manual adjustments! Always use **`System.nanoTime()`** (a strictly **monotonic** clock) for measuring elapsed durations and timeouts!',
    answerMarkdown:
      '**Correct Answer: A.** `System.currentTimeMillis()` tracks wall-clock time and can **jump forward or backward** (e.g., NTP adjustments), causing premature timeouts or overly long waits. Always use **`System.nanoTime()`** for deadlines.',
    options: [
      { id: 'A', text: 'Wall-clock jumps (e.g., NTP sync) can make the timeout expire too early or too late.' },
      { id: 'B', text: 'currentTimeMillis() throws InterruptedException inside synchronized blocks.' },
      { id: 'C', text: 'currentTimeMillis() releases the monitor lock.' },
      { id: 'D', text: 'There is no difference; both clocks are monotonic.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// WRONG: wall-clock time can jump forward/backward on NTP sync!
// long deadline = System.currentTimeMillis() + 5000;

// RIGHT: monotonic clock NEVER jumps backward — always use nanoTime() for timeouts!
long deadlineNanos = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
synchronized (lock) {
    while (!ready && System.nanoTime() < deadlineNanos) {
        long remMs = Math.max(1L, TimeUnit.NANOSECONDS.toMillis(deadlineNanos - System.nanoTime()));
        lock.wait(remMs);
    }
}`,
    rubric: ['Knows System.nanoTime() is monotonic while currentTimeMillis() is wall-clock'],
    tags: ['MCQ', 'nanoTime', 'Timeouts'],
  }),
  q({
    questionId: 'CON-SW-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'When Thread.sleep(2000) finishes without interruption, what is strictly guaranteed about the thread’s execution?',
    hint: 'Remember Java is **not** a real-time OS!',
    mentalModel:
      'Java guarantees the thread slept for **at least ~2000ms** (subject to OS timer granularity), after which it transitions back to **`RUNNABLE`** — **NOT** that it immediately executes on a CPU core at exactly 2000.0ms!',
    answerMarkdown:
      '**Correct Answer: C.** `Thread.sleep(2000)` only guarantees pausing for roughly **at least 2000ms** before becoming **`RUNNABLE`** again; actual resume timing depends on OS scheduling and CPU load.',
    options: [
      { id: 'A', text: 'It executes the very next line at exactly 2000.00ms.' },
      { id: 'B', text: 'It stays ahead of all other RUNNABLE threads when waking up.' },
      { id: 'C', text: 'It becomes RUNNABLE after roughly 2000ms; actual CPU execution depends on the OS scheduler.' },
      { id: 'D', text: 'It releases and re-acquires all held monitor locks.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `long t0 = System.nanoTime();
Thread.sleep(2000);
long elapsedMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - t0);
// Guaranteed to pause ~2000ms+ (unless interrupted), then become RUNNABLE!
// Actual resume time may be 2001ms..2050ms+ depending on OS scheduler & CPU load!`,
    rubric: ['Distinguishes RUNNABLE transition from exact real-time execution'],
    tags: ['MCQ', 'sleep()', 'Scheduling'],
  }),
];
