import type { Question } from '../types.js';

const TS = '2026-12-29T16:20:00.000Z';
const BATCH = 'CON-TLOC-16';
const CONCEPT = 'concurrency.visibility-atomicity.threadlocal-and-memory-leak-prevention';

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
    tags: ['Concurrency', 'ThreadLocal', 'Memory Leak'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const THREAD_LOCAL_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-TLOC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is ThreadLocal in Java, and why is it used in multithreaded applications?',
    hint: 'Gives **each thread its own completely isolated copy** of a variable — achieving **thread safety via *thread confinement*** (zero locks, zero contention!) for **request context, trace IDs, and non-thread-safe helpers like `SimpleDateFormat`**!',
    mentalModel:
      'Think of **`ThreadLocal<T>`** as a **row of private lockers in a gym**: every worker thread walks up to the same locker bank (`ThreadLocal` variable), puts in its own key (implicitly `Thread.currentThread()`), and gets back **strictly its own private copy** of the value! Zero sharing means **zero race conditions and zero synchronization locks**! In Spring Boot/Java backends, it powers **MDC logging trace IDs**, **Spring Security `SecurityContextHolder`**, **JPA/JDBC transaction context**, and isolating legacy non-thread-safe utilities like `SimpleDateFormat`.',
    answerMarkdown: [
      '- **`ThreadLocal<T>`** provides **thread-confined variables**: each thread reads and writes its **own independent copy** of the value.',
      '- **How it ensures thread safety:** Eliminates sharing entirely (**thread confinement**) — no `synchronized`, no locks, no race conditions!',
      '- **Common real-world uses:**',
      '  - Request-scoped user/auth context (`SecurityContextHolder`).',
      '  - Distributed tracing / correlation IDs (`MDC` in SLF4J/Logback).',
      '  - Database connection / transaction binding (`TransactionSynchronizationManager`).',
      '  - Legacy non-thread-safe formatters (`SimpleDateFormat`, though prefer immutable `DateTimeFormatter` in Java 8+!).',
    ].join('\n'),
    codeSnippet: `public class ThreadLocalIntroDemo {
    // Always declare as private static final!
    private static final ThreadLocal<String> CURRENT_USER = new ThreadLocal<>();

    public static void main(String[] args) throws InterruptedException {
        Runnable handleRequest = () -> {
            String user = "user-" + Thread.currentThread().getName();
            CURRENT_USER.set(user);
            try {
                // Every thread sees STRICTLY its own isolated value — zero locks!
                System.out.println(Thread.currentThread().getName() + " -> " + CURRENT_USER.get());
            } finally {
                CURRENT_USER.remove(); // ALWAYS clean up in finally!
            }
        };

        Thread t1 = new Thread(handleRequest, "alice");
        Thread t2 = new Thread(handleRequest, "bob");
        t1.start(); t2.start();
        t1.join();  t2.join();
        // Output:
        // alice -> user-alice
        // bob   -> user-bob
    }
}`,
    rubric: ['Explains thread confinement and zero-lock safety', 'Gives real-world Spring/MDC examples'],
    tags: ['ThreadLocal', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-TLOC-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ThreadLocal maintain separate values for each thread?',
    hint: '**Counter-intuitive JDK fact:** The value is **NOT stored inside the `ThreadLocal` object**! It’s stored inside **`Thread.threadLocals`** (a **`ThreadLocalMap`** owned by **each `Thread` instance**), keyed by **`this` (`ThreadLocal`)**!',
    mentalModel:
      'Most candidates assume `ThreadLocal` holds a `ConcurrentHashMap<Thread, T>` — **wrong!** If it did, all threads would contend on that single map and have to lock or clean up dead threads! Java does the **exact reverse**: **every `Thread` object owns its own private `ThreadLocalMap threadLocals` field!** When you call `myLocal.set(value)`, it simply grabs `Thread.currentThread().threadLocals` and stores `(key = myLocal, value = value)` inside *that thread’s private map*! Zero cross-thread contention, zero locks, and instant garbage collection of the entire map when a non-pooled thread dies!',
    answerMarkdown: [
      '- Each `java.lang.Thread` instance contains a private field: **`ThreadLocal.ThreadLocalMap threadLocals`**.',
      '- **Direction of ownership:**',
      '  - **NOT** `ThreadLocal -> Map<Thread, Value>`',
      '  - **YES** `Thread -> ThreadLocalMap<WeakReference<ThreadLocal>, Value>`',
      '- **On `set(val)` / `get()`:** Calls `Thread.currentThread()`, retrieves *that* thread’s own `ThreadLocalMap`, and reads/writes the entry keyed by the `ThreadLocal` instance (`this`).',
      '- **Why this is brilliant:** Zero contention between threads (no `ConcurrentHashMap` locking needed!).',
    ].join('\n'),
    codeSnippet: `// Each Thread owns its own private ThreadLocalMap inside Thread.threadLocals:
//
//   Thread-1                                Thread-2
//   +-- threadLocals (ThreadLocalMap)       +-- threadLocals (ThreadLocalMap)
//       |-- [Weak(USER_CTX) -> "Alice"]         |-- [Weak(USER_CTX) -> "Bob"]
//       +-- [Weak(TRACE_ID) -> "tr-101"]        +-- [Weak(TRACE_ID) -> "tr-202"]
//
// ZERO cross-thread contention: USER_CTX.get() reads ONLY currentThread().threadLocals!`,
    rubric: ['Correctly places ThreadLocalMap inside Thread, keyed by ThreadLocal'],
    tags: ['ThreadLocal', 'ThreadLocalMap', 'Internals'],
  }),
  q({
    questionId: 'CON-TLOC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between ThreadLocal and a shared instance variable?',
    hint: '**Shared instance variable:** **ONE copy** on the Heap seen by **all threads** (needs locks/atomics). **`ThreadLocal`:** **ONE isolated copy *per thread*** (zero locks needed, **must call `remove()`** on pooled threads)!',
    mentalModel:
      'Think of a **shared instance variable** as a **single whiteboard in the middle of the office** — everyone writes to it at once, so you need locks/rules to prevent chaos! A **`ThreadLocal`** is a **personal notepad on every employee’s desk** — everyone writes freely with zero collisions, *as long as you wipe the notepad clean (`remove()`) before the next task borrows that desk (thread pool)!*',
    answerMarkdown: [
      '| Aspect | Shared Instance Variable | `ThreadLocal<T>` |',
      '|---|---|---|',
      '| **Copies in memory** | **1 copy** per object (shared by all threads) | **1 copy per thread** (isolated) |',
      '| **Thread safety** | Needs `synchronized` / `volatile` / `Atomic*` | Thread-safe by **confinement** (no locks) |',
      '| **Cross-thread communication** | **Yes** | **No** (threads don’t see each other’s value) |',
      '| **Memory leak risk** | Normal GC rules | **High in thread pools** if `remove()` is forgotten |',
      '| **Best use case** | Shared application state / counters / caches | Per-request context (trace ID, auth, transaction) |',
    ].join('\n'),
    codeSnippet: `class RequestProcessor {
    // 1. Shared instance/static field: 1 copy seen by ALL threads -> needs AtomicLong / lock!
    private static final AtomicLong TOTAL_REQUESTS = new AtomicLong();

    // 2. ThreadLocal: 1 isolated copy PER thread -> ZERO locks (just call remove() in finally!)
    private static final ThreadLocal<String> TRACE_ID = new ThreadLocal<>();

    public void handle(String traceId) {
        TOTAL_REQUESTS.incrementAndGet();
        TRACE_ID.set(traceId);
        try {
            processOrder();
        } finally {
            TRACE_ID.remove();
        }
    }
}`,
    rubric: ['Compares copy count, locking, cross-thread visibility, and leak risk'],
    tags: ['ThreadLocal', 'Comparison'],
  }),
  q({
    questionId: 'CON-TLOC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are set(), get(), remove(), and initialValue() methods in ThreadLocal?',
    hint: '**`set(v)`** stores for current thread; **`get()`** reads (or initializes via `initialValue()` / **`withInitial(Supplier)`**); **`remove()`** deletes entry (**mandatory in `finally`!**).',
    mentalModel:
      'I cover the **4 core lifecycle methods** + the **modern Java 8 factory**: **(1) `set(T value)`** binds `value` to the current thread inside its `ThreadLocalMap`. **(2) `get()`** returns the current thread’s value — if absent, it lazily calls **`initialValue()`**, stores the result, and returns it! **(3) `initialValue()`** (protected hook returning `null` by default) supplies the first value per thread — in Java 8+, prefer **`ThreadLocal.withInitial(() -> ...)`**! **(4) `remove()`** deletes the current thread’s entry completely (note: **crucially different from `set(null)`** — `remove()` deletes the `Entry` itself so `initialValue()` runs fresh next time and no stale entry lingers!).',
    answerMarkdown: [
      '- **`set(T value)`:** Stores `value` for the **current thread** in its `ThreadLocalMap`.',
      '- **`get()`:** Returns the current thread’s value. If not yet set, invokes `initialValue()`, stores it, and returns it.',
      '- **`initialValue()`:** Protected method providing the default initial value (defaults to `null`). In Java 8+, use **`ThreadLocal.withInitial(Supplier)`** instead!',
      '- **`remove()`:** **Deletes** the current thread’s entry from `ThreadLocalMap` (essential for **preventing memory leaks & stale data** in thread pools!).',
      '- **Subtle distinction:** `remove()` deletes the map entry completely; `set(null)` keeps an entry whose value is `null` (so `initialValue()` won’t re-run on the next `get()`!).',
    ].join('\n'),
    codeSnippet: `// Modern Java 8+ way: ThreadLocal.withInitial(Supplier) instead of anonymous initialValue() subclass!
private static final ThreadLocal<StringBuilder> BUFFER =
    ThreadLocal.withInitial(() -> new StringBuilder(64));

public String formatLine(String input) {
    try {
        StringBuilder sb = BUFFER.get(); // Lazily calls supplier if not set for this thread
        sb.setLength(0);
        sb.append("[TX] ").append(input);
        return sb.toString();
    } finally {
        BUFFER.remove(); // Deletes entry completely from ThreadLocalMap!
    }
}`,
    rubric: ['Explains all 4 methods + withInitial()', 'Notes remove() vs set(null)'],
    tags: ['ThreadLocal', 'API', 'withInitial'],
  }),
  q({
    questionId: 'CON-TLOC-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is InheritableThreadLocal, and how is it different from ThreadLocal?',
    hint: 'Copies the **parent thread’s value to a newly created child thread** at **`new Thread()` creation time** — **DOES NOT work automatically with reused `ExecutorService` thread pools!**',
    mentalModel:
      '**`InheritableThreadLocal<T>`** extends `ThreadLocal<T>` so that **when a parent thread calls `new Thread(child)`**, the child automatically **inherits a copy** of the parent’s value! *(You can even override `childValue(T parentValue)` to clone or transform it!)* **Now drop the senior-level caveat:** **`InheritableThreadLocal` BREAKS with `ExecutorService` thread pools!** Because pooled worker threads are **created once and reused across thousands of tasks** — the child inherits only the value from the moment the pool thread was *born*, NOT the value of the task currently calling `pool.submit()`! *(For thread pools, explicitly capture & restore context in a `TaskDecorator` / wrapper, or use **Java 21 `ScopedValue`** / Spring/Micrometer Context Propagation!)*',
    answerMarkdown: [
      '| Aspect | `ThreadLocal<T>` | `InheritableThreadLocal<T>` |',
      '|---|---|---|',
      '| **Visible to child thread?** | **No** (child starts with `initialValue()`) | **Yes** (copied at **`new Thread()`** creation time!) |',
      '| **Later parent updates visible to child?** | No | **No** (shallow copy made once at creation) |',
      '| **Transform hook** | None | `protected T childValue(T parentValue)` |',
      '| **Works with `ExecutorService` pools?** | No | **NO!** (Reused threads keep old/empty context!) |',
    ].join('\n'),
    codeSnippet: `private static final InheritableThreadLocal<String> TRACE_CTX = new InheritableThreadLocal<>();

public static void main(String[] args) throws InterruptedException {
    TRACE_CTX.set("trace-abc-123");
    try {
        // Child thread created via new Thread() INHERITS "trace-abc-123"!
        Thread child = new Thread(() ->
            System.out.println("[Child] Inherited trace: " + TRACE_CTX.get()) // trace-abc-123
        );
        child.start();
        child.join();
    } finally {
        TRACE_CTX.remove();
    }
    // WARNING: Does NOT automatically propagate when calling executor.submit(task)!
}`,
    rubric: ['Distinguishes child inheritance at creation time', 'Highlights ExecutorService thread-pool limitation'],
    tags: ['InheritableThreadLocal', 'Context Propagation', 'Trap'],
  }),
  q({
    questionId: 'CON-TLOC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ThreadLocal internally store values, and what is the role of ThreadLocalMap?',
    hint: '**`ThreadLocalMap`** is a custom open-addressed hash table (`Entry[] table`) using **linear probing** (NOT linked lists!). Each **`Entry extends WeakReference<ThreadLocal<?>>`**: **`key` = WEAK**, **`value` = STRONG**!',
    mentalModel:
      'Interviewers love the **exact data-structure internals** of `ThreadLocalMap` — **three details stand out**: **(1) Linear probing hash table** (instead of `HashMap`’s linked-list/tree buckets), using a special golden-ratio hash increment **`0x61c88647`** to scatter keys evenly across power-of-2 table slots! **(2) Entry structure:** **`static class Entry extends WeakReference<ThreadLocal<?>>`** — meaning the **`ThreadLocal` KEY is weakly referenced**, while the **`value` object is STRONGLY referenced!** **(3) Lazy expunging:** When a `ThreadLocal` key gets GC’d, the entry becomes **stale (`key == null, value != null`)** — `ThreadLocalMap` only cleans up stale entries lazily during subsequent `get()`/`set()`/`remove()` calls, *which is exactly why forgotten `remove()` calls leak `value` in long-lived thread pools!*',
    answerMarkdown: [
      '- **`ThreadLocalMap`** is a custom hash map inside each `Thread` (`Thread.threadLocals`).',
      '- **Collision handling:** **Open addressing with linear probing** (unlike `HashMap`’s separate chaining).',
      '- **Hashing:** Golden-ratio increment `0x61c88647` spreads `ThreadLocal` keys evenly across a power-of-2 `Entry[]` array.',
      '- **Entry reference types (THE KEY FACT):**',
      '  - **`key` (`ThreadLocal<?>`):** **`WeakReference`** (GC’d when no strong reference remains).',
      '  - **`value` (`Object`):** **Strong reference!** (NOT GC’d until `remove()`, overwritten, or lazily expunged, or the `Thread` dies!)',
    ].join('\n'),
    codeSnippet: `// Exact JDK reference chain inside ThreadLocalMap:
//
//   Thread (ALIVE in pool!)
//     └── threadLocals (ThreadLocalMap)
//           └── Entry[] table
//                 └── Entry extends WeakReference<ThreadLocal<?>>
//                       ├── referent (key)  --[WEAK ref]-->   ThreadLocal instance (can be GC'd -> null!)
//                       └── value           --[STRONG ref]--> UserContext (10MB!)  <-- LEAKS if remove() skipped!
//
//   Once key is GC'd, Entry has (key == null, value == 10MB) -> "STALE ENTRY"!
//   Only guaranteed freed when remove() is called OR the Thread terminates!`,
    rubric: ['Names open addressing / linear probing', 'Identifies WeakReference key vs Strong value reference'],
    tags: ['ThreadLocalMap', 'WeakReference', 'Internals'],
  }),
  q({
    questionId: 'CON-TLOC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why can ThreadLocal cause memory leaks, especially when used with thread pools?',
    hint: '**Two-part chain:** **(1) Thread stays alive forever** in the pool (so its `ThreadLocalMap` never dies!), and **(2) `Entry` has a `WEAK` key but a `STRONG` value** — even after the `ThreadLocal` key is GC’d (`key == null`), the **`value` remains strongly reachable** and leaks until `OutOfMemoryError`!',
    mentalModel:
      'Trace the exact **4-step leak chain** — interviewers nod immediately when you say it this clearly: **(1)** A Tomcat/Executor **thread pool keeps worker threads alive indefinitely**. **(2)** Each worker thread holds a **strong reference** to its `ThreadLocalMap` and its `Entry[]` array. **(3)** Each `Entry` has a **`WeakReference` key** (`ThreadLocal`), **but a STRONG reference to `value`** (say a 5MB `UserSession` or `HttpServletRequest`!). **(4)** If the `ThreadLocal` is later discarded/redeployed *without calling `remove()`*, GC collects the **key** (making `entry.key == null`), **leaving `entry.value` trapped in Heap memory forever** as long as that pool thread never executes another `get()`/`set()`/`remove()` that happens to expunge that slot — eventually causing **`OutOfMemoryError: Java heap space`!**',
    answerMarkdown: [
      '**The exact memory leak chain:**',
      '1. `ThreadPool` worker thread stays alive indefinitely.',
      '2. `Thread` → strongly references `ThreadLocalMap` → strongly references `Entry[]`.',
      '3. `Entry` holds **`WeakReference<ThreadLocal>` (key)** + **STRONG reference (value)**.',
      '4. If `remove()` is never called (and especially if the `ThreadLocal` itself is GC’d / app classloader redeployed), `key` becomes `null` while **`value` stays strongly reachable** and cannot be GC’d!',
      '5. Over thousands of requests, leaked values accumulate → **`OutOfMemoryError`** (and even **security leaks** via stale data bleeding across requests!).',
    ].join('\n'),
    codeSnippet: `// WITHOUT remove() in finally (MEMORY + SECURITY LEAK in Tomcat/ExecutorService!):
public void handleRequest(User user) {
    USER_CONTEXT.set(new HeavyUserContext(user)); // e.g., 2 MB payload
    processBusinessLogic();
    // Missing USER_CONTEXT.remove()!
    // Thread returns to pool holding STRONG ref to HeavyUserContext FOREVER!
}

// WITH try { ... } finally { remove(); } (ZERO LEAK!):
public void handleRequestSafely(User user) {
    USER_CONTEXT.set(new HeavyUserContext(user));
    try {
        processBusinessLogic();
    } finally {
        USER_CONTEXT.remove(); // IMMEDIATELY clears Entry & releases 2 MB for GC!
    }
}`,
    rubric: ['Traces Thread -> ThreadLocalMap -> Entry(Weak key, Strong value)', 'Explains why thread pools amplify leaks'],
    tags: ['Memory Leak', 'Thread Pool', 'WeakReference'],
  }),
  q({
    questionId: 'CON-TLOC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the best practices for using ThreadLocal to prevent memory leaks?',
    hint: 'Hit the **5 golden rules**: **(1) Always `remove()` in `finally`**, **(2) Declare `private static final`**, **(3) Store small immutable objects**, **(4) Avoid in thread pools when you can pass params explicitly**, and **(5) Consider Java 21 `ScopedValue`**!',
    mentalModel:
      'I always share these **5 practical production rules**: **(1) Always wrap in `try { set/work } finally { threadLocal.remove(); }`** — even if an exception is thrown! *(In Spring/Servlets, do it in a `Filter` / `HandlerInterceptor` `finally` block!)* **(2) Declare `private static final`** so you don’t allocate thousands of duplicate `ThreadLocal` keys. **(3) Don’t store huge mutable objects** when an ID/small immutable record works. **(4) Prefer explicit method parameters** over hidden `ThreadLocal` magic when practical. **(5) On Java 21+ / virtual threads, consider `ScopedValue`** for automatic, leak-proof context scoping!',
    answerMarkdown: [
      '1. **Always call `remove()` in a `finally` block** (guarantees cleanup even when exceptions occur).',
      '2. **Declare as `private static final`** (one shared key instance, prevents duplicate entries & accidental retention).',
      '3. **Keep stored values small & immutable** (e.g., trace ID / user ID instead of entire entity graphs).',
      '4. **Centralize cleanup in framework boundaries** (Servlet `Filter`, Spring `HandlerInterceptor`, or `TaskDecorator`).',
      '5. **Use `remove()`, NOT `set(null)`** (`set(null)` leaves the entry behind in `ThreadLocalMap`).',
      '6. **Modern Java 21+ alternative:** Prefer **`ScopedValue`** (automatically unbound when scope exits — impossible to leak!).',
    ].join('\n'),
    codeSnippet: `// Production Servlet Filter / Interceptor pattern:
public class TraceContextFilter implements Filter {
    private static final ThreadLocal<String> TRACE_ID = new ThreadLocal<>();

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        TRACE_ID.set(UUID.randomUUID().toString());
        try {
            chain.doFilter(req, res);
        } finally {
            // GUARANTEED cleanup even if controller throws an exception!
            TRACE_ID.remove();
        }
    }
}`,
    rubric: ['Names finally remove(), private static final, small values, and ScopedValue'],
    tags: ['ThreadLocal', 'Best Practice', 'Memory Leak'],
  }),
  q({
    questionId: 'CON-TLOC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A web application uses ThreadLocal to store user request information. The application uses a thread pool to handle requests. What problems can occur if remove() is not called after processing a request?',
    hint: '**Two catastrophic bugs:** **(1) Cross-request data leak (SECURITY BUG!)** — Request B sees Request A’s user/auth info! **(2) Memory leak (`OutOfMemoryError`)** — request objects stay trapped in pooled threads forever!',
    mentalModel:
      'There are **two severe production bugs** — always mention **the security bug first**, because interviewers love seeing production awareness! **(1) Cross-request data contamination (Critical Security Bug):** Tomcat/Jetty reuses the same worker thread for the next customer’s HTTP request. If Request 1 (Alice) forgot `remove()`, Request 2 (Bob — or an unauthenticated endpoint!) can accidentally read **Alice’s user ID, JWT, or tenant ID!** **(2) Memory Leak (`OutOfMemoryError`):** Because pooled worker threads never die, every large user context object remains strongly referenced in `ThreadLocalMap` forever!',
    answerMarkdown: [
      '1. **Security / Data Contamination Bug (Critical!):** The next HTTP request reusing the same worker thread can accidentally read the **previous user’s session, tenant ID, or permissions** (e.g., if Request 2 hits an early branch that doesn’t overwrite the `ThreadLocal`).',
      '2. **Memory Leak (`OutOfMemoryError`):** Request context objects stay strongly referenced inside long-lived pool threads until overwritten or expunged.',
      '3. **Hard-to-reproduce bugs:** Works fine in single-user dev tests, explodes randomly under concurrent production traffic!',
    ].join('\n'),
    codeSnippet: `// REAL-WORLD SECURITY INCIDENT PATTERN:
// 1. Thread "http-nio-exec-5" handles Alice's request -> USER_ID.set("alice")
//    Exception thrown -> NO finally { USER_ID.remove(); } -> thread returns to pool WITH "alice"!
// 2. Thread "http-nio-exec-5" handles anonymous/public request -> skips auth set()
//    Code calls USER_ID.get() -> RETURNS "alice" TO THE WRONG USER!

// FIX: Always clear in a top-level Filter finally block:
try {
    filterChain.doFilter(request, response);
} finally {
    USER_ID.remove(); // Guaranteed clean slate for next request!
}`,
    rubric: ['Identifies BOTH cross-request security leak AND memory leak'],
    tags: ['Scenario', 'Security Bug', 'Thread Pool'],
  }),
  q({
    questionId: 'CON-TLOC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A developer stores a large object in a ThreadLocal variable inside a long-lived worker thread. The task completes, but the thread remains alive. Can the object be garbage-collected? Explain.',
    hint: '**No!** While the **worker thread stays alive** and **`remove()` hasn’t been called**, the chain **`Thread → ThreadLocalMap → Entry.value → LargeObject`** is a **100% strong reference** — GC **cannot touch it!**',
    mentalModel:
      '**No — it CANNOT be garbage-collected!** As long as the worker thread remains alive, it holds a **strong reference** to its `ThreadLocalMap`, which strongly references the `Entry`, which strongly references **`LargeObject`**! Even if you set your outer `ThreadLocal` variable to `null` (so the *weak key* gets collected!), **`LargeObject` itself is STILL strongly reachable via `Entry.value`** — it stays stuck in Heap memory until you call **`remove()`**, overwrite it with `set(...)`, another map operation lazily expunges that stale slot, or the **worker thread finally terminates**!',
    answerMarkdown: [
      '- **No**, the large object **cannot be garbage-collected** as long as:',
      '  1. The worker thread remains alive, AND',
      '  2. `remove()` (or overwriting `set()`) has not been called, AND',
      '  3. No subsequent `ThreadLocalMap` probe lazily expunged that stale entry.',
      '- **Why:** Even though `Entry` holds a `WeakReference` to the **`ThreadLocal` key**, it holds a **STRONG reference to the `value`**!',
      '- **Fix:** Always call `largeObjectLocal.remove()` in a `finally` block right when the task finishes.',
    ].join('\n'),
    codeSnippet: `// Reference reachability while worker thread is alive in pool:
// GC Root (Live Thread)
//   ──(STRONG)──> ThreadLocalMap
//                   ──(STRONG)──> Entry
//                                   ├──(WEAK)────> ThreadLocal key (may become null)
//                                   └──(STRONG)──> byte[50_000_000]  <-- CANNOT BE GC'd!

// Fix:
try {
    LARGE_BUFFER.set(new byte[50_000_000]);
    process();
} finally {
    LARGE_BUFFER.remove(); // Cuts strong ref immediately -> 50 MB GC'd right away!
}`,
    rubric: ['Answers No with GC root -> strong value reference chain'],
    tags: ['Scenario', 'GC', 'Memory Leak'],
  }),
  q({
    questionId: 'CON-TLOC-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple requests are processed sequentially by the same thread in a thread pool. The second request unexpectedly accesses data belonging to the first request. How could ThreadLocal be responsible, and how would you fix it?',
    hint: '**Cause:** Thread pool **reuses the same thread** (`ThreadLocalMap` persists across tasks!) and Request 1 **forgot `remove()`**! **Fix:** **`try { set(); handle(); } finally { remove(); }`** at request entry point!',
    mentalModel:
      'Because **thread pools reuse threads**, a worker thread’s `ThreadLocalMap` **lives right across requests**! Request 1 called `context.set(user1)` and finished (maybe threw an exception!) **without calling `context.remove()`**. When Request 2 landed on that exact same worker thread and called `context.get()` before overwriting it (e.g., on an error path or public route), it read **Request 1’s leftover data!** The fix is rock-solid: **always call `context.remove()` inside a `finally` block** at the outermost request/task boundary — and never assume a pooled thread starts clean!',
    answerMarkdown: [
      '- **Why it happened:** Pooled threads persist across tasks — so `ThreadLocalMap` retains values written by Request 1 if `remove()` wasn’t called (especially when an exception bypassed normal cleanup).',
      '- **Fix:**',
      '  1. Always clear with **`context.remove()` in a `finally` block** at the outermost layer (Servlet `Filter`, `HandlerInterceptor`, or `Runnable` wrapper).',
      '  2. Optionally also defensively overwrite/reset at the start of every request.',
      '  3. Write a unit test reusing a `Executors.newSingleThreadExecutor()` to assert Request 2 sees `null` after Request 1 finishes/throws!',
    ].join('\n'),
    codeSnippet: `// Wrapper guaranteeing ZERO cross-request data bleed on reused ExecutorService threads:
public Runnable wrapWithCleanContext(String tenantId, Runnable task) {
    return () -> {
        TenantContext.set(tenantId);
        try {
            task.run();
        } finally {
            // Even if task.run() throws an exception, next request on this thread sees NULL!
            TenantContext.remove();
        }
    };
}`,
    rubric: ['Explains thread reuse retaining ThreadLocalMap', 'Shows finally remove() wrapper'],
    tags: ['Scenario', 'Thread Pool', 'Stale Data'],
  }),
  q({
    questionId: 'CON-TLOC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You need to store transaction context or request tracing information across multiple methods executed by the same thread. How would you implement this using ThreadLocal, and how would you ensure proper cleanup?',
    hint: 'Create a dedicated **`RequestContextHolder`** with **`private static final ThreadLocal<RequestContext>`**, clean `set()/get()/clear()` helpers (or **`AutoCloseable` scope for `try-with-resources`**!), and invoke `clear()` in a top-level **`finally` block**!',
    mentalModel:
      'I show a **production-grade `RequestContextHolder` using `try-with-resources` (`AutoCloseable`)** — interviewers love this because it makes forgetting `remove()` almost impossible! You store an **immutable `record RequestContext(String traceId, String userId)`** inside a `private static final ThreadLocal<RequestContext>`. Your `open(ctx)` method sets the context and returns a tiny `AutoCloseable` whose `close()` calls **`CONTEXT.remove()`** — so any Servlet filter or message consumer simply writes **`try (var ignored = RequestContextHolder.open(ctx)) { service.handle(); }`** and every downstream controller/service/repository method calls `RequestContextHolder.get()` cleanly without polluting every method signature!',
    answerMarkdown: [
      '1. Encapsulate context in an **immutable `record`** (e.g., `traceId`, `userId`, `txId`).',
      '2. Store it in a **`private static final ThreadLocal<RequestContext>`** inside a dedicated holder class.',
      '3. Expose an **`AutoCloseable` scope** (`try-with-resources`) so `close()` always calls `CONTEXT.remove()` automatically — even on exceptions!',
      '4. For async handoffs (`CompletableFuture` / `ExecutorService`), explicitly capture `RequestContextHolder.get()` on the caller thread and reopen it inside the worker task.',
    ].join('\n'),
    codeSnippet: `record RequestContext(String traceId, String userId) {}

public final class RequestContextHolder {
    private static final ThreadLocal<RequestContext> CONTEXT = new ThreadLocal<>();

    private RequestContextHolder() {}

    // Returns AutoCloseable so callers use try-with-resources -> impossible to forget remove()!
    public static AutoCloseable open(RequestContext ctx) {
        RequestContext previous = CONTEXT.get(); // Supports nested scopes safely!
        CONTEXT.set(ctx);
        return () -> {
            if (previous == null) {
                CONTEXT.remove(); // Restores clean slate & prevents memory leak!
            } else {
                CONTEXT.set(previous);
            }
        };
    }

    public static RequestContext current() {
        return CONTEXT.get();
    }
}

// Usage in Servlet Filter / Kafka Listener:
// try (var scope = RequestContextHolder.open(new RequestContext("tr-99", "alice"))) {
//     orderService.placeOrder(); // Any deep method calls RequestContextHolder.current()!
// } // AUTOMATICALLY calls CONTEXT.remove() here!`,
    rubric: ['Uses immutable record + private static final ThreadLocal', 'Shows try-with-resources AutoCloseable cleanup'],
    tags: ['Scenario', 'Architecture', 'AutoCloseable'],
  }),
  q({
    questionId: 'CON-TLOC-013',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In ThreadLocalMap.Entry (which extends WeakReference<ThreadLocal<?>>), which reference is WEAK and which is STRONG?',
    hint: 'Remember **why** `ThreadLocal` leaks values in thread pools!',
    mentalModel:
      'The **`ThreadLocal` key** is held via a **`WeakReference`** (so GC can collect it when unreferenced), while the **associated `value` object** is held via a **STRONG reference** — which is precisely why values leak when `remove()` isn’t called on long-lived pooled threads!',
    answerMarkdown:
      '**Correct Answer: B.** The **`ThreadLocal` key** is a **`WeakReference`**, and the **`value`** is a **strong reference**.',
    options: [
      { id: 'A', text: 'Both key and value are weak references.' },
      { id: 'B', text: 'The ThreadLocal key is a WeakReference; the value is a strong reference.' },
      { id: 'C', text: 'The ThreadLocal key is strong; the value is a WeakReference.' },
      { id: 'D', text: 'Both key and value are strong references.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Inside ThreadLocal.ThreadLocalMap.Entry:
//
//   static class Entry extends WeakReference<ThreadLocal<?>> {
//       Object value; // STRONG reference!
//       Entry(ThreadLocal<?> k, Object v) {
//           super(k);  // Key is WEAK (GC'd when unreferenced)
//           value = v; // Value is STRONG (LEAKS if remove() forgotten on pooled thread!)
//       }
//   }`,
    rubric: ['Knows Weak key vs Strong value in ThreadLocalMap.Entry'],
    tags: ['MCQ', 'ThreadLocalMap', 'WeakReference', 'Trap'],
  }),
  q({
    questionId: 'CON-TLOC-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'You set a trace ID inside an InheritableThreadLocal in a controller and submit a task to a pre-warmed ExecutorService thread pool. Will the pooled worker thread see the new trace ID?',
    hint: 'When does **`InheritableThreadLocal`** copy values from parent to child?',
    mentalModel:
      '**No!** `InheritableThreadLocal` copies the parent’s value **ONLY at `new Thread()` creation time**! Pre-warmed pooled threads were already created earlier and are merely **reused** — so they will NOT automatically inherit the controller’s new trace ID!',
    answerMarkdown:
      '**Correct Answer: B.** `InheritableThreadLocal` copies values **only when a new `Thread` is constructed** — NOT when submitting tasks to already-created threads in an `ExecutorService`.',
    options: [
      { id: 'A', text: 'Yes — ExecutorService automatically copies InheritableThreadLocal on every submit().' },
      { id: 'B', text: 'No — values are copied only at new Thread() creation time, not on pooled task reuse.' },
      { id: 'C', text: 'Yes, if the pool uses FixedThreadPool.' },
      { id: 'D', text: 'It throws IllegalStateException.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// InheritableThreadLocal copies ONLY at new Thread() creation time — NOT pool reuse!
// For ExecutorService thread pools, explicitly capture & restore context around the task:
String traceId = TRACE.get(); // Capture on caller thread!
executor.submit(() -> {
    TRACE.set(traceId);       // Restore on pooled worker thread!
    try {
        doWork();
    } finally {
        TRACE.remove();       // ALWAYS clean up before worker returns to pool!
    }
});`,
    rubric: ['Knows InheritableThreadLocal fails on reused ExecutorService threads'],
    tags: ['MCQ', 'InheritableThreadLocal', 'Thread Pool'],
  }),
  q({
    questionId: 'CON-TLOC-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the recommended modifier combination when declaring a ThreadLocal field in a Java class?',
    hint: 'Avoid creating **duplicate `ThreadLocal` key instances** per object!',
    mentalModel:
      'Always declare `ThreadLocal` as **`private static final`**! Making it `static` ensures one single key instance per class (instead of multiplying entries in every thread’s `ThreadLocalMap` for every object created), and `final` guarantees the key reference itself is never accidentally reassigned!',
    answerMarkdown:
      '**Correct Answer: C.** **`private static final`** ensures a single reusable `ThreadLocal` key per class, encapsulates access, and prevents accidental reassignment.',
    options: [
      { id: 'A', text: 'public volatile' },
      { id: 'B', text: 'protected transient' },
      { id: 'C', text: 'private static final' },
      { id: 'D', text: 'public static (non-final)' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// Always declare ThreadLocal fields as "private static final":
//   - private : encapsulates access through clean helper methods
//   - static  : ONE key instance per class (avoids multiplying entries in ThreadLocalMap!)
//   - final   : key reference can never be accidentally reassigned
private static final ThreadLocal<RequestContext> CONTEXT = new ThreadLocal<>();`,
    rubric: ['Selects private static final for ThreadLocal declarations'],
    tags: ['MCQ', 'ThreadLocal', 'Best Practice'],
  }),
  q({
    questionId: 'CON-TLOC-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which modern Java (Project Loom / JDK 21+) feature is designed to replace ThreadLocal for safe, leak-free, immutable context sharing across virtual threads?',
    hint: 'It automatically **unbinds context when its lambda/scope exits** — making memory leaks impossible!',
    mentalModel:
      '**`ScopedValue`** (introduced as preview in Java 21, finalized in modern JDKs)! Unlike `ThreadLocal` (mutable, unbounded lifetime, memory leaks if you forget `remove()`, heavy per-thread map copies for millions of virtual threads), **`ScopedValue`** is **immutable, strictly bounded to a `where(...).run(...)` lexical scope, automatically cleaned up on exit, and cheaply inherited by structured-concurrency child tasks!**',
    answerMarkdown:
      '**Correct Answer: B.** **`ScopedValue`** replaces `ThreadLocal` for immutable, bounded-lifetime context sharing — automatically cleaned up when the scope exits and optimized for millions of virtual threads.',
    options: [
      { id: 'A', text: 'WeakHashMap' },
      { id: 'B', text: 'ScopedValue' },
      { id: 'C', text: 'AtomicReference' },
      { id: 'D', text: 'InheritableThreadLocal' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Modern Java (Project Loom / JDK 21+): ScopedValue replaces ThreadLocal!
//   - Immutable (cannot be mutated mid-request)
//   - Strictly bounded to lexical scope (auto-cleaned on exit — ZERO memory leaks!)
//   - Ultra-lightweight for millions of virtual threads!
//
// static final ScopedValue<String> USER_ID = ScopedValue.newInstance();
// ScopedValue.where(USER_ID, "alice").run(() -> handleRequest());`,
    rubric: ['Identifies ScopedValue as modern leak-free replacement for ThreadLocal'],
    tags: ['MCQ', 'ScopedValue', 'Virtual Threads'],
  }),
];
