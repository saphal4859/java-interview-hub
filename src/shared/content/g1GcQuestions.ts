import type { Question } from '../types.js';

const TS = '2026-12-29T13:15:00.000Z';
const BATCH = 'CJ-G1-24';
const CONCEPT = 'core-java.jvm-garbage-collection.g1-garbage-collector';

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
    tags: ['JVM', 'GC', 'G1GC'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const G1_GC_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-G1-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is G1 (Garbage First) Garbage Collector in Java?',
    hint: '**Region-based, generational, low-pause, compacting collector** — **default HotSpot GC since Java 9** — targeting **predictable pauses** via **`-XX:MaxGCPauseMillis=200`**!',
    mentalModel:
      '**G1 (Garbage-First)** is HotSpot’s **default server Garbage Collector since Java 9** (Java 11, 17, 21+). Instead of carving the Heap into two giant contiguous slabs (one Young, one Old), G1 slices the entire Heap into **~2,048 equal-sized Regions** (1 MB to 32 MB each). Any region can dynamically play the role of `Eden`, `Survivor`, `Old`, or `Humongous`. By tracking **how much dead garbage sits inside every region**, G1 always prioritizes collecting the **fullest-of-garbage regions first** — reclaiming the maximum RAM inside a soft pause-time budget (**`200 ms`** default)!',
    answerMarkdown: [
      '- **Default since:** Java 9 (`-XX:+UseG1GC`).',
      '- **Core traits:** **Region-based** · **Generational** · **Incremental compaction** · **Predictable pause-time goal**.',
      '- **Best for:** Multi-GB server heaps (**4 GB – 64 GB+**) where both high throughput *and* bounded latency matter (standard Spring Boot microservices!).',
    ].join('\n'),
    codeSnippet: `# G1 GC is already the DEFAULT collector in Java 11, 17, and 21!
# Recommended baseline flags for a Spring Boot microservice:
java -Xms4g -Xmx4g \\
  -XX:+UseG1GC \\
  -XX:MaxGCPauseMillis=200 \\
  -XX:+HeapDumpOnOutOfMemoryError \\
  -Xlog:gc*:file=gc.log:time,uptime,level,tags \\
  -jar order-service.jar

# Quick check of which GC your JVM picked:
java -XX:+PrintFlagsFinal -version | grep UseG1GC
# Output: bool UseG1GC = true {product} {ergonomic}`,
    codeLang: 'bash',
    rubric: ['Region-based generational collector', 'Default since Java 9', 'Soft pause goal (200 ms)'],
    tags: ['G1GC', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-G1-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why was G1 Garbage Collector introduced, and what problems does it solve compared to Parallel GC?',
    hint: 'Solved **unbounded multi-second STW pauses** (Parallel GC) and **Old-Gen fragmentation** (CMS, removed in Java 14!) on **large multi-GB heaps**!',
    mentalModel:
      '**Parallel GC** collects the *entire* Old Gen at once during a Full GC — so on a 32 GB heap, a pause can freeze your microservice for **5–15 seconds** (triggering HTTP timeouts & Kafka rebalances!). Meanwhile, the old low-pause **CMS collector** didn’t compact Old Gen, so it eventually fragmented and fell back to horrific single-threaded Full GCs (removed in Java 14!). **G1 was engineered to give the best of both worlds**: **incremental region-by-region compaction** (zero long-term fragmentation!) **plus a soft pause-time goal**, keeping pauses short and predictable even on large multi-GB heaps!',
    answerMarkdown: [
      '| Problem | Parallel GC | CMS *(removed Java 14)* | **G1 GC** |',
      '| :--- | :--- | :--- | :--- |',
      '| **Pause predictability** | Poor (scales with whole heap!) | Good *until* Full GC fallback | **Strong** (`MaxGCPauseMillis`) |',
      '| **Old Gen fragmentation** | Compacts (slow whole-heap STW) | **Fragments badly!** | **Compacts incrementally** (evacuates regions!) |',
      '| **Throughput** | **Highest** | Lower | High (close to Parallel!) |',
    ].join('\n'),
    codeSnippet: `// Visual comparison on a 32 GB Heap under load:
//
// Parallel GC (whole-generation STW):
//   [        Young (10 GB)        ][             Old (22 GB)              ]
//   Full GC must pause ALL app threads and compact the ENTIRE 22 GB at once!
//   Result: unpredictable 5s - 15s freeze (HTTP 504s, Kafka consumer rebalances!)
//
// G1 GC (region-based incremental compaction):
//   [E][O][ ][S][O][H][E][O][ ][O][E][O][ ][O][S][E]... (~2,048 regions x 16 MB)
//   Mixed GC picks ONLY the ~50 dirtiest regions (e.g., 90% dead garbage)!
//   Result: copies tiny handful of live survivors -> predictable ~50-200 ms pause!`,
    rubric: ['Solves Parallel GC unbounded pauses and CMS fragmentation', 'Explains incremental region compaction'],
    tags: ['G1GC', 'Comparison'],
  }),
  q({
    questionId: 'CJ-G1-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does G1 Garbage Collector work internally?',
    hint: 'Walk through the **3 G1 cycles**: **(1) Young GC** (evacuates Eden/Survivor), **(2) Concurrent Marking Cycle** (when Old hits `IHOP=45%`, using **SATB**), and **(3) Mixed GC** (reclaims Young + **highest-garbage Old regions** within pause target)!',
    mentalModel:
      'Trace G1’s engine in **three clean phases**: **(1) Young-only phase:** New objects allocate into `Eden` regions. When full, a **Young GC** (STW, multi-threaded) copies live objects to `Survivor` (or promotes them to `Old`) and frees the empty `Eden` regions immediately. **(2) Concurrent Marking Cycle:** Once Heap occupancy crosses **IHOP** (`-XX:InitiatingHeapOccupancyPercent`, default `45%` — adaptive since Java 9!), G1 runs **mostly concurrent marking** using **SATB (Snapshot-At-The-Beginning)** to measure *exact live bytes* inside every `Old` region. **(3) Mixed GC phase:** G1 then runs a series of **Mixed GCs** — collecting all Young regions *plus* the **highest-garbage Old regions** (`Garbage First`!) that fit inside `-XX:MaxGCPauseMillis` until enough Old space is reclaimed — copying survivors compactly into clean free regions so there’s **no fragmentation!**',
    answerMarkdown: [
      '1. **Young GC (STW, parallel):** Evacuates `Eden` + `Survivor` regions into new `Survivor` / `Old` regions.',
      '2. **Concurrent Marking Cycle** *(triggered adaptively around IHOP 45%)*: Computes exact liveness per `Old` region using **SATB**.',
      '3. **Space Reclamation (Mixed GC):** Collects **all Young regions + top highest-garbage Old regions** fitting inside `MaxGCPauseMillis` (evacuating survivors compactly!).',
      '4. **Full GC fallback:** Avoided in healthy apps — runs only if allocation outpaces G1 reclamation!',
    ].join('\n'),
    codeSnippet: `// Step-by-step G1 lifecycle loop in production:
//
// Phase 1: YOUNG-ONLY (runs continuously)
//   App allocates into Eden regions -> Eden fills -> Young GC (STW, parallel)
//   Live objects copied to Survivor (or promoted to Old if age >= 15)
//
// Phase 2: CONCURRENT MARKING (starts when Old crosses adaptive IHOP ~45%)
//   Initial Mark (STW, piggybacked on Young GC)
//     -> Root Region Scan (concurrent)
//     -> Concurrent Mark (concurrent, uses SATB pre-write barrier)
//     -> Remark (short STW, drains SATB queues)
//     -> Cleanup (frees 100%-empty regions immediately, ranks dirty Old regions)
//
// Phase 3: MIXED GC (incremental Space Reclamation)
//   Collects ALL Young regions + dirtiest Old regions that fit MaxGCPauseMillis
//   Repeats up to 8 times (G1MixedGCCountTarget) until reclaimable waste <= 5%
//
// Emergency fallback (avoided in healthy apps): Full GC if allocation outpaces G1!`,
    rubric: ['Covers Young GC -> Concurrent Marking (IHOP/SATB) -> Mixed GC (+ Full GC fallback)'],
    tags: ['G1GC', 'Internals'],
  }),
  q({
    questionId: 'CJ-G1-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between G1 GC and traditional Garbage Collectors (Serial / Parallel)?',
    hint: 'Compare **contiguous fixed generations vs dynamic regions**, **whole-Old GC vs incremental Mixed GC**, **pause target**, and **RSets/Card Tables**.',
    mentalModel:
      'Traditional collectors (`Serial`, `Parallel`) divide the Heap into **fixed contiguous slabs** (one Young block, one Old block) and clean the *entire* Old generation at once — causing pauses proportional to total heap size! **G1** breaks the Heap into **thousands of equal non-contiguous Regions** whose roles change dynamically, uses **Remembered Sets (RSets)** to collect *just a subset* of regions independently, and lets you give it a **soft pause-time target** (`-XX:MaxGCPauseMillis`).',
    answerMarkdown: [
      '| Aspect | Traditional (Serial / Parallel) | **G1 GC** |',
      '| :--- | :--- | :--- |',
      '| **Heap layout** | Fixed contiguous Young & Old slabs | **~2,048 dynamic equal-sized Regions** |',
      '| **Old Gen collection** | Whole Old Gen at once | **Incremental** (Mixed GCs pick dirtiest regions!) |',
      '| **Compaction** | Full-heap STW compaction | **Incremental region evacuation** |',
      '| **Pause predictability** | Low on large heaps | **High** (`-XX:MaxGCPauseMillis`) |',
      '| **Cross-region tracking** | Card Table | **Card Table + Remembered Sets (RSets)** |',
      '| **Large objects** | Allocated in Old Gen | **Humongous Regions** (≥ 50% region size) |',
    ].join('\n'),
    codeSnippet: `// Memory layout difference at a glance:
//
// Traditional Collectors (Serial / Parallel):
//   [   Eden   | S0 | S1 ][          Old Generation (1 giant slab)          ]
//   - Fixed contiguous boundaries
//   - Old Gen collected ALL AT ONCE (pause grows with heap size!)
//
// G1 GC (~2,048 equal-sized Regions, 1 MB to 32 MB each):
//   [E][O][ ][S][H][H][O][E][ ][O][O][S][ ][E][O][E][ ]...
//   - Roles are NOT physically contiguous and change dynamically after cleanup!
//   - RSets track incoming cross-region pointers so any subset can be collected alone
//   - E = Eden, S = Survivor, O = Old, H = Humongous (>=50% region), [ ] = Free`,
    rubric: ['Contrasts contiguous fixed slabs vs ~2048 dynamic regions, whole vs incremental Old GC'],
    tags: ['G1GC', 'Comparison'],
  }),
  q({
    questionId: 'CJ-G1-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are Regions in G1 Garbage Collector?',
    hint: '**Equal-sized power-of-2 Heap chunks (`1 MB` to `32 MB`)**, targeting **~2,048 regions total**, whose roles (**Eden, Survivor, Old, Humongous, Free**) shift dynamically!',
    mentalModel:
      'A **Region** is G1’s fundamental **unit of memory and Garbage Collection**. Every region in a given JVM has the **exact same size** (a power of 2 between **1 MB and 32 MB**), and regions do **NOT** have to be physically adjacent to belong to the same generation! When a region is wiped clean after evacuation, it returns to the **Free list** and can be reused as an `Eden` region *or* an `Old` region later — making Young/Old sizing **completely elastic** at runtime!',
    answerMarkdown: [
      '- **Unit size:** Power of 2 from **`1 MB` to `32 MB`** (`-XX:G1HeapRegionSize`).',
      '- **Target count:** **~2,048 regions** across the Heap.',
      '- **5 region states:** `Free`, `Eden`, `Survivor`, `Old`, and `Humongous` *(Starts / Continues)*.',
      '- **Dynamic roles:** A cleared `Old` region can become an `Eden` region on the very next cycle!',
    ].join('\n'),
    codeSnippet: `# G1 auto-selects a power-of-2 region size targeting ~2,048 total regions:
#   2 GB Heap ->  1 MB regions (~2,048 regions)
#   4 GB Heap ->  2 MB regions (~2,048 regions)
#   8 GB Heap ->  4 MB regions (~2,048 regions)
#  16 GB Heap ->  8 MB regions (~2,048 regions)
#  32 GB Heap -> 16 MB regions (~2,048 regions)
#  64 GB Heap -> 32 MB regions (~2,048 regions)

# Override manually (must be power of 2 between 1m and 32m):
java -Xms8g -Xmx8g -XX:G1HeapRegionSize=8m -jar app.jar

# Dynamic role reuse:
#   Region #104 holds Old objects -> Mixed GC evacuates live bytes -> Free
#   Next minute, Region #104 is allocated as a fresh Eden region!`,
    codeLang: 'bash',
    rubric: ['States 1MB–32MB power of 2, ~2048 target, and dynamic region roles'],
    tags: ['G1GC', 'Regions', 'Internals'],
  }),
  q({
    questionId: 'CJ-G1-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does G1 divide Heap memory into multiple Regions?',
    hint: 'Formula: **`Heap Size ÷ 2048` rounded to nearest power of 2** (clamped between **`1 MB` and `32 MB`**) — override via **`-XX:G1HeapRegionSize`**!',
    mentalModel:
      'At JVM startup, G1 takes your **minimum/initial Heap size** (so `-Xms == -Xmx` is best practice!) and divides it by **`2,048`**, rounding to the **nearest power of 2** inside **`[1 MB, 32 MB]`**. For example: a **4 GB** Heap ÷ 2,048 = **2 MB** regions; a **16 GB** Heap ÷ 2,048 = **8 MB** regions; a **64 GB** Heap ÷ 2,048 = **32 MB** regions! *(You can manually override it with **`-XX:G1HeapRegionSize`**, which is a classic fix when apps allocate lots of borderline-humongous objects!)*',
    answerMarkdown: [
      '- **Auto-calculation:** `regionSize = clamp(powerOf2(heapSize / 2048), 1 MB, 32 MB)`.',
      '- **Examples:** `2 GB → 1 MB` · `4 GB → 2 MB` · `8 GB → 4 MB` · `16 GB → 8 MB` · `64 GB → 32 MB`.',
      '- **Manual override:** `-XX:G1HeapRegionSize=16m` (handy if `4 MB` objects trigger excessive **Humongous** allocations with a `4 MB` or `8 MB` region size!).',
      '- **Best practice:** Set **`-Xms == -Xmx`** so G1 sizes regions optimally from boot.',
    ].join('\n'),
    codeSnippet: `# Auto-sizing formula used by HotSpot at JVM startup:
#   regionSize = clamp(nearestPowerOf2(initialHeap / 2048), 1 MB, 32 MB)

# Why setting -Xms == -Xmx matters:
#   If you start with -Xms1g -Xmx16g, G1 picks smaller regions suited for 1g!
#   Best practice: match -Xms and -Xmx so region size is optimal from boot:
java -Xms8g -Xmx8g -XX:+UseG1GC -jar order-service.jar

# Real tuning example for large JSON payloads:
#   On an 8 GB heap, default region size = 4 MB -> Humongous threshold = 2 MB (50%)
#   Every 3 MB byte[] buffer triggers a HUMONGOUS allocation in Old Gen!
#   Raising -XX:G1HeapRegionSize=16m moves threshold to 8 MB -> normal Eden alloc!
java -Xms8g -Xmx8g -XX:G1HeapRegionSize=16m -jar order-service.jar`,
    codeLang: 'bash',
    rubric: ['Gives heap/2048 power-of-2 formula + 1MB..32MB clamp + G1HeapRegionSize flag'],
    tags: ['G1GC', 'Regions', 'Tuning'],
  }),
  q({
    questionId: 'CJ-G1-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are Eden, Survivor, and Old Regions in G1 GC?',
    hint: 'Same logical generational roles as classic GC — **except scattered dynamically across non-contiguous Heap regions** (and **Young resizes automatically between 5% and 60% of Heap!**).',
    mentalModel:
      'Logically, they play the exact same generational roles you already know: **`Eden` Regions** hold brand-new allocations (collected on every Young/Mixed GC). **`Survivor` Regions** hold short-lived objects surviving Young GC while incrementing their age counter. **`Old` Regions** hold promoted long-lived objects (age ≥ 15 or Survivor pressure). The G1 magic is that **none of these need to sit side-by-side**, and G1 **automatically grows or shrinks the count of Eden/Survivor regions (typically 5%–60% of Heap)** to hit your `-XX:MaxGCPauseMillis` target!',
    answerMarkdown: [
      '- **`Eden` Regions:** New object allocations (via per-thread TLABs). Dynamically sized (`G1NewSizePercent=5%` to `G1MaxNewSizePercent=60%`).',
      '- **`Survivor` Regions:** Hold survivors copied from `Eden`/old `Survivor` until promoted to `Old`.',
      '- **`Old` Regions:** Promoted long-lived objects (collected selectively during **Mixed GCs** based on garbage density!).',
    ].join('\n'),
    codeSnippet: `// Logical roles match classic generational GC — only the physical layout changed:
//
//   Eden Regions     : new allocations via lock-free TLABs (short-lived objects)
//                      Elastic count! Auto-sized between 5% and 60% of total Heap:
//                      -XX:G1NewSizePercent=5   -XX:G1MaxNewSizePercent=60
//
//   Survivor Regions : objects that survived Young GC (age counter increments)
//                      Promoted to Old once age >= MaxTenuringThreshold (default 15)
//
//   Old Regions      : long-lived objects (caches, Spring beans, sessions)
//                      Collected incrementally during Mixed GCs (dirtiest first!)
//
// Tip: Do NOT pin -Xmn with G1 — let G1 resize Eden regions each cycle
//      to stay within your -XX:MaxGCPauseMillis target!`,
    rubric: ['Defines Eden, Survivor, Old roles + notes dynamic non-contiguous sizing (5%–60%)'],
    tags: ['G1GC', 'Regions'],
  }),
  q({
    questionId: 'CJ-G1-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of Humongous Regions in G1 GC?',
    hint: 'Special **contiguous `Old`-area regions** for objects **≥ 50% of `G1HeapRegionSize`** — **huge source of wasted tail space & fragmentation!** (Show **`-XX:G1HeapRegionSize`** fix!)',
    mentalModel:
      'Any object whose size is **≥ 50% of a single G1 Region** (`Humongous` threshold — e.g., **≥ 2 MB** when region size is 4 MB!) is classified as a **Humongous object**! G1 refuses to copy giant arrays around `Eden`/`Survivor` — instead, it allocates them **directly into one or more *contiguous* `Humongous` Regions** inside Old Gen (`Humongous Starts` + `Humongous Continues`). **Watch out for the big waste trap:** a **4.1 MB `byte[]`** on a 4 MB region consumes **TWO full regions = 8 MB** (wasting **3.9 MB!**), and frequent humongous allocations can trigger **early Concurrent Marking and Full GCs**! *(Note: JDK 8u40+ added **eager reclamation** of dead humongous primitive arrays during Young GCs!)*',
    answerMarkdown: [
      '- **Threshold:** Object size **`>= 50%` of `G1HeapRegionSize`**.',
      '- **Allocation:** **Contiguous** regions directly in Old Gen (`Starts Humongous` + `Continues Humongous`).',
      '- **Why risky?**',
      '  1. **Internal waste:** `4.1 MB` object in `4 MB` regions reserves **8 MB** (`3.9 MB` dead tail!).',
      '  2. **Contiguous-slot requirement** causes fragmentation / premature Full GC!',
      '  3. Triggers earlier **Concurrent Marking** cycles.',
      '- **Fix:** Increase **`-XX:G1HeapRegionSize`** (up to `32m`) or stream/chunk huge payloads instead of allocating giant `byte[]` buffers!',
    ].join('\n'),
    codeSnippet: `# Humongous rule: any object >= 50% of G1HeapRegionSize skips Eden/Survivor!
# Example with 4 MB regions (threshold = 2.0 MB):
#   - 2.1 MB byte[] -> 1 Humongous region (4.0 MB reserved -> 1.9 MB wasted!)
#   - 4.1 MB byte[] -> 2 contiguous Humongous regions (8.0 MB reserved -> 3.9 MB wasted!)
#                      [Humongous Starts][Humongous Continues]

# Diagnose humongous allocations in production logs:
java -Xlog:gc+humongous=debug:file=gc.log:time,tags -jar app.jar

# Fix 1 (JVM flag): raise region size so payloads stay < 50% threshold
java -Xms8g -Xmx8g -XX:G1HeapRegionSize=16m -jar app.jar

# Fix 2 (Code — even better!): stream huge JSON/files instead of byte[] buffering!`,
    codeLang: 'bash',
    rubric: ['States >= 50% region size threshold + contiguous Old regions', 'Explains tail waste/fragmentation + G1HeapRegionSize fix'],
    tags: ['G1GC', 'Humongous', 'Tuning', 'Trap'],
  }),
  q({
    questionId: 'CJ-G1-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is G1 called the “Garbage First” Collector?',
    hint: 'Because during **Mixed GCs**, G1 **ranks `Old` regions by garbage density** and collects the **most-garbage-filled regions FIRST** for **maximum RAM reclaimed per millisecond**!',
    mentalModel:
      'Literally its superpower in two words: **maximum ROI per millisecond!** After concurrent marking finishes, G1 knows the exact live-vs-dead ratio of every single `Old` region. During a Mixed GC, it **sorts Old regions by the *highest percentage of dead garbage*** and evacuates those **dirtiest regions FIRST** (the **Collection Set / CSet**), packing their tiny handful of live survivors into a free region and instantly reclaiming huge chunks of free memory inside your pause budget!',
    answerMarkdown: [
      '- Ranks `Old` regions by **reclaimable garbage bytes** (lowest live occupancy first!).',
      '- Builds a **Collection Set (CSet)** packing the highest-ROI regions into the `-XX:MaxGCPauseMillis` budget.',
      '- Regions with **> 85% live objects** (`G1MixedGCLiveThresholdPercent=85`) are skipped entirely — zero wasted copying!',
    ].join('\n'),
    codeSnippet: `// After Concurrent Marking, G1 knows exact live% inside every Old region:
//
//   Region #12:  5% live, 95% garbage  -> COLLECTED FIRST!  (huge RAM win, tiny copy!)
//   Region #88: 25% live, 75% garbage  -> COLLECTED SECOND! (good ROI)
//   Region #45: 70% live, 30% garbage  -> Collected only if pause budget allows
//   Region #09: 92% live,  8% garbage  -> SKIPPED! (> G1MixedGCLiveThresholdPercent=85)
//
// Why this is brilliant:
//   Moving 5% live bytes out of a 16 MB region takes almost zero CPU
//   and immediately frees a full 16 MB contiguous region!`,
    rubric: ['Explains ranking Old regions by garbage density + G1MixedGCLiveThresholdPercent'],
    tags: ['G1GC', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-G1-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Mixed GC in G1, and how is it different from Young GC?',
    hint: '**Young GC** = **`Eden` + `Survivor` only**. **Mixed GC** = **`Eden` + `Survivor` + *selected* highest-garbage `Old` regions** (typically up to **8 consecutive Mixed GCs** per cycle!).',
    mentalModel:
      'A **Young GC** collects **only Young regions** (`Eden` + `Survivor`) — super fast and runs all the time. Once a **Concurrent Marking Cycle** completes and identifies garbage-heavy `Old` regions, G1 transitions to a **Mixed GC phase**: each **Mixed GC** still collects **all Young regions**, **PLUS a chosen slice of the dirtiest `Old` regions** that fit comfortably inside `-XX:MaxGCPauseMillis`! G1 spreads Old reclamation across up to **`8` Mixed GCs** (`-XX:G1MixedGCCountTarget=8`) so you never suffer a massive all-at-once Old-Gen freeze!',
    answerMarkdown: [
      '| Aspect | Young GC | Mixed GC |',
      '| :--- | :--- | :--- |',
      '| **Regions collected** | **`Eden` + `Survivor`** only | **`Eden` + `Survivor` + selected `Old` regions** |',
      '| **Triggered when** | `Eden` regions fill | After **Concurrent Marking** identifies reclaimable `Old` regions |',
      '| **Typical pause** | Shorter | Slightly longer (extra Old survivors + RSets) |',
      '| **Count per cycle** | Continuous | Up to **`-XX:G1MixedGCCountTarget=8`** (until free ≥ `G1HeapWastePercent=5%`) |',
    ].join('\n'),
    codeSnippet: `// Comparing GC log lines between Young GC and Mixed GC:
//
// Young GC (Eden + Survivor ONLY):
//   GC(41) Pause Young (Normal) (G1 Evacuation Pause) 2400M->480M(4096M) 28.4ms
//
// Concurrent Mark finishes -> G1 runs up to 8 Mixed GCs (G1MixedGCCountTarget=8):
//   GC(42) Pause Young (Prepare Mixed) (G1 Evacuation Pause) ... 31.2ms
//   GC(43) Pause Young (Mixed) (G1 Evacuation Pause) 2100M->1250M(4096M) 54.8ms
//   GC(44) Pause Young (Mixed) (G1 Evacuation Pause) 1800M->920M(4096M)  48.1ms
//
// Stops early once reclaimable Old garbage drops below G1HeapWastePercent (5%)!`,
    rubric: ['Contrasts Young-only vs Young + subset of Old + G1MixedGCCountTarget'],
    tags: ['G1GC', 'Comparison'],
  }),
  q({
    questionId: 'CJ-G1-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a Concurrent Marking Cycle in G1 GC?',
    hint: 'Name its **5 key phases**: **1. Initial Mark (STW, piggybacked on Young GC!) → 2. Root Region Scan → 3. Concurrent Mark → 4. Remark (STW, finishes SATB) → 5. Cleanup (STW/conc, frees 100%-empty regions!)**.',
    mentalModel:
      'G1 runs Concurrent Marking to map out **which Old regions are full of dead garbage** — *without freezing your app for seconds*! It executes in **5 crisp steps**: **(1) Initial Mark *(STW)*:** marks GC-Root references — **cleverly piggybacked onto a normal Young GC** so it costs almost zero extra pause! **(2) Root Region Scan *(concurrent)*:** scans Survivor regions for refs into Old. **(3) Concurrent Mark *(concurrent)*:** walks the entire Heap object graph *while your app keeps running* (using **SATB** to track pointer changes!). **(4) Remark *(short STW)*:** drains remaining SATB buffers and finishes marking cleanly. **(5) Cleanup *(mostly STW/conc)*:** calculates exact live% per region, **immediately reclaims any 100%-empty regions**, and sorts dirty Old regions to prep for **Mixed GCs**!',
    answerMarkdown: [
      '1. **Initial Mark *(STW)*:** Piggybacks on a Young GC pause to mark GC Roots.',
      '2. **Root Region Scan *(concurrent)*:** Scans Survivor regions pointing into Old *(must finish before next Young GC!)*.',
      '3. **Concurrent Mark *(concurrent)*:** Traces live graph alongside app threads (uses **SATB**).',
      '4. **Remark *(short STW)*:** Processes remaining SATB queues, finalizes liveness.',
      '5. **Cleanup *(brief STW + concurrent)*:** Computes live bytes per region, frees **completely empty regions immediately**, updates RSets.',
    ].join('\n'),
    codeSnippet: `# G1 Concurrent Marking Cycle in GC logs (IHOP starts adaptively around 45%):
#   1. Pause Young (Concurrent Start)  <- STW: Initial Mark (piggybacked on Young GC!)
#   2. Concurrent Root Region Scan     <- Concurrent: scans Survivor -> Old pointers
#   3. Concurrent Mark                 <- Concurrent: traces live graph using SATB
#   4. Pause Remark                    <- Short STW: drains SATB queues, finalizes liveness
#   5. Pause Cleanup                   <- Brief STW: frees 100%-empty regions immediately!

# Watch the exact cycle live:
java -Xlog:gc+marking=info:file=gc.log:time,uptime,tags \\
  -XX:InitiatingHeapOccupancyPercent=45 \\
  -jar app.jar`,
    codeLang: 'bash',
    rubric: ['Names all 5 phases + marks which are STW vs concurrent + piggyback on Young GC'],
    tags: ['G1GC', 'Internals'],
  }),
  q({
    questionId: 'CJ-G1-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of the Remembered Set (RSet) in G1 GC?',
    hint: '**Per-region index of *incoming* cross-region references** (Old→Young, Old→Old) so G1 can collect **1 region independently WITHOUT scanning the entire Heap!** *(Trade-off: extra **~5%–20% RAM + write barrier** overhead!)*',
    mentalModel:
      'Think about the hard problem of collecting **just Region #42**: what if an object inside **Region #900 (`Old`)** points to an object inside **Region #42 (`Eden`/`Old`)**? Without help, G1 would have to scan *all 2,047 other regions* just to collect Region #42 — way too slow! The **Remembered Set (RSet)** solves that: **every region keeps a tiny tracking set of “which *other* regions (cards) point INTO me!”** (maintained asynchronously via **post-write barriers + Dirty Card Queues**). That turns collecting any subset of regions into a fast, bounded scan! **Trade-off:** RSets consume roughly **1%–20% extra native memory** (big overhead if you have thousands of cross-region pointers!).',
    answerMarkdown: [
      '- **Direction:** **Points-into** index (*“who in other regions holds a reference pointing into MY region?”*).',
      '- **Payoff:** Young/Mixed GC scans **only RSets** of the Collection Set — **never the entire Heap!**',
      '- **How maintained:** Post-write barrier logs cross-region writes into **Card Table → Dirty Card Queue → Refinement Threads**.',
      '- **Overhead:** Extra **native RAM** + tiny write-barrier CPU cost on reference assignments.',
    ].join('\n'),
    codeSnippet: `// Problem: collecting Young Region #42 WITHOUT scanning all 2,047 other regions!
//
// Suppose Old Region #900 executes:
//   oldObj.child = newYoungObj;   // Cross-region pointer (#900 -> #42)
//
// Step 1: Post-write barrier (inserted by JIT) sees #900 != #42
//         -> marks the 512-byte Card in #900 as DIRTY in the Card Table
// Step 2: Background G1 Refinement Thread processes the Dirty Card Queue
//         -> adds entry "#900 card -> points into #42" inside #42's RSet!
// Step 3: Next Young GC collects Region #42
//         -> scans ONLY #42's RSet (milliseconds!), skipping the rest of the Heap!
//
// Cost: ~1%-20% extra native memory for RSets + tiny write-barrier overhead.`,
    rubric: ['Explains points-into cross-region tracking + avoids full-heap scan + memory/write-barrier trade-off'],
    tags: ['G1GC', 'RSet', 'Internals'],
  }),
  q({
    questionId: 'CJ-G1-013',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the SATB (Snapshot-At-The-Beginning) algorithm in G1 GC?',
    hint: 'Prevents **concurrent marking from accidentally losing track of live objects** while app threads mutate references — **pre-write barrier** saves **old overwritten references** into an **SATB buffer**!',
    mentalModel:
      'While G1’s **Concurrent Mark** runs in the background, your application threads are *actively rewriting object pointers*! If Thread A moves a live object from a white (unscanned) reference to a black (already-scanned) object and overwrites the old pointer, the marker could **miss that live object and wrongly free it!** **SATB (Snapshot-At-The-Beginning)** prevents that bug by preserving a logical snapshot of the object graph from when Initial Mark began: a tiny **pre-write barrier** intercepts every reference overwrite (`a.field = newObj`) and **saves the *previous* reference (`oldObj`) into an SATB buffer** so the **Remark** phase marks it live! *(Trade-off: objects created *or* killed mid-cycle survive until the next GC — called **floating garbage** — completely safe, just slightly delayed cleanup!)*',
    answerMarkdown: [
      '- **Problem solved:** Guarantees **no live object is accidentally missed** when app threads mutate pointers during concurrent marking.',
      '- **Mechanism:** **Pre-write barrier** records the **old reference value** before overwriting into an SATB log buffer (drained during **Remark**).',
      '- **Trade-off (“floating garbage”):** Objects that die *after* Initial Mark are treated as live during *this* cycle and reclaimed on the *next* cycle.',
    ].join('\n'),
    codeSnippet: `// Scenario during Concurrent Marking:
//   Thread A reads oldRef from nodeA.next (nodeA was NOT scanned yet)
//   Thread A moves oldRef into an already-scanned object: scannedObj.ref = oldRef
//   Thread A clears the old link: nodeA.next = newVal
//
// WITHOUT SATB: marker might miss oldRef completely and FREE A LIVE OBJECT!
//
// WITH SATB (pre-write barrier emitted by JIT right before overwriting):
//   if (concurrentMarkingActive) {
//       Object oldVal = nodeA.next;
//       if (oldVal != null) {
//           satbQueue.enqueue(oldVal);  // Saves old snapshot reference!
//       }
//   }
//   nodeA.next = newVal;
//
// During Remark (short STW), G1 drains satbQueue and marks oldVal live!
// Trade-off: objects that die mid-cycle stay alive until NEXT cycle (floating garbage).`,
    rubric: ['Explains concurrent-marking race safety + pre-write barrier saving old ref + floating garbage trade-off'],
    tags: ['G1GC', 'SATB', 'Internals'],
  }),
  q({
    questionId: 'CJ-G1-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Stop-The-World (STW) in G1 GC?',
    hint: 'Even though G1 does **marking concurrently**, **Young GC, Initial Mark, Remark, Cleanup, and Mixed GC *evacuation* still pause app threads (STW)** — bounded by `MaxGCPauseMillis`!',
    mentalModel:
      'G1 is **NOT** a pauseless collector (that’s **Generational ZGC** `< 1 ms`!). G1 runs *marking* concurrently, **but still uses short Stop-The-World (STW) pauses** during **Young GC evacuation, Mixed GC evacuation, Initial Mark (piggybacked), Remark, and part of Cleanup** — keeping those STW pauses **short, bounded, and predictable** by capping how many regions go into each Collection Set (compared to Parallel GC’s whole-heap STW pauses!).',
    answerMarkdown: [
      '- **STW phases in G1:** Young GC, Mixed GC (evacuation), Initial Mark, Remark, parts of Cleanup, and worst-case **Full GC**.',
      '- **Concurrent phases in G1:** Root Region Scan, Concurrent Mark, RSet refinement.',
      '- **Compare with ZGC:** ZGC performs even relocation/evacuation **concurrently** (`< 1 ms` pauses!).',
    ].join('\n'),
    codeSnippet: `// G1 GC is LOW-pause, NOT pause-less!
//
//   STW Phases (app threads paused):        Concurrent Phases (app keeps running):
//   - Young GC evacuation                   - Root Region Scan
//   - Mixed GC evacuation                   - Concurrent Marking (SATB)
//   - Initial Mark (piggybacked on Young)   - Background RSet refinement
//   - Remark (short)
//   - Cleanup (brief)
//   - Full GC (worst-case emergency only!)
//
// Need sub-millisecond STW (< 1 ms) on huge heaps (16 GB - TB)?
// Use Generational ZGC in Java 21+:
//   java -XX:+UseZGC -XX:+ZGenerational -Xmx32g -jar low-latency-api.jar`,
    rubric: ['Lists STW vs concurrent phases inside G1 + notes ZGC difference'],
    tags: ['G1GC', 'STW'],
  }),
  q({
    questionId: 'CJ-G1-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of `-XX:MaxGCPauseMillis` in G1 GC?',
    hint: '**SOFT target (NOT a hard real-time guarantee!)** — default **`200 ms`**; G1 dynamically shrinks/grows **`Eden` and `Old` Collection Sets** based on historical pause times to try to stay under it!',
    mentalModel:
      '**`-XX:MaxGCPauseMillis`** (default **`200` ms**) tells G1 your **preferred maximum STW pause duration**. **Always stress it is a *soft goal*, NOT a hard guarantee!** G1 uses an internal historical cost model to predict how long evacuating each region will take and sizes its Collection Set (`Eden` count + dirty `Old` region count) to try to finish under that budget. **Warning:** setting it absurdly low (like **`-XX:MaxGCPauseMillis=10`**!) shrinks Young Gen too much, forcing constant GCs, **premature promotion into Old Gen**, and *worse* throughput & Full GCs! Typical microservice sweet spot: **`50–200 ms`** (or switch to **Generational ZGC** if you truly need `< 10 ms`!).',
    answerMarkdown: [
      '- **Default:** **`200`** ms (`-XX:MaxGCPauseMillis=200`).',
      '- **Guarantee?** **No — soft target only!**',
      '- **How G1 adapts:** Shrinks/expands Young Gen (`5%–60%`) and limits Old regions per Mixed GC.',
      '- **Over-tuning danger:** Setting it too low (e.g., `10 ms`) hurts throughput, causes frequent GCs & premature promotion — if you need `< 10 ms`, use **ZGC**!',
    ].join('\n'),
    codeSnippet: `# Reasonable soft pause target for a Spring Boot REST API (default is 200 ms):
java -Xms4g -Xmx4g -XX:+UseG1GC -XX:MaxGCPauseMillis=100 -jar api.jar

# DANGER — overly aggressive target!
# java -XX:MaxGCPauseMillis=10 -jar api.jar
# What goes wrong:
#   1. G1 shrinks Eden regions aggressively to stay near 10 ms
#   2. Young GC fires constantly -> high CPU overhead, lower throughput
#   3. Short-lived objects run out of room -> promoted early to Old Gen -> Full GCs!
# Rule of thumb: keep G1 in 50-200 ms range; if you truly need <10 ms, pick ZGC!`,
    codeLang: 'bash',
    rubric: ['States soft goal (not hard guarantee) + default 200ms + too-low trade-off'],
    tags: ['G1GC', 'Tuning', 'Trap'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-G1-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If an application experiences frequent Young GC events, how would you investigate the cause?',
    hint: 'Check **allocation rate (MB/s)** in `-Xlog:gc*`, **Young Gen % shrinkage** (due to overly tight `MaxGCPauseMillis`!), **Humongous spam**, and **JFR allocation flame graphs**!',
    mentalModel:
      'Frequent Young GCs usually mean **one of three things**: **(1) High allocation rate** (app creating gigabytes/sec of temporary Strings, boxed numbers, JSON DTOs, or unnecessary Stream copies). **(2) Young Gen squeezed too small** (because `-XX:MaxGCPauseMillis` was set too aggressively low, or Heap `-Xmx` is simply too tiny for live traffic!). **(3) Frequent Humongous allocations** triggering early marking/extra pauses. I start by reading **`-Xlog:gc*`**, calculating MB/sec allocated between Young GCs, running a **60s JFR allocation profile** to fix the #1 allocating method in code, and only then checking `-Xmx` / `MaxGCPauseMillis` / `G1MaxNewSizePercent`.',
    answerMarkdown: [
      '1. **Inspect GC logs (`-Xlog:gc*`):** Measure **allocation rate (MB/s)**, **Eden size before each GC**, and **Humongous count**.',
      '2. **Profile code allocations:** Capture **JFR / `async-profiler` (`-e alloc`)** to find hot loops creating Strings, DTOs, boxed `Integer`s, or un-sized collections.',
      '3. **Check sizing traps:** Overly aggressive `MaxGCPauseMillis`, tiny `-Xmx`, or fixed `NewSize`/`MaxNewSize` (don’t hard-pin Young size with G1 — it disables G1’s adaptive pause tuning!).',
    ].join('\n'),
    codeSnippet: `# Step 1: Turn on GC ergonomics + detailed logs to measure allocation rate & Eden size
java -Xms4g -Xmx4g -XX:+UseG1GC \\
  -Xlog:gc*,gc+ergo=debug:file=gc.log:time,uptime,level,tags \\
  -jar app.jar

# Step 2: Check what to look for in gc.log:
#   - High MB/sec between Young GCs?  -> Allocation spike in app code!
#   - Eden shrunk to tiny % of Heap?  -> MaxGCPauseMillis too low or -Xmx too small!
#   - Lots of "Humongous" lines?      -> Raise G1HeapRegionSize or stream payloads!

# Step 3: Capture a 60s JFR allocation profile to pinpoint the exact Java method:
jcmd <PID> JFR.start duration=60s settings=profile filename=alloc.jfr`,
    codeLang: 'bash',
    rubric: ['Measures allocation rate & Eden size in GC logs', 'Uses JFR/async-profiler + flags not pinning NewSize in G1'],
    tags: ['G1GC', 'Troubleshooting', 'Scenario'],
  }),
  q({
    questionId: 'CJ-G1-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If G1 GC cannot meet the configured pause-time goal, what factors could be responsible?',
    hint: 'Name the **top 5 culprits**: **(1) Unreasonably low target**, **(2) Huge survivor/live object copy volume**, **(3) Giant RSets (heavy cross-region refs)**, **(4) Humongous allocations / `To-space exhausted`**, and **(5) CPU starvation (noisy neighbor / container throttling / swap!)**.',
    mentalModel:
      'Remember `MaxGCPauseMillis` is a **soft goal**, so when G1 misses it, I check **five concrete causes** in the GC log (`gc+phases=debug`): **(1) Goal set unrealistically low** (e.g., `10 ms` on a 16 GB busy heap). **(2) Massive live-set copy time** (`Object Copy` phase slow because lots of objects survive Young GC!). **(3) Huge `Update RS` / `Scan RS` phase** (too many Old→Young cross-region pointers inflating RSets). **(4) `To-space exhausted` (evacuation failure!)** or **Humongous allocations** leaving zero free target regions. **(5) External OS factors** — **Kubernetes CPU throttling** (CFS quota!), noisy neighbors, or **Linux swapping** JVM heap pages to disk (causing multi-second safepoint stalls!).',
    answerMarkdown: [
      '1. **High `Object Copy` time:** Large live survival rate (many objects staying alive past Young GC).',
      '2. **Slow `Scan RS` / `Update RS`:** Heavy cross-region mutation rates inflating Remembered Sets.',
      '3. **`To-space exhausted` (Evacuation Failure):** Not enough free regions left to copy survivors.',
      '4. **Unrealistically tight goal:** e.g., `10–20 ms` target on high-allocation service *(consider **Generational ZGC**!)*.',
      '5. **Infrastructure issues:** **K8s CPU throttling**, GC thread starvation, or **OS memory swapping**.',
    ].join('\n'),
    codeSnippet: `# Print per-phase millisecond breakdown for EVERY G1 STW pause:
java -Xms8g -Xmx8g -XX:+UseG1GC \\
  -Xlog:gc+phases=debug:file=gc.log:time,uptime,tags \\
  -jar app.jar

# What each slow phase tells you:
#   - High "Object Copy"      -> Too many live objects surviving Young GC
#   - High "Scan RS / Update" -> Too many cross-region Old->Young pointers (RSet bloat)
#   - "To-space exhausted"    -> No free regions left to evacuate! (increase -Xmx / IHOP)
#   - High "Sys" / "Real" >> "User" time -> K8s CPU throttling OR Linux swapping!`,
    codeLang: 'bash',
    rubric: ['Names Object Copy, Scan RS, To-space exhausted, unrealistic target, and CPU throttling/swapping'],
    tags: ['G1GC', 'Troubleshooting', 'Scenario'],
  }),
  q({
    questionId: 'CJ-G1-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If an application creates many large objects, how does G1 handle them internally?',
    hint: 'Objects **`>= 50%` of `G1HeapRegionSize`** go directly into **contiguous `Humongous` regions** inside Old Gen — show **wasted tail RAM**, **eager reclaim** (JDK 8u40+), and the **`-XX:G1HeapRegionSize`** tuning fix!',
    mentalModel:
      'Any object **≥ 50% of `G1HeapRegionSize`** bypasses `Eden` and `Survivor` entirely and lands inside **one or more *contiguous* `Humongous` Regions** in Old Gen (`Starts` + `Continues`). That causes two classic issues: **(1) Internal fragmentation waste** (a 2.2 MB `byte[]` with 4 MB regions consumes the *whole* 4 MB!), and **(2) Premature Concurrent Marking & Full GCs** if contiguous free regions run out. Since JDK 8u40, G1 can **eagerly reclaim dead primitive-array humongous objects** during regular Young GCs (if no RSet points into them!). **Best fixes:** bump **`-XX:G1HeapRegionSize`** (e.g., `8m`/`16m`/`32m`), reuse pooled buffers, or **stream large payloads** instead of loading whole files into one `byte[]`!',
    answerMarkdown: [
      '- Allocated directly in **contiguous `Humongous` Regions** (`Old` Gen) when size ≥ `50%` of `G1HeapRegionSize`.',
      '- **JDK 8u40+ optimization:** **Eager reclamation** frees dead humongous primitive arrays during Young GC when safe.',
      '- **Troubleshooting flag:** `-Xlog:gc+humongous=debug` shows exact size & count of humongous allocations!',
      '- **Fixes:** Increase `-XX:G1HeapRegionSize` (power of 2, max `32m`) and **stream/chunk** large files/JSON instead of buffering whole arrays.',
    ].join('\n'),
    codeSnippet: `# Step 1: Detect exact humongous allocation sizes & frequency in GC logs
java -Xms8g -Xmx8g -XX:+UseG1GC \\
  -Xlog:gc+humongous=debug:file=gc.log:time,uptime,tags \\
  -jar app.jar

# Step 2: Raise region size (power of 2, max 32m) so typical buffers stay < 50%
java -Xms8g -Xmx8g -XX:+UseG1GC -XX:G1HeapRegionSize=16m -jar app.jar

# Step 3: Best long-term code fix — stream instead of loading giant byte[] into RAM:
#   BAD:  byte[] payload = Files.readAllBytes(largeFile);  // Triggers Humongous!
#   GOOD: try (InputStream in = Files.newInputStream(largeFile)) { streamParse(in); }`,
    codeLang: 'bash',
    rubric: ['Explains >=50% threshold, contiguous Old regions, eager reclaim, and G1HeapRegionSize/streaming fix'],
    tags: ['G1GC', 'Humongous', 'Scenario'],
  }),
  q({
    questionId: 'CJ-G1-019',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If G1 GC spends too much time in Mixed GC cycles, how would you investigate and optimize it?',
    hint: 'Check **`G1MixedGCCountTarget` (default 8)**, **`G1MixedGCLiveThresholdPercent` (default 85%)**, **`G1HeapWastePercent` (default 5%)**, **Humongous/IHOP**, and **live-set leak sizing**!',
    mentalModel:
      'When Mixed GCs pile up or drag past pause targets, G1 is struggling to reclaim enough Old memory smoothly. I check **four key knobs** after reading `gc+ergo=debug` & `gc+phases=debug`: **(1) Is Old Gen actually leaking / full of live data?** (Check post-Mixed occupancy — if Heap never drops, it’s a **leak or undersized `-Xmx`**, *not* a GC flag issue!) **(2) Spread Old work over more pauses:** raise **`-XX:G1MixedGCCountTarget`** from `8` → `12` or `16` so each individual Mixed GC grabs fewer Old regions. **(3) Skip dense Old regions earlier:** lower **`-XX:G1MixedGCLiveThresholdPercent`** slightly (e.g., `85% → 75%`–`80%`) so G1 stops wasting time evacuating mostly-live regions! **(4) Start marking earlier:** lower **`-XX:InitiatingHeapOccupancyPercent`** (or disable adaptive IHOP only if measured!).',
    answerMarkdown: [
      '1. **First rule out a leak / undersized Heap:** Check if Old occupancy drops meaningfully after Mixed GCs (if not → inspect heap dump!).',
      '2. **Check GC log (`gc+phases=debug`):** Look for slow `Object Copy` or high `Scan RS` inside Mixed pauses.',
      '3. **Key G1 tuning knobs (only after measuring!):**',
      '   - `-XX:G1MixedGCCountTarget=12` (spreads Old collection across more, smaller pauses).',
      '   - `-XX:G1MixedGCLiveThresholdPercent=80` (skips nearly-full live Old regions).',
      '   - `-XX:G1HeapWastePercent=10` (stops Mixed GCs sooner once remaining waste is small).',
      '   - `-XX:InitiatingHeapOccupancyPercent=35` (starts Concurrent Marking earlier).',
    ].join('\n'),
    codeSnippet: `# Apply ONLY after confirming post-Mixed occupancy drops (i.e., NOT a memory leak!):
java -Xms8g -Xmx8g -XX:+UseG1GC \\
  -XX:G1MixedGCCountTarget=12 \\          # Spread Old cleanup across 12 smaller pauses (was 8)
  -XX:G1MixedGCLiveThresholdPercent=80 \\ # Skip Old regions that are >80% live (was 85)
  -XX:G1HeapWastePercent=10 \\            # Stop Mixed phase earlier if little waste remains (was 5)
  -XX:InitiatingHeapOccupancyPercent=35 \\# Start Concurrent Marking sooner (was 45)
  -Xlog:gc*,gc+phases=debug:file=gc.log:time,uptime,tags \\
  -jar app.jar`,
    codeLang: 'bash',
    rubric: ['Checks leak/heap-size first', 'Names G1MixedGCCountTarget, G1MixedGCLiveThresholdPercent, G1HeapWastePercent, IHOP'],
    tags: ['G1GC', 'Tuning', 'Scenario'],
  }),
  q({
    questionId: 'CJ-G1-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If an application experiences **Full GC frequently** despite using G1 GC, what could be the possible reasons and how would you troubleshoot them?',
    hint: 'A **Full GC in G1 is a major red flag!** Name **all 5 triggers** (`To-space exhausted` / evacuation failure, **Concurrent Mode Failure**, **Humongous fragmentation**, **Metaspace full**, **`System.gc()`**) + exact fix checklist!',
    mentalModel:
      'In a healthy G1 application, **Full GC should basically NEVER happen** (since Java 10+, G1’s Full GC is parallelized, yet it’s still the slowest worst-case emergency brake!). Whenever I see frequent Full GCs in G1 logs, I check the **exact GC Cause string** in parentheses: **(1) `Evacuation Failure` / `To-space exhausted`:** app allocates/promotes faster than G1 frees regions (zero free regions left!) → **check for memory leak / increase `-Xmx` / lower `IHOP` / increase `ConcGCThreads`!** **(2) `G1 Humongous Allocation`:** giant contiguous arrays fragmenting Old Gen → raise **`-XX:G1HeapRegionSize`** or stream data! **(3) `Metadata GC Threshold`:** **Metaspace** full (ClassLoader/proxy leak!). **(4) `System.gc()`:** explicit GC call from app or third-party library → add **`-XX:+ExplicitGCInvokesConcurrent`** or **`-XX:+DisableExplicitGC`**! **(5) Concurrent marking aborted** because Old filled before marking finished → start marking earlier (`IHOP`)!',
    answerMarkdown: [
      '| GC Cause in Log | Root Cause | Fix |',
      '| :--- | :--- | :--- |',
      '| **`To-space exhausted` / Evacuation Failure** | Leak, undersized `-Xmx`, or allocation outpaces G1 | Take `.hprof` dump; increase `-Xmx`; lower `IHOP`; add `-XX:G1ReservePercent=15` |',
      '| **`G1 Humongous Allocation`** | Giant objects need contiguous regions | Raise `-XX:G1HeapRegionSize` (up to `32m`); stream/chunk large buffers |',
      '| **`Metadata GC Threshold`** | Metaspace exhausted / ClassLoader leak | Fix ClassLoader leak; tune `-XX:MaxMetaspaceSize` |',
      '| **`System.gc()`** | Explicit call in code/library | Add **`-XX:+ExplicitGCInvokesConcurrent`** (or `-XX:+DisableExplicitGC`) |',
      '| **Allocation spike during Marking** | Concurrent Mark couldn’t finish before Heap filled | Lower `IHOP` or bump `-XX:ConcGCThreads` |',
    ].join('\n'),
    codeSnippet: `# Step 1: ALWAYS read the exact Full GC cause string in parentheses first!
grep -i "Full GC" /var/log/gc.log | head -n 20
# Examples:
#   Pause Full (G1 Evacuation Pause)        -> To-space exhausted (leak / tiny -Xmx)
#   Pause Full (G1 Humongous Allocation)    -> Fragmented by giant contiguous arrays
#   Pause Full (Metadata GC Threshold)      -> Metaspace full (ClassLoader leak!)
#   Pause Full (System.gc())                -> Explicit System.gc() call!

# Step 2: Defensive production flags (plus automatic heap dump on OOM):
java -Xms8g -Xmx8g -XX:+UseG1GC \\
  -XX:+ExplicitGCInvokesConcurrent \\   # Turns System.gc() into concurrent mark!
  -XX:G1ReservePercent=15 \\            # Keep 15% free headroom to avoid To-space exhausted
  -XX:+HeapDumpOnOutOfMemoryError \\
  -XX:HeapDumpPath=/dumps/oom.hprof \\
  -jar app.jar`,
    codeLang: 'bash',
    rubric: ['Identifies To-space exhausted, Humongous, Metaspace, System.gc(), and marking lag', 'Checks exact GC cause string first'],
    tags: ['G1GC', 'Troubleshooting', 'Production', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-G1-021',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'With **`-XX:G1HeapRegionSize=4m`**, an application allocates a **`2.5 MB` `byte[]`**. Where does G1 GC allocate it?',
    hint: 'Check G1’s **Humongous object threshold** (**`50%`** of region size)!',
    mentalModel:
      '`2.5 MB` is **>= `50%` of `4 MB` (`2.0 MB`)** — so G1 classifies it as a **Humongous object** and allocates it directly into a **`Humongous` Region in Old Gen** (wasting the remaining `1.5 MB` of that region)!',
    answerMarkdown: 'Directly into a **`Humongous` Region (Old Gen)** because `2.5 MB >= 2.0 MB` (50% of `4 MB`).',
    codeSnippet: `// Rule: any object >= 50% of G1HeapRegionSize is HUMONGOUS!
//   -XX:G1HeapRegionSize=4m  ->  Humongous threshold = 2.0 MB
//   2.5 MB byte[] >= 2.0 MB  ->  Allocated directly in a Humongous Region (Old Gen)!
//   1.5 MB of that 4 MB region sits unused (internal tail fragmentation).
byte[] payload = new byte[(int) (2.5 * 1024 * 1024)];`,
    options: [
      { id: 'A', text: 'Normal `Eden` region (via TLAB)' },
      { id: 'B', text: '`Survivor` region' },
      { id: 'C', text: '`Humongous` region (directly in Old Gen)' },
      { id: 'D', text: 'Metaspace' },
    ],
    correctAnswers: ['C'],
    rubric: ['Applies >=50% Humongous threshold'],
    tags: ['G1GC', 'Humongous', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-G1-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which G1 GC data structure tracks **incoming cross-region references** so a region can be collected without scanning the entire Heap?',
    hint: 'It’s abbreviated **RSet**!',
    mentalModel:
      'Every G1 region maintains a **Remembered Set (`RSet`)** listing which *other* regions (512-byte cards) contain pointers referencing *into* that region — keeping Young and Mixed GC pauses fast and independent of total Heap size!',
    answerMarkdown: '**Remembered Set (RSet)** tracks *incoming* cross-region references into each region.',
    codeSnippet: `// Remembered Set (RSet) = per-region index of INCOMING cross-region references
//   Region #42's RSet records:
//     - "512-byte Card #7 in Old Region #10 points INTO Region #42"
//     - "512-byte Card #3 in Old Region #900 points INTO Region #42"
// Payoff: Young/Mixed GC scans ONLY Region #42's RSet instead of the whole Heap!`,
    options: [
      { id: 'A', text: 'SATB Buffer' },
      { id: 'B', text: 'Remembered Set (RSet)' },
      { id: 'C', text: 'PC Register' },
      { id: 'D', text: 'TLAB' },
    ],
    correctAnswers: ['B'],
    rubric: ['Identifies Remembered Set (RSet)'],
    tags: ['G1GC', 'RSet', 'MCQ'],
  }),
  q({
    questionId: 'CJ-G1-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of these flags should you generally **NOT hard-code** when tuning **G1 GC** (because it disables G1’s adaptive pause-time engine)?',
    hint: 'Think about what G1 **must be free to resize dynamically** to hit `-XX:MaxGCPauseMillis`!',
    mentalModel:
      'Official Oracle G1 Tuning Guide rule #1: **do NOT explicitly pin `-Xmn` or `-XX:NewRatio`!** Pinning a fixed Young Gen size **disables G1’s ability to dynamically shrink or grow Eden** (`5%–60%`) to meet your `-XX:MaxGCPauseMillis` goal!',
    answerMarkdown: '**`-Xmn` (or fixed `-XX:NewRatio`)** disables G1’s adaptive Young Gen sizing and breaks pause-time tuning.',
    codeSnippet: `# ANTI-PATTERN with G1 GC (disables adaptive pause-time sizing!):
# java -XX:+UseG1GC -Xmn2g -Xmx8g -jar app.jar
# java -XX:+UseG1GC -XX:NewRatio=2 -Xmx8g -jar app.jar

# RECOMMENDED: Let G1 dynamically resize Eden (5%-60%) to meet MaxGCPauseMillis:
java -Xms8g -Xmx8g -XX:+UseG1GC -XX:MaxGCPauseMillis=200 -jar app.jar`,
    codeLang: 'bash',
    options: [
      { id: 'A', text: '`-XX:MaxGCPauseMillis`' },
      { id: 'B', text: '`-Xms` and `-Xmx` set equal' },
      { id: 'C', text: '`-Xmn` (hard-coded fixed Young Gen size)' },
      { id: 'D', text: '`-XX:+HeapDumpOnOutOfMemoryError`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows not to pin -Xmn / NewRatio with G1 GC'],
    tags: ['G1GC', 'Tuning', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-G1-024',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What does **SATB (Snapshot-At-The-Beginning)** do during G1’s **Concurrent Marking Cycle** when an application thread overwrites an object reference (`a.field = newVal`)?',
    hint: 'Think **pre-write barrier** protecting *already-reachable* objects from disappearing mid-mark!',
    mentalModel:
      'A **pre-write barrier** captures the **previous (overwritten) reference value (`oldVal`)** and pushes it into a thread-local SATB buffer so the **Remark** phase marks it live — preventing live objects from being missed during concurrent mutation!',
    answerMarkdown: 'A **pre-write barrier** logs the **old reference value** into an SATB buffer so **Remark** marks it live (guaranteeing no live object is wrongly collected).',
    codeSnippet: `// Concurrent Marking runs while app threads rewrite object references:
//   obj.field = newVal;
//
// SATB pre-write barrier saves the OLD reference BEFORE overwriting:
//   if (markingActive && oldVal != null) {
//       satbBuffer.add(oldVal);  // Drained during Remark STW phase!
//   }
//   obj.field = newVal;
// Result: NO live object can be accidentally missed by Concurrent Marking!`,
    options: [
      { id: 'A', text: 'Pauses all application threads permanently until marking completes' },
      { id: 'B', text: 'Saves the previous (overwritten) reference via a pre-write barrier into an SATB buffer' },
      { id: 'C', text: 'Deletes the old object immediately on the calling thread' },
      { id: 'D', text: 'Copies the entire Heap into Metaspace' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows SATB pre-write barrier records old overwritten ref'],
    tags: ['G1GC', 'SATB', 'MCQ'],
  }),
];
