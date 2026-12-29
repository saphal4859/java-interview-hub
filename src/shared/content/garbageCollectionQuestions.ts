import type { Question } from '../types.js';

const TS = '2026-12-29T13:00:00.000Z';
const BATCH = 'CJ-GC-24';
const CONCEPT = 'core-java.jvm-garbage-collection.garbage-collection';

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
    trackId: 'core-java',
    groupName: 'JVM & Garbage Collection',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['JVM', 'GC', 'Memory'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const GARBAGE_COLLECTION_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-GC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Garbage Collection in Java, and why is it required?',
    hint: '**Automatic Heap memory management** reclaiming unreachable objects — eliminates manual `free()`, dangling pointers, and double-free crashes (while noting **pause time & memory trade-offs**!).',
    mentalModel:
      '**Garbage Collection (GC)** is the JVM’s **automatic background memory manager** that finds and reclaims **unreachable objects from the Heap** so your app can keep allocating new objects without manually calling `free()` or `delete()`. Unlike C/C++, Java frees developers from catastrophic manual bugs like **double-free crashes, dangling pointers, and forgot-to-free leaks** — at the trade-off of extra RAM headroom and occasional **Stop-The-World (STW)** pause times (which modern collectors like **G1** and **ZGC** shrink down to milliseconds or microseconds!).',
    answerMarkdown: [
      '- **What it manages:** **Heap memory** *(does NOT touch Stack frames — those pop automatically on return!)*',
      '- **Why required:** Prevents dangling pointers, double-free bugs, and manual memory-management errors.',
      '- **Trade-off:** Extra memory headroom + occasional GC CPU/STW pauses.',
      '- **Does NOT prevent:** **Logical memory leaks** (objects kept *accidentally reachable*) or **non-memory leaks** (open files, sockets, DB connections — use `try-with-resources`!).',
    ].join('\n'),
    codeSnippet: `// No manual free() needed — GC automatically reclaims unreferenced Heap objects!
void handleRequest() {
    OrderDto temp = new OrderDto("ORD-99"); // Allocated on Heap
    sendResponse(temp);
}
// When handleRequest() returns:
//   1. Stack ref 'temp' is popped immediately
//   2. OrderDto on Heap now has ZERO strong references from any GC Root
//   3. OrderDto is eligible for reclamation on the next Minor GC!`,
    rubric: ['Explains automatic Heap reclamation + bugs prevented vs C/C++', 'Notes it does NOT prevent logical or I/O resource leaks'],
    tags: ['GC', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-GC-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Garbage Collection work internally in the JVM?',
    hint: 'Trace the **3 fundamental algorithms**: **Mark** (trace live graph from GC Roots) → **Sweep / Delete** (reclaim unmarked dead slots) → **Compact / Copy** (eliminate fragmentation for fast bump-pointer alloc!).',
    mentalModel:
      'Every tracing collector inside HotSpot executes variations of **three core steps**: **(1) Mark:** starting from **GC Roots**, trace every live reference chain and mark reachable objects as *alive*. **(2) Sweep:** reclaim memory occupied by all *unmarked* (dead) objects. **(3) Compact (or Copy):** slide surviving live objects together into a contiguous block (or copy them cleanly into a Survivor/new region!) so free memory stays **unfragmented** — allowing brand-new allocations in Eden to be a blazing-fast **bump-the-pointer** increment! Modern collectors (G1, ZGC, Shenandoah) run most marking and compaction **concurrently** alongside your application threads to slash pause times.',
    answerMarkdown: [
      '1. **Mark:** Walk object graphs from **GC Roots**; mark everything reachable as live.',
      '2. **Sweep:** Reclaim all unmarked memory (simple free-list sweep leaves fragmentation!).',
      '3. **Compact / Evacuate (Copy):** Move live objects together and update pointers → eliminates fragmentation & restores fast allocation.',
      '- **Modern optimization:** **Generational** splitting (collect short-lived Young Gen frequently) + **Concurrent** marking/relocation.',
    ].join('\n'),
    codeSnippet: `// Visual Mark-Sweep-Compact cycle:
//
//   Before GC:      [LIVE][DEAD][LIVE][DEAD][DEAD][LIVE]   (fragmented!)
//   After  Mark:    [ *  ][    ][ *  ][    ][    ][ *  ]   (reachable from GC Roots marked *)
//   After  Compact: [LIVE][LIVE][LIVE][----FREE SPACE----] (contiguous — fast bump alloc!)`,
    rubric: ['Explains Mark, Sweep, and Compact/Copy + fragmentation benefit'],
    tags: ['GC', 'Internals'],
  }),
  q({
    questionId: 'CJ-GC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does the JVM identify objects that are eligible for Garbage Collection?',
    hint: '**Reachability Analysis from GC Roots** — NOT reference counting! Mention **Strong vs Soft / Weak / Phantom** references as a bonus!',
    mentalModel:
      'HotSpot uses **GC Roots Reachability Analysis** — *not* naive reference counting! Imagine gravity/strings pulling from anchored **GC Roots** (active thread stacks, `static` variables, JNI refs). If you can trace *any* unbroken chain of **strong references** from a GC Root to an object, that object is **live**. If **no path exists** (even if two dead objects point to each other in a cycle!), the object is **unreachable and immediately eligible for GC**! *(Bonus: Java also provides **`SoftReference`** [cleared only near OOM], **`WeakReference`** [cleared on next GC — great for `WeakHashMap`!], and **`PhantomReference`** [post-mortem cleanup via `ReferenceQueue`]!)*',
    answerMarkdown: [
      '- **Algorithm:** **Reachability analysis** starting from **GC Roots**.',
      '- **Why not reference counting?** Fails on **circular references** (`A ↔ B`) and adds overhead on every reference write.',
      '- **4 reference strengths (strongest → weakest):** `Strong` → `Soft` → `Weak` → `Phantom`.',
    ].join('\n'),
    codeSnippet: `// 4 reference strengths in Java (strongest -> weakest):
//   StrongReference: normal variable — NEVER collected while reachable
//   SoftReference:   cleared only when Heap runs low (memory-sensitive caches)
//   WeakReference:   cleared eagerly on the very next GC (WeakHashMap / ThreadLocalMap keys!)
//   PhantomReference: enqueued to ReferenceQueue after finalization for cleanup

WeakReference<String> weak = new WeakReference<>(new String("TempValue"));
System.out.println("Before GC: " + weak.get()); // "TempValue"
// Once no strong ref exists, weak.get() returns null after GC runs!`,
    rubric: ['Explains Reachability Analysis (not reference counting) + optional reference strengths'],
    tags: ['GC', 'Internals'],
  }),
  q({
    questionId: 'CJ-GC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are GC Roots, and what role do they play in Garbage Collection?',
    hint: 'The **always-live anchor objects** where tracing starts — name the **4 core types**: **local vars/params on active Stacks**, **`static` fields**, **active `Thread` objects**, and **JNI references**!',
    mentalModel:
      '**GC Roots** are the **guaranteed-live starting points** from which the Garbage Collector traces the entire live object graph! Think of them as the *roots of a tree*: anything reachable down a branch stays alive; everything disconnected drops away as garbage. The **four big GC Root categories** every interviewer wants to hear: **(1) Local variables & method parameters** on every active thread’s **JVM Stack**; **(2) `static` fields** referenced by loaded classes; **(3) Active `Thread` objects**; and **(4) JNI global/local references** held by native C/C++ code (plus objects currently locked by **`synchronized`** monitors!).',
    answerMarkdown: [
      '1. **Active Stack Frame locals & parameters** (all live threads).',
      '2. **`static` fields** of loaded classes (and runtime constant pool refs).',
      '3. **Active `Thread` instances** (and system classes loaded by Bootstrap ClassLoader).',
      '4. **JNI global / local references** + objects held as **`synchronized` monitor locks**.',
    ].join('\n'),
    codeSnippet: `// In Eclipse MAT / heap dump analysis, "Path to GC Roots" shows EXACTLY
// what static map / ThreadLocal / listener is pinning a leaked object in memory!`,
    rubric: ['Lists stack locals, static fields, active threads, and JNI refs'],
    tags: ['GC', 'GCRoots'],
  }),
  q({
    questionId: 'CJ-GC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between reachable and unreachable objects?',
    hint: 'Connected to **≥ 1 GC Root via strong reference chain** (**alive — protected!**) vs **no strong path exists** (**garbage — eligible for collection!**).',
    mentalModel:
      'A **reachable object** has at least one unbroken chain of **strong references** leading back to an active **GC Root** — so GC **never collects it**. An **unreachable object** has **zero** such paths — whether its reference was overwritten, set to `null`, went out of method scope, or sits in an **isolated island of mutually referencing objects (`A ↔ B`)**. The moment an object becomes unreachable, it is **eligible for GC** (actually freed on a subsequent collection pass).',
    answerMarkdown: [
      '- **Reachable:** Connected to ≥ 1 GC Root → **stays alive**.',
      '- **Unreachable:** No path from any GC Root (includes **isolated cycles!**) → **eligible for GC**.',
      '- **Island of isolation:** Objects `A → B → C → A` referencing each other with zero external references are **still unreachable** and cleanly collected!',
    ].join('\n'),
    codeSnippet: `// Island of isolation: A and B point to each other,
// BUT zero GC Roots point to either of them!
class Node { Node next; }

Node a = new Node();
Node b = new Node();
a.next = b;
b.next = a; // Circular reference

a = null;
b = null;   // NOW both Node objects are UNREACHABLE -> GC collects BOTH cleanly!`,
    rubric: ['Contrasts GC-Root connectivity + island of isolation'],
    tags: ['GC', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-GC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we force Garbage Collection in Java? What is the purpose of `System.gc()`?',
    hint: '**NO — you can ONLY *suggest/request* it!** `System.gc()` triggers a **Full STW GC** (hurting latency!) unless disabled with **`-XX:+DisableExplicitGC`**!',
    mentalModel:
      '**No — you can NEVER force the JVM to run Garbage Collection on command.** Calling **`System.gc()`** (which simply delegates to **`Runtime.getRuntime().gc()`**) is strictly a **polite *hint*** — the JVM is completely free to ignore it! Worse, in production HotSpot servers where it *isn’t* ignored, calling `System.gc()` often triggers a **heavy Stop-The-World Full GC** that freezes every user request for seconds! That’s why production SREs almost always avoid calling `System.gc()` in app code and often launch microservices with **`-XX:+DisableExplicitGC`** *(or `-XX:+ExplicitGCInvokesConcurrent` with G1/ZGC!)*.',
    answerMarkdown: [
      '- **Can you force GC?** **No** — `System.gc()` / `Runtime.getRuntime().gc()` is only a **request/hint**.',
      '- **Why avoid in production?** Can cause destructive **Stop-The-World Full GC** pauses (especially if third-party libraries call it!).',
      '- **Best JVM flags:** **`-XX:+DisableExplicitGC`** or **`-XX:+ExplicitGCInvokesConcurrent`** (note: check off-heap NIO `DirectByteBuffer` usage before disabling!).',
    ].join('\n'),
    codeSnippet: `// Don't do this in production request handlers:
System.gc(); // Mere hint; may trigger massive STW Full GC!

// Production flag to protect latency from stray System.gc() calls:
// -XX:+ExplicitGCInvokesConcurrent   (runs concurrent GC instead of STW Full GC)`,
    rubric: ['States No (hint only) + explains STW Full GC danger + DisableExplicitGC flag'],
    tags: ['GC', 'Production', 'Trap'],
  }),
  q({
    questionId: 'CJ-GC-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different types of Garbage Collectors available in Java?',
    hint: 'Name all **5 modern HotSpot collectors** + their flags (**Serial, Parallel, G1 [default since Java 9!], ZGC [Generational in Java 21+!], Shenandoah** — note **CMS removed in Java 14!**).',
    mentalModel:
      'I group Java’s Garbage Collectors by **goal** so it’s effortless to recall: **(1) Serial GC** (`-XX:+UseSerialGC`) — single-threaded, tiny apps/containers (< 100 MB). **(2) Parallel GC** (`-XX:+UseParallelGC`) — multi-threaded **throughput king** (batch jobs, offline processing). **(3) G1 GC** (`-XX:+UseG1GC`, **default since Java 9!**) — balanced throughput + predictable pauses for general Spring Boot microservices (4 GB–64 GB+). **(4) ZGC** (`-XX:+UseZGC`, **Generational ZGC added in Java 21!**) — **sub-millisecond pauses (< 1 ms)** even on multi-TB heaps! **(5) Shenandoah GC** (`-XX:+UseShenandoahGC`) — ultra-low-pause concurrent compaction collector (Red Hat / OpenJDK). *(Quick history note: **CMS GC** was deprecated in Java 9 and **removed in Java 14**!)*',
    answerMarkdown: [
      '- **`Serial GC`** (`-XX:+UseSerialGC`) — single GC thread; tiny heaps / CLI tools.',
      '- **`Parallel GC`** (`-XX:+UseParallelGC`) — max throughput; batch/ETL workloads.',
      '- **`G1 GC`** (`-XX:+UseG1GC`, **default Java 9–21+**) — balanced region-based collector; best default for APIs.',
      '- **`ZGC`** (`-XX:+UseZGC -XX:+ZGenerational` in Java 21) — **sub-millisecond** pauses up to 16 TB.',
      '- **`Shenandoah GC`** (`-XX:+UseShenandoahGC`) — low-pause concurrent compaction.',
      '- *(Legacy removed: **CMS** removed in Java 14!)*',
    ].join('\n'),
    codeSnippet: `# Check which GC is active + enable unified GC logging (Java 9+):
java -Xlog:gc*:file=gc.log:time,uptime,level,tags -XX:+UseG1GC -jar app.jar

# Ultra-low-latency Java 21+ option (Generational ZGC, < 1 ms pauses!):
java -XX:+UseZGC -XX:+ZGenerational -Xmx8g -jar trading-service.jar`,
    codeLang: 'bash',
    rubric: ['Lists Serial, Parallel, G1 (default), ZGC, Shenandoah + CMS removed note'],
    tags: ['GC', 'Collectors'],
  }),
  q({
    questionId: 'CJ-GC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Minor GC, Major GC, and Full GC?',
    hint: '**Minor GC** = **Young Gen** (fast, frequent). **Major GC** = **Old Gen** (slower, rarer). **Full GC** = **Entire Heap (Young + Old + Metaspace!)** — longest STW pause!',
    mentalModel:
      'Clean three-level escalation: **(1) Minor GC** cleans **only the Young Generation** (`Eden` + `S0`/`S1`) whenever `Eden` fills up — super frequent and **very fast** (milliseconds) because 95%+ of Young objects are already dead! **(2) Major GC** cleans the **Old (Tenured) Generation** (in G1 GC, this is called a **Mixed GC** when Old regions are collected alongside Young!). **(3) Full GC** is the nuclear fallback: cleans the **entire Heap — Young + Old + Metaspace** (often single-threaded or heavy STW pause!) — triggered by promotion failure, Metaspace full, or stray `System.gc()`. If you see frequent **Full GCs** in prod dashboards, that’s a red alert!',
    answerMarkdown: [
      '| Event | Scope | Frequency | Typical STW Pause | Common Trigger |',
      '| :--- | :--- | :--- | :--- | :--- |',
      '| **Minor GC** | **Young Gen** (`Eden` + `S0`/`S1`) | Frequent | **Very short** (few ms) | `Eden` full |',
      '| **Major GC** *(G1: Mixed GC)* | **Old Gen** | Occasional | Moderate (mostly concurrent in G1/ZGC) | Old Gen threshold hit |',
      '| **Full GC** | **Entire Heap + Metaspace** | **Rare (alarm if frequent!)** | **Longest STW pause** (sec+) | Promotion failure, Metaspace full, `System.gc()` |',
    ].join('\n'),
    codeSnippet: `# Enable GC pause logs in prod to spot frequent Full GCs immediately:
java -Xlog:gc*:file=/var/log/gc.log:time,uptime,level,tags -jar app.jar`,
    codeLang: 'bash',
    rubric: ['Distinguishes Young vs Old vs Entire Heap+Metaspace + Full GC red flag'],
    tags: ['GC', 'Comparison'],
  }),
  q({
    questionId: 'CJ-GC-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Young Generation and Old Generation in Heap memory?',
    hint: 'Based on the **Weak Generational Hypothesis** — **Young** (short-lived objects, fast copying GC) vs **Old/Tenured** (long-lived objects, infrequent collection)!',
    mentalModel:
      'Because **most objects die within milliseconds** (DTOs, iterators, request strings), Java separates Heap objects by **age**: **Young Generation** holds brand-new objects (`Eden` + `S0` + `S1`), cleaned quickly and frequently via **Minor GC**. **Old (Tenured) Generation** holds long-lived survivors promoted after surviving enough GC cycles (default **`15`**), like Spring singleton beans, caches, and connection pools — collected far less often so GC stops re-scanning immortal objects over and over!',
    answerMarkdown: [
      '- **Young Generation:** `Eden` + `S0` + `S1` (default ratio `8:1:1` in Parallel GC). Holds short-lived objects.',
      '- **Old (Tenured) Generation:** Holds long-lived objects surviving promotion threshold (default age `15`).',
      '- **Ratio tuning flag:** `-XX:NewRatio=2` (Old Gen is `2×` Young Gen).',
    ].join('\n'),
    codeSnippet: `// Classic generational Heap layout (Parallel GC default ratios):
//
//   +------------------------- Young Gen (~1/3 Heap) -------------------------+
//   |            Eden (80%)            |   S0 (10%)   |   S1 (10%)            |
//   +----------------------------------+--------------+-----------------------+
//   +------------------------- Old / Tenured Gen (~2/3) ----------------------+
//   |   Long-lived objects promoted after age >= 15 (caches, beans, pools)    |
//   +-------------------------------------------------------------------------+`,
    rubric: ['Explains Weak Generational Hypothesis + Young vs Old roles'],
    tags: ['GC', 'Heap'],
  }),
  q({
    questionId: 'CJ-GC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are Eden Space, Survivor Spaces (`S0` and `S1`), and how do they work?',
    hint: '**Copying collector ping-pong!** One Survivor space is **ALWAYS empty** (`To`); survivors copy cleanly `Eden + From → To`, age increments, then **`From` and `To` swap roles**!',
    mentalModel:
      'I love explaining the **S0/S1 ping-pong** step-by-step because interviewers can visualize it instantly! **(1)** Every `new` object allocates straight into **`Eden`** (super fast via per-thread TLAB bump-pointer!). **(2)** When `Eden` fills, a **Minor GC** runs: suppose `S0` is `From` and `S1` is empty (`To`). **(3)** All *live* objects in **`Eden` + `S0`** are **copied compactly into `S1`**, their **age counters increment by 1** (and anyone hitting age `15` promotes straight to **Old Gen**!). **(4)** **`Eden` and `S0` are wiped completely clean in `O(1)`!** **(5)** **`S0` and `S1` swap roles** (`S1` is now `From`, `S0` is empty `To`) — guaranteeing zero fragmentation inside Young Gen!',
    answerMarkdown: [
      '- **`Eden`:** Birthplace of all normal new objects (fast TLAB allocation).',
      '- **`S0` & `S1` (Survivor spaces):** Equal-sized; **one is always empty** (`To` space)!',
      '- **Step-by-step Minor GC cycle:**',
      '  1. Copy live objects from `Eden` + `From` → `To` (incrementing `age`).',
      '  2. Promote objects hitting `MaxTenuringThreshold` (default **`15`**) → **Old Gen**.',
      '  3. Clear `Eden` & `From` completely (**zero fragmentation!**).',
      '  4. Swap `From` ↔ `To` roles.',
    ].join('\n'),
    codeSnippet: `// Survivor ping-pong cycle (ONE Survivor space is ALWAYS empty!):
//
//   Before Minor GC #1: [Eden: FULL] [S0(From): live] [S1(To): EMPTY]
//   Minor GC #1 runs:   copy live(Eden + S0) -> S1 (increment age; age>=15 -> Old!)
//                       wipe Eden & S0 completely clean in O(1)!
//   After  Minor GC #1: [Eden: EMPTY] [S0(To): EMPTY] [S1(From): live] <-- swapped!`,
    rubric: ['Explains Eden allocation + one Survivor always empty + copy/age/swap cycle'],
    tags: ['GC', 'Heap', 'Internals'],
  }),
  q({
    questionId: 'CJ-GC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is object promotion from Young Generation to Old Generation?',
    hint: 'Name **all 3 triggers** — not just age `15`! **(1) Age threshold (`-XX:MaxTenuringThreshold=15`)**, **(2) Survivor overflow / Dynamic Age Threshold (50% full)**, and **(3) Humongous / large object allocation**!',
    mentalModel:
      'Everyone remembers the default age **`15`** — drop all **three promotion triggers** to stand out! **(1) Max Tenuring Age:** object survives **`15` Minor GCs** (`-XX:MaxTenuringThreshold`, max `15` because the age sits in 4 bits of the object’s Mark Word header!). **(2) Survivor Space pressure / Dynamic Tenuring:** if the `To` Survivor space is **more than 50% full** after copying (`TargetSurvivorRatio`), the JVM lowers the effective age threshold dynamically so the oldest cohorts promote early! **(3) Large / Humongous objects:** huge arrays (`byte[50MB]`) bypass `Eden`/`Survivor` and allocate **directly into Old Gen** (or G1 Humongous regions) so GC never wastes time copying giant arrays back and forth!',
    answerMarkdown: [
      '1. **Age threshold:** Survives **`-XX:MaxTenuringThreshold`** Minor GCs (default & max **`15`**, stored in 4 header bits!).',
      '2. **Dynamic tenuring / Survivor overflow:** If Survivor hits `TargetSurvivorRatio` (default **50%**), younger cohorts promote early.',
      '3. **Large / Humongous objects:** Oversized arrays allocate **directly in Old Gen** (in G1: objects ≥ 50% of region size!).',
      '- **Danger:** **Premature promotion** (too-small Young Gen) floods Old Gen and triggers painful **Full GCs**!',
    ].join('\n'),
    codeSnippet: `# Tuning note:
# -XX:MaxTenuringThreshold=15  (max is 15 — 4 bits in HotSpot object header Mark Word!)
# Premature promotion check: if Survivor is constantly full, consider increasing Young Gen!`,
    codeLang: 'bash',
    rubric: ['Covers age 15 (4-bit header!), dynamic survivor 50% threshold, and large-object direct alloc'],
    tags: ['GC', 'Internals', 'Performance'],
  }),
  q({
    questionId: 'CJ-GC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Serial, Parallel, G1, ZGC, and Shenandoah Garbage Collectors?',
    hint: 'Compare **GC threads, pause target, heap sweet spot, compaction style, and exact ideal workload**!',
    mentalModel:
      'I pick the right collector by answering **two questions: heap size & latency SLA!** **`Serial`** = 1 thread, tiny heaps (< 100 MB). **`Parallel`** = max raw throughput, ignores pauses (batch ETL). **`G1`** = **default modern balance** (predictable ~200 ms goal, 4–64 GB microservices). **`ZGC`** (especially **Generational ZGC in Java 21+**) = **sub-millisecond (`< 1 ms`) pauses** at any heap size up to 16 TB (colored pointers + load barriers!). **`Shenandoah`** = ultra-low-pause concurrent compaction (forwarding pointers; heap-size-independent pauses).',
    answerMarkdown: [
      '| Collector | Threads | STW Pause Goal | Heap Sweet Spot | Best Workload |',
      '| :--- | :--- | :--- | :--- | :--- |',
      '| **Serial** | 1 thread | Longest | `< 100 MB` | Tiny CLIs, single-core containers |',
      '| **Parallel** | Multi-threaded STW | High (ignored!) | MBs–GBs | Batch jobs, offline ETL (max throughput) |',
      '| **G1** *(default 9+)* | Region-based concurrent | Target **`200 ms`** (`MaxGCPauseMillis`) | **4 GB – 64 GB+** | **Standard Spring Boot APIs** |',
      '| **ZGC** *(Gen Java 21)* | Fully concurrent | **`< 1 ms`** (constant!) | GBs – **16 TB** | Ultra-low-latency APIs, fintech, gaming |',
      '| **Shenandoah** | Fully concurrent | Low ms (constant!) | GBs – TBs | Latency-sensitive services (OpenJDK/Red Hat) |',
    ].join('\n'),
    codeSnippet: `# Quick decision rule:
# - Default API / microservice (Java 17/21) -> G1 GC (already default!)
# - P99 latency critical (< 10 ms SLA)     -> Generational ZGC (-XX:+UseZGC -XX:+ZGenerational)
# - Nightly batch crunching                -> Parallel GC (-XX:+UseParallelGC)`,
    codeLang: 'bash',
    rubric: ['Accurate comparison matrix of all 5 collectors + concrete workload selection'],
    tags: ['GC', 'Collectors', 'Comparison'],
  }),
  q({
    questionId: 'CJ-GC-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Stop-The-World (STW) in Garbage Collection?',
    hint: '**All application threads freeze at safepoints** while GC updates references — causing **API latency spikes, HTTP timeouts, or even dropped Kafka/Kubernetes heartbeats**!',
    mentalModel:
      '**Stop-The-World (STW)** is a pause during which the JVM **temporarily freezes ALL application threads** (once they reach safe bytecode points called **safepoints**) so the Garbage Collector can safely scan roots or relocate objects without your app shifting pointers underneath it! Short STW pauses (1–20 ms) are totally normal. **Long STW pauses (seconds!)** cause **API P99 latency spikes, client timeouts, failed Kubernetes liveness probes, and even Kafka consumer group rebalances** (when heartbeats time out)!',
    answerMarkdown: [
      '- **What happens:** Application threads pause at **safepoints** until the GC phase completes.',
      '- **Why needed:** Prevents mutator threads from corrupting object graphs during root scanning / compaction.',
      '- **Production impact of long STW:** P99 spikes, gateway `504` timeouts, **K8s pod restarts**, **Kafka rebalances**.',
      '- **How to minimize:** Right-size Heap, reduce allocation rate, tune G1 (`-XX:MaxGCPauseMillis`), or switch to **Generational ZGC**.',
    ].join('\n'),
    codeSnippet: `# Log STW safepoint pauses in Java 11+:
java -Xlog:safepoint,gc:file=gc.log -jar app.jar`,
    codeLang: 'bash',
    rubric: ['Defines STW + safepoints + real microservice impacts (timeouts/K8s/Kafka)'],
    tags: ['GC', 'STW', 'Production'],
  }),
  q({
    questionId: 'CJ-GC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a Memory Leak in Java, and how can it happen despite having Garbage Collection?',
    hint: 'Objects are **logically dead (no longer needed)**, **YET still *strongly reachable* from a GC Root** — so GC *legally cannot* free them!',
    mentalModel:
      'GC only frees **unreachable** objects — it can’t read your mind to know an object is **logically no longer useful**! So a **Java memory leak** happens whenever your code accidentally keeps a **strong reference** to useless objects inside a long-lived root. Classic top 5 real-world Java leaks: **(1) Unbounded `static` `Map`/`List` caches** (no TTL / max size — use **Caffeine** or **Redis**!). **(2) Unremoved `ThreadLocal` values** on Tomcat/thread pools (`remove()` in `finally`!). **(3) Forgotten listeners/callbacks** registered on a singleton event bus. **(4) Mutable `hashCode()` keys** orphaned inside a `HashMap`/`HashSet`. **(5) Unclosed `InputStream`/JDBC resources** or **ClassLoader leaks** on redeploy!',
    answerMarkdown: [
      '- **Core definition:** Unneeded objects kept **strongly reachable** from GC Roots → Heap grows steadily in a **sawtooth-trending-up** curve until `OutOfMemoryError`!',
      '- **Top 5 real culprits:**',
      '  1. Unbounded `static` collections / caches without eviction (fix: **Caffeine** `maximumSize` + `expireAfterWrite`).',
      '  2. `ThreadLocal` without `.remove()` in `finally` on pooled threads.',
      '  3. Event listeners/observers never unregistered.',
      '  4. Mutated `HashMap` / `HashSet` keys (orphaned entries).',
      '  5. Unclosed streams/connections & ClassLoader redeploy leaks.',
    ].join('\n'),
    codeSnippet: `// WITHOUT eviction -> classic memory leak in a static Map (GC Root pins every entry!):
// static final Map<String, byte[]> CACHE = new HashMap<>(); // Grows forever -> OOM!

// WITH bounded cache (Caffeine) -> auto-evicts by size & TTL:
Cache<String, byte[]> safeCache = Caffeine.newBuilder()
    .maximumSize(10_000)
    .expireAfterWrite(Duration.ofMinutes(15))
    .build();`,
    rubric: ['Distinguishes logically dead vs strongly reachable', 'Lists 4+ concrete real-world leak causes & fixes'],
    tags: ['GC', 'MemoryLeak', 'Production'],
  }),
  q({
    questionId: 'CJ-GC-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `finalize()`, `try-with-resources`, and explicit resource cleanup?',
    hint: '**`finalize()` is DEPRECATED (Java 9) & slated for removal (JEP 421)!** Always use **`try-with-resources` (`AutoCloseable`)** for deterministic, instant, leak-free cleanup!',
    mentalModel:
      'Never rely on **`finalize()`** — it’s **deprecated since Java 9 (and deprecated for removal in Java 18!)** because it’s **non-deterministic** (might run minutes late or never!), slows GC severely (objects require 2+ GC cycles!), silently swallows exceptions, and can even **resurrect** dead objects! **`try-with-resources`** (Java 7+, implementing `AutoCloseable`) is the gold standard: deterministic **`close()` runs immediately on scope exit** (even on exceptions, preserving suppressed exceptions!). Explicit `finally { if (res != null) res.close(); }` works too, though `try-with-resources` is far cleaner and bug-free!',
    answerMarkdown: [
      '| Approach | Timing | Reliability | Status |',
      '| :--- | :--- | :--- | :--- |',
      '| **`finalize()`** | Unpredictable (maybe **never**!) | Poor (swallows errors, slows GC, can resurrect!) | **Deprecated for removal** (Java 9 / 18) |',
      '| **Explicit `finally { close(); }`** | Immediate / deterministic | Good *(easy to lose original exception!)* | Legacy (verbose) |',
      '| **`try-with-resources`** | **Immediate / deterministic** | **Best** (LIFO close + `addSuppressed()`) | **Modern standard!** |',
    ].join('\n'),
    codeSnippet: `// Modern standard: deterministic cleanup, closes in LIFO order, preserves root cause!
try (InputStream in = Files.newInputStream(path);
     BufferedReader reader = new BufferedReader(new InputStreamReader(in))) {
    return reader.readLine();
} // Guarantees reader.close(), then in.close() immediately on exit or exception!`,
    rubric: ['Condemns finalize() (deprecated for removal + non-deterministic)', 'Recommends try-with-resources (AutoCloseable)'],
    tags: ['GC', 'Resources', 'Comparison'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-GC-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If an object is assigned `null`, will it immediately become eligible for Garbage Collection?',
    hint: '**Two checks!** **(1) Eligibility:** **ONLY if no *other* strong reference** points to it! **(2) Collection:** **NOT collected immediately** — JVM runs GC later whenever needed!',
    mentalModel:
      'I separate **“eligible”** from **“collected”**! Setting `obj = null;` makes it **eligible** *only if* `obj` was the **very last strong reference** pointing to that object — if `alias` still points to it, it isn’t even eligible! And even once zero references remain, **GC does NOT run instantly** on that line; actual reclamation happens later during the next Minor/Major GC cycle!',
    answerMarkdown: [
      '- **Eligible immediately?** **Only if zero other strong references exist** (else still reachable!).',
      '- **Collected immediately?** **No** — collected asynchronously when GC next triggers.',
    ].join('\n'),
    codeSnippet: `Order o1 = new Order("1");
Order o2 = o1; // TWO strong references point to the Order object

o1 = null;     // Still NOT eligible for GC (o2 keeps it strongly reachable!)
o2 = null;     // NOW eligible for GC — reclaimed on a future GC cycle (not this line!)`,
    rubric: ['Separates eligibility (last strong ref) vs actual collection timing'],
    tags: ['GC', 'Scenario'],
  }),
  q({
    questionId: 'CJ-GC-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If two objects reference each other, but neither is reachable from GC Roots, will they be garbage-collected?',
    hint: '**YES!** Java uses **tracing reachability from GC Roots** — NOT reference counting — so **islands of isolation (`A ↔ B`) are collected cleanly!**',
    mentalModel:
      '**Yes — both are collected cleanly!** Because HotSpot traces downward from **GC Roots** rather than counting incoming pointers, an isolated cycle (`A ↔ B`) has zero path back to any GC Root — so neither gets marked live, and **both are swept away**!',
    answerMarkdown: [
      '- **Collected?** **Yes ✅** (both objects!).',
      '- **Why:** Tracing GC marks only objects reachable from **GC Roots**, completely immune to circular reference cycles.',
    ].join('\n'),
    codeSnippet: `class Node { Node partner; }

void demo() {
    Node a = new Node();
    Node b = new Node();
    a.partner = b;
    b.partner = a; // Circular reference between A and B
}
// When demo() returns: stack refs 'a' and 'b' are popped.
// Zero GC Roots reach either Node -> BOTH are collected cleanly!`,
    rubric: ['Answers Yes + explains reachability analysis handles cycles'],
    tags: ['GC', 'GCRoots', 'Scenario'],
  }),
  q({
    questionId: 'CJ-GC-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If a `static` collection keeps references to objects that are no longer needed, why won’t those objects be garbage-collected?',
    hint: 'Because **`static` fields are GC Roots** — keeping every element inside the collection **strongly reachable for the entire lifetime of the loaded class**!',
    mentalModel:
      'A `static` field lives on its `Class<?>` object and acts as a **permanent GC Root** for as long as the ClassLoader stays alive (usually the entire JVM lifetime!). Every object added to that `static List` or `static Map` stays **strongly reachable** — so GC *cannot* free even a single one, causing a classic slow memory leak until **`OutOfMemoryError: Java heap space`**. Fix: **remove obsolete entries**, use a **bounded cache with TTL (`Caffeine`)**, or **`WeakHashMap`** for metadata keyed by short-lived objects!',
    answerMarkdown: [
      '- **Why:** `static` reference = **GC Root** → every element stays strongly reachable indefinitely.',
      '- **Fixes:** Remove entries explicitly, replace with **Caffeine** (`maximumSize` + `expireAfterWrite`), **Redis**, or **`WeakHashMap`** (when appropriate).',
    ].join('\n'),
    codeSnippet: `// Leak: static List grows forever with every HTTP request!
// static final List<byte[]> AUDIT = new ArrayList<>();

// Fix: bounded LRU/TTL cache or stream directly to DB/Kafka/file instead of RAM!
private static final Cache<String, Order> RECENT_ORDERS = Caffeine.newBuilder()
    .maximumSize(5_000)
    .expireAfterWrite(Duration.ofMinutes(10))
    .build();`,
    rubric: ['Links static field -> GC Root -> strong reachability', 'Offers Caffeine/eviction/WeakHashMap fixes'],
    tags: ['GC', 'MemoryLeak', 'Scenario'],
  }),
  q({
    questionId: 'CJ-GC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If an application frequently creates temporary objects and experiences performance issues, how would you investigate and optimize Garbage Collection?',
    hint: 'Give a **systematic SRE workflow**: **(1) Measure first** (`-Xlog:gc*`, **JFR / async-profiler allocation flame graph**), **(2) Fix the code allocation hotspot** (strings/boxing/streams/pre-sizing!), **(3) Tune Heap/GC** (`-Xmx`, Young Gen, G1/ZGC)!',
    mentalModel:
      'I never start by blindly tweaking JVM flags — I follow **Measure → Fix Allocations → Tune GC**! **(1) Measure & Profile:** turn on **`-Xlog:gc*`** to inspect GC frequency, pause durations, and allocation rate (MB/sec), AND capture a **Java Flight Recorder (JFR)** / `async-profiler` **allocation flame graph** to pinpoint *which exact line* is churning gigabytes! **(2) Eliminate wasteful allocations in code:** reuse buffers/`StringBuilder`, replace boxed `Integer` loops with primitives/`IntStream`, pre-size `ArrayList`/`HashMap`, compile `Pattern` regexes once as `static final`, and paginate DB reads! **(3) Tune JVM:** right-size Heap (`-Xms == -Xmx` in containers to avoid resize pauses!), increase Young Gen if promotion is premature, or switch to **Generational ZGC** if latency SLA requires `< 1 ms` pauses!',
    answerMarkdown: [
      '1. **Measure first:** Enable `-Xlog:gc*`, inspect **pause times, allocation rate (MB/s), and promotion rate** in **GCViewer / GCEasy**. Profile top allocating methods with **JFR / `async-profiler`**.',
      '2. **Optimize code (biggest ROI!):**',
      '   - Avoid `String` `+` in loops (use `StringBuilder`).',
      '   - Replace boxed Wrappers with primitives / `IntStream`.',
      '   - Pre-size `ArrayList` / `HashMap`; reuse compiled `Pattern` & `DateTimeFormatter`.',
      '   - Paginate/stream large DB queries instead of loading huge lists.',
      '3. **Tune GC last:** Set `-Xms == -Xmx` in containers, tune `-XX:MaxGCPauseMillis`, or adopt **Generational ZGC** (`-XX:+UseZGC -XX:+ZGenerational`).',
    ].join('\n'),
    codeSnippet: `# Capture a 60-second low-overhead JFR profile highlighting allocation hotspots!
jcmd <PID> JFR.start duration=60s filename=/tmp/alloc.jfr settings=profile`,
    codeLang: 'bash',
    rubric: ['Follows Measure (GC logs/JFR) -> Code fixes -> JVM tuning order'],
    tags: ['GC', 'Performance', 'Production', 'Scenario'],
  }),
  q({
    questionId: 'CJ-GC-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If an application throws `OutOfMemoryError` despite having Garbage Collection, what could be the possible reasons?',
    hint: 'Don’t stop at **“Java heap space”**! Mention **all 5 real `OutOfMemoryError` flavors**: **Heap space (leaks / giant data)**, **GC overhead limit exceeded**, **Metaspace**, **Unable to create native thread**, and **Direct buffer memory**!',
    mentalModel:
      'Always ask *“which **exact message** came after `OutOfMemoryError:`?”* — because it tells you immediately *which* memory region ran out! **(1) `Java heap space`:** true memory leak (`static` Map, `ThreadLocal`, listeners) *or* loading massive data (giant `findAll()` / huge JSON) *or* undersized `-Xmx`. **(2) `GC overhead limit exceeded`:** JVM spends **> 98% of time in GC** recovering **< 2% Heap**! **(3) `Metaspace`:** dynamic proxy/ClassLoader leak on hot redeploys. **(4) `unable to create native thread`:** too many platform threads exhausting OS RAM / `ulimit`. **(5) `Direct buffer memory`:** NIO / Netty off-heap buffers leaked!',
    answerMarkdown: [
      '| `OutOfMemoryError` Message | Root Cause | First Action |',
      '| :--- | :--- | :--- |',
      '| **`Java heap space`** | Leak (`static` Map, `ThreadLocal`) or huge payload / small `-Xmx` | Inspect `.hprof` heap dump in **Eclipse MAT** |',
      '| **`GC overhead limit exceeded`** | > 98% time in GC freeing < 2% heap | Find leak or right-size `-Xmx` |',
      '| **`Metaspace`** | ClassLoader leak (hot redeploys / unbounded proxies) | Cap `-XX:MaxMetaspaceSize`, fix ClassLoader leak |',
      '| **`unable to create native thread`** | Too many platform threads (OS RAM / `pid` limit) | Use bounded pools / **Java 21 Virtual Threads** |',
      '| **`Direct buffer memory`** | Off-heap NIO / Netty `ByteBuffer` leak | Check `-XX:MaxDirectMemorySize`, release buffers |',
    ].join('\n'),
    codeSnippet: `# Always turn on automatic heap dumps for instant root-cause debugging:
java -Xms1g -Xmx2g -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/oom.hprof -jar app.jar`,
    codeLang: 'bash',
    rubric: ['Names multiple OOM subtypes (Heap, GC overhead, Metaspace, native thread, direct buffer)'],
    tags: ['GC', 'Errors', 'Production', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-GC-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the **maximum value** of **`-XX:MaxTenuringThreshold`** (object promotion age in HotSpot)?',
    hint: 'How many **bits** are reserved for the **age counter** in the HotSpot object header **Mark Word**?',
    mentalModel:
      'Awesome JVM internals fact! HotSpot allocates **4 bits** for an object’s GC age inside its 64-bit Mark Word object header (`2⁴ - 1 = 15`) — so **`15`** is both the **default** and the **hard maximum** value of `-XX:MaxTenuringThreshold`!',
    answerMarkdown: '**`15`** — stored in **4 bits** of the HotSpot object header Mark Word (`0..15`).',
    codeSnippet: `// HotSpot Mark Word GC age field = 4 bits -> range [0, 15]!`,
    options: [
      { id: 'A', text: '`8`' },
      { id: 'B', text: '`15`' },
      { id: 'C', text: '`31`' },
      { id: 'D', text: '`100`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows max tenuring age 15 (4 header bits)'],
    tags: ['GC', 'Internals', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-GC-022',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Garbage Collector is the **default** in OpenJDK **Java 11, Java 17, and Java 21**?',
    hint: 'Replaced **Parallel GC** as the default back in **Java 9**!',
    mentalModel:
      '**G1 GC (`Garbage-First`)** became the default HotSpot collector in **Java 9** and remains the default in **Java 11, 17, and 21**!',
    answerMarkdown: '**G1 GC** (`-XX:+UseG1GC`) — default since Java 9.',
    codeSnippet: `# Verify active GC on your JDK:
java -XX:+PrintFlagsFinal -version | grep "Use.*GC "`,
    codeLang: 'bash',
    options: [
      { id: 'A', text: 'Parallel GC' },
      { id: 'B', text: 'CMS GC' },
      { id: 'C', text: 'G1 GC' },
      { id: 'D', text: 'ZGC' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows G1 GC is default since Java 9'],
    tags: ['GC', 'Collectors', 'MCQ'],
  }),
  q({
    questionId: 'CJ-GC-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does **`OutOfMemoryError: GC overhead limit exceeded`** specifically mean?',
    hint: 'Threshold numbers: **98%** and **2%**!',
    mentalModel:
      'HotSpot triggers `GC overhead limit exceeded` when it spends **more than 98% of total CPU time running GC** while recovering **less than 2% of the Heap** across 5 consecutive GCs — failing fast rather than thrashing endlessly!',
    answerMarkdown: 'The JVM spent **> 98% of time in GC** and recovered **< 2% of Heap space**.',
    codeSnippet: `// Triggered when: GC CPU time > 98% AND Heap freed < 2% (5 consecutive GCs)`,
    options: [
      { id: 'A', text: 'More than 50% of Metaspace is used' },
      { id: 'B', text: 'JVM spent > 98% of CPU time in GC while recovering < 2% of the Heap' },
      { id: 'C', text: 'More than 10,000 threads were created' },
      { id: 'D', text: '`System.gc()` was called more than 10 times' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows >98% time / <2% freed definition'],
    tags: ['GC', 'Errors', 'MCQ'],
  }),
  q({
    questionId: 'CJ-GC-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In a Young Generation with `Eden`, `S0`, and `S1`, how many **Survivor spaces are ALWAYS empty** immediately after a Minor GC completes?',
    hint: 'Remember the **copying collector ping-pong**!',
    mentalModel:
      'Copying GC always copies live objects from `Eden` + `From` into the empty `To` space, wipes `Eden` + `From`, and swaps roles — so **at least `1` Survivor space is ALWAYS completely empty** right after every Minor GC!',
    answerMarkdown: '**`1`** (the cleared `From` space immediately becomes the next empty `To` space).',
    codeSnippet: `// Right after Minor GC: Eden = EMPTY | From(now To) = EMPTY | To(now From) = SURVIVORS`,
    options: [
      { id: 'A', text: '`0` (both hold half the survivors)' },
      { id: 'B', text: '`1` (one Survivor space is always empty between Minor GCs)' },
      { id: 'C', text: '`2` (both are always cleared)' },
      { id: 'D', text: 'Depends on `-Xmx`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands S0/S1 copying collector invariant'],
    tags: ['GC', 'Heap', 'MCQ'],
  }),
];
