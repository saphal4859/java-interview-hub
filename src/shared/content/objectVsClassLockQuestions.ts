import type { Question } from '../types.js';

const TS = '2026-12-29T16:35:00.000Z';
const BATCH = 'CON-OLC-24';
const CONCEPT = 'concurrency.synchronized-monitors.object-lock-vs-class-lock';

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
    tags: ['Concurrency', 'Object Lock', 'Class Lock', 'synchronized'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const OBJECT_VS_CLASS_LOCK_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-OLC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is an object lock in Java, and how does it work?',
    hint: 'Every object instance on the Heap has its own **intrinsic monitor lock**. Acquired by **non-static `synchronized` methods (`this`)** or **`synchronized (obj)` blocks** — protects **instance-level state**!',
    mentalModel:
      'Think of an **object lock** as a **personal door key owned by each individual object instance**! In Java, *every* object carries an intrinsic monitor in its object header (`Mark Word`). When a thread enters a non-static `synchronized` method (or `synchronized (obj)` block), it acquires **that specific instance’s lock**. Other threads trying to lock **the same object** wait in **`BLOCKED`**, while threads locking **a different object** run completely in parallel!',
    answerMarkdown: [
      '- **Object Lock (Instance-Level Lock):** The intrinsic monitor belonging to a specific object instance (`this` or `obj`).',
      '- **Acquired via:**',
      '  - `public synchronized void method() { ... }` (locks `this`)',
      '  - `synchronized (lockObj) { ... }` (locks `lockObj`)',
      '- **Purpose:** Protects **instance variables** from concurrent mutation across threads accessing the **same** object.',
      '- **Scope:** Independent per instance — `obj1` and `obj2` have separate locks.',
    ].join('\n'),
    codeSnippet: `class BankAccount {
    private int balance = 1000;

    // Acquires object lock on "this"
    public synchronized void withdraw(int amount) {
        if (balance >= amount) {
            balance -= amount;
        }
    }
}

BankAccount alice = new BankAccount(); // Object lock #1
BankAccount bob   = new BankAccount(); // Object lock #2
// alice.withdraw() and bob.withdraw() run IN PARALLEL!
// Two threads calling alice.withdraw() are SERIALIZED (second waits in BLOCKED)!`,
    rubric: ['Defines instance-level monitor lock and scope per object'],
    tags: ['Object Lock', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-OLC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a class-level lock in Java, and how is it different from an object lock?',
    hint: 'A monitor lock on the **`ClassName.class` object** (one per class per ClassLoader!) — protects **`static` shared data** across **ALL instances**!',
    mentalModel:
      'An **object lock** is a key to **one apartment (`this`)**; a **class lock** is the master key to the **entire building (`MyClass.class`)**! In Java, every loaded class is itself represented by a unique `java.lang.Class<?>` object in Heap/Metaspace — and that `Class` object has its own intrinsic monitor! Acquiring it (via **`static synchronized`** or **`synchronized (MyClass.class)`**) serializes access across **every single instance** of the class! Crucial fact: **`this` and `MyClass.class` are two completely separate monitors**, so an object lock and a class lock **never block each other**!',
    answerMarkdown: [
      '| Aspect | Object Lock | Class-Level Lock |',
      '|---|---|---|',
      '| **Lock object** | Specific instance (`this` / `obj`) | `ClassName.class` (`java.lang.Class` object) |',
      '| **How acquired** | Instance `synchronized` method / `synchronized(this)` | `static synchronized` method / `synchronized(MyClass.class)` |',
      '| **Protects** | Instance fields | **`static` fields** (shared across all instances) |',
      '| **Blocks across different instances?** | **No** | **Yes** |',
      '| **Number of locks per class** | One per object instance | One per class *(per ClassLoader)* |',
    ].join('\n'),
    codeSnippet: `class AppMetrics {
    private static int globalCalls = 0; // Shared by ALL instances -> needs CLASS lock!
    private int instanceCalls = 0;      // Owned by ONE instance -> needs OBJECT lock!

    // CLASS LOCK (AppMetrics.class)
    public static synchronized void recordGlobal() {
        globalCalls++;
    }

    // OBJECT LOCK ("this")
    public synchronized void recordInstance() {
        instanceCalls++;
    }
}`,
    rubric: ['Contrasts lock object, scope, protected fields, and cross-instance blocking'],
    tags: ['Class Lock', 'Object Lock', 'Comparison'],
  }),
  q({
    questionId: 'CON-OLC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which lock is acquired by a synchronized instance method?',
    hint: 'It acquires the **intrinsic monitor lock of `this`** (the instance the method is called on)!',
    mentalModel:
      'A non-static `synchronized` method **always acquires the monitor lock of `this`** — the exact object instance on which the method was invoked. It is 100% equivalent to putting `synchronized (this) { ... }` around the entire method body.',
    answerMarkdown: [
      '- Acquires the **object lock on `this`** (the current instance).',
      '- Equivalent to `synchronized (this) { /* entire method body */ }`.',
      '- Two threads calling it on the **same instance** block each other; on **different instances**, they run concurrently.',
    ].join('\n'),
    codeSnippet: `class Counter {
    private int count = 0;

    // Non-static synchronized method locks on "this" (the current object instance).
    public synchronized void increment() {
        count++;
    }

    // 100% equivalent written as a synchronized block:
    public void incrementEquivalent() {
        synchronized (this) { // Exact same instance monitor lock!
            count++;
        }
    }
}
// Two threads calling c1.increment() serialize; c1.increment() and c2.increment() run in parallel!`,
    rubric: ['States "this" monitor lock'],
    tags: ['Object Lock', 'synchronized'],
  }),
  q({
    questionId: 'CON-OLC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which lock is acquired by a static synchronized method?',
    hint: 'It acquires the **class-level monitor lock of `ClassName.class`** — because `static` methods have **no `this` reference**!',
    mentalModel:
      'A `static` method has **no `this` reference** (it belongs to the class itself, not any instance!). So a **`static synchronized`** method acquires the intrinsic monitor lock of that class’s **`java.lang.Class` object (`ClassName.class`)** — serializing execution across **all threads and all instances**!',
    answerMarkdown: [
      '- Acquires the **class-level lock on `ClassName.class`**.',
      '- Equivalent to `synchronized (ClassName.class) { /* entire method body */ }`.',
      '- Shared across all instances of that class *(loaded by the same ClassLoader)*.',
    ].join('\n'),
    codeSnippet: `class SequenceGenerator {
    private static long next = 1; // Shared across ALL instances!

    // static synchronized has NO "this" -> acquires SequenceGenerator.class monitor!
    public static synchronized long nextId() {
        return next++;
    }

    // 100% equivalent written as a synchronized block:
    public static long nextIdEquivalent() {
        synchronized (SequenceGenerator.class) { // Exact same class-level monitor!
            return next++;
        }
    }
}
// Serializes across ALL threads and ALL instances (per ClassLoader).`,
    rubric: ['States ClassName.class monitor lock'],
    tags: ['Class Lock', 'static synchronized'],
  }),
  q({
    questionId: 'CON-OLC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can two threads execute the same synchronized instance method on two different objects simultaneously?',
    hint: '**Yes!** `obj1` and `obj2` are **two separate instances** with **two independent monitor locks** — zero blocking!',
    mentalModel:
      '**Yes — 100% simultaneously!** Calling `obj1.process()` locks `obj1`’s monitor, while calling `obj2.process()` locks `obj2`’s monitor. Because those are two distinct objects on the Heap, they never contend with each other! *(Only if the method touches a shared `static` field would you need a class-level lock instead!)*',
    answerMarkdown: [
      '- **Yes.** Each object instance owns its own separate monitor lock (`obj1 != obj2`).',
      '- Thread A and Thread B execute concurrently with **zero blocking**.',
      '- **Warning:** If that method modifies a **`static` field**, locking on `this` is **NOT thread-safe** — use a class-level lock (`private static final Object` or `MyClass.class`).',
    ].join('\n'),
    codeSnippet: `class Worker {
    private int jobsDone = 0; // Instance state -> protected by "this"

    public synchronized void execute() {
        jobsDone++;
        System.out.println(Thread.currentThread().getName() + " done=" + jobsDone);
    }
}

Worker w1 = new Worker(); // Separate object monitor #1
Worker w2 = new Worker(); // Separate object monitor #2

// Both threads acquire DIFFERENT locks -> execute 100% IN PARALLEL!
new Thread(() -> w1.execute(), "T1").start();
new Thread(() -> w2.execute(), "T2").start();
// (WARNING: if execute() touched a static field, w1 and w2 would RACE!)`,
    rubric: ['Answers Yes and warns about static field mutation'],
    tags: ['Object Lock', 'Concurrency'],
  }),
  q({
    questionId: 'CON-OLC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a static synchronized method and an instance synchronized method execute simultaneously on the same class? Why?',
    hint: '**Yes!** Because **`static synchronized`** locks **`MyClass.class`**, while **instance `synchronized`** locks **`this`** — **two completely different monitor objects!**',
    mentalModel:
      '**Yes — completely simultaneously!** Even though both methods live inside the exact same class, they lock on **two completely unrelated objects**: `static synchronized` acquires **`MyClass.class`**, while instance `synchronized` acquires **`this`** (the object instance)! In Java, **`this != MyClass.class`**, so neither thread blocks the other!',
    answerMarkdown: [
      '- **Yes.** They execute **concurrently without blocking each other**.',
      '- **Why:**',
      '  - `static synchronized` acquires the **`MyClass.class`** monitor.',
      '  - Instance `synchronized` acquires the **`this`** monitor.',
      '  - Because those are **two distinct monitor objects**, there is zero mutual exclusion between them!',
    ].join('\n'),
    codeSnippet: `class ConfigManager {
    // Acquires CLASS monitor: ConfigManager.class
    public static synchronized void refreshGlobal() {
        System.out.println("[T1] Refreshing global config (holds ConfigManager.class)");
    }

    // Acquires OBJECT monitor: "this" (an instance of ConfigManager)
    public synchronized void updateLocal() {
        System.out.println("[T2] Updating instance config (holds this)");
    }
}

ConfigManager cfg = new ConfigManager();
// ConfigManager.class != cfg -> TWO completely unrelated monitors!
new Thread(ConfigManager::refreshGlobal, "T1").start();
new Thread(cfg::updateLocal, "T2").start();
// Result: BOTH methods execute at the exact same instant without blocking!`,
    rubric: ['Answers Yes and identifies distinct locks (MyClass.class vs this)'],
    tags: ['Class Lock', 'Object Lock', 'Trap'],
  }),
  q({
    questionId: 'CON-OLC-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can two different static synchronized methods of the same class execute simultaneously?',
    hint: '**No!** Both `static synchronized` methods acquire the **exact same `MyClass.class` monitor** — the second thread waits in **`BLOCKED`**!',
    mentalModel:
      '**No — they CANNOT execute simultaneously!** Every `static synchronized` method on `MyClass` locks on the **single `MyClass.class` monitor object**. Even if Thread A calls `methodA()` and Thread B calls a completely different `methodB()`, both need `MyClass.class` — so Thread B waits in **`BLOCKED`** until Thread A exits `methodA()`!',
    answerMarkdown: [
      '- **No.** All `static synchronized` methods of the same class share the **single `MyClass.class` monitor lock**.',
      '- Thread B blocks in **`BLOCKED`** until Thread A exits the first static synchronized method.',
    ].join('\n'),
    codeSnippet: `class AuditLog {
    public static synchronized void logLogin() {
        // Holds AuditLog.class monitor
        System.out.println("[T1] Logging login...");
    }

    public static synchronized void logLogout() {
        // ALSO needs AuditLog.class monitor (SAME single class lock!)
        System.out.println("[T2] Logging logout...");
    }
}

// T1 enters AuditLog.logLogin() -> acquires AuditLog.class.
// T2 calls AuditLog.logLogout() -> BLOCKED until T1 exits logLogin()!`,
    rubric: ['Answers No because both share MyClass.class'],
    tags: ['Class Lock', 'static synchronized'],
  }),
  q({
    questionId: 'CON-OLC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between synchronized(this) and synchronized(MyClass.class)?',
    hint: '**`synchronized(this)`** locks **one object instance** (blocks only threads sharing that object). **`synchronized(MyClass.class)`** locks the **`Class` object** (blocks threads across **ALL instances**)!',
    mentalModel:
      'Same exact difference as instance vs static `synchronized` methods — just expressed as blocks! **`synchronized(this)`** guards **per-instance state** (each object gets its own lock). **`synchronized(MyClass.class)`** guards **class-wide `static` state** (every instance shares one lock!). *(Production tip: in real libraries, prefer **`private final Object lock`** over `this` and **`private static final Object CLASS_LOCK`** over `MyClass.class` so external callers can’t accidentally lock on your monitors and cause deadlocks!)*',
    answerMarkdown: [
      '| Aspect | `synchronized (this)` | `synchronized (MyClass.class)` |',
      '|---|---|---|',
      '| **Lock scope** | Single object instance | Entire class (all instances) |',
      '| **Protects** | Instance fields | `static` fields |',
      '| **Blocks another instance?** | **No** | **Yes** |',
      '| **Usable in `static` method?** | **No** (no `this`) | **Yes** |',
      '| **Encapsulation best practice** | Prefer `private final Object lock` | Prefer `private static final Object CLASS_LOCK` |',
    ].join('\n'),
    codeSnippet: `class Cache {
    // BEST PRACTICE: use private final lock objects so external code can't accidentally
    // synchronize on "this" or Cache.class and cause mysterious deadlocks!
    private static final Object GLOBAL_LOCK = new Object(); // Class-level scope (all instances)
    private final Object localLock = new Object();          // Object-level scope (1 instance)

    public void putLocal() {
        synchronized (localLock) {   // Like synchronized(this), but encapsulated!
            // Blocks only threads calling putLocal() on THIS same Cache instance
        }
    }

    public void putGlobal() {
        synchronized (GLOBAL_LOCK) { // Like synchronized(Cache.class), but encapsulated!
            // Blocks threads across ALL Cache instances
        }
    }
}`,
    rubric: ['Compares instance vs class scope and mentions private final lock best practice'],
    tags: ['synchronized', 'Comparison'],
  }),
  q({
    questionId: 'CON-OLC-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can an object lock and a class lock be acquired independently?',
    hint: '**Yes!** They live on **two completely separate objects** (`this` and `MyClass.class`), so threads can acquire them independently — **just maintain a consistent lock order** if a thread ever needs both!',
    mentalModel:
      '**Yes — 100% independently!** Because `this` and `MyClass.class` are distinct Java objects with separate monitors, acquiring one has zero effect on the other. **One critical rule:** if *any* code acquires **both** locks nested together, **every thread must acquire them in the exact same order** (e.g., always `ClassLock` → `ObjectLock`), or you’ll trigger a **classic deadlock**!',
    answerMarkdown: [
      '- **Yes.** An object lock (`this`) and a class lock (`MyClass.class`) are completely independent monitors.',
      '- A thread can hold only the object lock, only the class lock, or **both simultaneously**.',
      '- **Safety rule:** If acquiring both nested, enforce a **global lock ordering** (e.g., always acquire `MyClass.class` *before* `this`) to prevent deadlocks.',
    ].join('\n'),
    codeSnippet: `class Account {
    // Rule: if ANY code needs BOTH the class lock AND an object lock,
    // EVERY thread must acquire them in the EXACT SAME global order!
    public void updateWithBothLocks() {
        synchronized (Account.class) { // Step 1: ALWAYS acquire Class lock first
            synchronized (this) {      // Step 2: THEN acquire Object lock
                // Safe! No circular wait possible when every thread uses Class -> Object!
            }
        }
    }
}`,
    rubric: ['Answers Yes and warns about consistent lock ordering for nested locks'],
    tags: ['Object Lock', 'Class Lock', 'Lock Ordering'],
  }),
  q({
    questionId: 'CON-OLC-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does synchronization work when multiple objects of the same class are created?',
    hint: 'Creating 100 objects creates **100 independent object locks**, while there is **still only 1 single class lock (`MyClass.class`)** shared across all 100!',
    mentalModel:
      'If you instantiate **`new User()` 100 times**, the JVM gives you **100 separate object locks** (one per `User` instance) — so threads operating on `user1`..`user100` run completely in parallel! Meanwhile, there is **still ONLY ONE `User.class` lock** shared across all 100 instances — so any `static synchronized` method serializes all 100 objects onto that single bottleneck monitor!',
    answerMarkdown: [
      '- **`N` instances created** → **`N` independent object locks** (`obj1` .. `objN`).',
      '- **Still only `1` class lock** (`MyClass.class`) shared by all `N` instances *(per ClassLoader)*.',
      '- Instance `synchronized` methods scale across instances; `static synchronized` methods serialize **globally** across all instances.',
    ].join('\n'),
    codeSnippet: `// Suppose your app creates 100 Order instances:
Order[] orders = new Order[100];
for (int i = 0; i < 100; i++) {
    orders[i] = new Order();
}

// Object lock count = 100 (1 independent monitor per Order instance)
//   -> 100 threads calling orders[i].processInstance() run COMPLETELY IN PARALLEL!
//
// Class lock count  = 1   (single Order.class monitor shared by ALL 100 objects)
//   -> 100 threads calling Order.updateGlobalCounter() queue behind 1 single lock!`,
    rubric: ['Distinguishes N object locks vs 1 class lock'],
    tags: ['Object Lock', 'Class Lock', 'Scalability'],
  }),
  q({
    questionId: 'CON-OLC-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a synchronized static method access instance variables directly? Why or why not?',
    hint: '**No — compile-time error!** A `static` method has **no `this` reference**, so it can only access instance fields **through an explicit object reference** (and even then, locking `MyClass.class` does **not** lock that object’s `this` monitor!).',
    mentalModel:
      '**No — compile-time error** (*`non-static variable cannot be referenced from a static context`*)! That has nothing to do with `synchronized` — it’s a core Java rule: `static` methods belong to the class and have **no `this` reference**. To touch an instance variable inside a `static synchronized` method, you must pass an explicit object reference (`obj.field`) — and **be careful**: holding `MyClass.class` does **NOT** stop another thread from modifying `obj.field` via `obj`’s own synchronized instance method!',
    answerMarkdown: [
      '- **No (directly)** — compile-time error: a `static` method has no `this` reference.',
      '- **Indirectly via an object reference (`obj.field`):** Allowed syntactically, *but* beware: holding the **class lock** does **NOT** acquire `obj`’s **object lock** — acquire `synchronized (obj)` too if instance methods also mutate `obj.field`!',
    ].join('\n'),
    codeSnippet: `class Account {
    private int balance = 100; // Instance variable (needs an object reference!)

    public static synchronized void inspect(Account acc) {
        // System.out.println(balance); // COMPILE ERROR: non-static field in static context!

        // Accessing via parameter works syntactically, BUT holding Account.class
        // does NOT lock "acc"'s instance monitor! Lock acc too for thread safety:
        synchronized (acc) {
            System.out.println("Safe balance read: " + acc.balance);
        }
    }
}`,
    rubric: ['Explains static has no "this" and notes lock mismatch when accessing via parameter'],
    tags: ['static synchronized', 'Instance Variables'],
  }),
  q({
    questionId: 'CON-OLC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a thread holds an object lock and tries to acquire a class lock while another thread holds the class lock and tries to acquire the same object lock?',
    hint: '**Classic DEADLOCK (circular wait)!** Thread 1 holds `this` waiting for `MyClass.class`; Thread 2 holds `MyClass.class` waiting for `this` — **both stay `BLOCKED` forever!**',
    mentalModel:
      'That is a **textbook AB–BA Deadlock**! Because the object lock (`this`) and the class lock (`MyClass.class`) are **two completely separate monitors**, acquiring them in opposite orders creates a **circular wait**: Thread 1 holds `obj` and blocks waiting for `MyClass.class`; Thread 2 holds `MyClass.class` and blocks waiting for `obj`. **Neither can ever release its lock — the threads hang forever in `BLOCKED`!** **Fix:** Enforce a **strict global lock acquisition order** (always acquire `MyClass.class` *before* `obj` everywhere in the codebase!).',
    answerMarkdown: [
      '- **Result:** **DEADLOCK** — both threads remain permanently **`BLOCKED`** (circular wait).',
      '- **Why:** `obj` and `MyClass.class` are distinct monitors; opposite acquisition order violates Coffman’s no-circular-wait condition.',
      '- **Fix:** Always acquire locks in the **exact same global order** everywhere (e.g., always `MyClass.class` → `obj`), or use **`ReentrantLock.tryLock(timeout)`** to recover cleanly.',
    ].join('\n'),
    codeSnippet: `// DEADLOCK (opposite acquisition orders create a circular wait!):
// Thread 1:
void methodOne(MyClass obj) {
    synchronized (obj) {               // Holds object lock
        synchronized (MyClass.class) { // Waits FOREVER for class lock held by T2!
            // unreachable
        }
    }
}
// Thread 2:
void methodTwo(MyClass obj) {
    synchronized (MyClass.class) {     // Holds class lock
        synchronized (obj) {           // Waits FOREVER for object lock held by T1!
            // unreachable
        }
    }
}
// FIX: make BOTH methods acquire locks in the SAME order: MyClass.class -> obj!`,
    rubric: ['Identifies AB-BA deadlock and proposes consistent lock ordering'],
    tags: ['Deadlock', 'Object Lock', 'Class Lock'],
  }),
  q({
    questionId: 'CON-OLC-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You create two objects of the same class. Thread A calls a synchronized instance method on the first object, while Thread B calls the same method on the second object. Will they block each other?',
    hint: '**No!** Each object has its own separate monitor lock (`obj1 != obj2`).',
    mentalModel:
      '**No — they run completely in parallel!** Thread A acquires `obj1`’s intrinsic monitor and Thread B acquires `obj2`’s intrinsic monitor. Because they are two distinct instances, there is zero lock contention between them.',
    answerMarkdown: [
      '- **No.** `obj1` and `obj2` have **separate intrinsic monitor locks**.',
      '- Both threads execute simultaneously with zero blocking.',
    ].join('\n'),
    codeSnippet: `class Service {
    public synchronized void runTask() {
        System.out.println(Thread.currentThread().getName() + " locked its own instance");
    }
}

Service s1 = new Service(); // Instance lock #1
Service s2 = new Service(); // Instance lock #2

// T1 acquires s1's monitor; T2 acquires s2's monitor -> ZERO blocking!
new Thread(s1::runTask, "T1").start();
new Thread(s2::runTask, "T2").start();`,
    rubric: ['Answers No with separate monitors'],
    tags: ['Scenario', 'Object Lock'],
  }),
  q({
    questionId: 'CON-OLC-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A calls a static synchronized method, while Thread B calls a different static synchronized method of the same class. Can both execute simultaneously?',
    hint: '**No!** Both compete for the **single `MyClass.class` monitor** — Thread B waits in **`BLOCKED`**!',
    mentalModel:
      '**No!** Even though they are two *different* methods, both are **`static synchronized`**, so both must acquire the **single `MyClass.class` monitor**. Thread B enters **`BLOCKED`** until Thread A exits the first method and releases `MyClass.class`.',
    answerMarkdown: [
      '- **No.** Both methods share the **same `MyClass.class` lock**.',
      '- Thread B remains **`BLOCKED`** until Thread A completes and releases `MyClass.class`.',
    ].join('\n'),
    codeSnippet: `class GlobalRegistry {
    public static synchronized void register(String name) {
        System.out.println("[T1] Registering " + name + " (holds GlobalRegistry.class)");
    }

    public static synchronized void unregister(String name) {
        System.out.println("[T2] Unregistering " + name + " (waits for GlobalRegistry.class)");
    }
}

// Even though these are TWO different methods, BOTH require GlobalRegistry.class!
// T1 in register() BLOCKS T2 calling unregister() until T1 exits.`,
    rubric: ['Answers No because both share Class monitor'],
    tags: ['Scenario', 'Class Lock'],
  }),
  q({
    questionId: 'CON-OLC-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A calls a static synchronized method, while Thread B calls an instance synchronized method on an object of the same class. Will either thread block the other?',
    hint: '**No!** **`MyClass.class`** and **`this`** are **two completely separate monitors**!',
    mentalModel:
      '**No — neither thread blocks the other!** Thread A acquires the **`MyClass.class`** monitor; Thread B acquires the **`this`** instance monitor. Because those are completely distinct objects, both methods execute **simultaneously**!',
    answerMarkdown: [
      '- **No.** Neither thread blocks the other.',
      '- Thread A locks **`MyClass.class`**; Thread B locks **`this`**. Different monitors → **concurrent execution**.',
    ].join('\n'),
    codeSnippet: `class MyService {
    public static synchronized void staticWork() {
        // Acquires CLASS monitor: MyService.class
        System.out.println("[T1] staticWork running");
    }

    public synchronized void instanceWork() {
        // Acquires OBJECT monitor: "this" (service instance)
        System.out.println("[T2] instanceWork running");
    }
}

MyService service = new MyService();
new Thread(MyService::staticWork, "T1").start();  // Lock: MyService.class
new Thread(service::instanceWork, "T2").start();  // Lock: service (different object!)
// Result: Neither blocks the other — BOTH execute concurrently!`,
    rubric: ['Answers No and distinguishes MyClass.class vs this'],
    tags: ['Scenario', 'Class Lock', 'Object Lock'],
  }),
  q({
    questionId: 'CON-OLC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A class contains both a static synchronized method and a synchronized instance method. You need to ensure that both methods cannot execute simultaneously across any instance of the class. How would you implement this?',
    hint: 'Make **both** methods lock on the **exact same class-level lock** (`private static final Object CLASS_LOCK = new Object();` or `MyClass.class`)!',
    mentalModel:
      'Since `static synchronized` and instance `synchronized` normally lock on *different* monitors (`MyClass.class` vs `this`), the fix is dead simple: **force both methods to synchronize on the exact same `private static final Object SHARED_LOCK` (or `MyClass.class`)!** Now no matter how many instances exist, only **one thread** can be inside *either* method at a time! *(Prefer a `private static final Object` lock over `MyClass.class` so external code can’t accidentally contend on your lock!)*',
    answerMarkdown: [
      '- Remove `synchronized` from the method signatures.',
      '- Introduce a single **`private static final Object CLASS_LOCK = new Object();`**.',
      '- Wrap **both** the `static` method body and the instance method body in **`synchronized (CLASS_LOCK) { ... }`** (or `synchronized (MyClass.class)`).',
      '- Result: Mutual exclusion across **both methods and ALL instances**!',
    ].join('\n'),
    codeSnippet: `class UnifiedLockService {
    // One shared private class-level lock guarantees mutual exclusion across BOTH methods & ALL instances!
    private static final Object CLASS_LOCK = new Object();

    public static void staticOperation() {
        synchronized (CLASS_LOCK) {
            System.out.println("Static operation running exclusively...");
        }
    }

    public void instanceOperation() {
        synchronized (CLASS_LOCK) { // NOT "this"! Uses the SAME CLASS_LOCK!
            System.out.println("Instance operation running exclusively...");
        }
    }
}`,
    rubric: ['Uses one shared static final lock (or MyClass.class) in both methods'],
    tags: ['Scenario', 'Class Lock', 'Pattern'],
  }),
  q({
    questionId: 'CON-OLC-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Thread A synchronizes on this, while Thread B synchronizes on MyClass.class. Can both threads execute their synchronized blocks simultaneously?',
    hint: '**Yes!** `this` and `MyClass.class` are **different monitor objects** — zero blocking!',
    mentalModel:
      '**Yes!** `synchronized (this)` acquires the **instance monitor**, while `synchronized (MyClass.class)` acquires the **`Class` object monitor**. Two separate monitors → **both blocks run simultaneously!**',
    answerMarkdown: [
      '- **Yes.** `this` and `MyClass.class` are **distinct objects** with separate intrinsic monitors.',
      '- Both synchronized blocks execute concurrently without blocking each other.',
    ].join('\n'),
    codeSnippet: `class DualLockDemo {
    public void runBlockA() {
        synchronized (this) {
            // Acquires OBJECT monitor on "this" instance
            System.out.println("[T1] Inside synchronized(this)");
        }
    }

    public void runBlockB() {
        synchronized (DualLockDemo.class) {
            // Acquires CLASS monitor on DualLockDemo.class
            System.out.println("[T2] Inside synchronized(DualLockDemo.class)");
        }
    }
}
// "this" and DualLockDemo.class are distinct objects -> BOTH blocks run simultaneously!`,
    rubric: ['Answers Yes with distinct monitors explanation'],
    tags: ['Scenario', 'synchronized'],
  }),
  q({
    questionId: 'CON-OLC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You have two objects, obj1 and obj2, of the same class. Thread A locks obj1, while Thread B locks obj2. Both threads then attempt to access a static synchronized method. What happens?',
    hint: 'Both lock **`obj1` / `obj2` in parallel** — **then both collide on the single `MyClass.class` monitor!** **One enters**, the **other waits in `BLOCKED`** (while still holding its own `obj` lock)!',
    mentalModel:
      'Trace both steps clearly: **(1)** Thread A acquires `obj1` and Thread B acquires `obj2` **in parallel** (different instance locks, zero blocking!). **(2)** Next, *both* threads call the **`static synchronized` method**, which requires the **single `MyClass.class` monitor**! **(3)** Whichever thread wins `MyClass.class` executes the static method (holding **both** its `obj` lock AND `MyClass.class`), while the losing thread sits **`BLOCKED`** waiting for `MyClass.class` *(still holding its own `obj` lock until the winner finishes!)* — no deadlock occurs here as long as the winner doesn’t try to lock the loser’s `obj`!',
    answerMarkdown: [
      '1. Thread A acquires `obj1` and Thread B acquires `obj2` **concurrently** (separate object locks).',
      '2. Both then contend for the **single `MyClass.class` lock** to enter the `static synchronized` method.',
      '3. **One thread wins** and executes the static method (holding its `obj` + `MyClass.class`); the **other enters `BLOCKED`** until `MyClass.class` is released.',
      '4. **No deadlock** unless the winning thread also tries to acquire the other thread’s `obj` lock!',
    ].join('\n'),
    codeSnippet: `// Step-by-step execution trace for obj1 and obj2:
//
// t=1: Thread A locks obj1 (instance lock #1)  }  BOTH execute in PARALLEL
//      Thread B locks obj2 (instance lock #2)  }  (different monitors!)
//
// t=2: Thread A calls MyClass.staticWork()     -> Needs MyClass.class
//      Thread B calls MyClass.staticWork()     -> Needs MyClass.class
//
// t=3: Winner (say A) acquires MyClass.class (now holds: [obj1, MyClass.class])
//      Loser  (say B) parks in BLOCKED       (still holds: [obj2] while waiting!)
//
// t=4: A finishes & releases MyClass.class -> B wakes, acquires MyClass.class, runs!
//      (No deadlock unless A also tries to lock obj2!)`,
    rubric: ['Traces parallel instance locks followed by serialized Class lock contention'],
    tags: ['Scenario', 'Class Lock', 'Object Lock'],
  }),
  q({
    questionId: 'CON-OLC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Two threads acquire locks in different orders: Thread A acquires an object lock and then attempts to acquire a class lock, while Thread B acquires the class lock and then attempts to acquire the same object lock. What problem can occur?',
    hint: '**AB–BA Deadlock!** Fix by enforcing a **single consistent lock order** (`MyClass.class` → `obj`) across the entire codebase!',
    mentalModel:
      'This produces a **classic AB–BA Deadlock (circular wait)**! Thread A holds `obj` and blocks waiting for `MyClass.class`; Thread B holds `MyClass.class` and blocks waiting for `obj`. Neither can proceed and both hang forever in **`BLOCKED`**! **How to fix:** Always acquire locks in a **strict global order** (e.g., always `MyClass.class` first, then `obj`) — or refactor so you never nest both locks at all!',
    answerMarkdown: [
      '- **Problem:** **Deadlock (circular wait)** — both threads remain permanently **`BLOCKED`**.',
      '- **How to detect:** `jstack <pid>` / `jcmd <pid> Thread.print` or `ThreadMXBean.findDeadlockedThreads()`.',
      '- **Fix:** Enforce a **strict global lock order** everywhere (e.g., always acquire `MyClass.class` **before** `obj`).',
    ].join('\n'),
    codeSnippet: `// DEADLOCK-FREE DESIGN: enforce one global lock order EVERYWHERE in the codebase!
// Rule: ALWAYS acquire Class lock (Account.class) BEFORE Object lock (acc).
public static void transferSafe(Account acc) {
    synchronized (Account.class) { // Lock #1 (Class lock)
        synchronized (acc) {       // Lock #2 (Object lock)
            // No thread ever acquires acc -> Account.class, so circular wait is impossible!
        }
    }
}

public void instanceUpdateSafe() {
    synchronized (Account.class) { // Same order: Class lock FIRST!
        synchronized (this) {      // Same order: Object lock SECOND!
            // Deadlock-free!
        }
    }
}`,
    rubric: ['Names deadlock and gives consistent lock-ordering fix'],
    tags: ['Scenario', 'Deadlock', 'Lock Ordering'],
  }),
  q({
    questionId: 'CON-OLC-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You are designing a singleton class with a static shared resource and instance-level operations. How would you decide between object-level and class-level synchronization to ensure thread safety?',
    hint: '**Split locks by what data they protect!** Use a **`private static final Object`** lock (or `volatile` DCL / enum / holder idiom) for **singleton creation & `static` resources**, and a **separate `private final Object`** lock for **independent instance state** — minimizing contention!',
    mentalModel:
      'Follow the **Golden Rule of Lock Selection**: **“Lock the exact scope of the state you’re protecting — no wider!”** **(1) Singleton initialization:** Don’t lock `getInstance()` at all — use the **Bill Pugh static holder idiom** or an **`enum` Singleton** (zero runtime locking, 100% thread-safe via JVM class loading!). **(2) Shared `static` resource:** Guard it with a **`private static final Object STATIC_LOCK`** (class-level scope). **(3) Independent instance operations:** Guard them with a **`private final Object instanceLock`** (or concurrent collections / `Atomic*`!) so unrelated operations don’t unnecessarily serialize on one giant class lock!',
    answerMarkdown: [
      '1. **Singleton creation:** Use **Bill Pugh static holder** or **`enum` Singleton** (thread-safe via JVM class initialization — zero locking overhead on `getInstance()`).',
      '2. **Static shared resource:** Use a **`private static final Object STATIC_LOCK`** (class-level lock).',
      '3. **Instance-level state:** Use a **`private final Object instanceLock`** (object-level lock) — or lock-free `ConcurrentHashMap` / `Atomic*` if applicable.',
      '4. **If an operation must touch BOTH:** Acquire locks in a **strict global order** (`STATIC_LOCK` → `instanceLock`) to prevent deadlocks.',
    ].join('\n'),
    codeSnippet: `public final class PaymentGateway {
    private static final Object GLOBAL_LOCK = new Object(); // Guards static shared state
    private static int totalGatewaysCalls = 0;

    private final Object instanceLock = new Object();       // Guards instance state
    private int localCalls = 0;

    private PaymentGateway() {}

    // Thread-safe lazy initialization with ZERO runtime locking (Bill Pugh Holder idiom):
    private static class Holder {
        private static final PaymentGateway INSTANCE = new PaymentGateway();
    }
    public static PaymentGateway getInstance() {
        return Holder.INSTANCE;
    }

    public static void recordGlobal() {
        synchronized (GLOBAL_LOCK) { totalGatewaysCalls++; }
    }

    public void recordLocal() {
        synchronized (instanceLock) { localCalls++; }
    }
}`,
    rubric: ['Matches lock scope to state scope', 'Mentions Bill Pugh/enum singleton and lock ordering'],
    tags: ['Scenario', 'Singleton', 'Design'],
  }),
  q({
    questionId: 'CON-OLC-021',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In a base class, why is synchronized (getClass()) dangerous compared to synchronized (BaseClass.class) when protecting a static field?',
    hint: 'What does **`getClass()`** return when invoked on a **subclass instance**?',
    mentalModel:
      'Subtle OOP + concurrency trap! **`getClass()` is polymorphic** — on a `BaseClass` instance it returns `BaseClass.class`, while on a `SubClass` instance it returns **`SubClass.class`**! Those are **two different monitors**, so a subclass thread and a base-class thread can mutate the **same `static` field simultaneously**!',
    answerMarkdown:
      '**Correct Answer: B.** `getClass()` returns the **runtime subclass `Class` object**, so parent and subclass instances lock on **different monitors** while mutating the same `static` field!',
    options: [
      { id: 'A', text: 'getClass() cannot be called inside synchronized blocks.' },
      { id: 'B', text: 'Subclasses return SubClass.class instead of BaseClass.class, so threads lock on different monitors.' },
      { id: 'C', text: 'getClass() always returns Object.class.' },
      { id: 'D', text: 'It causes a ClassCastException at runtime.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `class BaseCounter {
    protected static int sharedCount = 0; // ONE static field shared by Base + Sub!
    private static final Object STATIC_LOCK = new Object();

    // BAD: getClass() is polymorphic!
    // BaseCounter locks BaseCounter.class; SubCounter locks SubCounter.class -> RACE!
    public void incrementBad() {
        synchronized (getClass()) {
            sharedCount++;
        }
    }

    // GOOD: fixed private static final lock object (same monitor for Base AND all subclasses!)
    public void incrementGood() {
        synchronized (STATIC_LOCK) {
            sharedCount++;
        }
    }
}`,
    rubric: ['Spots polymorphic getClass() returning subclass monitor'],
    tags: ['MCQ', 'Class Lock', 'Inheritance', 'Trap'],
  }),
  q({
    questionId: 'CON-OLC-022',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'If the same class com.app.Counter is loaded by TWO different ClassLoaders in the same JVM, do its static synchronized methods share the same class lock?',
    hint: 'In the JVM, what uniquely identifies a loaded **Class**?',
    mentalModel:
      'In the JVM, a class’s identity is **`(fully-qualified name + ClassLoader)`**! Two different ClassLoaders create **two completely distinct `Class<?>` objects** — each with its own separate `static` fields and its own **separate class-level monitor lock**!',
    answerMarkdown:
      '**Correct Answer: B.** Each ClassLoader creates its own distinct `Class<?>` object with its own separate monitor lock — so `static synchronized` methods do **not** block across ClassLoaders.',
    options: [
      { id: 'A', text: 'Yes — the JVM merges all classes with the same package name.' },
      { id: 'B', text: 'No — each ClassLoader creates a separate Class<?> object with its own monitor lock.' },
      { id: 'C', text: 'Yes, if the class is marked final.' },
      { id: 'D', text: 'It throws LinkageError immediately.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// In the JVM, a loaded class's true identity is:
//   (Fully-Qualified Class Name, Defining ClassLoader)
//
// Suppose URLClassLoader-A and URLClassLoader-B both load "com.app.Counter":
//   - Counter (loaded by A) -> Class object #1 -> static fields #1 -> class lock #1
//   - Counter (loaded by B) -> Class object #2 -> static fields #2 -> class lock #2
//
// static synchronized methods in A and B acquire DIFFERENT class locks (no blocking)!`,
    rubric: ['Knows class identity includes defining ClassLoader'],
    tags: ['MCQ', 'Class Lock', 'ClassLoader', 'Trap'],
  }),
  q({
    questionId: 'CON-OLC-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread A invokes synchronized instance method m1() on obj, and inside m1() it calls static synchronized method m2() of the same class. Which lock(s) does Thread A hold inside m2()?',
    hint: 'Does entering `m2()` release the lock held by `m1()`?',
    mentalModel:
      'Entering a nested `synchronized` method **never releases locks already held**! So inside `m2()`, Thread A holds **BOTH the object lock (`obj`) AND the class lock (`MyClass.class`)** simultaneously!',
    answerMarkdown:
      '**Correct Answer: C.** Inside `m2()`, Thread A holds **both `obj` (acquired by `m1()`) and `MyClass.class` (acquired by `m2()`)** simultaneously.',
    options: [
      { id: 'A', text: 'Only MyClass.class (obj is released when calling a static method).' },
      { id: 'B', text: 'Only obj.' },
      { id: 'C', text: 'Both obj AND MyClass.class simultaneously.' },
      { id: 'D', text: 'Deadlocks immediately with itself.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `class Demo {
    public synchronized void m1() {
        // Thread A acquires OBJECT lock: "this"
        m2(); // Calling static synchronized m2() does NOT release "this"!
    }         // Releases "this" AFTER m2() returns

    public static synchronized void m2() {
        // Thread A acquires CLASS lock: Demo.class
        // Inside m2(), Thread A holds BOTH monitors simultaneously:
        //   Thread.holdsLock(Demo.class) == true
        //   Thread.holdsLock(instance)   == true
    } // Releases Demo.class FIRST (LIFO order!)
}`,
    rubric: ['Knows nested synchronized calls accumulate both locks'],
    tags: ['MCQ', 'Nested Locks', 'synchronized'],
  }),
  q({
    questionId: 'CON-OLC-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A class has private static int total = 0; and an instance method public synchronized void add() { total++; }. Two threads call add() on two different instances. Is total thread-safe?',
    hint: 'Compare the **scope of `total`** vs the **scope of the lock `this`**!',
    mentalModel:
      '**No — classic concurrency bug!** `total` is **`static`** (shared across ALL instances!), while `public synchronized void add()` locks only on **`this`** (per instance!). Thread A locks `obj1`, Thread B locks `obj2`, and **both execute `total++` at the exact same time -> lost updates!** Fix: lock on a **`private static final Object`** (or use `AtomicInteger` / `static synchronized`)!',
    answerMarkdown:
      '**Correct Answer: B.** `total` is `static` (shared globally), but `synchronized` on an instance method locks only **`this`** — two different instances acquire different locks and race on `total++`!',
    options: [
      { id: 'A', text: 'Yes — synchronized automatically detects static fields and locks the Class object.' },
      { id: 'B', text: 'No — different instances lock on different `this` monitors, causing a race condition on static `total`.' },
      { id: 'C', text: 'Yes, because total++ is atomic for static ints.' },
      { id: 'D', text: 'Compile-time error.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// BROKEN: instance lock ("this") does NOT protect a static field!
class BrokenCounter {
    private static int total = 0; // Shared by ALL instances!

    public synchronized void addBad() {
        total++; // T1 locks obj1, T2 locks obj2 -> BOTH mutate static total -> LOST UPDATES!
    }
}

// FIXED Option 1: use static AtomicInteger (lock-free & fastest for counters!)
// FIXED Option 2: use static synchronized / private static final Object LOCK
class FixedCounter {
    private static final AtomicInteger safeTotal = new AtomicInteger(0);

    public void addGood() {
        safeTotal.incrementAndGet(); // Atomic across ALL instances & ALL threads!
    }
}`,
    rubric: ['Spots instance lock failing to protect static field'],
    tags: ['MCQ', 'Object Lock', 'Static Field', 'Trap'],
  }),
];
