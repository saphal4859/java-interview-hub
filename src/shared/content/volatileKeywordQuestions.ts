import type { Question } from '../types.js';

const TS = '2026-12-29T16:05:00.000Z';
const BATCH = 'CON-VOL-14';
const CONCEPT = 'concurrency.visibility-atomicity.volatile-keyword';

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
    tags: ['Concurrency', 'volatile', 'Visibility'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const VOLATILE_KEYWORD_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-VOL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the volatile keyword in Java, and why is it used in multithreaded programming?',
    hint: 'A lightweight field modifier that guarantees **cross-thread visibility** and **prevents instruction reordering** (via CPU memory barriers) — **WITHOUT locking** and **WITHOUT compound atomicity**!',
    mentalModel:
      'I open with the exact 3-part headline every interviewer loves: **“`volatile` guarantees *(1) Visibility*, *(2) Ordering (prevents reordering)*, and *(3) Atomic single reads/writes (even for 64-bit `long`/`double`)* — all lock-free — *but it does NOT guarantee compound atomicity like `count++`!*”** It tells the JVM and CPU: “Never cache this variable strictly in a thread-local register; always flush writes to Main Memory and read fresh values from Main Memory!” It’s perfect for **status/shutdown flags**, **config snapshots**, and **double-checked locking Singletons**.',
    answerMarkdown: [
      '- **`volatile`** is a field modifier ensuring changes made by one thread are **immediately visible** to all other threads and **prevents unsafe instruction reordering** around that field.',
      '- **What `volatile` guarantees:**',
      '  1. **Visibility:** Reads always see the latest write across CPU caches.',
      '  2. **Ordering:** Inserts memory barriers (happens-before edge).',
      '  3. **Single read/write atomicity:** Including 64-bit `long` and `double` (prevents word tearing).',
      '- **What it does NOT guarantee:** **Compound atomicity** (e.g., `count++`, check-then-act) or mutual exclusion.',
    ].join('\n'),
    codeSnippet: `public class VolatileStopFlagDemo {
    // WITHOUT volatile: Worker's JIT may cache "running" in a register -> infinite loop!
    // WITH volatile: Worker ALWAYS reads fresh value from Main Memory!
    private static volatile boolean running = true;

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            long cycles = 0;
            while (running) {
                cycles++;
            }
            System.out.println("[Worker] Saw running=false! Stopped cleanly after " + cycles + " cycles.");
        }, "worker");

        worker.start();
        Thread.sleep(50);

        System.out.println("[Main] Setting running = false...");
        running = false; // Flushed to Main Memory via Store-Release barrier
        worker.join();
    }
}`,
    rubric: ['States visibility + ordering + no compound atomicity', 'Gives realistic flag example'],
    tags: ['volatile', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-VOL-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does volatile guarantee visibility between multiple threads?',
    hint: 'By emitting **CPU memory barriers (Store-Release on write, Load-Acquire on read)** + **cache-coherency protocol (MESI)** + **forbidding JIT register hoisting**!',
    mentalModel:
      'Under the hood on real hardware (like x86/ARM), `volatile` works through **three coordinated layers**: **(1) Compiler (`javac`/JIT):** Forbids caching the variable in a CPU register or hoisting its read out of a `while` loop. **(2) Memory Barriers (Fences):** Emits a **Store-Release barrier** on every `volatile` write (flushing prior writes out of the core’s store buffer!) and a **Load-Acquire barrier** on every `volatile` read (ensuring fresh reads before subsequent statements!). **(3) Hardware Cache Coherency (e.g., MESI):** When Core 1 writes the cache line, it broadcasts an invalidation signal so Core 2 discards its stale L1 copy and fetches the updated value!',
    answerMarkdown: [
      '1. **Prevents JIT register hoisting:** Compiler must actually read/write the memory location instead of caching it in a thread-local CPU register.',
      '2. **Inserts CPU memory barriers (fences):**',
      '   - **On `volatile` write (Store-Release):** Flushes store buffer so the write (and all prior writes!) become globally visible.',
      '   - **On `volatile` read (Load-Acquire):** Refreshes cache line before executing subsequent reads.',
      '3. **Hardware cache coherency (MESI):** Writing core invalidates the cache line in other CPU cores so their next read fetches the updated value.',
    ].join('\n'),
    codeSnippet: `// x86 conceptual view of what the JVM emits:
class VolatileBarriersDemo {
    private int payload = 0;            // plain field
    private volatile boolean ready = false;

    void publish() {
        payload = 999;                  // Written to core 1 store buffer
        ready = true;                   // [Store-Release barrier / lock addl on x86]
                                        // -> Flushes BOTH payload=999 AND ready=true!
    }

    void consume() {
        if (ready) {                    // [Load-Acquire barrier]
                                        // -> Invalidates stale L1 cache line!
            System.out.println(payload); // Guaranteed to print 999!
        }
    }
}`,
    rubric: ['Explains JIT hoisting prevention, Store-Release/Load-Acquire barriers, and MESI'],
    tags: ['volatile', 'Memory Barriers', 'MESI'],
  }),
  q({
    questionId: 'CON-VOL-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does volatile guarantee atomicity in Java? Why or why not?',
    hint: 'Only for **single reads & writes** (even 64-bit `long`/`double`). **NOT** for **compound operations** like `count++`, `count += 5`, or *check-then-act* (`if (!init) init = true`)!',
    mentalModel:
      'I split the answer cleanly: **“Single read/write? YES. Compound operation? NO!”** Why? Because **`count++` is NOT one operation** — the CPU breaks it into **3 separate steps**: **(1) Read** `count`, **(2) Add `1`**, **(3) Write** `count`. Even if `count` is `volatile`, Thread A and Thread B can **both read `5` at the exact same instant**, both compute `6`, and both write `6` — **silently losing an update!** For atomic counters or compound updates, use **`AtomicInteger`** (lock-free CAS) or **`synchronized` / `Lock`**!',
    answerMarkdown: [
      '- **Single read or write (e.g., `flag = true;`, `long x = ts;`):** **Yes**, atomic (even for 64-bit `long` and `double`).',
      '- **Compound operations (`count++`, `count += 5`, `if (x == null) x = new Foo()`):** **No!**',
      '- **Why `count++` breaks:** It compiles into **3 non-atomic steps**: `READ` → `MODIFY (+1)` → `WRITE`. Two threads can interleave between read and write, overwriting each other’s update.',
      '- **Fixes:** Use **`AtomicInteger.incrementAndGet()`** (single variable) or **`synchronized` / `ReentrantLock`** (multi-variable).',
    ].join('\n'),
    codeSnippet: `public class VolatileAtomicityProof {
    private static volatile int volatileCounter = 0;          // NOT atomic for ++!
    private static final AtomicInteger atomicCounter = new AtomicInteger(0); // Atomic CAS!

    public static void main(String[] args) throws InterruptedException {
        Runnable job = () -> {
            for (int i = 0; i < 10_000; i++) {
                volatileCounter++;             // 3 steps: READ -> +1 -> WRITE (LOST UPDATES!)
                atomicCounter.incrementAndGet(); // 1 atomic CPU CAS instruction!
            }
        };

        Thread t1 = new Thread(job);
        Thread t2 = new Thread(job);
        t1.start(); t2.start();
        t1.join();  t2.join();

        System.out.println("volatileCounter (expected 20000): " + volatileCounter); // e.g., 14327!
        System.out.println("atomicCounter   (expected 20000): " + atomicCounter.get()); // ALWAYS 20000!
    }
}`,
    rubric: ['Distinguishes single read/write vs compound ops', 'Shows volatileCounter++ losing updates vs AtomicInteger'],
    tags: ['volatile', 'Atomicity', 'AtomicInteger'],
  }),
  q({
    questionId: 'CON-VOL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between volatile and synchronized?',
    hint: 'Compare **Visibility**, **Atomicity**, **Ordering**, **Blocking/Locks**, **Scope (fields vs blocks/methods)**, and **Performance**!',
    mentalModel:
      'Think of **`volatile`** as a **lightweight visibility glass window** (lock-free, non-blocking, applies strictly to **fields**, guarantees visibility + ordering + single read/write atomicity) and **`synchronized`** as a **heavy-duty vault door** (acquires an intrinsic monitor lock, blocks contending threads in `BLOCKED`, applies to **methods/blocks**, guarantees visibility + ordering + **full compound atomicity & mutual exclusion**)!',
    answerMarkdown: [
      '| Aspect | `volatile` | `synchronized` |',
      '|---|---|---|',
      '| **Visibility** | **Yes** | **Yes** |',
      '| **Ordering (no unsafe reorder)** | **Yes** | **Yes** |',
      '| **Compound atomicity (`count++`)** | **No** | **Yes** |',
      '| **Mutual exclusion / Locking** | **No** (lock-free) | **Yes** (blocking monitor lock) |',
      '| **Can block threads?** | **No** (never causes deadlocks) | **Yes** (`BLOCKED`, deadlock possible) |',
      '| **Where allowed?** | **Fields only** (instance/static) | **Methods and blocks** |',
      '| **Performance** | Very fast (memory barrier only) | Heavier under high contention |',
    ].join('\n'),
    codeSnippet: `class BankFlagExample {
    // 1. volatile -> ideal for a single independent status flag (lock-free!)
    private volatile boolean marketOpen = true;

    // 2. synchronized -> REQUIRED for compound multi-field transfer (atomicity + lock!)
    private int checking = 1000;
    private int savings  = 2000;

    public synchronized void transfer(int amount) {
        if (checking >= amount) {
            checking -= amount; // Must execute atomically with savings += amount!
            savings  += amount;
        }
    }
}`,
    rubric: ['Covers visibility, atomicity, locking, scope, and deadlock risk'],
    tags: ['volatile', 'synchronized', 'Comparison'],
  }),
  q({
    questionId: 'CON-VOL-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does volatile establish a happens-before relationship between threads?',
    hint: '**JMM Volatile Variable Rule:** Every **write** to a `volatile` field **happens-before** every subsequent **read** of that **exact same** `volatile` field — carrying all **prior writes** with it (**piggybacking**)!',
    mentalModel:
      'Under the JMM’s **Volatile Variable Rule**, a write to a `volatile` variable `v` **happens-before** every subsequent read of that **exact same `v`**! Combined with **Program Order** and **Transitivity**, this gives you the powerful **piggybacking** effect: *anything* Thread A wrote **before** `v = true` (even plain, non-`volatile` fields!) is **guaranteed visible** to Thread B **after** Thread B reads `v == true`!',
    answerMarkdown: [
      '- **Volatile Variable Rule:** A write to `volatile v` **happens-before** every subsequent read of that **same** `volatile v`.',
      '- **Chained with Transitivity:**',
      '  1. `Thread A writes x` → `Thread A writes v = true` *(Program Order)*',
      '  2. `Thread A writes v = true` → `Thread B reads v == true` *(Volatile Rule)*',
      '  3. `Thread B reads v == true` → `Thread B reads x` *(Program Order)*',
      '  4. **Therefore:** `Thread A writes x` → `Thread B reads x` *(Transitivity!)*',
    ].join('\n'),
    codeSnippet: `class MessageEnvelope {
    private String body = "";                // Plain (non-volatile)
    private volatile boolean ready = false;  // Establishes happens-before edge!

    void send(String msg) {
        body = msg;     // (1) Happens-before (2) [Program Order]
        ready = true;   // (2) Store-Release!
    }

    String receive() {
        while (!ready) { /* wait */ } // (3) Load-Acquire sees true! (2) hb (3) [Volatile Rule]
        return body;                  // (4) GUARANTEED to see msg! [Transitivity]
    }
}`,
    rubric: ['States Volatile Variable Rule accurately', 'Traces Program Order + Volatile Rule + Transitivity'],
    tags: ['volatile', 'Happens-Before', 'JMM'],
  }),
  q({
    questionId: 'CON-VOL-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we use volatile with instance variables, static variables, and local variables?',
    hint: '**Instance variables: YES.** **Static variables: YES.** **Local variables: NO (compile-time error!)** — local variables live privately on each thread’s own JVM Stack!',
    mentalModel:
      'I answer cleanly with **why**: **(1) Instance variables: YES** (stored on the shared Heap — multiple threads can access the same object). **(2) Static variables: YES** (shared across the entire JVM/class). **(3) Local variables: NO — compile-time error (`modifier volatile not allowed here`)!** Why? Because every thread has its own **private JVM Stack**, so local variables can *never* be shared between two threads — making `volatile` on a local variable completely meaningless!',
    answerMarkdown: [
      '- **Instance variables:** **Yes** (shared on Heap).',
      '- **Static variables:** **Yes** (shared class-level state).',
      '- **Local variables / method parameters:** **No — compile-time error** (each thread has a private JVM Stack; locals are never shared across threads).',
      '- **Also cannot combine `volatile` with `final`** (compile-time error — `volatile` implies mutable, `final` implies immutable reference).',
    ].join('\n'),
    codeSnippet: `class VolatileScopeDemo {
    // 1. Instance variable (shared on Heap) -> OK!
    private volatile int instanceFlag = 0;

    // 2. Static variable (shared per Class) -> OK!
    private static volatile boolean globalStop = false;

    public void process(int param) {
        // 3. Local variable (private to this thread's Stack) -> COMPILE ERROR!
        // volatile int localCounter = 0;
        // Error: modifier volatile not allowed here

        // 4. Combining volatile + final -> COMPILE ERROR!
        // private volatile final int MAX = 10;
        // Error: illegal combination of modifiers: final and volatile

        int localCounter = param; // Safe: no other thread can ever see this stack frame!
        if (!globalStop) {
            instanceFlag = localCounter;
        }
    }
}`,
    rubric: ['Correctly answers Yes/Yes/No', 'Explains private Stack and volatile+final compile error'],
    tags: ['volatile', 'Scope', 'Syntax'],
  }),
  q({
    questionId: 'CON-VOL-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When should you use volatile instead of synchronized in Java?',
    hint: 'Only when **BOTH** conditions hold: **(1)** Writes do **NOT depend on the current value** (single writer, or independent value assignment), AND **(2)** the variable **does NOT participate in an invariant with other variables**!',
    mentalModel:
      'I recite Brian Goetz’s classic **2-condition rule** from *Java Concurrency in Practice* — interviewers love hearing this exact checklist: use **`volatile`** *only* when **(1)** writes to the variable **do NOT depend on its current value** (no `count++`, no toggle `flag = !flag` — unless strictly **one single writer thread**!), AND **(2)** the variable **does NOT participate in a compound invariant with other state variables** (like `low <= high`!). Classic perfect fits: **shutdown flags**, **config reference swaps (immutable snapshot object!)**, and **Double-Checked Locking Singletons**!',
    answerMarkdown: [
      'Use **`volatile`** instead of `synchronized` **only when ALL of these hold**:',
      '1. **Writes don’t depend on the current value** (or strictly **one writer** updates it).',
      '2. **No multi-variable invariant** (e.g., `lowerBound <= upperBound` requires a lock!).',
      '3. **No blocking/waiting** (`wait()`/`notify()`) is needed.',
      '- **Ideal real-world uses:**',
      '  - Lifecycle/stop flags (`volatile boolean shutdownRequested`).',
      '  - **Immutable config snapshot swap** (`volatile AppConfig currentConfig = newConfig;`).',
      '  - **Double-Checked Locking Singleton** (`private static volatile MySingleton instance;`).',
    ].join('\n'),
    codeSnippet: `// IDEAL volatile use case: Hot-reloading an IMMUTABLE configuration snapshot!
record AppConfig(int maxRetries, int timeoutMs) {} // Immutable Java record!

class ConfigService {
    // 1 writer (refresh job) swaps the entire immutable snapshot;
    // 10,000 reader threads read it LOCK-FREE at nanosecond speed!
    private volatile AppConfig current = new AppConfig(3, 1000);

    public AppConfig getConfig() {
        return current; // Single volatile read — zero locks, always consistent snapshot!
    }

    public void reload(AppConfig newConfig) {
        current = newConfig; // Atomic reference swap!
    }
}`,
    rubric: ['States independent-write / single-writer + no multi-variable invariant rule', 'Gives immutable snapshot swap example'],
    tags: ['volatile', 'Design', 'Best Practice'],
  }),
  q({
    questionId: 'CON-VOL-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A continuously checks a shared boolean flag, while Thread B updates it to false. Why might Thread A never see the updated value, and how would volatile solve this?',
    hint: '**Why:** **CPU cache/store buffer + JIT loop hoisting** (`while (flag)` hoisted to `if (flag) while (true)`!). **Fix:** mark **`volatile boolean flag`**!',
    mentalModel:
      'There are **two culprits working together**: **(1) Hardware:** Thread B writes `flag = false` into Core 2’s L1 cache/store buffer, while Thread A keeps reading `true` from Core 1’s cache. **(2) JIT Compiler:** Because `flag` is not `volatile` and Thread A never writes to it inside the loop, HotSpot’s JIT optimizer legally **hoists the read out of the loop**, turning `while (flag) {}` into **`if (flag) { while (true) {} }`** — an actual permanent infinite loop! Marking **`volatile boolean flag`** immediately disables JIT hoisting and inserts the Store-Release / Load-Acquire barriers so Thread A sees `false` promptly!',
    answerMarkdown: [
      '**Why Thread A never sees `false`:**',
      '1. **CPU caching:** Thread B’s write stays in its core’s cache/store buffer; Thread A reads a stale cached copy.',
      '2. **JIT hoisting:** HotSpot may optimize `while (flag) {}` into `if (flag) while (true) {}` because it assumes no other thread mutates a non-`volatile` variable.',
      '**How `volatile` solves it:**',
      '- Forbids JIT hoisting of `flag`.',
      '- Emits a memory barrier so Thread B’s write flushes to Main Memory and Thread A’s next loop iteration reads the fresh `false`!',
    ].join('\n'),
    codeSnippet: `// WITHOUT volatile: HotSpot JIT sees Thread A never writes 'running' inside the loop
// Source code:     while (running) { count++; }
// JIT-optimized:   if (running) { while (true) { count++; } }  <-- INFINITE LOOP!

// WITH volatile: JIT hoisting is FORBIDDEN + CPU memory barriers guarantee fresh reads!
private volatile boolean running = true;

// Thread A:
while (running) {
    count++;
}
System.out.println("Exited cleanly!"); // Reached immediately after Thread B writes false!

// Thread B:
running = false; // Store-Release flushes update to Main Memory`,
    rubric: ['Identifies CPU caching and JIT hoisting', 'Explains volatile barrier fix'],
    tags: ['Scenario', 'volatile', 'JIT Hoisting'],
  }),
  q({
    questionId: 'CON-VOL-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Two threads execute count++ on a shared volatile int variable. Is the final count guaranteed to be correct? Explain why.',
    hint: '**No!** `count++` is **3 separate steps (`READ → ADD 1 → WRITE`)**. `volatile` gives visibility, **NOT compound atomicity** — use **`AtomicInteger.incrementAndGet()`**!',
    mentalModel:
      '**No — the final count will almost certainly be LESS than expected (lost updates)!** Even though `volatile` guarantees both threads see the latest value *at the moment they read*, `count++` is still **3 separate bytecode/CPU steps**: **(1) Read `count`**, **(2) Add `1`**, **(3) Write `count`**. If Thread A and Thread B both read `10` at the same time, both add `1` (`11`), and both write `11` — **two increments occurred, yet `count` only went from `10` to `11`!** Fix it with **`AtomicInteger.incrementAndGet()`** (lock-free CAS) or **`synchronized`**.',
    answerMarkdown: [
      '- **No — NOT guaranteed correct** (almost always smaller than `2 × N` under contention).',
      '- **Why:** `count++` is a **read-modify-write** sequence (`READ → +1 → WRITE`). Two threads can read the same value, increment locally, and overwrite each other (**lost update**).',
      '- **Fix:** Replace `volatile int` with **`AtomicInteger`** (`incrementAndGet()`) or guard `count++` inside **`synchronized`**.',
    ].join('\n'),
    codeSnippet: `// Step-by-step trace of a LOST UPDATE on volatile int count = 10:
// t=1  Thread A: READ count  -> gets 10 (fresh volatile read)
// t=2  Thread B: READ count  -> gets 10 (A hasn't written yet!)
// t=3  Thread A: ADD 1 (=11) -> WRITE 11
// t=4  Thread B: ADD 1 (=11) -> WRITE 11  <-- Thread A's +1 is LOST!
// Result: count is 11 instead of 12!

// FIX 1: AtomicInteger (lock-free hardware CAS)
AtomicInteger count = new AtomicInteger(10);
int afterA = count.incrementAndGet(); // Atomic! 10 -> 11
int afterB = count.incrementAndGet(); // Atomic! 11 -> 12 (guaranteed!)

// FIX 2: synchronized (intrinsic monitor lock)
synchronized (lock) {
    plainCount++; // Mutual exclusion prevents interleaving
}`,
    rubric: ['Answers No with step-by-step lost-update trace', 'Recommends AtomicInteger or synchronized'],
    tags: ['Scenario', 'volatile', 'Lost Update'],
  }),
  q({
    questionId: 'CON-VOL-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You have a shared variable that is read frequently by multiple threads but updated occasionally by one thread. Would you use volatile or synchronized, and why?',
    hint: '**`volatile`!** **One writer + many readers** with independent writes is the **#1 textbook use case** for `volatile` (lock-free, zero contention, maximum read throughput)! *(Only add `synchronized` if updates are compound or span multiple related fields!)*',
    mentalModel:
      'For **many readers + occasional single writer** (like a feature flag, cache-version number, or immutable configuration object), **`volatile` is the clear winner**! Readers never block, never contend for a monitor lock, and pay only a tiny memory-barrier cost (virtually free on x86!). **Caveat I always add:** if the writer updates **multiple correlated variables** that must stay consistent together, wrap them in a **single immutable object/record** and swap that **`volatile` reference** atomically — *still* lock-free!',
    answerMarkdown: [
      '- **Choose `volatile`** (assuming the write is an independent replacement, not a compound read-modify-write).',
      '- **Why:**',
      '  1. **Lock-free reads:** Zero thread blocking or monitor contention across thousands of concurrent readers.',
      '  2. **Single writer:** No write-write race condition exists.',
      '  3. **Immediate visibility:** Readers quickly observe the occasional update.',
      '- **If multiple fields must update together:** Put them in an **immutable `record`** and hold it in a **`volatile` reference** (atomic snapshot swap!).',
      '- **When to choose `synchronized` instead:** If the update depends on the previous value or spans multiple mutable fields without an immutable wrapper.',
    ].join('\n'),
    codeSnippet: `// Single writer, 1000s of concurrent readers -> volatile is lock-free & blazing fast!
class FeatureFlagHolder {
    // Independent replacement by 1 admin thread; read 100k times/sec by worker threads
    private volatile boolean newCheckoutEnabled = false;

    public boolean isEnabled() {
        return newCheckoutEnabled; // Single volatile read — zero locks, zero contention!
    }

    public void setEnabled(boolean enabled) {
        this.newCheckoutEnabled = enabled; // Flushed to Main Memory via Store-Release
    }
}

// Bonus: if multiple fields must update TOGETHER, swap an immutable record:
// record Flags(boolean checkout, boolean promoBanner) {}
// private volatile Flags current = new Flags(false, false);`,
    rubric: ['Picks volatile for single-writer/many-reader', 'Mentions immutable record swap for multi-field updates'],
    tags: ['Scenario', 'volatile', 'Performance'],
  }),
  q({
    questionId: 'CON-VOL-011',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In a Double-Checked Locking (DCL) Singleton in Java, why MUST the static instance field be declared volatile?',
    hint: 'Think about the **3 steps** of `instance = new Singleton();` and **instruction reordering**!',
    mentalModel:
      'Classic senior Java interview question! `instance = new Singleton();` compiles into **3 steps**: **(1)** Allocate memory, **(2)** Invoke constructor, **(3)** Assign reference to `instance`. Without `volatile`, the JIT/CPU can reorder steps **(2) and (3)** — so Thread B hits the outer `if (instance == null)` check (outside `synchronized`!), sees a **non-null reference**, and returns a **half-constructed Singleton object**! Adding `volatile` inserts a memory barrier forbidding that reordering!',
    answerMarkdown:
      '**Correct Answer: B.** Without `volatile`, the JVM/CPU can reorder *assigning the reference* before *running the constructor*, letting another thread observe a **non-null, partially constructed Singleton** on the outer null check.',
    options: [
      { id: 'A', text: 'To allow multiple threads to create separate Singleton instances.' },
      { id: 'B', text: 'To prevent instruction reordering from exposing a partially constructed object to another thread.' },
      { id: 'C', text: 'To make synchronized blocks execute faster.' },
      { id: 'D', text: 'Because static fields cannot be used in synchronized blocks without volatile.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `class Singleton {
    private static volatile Singleton instance; // MUST be volatile!
    private Singleton() {}
    public static Singleton getInstance() {
        if (instance == null) {
            synchronized (Singleton.class) {
                if (instance == null) instance = new Singleton();
            }
        }
        return instance;
    }
}`,
    rubric: ['Explains DCL instruction reordering hazard'],
    tags: ['MCQ', 'volatile', 'Singleton', 'DCL'],
  }),
  q({
    questionId: 'CON-VOL-012',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'You declare private volatile int[] scores = new int[5];. Does volatile guarantee cross-thread visibility when Thread A updates scores[0] = 99;?',
    hint: 'What does `volatile` actually apply to: the **array reference** or the **elements inside the array**?',
    mentalModel:
      'Super tricky interview gotcha! **`volatile` applies ONLY to the `scores` reference itself** (i.e., `scores = new int[10]`), **NOT to individual array elements** like `scores[0] = 99`! If you need volatile element semantics on an array, use **`AtomicIntegerArray`** (or `AtomicReferenceArray`)!',
    answerMarkdown:
      '**Correct Answer: B.** `volatile` on an array field makes only reads/writes of the **array reference** volatile — **not** reads/writes of individual elements (`scores[0]`). Use **`AtomicIntegerArray`** for volatile array elements.',
    options: [
      { id: 'A', text: 'Yes — every element read/write inside scores is automatically volatile.' },
      { id: 'B', text: 'No — only reassigning the scores reference is volatile; element writes are plain writes.' },
      { id: 'C', text: 'Yes, but only for index 0.' },
      { id: 'D', text: 'Java forbids declaring arrays as volatile.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// TRAP: volatile on an array protects ONLY the reference, NOT its elements!
volatile int[] scores = new int[5];
scores = new int[10]; // VOLATILE write (reference itself changed)
scores[0] = 99;       // PLAIN write! NO visibility guarantee to other threads!

// FIX: use AtomicIntegerArray for volatile/atomic element reads & writes:
AtomicIntegerArray atomicScores = new AtomicIntegerArray(5);
atomicScores.set(0, 99);                 // Guaranteed volatile write!
int seen = atomicScores.get(0);          // Guaranteed volatile read -> 99!
atomicScores.compareAndSet(0, 99, 100);  // Even supports lock-free CAS per element!`,
    rubric: ['Distinguishes volatile array reference vs non-volatile elements'],
    tags: ['MCQ', 'volatile', 'Arrays', 'Trap'],
  }),
  q({
    questionId: 'CON-VOL-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you declare a field as private volatile final int MAX = 10; in Java?',
    hint: 'Can a **`final`** field ever change after initialization?',
    mentalModel:
      'Illegal combination! **`volatile`** tells the JVM a field’s value **may change across threads** and must never be cached, whereas **`final`** guarantees it **can never be reassigned**! The Java compiler rejects `volatile final` with a **compile-time error**.',
    answerMarkdown:
      '**Correct Answer: C.** Combining `volatile` and `final` is a **compile-time error** (`illegal combination of modifiers: final and volatile`).',
    options: [
      { id: 'A', text: 'It compiles and makes the field both immutable and thread-safe.' },
      { id: 'B', text: 'It throws IllegalStateException at runtime.' },
      { id: 'C', text: 'Compile-time error: illegal combination of modifiers final and volatile.' },
      { id: 'D', text: 'volatile is silently ignored by javac.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `class VolatileFinalDemo {
    // COMPILE ERROR: illegal combination of modifiers: final and volatile
    // private volatile final int MAX_RETRIES = 10;

    // Correct: final fields are already guaranteed safely published
    // to all threads once the constructor finishes (JMM final-field freeze rule)!
    private final int MAX_RETRIES = 10;

    // Mutable across threads? Use volatile (NOT final):
    private volatile int dynamicRetries = 10;
}`,
    rubric: ['Knows volatile and final cannot be combined'],
    tags: ['MCQ', 'volatile', 'final'],
  }),
  q({
    questionId: 'CON-VOL-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'If you declare private volatile List<String> items = new ArrayList<>();, does calling items.add("hello") become thread-safe?',
    hint: 'Does `volatile` protect **internal mutations** of a mutable object?',
    mentalModel:
      '**No!** `volatile` only ensures visibility when **reassigning the `items` reference** (`items = newList`)! Calling `items.add("hello")` mutates the internal `elementData[]` array and `size` field of `ArrayList` with **zero synchronization** — still completely unsafe and prone to race conditions and `ArrayIndexOutOfBoundsException`!',
    answerMarkdown:
      '**Correct Answer: B.** `volatile` protects **only the reference variable**, not mutations inside the referenced `ArrayList`. Use **`CopyOnWriteArrayList`**, `Collections.synchronizedList(...)`, or swap an **immutable `List.copyOf(...)`** snapshot.',
    options: [
      { id: 'A', text: 'Yes — volatile makes all methods on the referenced object thread-safe.' },
      { id: 'B', text: 'No — items.add() still mutates the ArrayList unsafely; only reference reassignment is volatile.' },
      { id: 'C', text: 'Yes, for add() but not for remove().' },
      { id: 'D', text: 'It throws UnsupportedOperationException at runtime.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// UNSAFE: volatile protects ONLY the 'items' reference, NOT ArrayList internals!
volatile List<String> items = new ArrayList<>();
items.add("hello"); // RACE CONDITION on elementData[] and size! Can lose items or throw!

// SAFE Option 1: CopyOnWriteArrayList (thread-safe, great for read-heavy lists)
List<String> safeList = new CopyOnWriteArrayList<>();
safeList.add("hello"); // Copies array under lock; readers are lock-free!

// SAFE Option 2: Swap an immutable snapshot reference atomically
volatile List<String> snapshot = List.of("a", "b");
snapshot = List.of("a", "b", "c"); // Atomic volatile reference swap — safe!`,
    rubric: ['Understands volatile does not synchronize mutable object internals'],
    tags: ['MCQ', 'volatile', 'Mutable Objects', 'Trap'],
  }),
];
