import type { Question } from '../types.js';

const TS = '2026-12-29T15:45:00.000Z';
const BATCH = 'CON-WN-24';
const CONCEPT = 'concurrency.thread-communication.yield-wait-notify-and-notifyall';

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
    tags: ['Concurrency', 'wait()', 'notify()', 'notifyAll()', 'yield()'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const THREAD_WAIT_NOTIFY_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-WN-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the yield() method in Java?',
    hint: 'A **best-effort static hint** to the OS scheduler saying “I’m willing to pause my current CPU slice so **another equal/higher-priority `RUNNABLE` thread** can run.”',
    mentalModel:
      'Think of `Thread.yield()` as a polite coworker saying to the scheduler: *“I don’t urgently need the CPU right now — feel free to let someone else of equal or higher priority take a turn, and keep me in the **`RUNNABLE`** queue.”* Unlike `sleep()` or `wait()`, it does **NOT** move the thread to `TIMED_WAITING` or `WAITING`, does **NOT** throw `InterruptedException`, and does **NOT** release any locks! In real production Java apps, **`yield()` is rarely used** because it is completely **non-deterministic** and OS schedulers are free to ignore it.',
    answerMarkdown: [
      '- **`Thread.yield()`** is a **`static` scheduling hint** informing the OS scheduler that the current thread is willing to give up its remaining CPU time slice.',
      '- **State:** Thread stays **`RUNNABLE`** (moves from *running* back to *ready* conceptually).',
      '- **No exceptions:** Does **not** throw `InterruptedException`.',
      '- **No lock release:** Does **not** release any monitor lock (`synchronized` or `ReentrantLock`).',
      '- **Guarantee:** **None** — the scheduler may completely ignore it.',
    ].join('\n'),
    codeSnippet: `// yield() is a best-effort static hint to the OS scheduler (may be ignored completely!):
Runnable politeTask = () -> {
    for (int i = 1; i <= 4; i++) {
        System.out.println(Thread.currentThread().getName() + " step " + i);
        if (i == 2) {
            // Hints: "scheduler may let another equal/higher-priority RUNNABLE thread run"
            Thread.yield(); // Stays RUNNABLE, releases NO locks, throws NO exception!
        }
    }
};

new Thread(politeTask, "Worker-A").start();
new Thread(politeTask, "Worker-B").start();
// Output order varies across runs & OSes — NEVER depend on yield() for correctness!`,
    rubric: ['Identifies static scheduling hint', 'Notes thread stays RUNNABLE and releases no locks'],
    tags: ['yield()', 'Scheduling'],
  }),
  q({
    questionId: 'CON-WN-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between yield() and sleep()?',
    hint: '**`yield()`** = optional hint, stays **`RUNNABLE`**, **no timeout / no exception**. **`sleep(ms)`** = mandatory pause, enters **`TIMED_WAITING`**, throws **`InterruptedException`**!',
    mentalModel:
      'I contrast them quickly: **`yield()`** is an **optional hint** to let other *equal/higher-priority* threads run — the thread stays **`RUNNABLE`**, can resume *immediately*, and throws no exception. **`sleep(ms)`** is an **enforced pause** for at least `ms` milliseconds regardless of other threads’ priorities — it puts the thread into **`TIMED_WAITING`** and throws checked **`InterruptedException`** if interrupted! The one thing they share: **neither method releases monitor locks**!',
    answerMarkdown: [
      '| Aspect | `Thread.yield()` | `Thread.sleep(ms)` |',
      '|---|---|---|',
      '| **Nature** | Optional hint (may be ignored) | Mandatory pause (≥ `ms` unless interrupted) |',
      '| **Thread state** | Stays **`RUNNABLE`** | Enters **`TIMED_WAITING`** |',
      '| **Throws `InterruptedException`?** | **No** | **Yes** (checked) |',
      '| **Thread priority effect** | Hints equal/higher priority threads | Gives any ready thread (even lower priority) a chance |',
      '| **Releases locks?** | **No** | **No** |',
    ].join('\n'),
    codeSnippet: `// yield(): NO try/catch needed, stays RUNNABLE, scheduler may ignore it completely!
Thread.yield();

// sleep(ms): MUST handle InterruptedException, enters TIMED_WAITING for >= 500ms!
try {
    Thread.sleep(500);
} catch (InterruptedException e) {
    Thread.currentThread().interrupt(); // Always restore cleared interrupt flag!
}

// Shared trait: NEITHER yield() NOR sleep() releases any monitor lock!`,
    rubric: ['Contrasts hint vs enforced pause and states', 'Notes neither releases monitor locks'],
    tags: ['yield()', 'sleep()', 'Comparison'],
  }),
  q({
    questionId: 'CON-WN-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does yield() guarantee that another thread will execute?',
    hint: '**No!** The JVM/OS scheduler is **100% free to ignore `yield()`** and immediately re-pick the very same thread!',
    mentalModel:
      '**No — absolutely not!** According to the Java specification, `Thread.yield()` is strictly an **advisory hint** to the platform scheduler. On Linux, Windows, or macOS, the scheduler might ignore it entirely, or immediately reschedule the same thread back onto the CPU core if no other thread is waiting or if CPU cache affinity favors keeping it hot. **Never** rely on `yield()` for correctness, thread ordering, or avoiding race conditions!',
    answerMarkdown: [
      '- **No.** `yield()` offers **zero guarantee** that another thread will run or even be selected.',
      '- The JVM/OS scheduler may treat `yield()` as a **complete no-op**.',
      '- **Golden rule:** Never build correctness, ordering, or synchronization logic around `Thread.yield()` — use `wait()/notifyAll()`, `Lock/Condition`, `CountDownLatch`, or `Semaphore` instead.',
    ].join('\n'),
    codeSnippet: `// WITHOUT proper coordination (BROKEN!): hoping yield() forces ordering
Thread bad = new Thread(() -> {
    Thread.yield(); // NO guarantee Producer ran yet!
    // Might still read stale or uninitialized state!
});

// WITH proper coordination (RELIABLE): use CountDownLatch / wait()-notifyAll()
CountDownLatch ready = new CountDownLatch(1);
Thread producer = new Thread(() -> {
    System.out.println("[Producer] Data initialized");
    ready.countDown();
});
Thread consumer = new Thread(() -> {
    try {
        ready.await(); // GUARANTEED to wait until Producer finishes!
        System.out.println("[Consumer] Reading initialized data");
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
consumer.start();
producer.start();`,
    rubric: ['Clearly answers No', 'Points to deterministic coordination primitives'],
    tags: ['yield()', 'Determinism'],
  }),
  q({
    questionId: 'CON-WN-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the wait() method in Java?',
    hint: 'Lets a thread **release an object’s monitor lock and sleep efficiently** in the object’s **wait set** until another thread updates a condition and calls **`notify()` / `notifyAll()`**!',
    mentalModel:
      'Think of `wait()` as solving the **busy-waiting problem**! Without `wait()`, a thread waiting for a queue to become non-empty would spin in a `while (queue.isEmpty()) {}` loop burning 100% CPU — and worse, if it was holding the `synchronized` lock, the producer could *never even add an item*! With `lock.wait()`, the thread **atomically releases `lock`’s monitor** and parks efficiently with **0% CPU** inside `lock`’s **wait set** until another thread modifies the shared condition and calls `lock.notify()` / `lock.notifyAll()`!',
    answerMarkdown: [
      '- **Purpose:** Enables **efficient inter-thread communication** when a thread cannot proceed until a shared condition becomes true.',
      '- **Solves two problems at once:**',
      '  1. **Eliminates busy-waiting** (0% CPU consumed while parked in `WAITING` / `TIMED_WAITING`).',
      '  2. **Releases the monitor lock** so another thread can acquire it, change state, and call `notify()`/`notifyAll()`.',
      '- **Overloads:** `wait()`, `wait(long millis)`, `wait(long millis, int nanos)`.',
      '- **Always wrap in a `while (!condition)` loop**, never an `if`!',
    ].join('\n'),
    codeSnippet: `// WITHOUT wait() (BROKEN / DEADLOCKS!): spinning while holding the lock!
synchronized (queue) {
    while (queue.isEmpty()) {
        // Producer can NEVER enter synchronized(queue) to add an item -> DEADLOCK + 100% CPU!
    }
}

// WITH wait() (CORRECT): atomically releases monitor lock & parks at 0% CPU!
synchronized (queue) {
    while (queue.isEmpty()) {
        try {
            queue.wait(); // Releases queue's monitor until producer adds & calls notifyAll()!
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
    }
    Object item = queue.remove(); // Condition guaranteed true because of while loop!
}`,
    rubric: ['Explains avoiding busy-wait and releasing monitor lock', 'Shows while(!condition) loop'],
    tags: ['wait()', 'Inter-Thread Communication'],
  }),
  q({
    questionId: 'CON-WN-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why are wait(), notify(), and notifyAll() defined in the Object class instead of the Thread class?',
    hint: '**Locks belong to OBJECTS, not threads!** Every Java object carries its own **intrinsic monitor lock + wait set** — threads wait *on a shared object/lock*!',
    mentalModel:
      'I give the exact architectural reason in one crisp sentence: **“Because in Java, monitor locks belong to *objects*, not to *threads*!”** Every Java object has an implicit **monitor** (entry set + wait set) in its object header. A single thread might acquire locks on `accountA`, `accountB`, and `queue`, and need to wait specifically on `queue` until a producer adds data to `queue`! Putting `wait()` / `notify()` on `Object` lets threads coordinate on **any shared lock object** — whereas if they were on `Thread`, a thread wouldn’t know *which* of its multiple held locks to release or *which* condition to signal!',
    answerMarkdown: [
      '1. **Monitors belong to Objects:** Every Java object (via its object header / `Mark Word`) has an intrinsic monitor lock and a **wait set**.',
      '2. **Multiple locks per thread:** A thread can hold several object locks simultaneously; calling `queue.wait()` clearly specifies **which monitor** to release and wait on.',
      '3. **Thread-agnostic signaling:** A producer calling `queue.notifyAll()` doesn’t need a reference to the consumer `Thread` object — it only needs the **shared object** both threads synchronize on.',
      '- **Analogy:** The monitor lock is the **key to a room (`Object`)**, not part of the **person (`Thread`)** entering the room.',
    ].join('\n'),
    codeSnippet: `// A single shared resource object owns the monitor lock & wait set:
final Object sharedBuffer = new Object();

// Producer doesn't even know which Thread object is waiting!
// Both threads simply coordinate through the shared Object's monitor:
synchronized (sharedBuffer) {
    sharedBuffer.notifyAll(); // Wakes whoever is waiting on sharedBuffer's wait set!
}

// If wait()/notify() were on Thread:
// - thread.wait() wouldn't specify WHICH lock to release when holding lockA & lockB!
// - Producer would need direct references to every waiting consumer Thread!`,
    rubric: ['States locks/monitors belong to objects, not threads', 'Notes producer needs only shared object reference'],
    tags: ['Object Class', 'Monitor', 'Design'],
  }),
  q({
    questionId: 'CON-WN-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why must wait(), notify(), and notifyAll() be called from within a synchronized block or method?',
    hint: 'To **prevent the lost-wakeup race condition** and guarantee **mutual exclusion + atomicity** of *checking condition → releasing lock → entering wait set*!',
    mentalModel:
      'There are **two deep reasons** — mention both and you’ll nail this question! **(1) Enforce monitor ownership:** Calling `obj.wait()` releases `obj`’s monitor lock, and you can’t release a lock you don’t own (JVM throws `IllegalMonitorStateException`!). **(2) Prevent the *Lost Wake-up* race condition!** Without `synchronized`, Thread A could check `if (queue.isEmpty())` (true), get preempted *right before* calling `wait()`, Thread B could add an item and call `notify()` (nobody waiting — signal lost!), and then Thread A calls `wait()` and **hangs forever**! Holding `synchronized(obj)` makes the check-and-wait **atomic** relative to the producer’s modify-and-notify!',
    answerMarkdown: [
      '1. **Monitor ownership invariant:** `wait()` must release the monitor; calling it without owning it throws **`IllegalMonitorStateException`**.',
      '2. **Prevents the Lost Wake-up race condition:** Without mutual exclusion, a consumer can check `condition == false`, get context-switched *before* calling `wait()`, miss the producer’s `notify()`, and sleep forever.',
      '3. **Happens-before memory visibility:** `synchronized` ensures the producer’s state update is atomically visible to the woken consumer.',
    ].join('\n'),
    codeSnippet: `// WITHOUT synchronized (RACE CONDITION -> LOST WAKE-UP!):
// 1. Consumer checks: if (queue.isEmpty()) -> TRUE!
//    <-- OS context switches to Producer right here! -->
// 2. Producer runs: queue.add(item); queue.notify();  (NOBODY waiting yet -> signal LOST!)
// 3. Consumer resumes: queue.wait();                  (SLEEPS FOREVER!)

// WITH synchronized (ATOMIC & SAFE):
synchronized (queue) {
    while (queue.isEmpty()) {
        queue.wait(); // Producer CANNOT slip between check and wait()!
    }
    consume(queue.remove());
}`,
    rubric: ['Explains lost wake-up race condition step-by-step', 'Mentions IllegalMonitorStateException'],
    tags: ['synchronized', 'Lost Wake-up', 'Race Condition'],
  }),
  q({
    questionId: 'CON-WN-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens internally when a thread calls wait()?',
    hint: 'Step-by-step monitor sequence: **(1)** verify lock owned → **(2)** move thread to **wait set** → **(3)** **release monitor completely** → **(4)** wait in `WAITING`/`TIMED_WAITING` → **(5)** on notify, move to **entry set (`BLOCKED`)** → **(6)** **re-acquire monitor** & return!',
    mentalModel:
      'I walk the interviewer through the **exact 6-step JVM monitor lifecycle**: **(1)** Verify the current thread owns `obj`’s monitor (else throw `IllegalMonitorStateException`). **(2)** Add the thread to `obj`’s **Wait Set**. **(3)** **Release `obj`’s monitor completely** (even if the thread re-entered `synchronized(obj)` multiple times — its reentrancy count is saved and restored later!). **(4)** Move the thread to **`WAITING`** (or `TIMED_WAITING` for `wait(ms)`). **(5)** When notified/timed out/interrupted, move the thread from the **Wait Set → Entry Set** (it enters **`BLOCKED`** if another thread holds `obj`). **(6)** Once it **re-acquires the monitor** (restoring its exact reentrancy count!), `wait()` returns (or throws `InterruptedException`).',
    answerMarkdown: [
      '1. **Check ownership:** Throws `IllegalMonitorStateException` if current thread doesn’t own `obj`’s monitor.',
      '2. **Park in Wait Set:** Adds thread to `obj`’s internal Wait Set.',
      '3. **Fully release monitor:** Saves reentrancy hold count and unlocks `obj` completely (other *unrelated* locks remain held!).',
      '4. **Transition state:** Enters **`WAITING`** (or `TIMED_WAITING` for `wait(ms)`).',
      '5. **Wake-up → Entry Set:** On `notify()`/`notifyAll()`/timeout/interrupt, moves to `obj`’s Entry Set (state becomes **`BLOCKED`** if monitor is currently busy).',
      '6. **Re-acquire & resume:** Re-acquires monitor, restores reentrancy count, and returns from `wait()` (or throws `InterruptedException` with flag cleared).',
    ].join('\n'),
    codeSnippet: `// Reentrancy nuance: even if a thread entered synchronized(lock) TWICE,
// lock.wait() COMPLETELY releases the monitor (hold count -> 0) and restores it to 2 on resume!
Object lock = new Object();

synchronized (lock) {           // holdCount = 1
    synchronized (lock) {       // holdCount = 2
        System.out.println("Before wait, holds lock: " + Thread.holdsLock(lock)); // true
        lock.wait(100);         // holdCount temporarily drops to 0 so others can enter!
        System.out.println("After wait, holdCount restored to 2!");
    }                           // holdCount = 1
}                               // holdCount = 0 (released)`,
    rubric: ['Walks through Wait Set -> Entry Set -> Re-acquire', 'Mentions reentrancy hold count save/restore'],
    tags: ['wait()', 'Internals', 'Monitor'],
  }),
  q({
    questionId: 'CON-WN-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between wait() and sleep()?',
    hint: '**`wait()`** = `Object` method, **requires `synchronized`**, **RELEASES monitor lock**, wakes on `notify()`. **`sleep()`** = `Thread` static method, **no lock needed**, **KEEPS monitor lock**, wakes on timer!',
    mentalModel:
      'Think of `sleep()` as **“nap while still holding your office keys”** (`Thread`, `static`, no monitor needed, **keeps all locks**, wakes up strictly after timer/interrupt in `TIMED_WAITING`). Think of `wait()` as **“hand back the office key and sit in the waiting room until someone calls your name”** (`Object`, instance, **must be inside `synchronized`**, **releases that object’s monitor lock**, wakes on `notify()`/`notifyAll()`/timeout/interrupt in `WAITING`/`TIMED_WAITING`).',
    answerMarkdown: [
      '| Aspect | `Object.wait()` | `Thread.sleep(ms)` |',
      '|---|---|---|',
      '| **Class** | `java.lang.Object` (instance) | `java.lang.Thread` (`static`) |',
      '| **Synchronized required?** | **Yes** (`IllegalMonitorStateException` otherwise) | **No** |',
      '| **Monitor lock behavior** | **Releases** that object’s monitor | **Keeps** all held locks |',
      '| **Wake-up trigger** | `notify()` / `notifyAll()`, timeout, interrupt | Timer expires or interrupt |',
      '| **Thread state** | `WAITING` (or `TIMED_WAITING` with timeout) | `TIMED_WAITING` |',
      '| **Typical use** | Producer-consumer / condition coordination | Fixed delay / backoff |',
    ].join('\n'),
    codeSnippet: `Object monitor = new Object();

// wait(): MUST own monitor lock, RELEASES monitor while parked in WAITING / TIMED_WAITING!
synchronized (monitor) {
    monitor.wait(1000);    // Other threads CAN enter synchronized(monitor) right now!
}

// sleep(): works anywhere (no monitor needed), KEEPS EVERY monitor lock it holds!
synchronized (monitor) {
    Thread.sleep(1000);    // Other threads are BLOCKED for the FULL 1000ms!
}`,
    rubric: ['Compares class, monitor requirement, lock release, and wake-up'],
    tags: ['wait()', 'sleep()', 'Comparison'],
  }),
  q({
    questionId: 'CON-WN-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between notify() and notifyAll()?',
    hint: '**`notify()`** wakes **ONE arbitrary waiting thread** (risks **missed-signal deadlock** if multiple conditions share a monitor!). **`notifyAll()`** wakes **ALL waiting threads** (safe default!).',
    mentalModel:
      'I always recommend **`notifyAll()` by default** in real code! **`notify()`** picks **one single arbitrary thread** from the object’s wait set (you have **zero control** over which one — it’s not even FIFO!). If you have multiple producers *and* multiple consumers sharing the same lock, a producer calling `notify()` might accidentally wake up *another producer* instead of a consumer — and both go right back to sleep, causing a **silent deadlock!** **`notifyAll()`** wakes **all threads** in the wait set; they compete to re-acquire the monitor one by one, re-check their `while (!condition)` guard, and the right thread proceeds safely!',
    answerMarkdown: [
      '| Aspect | `notify()` | `notifyAll()` |',
      '|---|---|---|',
      '| **Threads woken** | **1 arbitrary thread** (chosen by JVM) | **ALL threads** in the object’s wait set |',
      '| **Risk of deadlock** | **High** when multiple wait conditions share one lock | **Safe** — every eligible waiter re-checks its condition |',
      '| **Performance** | Slightly lower context-switch overhead | Small *thundering herd* cost (all re-acquire lock serially) |',
      '| **When safe to use** | Strictly **1 single wait condition** AND all waiting threads are identical | **Default best practice** in almost all cases |',
    ].join('\n'),
    codeSnippet: `// Bounded buffer where Producers AND Consumers share ONE lock:
synchronized (buffer) {
    buffer.add(item);

    // WITHOUT notifyAll() (RISK!):
    //   notify() could wake ANOTHER Producer on a FULL buffer -> both sleep -> DEADLOCK!
    // buffer.notify();

    // WITH notifyAll() (SAFE!):
    //   Wakes Consumers too; Producers simply re-check while(full) & go back to wait()!
    buffer.notifyAll();
}`,
    rubric: ['Distinguishes waking one arbitrary vs all waiters', 'Explains why notifyAll() prevents deadlocks with multiple conditions'],
    tags: ['notify()', 'notifyAll()', 'Comparison'],
  }),
  q({
    questionId: 'CON-WN-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does calling notify() immediately release the object’s monitor lock?',
    hint: '**No!** The notifying thread **keeps the monitor lock** until it **exits the `synchronized` block/method** (or calls `wait()` itself)!',
    mentalModel:
      '**No — this is one of the most tested Java concurrency facts!** Calling `notify()` or `notifyAll()` simply moves waiting thread(s) from the **Wait Set → Entry Set**. The notifying thread **keeps owning the monitor lock** until it **finishes and exits the `synchronized` block**! So always put `notify()`/`notifyAll()` **as the LAST line** inside the `synchronized` block — don’t do slow work or `Thread.sleep()` after calling `notify()`, or the woken thread just sits **`BLOCKED`** waiting for you to let go!',
    answerMarkdown: [
      '- **No.** `notify()` and `notifyAll()` do **NOT** release the monitor lock.',
      '- The notified thread moves from **Wait Set → Entry Set (`BLOCKED`)** and waits until the notifying thread exits the `synchronized` block/method.',
      '- **Best practice:** Always call `notify()`/`notifyAll()` **after updating the shared state**, right at the **end** of the `synchronized` block.',
    ].join('\n'),
    codeSnippet: `Object lock = new Object();

synchronized (lock) {
    dataReady = true;
    lock.notifyAll(); // Moves waiter to Entry Set (BLOCKED) — lock is NOT released yet!

    // Waiter CANNOT resume during this sleep because THIS thread still owns "lock"!
    Thread.sleep(2000);
    System.out.println("[Notifier] Exiting synchronized NOW — lock will be released!");
} // <--- ONLY HERE can the waiter acquire "lock" and return from wait()!`,
    rubric: ['Clearly states notify() does NOT release monitor immediately', 'Explains waiter stays BLOCKED until synchronized exit'],
    tags: ['notify()', 'Monitor Lock', 'Trap'],
  }),
  q({
    questionId: 'CON-WN-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if notify() is called when no threads are waiting?',
    hint: 'It’s a **silent no-op** — **no exception**, and the signal is **NOT saved/queued** for future waiters (**lost signal**)!',
    mentalModel:
      'Nothing throws — **`notify()` silently does nothing**! However, notice the **crucial catch**: unlike a `Semaphore` permit (which is stored), **`notify()` signals are NOT buffered or remembered**. If a producer calls `notify()` *before* the consumer calls `wait()`, that notification **vanishes into thin air**! That’s why you **always guard `wait()` with a shared boolean/state variable** (`while (!ready) lock.wait();`) — so if the producer already ran and set `ready = true`, the consumer skips `wait()` completely and never hangs!',
    answerMarkdown: [
      '- **No exception is thrown** — the call succeeds as a **silent no-op**.',
      '- **Signal is NOT queued/saved:** A thread calling `wait()` *later* will **not** see the earlier `notify()`.',
      '- **How to prevent hanging:** Always combine `notify()` with a **shared state predicate** (`while (!ready) lock.wait();`), so late consumers see `ready == true` and skip `wait()`.',
    ].join('\n'),
    codeSnippet: `Object lock = new Object();
boolean dataReady = false; // Shared state predicate prevents "missed signal" hangs!

// Producer runs FIRST (nobody waiting yet — notifyAll() is a no-op, BUT dataReady=true persists!):
synchronized (lock) {
    dataReady = true;
    lock.notifyAll(); // Safe no-op; no exception thrown!
}

// Consumer runs LATER — sees dataReady == true and SKIPS wait()!
synchronized (lock) {
    while (!dataReady) { // FALSE! So consumer does NOT hang waiting for past notify!
        lock.wait();
    }
    System.out.println("Consumed data immediately without hanging!");
}`,
    rubric: ['Notes no exception and signal is NOT queued', 'Shows shared state flag preventing missed-signal hangs'],
    tags: ['notify()', 'Missed Signal'],
  }),
  q({
    questionId: 'CON-WN-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a thread call wait() multiple times on the same object?',
    hint: '**Yes!** That’s literally what happens inside a **`while (!condition) obj.wait();`** loop — every spurious wakeup or re-check puts it right back into `wait()`!',
    mentalModel:
      '**Yes, as many times as needed!** In fact, calling `wait()` repeatedly inside a **`while (!condition)` loop** is the **exact textbook pattern** in Java! If a thread wakes up (from `notifyAll()`, a spurious wakeup, or because another competing consumer grabbed the last item first), it re-checks `!condition`, sees it’s still false, and happily calls `obj.wait()` again — releasing the monitor and re-entering the wait set until the condition actually becomes true!',
    answerMarkdown: [
      '- **Yes.** A thread can call `obj.wait()` repeatedly while holding `obj`’s monitor.',
      '- **Standard pattern:** `while (!condition) { obj.wait(); }` loops until the predicate holds — calling `wait()` again on every premature or spurious wakeup.',
      '- Each time `wait()` returns, the thread holds the monitor again, making the next `while` check and `wait()` call completely safe.',
    ].join('\n'),
    codeSnippet: `// Classic multi-wait loop: thread calls queue.wait() as many times as needed!
synchronized (queue) {
    while (queue.isEmpty()) {
        // Woken up by notifyAll() or spurious wakeup while queue is STILL empty?
        // Loop repeats and calls queue.wait() again cleanly!
        queue.wait();
    }
    String job = queue.remove();
    System.out.println("Processing job: " + job);
}`,
    rubric: ['Answers Yes', 'Connects directly to while(!condition) re-check loop'],
    tags: ['wait()', 'while Loop'],
  }),
  q({
    questionId: 'CON-WN-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a thread calls wait(), notify(), or notifyAll() without owning the object’s monitor?',
    hint: 'JVM immediately throws **`IllegalMonitorStateException`** (an **unchecked `RuntimeException`**)!',
    mentalModel:
      'The JVM immediately throws **`java.lang.IllegalMonitorStateException`** — an **unchecked `RuntimeException`**! Notice the classic beginner mistake: synchronizing on **`lockA`** and accidentally calling **`lockB.wait()`** or **`this.notify()`** — you must own the monitor of the **exact same object** you call `wait()`/`notify()`/`notifyAll()` on!',
    answerMarkdown: [
      '- Immediately throws **`java.lang.IllegalMonitorStateException`** (unchecked `RuntimeException`).',
      '- **Common mistake:** Synchronizing on `this` (or `lockA`) while calling `otherObj.wait()` / `otherObj.notify()`.',
      '- **Rule:** Always invoke `wait()`/`notify()`/`notifyAll()` on the **exact same monitor object** referenced in `synchronized (obj)`.',
    ].join('\n'),
    codeSnippet: `Object lockA = new Object();
Object lockB = new Object();

// MISTAKE 1: Calling wait() outside any synchronized block
// lockA.wait(); // -> Throws IllegalMonitorStateException!

// MISTAKE 2: Holding lockA, calling wait()/notify() on lockB!
synchronized (lockA) {
    try {
        lockB.notify(); // -> Throws IllegalMonitorStateException! (We own lockA, NOT lockB!)
    } catch (IllegalMonitorStateException e) {
        System.out.println("Caught: " + e.getClass().getSimpleName());
    }
}

// CORRECT: Call wait()/notify() on the EXACT object you synchronized on!
synchronized (lockA) {
    lockA.notifyAll(); // OK!
}`,
    rubric: ['Identifies IllegalMonitorStateException (unchecked)', 'Highlights mismatched lock object pitfall'],
    tags: ['IllegalMonitorStateException', 'Monitor'],
  }),
  q({
    questionId: 'CON-WN-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Thread A and Thread B are waiting on the same object using wait(). Thread C calls notify(). Which thread gets notified, and what happens to the other thread?',
    hint: 'An **arbitrary ONE** (chosen by the JVM/OS — **NOT guaranteed FIFO!**) moves to `BLOCKED`/`RUNNABLE`. The **other stays in `WAITING`** until another `notify()`/`notifyAll()`/interrupt!',
    mentalModel:
      'Java makes **no guarantee** whether Thread A or Thread B wakes up! `notify()` selects **one arbitrary thread** from the wait set (it is *not* guaranteed to be FIFO or highest priority). That lucky thread moves from the **Wait Set → Entry Set** (waiting in `BLOCKED` until Thread C exits its `synchronized` block). Meanwhile, the **other thread stays parked in `WAITING`** indefinitely until someone calls `notify()` or `notifyAll()` again (or interrupts it, or its timeout expires)!',
    answerMarkdown: [
      '- **Which thread wakes up?** **One arbitrary thread** (either A or B) — JVM specification does **not** guarantee FIFO ordering.',
      '- **Chosen thread:** Moves from Wait Set → Entry Set (`BLOCKED` until C exits `synchronized`), then re-acquires the monitor and resumes.',
      '- **Other thread:** Remains in **`WAITING`** inside the wait set until another `notify()`, `notifyAll()`, timeout, or interrupt occurs.',
    ].join('\n'),
    codeSnippet: `// Both Thread A and Thread B call lock.wait() inside synchronized(lock):
//   Wait Set = { Thread A, Thread B }

synchronized (lock) {
    lock.notify(); // JVM picks ONE arbitrarily (say Thread B) — NOT guaranteed FIFO!
    // Wait Set  = { Thread A }  (Thread A stays WAITING indefinitely!)
    // Entry Set = { Thread B }  (Thread B waits in BLOCKED until C exits synchronized!)
} // Thread B re-acquires lock and resumes; Thread A is STILL asleep in Wait Set!`,
    rubric: ['States selection is arbitrary (non-FIFO)', 'Notes other thread stays in WAITING'],
    tags: ['Scenario', 'notify()', 'Wait Set'],
  }),
  q({
    questionId: 'CON-WN-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread calls notify() inside a synchronized block and immediately continues executing. Can the notified thread execute immediately? Explain why.',
    hint: '**No!** It must **wait in `BLOCKED`** until the notifying thread **releases the monitor lock** by exiting the `synchronized` block!',
    mentalModel:
      '**No!** Even though `notify()` moves the waiting thread out of the Wait Set, **both threads still require exclusive ownership of the same monitor lock**. Because the notifying thread *still holds* the monitor lock while executing the rest of its `synchronized` block, the notified thread cannot proceed — it sits in **`BLOCKED`** inside the Entry Set until the notifying thread finishes and exits the `synchronized` block (releasing the monitor).',
    answerMarkdown: [
      '- **Answer:** **No.**',
      '- **Why:** `notify()` does **not** transfer or release the monitor lock. The notified thread cannot re-enter `synchronized` until the notifying thread exits its synchronized block and releases the monitor.',
      '- **Notified thread’s state during the gap:** **`BLOCKED`** (in the Entry Set).',
    ].join('\n'),
    codeSnippet: `Object lock = new Object();

Thread notifier = new Thread(() -> {
    synchronized (lock) {
        lock.notify(); // Waiter moved Wait Set -> Entry Set (BLOCKED!)
        System.out.println("[Notifier] Still running inside synchronized (lock STILL held!)");
        try {
            Thread.sleep(1000); // Waiter CANNOT resume yet!
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        System.out.println("[Notifier] Exiting synchronized NOW!");
    } // <-- Lock released HERE! Only NOW can Waiter acquire lock and resume!
});`,
    rubric: ['Answers No with lock ownership reason', 'Identifies notified thread stays BLOCKED until exit'],
    tags: ['Scenario', 'notify()', 'BLOCKED'],
  }),
  q({
    questionId: 'CON-WN-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You have multiple threads waiting for different conditions on the same object. Why might using notify() cause a problem, and how would notifyAll() help?',
    hint: '`notify()` can wake a thread whose condition is **still `false`** — it goes back to `wait()`, **losing the signal** and causing a **deadlock**! **`notifyAll()`** wakes every waiter so the **right** one proceeds! *(Better yet: separate `ReentrantLock` `Condition`s!)*',
    mentalModel:
      'Imagine a **bounded buffer** where both **Producers** (waiting for *not full*) and **Consumers** (waiting for *not empty*) call `buffer.wait()` on the same lock! When a Consumer removes an item from a *full* buffer and calls `notify()`, suppose the JVM wakes up **another Consumer** instead of a Producer! That Consumer checks `while (buffer.isEmpty())`, sees it’s still empty, and **goes right back to `wait()`** — the signal meant for a Producer is **completely lost**, and eventually every thread deadlocks! **`notifyAll()`** fixes this by waking *all* threads so Producers definitely see `buffer` is no longer full. *(And in production Java, **`ReentrantLock` with two separate `Condition`s (`notFull`, `notEmpty`)** is even cleaner because you avoid waking the wrong group entirely!)*',
    answerMarkdown: [
      '- **The `notify()` bug (Lost Signal / Deadlock):** If different conditions share one wait set, `notify()` might wake a thread waiting on the *wrong* condition. That thread re-checks its `while` loop, goes back to `wait()`, and the signal is lost forever!',
      '- **How `notifyAll()` fixes it:** Wakes **every** waiter so all threads waiting on the newly-satisfied condition get a chance to re-check and proceed.',
      '- **Pro production upgrade:** Use **`ReentrantLock` with separate `Condition` objects** (`notFull.signal()` / `notEmpty.signal()`) to wake *only* the right waiter group without waking everyone.',
    ].join('\n'),
    codeSnippet: `// Producer-Consumer with ONE lock:
// WITH notifyAll() -> safe (no missed cross-condition signals!)
// WITH ReentrantLock + TWO Conditions -> BEST (targeted signaling, zero wasted wakeups!):
ReentrantLock lock = new ReentrantLock();
Condition notFull  = lock.newCondition(); // Producers wait here
Condition notEmpty = lock.newCondition(); // Consumers wait here

// Producer:
lock.lock();
try {
    while (queue.size() == CAPACITY) notFull.await();
    queue.add(item);
    notEmpty.signal(); // Wakes ONLY a Consumer — never another Producer!
} finally {
    lock.unlock();
}`,
    rubric: ['Explains wrong-condition wake-up causing lost signal/deadlock', 'Mentions notifyAll() and ReentrantLock Condition upgrade'],
    tags: ['Scenario', 'notifyAll()', 'Condition'],
  }),
  q({
    questionId: 'CON-WN-017',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Thread A calls wait() while holding two different object locks. What happens to those locks when it enters the waiting state?',
    hint: '**ONLY the lock of the object `wait()` was called on is released!** The **other lock stays HELD** — a classic **nested-monitor deadlock trap**!',
    mentalModel:
      'Favorite senior Java trap! Suppose Thread A holds **`lockA`** and **`lockB`**, and calls **`lockB.wait()`**. **ONLY `lockB` is released!** Thread A **continues HOLDING `lockA`** the entire time it sits in `WAITING`! If Thread B needs to acquire **`lockA` *first*** in order to call **`lockB.notifyAll()`**, Thread B blocks on `lockA` while Thread A waits for Thread B’s `notifyAll()` — **instant permanent deadlock** (nested-monitor lockout)! Always avoid calling `wait()` while holding multiple nested locks.',
    answerMarkdown: [
      '- If Thread A holds `lockA` and `lockB` and calls `lockB.wait()`:',
      '  - **`lockB` is RELEASED** (Thread A enters `lockB`’s wait set).',
      '  - **`lockA` REMAINS HELD** by Thread A!',
      '- **Deadlock risk (Nested Monitor Lockout):** If another thread needs `lockA` before it can notify `lockB`, the app deadlocks permanently.',
    ].join('\n'),
    codeSnippet: `Object lockA = new Object();
Object lockB = new Object();

// DEADLOCK TRAP (Nested Monitor Lockout!):
synchronized (lockA) {
    synchronized (lockB) {
        // Releases ONLY lockB!
        // lockA STAYS HELD -> Thread B needing lockA to call lockB.notify() DEADLOCKS!
        lockB.wait();
    }
}

// Verify which lock is released:
// Thread B trying synchronized(lockB) -> SUCCEEDS!
// Thread B trying synchronized(lockA) -> BLOCKED FOREVER!`,
    rubric: ['States ONLY the target object lock is released', 'Explains nested-monitor deadlock risk'],
    tags: ['Scenario', 'Nested Locks', 'Deadlock', 'Trap'],
  }),
  q({
    questionId: 'CON-WN-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A thread calls wait(5000) but receives a notification before five seconds. Will it resume execution immediately?',
    hint: '**Not necessarily instantly!** It stops waiting for the timer right away, **but must first RE-ACQUIRE the monitor lock** (may briefly enter **`BLOCKED`**)!',
    mentalModel:
      'Nuanced answer interviewers love: “**It cancels the 5-second timer right away, *but does not necessarily resume the exact instant `notify()` is called*.**” Because the thread is inside a `synchronized` block, it **must first re-acquire the object’s monitor lock**! If the notifying thread still holds the monitor (or another contender wins the lock first), the woken thread enters **`BLOCKED`** until it acquires the monitor, and only then returns from `wait(5000)`. Once inside `while (!condition)`, it should also re-check whether the condition is actually true!',
    answerMarkdown: [
      '- The **5-second wait ends immediately** upon `notify()`/`notifyAll()` (it does *not* sleep out the remainder of the 5 seconds).',
      '- **However, it resumes ONLY after re-acquiring the monitor lock:**',
      '  - If another thread still holds the monitor, it moves **`TIMED_WAITING` → `BLOCKED`** first.',
      '  - Once it re-acquires the monitor and wins CPU time, it moves **`BLOCKED` → `RUNNABLE`** and returns from `wait(5000)`.',
    ].join('\n'),
    codeSnippet: `// Timeline:
// t =    0ms: Thread A calls lock.wait(5000) -> TIMED_WAITING (releases lock)
// t =  500ms: Thread B calls lock.notify() inside synchronized(lock)
//             -> Timer cancelled! Thread A moves TIMED_WAITING -> BLOCKED (B holds lock!)
// t = 1200ms: Thread B exits synchronized(lock)
//             -> Thread A re-acquires lock -> returns from wait(5000) at ~1200ms!`,
    rubric: ['Notes timer cancels immediately', 'Explains monitor re-acquisition via BLOCKED before resuming'],
    tags: ['Scenario', 'wait(timeout)', 'Monitor Lock'],
  }),
  q({
    questionId: 'CON-WN-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You have a shared counter accessed by multiple threads. How would you use wait() and notifyAll() to make a thread wait until the counter reaches a specific value?',
    hint: 'Protect **`count`** with a private final **`lock`**, call **`lock.wait()` inside `while (count < target)`**, and call **`lock.notifyAll()`** whenever **`count` is incremented**!',
    mentalModel:
      'I write a clean, self-contained **`ThresholdCounter`** class that demonstrates **every best practice**: **(1)** Private `final Object lock = new Object();` (so external code can’t accidentally lock on `this`). **(2)** `increment()` updates `count` inside `synchronized(lock)` and calls `lock.notifyAll()`. **(3)** `awaitTarget(int target)` loops **`while (count < target)`** (never `if`!) calling `lock.wait()` inside `synchronized(lock)` — completely immune to spurious wakeups, missed signals, and multiple waiters!',
    answerMarkdown: [
      '1. Guard the shared `count` with a **private `final Object lock`**. ',
      '2. In `increment()`: update `count` inside `synchronized(lock)` and call `lock.notifyAll()`.',
      '3. In `awaitTarget(int target)`: check **`while (count < target)`** (NOT `if`) and call `lock.wait()`.',
      '- *Production alternative:* For one-shot countdowns, **`CountDownLatch`** is even simpler!',
    ].join('\n'),
    codeSnippet: `class ThresholdCounter {
    private final Object lock = new Object();
    private int count = 0;

    public void increment() {
        synchronized (lock) {
            count++;
            System.out.println(Thread.currentThread().getName() + " incremented count -> " + count);
            lock.notifyAll(); // Wake waiters so they can re-check count >= target
        }
    }

    public void awaitTarget(int target) throws InterruptedException {
        synchronized (lock) {
            // ALWAYS use while (not if) to guard against spurious wakeups & premature notify!
            while (count < target) {
                lock.wait();
            }
            System.out.println(Thread.currentThread().getName() + " UNBLOCKED at count=" + count);
        }
    }
}`,
    rubric: ['Uses private lock, while(count < target), and notifyAll()', 'Mentions CountDownLatch alternative'],
    tags: ['Scenario', 'wait()', 'notifyAll()', 'Pattern'],
  }),
  q({
    questionId: 'CON-WN-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A calls Thread.yield() repeatedly inside a loop, but Thread B is not getting CPU time. Is this possible? Why?',
    hint: '**Yes!** `yield()` is strictly a **scheduler hint** — OS schedulers can ignore it, or prioritize Thread A due to **thread priority, CPU affinity, or OS scheduling policy**!',
    mentalModel:
      '**Yes, completely possible!** Because `Thread.yield()` is only an **advisory hint**, the OS scheduler is allowed to **completely ignore it** and keep running Thread A! This happens frequently on multi-core CPUs, when Thread A has a higher priority than Thread B, when OS scheduler heuristics favor keeping Thread A warm in L1/L2 cache, or when the JVM maps `yield()` to a weak/no-op OS hint. **If you need Thread B to reliably make progress, use proper coordination** (`wait()/notifyAll()`, `CountDownLatch`, `Semaphore`, or `LockSupport`) — never `yield()` loops!',
    answerMarkdown: [
      '- **Yes**, this is completely possible and valid JVM behavior.',
      '- **Why:**',
      '  1. `Thread.yield()` is only a **hint**, not a command — OS schedulers can ignore it.',
      '  2. **Priority:** If Thread A has higher priority than Thread B, the scheduler may still keep choosing A.',
      '  3. **Cache affinity / heuristics:** Modern OS schedulers often keep a hot thread on its core.',
      '- **Fix:** Replace `yield()` polling with deterministic blocking coordination (`wait()/notifyAll()`, `BlockingQueue`, `CountDownLatch`).',
    ].join('\n'),
    codeSnippet: `// Unreliable: Thread A might starve Thread B despite calling yield() every iteration!
while (sharedFlag == false) {
    Thread.yield(); // OS may ignore this completely!
}

// Reliable: Use wait()/notifyAll() or Lock/Condition so Thread A actually steps aside!
synchronized (lock) {
    while (!sharedFlag) {
        lock.wait(); // Releases CPU AND lock reliably until Thread B notifies!
    }
}`,
    rubric: ['Confirms Yes and cites scheduler hint, priority, and cache affinity'],
    tags: ['Scenario', 'yield()', 'Starvation'],
  }),
  q({
    questionId: 'CON-WN-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why must wait() ALWAYS be called inside a while (!condition) loop instead of an if (!condition) statement?',
    hint: 'Think of **two ways** a thread can wake up from `wait()` when `condition` is **still `false`**!',
    mentalModel:
      'Always use **`while (!condition)`**, NEVER `if (!condition)`! Even after `wait()` returns, **`condition` can still be `false`** for **two reasons**: **(1) Spurious wakeups** (the OS/JVM can wake a waiting thread for no reason at all!), and **(2) Condition stolen** (with `notifyAll()`, Thread B might grab the monitor first, consume the last item, and leave `queue.isEmpty() == true` before Thread A acquires the monitor!).',
    answerMarkdown:
      '**Correct Answer: C.** A waiting thread can wake up **spuriously** OR after another woken thread **consumes the condition first** — `while (!condition)` forces a safe re-check before proceeding.',
    options: [
      { id: 'A', text: 'Java throws a compile-time error if wait() is placed inside an if block.' },
      { id: 'B', text: 'wait() automatically executes twice when placed inside an if block.' },
      { id: 'C', text: 'Spurious wakeups or another thread consuming the condition first can leave the predicate false.' },
      { id: 'D', text: 'while releases the monitor faster than if.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// WITHOUT while (BUG — vulnerable to spurious wakeups & stolen items!):
synchronized (queue) {
    if (queue.isEmpty()) {
        queue.wait();
    }
    queue.remove(); // Throws NoSuchElementException if queue is STILL empty!
}

// WITH while (SAFE — re-checks predicate every time the lock is re-acquired!):
synchronized (queue) {
    while (queue.isEmpty()) {
        queue.wait();
    }
    queue.remove(); // Guaranteed non-empty!
}`,
    rubric: ['Identifies spurious wakeups and stolen condition'],
    tags: ['MCQ', 'wait()', 'Spurious Wakeup'],
  }),
  q({
    questionId: 'CON-WN-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread P enters synchronized(lock), calls lock.notifyAll(), and exits BEFORE Thread C ever enters synchronized(lock) to call lock.wait() (with NO boolean state check). What happens to Thread C?',
    hint: 'Are `notify()` / `notifyAll()` signals **stored/buffered** for future callers?',
    mentalModel:
      'No! **`notify()` / `notifyAll()` signals are NOT buffered.** When Thread C later calls `lock.wait()` without checking a shared state flag, it misses the earlier notification completely and **waits forever in `WAITING`** (classic *missed signal* bug)!',
    answerMarkdown:
      '**Correct Answer: B.** Because notifications are **not saved**, Thread C misses the signal and **hangs indefinitely in `WAITING`**. Always pair `wait()`/`notifyAll()` with a shared state variable (`while (!ready)`).',
    options: [
      { id: 'A', text: 'Thread C returns immediately because JVM remembers the earlier notifyAll().' },
      { id: 'B', text: 'Thread C blocks indefinitely in WAITING (missed signal).' },
      { id: 'C', text: 'Thread C throws IllegalMonitorStateException.' },
      { id: 'D', text: 'Thread C automatically wakes up after 1 second.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Classic MISSED SIGNAL bug (signals are NOT buffered!):
// 1. Producer runs FIRST:
//      synchronized (lock) { lock.notifyAll(); }  // Nobody waiting -> signal LOST!
// 2. Consumer runs LATER (with NO boolean state flag):
//      synchronized (lock) { lock.wait(); }       // HANGS FOREVER in WAITING!

// FIX: always guard wait() with a shared state flag (while (!ready) lock.wait();)!`,
    rubric: ['Understands missed signal when no state flag is checked'],
    tags: ['MCQ', 'Missed Signal', 'Trap'],
  }),
  q({
    questionId: 'CON-WN-023',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which exception is thrown if a thread calls obj.notify() without holding obj’s intrinsic monitor lock?',
    hint: 'It’s an **unchecked** exception whose name literally describes invalid monitor ownership!',
    mentalModel:
      'Calling `wait()`, `notify()`, or `notifyAll()` on an object whose monitor the current thread does *not* own immediately throws **`IllegalMonitorStateException`** (unchecked `RuntimeException`).',
    answerMarkdown:
      '**Correct Answer: A.** Calling `wait()`, `notify()`, or `notifyAll()` without owning the target object’s monitor throws **`IllegalMonitorStateException`** (unchecked).',
    options: [
      { id: 'A', text: 'IllegalMonitorStateException' },
      { id: 'B', text: 'IllegalThreadStateException' },
      { id: 'C', text: 'InterruptedException' },
      { id: 'D', text: 'MonitorOwnershipError' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `Object obj = new Object();

// WRONG: calling notify() without owning obj's monitor!
// obj.notify(); // Throws unchecked java.lang.IllegalMonitorStateException!

// RIGHT: acquire obj's intrinsic monitor first:
synchronized (obj) {
    obj.notifyAll(); // OK!
}`,
    rubric: ['Identifies IllegalMonitorStateException'],
    tags: ['MCQ', 'IllegalMonitorStateException'],
  }),
  q({
    questionId: 'CON-WN-024',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'A thread executes synchronized (lockA) { synchronized (lockB) { lockB.wait(); } }. Which lock(s) are released while it waits?',
    hint: '`wait()` is invoked strictly on **`lockB`**, NOT `lockA`!',
    mentalModel:
      'Calling `lockB.wait()` **releases ONLY `lockB`’s monitor lock**! `lockA` **stays held** the entire time the thread is in `WAITING` — which can easily cause a **nested-monitor deadlock** if another thread needs `lockA` to acquire and notify `lockB`!',
    answerMarkdown:
      '**Correct Answer: B.** `lockB.wait()` releases **only `lockB`**. `lockA` remains held by the waiting thread — a classic nested-monitor deadlock trap.',
    options: [
      { id: 'A', text: 'Both lockA and lockB are released.' },
      { id: 'B', text: 'Only lockB is released; lockA remains held.' },
      { id: 'C', text: 'Only lockA is released; lockB remains held.' },
      { id: 'D', text: 'Neither lock is released until notify() is called.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `Object lockA = new Object();
Object lockB = new Object();

synchronized (lockA) {
    synchronized (lockB) {
        // Releases ONLY lockB!
        // lockA STAYS HELD -> Nested-Monitor Lockout if notifier needs lockA first!
        lockB.wait();
    }
}`,
    rubric: ['Knows wait() releases only the receiver object monitor'],
    tags: ['MCQ', 'Nested Locks', 'Trap'],
  }),
];
