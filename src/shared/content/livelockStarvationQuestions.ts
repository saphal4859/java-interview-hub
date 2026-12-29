import type { Question } from '../types.js';

const TS = '2026-12-29T17:15:00.000Z';
const BATCH = 'CON-LSR-24';
const CONCEPT = 'concurrency.deadlocks-safety-issues.livelock-starvation-and-race-conditions';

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
    tags: ['Concurrency', 'Livelock', 'Starvation', 'Race Condition'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const LIVELOCK_STARVATION_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-LSR-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a livelock in Java, and how is it different from a deadlock?',
    hint: '**Deadlock:** threads are **frozen (`BLOCKED`/`WAITING`, ~0% CPU)**. **Livelock:** threads are **actively running (`RUNNABLE`, HIGH CPU!)** constantly changing state / stepping aside for each other — **zero progress!**',
    mentalModel:
      'Think of **two overly polite people meeting in a narrow hallway**: both step left at the same instant, then both step right, then both step left forever — **neither stops moving, yet neither gets through!** That is a **livelock**. In Java, it happens most often with **`tryLock()` retry loops** (acquire Lock A → fail Lock B → drop Lock A → retry immediately in lockstep!). Unlike a deadlock (frozen, 0% CPU), **livelocked threads stay `RUNNABLE` and burn high CPU!** Fix: break the symmetry with **randomized jitter / exponential backoff**!',
    answerMarkdown: [
      '| Aspect | Deadlock | Livelock |',
      '|---|---|---|',
      '| **Thread state** | **`BLOCKED` / `WAITING`** (frozen) | **`RUNNABLE`** (actively changing state) |',
      '| **CPU usage** | **Very low (~0%)** | **High / 100%** (spinning & retrying) |',
      '| **Progress** | None | None |',
      '| **Common cause** | Inverted nested blocking locks | Symmetric `tryLock()` backoff or retry loops with no randomness |',
      '| **Primary fix** | Consistent global lock ordering | **Randomized jitter / exponential backoff** |',
    ].join('\n'),
    codeSnippet: `// Symmetric tryLock() WITHOUT jitter -> LIVELOCK risk!
// Both threads grab own lock, fail peer's lock, drop own lock, retry at exact same instant!

// FIX: Add randomized backoff jitter to break symmetry!
while (true) {
    if (lockA.tryLock()) {
        try {
            if (lockB.tryLock()) {
                try {
                    doWork();
                    return; // Progress achieved!
                } finally {
                    lockB.unlock();
                }
            }
        } finally {
            lockA.unlock();
        }
    }
    // Random delay breaks lockstep collision -> livelock eliminated!
    Thread.sleep(ThreadLocalRandom.current().nextInt(1, 20));
}`,
    rubric: ['Contrasts RUNNABLE/high CPU vs BLOCKED/0% CPU and recommends random jitter'],
    tags: ['Livelock', 'Deadlock', 'Comparison'],
  }),
  q({
    questionId: 'CON-LSR-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is thread starvation, and what causes it in multithreaded applications?',
    hint: 'A thread is **ready to run (`RUNNABLE`/`WAITING`)** but **repeatedly denied CPU time or lock access** for an unreasonably long period — caused by **unfair locks, skewed priorities, long critical sections, or greedy loops**!',
    mentalModel:
      'Think of **starvation** as **always standing in line while VIPs keep cutting in front of you**: the restaurant *is* serving customers (overall throughput looks fine!), **but *your* thread barely ever gets a turn!** In Java, starvation happens because of: **(1) Unfair locking** (barging threads steal the lock repeatedly), **(2) Long-held locks** (heavy I/O or computation inside `synchronized`), **(3) Thread priority imbalances** (high-priority threads hogging cores), **(4) Non-yielding tight loops**, or **(5) Unbounded reader streams** starving a writer in `ReadWriteLock`!',
    answerMarkdown: [
      '- **Definition:** A thread cannot make regular progress because other threads perpetually win access to the CPU or a shared lock.',
      '- **Top 5 causes:**',
      '  1. **Unfair locks** (`synchronized` or `ReentrantLock(false)` allowing barging).',
      '  2. **Overly long critical sections** (doing slow I/O/loops while holding a lock).',
      '  3. **Skewed thread priorities** (`MAX_PRIORITY` starving `MIN_PRIORITY` threads).',
      '  4. **Writer starvation** in unfair `ReentrantReadWriteLock` under continuous overlapping reads.',
      '  5. **Thread-pool starvation** (blocking subtasks starving the shared `ExecutorService` / `ForkJoinPool`).',
    ].join('\n'),
    codeSnippet: `// Practical fixes for thread starvation:
//
// 1. Fair lock when starvation is measured in production:
ReentrantLock fairLock = new ReentrantLock(true);

// 2. Shrink critical section (NEVER run slow I/O inside a lock!):
Result data = fetchSlowRemoteData(); // Runs outside lock -> zero blocking!
fairLock.lock();
try {
    updateInMemoryStateFast(data);   // Nanoseconds!
} finally {
    fairLock.unlock();
}

// 3. Isolate CPU-bound & blocking I/O workloads into separate ExecutorService pools!`,
    rubric: ['Defines starvation and names unfair locks, long holds, priorities, and pool starvation'],
    tags: ['Starvation', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-LSR-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a race condition in Java, and how does it occur?',
    hint: 'A **correctness bug** where the outcome depends on the **unpredictable timing/interleaving** of threads — classic forms: **Read-Modify-Write (`count++`)** and **Check-Then-Act (`if (!exists) insert()`)**!',
    mentalModel:
      'A **race condition** happens whenever **multiple threads touch shared state and the final answer depends on *who wins the race*!** There are **two exact classic patterns** interviewers want to hear: **(1) Read-Modify-Write:** `count++` (`READ 10 → ADD 1 → WRITE 11`) — two threads overwrite each other and lose updates! **(2) Check-Then-Act:** `if (balance >= 500) { balance -= 500; }` — both threads pass the check simultaneously and **overdraw the account!** Fix: make the entire compound sequence **atomic** (`synchronized`, `Lock`, `Atomic*`, or `ConcurrentHashMap.computeIfAbsent()`).',
    answerMarkdown: [
      '- **Definition:** A bug where program correctness depends on the **unpredictable order/timing** in which threads are scheduled.',
      '- **Two classic patterns:**',
      '  1. **Read-Modify-Write:** e.g., `count++` (interleaving causes lost updates).',
      '  2. **Check-Then-Act:** e.g., `if (balance >= amt) balance -= amt;` or `if (!map.containsKey(k)) map.put(k, v);`.',
      '- **Root fix:** Make the **entire compound operation atomic** using locks, `Atomic*` CAS, or atomic concurrent-collection methods.',
    ].join('\n'),
    codeSnippet: `// Pattern 1: Check-Then-Act Race Condition (BROKEN!):
class UnsafeLazyInit {
    private Resource instance;
    public Resource getInstance() {
        if (instance == null) {          // Thread A & B BOTH see null!
            instance = new Resource();   // Creates TWO instances!
        }
        return instance;
    }
}

// Pattern 2: Read-Modify-Write Race Condition (FIXED with AtomicInteger!):
AtomicInteger count = new AtomicInteger(0);
count.incrementAndGet(); // Entire READ -> +1 -> WRITE is one atomic CAS!`,
    rubric: ['Names both Read-Modify-Write and Check-Then-Act patterns'],
    tags: ['Race Condition', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-LSR-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between deadlock, livelock, and starvation?',
    hint: 'Compare **State**, **CPU**, **Progress**, **Other threads**, and **Fix** in one crystal-clear table!',
    mentalModel:
      'I nail this trio in 10 seconds with one memorable visual analogy: **Deadlock** = *two drivers stuck nose-to-nose refusing to move* (`BLOCKED`, 0% CPU, zero progress). **Livelock** = *two polite people sidestepping left/right in sync forever* (`RUNNABLE`, high CPU, zero progress). **Starvation** = *one polite customer kept waiting at the back while VIPs keep cutting ahead* (other threads progress fine, *one* thread barely moves)!',
    answerMarkdown: [
      '| Property | Deadlock | Livelock | Starvation |',
      '|---|---|---|---|',
      '| **Thread state** | `BLOCKED` / `WAITING` | `RUNNABLE` | `BLOCKED` / `WAITING` / `RUNNABLE` |',
      '| **CPU usage** | **~0%** | **High / 100%** | Normal for winners |',
      '| **Overall system progress?** | **None (total halt)** | **None** | **Others progress; victim stalls** |',
      '| **Classic cause** | Opposite lock ordering | Symmetric `tryLock()` retry | Unfair locks / skewed priority / greedy holds |',
      '| **Standard fix** | Global lock ordering | **Random jitter backoff** | Fair locks / shorter critical sections |',
    ].join('\n'),
    codeSnippet: `// Quick production diagnostic triage:
//
//   App frozen + ~0% CPU  + jstack cycle        --> DEADLOCK  (fix: lock ordering)
//   App frozen + 100% CPU + RUNNABLE retry loop --> LIVELOCK  (fix: random jitter)
//   App mostly healthy, 1 thread/task starved   --> STARVATION (fix: fair lock / shrink hold)`,
    rubric: ['Distinguishes all three by state, CPU usage, progress, and fix'],
    tags: ['Deadlock', 'Livelock', 'Starvation', 'Comparison'],
  }),
  q({
    questionId: 'CON-LSR-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the common causes of race conditions in Java?',
    hint: 'Hit the **5 top causes**: **(1)** Unsynchronized shared mutable state (`static` / singleton Spring bean fields!), **(2)** Check-then-act (`containsKey` + `put`), **(3)** Read-modify-write (`count++`), **(4)** Non-thread-safe collections (`HashMap`, `ArrayList`, `SimpleDateFormat`), and **(5)** Calling separate atomic ops thinking they compose!',
    mentalModel:
      'In **real Spring Boot interviews**, always mention **mutable fields on Singleton `@Service` / `@Controller` beans** — that’s the #1 real-world race condition developers accidentally ship! Plus `count++`, check-then-act on `ConcurrentHashMap`, sharing `HashMap`/`ArrayList`/`SimpleDateFormat` across threads, and lazy initialization without synchronization.',
    answerMarkdown: [
      '1. **Mutable state inside Spring Singleton beans** (`@Service`, `@RestController`, `@Component`).',
      '2. **Read-modify-write operations** (`count++`, `total += price`) without `Atomic*` or locks.',
      '3. **Check-then-act sequences** (`if (!map.containsKey(k)) map.put(k, v)`).',
      '4. **Sharing non-thread-safe classes** (`HashMap`, `ArrayList`, `SimpleDateFormat`, `StringBuilder`).',
      '5. **Assuming two individually thread-safe calls compose atomically** (e.g., `atomic.get()` followed by `atomic.set()`).',
      '6. **Unsafe lazy initialization** (non-`volatile` double-checked locking).',
    ].join('\n'),
    codeSnippet: `// #1 Real-world Spring Boot bug: mutable instance field on Singleton @Service!
@Service
public class InvoiceService {
    private int currentDiscount; // SHARED BY ALL HTTP REQUESTS -> RACE CONDITION!

    // FIX: keep @Service stateless! Pass "discount" as a method parameter (lives on Thread Stack)!
    public int calculateTotal(int price, int discount) {
        return price - discount;
    }
}`,
    rubric: ['Names Spring singleton mutable state, compound ops, and non-thread-safe collections'],
    tags: ['Race Condition', 'Spring Boot', 'Best Practice'],
  }),
  q({
    questionId: 'CON-LSR-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can race conditions occur even when multiple threads are not explicitly using synchronized?',
    hint: '**Three common ways:** **(1)** Sharing **mutable non-synchronized objects** (`ArrayList`, `HashMap`, `volatile int` with `++`), **(2)** **Compound calls on thread-safe classes** (`ConcurrentHashMap` `containsKey` + `put`!), and **(3)** **Unsafe publication** (missing `volatile`/`final` -> stale/reordered reads)!',
    mentalModel:
      'In fact, **not** using `synchronized` (or another concurrency control) is the *most common* way race conditions happen! Even when developers use “thread-safe” classes like **`ConcurrentHashMap`** or **`AtomicInteger`**, combining **two separate calls** (`if (!map.containsKey(k)) map.put(k, v)` or `if (a.get() == 0) a.set(1)`) leaves a gap right between the calls where another thread can sneak in and break correctness!',
    answerMarkdown: [
      '1. **Plain unsynchronized mutation:** Two threads modifying `int count`, `ArrayList`, or `HashMap` concurrently.',
      '2. **`volatile` with compound ops:** `volatile int x; x++;` still loses updates!',
      '3. **Compound calls on concurrent collections:** `if (!concurrentMap.containsKey(k)) concurrentMap.put(k, v)` is **not** atomic — use **`putIfAbsent` / `computeIfAbsent`**!',
      '4. **External resources:** Two threads writing to the same file or DB row without transactions/locking.',
    ].join('\n'),
    codeSnippet: `// No "synchronized" keyword anywhere, yet STILL a classic Check-Then-Act race!
ConcurrentHashMap<String, List<String>> cache = new ConcurrentHashMap<>();

// BROKEN (gap between containsKey() and put() allows another thread to overwrite!):
if (!cache.containsKey("orders")) {
    cache.put("orders", Collections.synchronizedList(new ArrayList<>()));
}

// FIXED (single atomic compound method!):
cache.computeIfAbsent("orders", k -> Collections.synchronizedList(new ArrayList<>()));`,
    rubric: ['Explains compound check-then-act on thread-safe classes and volatile++'],
    tags: ['Race Condition', 'ConcurrentHashMap'],
  }),
  q({
    questionId: 'CON-LSR-007',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a race condition and a data race?',
    hint: '**Data race** = strict **JMM memory-access error** (unsynchronized concurrent accesses, ≥1 write). **Race condition** = **logic/timing bug** — **can exist even with ZERO data races!**',
    mentalModel:
      'I always anchor both definitions cleanly: A **Data Race** is a **low-level JMM violation** (two threads touch the same non-`volatile` variable concurrently, at least one writes, with no happens-before edge). A **Race Condition** is a **high-level correctness bug** (program outcome depends on thread interleaving). **Key proof they differ:** **`if (!concurrentMap.containsKey(k)) concurrentMap.put(k, v)`** has **ZERO data races**, yet it is **still a Race Condition!** Conversely, a benign statistics read where approximate values are acceptable can have a *data race* without violating application correctness.',
    answerMarkdown: [
      '| Aspect | Data Race | Race Condition |',
      '|---|---|---|',
      '| **Level** | JMM memory-model conflict | Application correctness / timing bug |',
      '| **Requires unsynchronized access?** | **Yes** | **No** (can occur with thread-safe classes!) |',
      '| **Classic example** | Plain `int x` read & written without sync | `containsKey()` + `put()` on `ConcurrentHashMap` |',
      '| **Guarantees absence of the other?** | No | No |',
    ].join('\n'),
    codeSnippet: `// ZERO data races (every Vector method is synchronized!),
// YET STILL a race condition (gap between two separate calls!):
Vector<String> v = new Vector<>();
if (!v.isEmpty()) {     // Synchronized call #1 -> returns false!
    // Thread B calls v.clear() right here in the gap!
    String first = v.get(0); // Synchronized call #2 -> ArrayIndexOutOfBoundsException!
}

// FIX: synchronize the ENTIRE check-then-act compound sequence on "v":
synchronized (v) {
    if (!v.isEmpty()) {
        String first = v.get(0);
    }
}`,
    rubric: ['Differentiates JMM conflict vs timing/logic bug with concrete Vector/ConcurrentHashMap example'],
    tags: ['Race Condition', 'Data Race', 'Comparison'],
  }),
  q({
    questionId: 'CON-LSR-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can synchronization prevent race conditions?',
    hint: 'By wrapping the **entire compound operation** (check + modify + write) inside a **single critical section** guarded by the **same lock** — ensuring **(1) Mutual Exclusion (atomicity)** + **(2) Happens-Before Visibility**!',
    mentalModel:
      'Synchronization eliminates race conditions **when you lock the *entire* compound invariant under the *same* monitor**! Only **one thread** can execute the whole check-and-update sequence at a time (making it atomic relative to other threads), and exiting the lock flushes all writes to Main Memory so the next thread entering the lock immediately sees the updated state!',
    answerMarkdown: [
      '1. **Mutual Exclusion (Atomicity):** Prevents interleaving during multi-step *read-modify-write* or *check-then-act* sequences.',
      '2. **Memory Visibility (Happens-Before):** Releasing the lock flushes writes; acquiring the same lock refreshes reads.',
      '- **Critical rule:** **Every** thread reading *or* writing that shared invariant must guard with the **exact same lock**!',
    ].join('\n'),
    codeSnippet: `class SafeAccount {
    private final Object lock = new Object();
    private int balance = 1000;

    public boolean withdraw(int amount) {
        synchronized (lock) { // Locks ENTIRE check-then-act atomically!
            if (balance >= amount) {
                balance -= amount;
                return true;
            }
            return false;
        }
    }
}`,
    rubric: ['Emphasizes wrapping ENTIRE compound sequence under the SAME lock'],
    tags: ['Race Condition', 'synchronized'],
  }),
  q({
    questionId: 'CON-LSR-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can unfair locking contribute to thread starvation?',
    hint: 'Unfair locks allow **barging** — newly arriving threads running hot on a CPU core can **repeatedly cut ahead of parked queued threads**, delaying unlucky waiters indefinitely!',
    mentalModel:
      'In an unfair lock (`synchronized` or `ReentrantLock(false)`), whenever the lock is released, a **newly arriving thread already running on a CPU core** is allowed to **barge** in and take the lock *before* a parked thread in the queue even finishes waking up! Under constant heavy traffic, a steady stream of newcomers can keep grabbing the lock back-to-back, **starving the queued thread** for a very long time! *(Fix: use **`new ReentrantLock(true)`** or reduce lock hold time!)*',
    answerMarkdown: [
      '- Unfair locks allow **barging** — active arriving threads can grab a freshly unlocked lock ahead of sleeping queued threads.',
      '- Under sustained heavy traffic, newcomers can repeatedly win the race, starving older waiters.',
      '- **Fix:** Use **fair `ReentrantLock(true)`** (or shrink the critical section / switch to lock-free structures).',
    ].join('\n'),
    codeSnippet: `// Unfair lock (DEFAULT): hot CPU newcomers can barge ahead of parked queued threads
//   -> high throughput, but possible starvation under extreme contention!
ReentrantLock unfair = new ReentrantLock(false);

// Fair lock: disables barging so the longest-waiting queued thread wins next!
//   -> prevents starvation, slightly lower peak throughput.
ReentrantLock fair   = new ReentrantLock(true);`,
    rubric: ['Explains barging causing prolonged queue starvation'],
    tags: ['Starvation', 'Fairness', 'Unfair Lock'],
  }),
  q({
    questionId: 'CON-LSR-010',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is priority inversion in Java, and how can it affect thread scheduling?',
    hint: 'A **high-priority thread** is blocked waiting for a **lock held by a low-priority thread** — while a **medium-priority thread** keeps preempting the low-priority thread so the lock is **never released**!',
    mentalModel:
      'Famous real-world bug (literally hit NASA’s **Mars Pathfinder** in 1997!) — **3 threads, 1 lock**: **(1)** Low-priority thread **L** acquires a lock. **(2)** High-priority thread **H** wakes up and blocks waiting for **L**’s lock! **(3)** Meanwhile, a **medium-priority thread M** (which doesn’t even need the lock!) keeps running on the CPU, **preempting L**! Because **L** never gets CPU time to finish and unlock, **H is effectively stuck behind M** — inverting their priorities! **In Java:** Don’t rely on `Thread.setPriority()` (modern OSes like Linux treat Java priorities weakly anyway); keep critical sections tiny and rely on **OS mutex priority inheritance**!',
    answerMarkdown: [
      '- **Definition:** A **high-priority** thread is indirectly delayed by a **medium-priority** thread because a **low-priority** thread holds the lock that the high-priority thread needs.',
      '- **Chain:** `H waits on lock held by L` ← `M preempts L on CPU` ⇒ **`H` stalled behind `M`!**',
      '- **Impact:** Breaks latency SLAs and causes unexpected timeouts/starvation on urgent threads.',
      '- **Mitigation:** Avoid relying on `Thread.setPriority()`, shorten critical sections, use separate pools, and rely on OS priority-inheritance mutexes.',
    ].join('\n'),
    codeSnippet: `// Priority Inversion (famous Mars Pathfinder 1997 bug!):
//
//   Low-priority    (L): acquires Lock X
//   High-priority   (H): wakes up, needs Lock X -> BLOCKED waiting for L!
//   Medium-priority (M): CPU-bound (doesn't even need Lock X!) -> preempts L on CPU!
//
//   Chain: L cannot run -> cannot release Lock X -> H is stalled behind M!
//   Fix: avoid relying on Thread.setPriority(), keep critical sections tiny!`,
    rubric: ['Traces exact H/M/L priority inversion chain accurately'],
    tags: ['Priority Inversion', 'Scheduling', 'Starvation'],
  }),
  q({
    questionId: 'CON-LSR-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How can volatile, atomic classes, and locks help prevent race conditions?',
    hint: 'Pick the **right tool for the exact operation**: **`volatile`** = single-writer flags/visibility. **`Atomic*`** = single-variable compound CAS (`count++`). **`synchronized` / `ReentrantLock`** = multi-variable / multi-step invariants!',
    mentalModel:
      'Think of these as a **3-tier concurrency toolbox**: **(1) `volatile`:** Lightest — prevents visibility/ordering races for **single independent writes** (e.g., shutdown flag, immutable config swap); does *not* fix `count++`! **(2) `Atomic*` (`AtomicInteger`, `AtomicReference`, `LongAdder`):** Lock-free **CAS** for **single-variable compound updates** (`incrementAndGet()`, `compareAndSet()`, immutable record swaps). **(3) Locks (`synchronized`, `ReentrantLock`, `ReadWriteLock`):** Full **mutual exclusion** for **multi-variable invariants and check-then-act sequences**!',
    answerMarkdown: [
      '| Tool | Solves | Does NOT Solve |',
      '|---|---|---|',
      '| **`volatile`** | Visibility & ordering races (flags, immutable reference swaps) | Compound ops (`count++`), multi-step invariants |',
      '| **`Atomic*` (CAS)** | Single-variable compound ops (`incrementAndGet`, `compareAndSet`) | Multi-variable mutable invariants, `wait()`/`Condition` |',
      '| **`synchronized` / `Lock`** | Multi-variable invariants, check-then-act, blocking coordination | Deadlocks if lock ordering isn’t maintained |',
    ].join('\n'),
    codeSnippet: `// Match the concurrency tool to the exact problem:
volatile boolean stopRequested = false;            // 1. Visibility flag (single writes)
AtomicInteger activeCount = new AtomicInteger(0);  // 2. Atomic single-variable counter (CAS)
synchronized (accountLock) {                       // 3. Multi-variable atomic invariant
    fromBalance -= amount;
    toBalance   += amount;
}`,
    rubric: ['Maps each tool accurately to the race condition class it prevents'],
    tags: ['volatile', 'Atomic', 'Locks', 'Comparison'],
  }),
  q({
    questionId: 'CON-LSR-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What techniques can be used to detect and troubleshoot deadlocks, livelocks, and starvation?',
    hint: 'Combine **thread dumps (`jcmd Thread.print -l`)**, **`ThreadMXBean.findDeadlockedThreads()`**, **JFR (`Java Flight Recorder`)**, **`async-profiler` (CPU + lock flame graphs)**, and **metrics (lock wait time / CPU usage)**!',
    mentalModel:
      'I walk through **how each bug shows up in production diagnostics**: **(1) Deadlock:** **0% CPU** + **`jcmd <pid> Thread.print -l`** explicitly prints `Found one Java-level deadlock:` (or `ThreadMXBean.findDeadlockedThreads()`). **(2) Livelock:** **High/100% CPU** + **multiple thread dumps 5s apart** show threads perpetually **`RUNNABLE` inside the exact same retry/backoff method** + **`async-profiler -e cpu`** flame graph! **(3) Starvation:** Normal CPU, uneven task latency + **JFR `Java Monitor Blocked` events** / **`async-profiler -e lock`** / per-thread wait-time histograms!',
    answerMarkdown: [
      '- **Deadlock:** `jcmd <pid> Thread.print -l`, `jstack -l <pid>`, `ThreadMXBean.findDeadlockedThreads()`, Actuator `/threaddump`.',
      '- **Livelock:** Spot **high CPU with zero throughput**; take 3 thread dumps 5s apart checking for threads perpetually `RUNNABLE` in retry loops; profile with **`async-profiler -e cpu`**.',
      '- **Starvation:** Track per-request/task wait latency histograms; inspect **JFR `Java Monitor Blocked`** events & **`async-profiler -e lock`** flame graphs.',
    ].join('\n'),
    codeSnippet: `# 3 go-to production triage commands for Deadlock / Livelock / Starvation:
jcmd <PID> Thread.print -l > dump.txt                  # Deadlocks (0% CPU) & lock cycles
jcmd <PID> JFR.start duration=30s filename=app.jfr     # Starvation & long Monitor Blocked events
# async-profiler -d 30 -e cpu  -f cpu.html  <PID>      # Livelock (100% CPU tight retry!)
# async-profiler -d 30 -e lock -f lock.html <PID>      # Lock contention flame graph!`,
    rubric: ['Matches each failure mode to the right diagnostic tool and CPU signature'],
    tags: ['Troubleshooting', 'JFR', 'jstack', 'async-profiler'],
  }),
  q({
    questionId: 'CON-LSR-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Two threads continuously release and reacquire locks to allow each other to proceed, but neither makes progress. What problem is occurring, and how would you fix it?',
    hint: '**Livelock!** Fix with **randomized jitter / exponential backoff** on retry — or eliminate the retry loop completely via **consistent global lock ordering**!',
    mentalModel:
      'That is the **textbook definition of a livelock**! Both threads remain `RUNNABLE` burning CPU politely yielding to each other in lockstep with zero forward progress. Fix it in two ways: **(1) Quick fix:** add a **randomized backoff delay** (`ThreadLocalRandom.current().nextInt(1, 20)`) before retrying so the symmetry breaks immediately! **(2) Best fix:** enforce **canonical lock ordering** so neither thread ever has to release and retry!',
    answerMarkdown: [
      '- **Problem:** **Livelock**.',
      '- **Fixes:**',
      '  1. Add **randomized jitter / exponential backoff** before retrying.',
      '  2. Enforce **consistent global lock ordering** (removes retry loops entirely).',
      '  3. Cap retries with a bounded timeout/deadline.',
    ].join('\n'),
    codeSnippet: `// Break livelock symmetry using randomized EXPONENTIAL backoff!
// Each collision doubles the max backoff window and picks a random sleep inside it:
int maxDelayMs = Math.min(50, (1 << Math.min(attempt, 5)));
int sleepMs    = ThreadLocalRandom.current().nextInt(1, maxDelayMs + 1);
Thread.sleep(sleepMs);
// Retry after sleepMs — colliding threads now retry at different instants!`,
    rubric: ['Identifies livelock and recommends jitter backoff + lock ordering'],
    tags: ['Scenario', 'Livelock', 'Backoff'],
  }),
  q({
    questionId: 'CON-LSR-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A low-priority thread rarely gets CPU time because high-priority threads continuously execute. What is this problem, and how would you address it?',
    hint: '**Thread Starvation!** Fix by **avoiding extreme thread priorities**, **adding brief pauses / separating thread pools**, using **fair locks**, and **keeping high-priority tasks bounded**!',
    mentalModel:
      'That is **priority-based thread starvation**! Avoid assigning `Thread.MAX_PRIORITY` / `MIN_PRIORITY` blindly in Java (OS schedulers handle priorities inconsistently across Linux/Windows!). Fix it by: **(1)** normalizing priorities to `NORM_PRIORITY`, **(2)** moving heavy background/low-priority work onto a **dedicated bounded `ExecutorService`** (pool isolation), **(3)** keeping high-priority tasks finite/yielding when idle, and **(4)** using **fair `ReentrantLock(true)`** if starvation happens on a shared lock!',
    answerMarkdown: [
      '- **Problem:** **Thread Starvation**.',
      '- **Fixes:**',
      '  1. Use default `Thread.NORM_PRIORITY` instead of extreme `MIN`/`MAX` priorities.',
      '  2. **Isolate workloads** into separate `ExecutorService` thread pools so urgent bursts don’t starve background tasks.',
      '  3. Use fair locks (`new ReentrantLock(true)`) if contending on the same lock.',
      '  4. Ensure CPU-heavy tasks don’t spin endlessly without blocking/pausing.',
    ].join('\n'),
    codeSnippet: `// Workload isolation via separate ExecutorService pools prevents starvation!
// Even if urgentPool hits 100% saturation, batchPool keeps making steady progress:
try (ExecutorService urgentPool = Executors.newFixedThreadPool(8);
     ExecutorService batchPool  = Executors.newFixedThreadPool(2)) {
    urgentPool.submit(() -> handleRealtimeOrder());
    batchPool.submit(() -> runNightlyReport());
}`,
    rubric: ['Identifies starvation and proposes priority normalization + pool isolation'],
    tags: ['Scenario', 'Starvation', 'Thread Pools'],
  }),
  q({
    questionId: 'CON-LSR-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple threads execute count++ on a shared integer variable. Occasionally, the final count is less than expected. Why does this happen, and how would you fix it?',
    hint: '`count++` is **3 non-atomic steps (`READ → +1 → WRITE`)** causing **lost updates**. Fix: **`AtomicInteger.incrementAndGet()`**, **`LongAdder`** (high contention), or **`synchronized`**!',
    mentalModel:
      'Classic **lost-update race condition**: `count++` reads, adds 1, and writes in 3 separate steps — two threads reading the same value overwrite each other! Note that marking `count` as **`volatile` will NOT fix it**! Pick **`AtomicInteger.incrementAndGet()`** (clean lock-free CAS), **`LongAdder`** (ultra-high write contention), or **`synchronized` / `Lock`** (if updating multiple related fields together).',
    answerMarkdown: [
      '- **Why:** `count++` is a non-atomic **read-modify-write** sequence → concurrent threads read the same old value and overwrite each other (**lost updates**).',
      '- **Note:** `volatile int` does **not** fix this.',
      '- **Fixes:** **`AtomicInteger.incrementAndGet()`**, **`LongAdder.increment()`** (high contention), or **`synchronized`**.',
    ].join('\n'),
    codeSnippet: `// BROKEN (even if marked volatile!): count++ is READ -> +1 -> WRITE (3 steps!)
volatile int unsafeCount = 0;
// unsafeCount++; // Lost updates across threads!

// FIXED (single atomic hardware CAS):
AtomicInteger safeCount = new AtomicInteger(0);
int newValue = safeCount.incrementAndGet(); // Guaranteed zero lost updates!`,
    rubric: ['Explains read-modify-write lost update and gives AtomicInteger/LongAdder/synchronized'],
    tags: ['Scenario', 'Race Condition', 'Lost Update'],
  }),
  q({
    questionId: 'CON-LSR-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread-safe application uses an unfair ReentrantLock. Some threads wait significantly longer than others to acquire the lock. What could be happening?',
    hint: '**Starvation from barging!** Active newcomer threads keep cutting ahead of parked queued threads. Fix: **shrink lock hold time**, or switch to **`new ReentrantLock(true)`** (and verify no-arg `tryLock()` isn’t bypassing fairness!).',
    mentalModel:
      'Classic **unfair-lock starvation**: with `new ReentrantLock(false)`, newly arriving threads running hot on a CPU core **barge** ahead of threads already parked in the AQS queue! Under heavy load, unlucky queued threads wait dramatically longer (high P99 latency). Confirm with wait-time metrics/JFR, then either **shrink the critical section** (best!) or switch to **`new ReentrantLock(true)`** *(making sure not to use no-arg `tryLock()`, which still barges!)*',
    answerMarkdown: [
      '- **Cause:** **Barging / thread starvation** under an unfair `ReentrantLock(false)`.',
      '- **Fixes:**',
      '  1. Switch to **fair `new ReentrantLock(true)`** (and use `tryLock(0, TimeUnit.SECONDS)` instead of no-arg `tryLock()`).',
      '  2. Reduce critical-section duration / move I/O outside the lock so contention drops.',
    ].join('\n'),
    codeSnippet: `// BEFORE (unfair: hot newcomers barge ahead of parked queued threads):
private final ReentrantLock unfairLock = new ReentrantLock(false);

// AFTER (fair: FIFO queue preference eliminates barging starvation!):
private final ReentrantLock fairLock   = new ReentrantLock(true);
// Remember: use fairLock.tryLock(0, TimeUnit.SECONDS) — no-arg tryLock() still barges!`,
    rubric: ['Identifies barging starvation and notes tryLock(0, SECONDS) caveat'],
    tags: ['Scenario', 'Starvation', 'ReentrantLock'],
  }),
  q({
    questionId: 'CON-LSR-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Two threads check whether a bank account has sufficient balance and then perform withdrawals simultaneously. Both withdrawals succeed even though the balance is insufficient. What concurrency issue is this, and how would you prevent it?',
    hint: '**Check-Then-Act Race Condition!** Wrap **BOTH the balance check AND the deduction** inside **one atomic unit** (`synchronized` / `Lock` / `AtomicLong.compareAndSet()` / DB optimistic locking `@Version` or `SELECT ... FOR UPDATE`)!',
    mentalModel:
      'Classic **Check-Then-Act Race Condition** (also known as a **double-spend / TOCTOU bug** — *Time-Of-Check to Time-Of-Use*)! Thread A and Thread B both check `if (balance >= 800)` when `balance` is `1000` — both see `true`, and both subtract `800`, leaving **`-600`!** Fix in memory with **`synchronized` / `ReentrantLock` / `AtomicLong` CAS loop**; fix in distributed databases with **`UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?`**, **`@Version` optimistic locking**, or **`SELECT ... FOR UPDATE`**!',
    answerMarkdown: [
      '- **Issue:** **Check-Then-Act Race Condition** (TOCTOU — Time-Of-Check to Time-Of-Use).',
      '- **In-memory fix:** Guard **both** the `if (balance >= amount)` check **and** `balance -= amount` inside the same `synchronized` block / `ReentrantLock` (or `AtomicLong` CAS loop).',
      '- **Database / microservice fix:** Conditional atomic SQL (`WHERE balance >= :amt`), optimistic locking (`@Version`), or pessimistic locking (`SELECT ... FOR UPDATE`).',
    ].join('\n'),
    codeSnippet: `// FIXED (in-memory): atomic check + debit under one lock!
public synchronized boolean withdraw(long amount) {
    if (balance >= amount) {
        balance -= amount;
        return true;
    }
    return false;
}

// FIXED (SQL atomic conditional update — zero race even across multiple Spring Boot pods!):
// UPDATE accounts SET balance = balance - :amt WHERE id = :id AND balance >= :amt;
// (Check affected rows == 1!)`,
    rubric: ['Names Check-Then-Act/TOCTOU and shows both in-memory and DB atomic fixes'],
    tags: ['Scenario', 'Race Condition', 'Banking', 'TOCTOU'],
  }),
  q({
    questionId: 'CON-LSR-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Your application has no deadlocks, but some threads remain blocked for unusually long periods while other threads continue processing. What could be the cause, and how would you investigate it?',
    hint: '**Likely causes:** **Starvation** (unfair lock / writer starvation), **long critical sections** (I/O inside lock), or **hot-key contention**. **Investigate:** **JFR `Java Monitor Blocked`**, **`async-profiler -e lock`**, and **3 thread dumps 5s apart**!',
    mentalModel:
      'That’s the textbook signature of **starvation or lock contention** (not deadlock, because other threads *are* making progress!). Here’s my exact investigation checklist: **(1)** Take **3 thread dumps 5s apart** (`jcmd <pid> Thread.print -l`) to identify *which* lock holds the victim threads and *which* method owns it! **(2)** Run **JFR** (`jdk.JavaMonitorEnter` events) or **`async-profiler -e lock`** to measure exact max wait durations and hot callers! **(3)** Check for **unfair barging**, **slow I/O inside `synchronized`**, **priority skew**, or **writer starvation** on a `ReentrantReadWriteLock`.',
    answerMarkdown: [
      '- **Likely causes:**',
      '  1. **Thread starvation** (unfair lock barging or skewed priorities).',
      '  2. **Long-held locks** (slow DB/HTTP/disk I/O inside `synchronized`).',
      '  3. **Writer starvation** on unfair `ReentrantReadWriteLock`.',
      '  4. **Downstream bottleneck** (connection pool / single external shard).',
      '- **How to investigate:**',
      '  - Take 3 thread dumps 5s apart (`jcmd <pid> Thread.print -l`).',
      '  - Record **JFR `Java Monitor Blocked`** events (shows exact lock holder & wait time).',
      '  - Generate a lock flame graph with **`async-profiler -e lock`**.',
    ].join('\n'),
    codeSnippet: `# Capture a 60-second JFR recording to pinpoint long-wait monitors & exact holding threads:
jcmd <PID> JFR.start name=starvation duration=60s filename=starvation.jfr

# Also take 3 thread dumps 5s apart to see who is stuck vs progressing:
for i in 1 2 3; do jcmd <PID> Thread.print -l > "dump_$i.txt"; sleep 5; done`,
    rubric: ['Distinguishes starvation/contention from deadlock and names JFR/async-profiler/thread dumps'],
    tags: ['Scenario', 'Starvation', 'Diagnostics'],
  }),
  q({
    questionId: 'CON-LSR-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Two threads update different fields of the same shared object without synchronization. One thread occasionally observes an inconsistent combination of values. What could cause this, and how would you ensure consistency?',
    hint: '**Cause:** **Broken multi-field invariant + instruction reordering + stale CPU caches** (no happens-before!). **Fixes:** **(1) Guard ALL related fields with the SAME lock**, or **(2) Pack them into an IMMUTABLE `record` inside a `volatile` / `AtomicReference`!**',
    mentalModel:
      'Think of an **`Address(city, postalCode)`** or **`Range(min, max)`**: Thread A updates `min = 10` and `max = 20` separately without a lock. Due to **interleaving, CPU caching, or reordering**, Thread B reads `min = 10` (new) and `max = 5` (old) — **violating `min <= max`!** Even marking *both* fields `volatile` separately **does NOT fix it**! **Two clean fixes:** **(1)** Guard both fields under the **same `synchronized` / `Lock`**, OR **(2)** Group them into an **immutable Java `record Range(int min, int max)`** and swap the reference atomically via **`volatile` / `AtomicReference`**!',
    answerMarkdown: [
      '- **Cause:** Lack of atomicity across multiple correlated fields + **CPU cache visibility** + **instruction reordering**.',
      '- **Note:** Making each field independently `volatile` does **NOT** fix multi-field inconsistency!',
      '- **Fixes:**',
      '  1. **Immutable snapshot (`record`):** Store related fields in one immutable object and publish via `volatile` or `AtomicReference`.',
      '  2. **Shared lock:** Read and write **all** correlated fields inside the **same `synchronized` block / `Lock`**.',
    ].join('\n'),
    codeSnippet: `// FIX 1 (Lock-free & cleanest!): Immutable record + volatile reference swap!
record Range(int min, int max) {
    Range {
        if (min > max) throw new IllegalArgumentException("min must be <= max");
    }
}

private volatile Range currentRange = new Range(1, 10);

public void updateRange(int min, int max) {
    currentRange = new Range(min, max); // Readers ALWAYS see a consistent (min, max) pair!
}`,
    rubric: ['Notes volatile per-field does NOT fix invariants', 'Shows immutable record swap or shared lock'],
    tags: ['Scenario', 'Invariant', 'Immutable Snapshot'],
  }),
  q({
    questionId: 'CON-LSR-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A multithreaded application works correctly during testing but produces inconsistent results under heavy production load. How would you identify and debug possible race conditions?',
    hint: '**Heisenbugs!** Explain **why dev misses them** (low concurrency/fewer cores), then **how to catch & fix**: **code audit** (mutable shared state / singletons / compound ops), **correlation logging**, **multi-threaded stress tests (`CountDownLatch` + `ExecutorService`)**, **static analysis (`SpotBugs` / `Error Prone`)**, and **JFR/metrics**!',
    mentalModel:
      'Race conditions are classic **“Heisenbugs”** — unit tests run single-threaded on a quiet laptop, so the interleaving never fires until 500 production threads hit a 32-core server simultaneously! My debugging playbook: **(1) Audit shared mutable state first:** check Singleton `@Service` fields, `static` maps/caches, `HashMap`/`ArrayList`/`SimpleDateFormat`, and `containsKey`+`put` patterns! **(2) Add structured diagnostics:** correlation IDs, invariant assertions, and thread-name logging (`%t` in Logback). **(3) Reproduce deterministically in tests:** launch 50 threads behind a **`CountDownLatch` starting gate** inside a loop of 10,000 iterations! **(4) Run static analyzers** (`SpotBugs`, `Error Prone`) and **load test (`k6`/`JMeter`)** before redeploying!',
    answerMarkdown: [
      '- **Why tests miss it:** Low concurrency and few threads rarely trigger rare interleavings (Heisenbugs).',
      '- **How to identify & debug:**',
      '  1. **Audit shared mutable state:** Spring Singleton bean fields, `static` caches, `SimpleDateFormat`, non-atomic compound ops (`containsKey`+`put`, `volatile++`).',
      '  2. **Add observability:** Log thread name (`%t`) + request/trace ID + invariant assertions.',
      '  3. **Reproduce with stress tests:** Use a **`CountDownLatch` starting gate** to fire 50+ threads simultaneously across thousands of iterations.',
      '  4. **Static analysis:** Enable **SpotBugs / Error Prone** to flag unsynchronized field accesses.',
      '  5. **Load test under realistic traffic** (`JMeter`, `k6`, `Gatling`) to verify the fix.',
    ].join('\n'),
    codeSnippet: `// Reproduce hidden race conditions reliably in JUnit with a CountDownLatch starting gate:
int threads = 32;
CountDownLatch ready = new CountDownLatch(threads);
CountDownLatch start = new CountDownLatch(1);
CountDownLatch done  = new CountDownLatch(threads);

for (int i = 0; i < threads; i++) {
    new Thread(() -> {
        ready.countDown();
        try {
            start.await(); // All 32 threads unleash at the EXACT same nanosecond!
            service.runOperation();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            done.countDown();
        }
    }).start();
}
ready.await();
start.countDown(); // FIRE!
done.await();`,
    rubric: ['Explains Heisenbugs and shows CountDownLatch starting-gate stress test'],
    tags: ['Scenario', 'Debugging', 'Stress Testing'],
  }),
  q({
    questionId: 'CON-LSR-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Does using ConcurrentHashMap automatically eliminate ALL race conditions in your code?',
    hint: 'Think about **compound check-then-act** (`containsKey` followed by `put`)!',
    mentalModel:
      '**No!** Individual operations on `ConcurrentHashMap` are thread-safe, *but* chaining two separate calls (`if (!map.containsKey(k)) map.put(k, v)`) is **still a race condition!** Use atomic compound methods like **`putIfAbsent()`** or **`computeIfAbsent()`**!',
    answerMarkdown:
      '**Correct Answer: B.** `ConcurrentHashMap` prevents data races inside single calls, but compound **check-then-act** sequences still race unless you use atomic methods like **`putIfAbsent()`** or **`computeIfAbsent()`**.',
    options: [
      { id: 'A', text: 'Yes — any code using ConcurrentHashMap is 100% free of race conditions.' },
      { id: 'B', text: 'No — compound sequences like containsKey() followed by put() can still race.' },
      { id: 'C', text: 'Yes, as long as keys are Strings.' },
      { id: 'D', text: 'ConcurrentHashMap is not thread-safe at all.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `ConcurrentHashMap<String, List<String>> map = new ConcurrentHashMap<>();

// STILL RACES even though map is ConcurrentHashMap (two separate calls!):
if (!map.containsKey("k")) {
    map.put("k", new ArrayList<>());
}

// ATOMIC (single compound operation on the key's bucket!):
map.computeIfAbsent("k", key -> Collections.synchronizedList(new ArrayList<>()));`,
    rubric: ['Knows ConcurrentHashMap alone does not prevent compound race conditions'],
    tags: ['MCQ', 'ConcurrentHashMap', 'Race Condition'],
  }),
  q({
    questionId: 'CON-LSR-022',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Your Java app stops making progress and CPU usage spikes to 100% across two threads stuck in RUNNABLE state. Which issue is MOST likely occurring?',
    hint: 'Contrast **0% CPU (`BLOCKED`)** vs **100% CPU (`RUNNABLE`)**!',
    mentalModel:
      'High/100% CPU with threads stuck in **`RUNNABLE`** making zero progress is the signature of a **livelock** (threads continuously retrying/yielding in lockstep)! A **deadlock** shows **near-0% CPU** in `BLOCKED`/`WAITING`.',
    answerMarkdown:
      '**Correct Answer: B.** **Livelock** keeps threads **`RUNNABLE`** burning high/100% CPU while making no progress. *(Deadlock drops CPU near 0% in `BLOCKED`/`WAITING`.)*',
    options: [
      { id: 'A', text: 'Deadlock' },
      { id: 'B', text: 'Livelock' },
      { id: 'C', text: 'Garbage collection completed cleanly' },
      { id: 'D', text: 'Thread terminated' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Quick CPU + Thread.State symptom table:
//   ~0% CPU  + BLOCKED / WAITING  + wait cycle  --> DEADLOCK
//   100% CPU + RUNNABLE           + retry loop  --> LIVELOCK (or infinite spin)
//   Normal CPU overall, 1 victim task delayed   --> STARVATION`,
    rubric: ['Matches 100% CPU + RUNNABLE to livelock'],
    tags: ['MCQ', 'Livelock', 'Diagnostics'],
  }),
  q({
    questionId: 'CON-LSR-023',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In Priority Inversion, which thread prevents the High-priority thread from acquiring the lock held by the Low-priority thread?',
    hint: 'Remember the **3 threads: High, Medium, Low**!',
    mentalModel:
      'The **Medium-priority thread** keeps preempting the Low-priority thread on the CPU so the Low-priority thread never gets a chance to release the lock needed by the High-priority thread!',
    answerMarkdown:
      '**Correct Answer: C.** A **Medium-priority** thread preempts the Low-priority lock holder, preventing it from finishing and unlocking — indirectly stalling the **High-priority** thread.',
    options: [
      { id: 'A', text: 'Another High-priority thread.' },
      { id: 'B', text: 'The Garbage Collector exclusively.' },
      { id: 'C', text: 'A Medium-priority thread preempting the Low-priority lock holder.' },
      { id: 'D', text: 'A Daemon thread in TERMINATED state.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// H waits for Lock(held by L) <-- M preempts L --> H starved by M!`,
    rubric: ['Identifies Medium-priority thread causing priority inversion'],
    tags: ['MCQ', 'Priority Inversion', 'Scheduling'],
  }),
  q({
    questionId: 'CON-LSR-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which pair correctly labels the two classic race-condition patterns: count++ and if (balance >= amt) balance -= amt;?',
    hint: 'Match each code snippet to its exact pattern name!',
    mentalModel:
      '`count++` reads, increments, and writes (**Read-Modify-Write**). `if (balance >= amt) balance -= amt;` checks a condition and then acts on it (**Check-Then-Act**)!',
    answerMarkdown:
      '**Correct Answer: A.** `count++` is **Read-Modify-Write**, and `if (balance >= amt) balance -= amt;` is **Check-Then-Act**.',
    options: [
      { id: 'A', text: 'count++ is Read-Modify-Write; if (balance >= amt) is Check-Then-Act.' },
      { id: 'B', text: 'count++ is Check-Then-Act; if (balance >= amt) is Read-Modify-Write.' },
      { id: 'C', text: 'Both are deadlocks.' },
      { id: 'D', text: 'Both are livelocks.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `count++;                                  // Read-Modify-Write
if (balance >= amt) { balance -= amt; }   // Check-Then-Act`,
    rubric: ['Correctly classifies Read-Modify-Write and Check-Then-Act'],
    tags: ['MCQ', 'Race Condition', 'Fundamentals'],
  }),
];
