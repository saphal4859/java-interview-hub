import type { Question } from '../types.js';

const TS = '2026-12-29T16:40:00.000Z';
const BATCH = 'CON-IMR-24';
const CONCEPT = 'concurrency.synchronized-monitors.intrinsic-locks-monitor-internals-and-reentrancy';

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
    groupName: 'synchronized & Monitors',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'Monitor', 'Intrinsic Lock', 'Reentrancy'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const MONITOR_INTERNALS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-IMR-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are intrinsic locks in Java, and how are they related to the synchronized keyword?',
    hint: 'Every Java object automatically owns a built-in **monitor lock** (**intrinsic lock**). **`synchronized`** is simply the **language keyword** that acquires and releases it!',
    mentalModel:
      'Think of an **intrinsic lock** (also called a **monitor lock**) as a **built-in padlock welded onto every single Java object** — you never have to instantiate `new Lock()`! Whenever you write `synchronized (obj)` or a `synchronized` method, Java automatically acquires `obj`’s intrinsic lock on entry and guarantees releasing it on exit (even if an exception is thrown!). It is **exclusive**, **reentrant**, **non-fair**, and enforces **full JMM happens-before memory visibility**.',
    answerMarkdown: [
      '- Every Java object (and every `Class<?>` object) possesses a built-in **intrinsic lock (monitor lock)** managed by the JVM.',
      '- **`synchronized` is the syntax** that acquires that lock on entry and unconditionally releases it on exit (normal or exceptional).',
      '- **Key properties:** Mutual exclusion, **reentrant**, **non-fair** (no FIFO guarantee), non-interruptible while waiting, and establishes a JMM **happens-before** edge.',
    ].join('\n'),
    codeSnippet: `// No separate Lock object needed — EVERY object already owns an intrinsic lock!
final Object intrinsicLock = new Object();

public void criticalWork() {
    synchronized (intrinsicLock) { // Acquires intrinsic lock
        // Exclusively owned by Thread.currentThread()
        System.out.println("Holds lock? " + Thread.holdsLock(intrinsicLock)); // true
    } // Automatically released on exit OR exception!
}`,
    rubric: ['Defines intrinsic lock per object', 'Connects directly to synchronized acquisition/release'],
    tags: ['Intrinsic Lock', 'synchronized', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-IMR-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is an object monitor in Java, and how does it work internally?',
    hint: 'A concurrency construct combining **mutual exclusion (owner + recursion count)** + **condition coordination (`Entry Set` + `Wait Set`)** — implemented in HotSpot by **`ObjectMonitor`**!',
    mentalModel:
      'In Java, a **monitor** is more than just a lock — it’s a **complete synchronization room** attached to every object! Inside HotSpot’s C++ `ObjectMonitor`, it tracks **four core fields**: **(1) `_owner`** (which thread currently owns the lock), **(2) `_recursions`** (how many nested times that owner entered it!), **(3) Entry Set (`_cxq` / `_EntryList`)** (threads stuck in **`BLOCKED`** waiting to enter), and **(4) Wait Set (`_WaitSet`)** (threads parked in **`WAITING`** after calling `obj.wait()`). Together, those four pieces power **both `synchronized` AND `wait()/notify()/notifyAll()`**!',
    answerMarkdown: [
      'A **monitor** pairs **mutual exclusion** with **condition waiting**. HotSpot’s `ObjectMonitor` maintains:',
      '1. **`_owner`:** Reference to the thread currently holding the monitor (`null` when free).',
      '2. **`_recursions`:** Reentrancy hold count (incremented on re-entry, decremented on exit).',
      '3. **Entry Set (`_cxq` / `_EntryList`):** Queue of threads in **`BLOCKED`** waiting to acquire the monitor.',
      '4. **Wait Set (`_WaitSet`):** Queue of threads in **`WAITING` / `TIMED_WAITING`** parked via `obj.wait()`.',
    ].join('\n'),
    codeSnippet: `// Visual architecture of a Java ObjectMonitor:
//
//   ┌───────────────────────────────────────────────┐
//   │             Java Object Monitor               │
//   │  _owner: Thread-A   |   _recursions: 2        │
//   ├────────────────────────┬──────────────────────┤
//   │  Entry Set (BLOCKED)   │  Wait Set (WAITING)  │
//   │  - Thread-B            │  - Thread-D          │
//   │  - Thread-C            │  - Thread-E          │
//   └────────────────────────┴──────────────────────┘
//   notify() moves a thread: Wait Set -> Entry Set (NOT straight to _owner!)`,
    rubric: ['Names owner, recursion count, Entry Set, and Wait Set'],
    tags: ['Monitor', 'ObjectMonitor', 'Internals'],
  }),
  q({
    questionId: 'CON-IMR-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens internally when a thread enters and exits a synchronized block?',
    hint: '**Enter (`monitorenter`):** Check `Mark Word` → **if unlocked, CAS thin lock** (or acquire monitor) → **if already owner, bump recursion count** → **if owned by another, park in Entry Set (`BLOCKED`)**! **Exit (`monitorexit`):** Decrement count → when `0`, **flush memory barrier & wake Entry Set!**',
    mentalModel:
      'Trace both entry and exit in crisp steps: **On `monitorenter`:** **(1)** If the monitor is **free**, the thread claims ownership (via fast CAS lightweight lock in the object header’s `Mark Word`, inflating to an OS `ObjectMonitor` only if contended!) and sets count = `1`. **(2)** If **this same thread already owns it**, it simply increments the **recursion count** (reentrancy!). **(3)** If **another thread owns it**, the current thread spins briefly and then parks in the **Entry Set (`BLOCKED`)**. **On `monitorexit`:** **(1)** Decrement recursion count. **(2)** When it hits **`0`**, set owner = `null`, emit a **Store-Release memory barrier** (flushing all writes per JMM!), and wake a thread from the Entry Set!',
    answerMarkdown: [
      '**On Entry (`monitorenter`):**',
      '1. **Monitor free:** Thread acquires ownership via CAS (lightweight lock record on stack → `Mark Word`), count = `1`.',
      '2. **Same thread already owns it:** Increment recursion count (`reentrancy`).',
      '3. **Owned by another thread:** Inflates lock if needed, spins briefly (adaptive spinning), then parks thread in **Entry Set (`BLOCKED`)**.',
      '**On Exit (`monitorexit` — runs on normal OR exception exit):**',
      '1. Decrement recursion count.',
      '2. If count reaches **`0`**: emit **memory barrier** (JMM flush), clear `_owner = null`, and unpark a waiting thread from the Entry Set.',
    ].join('\n'),
    codeSnippet: `// Reentrant entry/exit counter trace:
synchronized (lock) {         // monitorenter: owner=T1, count: 0 -> 1 (acquire + Load-Acquire)
    synchronized (lock) {     // monitorenter: owner==T1, count: 1 -> 2 (fast re-entry!)
        sharedValue = 42;
    }                         // monitorexit:  count: 2 -> 1 (still owned!)
}                             // monitorexit:  count: 1 -> 0 (Store-Release + owner=null + wake Entry Set!)`,
    rubric: ['Traces monitorenter (free/reentrant/contended) and monitorexit (count->0, barrier, wake)'],
    tags: ['monitorenter', 'monitorexit', 'Internals'],
  }),
  q({
    questionId: 'CON-IMR-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does the JVM manage monitor ownership and lock acquisition?',
    hint: 'Tracks **lock state inside the object header’s `Mark Word` (64-bit)** — transitions smoothly from **Unlocked → Lightweight/Thin Lock (CAS) → Heavyweight `ObjectMonitor` (OS mutex)**!',
    mentalModel:
      'Every Java object begins with a **64-bit `Mark Word`** header that encodes its current lock state in its lowest 2–3 tag bits! In modern HotSpot (JDK 15+, where Biased Locking was deprecated): **(1) Unlocked (`01`):** No thread owns it. **(2) Lightweight / Thin Lock (`00`):** First thread uses **fast atomic CAS** to store a pointer to a lock record on its own JVM stack — zero OS syscall! **(3) Heavyweight / Inflated Lock (`10`):** When a second thread contends simultaneously, the JVM inflates the `Mark Word` to point to a C++ **`ObjectMonitor`** struct backed by OS mutex/futex parking (adaptive spinning first to avoid expensive context switches!).',
    answerMarkdown: [
      '- The JVM stores lock metadata in the **lowest tag bits of the object header’s `Mark Word`**:',
      '  - **`01` (Unlocked):** Normal object (stores identity hash code / GC age).',
      '  - **`00` (Lightweight / Thin Lock):** CAS-acquired lock record pointing into owner thread’s JVM stack.',
      '  - **`10` (Heavyweight / Inflated):** Pointer to HotSpot **`ObjectMonitor`** (OS mutex + Entry Set + Wait Set).',
      '- **Note on Biased Locking:** Enabled in Java 6–14 for single-threaded locks, **deprecated in Java 15** and disabled by default because safepoint revocation overhead hurt modern multi-core workloads.',
      '- **Adaptive Spinning:** Contending threads spin briefly on CPU before parking in the OS kernel (since many locks are held only nanoseconds!).',
    ].join('\n'),
    codeSnippet: `// HotSpot Mark Word lock-state escalation (modern JDK 17/21):
//
//   Unlocked (01)
//       │  Thread A enters (uncontended CAS)
//       ▼
//   Lightweight / Thin Lock (00)   [NO OS mutex syscall!]
//       │  Thread B contends simultaneously!
//       ▼
//   Heavyweight ObjectMonitor (10) [OS mutex/futex + Entry Set + Wait Set]
//
// Lock state escalates cleanly under contention — never loses mutual exclusion!`,
    rubric: ['Explains Mark Word tag bits, thin CAS lock, and ObjectMonitor inflation'],
    tags: ['Mark Word', 'JVM', 'Lock Escalation'],
  }),
  q({
    questionId: 'CON-IMR-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is monitor reentrancy in Java?',
    hint: 'A thread that **already owns a monitor lock** can **acquire that exact same monitor again** without blocking or deadlocking itself — tracked by a **per-lock hold/recursion count**!',
    mentalModel:
      'Think of **reentrancy** like **walking through a room you already hold the key to** — it would be absurd if you locked yourself out of your own room! In Java, lock ownership is tracked **per thread (not per method call)**. So if Thread A calls `synchronized methodA()`, which calls `synchronized methodB()` on the same object, Thread A simply **increments the monitor’s hold count (`1 → 2`)** and walks right through without blocking itself!',
    answerMarkdown: [
      '- **Reentrancy:** The ability of a thread to **re-acquire a monitor lock it already holds** without deadlocking itself.',
      '- **Ownership granularity:** Tracked **per thread**, **NOT** per invocation/stack frame.',
      '- **Mechanism:** Internal **recursion counter** increments on every re-entry (`1 → 2 → 3`) and decrements on every exit (`3 → 2 → 1 → 0` unlocks).',
      '- **Also true for:** `ReentrantLock` (hence the name!).',
    ].join('\n'),
    codeSnippet: `class ReentrantExample {
    public synchronized void outer() {       // holdCount: 0 -> 1 (owner = current thread)
        System.out.println("In outer()");
        inner();                             // Same thread re-enters "this" monitor!
    }                                        // holdCount: 1 -> 0 (released!)

    public synchronized void inner() {       // holdCount: 1 -> 2 (NO deadlock!)
        System.out.println("In inner()");
    }                                        // holdCount: 2 -> 1 (still owned!)
}`,
    rubric: ['Defines per-thread ownership and recursion counter'],
    tags: ['Reentrancy', 'Monitor', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-IMR-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why are Java intrinsic locks called reentrant locks?',
    hint: 'Because a thread **can “re-enter”** a `synchronized` method/block guarded by the **same lock it already owns** — essential for **inheritance (`super.method()`), recursion, and helper methods calling each other**!',
    mentalModel:
      'Without reentrancy, **basic OOP inheritance would instantly deadlock!** Picture a classic `LoggingWidget extends Widget` where both override `public synchronized void doSomething()` and the child calls **`super.doSomething()`**! Because both methods lock on **`this`**, a *non-reentrant* lock would cause the thread to wait forever for *itself* to release `this`! Making intrinsic locks **reentrant** allows recursion, `super` calls, and composing synchronized helper methods seamlessly!',
    answerMarkdown: [
      '- They are called **reentrant** because the owning thread can **re-enter** the same lock multiple times safely.',
      '- **Why Java designed them this way (3 real-world needs):**',
      '  1. **Inheritance:** `synchronized` subclass method calling `super.synchronizedMethod()` on the same `this`.',
      '  2. **Recursion:** A `synchronized` recursive method calling itself.',
      '  3. **Modular helpers:** One `synchronized` public method calling another `synchronized` helper on the same object.',
    ].join('\n'),
    codeSnippet: `// Without reentrancy, THIS everyday OOP pattern would DEADLOCK IMMEDIATELY!
class Widget {
    public synchronized void doWork() { System.out.println("Widget working"); }
}

class LoggingWidget extends Widget {
    @Override
    public synchronized void doWork() { // Acquires "this" (holdCount: 0 -> 1)
        System.out.println("Logging...");
        super.doWork();                 // Re-acquires SAME "this" (holdCount: 1 -> 2) -> NO deadlock!
    }                                   // holdCount: 2 -> 1 -> 0 (released!)
}`,
    rubric: ['Gives inheritance super.method() and recursion examples'],
    tags: ['Reentrancy', 'OOP', 'Inheritance'],
  }),
  q({
    questionId: 'CON-IMR-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does a thread acquire the same lock multiple times without causing a deadlock?',
    hint: 'The monitor checks **`if (_owner == currentThread)`** → simply **increments `_recursions++`** and proceeds immediately, **never entering the Entry Set!**',
    mentalModel:
      'Every time the thread enters a synchronized block/method on that object, the JVM checks **`if (_owner == Thread.currentThread())`**. Since it’s a match, it skips blocking completely, simply increments the monitor’s **hold/recursion count** (`1 → 2 → 3`), and continues executing! On every exit, it decrements the count (`3 → 2 → 1 → 0`), releasing the monitor for other threads **only when the count finally reaches `0`**!',
    answerMarkdown: [
      '1. Monitor compares `_owner == currentThread`.',
      '2. On a match, the JVM **skips the Entry Set** and increments the **recursion/hold count** (`_recursions++`).',
      '3. On each corresponding exit, it decrements `_recursions--`.',
      '4. The monitor is released to waiting threads **only when `_recursions == 0`**.',
    ].join('\n'),
    codeSnippet: `// Recursive factorial with synchronized — acquires "this" N times safely!
class SyncFactorial {
    public synchronized long factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1); // Re-enters "this" N times (holdCount climbs to N, unwinds to 0!)
    }
}`,
    rubric: ['Explains _owner == currentThread check and hold-count inc/dec'],
    tags: ['Reentrancy', 'Recursion'],
  }),
  q({
    questionId: 'CON-IMR-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a monitor and a mutex?',
    hint: '**Mutex** = **mutual exclusion ONLY** (lock/unlock). **Monitor** = **mutex + condition synchronization (`wait()` / `notify()` / `notifyAll()` wait set)**!',
    mentalModel:
      'Simple formula to nail this every time: **`Monitor = Mutex + Condition Variable(s) (Wait Set)`**! A **mutex** (mutual exclusion lock) only answers *“who can enter right now?”* — it lets one thread into a critical section at a time. A **monitor** adds *“how do I efficiently sleep until a condition becomes true, releasing the lock while I wait?”* — via `wait()`, `notify()`, and `notifyAll()`! In Java, **`synchronized` + `Object.wait/notify`** is a built-in monitor, whereas a basic **`ReentrantLock`** alone behaves like a mutex until you attach **`Condition`** objects via `newCondition()`!',
    answerMarkdown: [
      '| Aspect | Mutex | Monitor |',
      '|---|---|---|',
      '| **Core formula** | Lock / Unlock only | **Mutex + Condition Variable(s)** |',
      '| **Primary capability** | Mutual exclusion (1 thread at a time) | Mutual exclusion **+ cooperative waiting/signaling** |',
      '| **Can release lock & wait for signal?** | No (not by itself) | **Yes** (`wait()` / `notify()` / `notifyAll()`) |',
      '| **Java equivalent** | `ReentrantLock` *(alone)* | Every Java object (`synchronized` + `wait`/`notify`) or `ReentrantLock` + `Condition` |',
    ].join('\n'),
    codeSnippet: `// Mutex alone (mutual exclusion only):
lock.lock();
try { /* critical section */ } finally { lock.unlock(); }

// Monitor = Mutex + Condition waiting/signaling:
synchronized (monitor) {
    while (!ready) monitor.wait(); // Releases mutex & waits in Wait Set!
    monitor.notifyAll();           // Signals Wait Set!
}`,
    rubric: ['States Monitor = Mutex + Condition Variable (Wait Set)'],
    tags: ['Monitor', 'Mutex', 'Comparison'],
  }),
  q({
    questionId: 'CON-IMR-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the roles of the monitor entry set and wait set?',
    hint: '**Entry Set** = threads **`BLOCKED`** trying to **acquire the lock**. **Wait Set** = threads **`WAITING`/`TIMED_WAITING`** that **had the lock, called `wait()`, released it**, and are waiting for **`notify()` / `notifyAll()`**!',
    mentalModel:
      'Every Java monitor maintains **two distinct waiting rooms**: **(1) Entry Set (state: `BLOCKED`):** Threads standing outside the door *trying to enter* `synchronized` (or trying to re-enter after being notified!). **(2) Wait Set (state: `WAITING` / `TIMED_WAITING`):** Threads that *were inside*, saw a condition wasn’t ready, called **`obj.wait()`**, **gave up the lock**, and are sleeping until someone calls `notify()`/`notifyAll()`! Crucial rule: **`notify()` NEVER hands the lock directly to a thread** — it simply moves the thread from the **Wait Set → Entry Set**!',
    answerMarkdown: [
      '- **Entry Set (`BLOCKED`):**',
      '  - Holds threads waiting to **acquire** the monitor lock (either initial `synchronized` entry, or **re-acquiring** after `wait()`).',
      '  - Selected when current owner exits `synchronized` (`monitorexit`).',
      '- **Wait Set (`WAITING` / `TIMED_WAITING`):**',
      '  - Holds threads that **voluntarily released** the monitor via `obj.wait()` / `wait(ms)`.',
      '  - Threads leave the Wait Set **only** on `notify()`, `notifyAll()`, timeout expiry, or `interrupt()` — moving into the **Entry Set** to re-acquire the monitor.',
    ].join('\n'),
    codeSnippet: `// Exact thread movement between the two sets:
//   Try synchronized(lock) while busy  --> Entry Set  (BLOCKED)
//   Call lock.wait() while owning lock --> Wait Set   (WAITING)   [lock released!]
//   Another thread calls lock.notify() --> Wait Set  --> Entry Set (BLOCKED)
//   Owner exits synchronized(lock)     --> Entry Set --> Owner     (RUNNABLE)`,
    rubric: ['Distinguishes Entry Set (BLOCKED) vs Wait Set (WAITING) and notify transfer'],
    tags: ['Entry Set', 'Wait Set', 'Monitor'],
  }),
  q({
    questionId: 'CON-IMR-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does wait() interact with monitor ownership and lock reacquisition?',
    hint: '**On `wait()`:** saves exact **reentrancy hold count**, **fully releases monitor** (`count → 0`), enters Wait Set. **On wake-up:** enters Entry Set (`BLOCKED`), **re-acquires monitor**, **restores exact saved hold count**, then returns!',
    mentalModel:
      'Think of `wait()` as **checking your jacket (your exact reentrancy count) at the door before taking a nap**: **(1)** Thread must *own* the monitor (else `IllegalMonitorStateException`). **(2)** Even if the thread re-entered `synchronized(obj)` **3 times** (hold count = `3`), `obj.wait()` **saves `3`**, drops the live hold count to **`0`**, and releases the monitor completely so other threads can enter! **(3)** When notified/timed out/interrupted, the thread moves to the **Entry Set (`BLOCKED`)**, waits to re-acquire the monitor, **restores hold count back to `3`**, and only then returns from `wait()` (or throws `InterruptedException`)!',
    answerMarkdown: [
      '1. **Requires ownership:** Throws `IllegalMonitorStateException` if caller doesn’t own the monitor.',
      '2. **Saves hold count & fully unlocks:** Even with recursion count `N > 1`, releases the monitor completely (`0`) so another thread can acquire it.',
      '3. **Parks in Wait Set:** Transitions to `WAITING` / `TIMED_WAITING`.',
      '4. **Re-acquisition:** After `notify()`/`notifyAll()`/timeout/interrupt, enters **Entry Set (`BLOCKED`)** until monitor is re-acquired.',
      '5. **Restores hold count:** Sets recursion count back to saved `N` and returns (or throws `InterruptedException` with cleared flag).',
    ].join('\n'),
    codeSnippet: `Object lock = new Object();

synchronized (lock) {       // holdCount = 1
    synchronized (lock) {   // holdCount = 2
        // Saves holdCount=2, temporarily drops live count to 0, releases monitor!
        lock.wait(100);
        // Monitor re-acquired! holdCount is RESTORED to 2!
    }                       // holdCount = 1
}                           // holdCount = 0 (unlocked)`,
    rubric: ['Explains full release, re-acquisition via BLOCKED, and hold-count save/restore'],
    tags: ['wait()', 'Monitor', 'Reentrancy'],
  }),
  q({
    questionId: 'CON-IMR-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are lightweight locks and heavyweight locks in JVM synchronization?',
    hint: '**Lightweight (Thin) Lock:** fast **CAS-based** lock record stored in the thread’s stack (**no OS syscall** — used when no real contention!). **Heavyweight Lock:** inflated HotSpot **`ObjectMonitor`** using **OS mutex/futex parking** (used when threads actually contend!).',
    mentalModel:
      'HotSpot avoids calling the expensive OS kernel unless it *actually has to*! **(1) Lightweight (Thin) Lock:** When a thread enters an uncontended `synchronized` block, HotSpot allocates a tiny lock record on the thread’s own JVM stack and swaps it into the object header’s `Mark Word` with a **single fast CPU CAS** — zero OS mutex, zero context switch! **(2) Heavyweight (Inflated) Lock:** The moment two threads genuinely collide on the same lock at the same instant, HotSpot **inflates** the lock to a C++ **`ObjectMonitor`** backed by OS kernel primitives (like Linux `futex`) — putting losing threads to sleep (`BLOCKED`) so they stop burning CPU spinning!',
    answerMarkdown: [
      '| Aspect | Lightweight (Thin) Lock | Heavyweight (Inflated) Lock |',
      '|---|---|---|',
      '| **When used** | Uncontended / alternating threads | Real simultaneous contention |',
      '| **Mechanism** | **CAS** swapping stack lock record into `Mark Word` | OS mutex / `futex` via HotSpot **`ObjectMonitor`** |',
      '| **OS syscall / context switch?** | **No** (pure user-space CAS) | **Yes** (parks thread in `BLOCKED`) |',
      '| **CPU cost** | Very low | Higher (kernel transition + wake-up) |',
      '| **Wait/Notify support** | Inflates automatically if `wait()` is called | Full `Entry Set` + `Wait Set` |',
    ].join('\n'),
    codeSnippet: `// Automatic HotSpot escalation (zero code changes needed!):
// 1. Thread A enters synchronized(obj) alone        -> Lightweight CAS lock (nanoseconds!)
// 2. Thread B enters while Thread A still holds it  -> Inflates to Heavyweight ObjectMonitor!
// 3. Thread A calls obj.wait()                      -> Also inflates to ObjectMonitor!`,
    rubric: ['Distinguishes user-space CAS thin lock vs OS mutex ObjectMonitor'],
    tags: ['Lightweight Lock', 'Heavyweight Lock', 'HotSpot'],
  }),
  q({
    questionId: 'CON-IMR-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is lock contention, and how does it affect application performance?',
    hint: '**Lock contention** = multiple threads frequently **competing for the same lock simultaneously**. Effects: **threads pile up in `BLOCKED`**, **CPU context switches spike**, **throughput drops**, and **P95/P99 latency explodes!**',
    mentalModel:
      'Think of **lock contention** as a **one-lane toll booth on a 10-lane highway**! Even if you buy a 64-core server, if every request hits the same busy `synchronized` method, 63 cores spend most of their time waiting in line (`BLOCKED`) or bouncing between OS context switches! Performance degrades sharply: **throughput flattens (Amdahl’s Law)**, **P99 tail latency spikes**, and **thread pools exhaust** under traffic bursts!',
    answerMarkdown: [
      '- **Definition:** Occurs when multiple threads attempt to acquire the **same lock at the same time**, forcing threads to wait in `BLOCKED` (or spin).',
      '- **Performance impact:**',
      '  1. **Lower throughput:** Critical sections serialize work (Amdahl’s Law caps multi-core scaling).',
      '  2. **Higher P95/P99 latency:** Queueing delays add tail latency spikes.',
      '  3. **Context-switch overhead:** Parking/unparking threads burns kernel CPU and trashes L1/L2 caches.',
      '  4. **Thread pool exhaustion:** Blocked request threads can saturate Tomcat/Executor pools.',
    ].join('\n'),
    codeSnippet: `// High contention (BAD): 64 threads serialized behind 1 coarse lock!
public synchronized Result handleRequest(Req req) {
    return slowDatabaseOrHttpCall(req); // Holding lock during I/O destroys throughput!
}

// Low contention (GOOD): move I/O out of lock; use ConcurrentHashMap / LongAdder!
public Result handleRequestFast(Req req) {
    Result r = slowDatabaseOrHttpCall(req); // Parallel across ALL 64 threads!
    metrics.increment();                    // Lock-free LongAdder!
    return r;
}`,
    rubric: ['Defines contention and explains Amdahl law, latency, context switches, pool exhaustion'],
    tags: ['Lock Contention', 'Performance'],
  }),
  q({
    questionId: 'CON-IMR-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread enters a synchronized method and calls another synchronized method on the same object. Will it acquire the lock again, or will it get blocked?',
    hint: 'It **re-enters immediately** (increments hold count **`1 → 2`**) — **it does NOT get blocked**, because intrinsic locks are **reentrant**!',
    mentalModel:
      'It **will NOT get blocked**! Because Java intrinsic locks are **reentrant**, the JVM sees the current thread already owns `this`’s monitor, simply **increments the recursion count (`1 → 2`)**, and enters the second synchronized method immediately!',
    answerMarkdown: [
      '- It **re-acquires (re-enters) the lock immediately** — it does **NOT** block.',
      '- The monitor’s **recursion/hold count** increments from `1 → 2`, then decrements back `2 → 1 → 0` as both methods return.',
    ].join('\n'),
    codeSnippet: `class Service {
    public synchronized void step1() { // holdCount: 0 -> 1
        step2();                       // Same thread, same "this" -> NOT blocked!
    }                                  // holdCount: 1 -> 0 (released)

    public synchronized void step2() { // holdCount: 1 -> 2
        System.out.println("Executed step2 safely!");
    }                                  // holdCount: 2 -> 1
}`,
    rubric: ['States thread re-enters safely without blocking via hold count'],
    tags: ['Scenario', 'Reentrancy'],
  }),
  q({
    questionId: 'CON-IMR-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread acquires the same object’s monitor multiple times through nested synchronized blocks. How many times must it release the lock before another thread can acquire it?',
    hint: 'Exactly the **same number of times (`N`)** it acquired it — the monitor unlocks **only when the hold count hits `0`**! *(Note: `wait()` is the one special exception that temporarily releases all `N` holds!)*',
    mentalModel:
      'If a thread enters **`synchronized (lock)` `N` times**, it **must exit all `N` matching blocks** before another thread can acquire `lock`! Every exit decrements the recursion count by 1; **other threads stay `BLOCKED` until the count finally reaches `0`**! *(Quick bonus: `obj.wait()` is the special case that temporarily drops the count from `N` to `0` while waiting, and restores it to `N` upon returning!)*',
    answerMarkdown: [
      '- It must release the monitor **the exact same number of times (`N`)** it acquired it.',
      '- Only when the **recursion/hold count reaches `0`** is the monitor freed for another thread in the Entry Set.',
      '- *(Special case: `obj.wait()` temporarily drops all `N` holds to `0` while waiting and restores `N` when resuming.)*',
    ].join('\n'),
    codeSnippet: `synchronized (lock) {         // count = 1
    synchronized (lock) {     // count = 2
        synchronized (lock) { // count = 3
            // ...
        }                     // count = 2 (other threads STILL BLOCKED!)
    }                         // count = 1 (other threads STILL BLOCKED!)
}                             // count = 0 -> NOW another thread can acquire "lock"!`,
    rubric: ['States N matching releases until count reaches 0', 'Notes wait() exception'],
    tags: ['Scenario', 'Reentrancy'],
  }),
  q({
    questionId: 'CON-IMR-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Thread A owns an object’s monitor and calls wait(). Thread B acquires the same monitor and calls notify(). Can Thread A immediately resume execution? Explain the sequence.',
    hint: '**No!** Trace the 5 steps: `A.wait()` → releases lock (`WAITING`) → `B` acquires lock & calls `notify()` (`A` moves to Entry Set **`BLOCKED`**) → `B` **exits `synchronized`** → `A` **re-acquires lock** & resumes (`RUNNABLE`)!',
    mentalModel:
      '**No — Thread A cannot resume immediately when `notify()` is called!** Walk the exact 5-step handoff: **(1)** Thread A calls `obj.wait()`, releasing the monitor and entering the **Wait Set (`WAITING`)**. **(2)** Thread B acquires the monitor and executes inside `synchronized (obj)`. **(3)** Thread B calls `obj.notify()` — **Thread A moves from Wait Set → Entry Set (`BLOCKED`)**, *NOT* directly to running, because **Thread B still owns the monitor!** **(4)** Thread B exits `synchronized (obj)` and releases the monitor. **(5)** Thread A competes in the Entry Set, **re-acquires the monitor**, and only *then* returns from `wait()`!',
    answerMarkdown: [
      '- **No — Thread A cannot resume immediately.**',
      '**Exact sequence:**',
      '1. Thread A calls `obj.wait()` → releases monitor, enters **Wait Set (`WAITING`)**.',
      '2. Thread B enters `synchronized(obj)` → acquires monitor.',
      '3. Thread B calls `obj.notify()` → moves Thread A to **Entry Set (`BLOCKED`)** *(B still owns the monitor!)*.',
      '4. Thread B exits `synchronized(obj)` → releases monitor.',
      '5. Thread A **re-acquires the monitor** (and wins CPU time) → returns from `wait()` (`RUNNABLE`).',
    ].join('\n'),
    codeSnippet: `// Timeline:
// t=1: Thread A calls obj.wait()      -> Wait Set (WAITING), monitor FREE
// t=2: Thread B enters synchronized   -> B owns monitor
// t=3: Thread B calls obj.notify()    -> A moves Wait Set -> Entry Set (BLOCKED!)
// t=4: Thread B exits synchronized    -> monitor FREE
// t=5: Thread A re-acquires monitor   -> A resumes right after obj.wait()!`,
    rubric: ['Traces full 5-step sequence with Entry Set BLOCKED phase'],
    tags: ['Scenario', 'wait()', 'notify()', 'Monitor'],
  }),
  q({
    questionId: 'CON-IMR-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple threads are trying to enter the same synchronized method. What happens to threads that cannot acquire the monitor immediately?',
    hint: 'They enter the monitor’s **Entry Set** in the **`BLOCKED`** state (no busy CPU burning!). When the owner exits, **one arbitrary contender** wins (non-fair!).',
    mentalModel:
      'All contending threads that fail to acquire the monitor immediately move into the monitor’s **Entry Set** in **`Thread.State.BLOCKED`** (after optional brief adaptive spinning in HotSpot). While `BLOCKED`, they consume virtually **zero CPU**. When the owning thread releases the monitor, the JVM/OS wakes a contender — remember, **`synchronized` is non-fair**, so there is **no FIFO guarantee** (a newly arriving thread can even *barge* ahead of an older waiter!).',
    answerMarkdown: [
      '- Losing threads are placed in the monitor’s **Entry Set** in the **`BLOCKED`** state.',
      '- They wait efficiently (off CPU) after brief adaptive spinning.',
      '- When the owner exits (`monitorexit`), one contender acquires the monitor — **non-fair** (no FIFO ordering guaranteed!).',
    ].join('\n'),
    codeSnippet: `// 5 threads call shared.process() simultaneously:
// - 1 thread  -> owns monitor (RUNNABLE)
// - 4 threads -> Entry Set    (BLOCKED)
// When owner finishes, 1 of the 4 (not guaranteed FIFO!) becomes owner.`,
    rubric: ['Mentions Entry Set, BLOCKED state, and non-fair acquisition'],
    tags: ['Scenario', 'Entry Set', 'BLOCKED'],
  }),
  q({
    questionId: 'CON-IMR-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread enters a synchronized block and encounters an exception. What happens to monitor ownership?',
    hint: 'Ownership is **unconditionally released** (`_recursions → 0`, `_owner → null`) via the compiler-emitted exception-handler **`monitorexit`** — **even for nested holds inside the same method!**',
    mentalModel:
      'The JVM **always releases monitor ownership** as the exception unwinds out of each `synchronized` block/method! Every `synchronized` block has its own hidden **`monitorexit` exception handler**, so even if you entered `synchronized (lock)` 3 times, unwinding out of all 3 blocks decrements the count `3 → 2 → 1 → 0`, sets `_owner = null`, emits the JMM memory barrier, and wakes a thread from the Entry Set!',
    answerMarkdown: [
      '- Monitor ownership is **automatically released** as the exception unwinds out of the `synchronized` block (via hidden exception-handler `monitorexit`).',
      '- For nested acquisitions, each exited `synchronized` frame decrements `_recursions` until it reaches `0` and clears `_owner`.',
      '- Waiting threads in the Entry Set can then acquire the monitor cleanly.',
    ].join('\n'),
    codeSnippet: `synchronized (lock) {
    // Throw unchecked exception:
    throw new IllegalStateException("Failure!");
} // Hidden monitorexit runs -> _owner cleared -> next thread in Entry Set acquires lock!`,
    rubric: ['Confirms automatic release via monitorexit exception handler'],
    tags: ['Scenario', 'Exception', 'Monitor'],
  }),
  q({
    questionId: 'CON-IMR-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A holds an object’s monitor and calls a method that synchronizes on a different object. What happens to the two monitor locks?',
    hint: '**Thread A holds BOTH locks simultaneously!** Entering the second monitor **never releases the first** — and locks release in **LIFO (reverse)** order as each block exits!',
    mentalModel:
      'Thread A **accumulates and holds BOTH monitors simultaneously**! Acquiring `lockB` while already holding `lockA` does *not* release `lockA`. When Thread A exits the inner block, **`lockB` releases first** (while `lockA` stays held); when it exits the outer block, **`lockA` releases last** (*LIFO / stack order*). Just remember: whenever threads nest two different locks, **every thread must acquire them in the exact same order** to avoid deadlocks!',
    answerMarkdown: [
      '- Thread A **holds both `lockA` and `lockB` simultaneously** — acquiring `lockB` does **not** release `lockA`.',
      '- **Release order (LIFO):** `lockB` is released first when the inner block exits; `lockA` is released when the outer block exits.',
      '- **Deadlock warning:** Always acquire multiple distinct locks in a **consistent global order** across all threads.',
    ].join('\n'),
    codeSnippet: `synchronized (lockA) {          // Holds: [lockA]
    synchronized (lockB) {      // Holds: [lockA, lockB]
        // Both Thread.holdsLock(lockA) AND Thread.holdsLock(lockB) are TRUE!
    }                           // Releases lockB -> Holds: [lockA]
}                               // Releases lockA -> Holds: []`,
    rubric: ['States both locks held simultaneously and LIFO release order'],
    tags: ['Scenario', 'Nested Locks', 'Monitor'],
  }),
  q({
    questionId: 'CON-IMR-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A multithreaded application experiences high lock contention around a synchronized method. How would you identify and reduce the contention?',
    hint: '**Identify:** **`jstack` / `jcmd Thread.print`**, **JFR (`Java Flight Recorder`) `Monitor Enter` events**, or **async-profiler lock mode**. **Reduce:** **shrink lock scope**, **lock splitting**, **lock striping (`ConcurrentHashMap`/`LongAdder`)**, **`ReadWriteLock`**, **immutable snapshots**, or **move I/O outside locks!**',
    mentalModel:
      'I answer in **two crisp halves** — *measure first, optimize second!* **How to identify:** Capture **thread dumps (`jcmd <pid> Thread.print`)** looking for many threads **`BLOCKED`** on the same monitor address; even better, record **Java Flight Recorder (JFR)** `jdk.JavaMonitorEnter` events or **async-profiler `-e lock`** flame graphs to pinpoint the exact contended method and duration! **How to reduce (ranked from easiest to strongest):** **(1) Shrink the critical section** (`synchronized` block instead of whole method — **never hold locks during I/O!**), **(2) Lock splitting** (separate locks for independent state), **(3) Lock striping** (`ConcurrentHashMap`, `LongAdder`), **(4) Read-heavy optimization** (`ReadWriteLock` / `StampedLock` / `CopyOnWriteArrayList`), **(5) Lock-free atomics** (`Atomic*` / immutable `volatile` snapshots)!',
    answerMarkdown: [
      '**Step 1 — Identify contention:**',
      '- **`jstack <pid>` / `jcmd <pid> Thread.print`:** Spot piles of threads in **`BLOCKED`** waiting on the same monitor ID.',
      '- **Java Flight Recorder (JFR):** Inspect `Java Monitor Blocked` events (shows exact class, method, duration, and blocking thread!).',
      '- **`async-profiler -e lock`:** Generates visual lock-contention flame graphs.',
      '**Step 2 — Reduce contention:**',
      '1. **Shrink critical section:** Move non-shared logic and **all I/O** outside the lock.',
      '2. **Lock splitting:** Separate locks for unrelated fields.',
      '3. **Lock striping / concurrent collections:** Use `ConcurrentHashMap`, `LongAdder`.',
      '4. **Read-write separation:** `ReentrantReadWriteLock` or `StampedLock` for read-heavy workloads.',
      '5. **Lock-free:** `Atomic*` or immutable `volatile` snapshot swaps.',
    ].join('\n'),
    codeSnippet: `# Profile exact monitor contention in production with minimal overhead:
jcmd <PID> JFR.start name=locks duration=30s filename=locks.jfr
# Or quick snapshot of BLOCKED threads:
jcmd <PID> Thread.print | grep -A 3 "BLOCKED"`,
    rubric: ['Names profiling tools (jstack, JFR, async-profiler)', 'Lists 4+ concrete contention-reduction techniques'],
    tags: ['Scenario', 'Lock Contention', 'JFR', 'Performance'],
  }),
  q({
    questionId: 'CON-IMR-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A developer assumes that making a method synchronized prevents deadlocks because intrinsic locks are reentrant. Is this assumption correct? Explain with a scenario.',
    hint: '**NO — completely false!** Reentrancy prevents a thread from deadlocking on **ITSELF with the SAME lock**, **NOT two threads deadlocking on TWO DIFFERENT locks (AB–BA deadlock)!**',
    mentalModel:
      '**No — that assumption is completely wrong!** Reentrancy **only** stops a *single* thread from blocking on **the exact same lock it already owns**. The moment **two threads acquire *two different* synchronized objects in opposite orders** — like our classic bank transfer **`transfer(accA, accB)`** and **`transfer(accB, accA)`**! — **reentrancy does absolutely nothing to prevent an instant AB–BA deadlock!** Fix: sort locks deterministically by unique ID (e.g., `System.identityHashCode` or `account.id`) before acquiring them!',
    answerMarkdown: [
      '- **No — this assumption is false.**',
      '- **What reentrancy prevents:** Self-deadlock when *one* thread re-enters the *same* monitor.',
      '- **What reentrancy does NOT prevent:** **AB–BA deadlock** between *two* threads acquiring *two different* locks in opposite order!',
      '- **Fix:** Always acquire multiple locks in a **deterministic canonical order** (e.g., ordered by `account.id`).',
    ].join('\n'),
    codeSnippet: `// DEADLOCK despite synchronized being reentrant!
// Thread 1 calls: transfer(accountA, accountB, 100);  // locks A, waits for B
// Thread 2 calls: transfer(accountB, accountA, 50);   // locks B, waits for A  -> DEADLOCK!

// FIX: Deterministic lock ordering by account ID!
public static void transferSafe(Account from, Account to, int amount) {
    Account first  = from.id < to.id ? from : to;
    Account second = from.id < to.id ? to   : from;

    synchronized (first) {
        synchronized (second) {
            from.balance -= amount;
            to.balance   += amount;
        }
    }
}`,
    rubric: ['Refutes assumption clearly', 'Provides classic transfer(A,B) vs transfer(B,A) deadlock + ordering fix'],
    tags: ['Scenario', 'Reentrancy', 'Deadlock', 'Trap'],
  }),
  q({
    questionId: 'CON-IMR-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the current status of HotSpot’s Biased Locking optimization in modern Java (JDK 15+)?',
    hint: 'Think about **safepoint revocation overhead** on modern multi-core workloads!',
    mentalModel:
      'HotSpot’s **Biased Locking** (which optimized single-threaded `synchronized` usage by recording the owner thread ID in the `Mark Word` without CAS) was **deprecated and disabled by default in Java 15** (JEP 374) and removed in newer JDKs, because modern collections rarely synchronize uncontended objects anymore and safepoint revocations hurt multi-core performance!',
    answerMarkdown:
      '**Correct Answer: C.** Biased Locking was **deprecated and disabled by default in JDK 15** (JEP 374) because modern uncontended CAS is already very fast and biased-lock safepoint revocations hurt performance.',
    options: [
      { id: 'A', text: 'Enabled as the mandatory default for all synchronized blocks.' },
      { id: 'B', text: 'Replaced ReentrantLock internally.' },
      { id: 'C', text: 'Deprecated and disabled by default (starting JDK 15, JEP 374) due to maintenance/revocation overhead.' },
      { id: 'D', text: 'Only used for static synchronized methods.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// JEP 374 (Java 15): -XX:+UseBiasedLocking deprecated & disabled by default!
// Modern HotSpot moves directly: Unlocked -> Lightweight (CAS) -> Heavyweight (ObjectMonitor).`,
    rubric: ['Knows Biased Locking was deprecated in JDK 15'],
    tags: ['MCQ', 'Biased Locking', 'JVM'],
  }),
  q({
    questionId: 'CON-IMR-022',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Which HotSpot JIT optimization uses Escape Analysis to COMPLETELY REMOVE a synchronized lock when an object never leaves a single thread?',
    hint: 'Compare **Lock Elision** vs **Lock Coarsening**!',
    mentalModel:
      '**(1) Lock Elision** (using **Escape Analysis**): if the JIT proves a lock object (like a local `StringBuffer`) is **never visible to any other thread**, it **deletes the lock entirely**! **(2) Lock Coarsening:** merges multiple adjacent `synchronized` blocks on the *same* lock into **one single lock acquire/release**!',
    answerMarkdown:
      '**Correct Answer: A.** **Lock Elision** uses Escape Analysis to remove locks on objects that never escape the creating thread. *(Lock Coarsening merges repeated adjacent lock acquisitions into one.)*',
    options: [
      { id: 'A', text: 'Lock Elision' },
      { id: 'B', text: 'Lock Coarsening' },
      { id: 'C', text: 'Lock Splitting' },
      { id: 'D', text: 'Lock Striping' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// Example: local StringBuffer never escapes this method -> JIT applies LOCK ELISION!
public String join(String a, String b) {
    StringBuffer sb = new StringBuffer(); // synchronized methods, local-only!
    sb.append(a).append(b);               // JIT removes synchronized completely!
    return sb.toString();
}`,
    rubric: ['Distinguishes Lock Elision vs Lock Coarsening'],
    tags: ['MCQ', 'JIT', 'Lock Elision'],
  }),
  q({
    questionId: 'CON-IMR-023',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread A enters synchronized(lock) 3 times (hold count = 3) and calls lock.wait(). What happens to the hold count while waiting and after returning from wait()?',
    hint: 'Think: **can Thread B enter `synchronized(lock)`** if Thread A’s hold count stayed at `2`?',
    mentalModel:
      'If `wait()` only decremented by 1, the lock would stay held and **nobody could ever call `notify()` (instant deadlock!)**! Instead, `wait()` **saves `3`**, drops the live hold count **all the way to `0`** (releasing `lock` completely!), and **restores the hold count back to `3`** once Thread A re-acquires `lock`!',
    answerMarkdown:
      '**Correct Answer: B.** `wait()` temporarily drops the hold count from **`3` → `0`** (fully releasing the monitor so others can enter and notify), and **restores it back to `3`** upon re-acquiring the monitor.',
    options: [
      { id: 'A', text: 'Drops to 2 while waiting; restored to 3 on return.' },
      { id: 'B', text: 'Drops to 0 while waiting (fully released); restored to 3 on return.' },
      { id: 'C', text: 'Throws IllegalMonitorStateException because hold count > 1.' },
      { id: 'D', text: 'Drops to 0 and stays at 1 on return.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// holdCount = 3 -> lock.wait() -> live holdCount = 0 while WAITING -> restored to 3 on return!`,
    rubric: ['Knows wait() fully unlocks all recursive holds and restores exact count'],
    tags: ['MCQ', 'wait()', 'Reentrancy', 'Trap'],
  }),
  q({
    questionId: 'CON-IMR-024',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In Java 21 (before JDK 24’s JEP 491), why should you prefer ReentrantLock over synchronized when performing blocking I/O inside Virtual Threads?',
    hint: 'Think about **Virtual Thread *pinning* to carrier platform threads**!',
    mentalModel:
      'Super relevant **modern Java 21 interview question**! In Java 21, when a **virtual thread** blocks on I/O or `sleep()` *inside* a `synchronized` block, it gets **pinned to its carrier OS platform thread** — it cannot unmount to let other virtual threads run, destroying scalability! Replacing `synchronized` with **`ReentrantLock`** allows the virtual thread to **unmount cleanly**! *(Bonus flex: mention **JDK 24 / JEP 491** finally fixed `synchronized` pinning!)*',
    answerMarkdown:
      '**Correct Answer: B.** In Java 21, blocking inside `synchronized` **pins the virtual thread** to its carrier OS thread (preventing unmounting). Using **`ReentrantLock`** avoids pinning. *(Fixed in JDK 24 via JEP 491!)*',
    options: [
      { id: 'A', text: 'synchronized throws UnsupportedOperationException on Virtual Threads.' },
      { id: 'B', text: 'Blocking inside synchronized pins the virtual thread to its carrier OS thread (fixed in JDK 24 / JEP 491).' },
      { id: 'C', text: 'Virtual Threads do not support mutual exclusion with synchronized.' },
      { id: 'D', text: 'ReentrantLock is completely lock-free on Virtual Threads.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// In Java 21 Virtual Threads: prefer ReentrantLock around blocking I/O to avoid carrier pinning!
private final ReentrantLock lock = new ReentrantLock();
lock.lock();
try {
    callBlockingHttpApi(); // Virtual thread unmounts cleanly!
} finally {
    lock.unlock();
}`,
    rubric: ['Explains Java 21 virtual thread pinning and JDK 24 JEP 491'],
    tags: ['MCQ', 'Virtual Threads', 'synchronized', 'Java 21'],
  }),
];
