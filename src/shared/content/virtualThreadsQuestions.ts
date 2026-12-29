import type { Question } from '../types.js';

const TS = '2026-12-29T18:05:00.000Z';
const BATCH = 'CON-VT-24';
const CONCEPT = 'concurrency.async-virtual-threads.java-21-virtual-threads-project-loom';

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
    groupName: 'Async & Virtual Threads',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'VirtualThreads', 'Java21', 'ProjectLoom'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const VIRTUAL_THREADS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-VT-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are Virtual Threads in Java, and why were they introduced in Project Loom?',
    hint: 'Lightweight, **JVM-managed threads** (finalized in **Java 21, JEP 444**) that let you write **simple thread-per-request blocking code** while achieving **reactive-level I/O scalability** (millions of concurrent tasks)!',
    mentalModel:
      'For years, Java forced an ugly trade-off:\n1. **Simple thread-per-request code** (easy to read, debug, profile) — **limited to a few thousand threads** because each OS platform thread costs ~1 MB stack + kernel overhead.\n2. **Reactive / async callbacks** (WebFlux, RxJava, chained `CompletableFuture`) — **great scalability**, *horrible* stack traces, debugging, and code complexity!\n\n**Project Loom’s Virtual Threads (Java 21)** give you the **best of both worlds**: they are cheap, JVM-managed `java.lang.Thread` instances (a few hundred bytes to a few KB on the heap!). Whenever a virtual thread hits blocking I/O (`sleep`, socket read, JDBC wait), the **JVM unmounts it from the OS thread** so millions of waiting tasks coexist effortlessly with **clean, linear, debuggable code**!',
    answerMarkdown: [
      '- **Virtual Threads** (Java 21, JEP 444) are **lightweight, user-mode threads managed by the JVM**, not the OS.',
      '- **Why introduced:** Enable **high-throughput, thread-per-request** applications for blocking I/O without the complexity of reactive frameworks or the memory/OS cost of platform threads.',
      '- **Same `Thread` API:** Existing blocking JDBC/HTTP/socket code, try/catch, and stack traces all work naturally.',
    ].join('\n'),
    codeSnippet: `// Spawning 100,000 concurrent sleeping tasks:
// - Platform threads: likely OOM or OS crash (~100 GB stack reservation!)
// - Virtual threads: completes cleanly in ~1 second with tiny heap usage!
try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 100_000; i++) {
        executor.submit(() -> {
            Thread.sleep(Duration.ofSeconds(1));
            return 1;
        });
    }
} // Auto-closes and waits for all 100,000 virtual threads to finish!`,
    rubric: [
      'Defines virtual threads as lightweight JVM-managed threads (Java 21 / JEP 444)',
      'Explains thread-per-request scalability without reactive callback complexity',
      'Notes they are unmounted during blocking I/O',
    ],
  }),
  q({
    questionId: 'CON-VT-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between platform threads and virtual threads?',
    hint: '**Platform = 1:1 wrapper around an OS thread** (~1 MB stack, expensive, pooled). **Virtual = M:N JVM-managed thread** (tiny heap stack chunk, always daemon, never pooled)!',
    mentalModel:
      'Memorize these 6 crisp contrasts — interviewers love a fast, structured comparison:\n- **Mapping:** Platform = `1:1` with OS thread; Virtual = `M:N` multiplexed onto carrier platform threads.\n- **Memory:** Platform = fixed ~1 MB native stack; Virtual = resizable heap stack chunk (starts at hundreds of bytes).\n- **Count:** Platform = thousands; Virtual = **millions**.\n- **Daemon & Priority:** Virtual threads are **always daemon** (`setDaemon(false)` throws!) and have fixed `NORM_PRIORITY`.\n- **Pooling:** Platform threads = **should be pooled**; Virtual threads = **never pool** (create a new one per task!).\n- **Best workload:** Platform = CPU-bound; Virtual = **high-concurrency blocking I/O**.',
    answerMarkdown: [
      '| Feature | Platform Thread | Virtual Thread (Java 21) |',
      '| --- | --- | --- |',
      '| **Managed by** | Operating System (1:1) | JVM (M:N over carrier threads) |',
      '| **Stack memory** | Fixed native stack (~1 MB+) | Dynamic heap stack chunk (tiny when idle) |',
      '| **Scalability** | Thousands | **Millions** |',
      '| **Daemon status** | Configurable | **Always daemon** |',
      '| **Pooling** | Pool them (`ThreadPoolExecutor`) | **Never pool** (one per task) |',
      '| **Best for** | CPU-bound work | High-concurrency blocking I/O |',
    ].join('\n'),
    codeSnippet: `Thread platform = Thread.ofPlatform().name("plat-1").start(() -> {
    System.out.println("Platform isVirtual=" + Thread.currentThread().isVirtual()
        + " daemon=" + Thread.currentThread().isDaemon());
});

Thread virtual = Thread.ofVirtual().name("virt-1").start(() -> {
    System.out.println("Virtual isVirtual=" + Thread.currentThread().isVirtual()
        + " daemon=" + Thread.currentThread().isDaemon());
});

platform.join(); // Platform isVirtual=false daemon=false
virtual.join();  // Virtual  isVirtual=true  daemon=true`,
    rubric: [
      'Contrasts 1:1 OS vs M:N JVM mapping',
      'Contrasts memory, count, daemon status, and pooling recommendation',
    ],
  }),
  q({
    questionId: 'CON-VT-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do virtual threads work internally, and what are carrier threads?',
    hint: 'Virtual threads are **mounted onto a pool of platform *carrier* threads** (`ForkJoinPool` FIFO mode). On blocking I/O, the JVM **captures the virtual thread’s stack chunk to the heap** (**continuation yield**) and **unmounts** it — freeing the carrier thread immediately!',
    mentalModel:
      'Think of **carrier threads** as **CPU desks** (a small `ForkJoinPool`, defaulting to `availableProcessors()` platform threads) and **virtual threads** as **workers with clipboards**:\n1. When a virtual thread has work to run, the JVM **mounts** it onto a free carrier thread and runs it.\n2. When it hits a blocking JDK call (like `socket.read()`, `Thread.sleep()`, `LockSupport.park()`, `ReentrantLock.lock()`), the JVM saves its **continuation (stack frames)** as a lightweight **stack chunk object on the heap** and **unmounts** it!\n3. The carrier thread immediately picks up **another** ready virtual thread — zero OS blocking!\n4. When the I/O event finishes, the virtual thread is placed back into the scheduler queue and **resumes** on *any* available carrier thread.',
    answerMarkdown: [
      '- **Carrier thread:** A platform thread (inside the JVM’s dedicated **`ForkJoinPool`**) that actually executes a virtual thread’s bytecode on the CPU.',
      '- **Mounting:** JVM assigns a runnable virtual thread to an available carrier thread.',
      '- **Unmounting (continuation yield):** On blocking JDK operations, the virtual thread’s stack frames are copied to a **heap stack chunk**, freeing the carrier thread for other virtual threads.',
      '- **Resumption:** Once I/O completes, the virtual thread is re-queued and can resume on a **different** carrier thread.',
    ].join('\n'),
    codeSnippet: `// Watch a virtual thread hop carrier threads across Thread.sleep()!
Thread.ofVirtual().start(() -> {
    System.out.println("Before sleep: " + Thread.currentThread());
    try { Thread.sleep(50); } catch (InterruptedException ignored) {}
    System.out.println("After sleep:  " + Thread.currentThread());
}).join();
// Sample output (notice carrier worker number can change after unmount/remount!):
// Before sleep: VirtualThread[#21]/runnable@ForkJoinPool-1-worker-1
// After sleep:  VirtualThread[#21]/runnable@ForkJoinPool-1-worker-3`,
    rubric: [
      'Defines carrier thread as platform thread in ForkJoinPool',
      'Explains mounting, unmounting via heap stack chunk/continuation, and remounting on possibly different carrier',
    ],
  }),
  q({
    questionId: 'CON-VT-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Java schedule virtual threads onto platform threads?',
    hint: 'Using a **dedicated work-stealing `ForkJoinPool` running in FIFO mode** (separate from `ForkJoinPool.commonPool()`!), sized to **`availableProcessors()`** by default — **cooperatively scheduled** (no preemptive time-slicing!).',
    mentalModel:
      'Key details that separate senior candidates from surface-level answers:\n1. **Dedicated FIFO `ForkJoinPool`:** Separate from `commonPool()`, so virtual threads never collide with parallel streams. Parallelism defaults to **`Runtime.getRuntime().availableProcessors()`** (configurable via `-Djdk.virtualThreadScheduler.parallelism`).\n2. **Work-stealing:** Idle carrier threads steal ready virtual threads from busy carriers’ queues.\n3. **Cooperative scheduling:** Virtual threads yield automatically on **blocking JDK calls** — there is **no OS-style preemptive time-slicing**! That’s why a tight infinite CPU loop inside a virtual thread can monopolize its carrier thread.',
    answerMarkdown: [
      '- Scheduled by a **dedicated JVM `ForkJoinPool` in FIFO mode** (distinct from `ForkJoinPool.commonPool()`).',
      '- **Default parallelism:** `Runtime.getRuntime().availableProcessors()` (tunable via `-Djdk.virtualThreadScheduler.parallelism`).',
      '- **Work-stealing** balances ready virtual threads across carrier threads.',
      '- **Cooperative (not preemptive):** Yielding happens automatically at blocking JDK points (I/O, sleep, locks, queues).',
    ].join('\n'),
    codeSnippet: `// JVM flags to inspect & tune the Java 21 virtual thread scheduler:
//   -Djdk.virtualThreadScheduler.parallelism=8     // Default: Runtime.availableProcessors()
//   -Djdk.virtualThreadScheduler.maxPoolSize=256   // Cap for carrier compensation threads
//   -Djdk.virtualThreadScheduler.minRunnable=1     // Min unblocked carriers
//   -Djdk.tracePinnedThreads=full                  // Prints stack trace on carrier pinning!`,
    rubric: [
      'Identifies dedicated FIFO ForkJoinPool separate from commonPool()',
      'Mentions availableProcessors() default and work-stealing',
      'Notes cooperative scheduling vs preemptive time-slicing',
    ],
  }),
  q({
    questionId: 'CON-VT-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you create and start a virtual thread in Java 21?',
    hint: 'Know all **4 standard APIs**: `Thread.startVirtualThread(r)`, `Thread.ofVirtual().name(...).start(r)`, `Thread.ofVirtual().factory()`, and **`Executors.newVirtualThreadPerTaskExecutor()`**!',
    mentalModel:
      'Java 21 gives you clean factory builders for every scenario:\n1. **Quick one-liner:** `Thread.startVirtualThread(runnable)` (starts immediately).\n2. **Named / configured:** `Thread.ofVirtual().name("req-", 0).start(runnable)` (or `.unstarted(runnable)`).\n3. **Reusable `ThreadFactory`:** `Thread.ofVirtual().name("vt-", 0).factory()`.\n4. **Most common in real apps:** `Executors.newVirtualThreadPerTaskExecutor()` inside a `try`-with-resources block — spawns a **brand-new virtual thread per submitted task** (never pools!).',
    answerMarkdown: [
      '- **`Thread.startVirtualThread(Runnable)`:** Concise fire-and-start helper.',
      '- **`Thread.ofVirtual().name(...).start(Runnable)`:** Builder API for naming, `uncaughtExceptionHandler`, or `.unstarted(...)`.',
      '- **`Thread.ofVirtual().factory()`:** Returns a `ThreadFactory` producing virtual threads.',
      '- **`Executors.newVirtualThreadPerTaskExecutor()`:** Recommended `ExecutorService` for request-scoped / fan-out tasks (auto-closes via Java 19+ `AutoCloseable`).',
    ].join('\n'),
    codeSnippet: `// 1. Quickest way (starts immediately)
Thread t1 = Thread.startVirtualThread(() -> System.out.println("VT 1"));

// 2. Builder with name prefix (great for thread dumps!)
Thread t2 = Thread.ofVirtual()
    .name("order-vt-", 1)
    .uncaughtExceptionHandler((t, ex) -> System.err.println(t.getName() + ": " + ex))
    .start(() -> System.out.println("VT 2: " + Thread.currentThread().getName()));

// 3. ThreadFactory
ThreadFactory factory = Thread.ofVirtual().name("worker-vt-", 0).factory();
Thread t3 = factory.newThread(() -> System.out.println("VT 3"));
t3.start();

// 4. Preferred production API: one virtual thread per task (NO pooling!)
try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
    Future<String> f = exec.submit(() -> "hello from virtual thread");
    System.out.println(f.get());
}
t1.join(); t2.join(); t3.join();`,
    rubric: [
      'Shows Thread.startVirtualThread, Thread.ofVirtual(), factory(), and newVirtualThreadPerTaskExecutor()',
    ],
  }),
  q({
    questionId: 'CON-VT-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Thread.ofVirtual() and Thread.ofPlatform()?',
    hint: 'Both return a **`Thread.Builder`** (fluent API introduced in Java 21), **but** `OfPlatform` exposes OS knobs (`daemon`, `priority`, `stackSize`, `group`) that **virtual threads deliberately don’t allow**!',
    mentalModel:
      'Think of `Thread.ofVirtual()` and `Thread.ofPlatform()` as sibling builders with a common parent (`Thread.Builder`):\n- **`Thread.ofPlatform()`** (`Thread.Builder.OfPlatform`): Creates 1:1 OS threads. Lets you configure **`daemon(true/false)`**, **`priority(1..10)`**, **`stackSize(bytes)`**, and **`ThreadGroup`**.\n- **`Thread.ofVirtual()`** (`Thread.Builder.OfVirtual`): Creates JVM-managed virtual threads. Always **`daemon = true`**, always **`NORM_PRIORITY (5)`**, fixed virtual `ThreadGroup`, and dynamically resized heap stack — so those OS setters don’t even exist on `OfVirtual`!',
    answerMarkdown: [
      '- Both implement **`Thread.Builder`** (`name()`, `inheritInheritableThreadLocals()`, `uncaughtExceptionHandler()`, `start()`, `unstarted()`, `factory()`).',
      '- **`Thread.ofPlatform()`:** Creates OS-backed threads; supports `.daemon()`, `.priority()`, `.stackSize()`, `.group()`.',
      '- **`Thread.ofVirtual()`:** Creates virtual threads; **always daemon**, fixed `NORM_PRIORITY`, no manual stack size or custom `ThreadGroup`.',
    ].join('\n'),
    codeSnippet: `// Platform builder: exposes OS-level knobs
Thread plat = Thread.ofPlatform()
    .name("bg-worker-", 1)
    .daemon(false)
    .priority(Thread.MAX_PRIORITY)
    .stackSize(512 * 1024)
    .start(() -> System.out.println("Platform"));

// Virtual builder: lean API (always daemon, fixed priority, dynamic heap stack)
Thread virt = Thread.ofVirtual()
    .name("http-vt-", 1)
    .start(() -> System.out.println("Virtual"));

plat.join();
virt.join();`,
    rubric: [
      'Identifies shared Thread.Builder API',
      'Lists platform-only options (daemon, priority, stackSize, group)',
    ],
  }),
  q({
    questionId: 'CON-VT-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do virtual threads improve scalability for I/O-bound applications?',
    hint: 'Connect **Little’s Law (`L = λ × W`)**! When I/O wait time `W` keeps threads idle, OS threads hit a **memory/count wall** (~few thousand). Virtual threads **unmount when blocked**, letting **millions** wait cheaply while a handful of carrier threads stay 100% busy!',
    mentalModel:
      'Think of **Little’s Law**: `Concurrency = Arrival Rate × Latency`. If your service handles 10,000 req/s and each request takes 200ms waiting on DB/HTTP, you need **2,000 concurrent threads**. At 50,000 req/s, you need **10,000 concurrent threads** — which crushes platform thread memory and OS context switching! With virtual threads, every time a request blocks on network/DB I/O, the JVM **unmounts it** and parks its tiny stack chunk on the heap. The few carrier threads stay busy serving *other* requests, so throughput scales up until your **actual CPU, network, or DB** becomes the bottleneck — not the thread count!',
    answerMarkdown: [
      '- Blocking I/O **unmounts** the virtual thread instead of parking an expensive OS thread.',
      '- Idle waiting memory drops from **~1 MB/thread** (native stack) to **~a few hundred bytes–KB** (heap stack chunk).',
      '- Context switching happens in **user space** (JVM), avoiding costly OS kernel transitions.',
      '- **Important nuance:** Virtual threads increase **concurrency & throughput (req/s)** when waiting on I/O — they do **not** make a single HTTP/DB call faster!',
    ].join('\n'),
    codeSnippet: `// Fan-out 5,000 independent blocking HTTP calls simultaneously:
// Each blocking httpClient.get(url) UNMOUNTS its virtual thread onto the heap!
try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
    List<Future<String>> futures = urls.stream()
        .map(url -> exec.submit(() -> httpClient.get(url)))
        .toList();

    // All 5,000 requests stay in flight concurrently on just ~8 OS carrier threads!
    List<String> responses = new ArrayList<>();
    for (Future<String> f : futures) {
        responses.add(f.get());
    }
}`,
    rubric: [
      'Explains unmounting during blocking I/O frees carrier threads',
      'Mentions memory reduction and user-space scheduling',
      'Notes virtual threads increase concurrency/throughput, NOT single-request latency',
    ],
  }),
  q({
    questionId: 'CON-VT-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Are virtual threads suitable for CPU-intensive tasks? Why or why not?',
    hint: '**No!** Virtual threads don’t create extra CPU cores — CPU-bound tasks **never unmount**, so virtual threads just add slight **scheduling/continuation overhead** compared to a fixed platform pool sized to `N_cpu`!',
    mentalModel:
      'Think of it simply: **virtual threads make *waiting* cheap, NOT *computing* faster!** If a task spends 100% of its time crunching numbers (image encoding, cryptography, ML inference), it **never hits a blocking I/O point** to unmount. You’re still physically limited by `N_cpu` hardware cores — so running 10,000 CPU-bound virtual threads just adds scheduling overhead on top of the exact same `availableProcessors()` carrier threads. Stick with **`Executors.newFixedThreadPool(N_cpu)`** or **`ForkJoinPool`** for CPU-intensive work!',
    answerMarkdown: [
      '- **No.** Virtual threads are designed for **blocking I/O**, not CPU-bound computation.',
      '- **Why:** CPU-bound code never blocks/unmounts, and total compute capacity is still bounded by physical CPU cores (`availableProcessors()`).',
      '- **Risk:** Spawning thousands of CPU-heavy virtual threads adds scheduling overhead and can **starve I/O virtual threads** sharing the carrier `ForkJoinPool`!',
      '- **Better choice:** `ThreadPoolExecutor` / `ForkJoinPool` sized to **`N_cpu` (or `N_cpu + 1`)**.',
    ].join('\n'),
    codeSnippet: `// CPU-bound work (password hashing, video encoding, compression):
// NEVER unmounts -> keep a fixed PLATFORM thread pool sized to CPU cores!
int cores = Runtime.getRuntime().availableProcessors();
ExecutorService cpuPool = Executors.newFixedThreadPool(cores);

// I/O-bound work (REST APIs, DB queries, file/socket calls):
// Unmounts cleanly on blocking calls -> use VIRTUAL threads (one per task)!
ExecutorService ioExecutor = Executors.newVirtualThreadPerTaskExecutor();`,
    rubric: [
      'States virtual threads are NOT ideal for CPU-bound work',
      'Explains they never unmount and cannot add CPU cores',
      'Mentions starving I/O virtual threads on the carrier pool',
    ],
  }),
  q({
    questionId: 'CON-VT-009',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is thread pinning in virtual threads, and when can it occur?',
    hint: '**Pinning** = a virtual thread **cannot unmount** from its OS carrier thread during a blocking call, tying up that carrier! In **Java 21**, the 2 main causes are: **(1) blocking inside a `synchronized` block/method**, and **(2) calling a native (`JNI` / foreign) method**!',
    mentalModel:
      'Think of pinning like **supergluing a worker to a CPU desk**: when the virtual thread hits a blocking I/O call (like a 2-second DB query), it’s supposed to hop off the carrier thread so others can use it — **but if it’s pinned, the OS carrier thread stays stuck idle for the entire 2 seconds!** In Java 21, pinning happens in two situations:\n1. **Executing inside a `synchronized` block or method** (the monitor holds the OS carrier thread frame!). **Fix:** Replace `synchronized` with **`ReentrantLock`** around I/O or slow operations!\n2. **Executing a native method / foreign function (`JNI`)**.\n\n**Bonus Java 24 update:** Mention that **JEP 491 (Java 24)** solves `synchronized` pinning at the JVM level — *and* `-Djdk.tracePinnedThreads=full` helps detect pinning in Java 21!',
    answerMarkdown: [
      '- **Pinning:** A virtual thread stays **stuck (mounted)** on its carrier platform thread during a blocking operation — preventing the carrier from running other virtual threads.',
      '- **Two causes in Java 21:**',
      '  1. Blocking inside a **`synchronized` block/method**.',
      '  2. Executing inside a **native (`JNI`) method** or foreign function.',
      '- **Fix in Java 21:** Replace long/I/O-guarded `synchronized` blocks with **`ReentrantLock`**; diagnose using **`-Djdk.tracePinnedThreads=full`** (or JFR `jdk.VirtualThreadPinned` event).',
      '- **Java 24 note:** JEP 491 fixes `synchronized` pinning natively.',
    ].join('\n'),
    codeSnippet: `// WITHOUT fix (Java 21 PINNING!): blocking I/O inside synchronized pins carrier thread!
synchronized (lock) {
    return callDatabase(); // Carrier thread BLOCKED for full DB latency!
}

// WITH fix (Java 21): ReentrantLock allows virtual thread to UNMOUNT cleanly!
private final ReentrantLock lock = new ReentrantLock();

public String fetchSafely() {
    lock.lock();
    try {
        return callDatabase(); // Virtual thread UNMOUNTS cleanly; carrier stays free!
    } finally {
        lock.unlock();
    }
}`,
    rubric: [
      'Defines pinning accurately',
      'Names both synchronized and native/JNI causes in Java 21',
      'Gives ReentrantLock fix and -Djdk.tracePinnedThreads / JFR detection (plus optional Java 24 JEP 491 mention)',
    ],
  }),
  q({
    questionId: 'CON-VT-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the limitations of using synchronized blocks and methods with virtual threads in Java 21?',
    hint: 'In **Java 21**, **blocking *or* long-running operations inside `synchronized`** pin the carrier thread (shrinking your effective concurrency down to `availableProcessors()`!). Short, pure in-memory `synchronized` blocks are still **fine**!',
    mentalModel:
      'People often misstate this as *"Never use `synchronized` with virtual threads!"* — be more precise and you’ll sound genuinely experienced:\n- **Short, fast, in-memory `synchronized` blocks** (e.g., updating a counter or map for a few nanoseconds) are **totally fine** — they don’t hold the carrier thread long enough to hurt.\n- **The problem in Java 21** is when a virtual thread **blocks on I/O, `sleep()`, `wait()`, or heavy contention** *while inside `synchronized`*. Because JVM object monitors in Java 21 are tied to the OS carrier thread, the carrier is **pinned** until the call returns! If you only have 8 carrier threads and 8 virtual threads block on HTTP inside `synchronized`, your entire app stalls!\n- **Fix:** Swap `synchronized` → **`ReentrantLock`** for guards around I/O, or upgrade to **Java 24+ (JEP 491)**.',
    answerMarkdown: [
      '- In **Java 21**, any **blocking operation inside `synchronized`** (socket read, JDBC call, `sleep`, `Object.wait`) **pins the carrier thread**.',
      '- Frequent or long-lasting pinning can **exhaust the carrier pool** (`availableProcessors()`), causing severe throughput collapse and deadlocks.',
      '- **Nuance:** Brief, non-blocking, in-memory `synchronized` sections are still safe.',
      '- **Fix:** Replace I/O-wrapping `synchronized` with **`ReentrantLock`** (older JDBC drivers/libraries must be upgraded too); fixed in **Java 24 (JEP 491)**.',
    ].join('\n'),
    codeSnippet: `// Detect pinning at runtime in Java 21:
//   java -Djdk.tracePinnedThreads=full -jar app.jar
//   OR capture JFR event: jdk.VirtualThreadPinned (threshold >= 20ms)

// Safe in Java 21: tiny pure-memory critical section
synchronized (this) {
    counter++; // Nanoseconds, no blocking -> fine!
}

// Unsafe in Java 21: network/DB I/O inside synchronized -> use ReentrantLock!`,
    rubric: [
      'Distinguishes short in-memory synchronized (OK) vs blocking inside synchronized (pins carrier)',
      'Explains carrier pool starvation risk',
      'Mentions ReentrantLock fix and checking third-party libs/JDBC drivers',
    ],
  }),
  q({
    questionId: 'CON-VT-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ThreadLocal behave with virtual threads, and why should its usage be reconsidered?',
    hint: '`ThreadLocal` **still works identically** on virtual threads — **but** because you now spawn **millions of unpooled virtual threads**, caching heavy objects (`SimpleDateFormat`, `byte[]` buffers, connections) in `ThreadLocal` causes **MASSIVE memory bloat** (and zero reuse benefit!).',
    mentalModel:
      'Think of why `ThreadLocal` existed before Loom: with a fixed pool of 50 platform threads, caching a 1 MB buffer in `ThreadLocal` cost **50 MB** and got reused millions of times. Now switch to virtual threads (1 new thread per request, 100,000 concurrent requests): that exact same `ThreadLocal` allocates **100 GB of RAM** with **zero reuse** because every virtual thread dies when the request finishes! **Two modern fixes:**\n1. Use **object pools / shared thread-safe instances** (e.g., `DateTimeFormatter` instead of `ThreadLocal<SimpleDateFormat>`).\n2. For passing **immutable request context** (trace ID, user principal), adopt **`ScopedValue`** (preview in Java 21, finalized in Java 25) — immutable, bounded lifetime, and zero leak risk!',
    answerMarkdown: [
      '- `ThreadLocal` is **fully supported** on virtual threads (each virtual thread gets its own copy).',
      '- **Why reconsider it:**',
      '  1. **Memory explosion:** Heavy objects cached in `ThreadLocal` now multiply across **thousands/millions** of concurrent virtual threads instead of a small pool.',
      '  2. **Zero pooling benefit:** Virtual threads are short-lived and **never reused**, so caching per-thread gives no reuse gain.',
      '  3. **Mutability & leak risk:** `InheritableThreadLocal` copies the map on every child virtual thread.',
      '- **Alternatives:** Prefer immutable thread-safe singletons, explicit parameter passing, or **`ScopedValue`** (Java 21 preview / Java 25 final).',
    ].join('\n'),
    codeSnippet: `// WITHOUT fix (anti-pattern on virtual threads!):
// 100,000 concurrent VTs * 1 MB buffer = 100 GB Heap RAM + ZERO reuse!
private static final ThreadLocal<byte[]> BUFFER =
    ThreadLocal.withInitial(() -> new byte[1024 * 1024]);

// WITH fix:
//   1. Share immutable thread-safe objects (e.g., DateTimeFormatter)
//   2. Pass context explicitly as method params
//   3. Use ScopedValue (Java 21 preview / Java 25 final) for immutable request context:
//        ScopedValue.where(TRACE_ID, "req-123").run(() -> handleRequest());`,
    rubric: [
      'Notes ThreadLocal works functionally on virtual threads',
      'Explains memory explosion and loss of caching/reuse benefit',
      'Mentions ScopedValue and thread-safe singletons as alternatives',
    ],
  }),
  q({
    questionId: 'CON-VT-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can virtual threads replace traditional thread pools? What are the recommended practices for managing virtual threads?',
    hint: '**NEVER pool virtual threads!** Pooling exists only to amortize *expensive* OS thread creation — virtual threads are disposable (**one per task** via `newVirtualThreadPerTaskExecutor()`). Use a **`Semaphore`** (not a small thread pool!) to throttle access to limited resources like databases!',
    mentalModel:
      'Think of pooling virtual threads like **putting disposable paper cups in a dishwasher** — it misses the entire point! Virtual threads are designed to be **created fresh per task and garbage-collected when done**. So:\n- **For I/O-bound tasks:** Replace `newFixedThreadPool(200)` with **`Executors.newVirtualThreadPerTaskExecutor()`**.\n- **To protect limited downstream resources** (DB with 20 connections, rate-limited API): Use a **`Semaphore(20)`**, *not* a fixed thread pool of 20!\n- **For CPU-bound tasks:** **Keep** a traditional fixed platform `ThreadPoolExecutor` sized to `availableProcessors()`.',
    answerMarkdown: [
      '- **Do NOT pool virtual threads** — they are cheap and disposable; create one per task with `Executors.newVirtualThreadPerTaskExecutor()`.',
      '- **For concurrency limiting:** Use a **`Semaphore`** (e.g., max 30 concurrent DB calls), NOT a tiny fixed pool of virtual threads.',
      '- **Keep platform pools for CPU-bound work** (`newFixedThreadPool(N_cpu)`).',
      '- **Avoid deep `ThreadLocal` caching** and always configure **timeouts** on blocking I/O.',
    ].join('\n'),
    codeSnippet: `// ANTI-PATTERN: pooling virtual threads defeats their purpose!
// ExecutorService wrong = Executors.newFixedThreadPool(10, Thread.ofVirtual().factory());

// RECOMMENDED: one virtual thread per task + Semaphore to cap downstream concurrency!
private final Semaphore dbLimiter = new Semaphore(25);

try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        exec.submit(() -> {
            dbLimiter.acquire(); // Non-pinning VT unmount while waiting for permit!
            try {
                return queryDatabase();
            } finally {
                dbLimiter.release();
            }
        });
    }
}`,
    rubric: [
      'Explicitly warns NEVER to pool virtual threads',
      'Uses Semaphore for downstream concurrency limiting',
      'Keeps platform ThreadPoolExecutor for CPU-bound workloads',
    ],
  }),
  q({
    questionId: 'CON-VT-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application handles 10,000 concurrent HTTP requests using platform threads. How would virtual threads help improve scalability, and what changes would you make to the application?',
    hint: 'Enable **one virtual thread per request** (e.g. `spring.threads.virtual.enabled=true` in Spring Boot 3.2+), **audit pinning (`synchronized` around I/O)**, **remove heavy `ThreadLocal` caches**, and **cap downstream concurrency with `Semaphore` / HikariCP**!',
    mentalModel:
      'With 10,000 platform threads, you’re burning **~10 GB of native stack memory** plus massive OS context-switching overhead (Tomcat defaults to just **200** threads, so 9,800 requests queue up!). Switching to virtual threads lets all **10,000 requests** execute concurrently using just a handful of OS carrier threads and megabytes of heap. My migration checklist:\n1. **Upgrade to Java 21+** and turn on virtual threads (`spring.threads.virtual.enabled=true` or `newVirtualThreadPerTaskExecutor()`).\n2. **Run with `-Djdk.tracePinnedThreads=full`** under load; replace `synchronized` around I/O with **`ReentrantLock`** (upgrade JDBC drivers & HTTP clients!).\n3. **Audit `ThreadLocal`s** for heavy cached objects.\n4. **Add downstream rate limiting** (`Semaphore` / connection pool tuning) so 10,000 concurrent requests don’t DDoS your database or payment API!',
    answerMarkdown: [
      '- **Benefit:** All 10,000 blocked HTTP requests unmount cheaply onto heap stack chunks instead of exhausting RAM or queuing behind Tomcat’s 200-thread cap.',
      '- **Changes needed:**',
      '  1. Switch server/executor to virtual threads (e.g., `spring.threads.virtual.enabled=true`).',
      '  2. Detect & fix **pinning** (`synchronized` + I/O → `ReentrantLock`, upgrade JDBC/HTTP libraries).',
      '  3. Clean up heavy **`ThreadLocal` caches**.',
      '  4. Protect DB/APIs with **`Semaphore`** / tuned connection pools + strict I/O timeouts.',
    ].join('\n'),
    codeSnippet: `// Spring Boot 3.2+ (Java 21) enables virtual threads for Tomcat/Jetty & @Async:
// application.properties:
//   spring.threads.virtual.enabled=true

// Programmatic JDK HTTP server using one virtual thread per request:
try (ExecutorService vExec = Executors.newVirtualThreadPerTaskExecutor()) {
    server.setExecutor(vExec);
    // Remember: Tomcat's 200-thread cap is gone -> protect DB with HikariCP + Semaphore!
}`,
    rubric: [
      'Explains memory & Tomcat thread-cap scalability gain',
      'Lists pinning audit, ThreadLocal audit, library upgrades, and downstream protection',
    ],
  }),
  q({
    questionId: 'CON-VT-014',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You create 100,000 virtual threads, but the application still experiences poor performance. What could be the possible reasons?',
    hint: 'Virtual threads only remove the **thread-count bottleneck** — check for **5 classic culprits**: (1) **Pinning**, (2) **CPU-bound tasks**, (3) **Downstream bottlenecks (DB pool, rate limits, file descriptors)**, (4) **Heavy `ThreadLocal` GC pressure**, (5) **Lock contention**!',
    mentalModel:
      'Give the interviewer a crisp, systematic checklist of all 5 reasons 100,000 virtual threads can still crawl:\n1. **Carrier thread pinning:** Blocking I/O inside `synchronized` or native JNI pins the ~8 carrier threads → check `-Djdk.tracePinnedThreads=full` / JFR.\n2. **Downstream saturation:** 100,000 virtual threads hammering a **20-connection DB pool** or an external API with a 500 req/s limit just creates a massive waiting line!\n3. **CPU-bound work:** Tight loops never unmount and saturate the carrier pool.\n4. **Memory / GC thrashing:** Large `ThreadLocal` objects or 100,000 simultaneous huge request payloads blow up heap and trigger constant G1GC pauses.\n5. **OS resource limits:** Ephemeral port exhaustion, `ulimit -n` open file descriptors, or TCP backlog saturation.',
    answerMarkdown: [
      '- **1. Carrier pinning:** Blocking inside `synchronized` / JNI starves the small carrier pool.',
      '- **2. Downstream bottleneck:** DB connection pool exhaustion, slow queries, or remote API throttling.',
      '- **3. CPU-bound work:** Tasks aren’t yielding; CPU is at 100%.',
      '- **4. Memory / GC pressure:** Heavy `ThreadLocal`s or massive concurrent heap allocations.',
      '- **5. OS limits / lock contention:** File descriptor limit (`ulimit -n`), ephemeral port exhaustion, or hot `ReentrantLock` contention.',
    ].join('\n'),
    codeSnippet: `// Triage commands to pinpoint why 100k virtual threads are slow:
// 1. Detect pinning:      -Djdk.tracePinnedThreads=full
// 2. Capture JFR events:  jcmd <pid> JFR.start name=vt filename=vt.jfr duration=30s
// 3. Thread dump (JSON):  jcmd <pid> Thread.dump_to_file -format=json dump.json
// 4. Check DB wait time:  hikaricp_connections_pending & acquire timeout metrics
// 5. Check OS limits:     ulimit -n (open sockets/files)`,
    rubric: [
      'Names at least 4 of: pinning, downstream bottleneck, CPU-bound, ThreadLocal/GC, OS limits',
      'Mentions diagnostic tools (-Djdk.tracePinnedThreads, JFR, jcmd Thread.dump_to_file)',
    ],
  }),
  q({
    questionId: 'CON-VT-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your virtual-thread-based application performs frequent database queries. Will virtual threads automatically increase database throughput? Explain.',
    hint: '**No!** Your database still has its **own CPU, disk I/O, locks, and `max_connections`**. Virtual threads only let your **Java app** keep waiting cheaply without exhausting JVM threads!',
    mentalModel:
      'Think of a busy coffee shop with **1 espresso machine (your Database)**: replacing 10 cashiers with **10,000 cashiers (virtual threads)** lets way more customers place orders concurrently, **but the espresso machine still makes the exact same number of lattes per minute**! In fact, blindly unleashing thousands of concurrent DB queries can actually **hurt** database throughput due to lock contention, context switching, and connection pool exhaustion. Always pair virtual threads with **query tuning, proper indexing, caching, read replicas, and a well-sized HikariCP pool**!',
    answerMarkdown: [
      '- **No.** Virtual threads do **not** speed up SQL execution or raise database connection/CPU/disk limits.',
      '- **What they DO help:** Your JVM no longer wastes OS threads while waiting for the DB to respond.',
      '- **How to actually raise DB throughput:** Indexing, query optimization, HikariCP sizing, read replicas, caching, and batching.',
    ].join('\n'),
    codeSnippet: `// Virtual threads keep the APP cheap while waiting — HikariCP protects the DB!
// Example: Database handles ~30 concurrent queries optimally:
//   - HikariCP maximumPoolSize = 30
//   - HikariCP connectionTimeout = 2000ms (fail fast instead of queuing forever!)
//   - 5,000 incoming virtual threads wait unmounted (~few KB heap each!)
//   - Real DB throughput gains still require indexing, query tuning & caching!`,
    rubric: [
      'Clearly answers No',
      'Explains DB remains the bottleneck (CPU/locks/connections/disk)',
      'Suggests real DB optimizations + bounded HikariCP pool',
    ],
  }),
  q({
    questionId: 'CON-VT-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A virtual thread performs a blocking I/O operation while holding a synchronized lock. What happens in Java 21, and what performance issue can occur?',
    hint: 'The virtual thread **cannot unmount** → it **pins its OS carrier thread** until the I/O finishes! If enough virtual threads do this simultaneously, **all carrier threads get blocked** and app throughput collapses.',
    mentalModel:
      'In Java 21, holding a `synchronized` monitor pins the virtual thread to its carrier platform thread. When it then performs blocking I/O (say a 500ms HTTP or JDBC call), **that carrier thread is completely frozen for 500ms** — unable to run any other virtual thread! With only 8 CPU cores (= 8 carrier threads), just 8 concurrent pinned requests **reduce your million-thread virtual pool into an 8-thread blocking pool**! Replace `synchronized` with **`ReentrantLock`** so the virtual thread unmounts cleanly while waiting.',
    answerMarkdown: [
      '- **What happens (Java 21):** The virtual thread is **pinned** to its carrier platform thread and **cannot unmount** during the blocking I/O call.',
      '- **Performance issue:** Carrier thread pool starvation — throughput collapses down to **`availableProcessors()`** concurrent requests (or worse, hangs if pinned threads wait on unpinned virtual threads).',
      '- **Fix:** Replace `synchronized` with **`ReentrantLock`** (fixed natively in **Java 24, JEP 491**).',
    ].join('\n'),
    codeSnippet: `// BEFORE (Java 21 pinning!): 8 slow calls stall all 8 carrier threads!
synchronized (this) {
    return restClient.get().retrieve().body(String.class); // Pins carrier!
}

// AFTER: ReentrantLock lets the virtual thread unmount cleanly during network I/O!
private final ReentrantLock ioLock = new ReentrantLock();
ioLock.lock();
try {
    return restClient.get().retrieve().body(String.class); // Carrier stays free!
} finally {
    ioLock.unlock();
}`,
    rubric: [
      'Explains carrier thread pinning in Java 21',
      'Explains carrier pool starvation / throughput collapse',
      'Shows ReentrantLock replacement',
    ],
  }),
  q({
    questionId: 'CON-VT-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have a CPU-intensive task that performs complex calculations using virtual threads. Will it execute faster than using a fixed platform-thread pool? Why or why not?',
    hint: '**No — same speed or slightly slower!** Virtual threads **never add CPU cores**, **never unmount** during pure computation, and carry a small **scheduling/continuation overhead**.',
    mentalModel:
      'If you have 8 physical cores and 100 heavy matrix multiplications, **only 8 calculations can execute at once** regardless of whether you use platform threads or virtual threads. Because pure compute never hits blocking I/O to unmount, virtual threads run on the exact same `availableProcessors()` carrier threads — **plus** slightly more JVM scheduling overhead. Keep **`Executors.newFixedThreadPool(N_cpu)`** (or **`ForkJoinPool`**) for CPU-intensive workloads!',
    answerMarkdown: [
      '- **No** — it will run **at roughly the same speed or slightly slower** than a fixed platform-thread pool sized to `N_cpu`.',
      '- **Why:** Pure CPU tasks never block/unmount, and hardware core count is unchanged. Virtual threads only add minor scheduling overhead.',
      '- **Side risk:** Heavy CPU tasks on virtual threads can starve I/O virtual threads sharing the same carrier `ForkJoinPool`.',
    ].join('\n'),
    codeSnippet: `// CPU-bound work (math, crypto, JSON parsing at 100% CPU) NEVER unmounts!
// Keep a fixed platform pool sized to availableProcessors():
int cores = Runtime.getRuntime().availableProcessors();
try (ExecutorService cpuPool = Executors.newFixedThreadPool(cores)) {
    Future<Long> hash = cpuPool.submit(() -> computeHeavyHash());
    System.out.println("Result: " + hash.get());
}
// Reserve Executors.newVirtualThreadPerTaskExecutor() for blocking I/O workloads!`,
    rubric: [
      'Answers No (same or slightly slower)',
      'Explains no unmounting and fixed hardware core count',
      'Recommends fixed platform pool / ForkJoinPool',
    ],
  }),
  q({
    questionId: 'CON-VT-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application uses ThreadLocal to store large objects for request processing. What memory-related problems could arise when migrating to virtual threads?',
    hint: '**Heap explosion & `OutOfMemoryError`!** With 100 platform threads, a 2 MB `ThreadLocal` uses 200 MB. With **50,000 virtual threads**, that same `ThreadLocal` suddenly consumes **100 GB of heap** — with **zero reuse**!',
    mentalModel:
      'With platform threads, `ThreadLocal` acted like a tiny fixed-size cache because the pool had maybe 50–200 threads. Migrating to virtual threads flips that assumption completely: there are now **tens of thousands of unpooled, short-lived threads**! Every single virtual thread allocates its own copy of that large `ThreadLocal` object (and never shares it with another request), causing **massive heap spikes, brutal G1GC pauses, and `OutOfMemoryError`**. Fix: eliminate heavy `ThreadLocal` caches, share thread-safe immutable objects, use a bounded `ObjectPool` if creation is truly expensive, or switch immutable request context to **`ScopedValue`**!',
    answerMarkdown: [
      '- **Heap exhaustion / `OutOfMemoryError`:** Large `ThreadLocal` values multiply by the **number of concurrent virtual threads** (thousands/millions instead of ~100).',
      '- **Severe GC pressure:** Short-lived virtual threads allocate and discard huge objects on every request (zero caching reuse).',
      '- **How to fix:** Replace with **shared thread-safe singletons** (`DateTimeFormatter`), **explicit parameters**, a **bounded object pool** (if truly expensive), or **`ScopedValue`** (for immutable request-scoped metadata).',
    ].join('\n'),
    codeSnippet: `// Memory math illustrating why heavy ThreadLocals break under virtual threads:
//   Platform pool (200 threads)   * 2 MB ThreadLocal =   400 MB RAM (reused!)
//   Virtual threads (50,000 reqs) * 2 MB ThreadLocal = 100,000 MB (100 GB -> OOM!)
//
// Safe replacement for immutable request-scoped context (traceId, userId):
record RequestContext(String traceId, String userId) {}
// Pass RequestContext explicitly OR use ScopedValue (immutable, auto-cleaned)!`,
    rubric: [
      'Quantifies memory multiplication across thousands of virtual threads',
      'Notes zero reuse benefit and GC pressure',
      'Suggests thread-safe singletons, parameter passing, bounded pools, or ScopedValue',
    ],
  }),
  q({
    questionId: 'CON-VT-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to limit the number of concurrent database connections while allowing thousands of virtual threads to execute requests. How would you design this using virtual threads and Semaphore?',
    hint: 'Spawn **one virtual thread per request** (never pool them!), wrap **only the DB call** with **`semaphore.acquire()` / `try-finally release()`** — waiting on a `Semaphore` **unmounts the virtual thread cleanly**!',
    mentalModel:
      'This is the **textbook Project Loom concurrency-limiting pattern**:\n- **Don’t** throttle requests by creating a small fixed pool of virtual threads!\n- **Do** let all 10,000 requests run in their own virtual thread (handling auth, validation, JSON mapping concurrently), and wrap **only the precious DB/API section** with a **`Semaphore(maxConnections)`**.\n- When 9,970 virtual threads call `semaphore.tryAcquire(timeout, unit)` (or `acquire()`), they **unmount cleanly** onto the heap — consuming almost zero CPU or carrier threads until a permit frees up!\n- **Bonus production polish:** Use `tryAcquire(timeout, unit)` so overloaded traffic **fails fast with HTTP 503** instead of queuing infinitely.',
    answerMarkdown: [
      '- Create **one virtual thread per request** using `Executors.newVirtualThreadPerTaskExecutor()`.',
      '- Guard **only the DB access section** with a **`Semaphore(MAX_CONCURRENT_DB_CALLS)`**.',
      '- Waiting on `Semaphore.acquire()` / `tryAcquire()` **unmounts** the virtual thread (does NOT pin the carrier!).',
      '- Always **`release()` inside `finally`** — and prefer **`tryAcquire(timeout, unit)`** for fail-fast load shedding.',
    ].join('\n'),
    codeSnippet: `public class OrderRepository {
    // Allow max 25 concurrent DB calls even with 10,000 active virtual threads!
    private final Semaphore dbSemaphore = new Semaphore(25, true);

    public Order findById(long id) throws InterruptedException {
        // Fail fast if overloaded instead of piling up forever:
        if (!dbSemaphore.tryAcquire(2, TimeUnit.SECONDS)) {
            throw new ServiceBusyException("DB busy - retry later (503)");
        }
        try {
            // Only the 25 permit holders hit the DB simultaneously;
            // the other 9,975 VTs wait unmounted with zero OS thread cost!
            return executeSqlQuery(id);
        } finally {
            dbSemaphore.release(); // ALWAYS release in finally!
        }
    }
}`,
    rubric: [
      'Uses one virtual thread per task + Semaphore around DB section only',
      'Notes Semaphore waiting unmounts virtual threads cleanly',
      'Uses tryAcquire with timeout and releases in finally',
    ],
  }),
  q({
    questionId: 'CON-VT-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You are migrating a Spring Boot application from a traditional thread pool to Java 21 virtual threads. What areas would you review to ensure compatibility, performance, and resource safety?',
    hint: 'Cover the **6-point Spring Boot 3.2+ migration checklist**: (1) Enable flag, (2) **Pinning audit** (`synchronized` + old JDBC/HTTP libs), (3) **`ThreadLocal` audit**, (4) **Downstream limits** (HikariCP/`Semaphore`/timeouts), (5) **Pool removal** (`@Async`), (6) **Load test + JFR observability**!',
    mentalModel:
      'Flipping `spring.threads.virtual.enabled=true` in Spring Boot 3.2+ takes 10 seconds — making it **production-safe** takes a focused 6-point review:\n1. **Dependency & JDK upgrades:** Ensure **Java 21+**, Spring Boot **3.2+**, and **updated JDBC drivers** (older MySQL/Oracle/Postgres drivers used `synchronized` internally and pinned carriers!).\n2. **Pinning audit:** Load-test with **`-Djdk.tracePinnedThreads=full`** and JFR `jdk.VirtualThreadPinned`; swap `synchronized` around I/O to **`ReentrantLock`**.\n3. **`ThreadLocal` audit:** Check security/MDC/caching `ThreadLocal`s for heavy objects; plan migration toward `ScopedValue` where applicable.\n4. **Downstream protection:** Remember Tomcat’s thread cap (200) is **gone** — so add **`Semaphore`s, rate limiters, strict HTTP/DB timeouts**, and verify HikariCP sizing.\n5. **No accidental pooling:** Remove custom fixed `ThreadPoolTaskExecutor`s meant for blocking I/O (keep pools only for CPU-bound work).\n6. **Observability & load testing:** Verify **graceful shutdown**, memory/GC curves, and p95/p99 latency under realistic traffic before rolling out!',
    answerMarkdown: [
      '- **1. Enable & upgrade:** Java 21+, Spring Boot 3.2+ (`spring.threads.virtual.enabled=true`), and latest **JDBC/HTTP client drivers**.',
      '- **2. Pinning audit:** Run load tests with `-Djdk.tracePinnedThreads=full` / JFR; replace `synchronized` wrapping I/O with **`ReentrantLock`**.',
      '- **3. `ThreadLocal` review:** Eliminate large per-thread caches (buffers, formatters) to prevent heap spikes.',
      '- **4. Downstream resource safety:** Because Tomcat’s 200-thread cap no longer throttles ingress, enforce **timeouts, `Semaphore`s, HikariCP limits, and API rate limiters**.',
      '- **5. Executor cleanup:** Keep fixed platform pools for **CPU-bound** tasks; stop pooling virtual threads.',
      '- **6. Observability & graceful shutdown:** Verify MDC/tracing propagation, JFR metrics, GC behavior, and load-test p95/p99 before prod rollout.',
    ].join('\n'),
    codeSnippet: `# Spring Boot 3.2+ / Java 21 application.yml:
spring:
  threads:
    virtual:
      enabled: true   # Enables virtual threads for Tomcat/Jetty, @Async, @Scheduled!
  datasource:
    hikari:
      maximum-pool-size: 30
      connection-timeout: 2000  # Fail fast instead of queuing thousands of VTs!
server:
  shutdown: graceful

# Staging JVM verification flag:
# -Djdk.tracePinnedThreads=full`,
    rubric: [
      'Mentions spring.threads.virtual.enabled=true (Spring Boot 3.2+)',
      'Covers pinning audit & JDBC driver upgrades',
      'Covers ThreadLocal audit, downstream throttling/timeouts, keeping CPU pools, and load testing',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-VT-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of the following is TRUE about daemon status and pooling for Java 21 virtual threads?',
    hint: 'Can you call `setDaemon(false)` on a virtual thread? Should you put them in a `FixedThreadPool`?',
    mentalModel:
      'Virtual threads are **ALWAYS daemon threads** (`setDaemon(false)` throws `IllegalArgumentException`) and should **NEVER be pooled** — create a fresh one per task via `Executors.newVirtualThreadPerTaskExecutor()`.',
    answerMarkdown: 'Virtual threads are **always daemon threads** and should **never be pooled** (create one per task).',
    options: [
      { id: 'A', text: 'They are non-daemon by default and should be pooled in a FixedThreadPool' },
      { id: 'B', text: 'They are always daemon threads and should NOT be pooled' },
      { id: 'C', text: 'Their daemon status can be changed after start() if unmounted' },
      { id: 'D', text: 'They share priority levels configured via Thread.MAX_PRIORITY' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows virtual threads are always daemon and never pooled'],
    tags: ['Concurrency', 'VirtualThreads', 'MCQ'],
  }),
  q({
    questionId: 'CON-VT-022',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In Java 21, which change fixes carrier thread pinning caused by blocking I/O inside a synchronized block?',
    hint: 'Which lock allows a virtual thread to unmount cleanly while waiting on blocking I/O in Java 21?',
    mentalModel:
      'In Java 21, **`ReentrantLock`** does **not** pin the virtual thread’s carrier thread during blocking I/O (unlike `synchronized`).',
    answerMarkdown: 'Replacing `synchronized` with **`ReentrantLock`** eliminates pinning in Java 21 (Java 24 JEP 491 also fixes `synchronized` pinning).',
    options: [
      { id: 'A', text: 'Switching to a larger FixedThreadPool of virtual threads' },
      { id: 'B', text: 'Replacing synchronized with ReentrantLock' },
      { id: 'C', text: 'Marking the shared variable volatile' },
      { id: 'D', text: 'Setting Thread.MAX_PRIORITY on the virtual thread' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows ReentrantLock prevents pinning in Java 21'],
    tags: ['Concurrency', 'VirtualThreads', 'Pinning', 'MCQ'],
  }),
  q({
    questionId: 'CON-VT-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which scheduler executes Java 21 virtual threads onto carrier platform threads?',
    hint: 'Is it `ForkJoinPool.commonPool()` or a **dedicated** `ForkJoinPool`?',
    mentalModel:
      'Virtual threads run on a **dedicated JVM `ForkJoinPool` operating in FIFO mode** (separate from `ForkJoinPool.commonPool()`), with default parallelism equal to `Runtime.getRuntime().availableProcessors()`.',
    answerMarkdown: 'A **dedicated `ForkJoinPool` in FIFO mode**, separate from `ForkJoinPool.commonPool()`.',
    options: [
      { id: 'A', text: 'ForkJoinPool.commonPool() shared with parallel streams' },
      { id: 'B', text: 'A dedicated JVM ForkJoinPool in FIFO mode' },
      { id: 'C', text: 'The OS kernel preemptive thread scheduler directly' },
      { id: 'D', text: 'A single-threaded ScheduledExecutorService' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows dedicated FIFO ForkJoinPool schedules virtual threads'],
    tags: ['Concurrency', 'VirtualThreads', 'Scheduler', 'MCQ'],
  }),
  q({
    questionId: 'CON-VT-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'You want to allow 10,000 concurrent virtual-thread HTTP requests while capping simultaneous database calls to 25. Which primitive is recommended?',
    hint: 'Do NOT pool virtual threads — use a concurrency-permit primitive!',
    mentalModel:
      'Use a **`Semaphore(25)`** around the DB call! Virtual threads waiting on `semaphore.acquire()` unmount cheaply without pinning any carrier thread.',
    answerMarkdown: 'Use a **`Semaphore(25)`** to limit concurrent DB access while keeping one virtual thread per request.',
    options: [
      { id: 'A', text: 'Executors.newFixedThreadPool(25, Thread.ofVirtual().factory())' },
      { id: 'B', text: 'Semaphore(25)' },
      { id: 'C', text: 'ThreadLocal<Connection>' },
      { id: 'D', text: 'synchronized block around the entire HTTP handler' },
    ],
    correctAnswers: ['B'],
    rubric: ['Uses Semaphore instead of pooling virtual threads'],
    tags: ['Concurrency', 'VirtualThreads', 'Semaphore', 'MCQ'],
  }),
];
