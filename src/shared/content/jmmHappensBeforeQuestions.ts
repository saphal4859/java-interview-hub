import type { Question } from '../types.js';

const TS = '2026-12-29T16:00:00.000Z';
const BATCH = 'CON-JMM-14';
const CONCEPT = 'concurrency.visibility-atomicity.java-memory-model-and-happens-before';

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
    groupName: 'Visibility & Atomicity',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'JMM', 'Happens-Before'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const JMM_HAPPENS_BEFORE_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-JMM-001',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the Java Memory Model (JMM), and why is it important in multithreaded programming?',
    hint: 'A **specification (JSR-133)** defining **when one thread’s writes to shared memory are guaranteed to be visible to another thread** — abstracting away CPU registers, L1/L2 caches, store buffers, and JIT instruction reordering!',
    mentalModel:
      'Think of the **Java Memory Model (JMM)** as the **contract between your Java code, the JIT compiler, and the CPU hardware**! For speed, modern CPUs cache variables in **L1/L2/L3 caches and registers**, and both the **JIT compiler and CPU reorder instructions** aggressively. Without the JMM, a write made by Thread A on Core 1 might sit in Core 1’s cache forever — Thread B on Core 2 would literally spin in an infinite loop reading a stale value! The JMM defines **exact synchronization rules (`synchronized`, `volatile`, `final`, `Lock`, `Atomic*`, `start`/`join`)** that guarantee **visibility, ordering, and atomicity** identically across x86, ARM, Linux, and Windows.',
    answerMarkdown: [
      '- **What JMM is:** A formal specification (JSR-133, Java 5+) defining how threads interact through memory — specifically **when writes by Thread A become visible to Thread B** and **which reorderings are forbidden**.',
      '- **Why it exists:**',
      '  1. **CPU caching:** Cores read/write L1/L2 caches and store buffers instead of hitting RAM every instruction.',
      '  2. **Reordering:** `javac`, JIT compiler, and CPU pipelines reorder independent instructions for throughput.',
      '  3. **Portability:** Same concurrency guarantees across x86, ARM, Apple Silicon, etc.',
    ].join('\n'),
    codeSnippet: `// WITHOUT JMM synchronization (BROKEN — JIT/CPU may cache "running" in a CPU register forever!):
public class VisibilityBugDemo {
    private static boolean running = true; // NOT volatile!

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            // JIT can hoist this into: if (running) while (true) {} -> INFINITE LOOP!
            while (running) {
                // busy work
            }
            System.out.println("Worker stopped!");
        });

        worker.start();
        Thread.sleep(100);
        running = false; // Written on Core 1 — Core 2 may NEVER see this!
        System.out.println("Main set running = false");
    }
}

// WITH JMM guarantee: mark "private static volatile boolean running = true;"
// -> Forces flush/refresh across CPU caches & prevents JIT hoisting!`,
    rubric: ['Defines JMM as visibility/ordering contract (JSR-133)', 'Explains CPU caches and instruction reordering'],
    tags: ['JMM', 'Fundamentals', 'Visibility'],
  }),
  q({
    questionId: 'CON-JMM-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the main components of the Java Memory Model, and how do threads interact with shared memory?',
    hint: 'Abstract model: **Main Memory** (shared across all threads) + each thread’s **Working Memory** (abstraction of CPU registers, L1/L2 caches, store buffers) — synced via **memory barriers (`load`/`store` fences)**!',
    mentalModel:
      'I always clarify this **crucial interview distinction** right away: the JMM’s **Main Memory** and **Working Memory** are *conceptual abstractions*, **not** the same as JVM Heap vs Stack! In the JMM, **Main Memory** holds the master copy of shared variables (fields, static fields, array elements). Each thread has its own **Working Memory** (representing CPU registers, L1/L2 caches, and store buffers). Threads read/write directly in their Working Memory for speed — and **synchronize with Main Memory** only when crossing a **happens-before boundary** (like `volatile` read/write or `synchronized` lock/unlock), which the JVM enforces using **CPU memory barriers (fences)**!',
    answerMarkdown: [
      '```text',
      '  Thread A (Core 1)                  Thread B (Core 2)',
      '  ┌──────────────────┐               ┌──────────────────┐',
      '  │  Working Memory  │               │  Working Memory  │',
      '  │ (L1/L2/Registers)│               │ (L1/L2/Registers)│',
      '  └────────┬─────────┘               └────────▲─────────┘',
      '           │ flush (store barrier)            │ refresh (load barrier)',
      '           ▼                                  │',
      '  ┌─────────────────────────────────────────────────────┐',
      '  │              Main Memory (Shared RAM)               │',
      '  └─────────────────────────────────────────────────────┘',
      '```',
      '- **Main Memory:** Holds the canonical value of shared variables (instance fields, static fields, array elements).',
      '- **Working Memory (per thread):** Abstracts CPU registers, L1/L2 caches, and store buffers.',
      '- **How threads interact:** Threads **never** read each other’s Working Memory directly; changes propagate strictly through **Main Memory** enforced by **memory barriers** at synchronization points (`volatile`, `synchronized`, `Lock`, `Atomic*`).',
    ].join('\n'),
    codeSnippet: `class SharedState {
    int plainData = 0;           // Read/written in thread Working Memory (may stay cached!)
    volatile boolean ready = false; // Read/write inserts CPU memory barriers -> syncs with Main Memory!

    void writer() {
        plainData = 42;   // 1. Written in Core 1's working memory
        ready = true;     // 2. Store-Release barrier: flushes plainData=42 AND ready=true to Main Memory!
    }

    void reader() {
        if (ready) {      // 3. Load-Acquire barrier: refreshes Main Memory!
            // 4. Guaranteed to see plainData == 42!
            System.out.println("plainData = " + plainData);
        }
    }
}`,
    rubric: ['Distinguishes JMM Main/Working memory from Heap/Stack', 'Explains memory barriers for cache flush/refresh'],
    tags: ['JMM', 'Working Memory', 'Memory Barriers'],
  }),
  q({
    questionId: 'CON-JMM-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the happens-before relationship in Java?',
    hint: 'A **partial ordering guarantee** in the JMM: if action **A *happens-before* B (`A → B`)**, then **all memory writes of A are GUARANTEED to be visible to and ordered before B**!',
    mentalModel:
      'Think of **happens-before (`A → B`)** as a **visibility contract, NOT a wall-clock stopwatch**! Saying “A happens-before B” means: **“Whenever both A and B run, every memory write done by A is guaranteed to be visible to B, and no reordering is allowed to make B observe state as if A hadn’t happened yet!”** Notice the converse trap: two actions happening *earlier in wall-clock time* (say, Thread A wrote `x = 1` at 10:00:00.001 and Thread B read `x` at 10:00:00.500) do **NOT** have a happens-before edge unless there’s a synchronization rule connecting them!',
    answerMarkdown: [
      '- **Definition:** A formal partial ordering defined by the JMM. If **A *happens-before* B**, then:',
      '  1. **Visibility:** Every memory write performed by A is **guaranteed visible** to B.',
      '  2. **Ordering:** The JVM/CPU cannot reorder A and B in a way that violates B observing A’s effects.',
      '- **Key nuance:** Happens-before is **NOT** purely “A ran before B on a clock.” Without a JMM happens-before edge, even a write that happened 10 seconds earlier might not be visible to another thread!',
      '- **Transitivity:** If `A → B` and `B → C`, then **`A → C`**!',
    ].join('\n'),
    codeSnippet: `// Wall-clock time alone does NOT create happens-before!
class HappensBeforeDemo {
    private static int x = 0;
    private static volatile boolean flag = false;

    public static void main(String[] args) throws InterruptedException {
        Thread writer = new Thread(() -> {
            x = 100;      // (1)
            flag = true;  // (2) volatile write!  (1) hb (2) by Program Order
        });

        Thread reader = new Thread(() -> {
            while (!flag) {}            // (3) volatile read sees true!  (2) hb (3) by Volatile Rule
            System.out.println("x = " + x); // (4) (3) hb (4) by Program Order -> GUARANTEED x == 100!
        });

        reader.start();
        writer.start();
        writer.join();
        reader.join();
    }
}`,
    rubric: ['Defines visibility + ordering guarantee', 'Notes wall-clock time != happens-before and transitivity'],
    tags: ['Happens-Before', 'JMM'],
  }),
  q({
    questionId: 'CON-JMM-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the different rules that establish a happens-before relationship?',
    hint: 'Memorize the **8 official JMM rules**: **Program Order**, **Monitor Lock**, **`volatile` Variable**, **Thread Start**, **Thread Termination (`join`)**, **Interruption**, **`finalizer`**, and **Transitivity** (+ `final` field freeze guarantee)!',
    mentalModel:
      'Interviewers *love* when you cleanly list the **8 core JMM happens-before rules** — here’s the easy grouped way to remember all 8: **Single thread:** **(1) Program Order** (line 1 hb line 2 in the same thread). **Locks & Volatile:** **(2) Monitor Lock** (unlock hb subsequent lock on *same* monitor) & **(3) `volatile`** (write hb subsequent read of *same* volatile). **Thread lifecycle:** **(4) `start()`** (everything before `t.start()` hb first line of `t`), **(5) `join()`** (everything in `t` hb return from `t.join()`), **(6) `interrupt()`** (call to `t.interrupt()` hb `t` detecting it), **(7) Finalizer** (constructor end hb `finalize()`). **Combining edges:** **(8) Transitivity** (`A → B` and `B → C` ⇒ `A → C`)!',
    answerMarkdown: [
      '1. **Program Order Rule:** In a single thread, each action happens-before every subsequent action in program order.',
      '2. **Monitor Lock Rule:** An **unlock** on a monitor (`synchronized` exit / `Lock.unlock()`) happens-before every subsequent **lock** on the **same** monitor.',
      '3. **`volatile` Variable Rule:** A write to a `volatile` field happens-before every subsequent read of that **same** `volatile` field.',
      '4. **Thread Start Rule:** Actions before `t.start()` happen-before any action inside thread `t`.',
      '5. **Thread Termination (`join()`) Rule:** All actions in thread `t` happen-before another thread returns from `t.join()` (or sees `t.isAlive() == false`).',
      '6. **Interruption Rule:** Calling `t.interrupt()` happens-before `t` detects the interrupt (via `InterruptedException`, `isInterrupted()`, or `Thread.interrupted()`).',
      '7. **Finalizer Rule:** The end of an object’s constructor happens-before the start of its `finalize()` method.',
      '8. **Transitivity Rule:** If `A → B` and `B → C`, then **`A → C`**.',
      '- *Bonus:* **Safe `final` field publication** ensures `final` fields are visible once the constructor finishes cleanly (without leaking `this`).',
    ].join('\n'),
    codeSnippet: `// Quick visual cheat-sheet of the 4 most-used cross-thread happens-before edges:
int config = 0;
config = 8080;                      // Written in main BEFORE worker.start()

// 1. Thread Start Rule: everything before start() is visible inside worker!
Thread worker = new Thread(() -> {
    System.out.println("Worker sees: " + config); // GUARANTEED 8080!
    config = 9090;
});
worker.start();

// 2. Thread Termination Rule: everything in worker is visible after join() returns!
worker.join();
System.out.println("Main sees:   " + config);     // GUARANTEED 9090!`,
    rubric: ['Lists all 8 standard JMM happens-before rules accurately'],
    tags: ['Happens-Before', 'Rules', 'JMM'],
  }),
  q({
    questionId: 'CON-JMM-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does the happens-before relationship guarantee memory visibility between threads?',
    hint: 'Under the hood, every happens-before edge emits **CPU memory barriers (Store-Release / Load-Acquire fences)** that **flush Working Memory → Main Memory**, **invalidate stale caches**, and **forbid unsafe reordering**!',
    mentalModel:
      'Happens-before is the *specification*; **memory barriers (fences)** are the *implementation*! Whenever Thread A executes a **release action** (`volatile` write or `synchronized` exit), the JIT emits a **Store-Release barrier** that forces all prior writes (even to plain non-`volatile` fields!) out of Core 1’s store buffer/cache into coherent Main Memory (and forbids reordering those writes *after* the release!). Whenever Thread B executes the matching **acquire action** (`volatile` read or `synchronized` enter), the JIT emits a **Load-Acquire barrier** that invalidates stale cache lines and fetches fresh values from Main Memory — making Thread A’s writes **100% visible** to Thread B! That technique is often called **piggybacking**!',
    answerMarkdown: [
      '- **Release side (Writer — e.g., `volatile` write / `synchronized` exit):**',
      '  - Prevents reordering earlier writes *after* the release.',
      '  - Flushes Working Memory / store buffers to Main Memory (cache coherency).',
      '- **Acquire side (Reader — e.g., `volatile` read / `synchronized` enter):**',
      '  - Prevents reordering later reads *before* the acquire.',
      '  - Invalidates stale local cache lines so reads observe Main Memory.',
      '- **Piggybacking effect:** Plain (non-`volatile`) variables written *before* a `volatile` write become visible to any thread that subsequently reads that `volatile` variable!',
    ].join('\n'),
    codeSnippet: `// "Piggybacking": plain fields ride on the volatile happens-before edge!
class ConfigHolder {
    private String host;          // NOT volatile!
    private int port;             // NOT volatile!
    private volatile boolean loaded = false; // Memory-barrier anchor!

    public void load() {
        host = "db.prod.internal";
        port = 5432;
        loaded = true; // Store-Release: flushes host, port AND loaded!
    }

    public void use() {
        if (loaded) {  // Load-Acquire: refreshes host & port!
            // Guaranteed to print "db.prod.internal:5432" — NEVER null:0!
            System.out.println(host + ":" + port);
        }
    }
}`,
    rubric: ['Connects happens-before to Store-Release/Load-Acquire barriers and piggybacking'],
    tags: ['Memory Barriers', 'Visibility', 'Piggybacking'],
  }),
  q({
    questionId: 'CON-JMM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between visibility, atomicity, and ordering in concurrent programming?',
    hint: 'The **3 pillars of concurrency**: **Visibility** (see latest write), **Atomicity** (all-or-nothing indivisible op), **Ordering** (no surprising instruction reordering). Map **`volatile`** vs **`synchronized`** vs **`Atomic*`**!',
    mentalModel:
      'Every thread-safety bug boils down to violating one of these **3 pillars** — and interviewers love when you instantly map each Java tool to what it guarantees! **(1) Visibility:** “If Thread A writes a value, does Thread B *see* it?” **(2) Atomicity:** “Does a compound action (like `count++`: read → add → write) execute as one indivisible step with zero interleaving?” **(3) Ordering:** “Does code execute in an order that prevents other threads from observing reordered states?” **Quick mapping:** **`volatile`** gives **Visibility + Ordering** (NOT compound atomicity like `count++`!). **`synchronized` / `Lock`** gives **all three**! **`AtomicInteger`** gives **all three** for single-variable updates via CAS!',
    answerMarkdown: [
      '| Property | Meaning | Classic Bug Example | `volatile` | `Atomic*` | `synchronized` / `Lock` |',
      '|---|---|---|---|---|---|',
      '| **Visibility** | Writes by Thread A are visible to Thread B | `while (running)` loops forever | **Yes** | **Yes** | **Yes** |',
      '| **Atomicity** | Compound operation runs all-or-nothing | `count++` loses updates | **No** *(only single read/write)* | **Yes** *(single variable)* | **Yes** *(multi-variable block)* |',
      '| **Ordering** | Prevents unsafe compiler/CPU reordering | Double-checked locking returns half-built object | **Yes** *(barriers)* | **Yes** | **Yes** *(within lock)* |',
    ].join('\n'),
    codeSnippet: `// Proof that volatile gives VISIBILITY + ORDERING, NOT compound ATOMICITY:
class CounterCompare {
    volatile int volatileCount = 0;                  // ++ is 3 steps: READ -> +1 -> WRITE (RACE!)
    AtomicInteger atomicCount = new AtomicInteger(0); // Single indivisible hardware CAS!

    void incrementBoth() {
        volatileCount++;               // UNSAFE: 2 threads x 1,000 often ends at ~1,400!
        atomicCount.incrementAndGet(); // SAFE:   2 threads x 1,000 ALWAYS ends at 2,000!
    }
}`,
    rubric: ['Clearly defines all 3 pillars', 'Maps volatile vs Atomic* vs synchronized accurately'],
    tags: ['Visibility', 'Atomicity', 'Ordering'],
  }),
  q({
    questionId: 'CON-JMM-007',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a data race and a race condition in Java?',
    hint: '**Data race** = *JMM memory error* (unsynchronized conflicting accesses, ≥1 write). **Race condition** = *logic/timing bug* (correctness depends on thread interleaving) — **you can have a race condition EVEN with ZERO data races!**',
    mentalModel:
      'This distinction separates **senior engineers** from everyone else! A **Data Race** is a strict **JMM violation**: two threads access the **same non-`volatile` variable concurrently**, **at least one access is a write**, and there is **no happens-before edge** between them! A **Race Condition** is a broader **correctness/logic bug**: your program’s result depends on the *lucky timing/interleaving* of threads! **The killer interview example:** putting `map.containsKey(k)` and `map.put(k, v)` separately on a `ConcurrentHashMap` has **ZERO data races** (every single call is synchronized!) — **yet it is STILL a Race Condition** (*check-then-act*) because another thread can insert `k` right between your two calls!',
    answerMarkdown: [
      '| Aspect | Data Race | Race Condition |',
      '|---|---|---|',
      '| **Definition** | Two threads access the same variable concurrently, ≥1 write, **no happens-before** | Program correctness depends on **unpredictable thread scheduling/interleaving** |',
      '| **Level** | Low-level **memory model (JMM)** bug | High-level **application logic** bug |',
      '| **Prevented by `synchronized` on each call?** | **Yes** | **Not always** (compound *check-then-act* still races!) |',
      '| **Example** | Two threads reading/writing plain `int x` | `if (!map.containsKey(k)) map.put(k, v)` on `ConcurrentHashMap` |',
    ].join('\n'),
    codeSnippet: `// ZERO data races (ConcurrentHashMap is thread-safe!),
// YET STILL A RACE CONDITION (check-then-act)!
ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();

// BROKEN: Thread A & B can BOTH pass containsKey("user1") and overwrite each other!
if (!map.containsKey("user1")) {   // Call #1 (thread-safe alone)
    // <-- Thread B slips in RIGHT HERE and inserts "user1"! -->
    map.put("user1", 100);         // Call #2 (overwrites Thread B's value!)
}

// FIXED: Single atomic compound operation (NO data race AND NO race condition!):
map.putIfAbsent("user1", 100);`,
    rubric: ['Distinguishes JMM memory conflict vs logic interleaving bug', 'Gives check-then-act ConcurrentHashMap example'],
    tags: ['Data Race', 'Race Condition', 'Trap'],
  }),
  q({
    questionId: 'CON-JMM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A updates a shared variable, but Thread B continues reading its old value. Why can this happen, and how can the Java Memory Model help solve it?',
    hint: '**Why:** **CPU caches / registers / JIT hoisting** with **no happens-before edge**. **Fixes:** **`volatile`** (single variable flag), **`synchronized` / `Lock`** (compound/multi-variable), or **`Atomic*`** (lock-free CAS)!',
    mentalModel:
      'Without a happens-before edge, **Thread A’s write may stay inside Core 1’s L1 cache or store buffer**, and **Thread B’s JIT-compiled code may hoist the read straight into a CPU register**, so Thread B literally never re-reads Main Memory! The JMM gives us **three clean fixes** depending on the operation: **(1) `volatile`** for simple flags/single reads & writes, **(2) `synchronized` / `ReentrantLock`** for compound or multi-variable updates, and **(3) `AtomicBoolean` / `AtomicInteger` / `AtomicReference`** for lock-free atomic updates!',
    answerMarkdown: [
      '**Why Thread B sees the stale value:**',
      '- Thread A’s write stays buffered in its local CPU cache / Working Memory.',
      '- JIT compiler may optimize Thread B’s loop by caching the variable in a CPU register (hoisting).',
      '- **No happens-before edge** forces a flush/refresh between the two threads.',
      '**JMM-guaranteed fixes:**',
      '1. **`volatile`** — best for simple state flags (`volatile boolean stop = false;`).',
      '2. **`synchronized` / `ReentrantLock`** — best for compound logic or multiple related variables.',
      '3. **`Atomic*` classes** — lock-free CAS with built-in volatile visibility.',
    ].join('\n'),
    codeSnippet: `// WITHOUT volatile or lock: Core 2 may cache "stopRequested" in a CPU register FOREVER!
// private boolean stopRequested = false;

// WITH volatile: JMM Volatile Rule creates a happens-before edge!
private volatile boolean stopRequested = false;

// Thread A (Core 1):
stopRequested = true;        // Store-Release barrier -> flushes to coherent Main Memory

// Thread B (Core 2):
while (!stopRequested) {     // Load-Acquire barrier -> refreshes & ALWAYS sees true!
    doWork();
}`,
    rubric: ['Identifies CPU caching & JIT hoisting', 'Maps volatile, synchronized, and Atomic* fixes'],
    tags: ['Scenario', 'Visibility', 'volatile'],
  }),
  q({
    questionId: 'CON-JMM-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A writes to a shared variable and then releases a synchronized lock. Thread B subsequently acquires the same lock. Is Thread B guaranteed to see Thread A’s changes? Explain using happens-before.',
    hint: '**Yes — 100% guaranteed** by chaining **3 happens-before rules** (**Program Order** → **Monitor Lock Rule** → **Program Order** = **Transitivity**)!',
    mentalModel:
      'I answer **“Yes — 100% guaranteed!”** and trace the exact **3-step happens-before chain** so the interviewer sees mastery of the JMM: **(1)** Thread A’s write to `sharedVar` happens-before Thread A’s **unlock** of `lock` (**Program Order Rule**). **(2)** Thread A’s **unlock** of `lock` happens-before Thread B’s subsequent **lock** of the *same* `lock` (**Monitor Lock Rule**). **(3)** Thread B’s **lock** of `lock` happens-before Thread B’s read of `sharedVar` (**Program Order Rule**). By the **Transitivity Rule**, Thread A’s write **happens-before** Thread B’s read — *even if `sharedVar` is NOT `volatile`!*',
    answerMarkdown: [
      '- **Yes — 100% guaranteed!** (Even if the shared variable is a plain, non-`volatile` field.)',
      '- **Exact happens-before proof:**',
      '  1. `Thread A writes x` → `Thread A unlocks M` *(Program Order Rule)*',
      '  2. `Thread A unlocks M` → `Thread B locks M` *(Monitor Lock Rule — same monitor `M`!)*',
      '  3. `Thread B locks M` → `Thread B reads x` *(Program Order Rule)*',
      '  4. **Therefore:** `Thread A writes x` → `Thread B reads x` *(Transitivity Rule)*',
      '- **Crucial requirement:** Both threads **MUST synchronize on the exact same monitor object `M`**!',
    ].join('\n'),
    codeSnippet: `final Object M = new Object();
int x = 0; // Plain (non-volatile) field!

// Thread A:
synchronized (M) {
    x = 42;             // (1) Program Order: x=42 happens-before unlock(M)
}                       // (2) Monitor Lock Rule: unlock(M) happens-before Thread B's lock(M)

// Thread B (acquires THE EXACT SAME monitor M afterward):
synchronized (M) {      // (3) Load-Acquire refreshes Main Memory!
    System.out.println("x = " + x); // (4) GUARANTEED 42 by Transitivity!
}`,
    rubric: ['Proves visibility via Program Order + Monitor Lock + Transitivity', 'Specifies same monitor object M'],
    tags: ['Scenario', 'Happens-Before', 'synchronized'],
  }),
  q({
    questionId: 'CON-JMM-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Two threads access a shared variable without synchronization. One thread writes to it while the other reads it. What guarantees does Java provide regarding visibility and ordering?',
    hint: '**Almost NONE!** **No visibility guarantee** (stale forever!), **no ordering guarantee** (reordered freely!), and on 32-bit JVMs plain **`long`/`double`** can even suffer **word tearing**! *(Only Java’s safety guarantee remains: no out-of-thin-air random pointers / memory corruption!)*',
    mentalModel:
      'When two threads access a shared variable with **zero synchronization** (and at least one writes), that is a **data race** — and the JMM gives you **zero visibility guarantee and zero ordering guarantee**! Thread B might read the old value **forever**, might see writes **out of order**, and for non-`volatile` 64-bit **`long` or `double`** on 32-bit JVMs, it could even read a **torn 64-bit value** (half old, half new!). The *only* thing Java still promises (unlike C/C++ undefined behavior!) is **type/memory safety** — references won’t become random garbage pointers, and a read sees either the initial value or some value actually written by a thread.',
    answerMarkdown: [
      '- **This is a Data Race.** Java provides:',
      '  - **Visibility:** **NONE** — Thread B may observe a stale value indefinitely.',
      '  - **Ordering:** **NONE** — writes may appear reordered across threads.',
      '  - **Atomicity:** For plain `long`/`double` (64-bit), JMM does **not** guarantee atomic reads/writes on all JVMs (possible **word tearing** on 32-bit architectures; mark `volatile` to fix!).',
      '- **What Java DOES still guarantee (unlike C++ UB):** **Memory/type safety** — no wild/corrupted object pointers or crashes (out-of-thin-air safety).',
    ].join('\n'),
    codeSnippet: `// DATA RACE: zero visibility, zero ordering guarantees!
class DataRaceExample {
    int a = 0;
    int b = 0;

    void thread1() {
        a = 1; // Compiler/CPU may reorder b = 2 BEFORE a = 1!
        b = 2;
    }

    void thread2() {
        // Without synchronization, Thread 2 can validly print:
        // "b=2, a=0" (reordered!) OR "b=0, a=0" (stale!) OR "b=2, a=1"
        System.out.println("b=" + b + ", a=" + a);
    }
}`,
    rubric: ['States no visibility/ordering guarantees', 'Mentions 64-bit long/double word tearing and Java memory safety'],
    tags: ['Scenario', 'Data Race', 'Reordering'],
  }),
  q({
    questionId: 'CON-JMM-011',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread A sets plain (non-volatile) int x = 42; followed by volatile boolean ready = true;. Thread B spins on while (!ready) {} and then prints x. What is guaranteed?',
    hint: 'Apply **Program Order + Volatile Rule + Transitivity**!',
    mentalModel:
      'Guaranteed **`42`**! By **Program Order**, `x = 42` happens-before `ready = true`. By the **`volatile` Rule**, `ready = true` happens-before Thread B reads `ready == true`. By **Transitivity**, `x = 42` happens-before `System.out.println(x)` — so even though `x` is NOT `volatile`, Thread B is **100% guaranteed to print `42`**!',
    answerMarkdown:
      '**Correct Answer: A.** By **Program Order + Volatile Variable Rule + Transitivity**, writing `x = 42` **happens-before** Thread B reads `x` after seeing `ready == true`. It is **guaranteed to print `42`**. ',
    options: [
      { id: 'A', text: 'Guaranteed to print 42 (piggybacking via happens-before transitivity).' },
      { id: 'B', text: 'May print 0 because x itself is not declared volatile.' },
      { id: 'C', text: 'Throws ConcurrentModificationException.' },
      { id: 'D', text: 'Causes a compile-time error.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// "Piggybacking" plain fields onto a volatile happens-before edge:
int x = 0;                 // NOT volatile!
volatile boolean ready;    // Memory barrier anchor!

// Thread A:
//   x = 42;               (1) Program Order -> hb (2)
//   ready = true;         (2) Volatile write -> hb (3)

// Thread B:
//   while (!ready) {}     (3) Volatile read sees true -> hb (4)
//   System.out.println(x); (4) GUARANTEED to print 42 by Transitivity!`,
    rubric: ['Applies volatile piggybacking / transitivity correctly'],
    tags: ['MCQ', 'Happens-Before', 'Piggybacking'],
  }),
  q({
    questionId: 'CON-JMM-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread A writes sharedVar = 99 inside synchronized(lockA). Later, Thread B reads sharedVar inside synchronized(lockB) (where lockA != lockB). Does JMM guarantee Thread B sees 99?',
    hint: 'Re-read the exact wording of the **Monitor Lock Rule**: unlock and lock on the **`_____` monitor**!',
    mentalModel:
      'The **Monitor Lock Rule** applies **ONLY when unlocking and subsequently locking the *exact same* monitor object**! Locking on two different objects (`lockA` vs `lockB`) creates **zero happens-before edge** between Thread A and Thread B — so Thread B has **no visibility guarantee**!',
    answerMarkdown:
      '**Correct Answer: B.** The Monitor Lock Rule establishes happens-before **only on the SAME monitor object**. Synchronizing on `lockA` vs `lockB` creates **no happens-before edge**.',
    options: [
      { id: 'A', text: 'Yes — any synchronized block flushes all monitors globally.' },
      { id: 'B', text: 'No — the Monitor Lock Rule requires both threads to synchronize on the SAME monitor object.' },
      { id: 'C', text: 'Yes, if sharedVar is an int (but not for objects).' },
      { id: 'D', text: 'Only on 64-bit JVMs.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `final Object lockA = new Object();
final Object lockB = new Object();
int sharedVar = 0;

// NO happens-before edge because lockA != lockB!
// Monitor Lock Rule requires BOTH threads to use the EXACT SAME monitor object!
synchronized (lockA) {
    sharedVar = 99;
}
synchronized (lockB) {
    System.out.println(sharedVar); // NO visibility guarantee — might still print 0!
}`,
    rubric: ['Knows Monitor Lock Rule requires same monitor instance'],
    tags: ['MCQ', 'Monitor Lock Rule', 'Trap'],
  }),
  q({
    questionId: 'CON-JMM-013',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What special visibility guarantee does the Java Memory Model give to final fields of an object?',
    hint: 'What if the constructor completes **without leaking `this`** vs **leaking `this` during construction**?',
    mentalModel:
      'Under the JMM, if an object’s **`this` reference does NOT escape during construction**, all **`final` fields** (and objects transitively reachable through them) are **guaranteed to be properly initialized and visible** to any other thread that sees the object reference — **even without `volatile` or `synchronized`**! *(If `this` escapes inside the constructor, that guarantee is broken!)*',
    answerMarkdown:
      '**Correct Answer: B.** As long as `this` does **not escape during construction**, the JMM’s *final-field freeze* guarantees every thread sees the initialized values of `final` fields **even without external synchronization**.',
    options: [
      { id: 'A', text: 'final fields are automatically mutable across threads.' },
      { id: 'B', text: 'If `this` doesn’t escape the constructor, other threads are guaranteed to see initialized final fields without extra synchronization.' },
      { id: 'C', text: 'final fields only guarantee visibility on single-core CPUs.' },
      { id: 'D', text: 'final fields guarantee compound atomicity for mutable lists stored in them.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `final class SafePoint {
    final int x; // JMM "final-field freeze" barrier at constructor exit!
    final int y;

    SafePoint(int x, int y) {
        this.x = x;
        this.y = y;
        // CRITICAL: Do NOT leak "this" here (e.g., no starting threads or registering listeners)!
        // As long as "this" does not escape, ALL threads see (x, y) initialized even without volatile!
    }
}`,
    rubric: ['Understands JMM final-field freeze guarantee and no-escape rule'],
    tags: ['MCQ', 'final', 'Safe Publication'],
  }),
  q({
    questionId: 'CON-JMM-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'On a 32-bit JVM, what can happen when two threads concurrently read and write a plain (non-volatile) 64-bit long or double without synchronization?',
    hint: 'A 32-bit CPU cannot always read/write **64 bits in a single instruction**!',
    mentalModel:
      'The JMM permits non-`volatile` 64-bit **`long` and `double`** reads/writes to be performed as **two separate 32-bit operations** (word tearing!) — so a reader could observe the **high 32 bits from one write and the low 32 bits from another**, creating a bogus value that was *never written*! Declaring the field **`volatile`** (or synchronizing) guarantees atomic 64-bit reads/writes on all JVMs!',
    answerMarkdown:
      '**Correct Answer: C.** Without `volatile` or synchronization, the JMM allows 64-bit `long`/`double` operations to split into **two 32-bit halves** (*word tearing*) on 32-bit JVMs. Marking the field **`volatile`** makes reads/writes atomic.',
    options: [
      { id: 'A', text: 'JVM automatically converts long to BigInteger.' },
      { id: 'B', text: 'It throws ArithmeticException at runtime.' },
      { id: 'C', text: 'Word tearing: a thread may read half of one write and half of another (non-atomic 64-bit access).' },
      { id: 'D', text: 'It is always guaranteed atomic even without volatile.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// On 32-bit JVMs, a plain (non-volatile) 64-bit long/double can split into
// TWO 32-bit operations (word tearing -> reader sees half-old, half-new garbage!).
private long unsafeTimestamp;

// FIX: declaring volatile guarantees atomic 64-bit read/write + visibility on ALL JVMs!
private volatile long safeTimestamp;`,
    rubric: ['Identifies word tearing for non-volatile long/double'],
    tags: ['MCQ', 'Word Tearing', 'volatile'],
  }),
];
