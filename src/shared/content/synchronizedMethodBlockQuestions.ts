import type { Question } from '../types.js';

const TS = '2026-12-29T16:25:00.000Z';
const BATCH = 'CON-SYN-19';
const CONCEPT = 'concurrency.synchronized-monitors.synchronized-method-vs-synchronized-block';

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
    tags: ['Concurrency', 'synchronized', 'Monitor Lock'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SYNCHRONIZED_METHOD_BLOCK_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-SYN-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the synchronized keyword in Java, and why is it used?',
    hint: 'Java’s built-in **intrinsic monitor lock** providing all **3 concurrency pillars**: **(1) Mutual Exclusion (Atomicity)**, **(2) Memory Visibility (happens-before)**, and **(3) Ordering**!',
    mentalModel:
      'Think of **`synchronized`** as a **one-person-at-a-time lock on a room (an object’s monitor)**! Only **one thread** can hold that monitor at any moment; everyone else waits politely in **`BLOCKED`** outside the door. And it solves **all three pillars of thread safety at once**: **(1) Atomicity / Mutual Exclusion** (no race conditions or lost updates inside critical sections), **(2) Memory Visibility** (JMM Monitor Lock Rule flushes all writes on unlock and refreshes on lock!), and **(3) Ordering** (prevents unsafe reordering across the lock boundary).',
    answerMarkdown: [
      '- **`synchronized`** is Java’s built-in locking keyword backed by every object’s **intrinsic monitor lock**.',
      '- **Guarantees all 3 concurrency pillars:**',
      '  1. **Mutual Exclusion (Atomicity):** Only one thread executes the protected critical section at a time.',
      '  2. **Visibility:** Unlock **happens-before** the next lock on the same monitor (flushes/refreshes caches).',
      '  3. **Ordering:** Prevents unsafe compiler/CPU reordering across monitor boundaries.',
      '- **Reentrancy:** A thread already holding a monitor can re-enter it without deadlocking itself.',
    ].join('\n'),
    codeSnippet: `class SafeCounter {
    private int count = 0;

    // WITHOUT synchronized: 2 threads x 10,000 increments lose updates (~13,000 - 17,000)!
    public void incrementUnsafe() {
        count++; // Actually 3 steps: read count -> add 1 -> write count (interleaves!)
    }

    // WITH synchronized: mutual exclusion + JMM visibility -> ALWAYS exactly 20,000!
    public synchronized void incrementSafe() {
        count++;
    }

    public synchronized int getCount() {
        return count;
    }
}`,
    rubric: ['Covers mutual exclusion, visibility, ordering, and reentrancy'],
    tags: ['synchronized', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-SYN-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a synchronized method and a synchronized block?',
    hint: 'Compare **Scope**, **Lock object choice**, **Contention/Performance**, **Bytecode (`ACC_SYNCHRONIZED` vs `monitorenter`/`monitorexit`)**, and **Encapsulation (private lock!)**!',
    mentalModel:
      'I always contrast them across **4 sharp points**: **(1) Scope:** A `synchronized` method locks **the entire method**; a `synchronized` block locks **only the critical lines**! **(2) Lock object:** A `synchronized` method forces you to lock on **`this`** (or **`MyClass.class`** for static), exposing your lock to outside code; a `synchronized` block lets you lock on a **`private final Object lock = new Object();`** — better encapsulation AND allows **separate locks for independent fields**! **(3) Performance:** Smaller critical section = much less lock contention. **(4) Bytecode:** Method uses the `ACC_SYNCHRONIZED` flag; block uses explicit `monitorenter` / `monitorexit` instructions!',
    answerMarkdown: [
      '| Aspect | `synchronized` Method | `synchronized` Block |',
      '|---|---|---|',
      '| **Scope** | Entire method body | Only the critical section (`{ ... }`) |',
      '| **Lock object** | Fixed (`this` or `ClassName.class`) | **Any object** (best: `private final Object lock`) |',
      '| **Lock contention** | Higher (holds lock during non-shared work too) | **Lower** (fine-grained locking) |',
      '| **Multiple independent locks?** | No (all instance methods share `this`) | **Yes** (`readLock` / `balanceLock` / `auditLock`) |',
      '| **Bytecode mechanism** | `ACC_SYNCHRONIZED` method flag | `monitorenter` / `monitorexit` opcodes |',
      '| **Encapsulation** | Lower (external code can also lock on `this`) | **Higher** (private lock unreachable externally) |',
    ].join('\n'),
    codeSnippet: `class OrderService {
    // Best practice: private final lock object (cannot be hijacked externally!)
    private final Object stockLock = new Object();
    private final Object auditLock = new Object();
    private int stock = 100;
    private final List<String> auditLog = new ArrayList<>();

    // Synchronized block: locks ONLY the 2 lines mutating "stock" (NOT slow validation/HTTP!)
    public void reserve(String orderId, int qty) {
        validateRequest(orderId, qty); // Runs OUTSIDE lock (parallel across all threads!)

        synchronized (stockLock) {
            if (stock >= qty) stock -= qty; // Tiny critical section -> minimal contention!
        }

        synchronized (auditLock) {          // Independent lock -> doesn't block stock updates!
            auditLog.add("Reserved " + qty + " for " + orderId);
        }
    }

    private void validateRequest(String id, int qty) {}
}`,
    rubric: ['Compares scope, lock object, contention, encapsulation, and bytecode'],
    tags: ['synchronized', 'Comparison', 'Fine-Grained Locking'],
  }),
  q({
    questionId: 'CON-SYN-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does synchronization work internally in Java?',
    hint: 'Every Java object header (**`Mark Word`**) tracks its intrinsic **monitor lock**! Bytecode uses **`monitorenter`/`monitorexit`** (blocks) or **`ACC_SYNCHRONIZED`** (methods) — and HotSpot optimizes from **thin/lightweight locks → inflated OS monitors**!',
    mentalModel:
      'Under the hood in HotSpot, every Java object has an **object header** containing a **`Mark Word`** (storing hash code, GC age, and lock state!). When a thread enters a `synchronized` block (`monitorenter`) or method (`ACC_SYNCHRONIZED`), the JVM acquires that object’s **intrinsic monitor** (`ObjectMonitor` C++ struct in HotSpot when contended), maintaining an **owner pointer**, a **reentrancy hold count**, an **Entry Set** (threads in `BLOCKED`), and a **Wait Set** (threads in `WAITING` via `wait()`). HotSpot also optimizes uncontended locks using **fast CAS-based lightweight/thin locks** before inflating to heavy OS mutexes under contention!',
    answerMarkdown: [
      '1. **Bytecode level:**',
      '   - `synchronized` block → **`monitorenter`** at start, **`monitorexit`** at normal *and* exception exit.',
      '   - `synchronized` method → **`ACC_SYNCHRONIZED`** flag in method metadata (JVM acquires/releases monitor on call/return).',
      '2. **Object Header (`Mark Word`):** Stores lock state, pointing to either a stack lock record (lightweight/thin lock via CAS) or an **`ObjectMonitor`** (inflated OS mutex under contention).',
      '3. **`ObjectMonitor` queues:**',
      '   - **Owner + recursion count** (supports reentrancy).',
      '   - **Entry Set** (`BLOCKED` threads waiting to enter).',
      '   - **Wait Set** (`WAITING` threads parked by `obj.wait()`).',
      '4. **Memory visibility:** Emit acquire/release barriers satisfying the JMM Monitor Lock Rule.',
    ].join('\n'),
    codeSnippet: `// Running "javap -c -v" shows the exact bytecode difference:
//
// 1. synchronized block:
//      monitorenter          // Acquire monitor on lock object
//      ... critical section ...
//      monitorexit           // Normal exit release
//      ... (exception table jumps here on ANY throw!) ...
//      monitorexit           // Guaranteed exception-path release!
//      athrow
//
// 2. synchronized method:
//      flags: (0x0021) ACC_PUBLIC, ACC_SYNCHRONIZED  // No explicit monitorenter/exit opcodes!`,
    rubric: ['Explains Mark Word, monitorenter/monitorexit, ACC_SYNCHRONIZED, and Entry/Wait sets'],
    tags: ['synchronized', 'Internals', 'Bytecode', 'Mark Word'],
  }),
  q({
    questionId: 'CON-SYN-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What object lock does a synchronized instance method acquire?',
    hint: 'It acquires the intrinsic monitor lock of **`this`** — the **current object instance** on which the method was invoked!',
    mentalModel:
      'Every non-static (instance) `synchronized` method acquires the intrinsic monitor lock of **`this`** — the specific object instance the method is called on! That means `public synchronized void deposit()` is **100% equivalent** to wrapping the entire body in **`synchronized (this) { ... }`**!',
    answerMarkdown: [
      '- It acquires the intrinsic monitor lock on **`this`** (the current object instance).',
      '- `public synchronized void foo() { ... }` behaves identically to:',
      '  ```java',
      '  public void foo() {',
      '      synchronized (this) { ... }',
      '  }',
      '  ```',
      '- **Implication:** Two calls on the **same instance** contend; two calls on **different instances** run in parallel!',
    ].join('\n'),
    codeSnippet: `class BankAccount {
    private int balance = 0;

    // Locks on "this" (the specific BankAccount instance!)
    public synchronized void deposit(int amt) {
        balance += amt;
    }

    // 100% equivalent:
    public void depositExplicit(int amt) {
        synchronized (this) {
            balance += amt;
        }
    }
}`,
    rubric: ['Identifies "this" monitor lock and equivalence to synchronized(this)'],
    tags: ['synchronized', 'Instance Lock'],
  }),
  q({
    questionId: 'CON-SYN-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a synchronized instance method and a synchronized static method?',
    hint: '**Instance method** locks **`this`** (one lock **per object**). **Static method** locks **`ClassName.class`** (one lock **per Class across the whole JVM**)! They are **DIFFERENT locks** and **do NOT block each other!**',
    mentalModel:
      'The #1 interview trap here is assuming they block each other — **they do NOT!** A **`synchronized` instance method** locks on **`this`** (the specific object instance). A **`synchronized static` method** locks on the **`ClassName.class` object** (the single Class-level monitor shared across *all* instances!). Because `this` and `ClassName.class` are **two completely separate objects**, Thread A executing a `synchronized static` method and Thread B executing a `synchronized` instance method on that same class **run completely simultaneously!**',
    answerMarkdown: [
      '| Aspect | `synchronized` Instance Method | `synchronized static` Method |',
      '|---|---|---|',
      '| **Lock acquired** | **`this`** (object instance) | **`ClassName.class`** (Class object) |',
      '| **Scope of locking** | Per instance (separate objects don’t block) | Per class (blocks across **all** instances!) |',
      '| **Equivalent block** | `synchronized (this) { ... }` | `synchronized (MyClass.class) { ... }` |',
      '| **Block each other?** | **NO** — `this` and `MyClass.class` are **different monitors**! |',
    ].join('\n'),
    codeSnippet: `class CounterService {
    private static int globalCount = 0;
    private int localCount = 0;

    // Acquires monitor on CounterService.class (1 lock for the entire class!)
    public static synchronized void incGlobal() {
        globalCount++;
    }

    // Acquires monitor on "this" (1 lock per CounterService instance!)
    public synchronized void incLocal() {
        localCount++;
    }
    // incGlobal() and incLocal() acquire DIFFERENT locks -> CAN RUN SIMULTANEOUSLY!
}`,
    rubric: ['Contrasts "this" vs ClassName.class and confirms they do NOT block each other'],
    tags: ['synchronized', 'Static Lock', 'Comparison'],
  }),
  q({
    questionId: 'CON-SYN-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we synchronize only a specific portion of a method? Why would we do that?',
    hint: '**Yes — using a `synchronized (lock) { ... }` block!** Shrinks the critical section to **only the shared-state lines**, dramatically **reducing lock contention** and **boosting throughput**!',
    mentalModel:
      '**Yes — always prefer shrinking your lock scope with a `synchronized (lock)` block!** Imagine a method that parses JSON (10ms), calls a payment API (200ms), and updates a tiny in-memory counter (0.001ms). If you synchronize the *whole method*, every single user thread waits **210ms single-file**! If you wrap **only the 0.001ms counter update** inside `synchronized (lock)`, the 210ms of parsing and HTTP calls run **fully in parallel across all threads** — boosting throughput by **orders of magnitude**!',
    answerMarkdown: [
      '- **Yes**, using a **`synchronized (lockObject) { ... }`** block.',
      '- **Why do it:**',
      '  1. **Lower lock contention & higher throughput:** Non-shared work (parsing, validation, logging, I/O) runs in parallel.',
      '  2. **Private lock object:** Lets you lock on a `private final Object lock` instead of exposing `this`.',
      '  3. **Multiple independent locks:** Different fields in the same class can use separate locks.',
      '  4. **Lower deadlock risk:** Shorter hold duration means fewer overlapping lock acquisitions.',
    ].join('\n'),
    codeSnippet: `class ReportGenerator {
    private final Object cacheLock = new Object();
    private final Map<String, String> cache = new HashMap<>();

    public String getReport(String id) {
        // 1. Expensive I/O / computation runs OUTSIDE the lock (100% parallel!):
        String computed = buildExpensiveReport(id);

        // 2. Lock held ONLY for the ~50ns Map update!
        synchronized (cacheLock) {
            cache.putIfAbsent(id, computed);
            return cache.get(id);
        }
    }

    private String buildExpensiveReport(String id) { return "Report-" + id; }
}`,
    rubric: ['Explains synchronized block benefits for contention, privacy, and throughput'],
    tags: ['synchronized', 'Fine-Grained Locking', 'Performance'],
  }),
  q({
    questionId: 'CON-SYN-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can two threads execute two different synchronized methods of the same object simultaneously?',
    hint: '**No!** Both `synchronized` instance methods acquire the **exact same `this` monitor lock** — the second thread waits in **`BLOCKED`**! *(Unless one is `static synchronized` or uses a separate lock!)*',
    mentalModel:
      '**No — they CANNOT execute simultaneously!** Every non-static `synchronized` method on an object acquires **that object’s single intrinsic monitor lock (`this`)**. Even though Thread A calls `method1()` and Thread B calls `method2()`, both need the **same key (`this`)** — so Thread B waits in **`BLOCKED`** until Thread A exits `method1()`! *(Quick contrast: a **non-synchronized** `method3()` or a **`static synchronized`** `method4()` does NOT need `this`, so those CAN execute simultaneously!)*',
    answerMarkdown: [
      '- **No** — if both are non-static `synchronized` methods on the **same object instance**, they share the **same monitor lock (`this`)**.',
      '- Thread B enters **`BLOCKED`** until Thread A finishes `method1()` and releases `this`.',
      '- **Exceptions that CAN run simultaneously with `method1()`:**',
      '  - A **non-synchronized** method on the same object.',
      '  - A **`static synchronized`** method (locks on `ClassName.class`, a different monitor!).',
      '  - A synchronized method using a **different `private final Object` lock** inside a synchronized block.',
    ].join('\n'),
    codeSnippet: `class Printer {
    public synchronized void printInvoice() { /* locks on "this" */ }
    public synchronized void printReceipt() { /* ALSO locks on "this"! */ }
    public void checkPaperLevel()           { /* NO lock -> runs concurrently! */ }
    public static synchronized void reset() { /* locks on Printer.class -> runs concurrently! */ }
}

Printer p = new Printer();
// Thread A calls p.printInvoice() & Thread B calls p.printReceipt() -> SERIALIZED (B is BLOCKED)!
// Thread A calls p.printInvoice() & Thread B calls p.checkPaperLevel() -> CONCURRENT!
// Thread A calls p.printInvoice() & Thread B calls Printer.reset()   -> CONCURRENT!`,
    rubric: ['Answers No because both share "this"', 'Lists non-synchronized and static synchronized exceptions'],
    tags: ['synchronized', 'Object Lock'],
  }),
  q({
    questionId: 'CON-SYN-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can two threads execute synchronized methods on two different objects of the same class simultaneously?',
    hint: '**Yes!** Each object instance has its **own separate monitor lock (`obj1` vs `obj2`)** — zero blocking! *(Unless the methods are **`static synchronized`**!)*',
    mentalModel:
      '**Yes — completely concurrently!** Because **instance `synchronized` methods lock on `this`**, `obj1.deposit()` acquires **`obj1`’s monitor** while `obj2.deposit()` acquires **`obj2`’s monitor**! Two different rooms, two different keys — zero contention! Only **`static synchronized`** methods (which share the single **`ClassName.class`** monitor) would block across different instances.',
    answerMarkdown: [
      '- **Yes.** Each object instance owns its own independent intrinsic monitor lock.',
      '- `obj1` and `obj2` have **two completely separate locks**, so Thread A and Thread B execute simultaneously with zero blocking.',
      '- **Exception:** If the method is **`static synchronized`**, both threads contend on the single **`ClassName.class`** lock and *do* block each other.',
    ].join('\n'),
    codeSnippet: `BankAccount alice = new BankAccount(); // Own monitor lock #1
BankAccount bob   = new BankAccount(); // Own monitor lock #2

// Runs 100% IN PARALLEL — alice != bob so locks are completely independent!
new Thread(() -> alice.deposit(500), "t1").start();
new Thread(() -> bob.deposit(500),   "t2").start();`,
    rubric: ['Answers Yes with separate monitor locks per instance', 'Notes static synchronized exception'],
    tags: ['synchronized', 'Object Lock'],
  }),
  q({
    questionId: 'CON-SYN-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when an exception occurs inside a synchronized method or block?',
    hint: 'The **JVM ALWAYS releases the monitor lock automatically** during stack unwinding — **zero leaked locks**! *(Huge contrast with `ReentrantLock`, where you MUST unlock in `finally`!)*',
    mentalModel:
      'One of `synchronized`’s biggest safety perks: **the monitor lock is ALWAYS released automatically** when an exception is thrown and exits the synchronized method or block! For synchronized blocks, `javac` literally emits a hidden **exception-table handler with `monitorexit`**, guaranteeing release even for unchecked `RuntimeException`s and `Error`s! *(Contrast with `ReentrantLock`: if you forget `try { ... } finally { lock.unlock(); }`, the lock stays leaked forever!)* **Caveat:** Even though the *lock* is released safely, make sure your *object’s shared data* isn’t left half-updated when an exception escapes midway!',
    answerMarkdown: [
      '- **Lock release:** The JVM **automatically releases the monitor lock** when the exception leaves the synchronized method or block (cannot leak a `synchronized` lock!).',
      '- **How:** `javac` emits a hidden exception-handler `monitorexit` for blocks; the JVM automatically releases on abnormal method exit for `ACC_SYNCHRONIZED` methods.',
      '- **Important caveat:** The lock is released, **but partial state changes made before the exception are NOT rolled back** — validate inputs or mutate atomically so invariants stay intact!',
      '- **Contrast:** `ReentrantLock` does **not** auto-unlock — always use `try { ... } finally { lock.unlock(); }`.',
    ].join('\n'),
    codeSnippet: `class SafeTransfer {
    private final Object lock = new Object();
    private int balance = 100;

    public void riskyDebit(int amount) {
        synchronized (lock) {
            if (amount > balance) {
                throw new IllegalArgumentException("Insufficient funds!");
                // JVM AUTOMATICALLY releases "lock" right here via hidden monitorexit!
                // Because we validated BEFORE mutating balance, state is 100% consistent too!
            }
            balance -= amount;
        }
    }
}`,
    rubric: ['Confirms automatic lock release on exception', 'Warns about partial state mutation and contrasts ReentrantLock'],
    tags: ['synchronized', 'Exception Handling', 'Lock Release'],
  }),
  q({
    questionId: 'CON-SYN-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the performance implications of using synchronized methods versus synchronized blocks?',
    hint: '**Synchronized methods** hold the lock for the **entire call** (worse contention, blocks non-shared code, prevents **lock splitting**). **Synchronized blocks** hold the lock **briefly** (better throughput, **lock splitting**, less tail latency)!',
    mentalModel:
      'While the **raw uncontended acquisition cost** of a `synchronized` method and a `synchronized` block is virtually identical, under **real concurrent traffic**, **`synchronized` blocks almost always win decisively**! Holding a lock across validation, logging, formatting, or I/O stretches the **critical section duration** — and by Amdahl’s Law, even a tiny serialized section caps your multi-core scaling! Smaller `synchronized (privateLock)` blocks + **lock splitting** (one lock per independent resource) dramatically cut **`BLOCKED` wait time** and improve P99 latency!',
    answerMarkdown: [
      '- **Uncontended overhead:** Nearly identical between method and block (HotSpot optimizes both heavily).',
      '- **Under concurrency / contention:**',
      '  - **Synchronized method:** Holds lock across *all* lines (including non-shared compute/logging/I/O) → **longer wait queues, lower throughput, worse P99 latency**.',
      '  - **Synchronized block:** Minimizes lock-hold duration + enables **lock splitting** (independent locks for independent fields) → **much higher scalability**.',
      '- **Rule:** Always keep critical sections **as small and fast as possible** (never do HTTP/DB I/O while holding an in-memory monitor lock!).',
    ].join('\n'),
    codeSnippet: `// BAD: Whole method synchronized -> holds lock during slow JSON serialization!
public synchronized void saveUserBad(User u) {
    String json = serializeToJson(u); // Slow CPU work (no lock needed!)
    users.put(u.id(), json);          // Only THIS line needs the lock!
}

// GOOD: Lock held for ~30ns map write instead of ~5ms JSON work!
public void saveUserGood(User u) {
    String json = serializeToJson(u); // Runs in parallel across all cores!
    synchronized (usersLock) {
        users.put(u.id(), json);
    }
}`,
    rubric: ['Distinguishes uncontended parity vs contended scalability/Amdahl law'],
    tags: ['synchronized', 'Performance', 'Contention'],
  }),
  q({
    questionId: 'CON-SYN-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Two threads call the same synchronized instance method on the same object simultaneously. What happens?',
    hint: '**One thread acquires `this`’s monitor** and executes; the **other waits in `BLOCKED`** until the first exits — strictly **mutual exclusion (serialized)**!',
    mentalModel:
      'Because both threads call the synchronized method on the **exact same object instance**, they compete for the **exact same `this` monitor lock**. Whichever thread wins the lock enters and executes the method; the losing thread transitions to **`BLOCKED`** inside the object’s Entry Set until the winner finishes (or throws an exception) and releases the monitor. Only then does the second thread acquire `this` and execute — guaranteeing **zero interleaving and full memory visibility** of the first thread’s writes!',
    answerMarkdown: [
      '1. **One thread acquires `this`’s monitor** and runs the method immediately.',
      '2. **The other thread enters `BLOCKED`** waiting in the object’s Entry Set.',
      '3. When the first thread returns (or throws), it **releases `this`** and flushes its memory writes.',
      '4. The second thread acquires `this`, **sees all updated state** (JMM Monitor Lock Rule), and executes.',
    ].join('\n'),
    codeSnippet: `class Counter {
    private int count = 0;

    public synchronized void increment() {
        count++;
    }
}

Counter shared = new Counter();
// Timeline when t1 and t2 call shared.increment() at the exact same instant:
//   t=1: t1 acquires monitor on "shared" -> runs count++ (0 -> 1)
//   t=2: t2 tries shared.increment()     -> enters BLOCKED in Entry Set
//   t=3: t1 exits increment()            -> releases monitor + flushes count=1 to RAM
//   t=4: t2 acquires monitor on "shared" -> sees count=1 (happens-before!) -> 1 -> 2`,
    rubric: ['Explains mutual exclusion, BLOCKED state, and happens-before visibility'],
    tags: ['Scenario', 'synchronized', 'Mutual Exclusion'],
  }),
  q({
    questionId: 'CON-SYN-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A class has two synchronized instance methods. Thread A executes the first method while Thread B calls the second method on the same object. Can both execute simultaneously?',
    hint: '**No!** Both methods lock on the **exact same `this` monitor** — Thread B waits in **`BLOCKED`** until Thread A exits the first method!',
    mentalModel:
      '**No — they CANNOT execute simultaneously!** In Java, monitor locks belong to the **object (`this`), NOT to individual methods**. So calling `obj.method1()` locks the entire `obj` monitor, blocking Thread B from entering `obj.method2()` (or *any* other synchronized instance method on `obj`!) until Thread A exits `method1()`!',
    answerMarkdown: [
      '- **Answer:** **No.**',
      '- **Why:** Monitor locks are **per object (`this`)**, not per method. Both synchronized instance methods acquire the **same `this` monitor**.',
      '- **Result:** Thread B stays **`BLOCKED`** until Thread A exits `method1()` and releases `this`.',
    ].join('\n'),
    codeSnippet: `class Wallet {
    private int balance = 100;

    // BOTH methods acquire the EXACT SAME intrinsic monitor lock: "this"!
    public synchronized void credit(int amt) {
        balance += amt;
    }

    public synchronized void debit(int amt) {
        balance -= amt;
    }
}

Wallet w = new Wallet();
// Locks are per OBJECT ("this"), NOT per method!
// Thread A inside w.credit() BLOCKS Thread B calling w.debit() until A finishes!`,
    rubric: ['Answers No and clarifies locks are per object, not per method'],
    tags: ['Scenario', 'synchronized', 'Object Lock'],
  }),
  q({
    questionId: 'CON-SYN-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You have a method containing 100 lines of code, but only 10 lines access shared data. How would you use synchronization to minimize lock contention?',
    hint: 'Keep the **90 non-shared lines outside any lock**, and wrap **only the 10 shared-data lines** inside a **`synchronized (privateFinalLock) { ... }`** block!',
    mentalModel:
      'Never slap `synchronized` on the method signature! Leave the **90 lines of thread-local work completely unsynchronized** so every thread runs them in parallel at full multi-core speed — and wrap **only the 10 lines touching shared state** inside **`synchronized (privateLock)`** using a **`private final Object lock = new Object();`** (not `this`, so external callers can’t accidentally contend on or deadlock with your lock!).',
    answerMarkdown: [
      '- Remove `synchronized` from the method signature.',
      '- Declare a **`private final Object lock = new Object();`** field.',
      '- Leave the **90 independent lines outside** the lock (run in parallel).',
      '- Wrap **only the 10 critical lines** inside **`synchronized (lock) { ... }`**.',
    ].join('\n'),
    codeSnippet: `class OrderProcessor {
    private final Object lock = new Object();
    private int totalProcessed = 0;

    public void processOrder(Order order) {
        // Lines 1..45: validate, enrich, compute tax (NO shared state -> runs in parallel!)
        validateAndEnrich(order);

        // Lines 46..55: ONLY the shared-state update holds the lock!
        synchronized (lock) {
            totalProcessed++;
            recordMetrics(order);
        }

        // Lines 56..100: format receipt & send notification (outside lock!)
        sendReceipt(order);
    }

    private void validateAndEnrich(Order o) {}
    private void recordMetrics(Order o) {}
    private void sendReceipt(Order o) {}
}`,
    rubric: ['Uses synchronized block on private final lock around only the 10 shared lines'],
    tags: ['Scenario', 'Fine-Grained Locking'],
  }),
  q({
    questionId: 'CON-SYN-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Two threads call synchronized methods on two different instances of the same class. Will they block each other? Explain.',
    hint: '**No!** Each instance has its **own independent monitor lock** (`obj1` ≠ `obj2`) — **they execute in parallel!** *(Unless the method is `static synchronized` or mutates shared `static` fields!)*',
    mentalModel:
      '**No — they will NOT block each other!** Each object instance owns its own separate intrinsic monitor lock, so Thread A acquires `obj1`’s lock and Thread B acquires `obj2`’s lock simultaneously with zero contention! *(Watch out for the subtle bug: if those instance `synchronized` methods secretly mutate a **`static` field**, locking on `this` will **NOT** protect that shared `static` state — you’d get a race condition and must lock on `MyClass.class` or a `private static final Object` lock instead!)*',
    answerMarkdown: [
      '- **No**, they will **not** block each other — `obj1` and `obj2` have **separate monitor locks**.',
      '- **Important warning:** If the instance `synchronized` method mutates a **`static` field**, locking on `this` is **not thread-safe**! Use a **`private static final Object`** lock (or `static synchronized`) for static state.',
    ].join('\n'),
    codeSnippet: `class Session {
    private static int activeSessions = 0; // SHARED across ALL instances!
    private static final Object STATIC_LOCK = new Object();
    private int requestCount = 0;          // PER instance!

    public synchronized void handleRequest() {
        requestCount++; // Safe: protected by "this" (per Session)
    }

    public void activate() {
        synchronized (STATIC_LOCK) { // Protects static state across ALL instances!
            activeSessions++;
        }
    }
}`,
    rubric: ['Answers No with separate monitors', 'Adds static-field race-condition warning'],
    tags: ['Scenario', 'Object Lock', 'Static State'],
  }),
  q({
    questionId: 'CON-SYN-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'A thread enters a synchronized block and an exception occurs inside it. Will the monitor lock be released automatically? Why?',
    hint: '**Yes — always!** `javac` generates an implicit exception-handler **`monitorexit`** bytecode instruction, so the JVM **guarantees monitor release** on both normal and abnormal exit!',
    mentalModel:
      '**Yes — the monitor lock is ALWAYS released automatically**, whether the exception is checked, unchecked (`RuntimeException`), or even an `Error`! Under the hood, `javac` compiles every `synchronized` block into a **try/finally-style exception table entry** that executes **`monitorexit`** on any abnormal exit path before rethrowing the exception (`athrow`). That’s a major safety advantage over `ReentrantLock`, where forgetting `finally { lock.unlock(); }` leaks the lock permanently!',
    answerMarkdown: [
      '- **Yes — automatically and unconditionally.**',
      '- **Why:** During compilation, `javac` adds an implicit exception handler calling **`monitorexit`** whenever an exception exits the `synchronized` block (and the JVM does the same automatically for `ACC_SYNCHRONIZED` methods).',
      '- **Caveat:** Although the **lock** cannot leak, any **partial state mutations** performed before the exception are **not** rolled back automatically.',
    ].join('\n'),
    codeSnippet: `final Object lock = new Object();

void riskyOperation() {
    synchronized (lock) {
        System.out.println("Lock acquired!");
        // Even if NullPointerException or RuntimeException throws right here,
        // javac emitted a hidden exception-table "monitorexit" instruction!
        throw new RuntimeException("Boom inside synchronized block!");
    } // Lock is AUTOMATICALLY released before exception propagates!
}

// Other threads waiting in the Entry Set can immediately acquire "lock" — zero leak!`,
    rubric: ['Explains hidden exception-table monitorexit bytecode'],
    tags: ['Scenario', 'synchronized', 'Exception'],
  }),
  q({
    questionId: 'CON-SYN-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Why is synchronized ("MY_LOCK") { ... } (locking on a String literal) considered a serious bug in Java?',
    hint: 'Where are **String literals** stored in JVM memory?',
    mentalModel:
      'String literals are **interned in the String Constant Pool**! So if **two completely unrelated classes** (even a third-party library!) both write `synchronized ("MY_LOCK")`, they silently lock on the **exact same `String` object instance** — causing mysterious **cross-library contention and deadlocks!** Always lock on a **`private final Object lock = new Object();`**!',
    answerMarkdown:
      '**Correct Answer: B.** String literals are **interned in the String Constant Pool**, so unrelated code (even third-party libraries) using the same literal silently shares the **exact same monitor lock** → unexpected contention & deadlocks!',
    options: [
      { id: 'A', text: 'String objects do not have an intrinsic monitor lock.' },
      { id: 'B', text: 'String literals are interned, so unrelated code can accidentally share the same lock and deadlock.' },
      { id: 'C', text: 'It causes a compile-time error in Java 17+.' },
      { id: 'D', text: 'String locks cannot be released on exceptions.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// NEVER lock on String literals — they are interned in the String Constant Pool!
// Two completely unrelated classes using "LOCK" silently share the SAME monitor -> DEADLOCK!
// synchronized ("LOCK") { ... }   // DANGEROUS BUG!

// ALWAYS lock on a dedicated private final Object:
private final Object lock = new Object();
void safeWork() {
    synchronized (lock) {
        // Completely encapsulated — no other class or library can ever lock on this object!
    }
}`,
    rubric: ['Explains String Pool interning causing unintended shared locks'],
    tags: ['MCQ', 'synchronized', 'String Pool', 'Trap'],
  }),
  q({
    questionId: 'CON-SYN-017',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Look at this code: private Integer count = 0; public void inc() { synchronized (count) { count++; } }. Why is this NOT thread-safe?',
    hint: '**`Integer` is immutable!** What does `count++` actually do to the **`count` reference**?',
    mentalModel:
      'Super classic senior trap! Because **`Integer` is immutable**, `count++` compiles to **`count = Integer.valueOf(count.intValue() + 1);`** — reassigning `count` to a **BRAND-NEW `Integer` object!** So Thread A locks on `Integer(0)`, increments it to `Integer(1)`, and while Thread A is inside, Thread B locks on **`Integer(1)`** — **completely different monitor objects -> zero mutual exclusion!**',
    answerMarkdown:
      '**Correct Answer: A.** Because `Integer` is **immutable**, `count++` reassigns `count` to a **new `Integer` object** — so threads lock on **different objects** and mutual exclusion is completely broken!',
    options: [
      { id: 'A', text: 'count++ reassigns count to a new immutable Integer object, so threads lock on different monitors.' },
      { id: 'B', text: 'Wrapper classes cannot be used in synchronized blocks.' },
      { id: 'C', text: 'It throws IllegalMonitorStateException at runtime.' },
      { id: 'D', text: 'It deadlocks immediately on the first increment.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// BROKEN: Integer is immutable — count++ creates a BRAND-NEW object!
class BrokenBoxedCounter {
    private Integer count = 0;

    public void incBad() {
        synchronized (count) { // T1 locks Integer(0), T2 locks Integer(1) -> DIFFERENT LOCKS!
            count++;           // Reassigns reference: count = Integer.valueOf(count + 1)!
        }
    }
}

// FIXED: lock on a final Object (or use AtomicInteger)!
class FixedCounter {
    private final Object lock = new Object();
    private int count = 0;

    public void incGood() {
        synchronized (lock) { count++; }
    }
}`,
    rubric: ['Spots mutable/boxed Integer lock reassignment breaking mutual exclusion'],
    tags: ['MCQ', 'synchronized', 'Autoboxing', 'Trap'],
  }),
  q({
    questionId: 'CON-SYN-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Can a Java constructor be declared with the synchronized keyword (e.g., public synchronized User() {})?',
    hint: 'Can another thread hold a reference to an object **before it is constructed**?',
    mentalModel:
      '**No — compile-time error (`modifier synchronized not allowed here`)!** Only the thread currently constructing an object has access to it (unless you unsafely leak `this` inside the constructor, which you should never do anyway!).',
    answerMarkdown:
      '**Correct Answer: C.** Java forbids `synchronized` on constructors — it produces a **compile-time error** because only the creating thread should access an object during construction.',
    options: [
      { id: 'A', text: 'Yes — it locks on the new object’s monitor automatically.' },
      { id: 'B', text: 'Yes — it locks on the Class object like static synchronized.' },
      { id: 'C', text: 'No — compile-time error: modifier synchronized not allowed on constructors.' },
      { id: 'D', text: 'It compiles but throws UnsupportedOperationException at runtime.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `class User {
    private final String name;

    // public synchronized User(String name) {} // COMPILE ERROR: modifier synchronized not allowed!

    public User(String name) {
        this.name = name;
        // Note: synchronized (this) { ... } IS syntactically allowed inside a constructor,
        // though almost never needed because "this" should not escape during construction!
    }
}`,
    rubric: ['Knows synchronized is illegal on constructors'],
    tags: ['MCQ', 'synchronized', 'Constructor'],
  }),
  q({
    questionId: 'CON-SYN-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'How does javac represent a synchronized block versus a synchronized method in JVM bytecode?',
    hint: 'One uses **explicit bytecode instructions**; the other uses a **method metadata flag**!',
    mentalModel:
      'A **`synchronized` block** compiles to explicit **`monitorenter`** and **`monitorexit`** bytecode instructions (with a duplicate `monitorexit` in the exception handler). A **`synchronized` method** emits **no** `monitorenter`/`monitorexit` opcodes — instead, it sets the **`ACC_SYNCHRONIZED`** flag in the method’s descriptor!',
    answerMarkdown:
      '**Correct Answer: A.** Synchronized blocks use **`monitorenter`/`monitorexit`** opcodes; synchronized methods set the **`ACC_SYNCHRONIZED`** method flag.',
    options: [
      { id: 'A', text: 'Blocks use monitorenter/monitorexit opcodes; methods use the ACC_SYNCHRONIZED flag.' },
      { id: 'B', text: 'Methods use monitorenter/monitorexit opcodes; blocks use the ACC_SYNCHRONIZED flag.' },
      { id: 'C', text: 'Both use ReentrantLock.lock()/unlock() calls in bytecode.' },
      { id: 'D', text: 'Both use the volatile opcode prefix.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `# Inspect any compiled class with javap to see the exact bytecode difference!
javap -c -v MyClass.class

# 1. synchronized block emits explicit instructions:
#      monitorenter
#      ... body ...
#      monitorexit          (normal exit)
#      monitorexit          (hidden exception-table exit)
#
# 2. synchronized method emits NO monitorenter/exit — only a method metadata flag:
#      flags: (0x0021) ACC_PUBLIC, ACC_SYNCHRONIZED`,
    rubric: ['Distinguishes monitorenter/monitorexit vs ACC_SYNCHRONIZED'],
    tags: ['MCQ', 'Bytecode', 'synchronized'],
  }),
];
