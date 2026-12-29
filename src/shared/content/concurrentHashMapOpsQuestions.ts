import type { Question } from '../types.js';

const TS = '2026-12-29T18:50:00.000Z';
const BATCH = 'CON-CHM-20';
const CONCEPT = 'concurrency.concurrent-queues-collections.concurrenthashmap-internals-and-atomic-ops';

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
    groupName: 'Concurrent Queues & Collections',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'ConcurrentHashMap', 'CAS', 'AtomicOps'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CONCURRENT_HASHMAP_OPS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-CHM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is ConcurrentHashMap in Java, and how is it different from HashMap and Hashtable?',
    hint: 'Compare **thread safety, lock granularity, `null` support, and iterator behavior**: `HashMap` = **not thread-safe**; `Hashtable` = **locks the whole map** (legacy, slow); `ConcurrentHashMap` = **lock-free reads + CAS / per-bucket `synchronized` writes**, weakly consistent iterators!',
    mentalModel:
      'Think of a library with 16 shelves:\n- **`HashMap`:** No security at all — fast for 1 thread, **corrupts data / loses entries** if multiple threads write concurrently.\n- **`Hashtable` / `Collections.synchronizedMap()`:** Locks the **entire building** on every single `get()` or `put()` — only 1 thread inside at a time, brutal bottleneck!\n- **`ConcurrentHashMap`:** **Zero locking on `get()`** (reads happen in parallel via `volatile`), **CAS** on empty buckets, and **`synchronized` on only the single bucket head node** when colliding — so threads touching different buckets run **100% in parallel**!',
    answerMarkdown: [
      '| Feature | `HashMap` | `Hashtable` | `ConcurrentHashMap` |',
      '| --- | --- | --- | --- |',
      '| **Thread-safe?** | No | Yes (legacy) | **Yes (high concurrency)** |',
      '| **Locking** | None | Whole-map `synchronized` | **Lock-free reads**; CAS + **per-bucket `synchronized`** |',
      '| **`null` keys/values** | 1 `null` key, many `null` vals | **Not allowed** | **Not allowed** (`NullPointerException`) |',
      '| **Iterator** | Fail-fast (`CME`) | Fail-fast / Enumeration | **Weakly consistent** (never throws `CME`) |',
      '| **Atomic compound ops** | Not thread-safe | Not atomic together | **`compute*`, `merge`, `putIfAbsent`, `replace`** |',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;

public class MapComparisonDemo {
    public static void main(String[] args) throws InterruptedException {
        Map<String, Integer> hashMap = new HashMap<>();
        Map<String, Integer> chm     = new ConcurrentHashMap<>();

        ExecutorService pool = Executors.newFixedThreadPool(8);
        int writesPerThread = 2_000;

        for (int t = 0; t < 8; t++) {
            int tid = t;
            pool.execute(() -> {
                for (int i = 0; i < writesPerThread; i++) {
                    String key = "T" + tid + "-K" + i;
                    hashMap.put(key, i); // UNSAFE! Loses updates or corrupts buckets!
                    chm.put(key, i);     // SAFE: CAS + per-bucket synchronized!
                }
            });
        }

        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);

        System.out.println("Expected size:            " + (8 * writesPerThread)); // 16000
        System.out.println("HashMap actual size:      " + hashMap.size());        // Often < 16000 (data loss!)
        System.out.println("ConcurrentHashMap size:   " + chm.size());            // ALWAYS 16000!
    }
}
/*
Expected Output (HashMap varies/corrupts; CHM is always exact):
Expected size:            16000
HashMap actual size:      14823   <-- lost writes under concurrency!
ConcurrentHashMap size:   16000   <-- guaranteed exact!
*/`,
    rubric: [
      'Compares thread safety, locking granularity, null rules, and iterator semantics',
      'Explains lock-free reads and per-bucket locking in ConcurrentHashMap',
    ],
  }),
  q({
    questionId: 'CON-CHM-002',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'How is ConcurrentHashMap internally implemented in Java 8 and later?',
    hint: 'Java 8 **replaced Java 7’s fixed `Segment[]` array** with **`volatile Node<K,V>[] table`** + **CAS for empty buckets** + **`synchronized` on the bucket head node** + **Red-Black Trees (`TreeBin` / `TreeNode`)** when collision chains hit **≥ 8 (and table ≥ 64)** + **striped `CounterCell[]`** for `size()`!',
    mentalModel:
      'Walk the interviewer through all **5 key Java 8+ upgrades**:\n1. **No more `Segment` locks:** Stores entries directly in **`volatile Node<K,V>[] table`** (default initial capacity `16`, power of 2).\n2. **Node fields are `volatile`:** Both `val` and `next` are `volatile`, so **`get()` is 100% lock-free**.\n3. **CAS on empty bucket:** If `table[i] == null`, insert with a single hardware **`CAS`** — zero locks!\n4. **`synchronized` on bucket head only:** On hash collision, lock **only `Node f = table[i]`** (concurrency level scales dynamically with table size instead of being capped at 16 segments!).\n5. **Treeification + cooperative resizing + `CounterCell[]`:** Chains ≥ **8** nodes (when table length ≥ **64**) convert to a **`TreeBin` (Red-Black Tree)** for `O(log n)` lookup; threads encountering a **`ForwardingNode`** (`hash == MOVED`) **help resize** cooperatively; `size()` uses **`baseCount` + striped `CounterCell[]`** (same idea as `LongAdder`!) to eliminate hot counter contention.',
    answerMarkdown: [
      '- **Backing array:** `transient volatile Node<K,V>[] table` (no Java 7 `Segment[]` array).',
      '- **Empty bucket insert:** Lock-free **`CAS`** (`casTabAt`).',
      '- **Collision insert/update:** **`synchronized`** strictly on the **first node (`head`) of that single bucket**.',
      '- **Collision trees:** Linked list converts to **Red-Black Tree (`TreeBin`)** when bucket length **≥ 8** and `table.length >= 64`.',
      '- **Cooperative resizing:** **`ForwardingNode`** (`hash = -1 / MOVED`) lets other threads help transfer buckets during resize.',
      '- **Scalable sizing:** Uses **`baseCount` + `CounterCell[]`** (striped counters like `LongAdder`).',
    ].join('\n'),
    codeSnippet: `// Architectural snapshot of Java 8+ ConcurrentHashMap.putVal(K key, V value):
//
// table: volatile Node<K,V>[] (length = power of 2, e.g. 16 -> 32 -> 64)
//   [0] -> null                <-- Empty? Insert via LOCK-FREE CAS!
//   [1] -> Node -> Node -> null <-- Collision? synchronized (headNode) ONLY!
//   [2] -> ForwardingNode       <-- Resize in progress? Help transfer buckets!
//   [3] -> TreeBin (RB-Tree)    <-- Bucket >= 8 nodes & table >= 64? O(log n) lookup!
//
// Reads (get): ZERO locks! Spreads hash, reads volatile table slot + volatile val/next.
// Size (size/mappingCount): baseCount + sum(CounterCell[]) -> avoids single-counter bottleneck!
//
// Note: Use mappingCount() (returns long) instead of size() (capped at Integer.MAX_VALUE)!`,
    rubric: [
      'Notes removal of Java 7 Segment[] in favor of volatile Node[]',
      'Explains CAS on empty bucket + synchronized on bucket head',
      'Mentions TreeBin (>=8 & cap>=64), ForwardingNode cooperative resize, and CounterCell[]',
    ],
  }),
  q({
    questionId: 'CON-CHM-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ConcurrentHashMap achieve thread safety without locking the entire map?',
    hint: 'Via **3 layers of fine-grained concurrency**: **(1) Lock-free `volatile` reads**, **(2) Lock-free CAS on empty buckets**, and **(3) Per-bucket `synchronized(head)`** so writes to *different* buckets never block each other!',
    mentalModel:
      'Compare lock contention visually:\n- **`Hashtable`:** **1 lock** for the whole map → 100 threads writing to 100 different keys wait in one giant line.\n- **`ConcurrentHashMap`:** Locks are **only** acquired **when two threads collide on the exact same bucket** (and even then, **only that 1 bucket** is locked!). Reads don’t lock at all (`volatile`), empty-bucket inserts don’t lock at all (`CAS`), and resizing spreads bucket transfer ranges across threads so **every core works in parallel**!',
    answerMarkdown: [
      '- **Reads (`get`, `containsKey`):** **Completely lock-free** using `volatile` table slot, `val`, and `next` reads.',
      '- **Empty-bucket inserts:** **Completely lock-free** via `CAS` (`compareAndSwap`).',
      '- **Colliding writes:** **`synchronized (f)`** locks **only the head node of that single bucket** — other buckets stay 100% unblocked.',
      '- **Resizing:** Cooperative multi-threaded transfer using `ForwardingNode`.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class BucketLevelParallelismDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>(64);
        int threads = 8;
        CountDownLatch done = new CountDownLatch(threads);
        ExecutorService pool = Executors.newFixedThreadPool(threads);

        long start = System.nanoTime();
        for (int t = 0; t < threads; t++) {
            int tid = t;
            pool.execute(() -> {
                try {
                    // Distinct keys hash to different buckets -> writes proceed IN PARALLEL!
                    for (int i = 0; i < 50_000; i++) {
                        map.put("user-" + tid + "-" + i, i);
                    }
                } finally {
                    done.countDown();
                }
            });
        }
        done.await();
        pool.shutdown();
        long elapsedMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
        System.out.printf("Inserted %d entries across %d threads in %dms (zero global lock!)%n",
            map.mappingCount(), threads, elapsedMs);
    }
}
/*
Expected Output:
Inserted 400000 entries across 8 threads in ~XXms (zero global lock!)
*/`,
    rubric: [
      'Explains lock-free volatile reads, CAS empty-bucket inserts, and per-bucket synchronized(head)',
      'Explains why writes to different buckets run in parallel',
    ],
  }),
  q({
    questionId: 'CON-CHM-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of CAS (Compare-And-Swap) operations in ConcurrentHashMap?',
    hint: 'CAS (`Unsafe` / `VarHandle`) handles **every lock-free state transition** inside `ConcurrentHashMap`: **lazy `table` initialization**, **empty-bucket insertion**, **`sizeCtl` coordination**, and **`baseCount`/`CounterCell` increments**!',
    mentalModel:
      'Think of CAS as the **fast path** that keeps `ConcurrentHashMap` blazingly fast when threads aren’t colliding on the same bucket:\n1. **Table initialization (`initTable`):** `CAS(sizeCtl, sc, -1)` ensures **only one thread** allocates the `Node[]` array lazily on first `put()`.\n2. **Inserting into an empty bucket:** `casTabAt(tab, i, null, newNode)` installs the very first node with **zero locking**!\n3. **Size updates (`addCount`):** `CAS(baseCount, b, b + x)` increments the count without a lock (falling back to striped `CounterCell[]` under contention!).\n4. **Resizing coordination:** `CAS(sizeCtl, ...)` claims transfer stride chunks safely across helper threads.',
    answerMarkdown: [
      '- **Empty-bucket insert:** `casTabAt(tab, i, null, new Node<>(...))` — completely lock-free.',
      '- **Lazy table init:** `CAS(sizeCtl, sc, -1)` ensures exactly one thread allocates `table`.',
      '- **Size tracking:** `CAS(baseCount, ...)` (falls back to striped `CounterCell[]` on contention).',
      '- **Resize coordination:** Claims transfer ranges and updates `sizeCtl` atomically.',
    ].join('\n'),
    codeSnippet: `// Where CAS runs inside JDK ConcurrentHashMap:
//
// 1. First put() initializes table lazily:
//    if (U.compareAndSetInt(this, SIZECTL, sc, -1)) -> allocate Node[n]
//
// 2. Empty bucket insert (FAST PATH - NO synchronized block!):
//    if ((f = tabAt(tab, i)) == null) {
//        if (casTabAt(tab, i, null, new Node<K,V>(hash, key, value)))
//            break; // Inserted lock-free!
//    }
//
// 3. Updating element count:
//    if (U.compareAndSetLong(this, BASECOUNT, b = baseCount, b + x)) -> done!
//    else -> stripe into CounterCell[] (just like LongAdder!)`,
    rubric: [
      'Names at least 3 exact CAS roles: empty-bucket insert, initTable/sizeCtl, and baseCount/CounterCell',
    ],
  }),
  q({
    questionId: 'CON-CHM-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ConcurrentHashMap handle concurrent insertions into the same bucket?',
    hint: '**Two cases:** (1) Bucket is **empty** → threads race on **`casTabAt(tab, i, null, newNode)`** (1 wins; loser loops and falls into case 2!). (2) Bucket is **non-empty** → threads contend on **`synchronized (f)`** (where `f` is the **bucket head node**), executing serially on *only that bucket*!',
    mentalModel:
      'Trace two threads (`T1`, `T2`) inserting **different keys that hash to the SAME bucket `i`**:\n- **If bucket `i` is empty:** Both call `CAS(tab[i], null, myNode)`. **`T1` wins** and exits immediately! **`T2` sees `CAS` return `false`**, loops around, reads `f = tab[i]` (now `T1`’s node), and enters **`synchronized (f)`** to append its node to the linked list (or insert into the `TreeBin`)!\n- **If bucket `i` already has nodes:** Both try `synchronized (f)` — `T1` updates the chain/tree and releases `f`, then `T2` acquires `f` and inserts safely.\n- **Crucial detail:** Inside `synchronized (f)`, Java **re-checks `tabAt(tab, i) == f`** in case another thread replaced or resized the bucket while `T2` was waiting for the monitor!',
    answerMarkdown: [
      '- **Empty bucket:** Threads race with **`CAS`** (`casTabAt`). Winner inserts and exits; loser loops and sees the newly populated bucket.',
      '- **Occupied bucket:** Threads acquire **`synchronized (f)`** on the **head node `f`** of that bucket only.',
      '- **Double-check inside lock:** Verifies `tabAt(tab, i) == f` (protects against concurrent replacement/resize while waiting on the monitor).',
      '- **Different buckets:** Remain 100% unaffected and execute in parallel.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class SameBucketCollisionDemo {
    // Custom key deliberately forces ALL keys into the SAME hash bucket!
    record CollidingKey(int id) {
        @Override public int hashCode() { return 42; } // Forced collision!
    }

    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<CollidingKey, Integer> map = new ConcurrentHashMap<>();
        int threads = 4, perThread = 500;
        ExecutorService pool = Executors.newFixedThreadPool(threads);

        for (int t = 0; t < threads; t++) {
            int offset = t * perThread;
            pool.execute(() -> {
                for (int i = 0; i < perThread; i++) {
                    // All threads collide on bucket for hash 42!
                    // Synchronized strictly on that bucket's head node -> 100% safe!
                    map.put(new CollidingKey(offset + i), i);
                }
            });
        }

        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("All colliding entries preserved: " + map.size()); // 2000!
    }
}
/*
Expected Output:
All colliding entries preserved: 2000
*/`,
    rubric: [
      'Traces empty-bucket CAS race falling through to synchronized(f)',
      'Explains re-check tabAt(tab, i) == f inside synchronized block',
    ],
  }),
  q({
    questionId: 'CON-CHM-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of synchronized blocks in the internal implementation of ConcurrentHashMap?',
    hint: 'Java 8+ chose **`synchronized (bucketHead)`** (instead of Java 7’s `ReentrantLock` `Segment`!) to **protect mutations on an occupied bucket, treeify/update a `TreeBin`, and run atomic `compute*`/`merge` lambdas** — with **lower memory overhead** per bucket!',
    mentalModel:
      'Why did Doug Lea switch from Java 7’s `ReentrantLock` (`Segment extends ReentrantLock`) back to **`synchronized`** in Java 8?\n1. **Memory savings:** Every `Node` already has a JVM object header monitor built in — locking `synchronized (f)` costs **ZERO extra memory**, whereas creating thousands of `ReentrantLock` objects wastes heap!\n2. **JVM optimizations:** Modern HotSpot aggressively optimizes uncontended/low-contention `synchronized` blocks (lock coarsening, spinning, adaptive locking).\n3. **What it guards:** Updating an existing bucket’s linked list or `TreeBin`, treeifying a bucket, removing/replacing nodes in an occupied bucket, and keeping **`compute()` / `computeIfAbsent()` / `merge()`** atomic per key!',
    answerMarkdown: [
      '- Guards **mutations to a single occupied bucket** (`synchronized (f)` where `f` is the bucket’s head node).',
      '- Guards **`compute()`, `computeIfAbsent()`, `computeIfPresent()`, `merge()`** so the entire read-compute-write stays atomic for that key’s bucket.',
      '- **Why `synchronized` instead of `ReentrantLock`?** Zero extra lock-object memory per bucket (uses intrinsic monitor already in every `Node` header) and strong HotSpot JIT optimizations.',
    ].join('\n'),
    codeSnippet: `// In Java 8+ ConcurrentHashMap, occupied bucket mutations run inside:
//   synchronized (bucketHeadNode) { ... }
//
// Two critical traps when calling computeIfAbsent() / compute() / merge():
//
// TRAP 1 — Recursive mutation of the SAME map inside the lambda:
map.computeIfAbsent("k1", k -> {
    // Throws IllegalStateException("Recursive update") if same bucket,
    // OR risks AB/BA deadlock if "k2" locks another bucket!
    return map.put("k2", "bad");
});
//
// TRAP 2 — Slow blocking HTTP / DB I/O inside the lambda:
//   While waiting 2s for HTTP, EVERY thread whose key hashes to that SAME bucket
//   is BLOCKED (and on Java 21 virtual threads, pins the carrier thread!).
//   -> Fetch data OUTSIDE the lambda, or cache CompletableFuture<V> instead!`,
    rubric: [
      'Explains synchronized(f) guards occupied bucket mutations & compute*/merge',
      'Explains memory advantage over ReentrantLock per bucket',
      'Warns against slow I/O or recursive updates inside compute lambdas',
    ],
  }),
  q({
    questionId: 'CON-CHM-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ConcurrentHashMap handle hash collisions, and when does it convert a bucket into a red-black tree?',
    hint: '**Separate chaining** (linked list of `Node<K,V>`) → converts to a **Red-Black Tree (`TreeBin` / `TreeNode`)** when **chain length ≥ `8` (`TREEIFY_THRESHOLD`) AND `table.length >= 64` (`MIN_TREEIFY_CAPACITY`)**! Otherwise it **resizes (doubles)** the table first. Untreeifies back at **`<= 6`**!',
    mentalModel:
      'Same exact thresholds as Java 8 `HashMap`, **wrapped in a thread-safe `TreeBin`!**\n- **Collision:** Stored in a singly linked list of `Node<K,V>` in that bucket.\n- **Treeify condition (BOTH must be true!):**\n  1. Bucket length reaches **`TREEIFY_THRESHOLD = 8`**.\n  2. Table capacity is **`>= MIN_TREEIFY_CAPACITY = 64`**.\n  - If table capacity is `< 64`, `ConcurrentHashMap` **resizes (doubles)** the array instead of building a tree (usually spreads colliding keys out cleanly!).\n- **Benefit:** Worst-case lookup drops from **`O(n)`** → **`O(log n)`** (protects against hash-flooding DoS attacks!).\n- **Untreeify:** Converts back to a linked list when size drops to **`<= UNTREEIFY_THRESHOLD = 6`** (hysteresis gap `6..8` prevents thrashing!).',
    answerMarkdown: [
      '- Uses **separate chaining** (linked list) for initial collisions.',
      '- **Treeifies into a Red-Black Tree (`TreeBin`)** when **BOTH** conditions hold:',
      '  1. Nodes in bucket **≥ `8`** (`TREEIFY_THRESHOLD`).',
      '  2. Total table capacity **≥ `64`** (`MIN_TREEIFY_CAPACITY`).',
      '- If `table.length < 64`, it **doubles the table (resizes)** instead of treeifying.',
      '- **Untreeifies** back to a linked list at **≤ `6`** nodes (`UNTREEIFY_THRESHOLD`).',
    ].join('\n'),
    codeSnippet: `// Exact JDK thresholds inside ConcurrentHashMap (same as Java 8 HashMap):
//   static final int TREEIFY_THRESHOLD    = 8;  // LinkedList -> Red-Black Tree (TreeBin)
//   static final int UNTREEIFY_THRESHOLD  = 6;  // Red-Black Tree -> LinkedList (hysteresis!)
//   static final int MIN_TREEIFY_CAPACITY = 64; // Resize table instead if capacity < 64!

// Decision flow when inserting into a colliding bucket:
//   bucketSize < 8                      -> append Node to linked list
//   bucketSize >= 8 && tableLen < 64    -> DOUBLE table capacity (resize, do NOT treeify!)
//   bucketSize >= 8 && tableLen >= 64   -> convert bucket to TreeBin (Red-Black Tree)!
//   bucketSize drops <= 6 after deletes -> convert back to linked list

// Lookup speedup under extreme hash collisions (e.g., 10,000 keys in 1 bucket):
//   LinkedList: O(n)     -> ~10,000 steps
//   TreeBin:    O(log n) -> ~14 steps`,
    rubric: [
      'States BOTH thresholds: bucket >= 8 AND table capacity >= 64',
      'Notes resize happens instead when capacity < 64',
      'Mentions untreeify threshold 6 and O(n) -> O(log n) gain',
    ],
  }),
  q({
    questionId: 'CON-CHM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of compute(), computeIfAbsent(), computeIfPresent(), and merge() methods?',
    hint: 'All 4 perform **atomic per-key read-modify-write** under the bucket’s lock — eliminating **`if (!map.containsKey(k)) map.put(k, v)` race conditions**!',
    mentalModel:
      'Memorize this crisp 4-method cheat sheet — interviewers test these *constantly*:\n- **`computeIfAbsent(key, k -> newVal)`:** Computes & inserts **ONLY if key is absent**. Perfect for lazy caches and `Map<K, List<V>>` grouping!\n- **`computeIfPresent(key, (k, oldVal) -> newVal)`:** Recomputes **ONLY if key already exists** (return `null` to remove the key!).\n- **`compute(key, (k, oldVal) -> newVal)`:** **Always** runs (`oldVal` may be `null`). Return `null` to delete.\n- **`merge(key, value, (oldVal, newVal) -> merged)`:** Inserts `value` directly if absent; otherwise **combines `oldVal` and `newVal`** atomically — **cleanest 1-liner for word/frequency counters (`map.merge(word, 1, Integer::sum)`)**!',
    answerMarkdown: [
      '| Method | Runs Function When | If Function Returns `null` | Best Use Case |',
      '| --- | --- | --- | --- |',
      '| **`computeIfAbsent(k, fn)`** | Key **absent** | Does not insert | Lazy caching, `Map<K, List<V>>` |',
      '| **`computeIfPresent(k, fn)`** | Key **present** | **Removes** key | Conditional in-place update/delete |',
      '| **`compute(k, fn)`** | **Always** | **Removes** (or skips) | General atomic upsert/delete |',
      '| **`merge(k, v, remFn)`** | Only if key **already present** | **Removes** key | Frequency counters, sums, string concat |',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;

public class ChmAtomicMethodsDemo {
    public static void main(String[] args) {
        ConcurrentHashMap<String, Integer> scores = new ConcurrentHashMap<>();

        // 1. computeIfAbsent: insert ONLY if absent (returns existing or newly computed value!)
        scores.computeIfAbsent("alice", k -> 100);
        scores.computeIfAbsent("alice", k -> 999); // NOT called! Value stays 100!
        System.out.println("After computeIfAbsent:  " + scores); // {alice=100}

        // 2. computeIfPresent: update ONLY if present (bob skipped!)
        scores.computeIfPresent("alice", (k, oldVal) -> oldVal + 50);
        scores.computeIfPresent("bob",   (k, oldVal) -> oldVal + 50); // Ignored!
        System.out.println("After computeIfPresent: " + scores); // {alice=150}

        // 3. compute: always runs; returning null REMOVES the key atomically!
        scores.compute("bob",   (k, oldVal) -> (oldVal == null) ? 10 : oldVal + 10);
        scores.compute("alice", (k, oldVal) -> null); // Removes alice!
        System.out.println("After compute:          " + scores); // {bob=10}

        // 4. merge: insert 1 if absent, else combine with Integer::sum!
        scores.merge("bob", 5, Integer::sum);  // 10 + 5 = 15
        scores.merge("carol", 7, Integer::sum); // Absent -> inserts 7 directly!
        System.out.println("After merge:            " + scores); // {bob=15, carol=7}
    }
}
/*
Expected Output:
After computeIfAbsent:  {alice=100}
After computeIfPresent: {alice=150}
After compute:          {bob=10}
After merge:            {bob=15, carol=7}
*/`,
    rubric: [
      'Correctly explains all 4 methods including null removal behavior',
      'Shows realistic use cases (cache, counter/merge)',
    ],
  }),
  q({
    questionId: 'CON-CHM-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between putIfAbsent() and computeIfAbsent()?',
    hint: '**`putIfAbsent(k, value)`** **ALWAYS evaluates `value` *eagerly*** (even when the key already exists!) and returns the **previous value (`null` if newly inserted)**. **`computeIfAbsent(k, k -> ...)`** is **LAZY** (only runs the lambda when key is missing) and returns the **current (existing or new) value**!',
    mentalModel:
      'Two huge differences interviewers *always* test:\n1. **Eager vs Lazy:** `map.putIfAbsent(key, createExpensiveObject())` **wastes CPU and allocates the expensive object EVERY time**, even when `key` is already in the map! `map.computeIfAbsent(key, k -> createExpensiveObject())` **only runs the lambda when `key` is missing**!\n2. **Return value trap:**\n   - `putIfAbsent()` returns **`null`** when it *inserts* a new value (the *old* value).\n   - `computeIfAbsent()` returns the **new value** that is now in the map (never `null` unless the mapping function returned `null`).',
    answerMarkdown: [
      '| Feature | `putIfAbsent(k, val)` | `computeIfAbsent(k, fn)` |',
      '| --- | --- | --- |',
      '| **Evaluation** | **Eager** (always constructs `val`!) | **Lazy** (`fn` runs **only** if absent) |',
      '| **Return on insert** | **`null`** (previous value) | **Newly computed value** |',
      '| **Return if exists** | Existing value | Existing value |',
      '| **Atomicity** | Atomic insert | Atomic **compute + insert** (locks bucket!) |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class PutVsComputeIfAbsentDemo {
    static String expensiveBuild(String key) {
        System.out.println("  >> EXPENSIVE build ran for: " + key);
        return "VAL-" + key;
    }

    public static void main(String[] args) {
        ConcurrentHashMap<String, String> map = new ConcurrentHashMap<>();
        map.put("user-1", "CACHED-1");

        System.out.println("--- 1. putIfAbsent (EAGER: wastes expensiveBuild even on cache HIT!) ---");
        String r1 = map.putIfAbsent("user-1", expensiveBuild("user-1"));
        System.out.println("Returned: " + r1); // CACHED-1 (expensiveBuild STILL ran!)

        System.out.println("--- 2. computeIfAbsent (LAZY: skips lambda on cache HIT!) ---");
        String r2 = map.computeIfAbsent("user-1", PutVsComputeIfAbsentDemo::expensiveBuild);
        System.out.println("Returned: " + r2); // CACHED-1 (expensiveBuild did NOT run!)

        System.out.println("--- 3. Return value on NEW key ---");
        System.out.println("putIfAbsent(user-2):     " + map.putIfAbsent("user-2", "NEW-2")); // null!
        System.out.println("computeIfAbsent(user-3): " + map.computeIfAbsent("user-3", k -> "NEW-3")); // NEW-3!
    }
}
/*
Expected Output:
--- 1. putIfAbsent (EAGER: wastes expensiveBuild even on cache HIT!) ---
  >> EXPENSIVE build ran for: user-1
Returned: CACHED-1
--- 2. computeIfAbsent (LAZY: skips lambda on cache HIT!) ---
Returned: CACHED-1
--- 3. Return value on NEW key ---
putIfAbsent(user-2):     null
computeIfAbsent(user-3): NEW-3
*/`,
    rubric: [
      'Contrasts eager vs lazy evaluation',
      'Contrasts return values on insert (null vs newly computed value)',
    ],
  }),
  q({
    questionId: 'CON-CHM-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ConcurrentHashMap provide atomic operations for methods like replace(), remove(), and putIfAbsent()?',
    hint: 'Every single one executes **check + mutate inside ONE atomic step** — using **`CAS` for empty buckets** or **`synchronized (bucketHead)`** for occupied buckets — eliminating the **check-then-act race** between separate `get()` + `put()` calls!',
    mentalModel:
      'Think of why `if (map.get(k).equals(oldVal)) map.put(k, newVal)` is **broken** even on a `ConcurrentHashMap`: another thread can slip in **between `get()` and `put()`** and overwrite `k`! The `ConcurrentMap` methods (`replace(k, oldVal, newVal)`, `remove(k, expectedVal)`, `putIfAbsent(k, val)`) execute the **comparison AND update while holding the single bucket’s monitor lock** (or via CAS if empty) — making the entire transition **100% indivisible (atomic)**!',
    answerMarkdown: [
      '- **`putIfAbsent(k, v)`:** Checks absence + inserts in **one atomic step** (CAS if empty, `synchronized(head)` if occupied).',
      '- **`replace(k, oldVal, newVal)`:** Compare-and-replace **under the bucket lock** — only updates if current value equals `oldVal`.',
      '- **`remove(k, expectedVal)`:** Compare-and-remove **under the bucket lock** — only deletes if current value matches `expectedVal`.',
      '- Eliminates all **check-then-act (TOCTOU)** races without locking the entire map.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class AtomicCompareAndUpdateDemo {
    public static void main(String[] args) {
        ConcurrentHashMap<String, String> state = new ConcurrentHashMap<>();
        state.put("order-1", "NEW");

        // WITHOUT atomic replace: check-then-act race if 2 threads both read "NEW"!
        // if ("NEW".equals(state.get("order-1"))) state.put("order-1", "PAID"); // UNSAFE!

        // WITH atomic replace(key, expectedOld, newVal): EXACTLY ONE thread wins!
        boolean t1Won = state.replace("order-1", "NEW", "PAID");
        boolean t2Won = state.replace("order-1", "NEW", "CANCELLED"); // Sees "PAID" != "NEW" -> FALSE!

        System.out.println("t1 transition NEW->PAID:      " + t1Won); // true
        System.out.println("t2 transition NEW->CANCELLED: " + t2Won); // false
        System.out.println("Final state:                  " + state.get("order-1")); // PAID

        // Conditional atomic remove: only delete if still "CANCELLED"
        boolean removed = state.remove("order-1", "CANCELLED");
        System.out.println("Removed if CANCELLED?         " + removed); // false (still PAID!)
    }
}
/*
Expected Output:
t1 transition NEW->PAID:      true
t2 transition NEW->CANCELLED: false
Final state:                  PAID
Removed if CANCELLED?         false
*/`,
    rubric: [
      'Explains check+mutate executes atomically under bucket lock or CAS',
      'Contrasts against broken separate get()+put()/remove() check-then-act',
    ],
  }),
  q({
    questionId: 'CON-CHM-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why does ConcurrentHashMap not allow null keys or values?',
    hint: '**Ambiguity under concurrency!** With `HashMap`, you can call `get(k) == null` and then `containsKey(k)` to tell *"missing"* from *"mapped to `null`"*. In a **concurrent map**, another thread can **modify the key BETWEEN those two calls** — making disambiguation impossible!',
    mentalModel:
      'Quote **Doug Lea** himself in the interview — examiners *love* this explanation: in a single-threaded `HashMap`, if `map.get(key)` returns `null`, you can safely call `map.containsKey(key)` to check whether the key is absent or mapped to `null`. In **`ConcurrentHashMap`**, that two-step check is **broken by design** because another thread can insert or delete `key` **in between `get()` and `containsKey()`**! Disallowing `null` guarantees **`get(key) == null` unambiguously means “key is NOT present.”** (And `null` values internally also simplify lock-free atomic checks.)',
    answerMarkdown: [
      '- **`get(key)` returning `null` must be unambiguous** — it means *“key is absent”*, not *“key is mapped to `null`”*.',
      '- In a concurrent map, calling `containsKey(key)` after `get(key) == null` is a **race condition** (the map can change between the two calls!).',
      '- **Workaround:** Use **`Optional<V>`** or a dedicated sentinel constant (e.g., `NULL_SENTINEL`).',
    ].join('\n'),
    codeSnippet: `import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

public class ChmNoNullsDemo {
    public static void main(String[] args) {
        ConcurrentHashMap<String, String> raw = new ConcurrentHashMap<>();

        try { raw.put(null, "val"); }
        catch (NullPointerException e) { System.out.println("null key rejected: NPE!"); }

        try { raw.put("key", null); }
        catch (NullPointerException e) { System.out.println("null value rejected: NPE!"); }

        // Clean workaround for caching "negative lookups" (key exists, value is absent):
        ConcurrentHashMap<String, Optional<String>> cache = new ConcurrentHashMap<>();
        cache.put("missing-user-99", Optional.empty());

        Optional<String> entry = cache.get("missing-user-99");
        System.out.println("Found cached miss? " + (entry != null && entry.isEmpty())); // true!
    }
}
/*
Expected Output:
null key rejected: NPE!
null value rejected: NPE!
Found cached miss? true
*/`,
    rubric: [
      'Explains ambiguity between missing key vs null value under concurrency',
      'Explains get()+containsKey() race condition',
      'Mentions Optional<V> or sentinel workaround',
    ],
  }),
  q({
    questionId: 'CON-CHM-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Multiple threads simultaneously try to insert the same key with different values. How does ConcurrentHashMap handle this situation?',
    hint: 'With **`put(k, v)`**: **last writer wins** (both serialized on the bucket head lock, no corruption!). With **`putIfAbsent(k, v)`**: **first writer wins** (atomic insert; losers get the winner’s value back and do NOT overwrite)!',
    mentalModel:
      'Every thread hashes to the **same bucket**. `ConcurrentHashMap` serializes them on **that bucket’s head node monitor** (or races on CAS if empty) — so the map **never corrupts**, and the winning value depends on which method you called:\n- **`put(k, v)`:** **Last write wins** (overwrites earlier values cleanly).\n- **`putIfAbsent(k, v)`:** **First write wins** (atomic: returns `null` to the single winner, and returns the winner’s value to every loser!).\n- **`merge(k, v, combiner)`:** **Combines** all competing values atomically with zero lost updates!',
    answerMarkdown: [
      '- **`put(k, v)`:** Serialized on the bucket lock → **last writer wins** (previous value overwritten, no corruption).',
      '- **`putIfAbsent(k, v)`:** Atomic → **first writer wins** (winner gets `null`; losers receive the existing winning value).',
      '- **`merge(k, v, remFn)`:** Atomic → **combines** competing values instead of discarding them.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class CompetingSameKeyInsertDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, String> firstWins = new ConcurrentHashMap<>();
        CountDownLatch startGun = new CountDownLatch(1);
        CountDownLatch done = new CountDownLatch(4);
        ExecutorService pool = Executors.newFixedThreadPool(4);

        for (int t = 1; t <= 4; t++) {
            String value = "Thread-" + t;
            pool.execute(() -> {
                try {
                    startGun.await();
                    String prev = firstWins.putIfAbsent("leader", value);
                    if (prev == null) {
                        System.out.println(value + " WON leader election!");
                    } else {
                        System.out.println(value + " saw existing leader: " + prev);
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            });
        }
        startGun.countDown();
        done.await();
        pool.shutdown();
        System.out.println("Final leader: " + firstWins.get("leader"));
    }
}
/*
Expected Output (EXACTLY ONE winner guaranteed!):
Thread-2 WON leader election!
Thread-1 saw existing leader: Thread-2
Thread-3 saw existing leader: Thread-2
Thread-4 saw existing leader: Thread-2
Final leader: Thread-2
*/`,
    rubric: [
      'Contrasts put() (last writer wins), putIfAbsent() (first writer wins), and merge() (combine)',
    ],
  }),
  q({
    questionId: 'CON-CHM-013',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Multiple threads call computeIfAbsent() for the same key simultaneously. How does the map ensure atomic computation, and what precautions should you take inside the mapping function?',
    hint: '**Locks the bucket’s head node (`synchronized`)** (using a temporary `ReservationNode` if the bucket is empty!), so the **mapping function runs EXACTLY ONCE** for that key! **Precautions:** Keep it **short & pure** (NO slow I/O, NO recursive updates to the same map, NO blocking locks)!',
    mentalModel:
      'If 20 threads simultaneously call `cache.computeIfAbsent("key", k -> load())`:\n1. If bucket `i` is empty, `ConcurrentHashMap` places a temporary **`ReservationNode`** via CAS and acquires **`synchronized (reservationNode)`**.\n2. The **winning thread** runs `mappingFunction.apply(k)` **while holding the bucket’s `synchronized` monitor**; the other 19 threads wait.\n3. Once finished, the result is stored and all 19 threads return that **exact same computed value** — so **`apply()` runs only ONCE!**\n\n**3 critical precautions inside the lambda:**\n1. **Never update the same `ConcurrentHashMap`** inside `computeIfAbsent()` → throws **`IllegalStateException("Recursive update")`** or deadlocks!\n2. **Keep it fast & non-blocking** (no DB/HTTP calls — blocks every other key in the same bucket AND pins Java 21 virtual threads!).\n3. **Beware Java 8 contention regression:** Even if the key is **already present**, calling `computeIfAbsent()` is fast (lock-free lookup since Java 9 via `val = tabAt(...)` first!).',
    answerMarkdown: [
      '- **Atomicity:** Uses a temporary **`ReservationNode`** (if empty) + **`synchronized (head)`** so the mapping function runs **at most once** per absent key.',
      '- **Precaution 1 — No recursive map mutation:** Calling `put()`/`computeIfAbsent()` on the **same map** inside the lambda causes **`IllegalStateException("Recursive update")`** or **deadlock**.',
      '- **Precaution 2 — Fast & non-blocking only:** Slow HTTP/DB calls block the entire bucket (and pin carrier threads on Java 21 virtual threads!).',
      '- **Precaution 3 — Handle exceptions:** If the lambda throws, the entry is **not inserted** and the exception propagates.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ComputeIfAbsentAtomicityDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, String> cache = new ConcurrentHashMap<>();
        AtomicInteger computeCount = new AtomicInteger();

        CountDownLatch gun = new CountDownLatch(1);
        CountDownLatch done = new CountDownLatch(10);
        ExecutorService pool = Executors.newFixedThreadPool(10);

        for (int i = 0; i < 10; i++) {
            pool.execute(() -> {
                try {
                    gun.await();
                    // Mapping function runs EXACTLY ONCE across all 10 racing threads!
                    String val = cache.computeIfAbsent("config", k -> {
                        int n = computeCount.incrementAndGet();
                        return "computed-value-#" + n;
                    });
                    if (!val.equals("computed-value-#1")) throw new AssertionError(val);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            });
        }
        gun.countDown();
        done.await();
        pool.shutdown();
        System.out.println("Mapping function executions: " + computeCount.get()); // ALWAYS 1!

        // ANTI-PATTERN: recursive update throws IllegalStateException("Recursive update")!
        try {
            cache.computeIfAbsent("outer", k -> {
                cache.put("inner", "BOOM"); // NEVER mutate same map inside lambda!
                return "val";
            });
        } catch (IllegalStateException ex) {
            System.out.println("Recursive mutation caught: " + ex.getMessage());
        }
    }
}
/*
Expected Output:
Mapping function executions: 1
Recursive mutation caught: Recursive update
*/`,
    rubric: [
      'Explains ReservationNode + synchronized(head) ensures single execution',
      'Warns against recursive updates, slow blocking I/O, and virtual-thread pinning',
    ],
  }),
  q({
    questionId: 'CON-CHM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to maintain a shared frequency counter for thousands of keys updated by multiple threads. How would you use ConcurrentHashMap with atomic operations to implement it?',
    hint: 'Compare **2 great production idioms**: **(1) `map.merge(key, 1L, Long::sum)`** (cleanest 1-liner!) and **(2) `map.computeIfAbsent(key, k -> new LongAdder()).increment()`** (highest throughput under **extreme hot-key contention**!)!',
    mentalModel:
      'Never write `map.put(key, map.getOrDefault(key, 0) + 1)` — that’s a classic **lost-update race condition**! Instead, pick based on hot-key contention:\n- **Normal contention (most apps):** **`counts.merge(key, 1L, Long::sum)`** — ultra-clean, atomic, minimal memory.\n- **Extreme hot-key contention (e.g., millions of threads hitting `"HOME_PAGE"`):** **`counts.computeIfAbsent(key, k -> new LongAdder()).increment()`** — `computeIfAbsent` runs once per key, then every subsequent increment is **lock-free and striped across CPU cores** with zero bucket locking!',
    answerMarkdown: [
      '- **NEVER do `get()` + `put()`** — loses updates under concurrency.',
      '- **Option 1 (Cleanest):** **`counts.merge(key, 1L, Long::sum)`** — atomic, concise, low memory.',
      '- **Option 2 (Maximum throughput on hot keys):** **`counts.computeIfAbsent(key, k -> new LongAdder()).increment()`** — lock-free striped updates after initial key insertion.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.LongAdder;

public class ConcurrentFrequencyCounterDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentHashMap<String, Long> mergeCounts = new ConcurrentHashMap<>();
        ConcurrentHashMap<String, LongAdder> adderCounts = new ConcurrentHashMap<>();

        int threads = 8, incrementsPerThread = 10_000;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch done = new CountDownLatch(threads);

        for (int t = 0; t < threads; t++) {
            pool.execute(() -> {
                try {
                    for (int i = 0; i < incrementsPerThread; i++) {
                        String hotKey = "endpoint:/api/orders";
                        // Idiom 1: clean atomic merge
                        mergeCounts.merge(hotKey, 1L, Long::sum);
                        // Idiom 2: ultra-fast striped LongAdder (no bucket lock after first insert!)
                        adderCounts.computeIfAbsent(hotKey, k -> new LongAdder()).increment();
                    }
                } finally {
                    done.countDown();
                }
            });
        }

        done.await();
        pool.shutdown();
        System.out.println("merge() total:     " + mergeCounts.get("endpoint:/api/orders"));        // 80000
        System.out.println("LongAdder total:   " + adderCounts.get("endpoint:/api/orders").sum());  // 80000
    }
}
/*
Expected Output:
merge() total:     80000
LongAdder total:   80000
*/`,
    rubric: [
      'Rejects get()+put() race condition',
      'Shows merge(key, 1L, Long::sum) AND computeIfAbsent(..., LongAdder::new).increment()',
    ],
  }),
  q({
    questionId: 'CON-CHM-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application performs frequent reads but occasional writes across multiple threads. Why might ConcurrentHashMap be a suitable choice, and what consistency guarantees does it provide during iteration?',
    hint: '**`get()` is 100% lock-free** (pure `volatile` reads = scales linearly with CPU cores!), and iterators are **weakly consistent** (never throw `ConcurrentModificationException`, guaranteed to see entries present at iterator creation, *may or may not* reflect concurrent updates)!',
    mentalModel:
      'For read-heavy caches/lookups, `ConcurrentHashMap` is virtually unbeatable:\n- **Read performance:** Zero locking, zero CAS, zero contention — 100 reader threads run at full `HashMap`-like speed simultaneously!\n- **Iteration guarantees (weakly consistent):**\n  1. **Never throws `ConcurrentModificationException`** even if writers mutate or resize the map mid-loop.\n  2. Reflects the map state at or after iterator creation.\n  3. Guarantees you **never see the same key twice** during traversal — though concurrent inserts/deletes made after iteration starts **may or may not** appear.',
    answerMarkdown: [
      '- **Why suitable:** `get()` / `containsKey()` are **completely lock-free** (`volatile` reads), so concurrent readers never block each other or writers.',
      '- **Weakly consistent iterator guarantees:**',
      '  - **Never throws `ConcurrentModificationException`**.',
      '  - Reflects elements present when the iterator was created.',
      '  - May (but is not guaranteed to) reflect concurrent modifications made during traversal.',
      '  - Traverses each live element at most once.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;

public class WeaklyConsistentIteratorDemo {
    public static void main(String[] args) {
        ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();
        map.put("A", 1);
        map.put("B", 2);
        map.put("C", 3);

        // Mutating ConcurrentHashMap while iterating: SAFE! Never throws CME!
        for (Map.Entry<String, Integer> entry : map.entrySet()) {
            System.out.println("Visiting: " + entry.getKey() + "=" + entry.getValue());
            if ("A".equals(entry.getKey())) {
                map.put("D", 4);    // May or may not appear later in this same loop!
                map.remove("C");    // If not yet visited, C will be skipped!
            }
        }
        System.out.println("Final map: " + map);
    }
}
/*
Expected Output (NO ConcurrentModificationException; D may or may not print during loop):
Visiting: A=1
Visiting: B=2
Final map: {A=1, B=2, D=4}
*/`,
    rubric: [
      'Explains lock-free volatile reads scale across cores',
      'Accurately defines weakly consistent iterator guarantees',
    ],
  }),
  q({
    questionId: 'CON-CHM-016',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to update two different keys atomically as part of one business operation. Can ConcurrentHashMap guarantee this? How would you design a thread-safe solution?',
    hint: '**NO!** `ConcurrentHashMap` only guarantees atomicity for **single-key operations**! For **two keys** (like a **bank transfer `from → to`**), use **ordered per-account locks (`accountId` sort order to prevent deadlock!)**, a **global lock**, or **DB transactions / optimistic versioning**!',
    mentalModel:
      'Huge senior interview distinction: **thread-safe map ≠ atomic multi-key transaction!** If you debit `accounts.compute("A", ...)` and then credit `accounts.compute("B", ...)`, another thread can read the map **in between** and see missing money (`total = $900` instead of `$1000`)!\n\n**Clean deadlock-free fix:** Lock **both account objects** (or per-key `ReentrantLock`s) in a **consistent global order** (e.g., `idA < idB`), perform both updates atomically, and release in `finally`! (And in real distributed backends, enforce atomicity in the **database transaction** with `SELECT ... FOR UPDATE` or optimistic `@Version`.)',
    answerMarkdown: [
      '- **No.** `ConcurrentHashMap` guarantees atomicity **only per individual key** — multi-key compound updates are **NOT atomic**.',
      '- **Fix 1 — Ordered per-key locks (best in-memory):** Associate a `ReentrantLock` with each account/key and **always lock in ascending key order** (prevents AB/BA deadlock!).',
      '- **Fix 2 — Single coarse lock:** Simple `synchronized` / `ReentrantLock` guarding the transfer method (if contention is low).',
      '- **Fix 3 — Real production persistence:** Use a **DB transaction** (with ordered row locks or optimistic `@Version`).',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantLock;

public class AtomicTwoKeyTransferDemo {
    static class Account {
        final String id;
        final ReentrantLock lock = new ReentrantLock();
        long balance;
        Account(String id, long balance) { this.id = id; this.balance = balance; }
    }

    private final ConcurrentHashMap<String, Account> accounts = new ConcurrentHashMap<>();

    public void transfer(String fromId, String toId, long amount) {
        if (fromId.equals(toId)) return;
        Account from = accounts.get(fromId);
        Account to   = accounts.get(toId);

        // Lock in STRICT alphabetical order to PREVENT AB/BA deadlock!
        Account first  = from.id.compareTo(to.id) < 0 ? from : to;
        Account second = first == from ? to : from;

        first.lock.lock();
        try {
            second.lock.lock();
            try {
                if (from.balance < amount) {
                    throw new IllegalStateException("Insufficient funds in " + fromId);
                }
                from.balance -= amount; // Both updates happen atomically together!
                to.balance   += amount;
            } finally {
                second.lock.unlock();
            }
        } finally {
            first.lock.unlock();
        }
    }

    public static void main(String[] args) {
        AtomicTwoKeyTransferDemo bank = new AtomicTwoKeyTransferDemo();
        bank.accounts.put("A", new Account("A", 1000));
        bank.accounts.put("B", new Account("B", 500));
        bank.transfer("A", "B", 200);
        System.out.printf("A=%d, B=%d, total=%d%n",
            bank.accounts.get("A").balance,
            bank.accounts.get("B").balance,
            bank.accounts.get("A").balance + bank.accounts.get("B").balance);
    }
}
/*
Expected Output (invariant total=1500 preserved, ZERO deadlock!):
A=800, B=700, total=1500
*/`,
    rubric: [
      'States ConcurrentHashMap is atomic only per single key',
      'Shows ordered per-key lock acquisition preventing AB/BA deadlock',
      'Mentions database transaction alternative for real services',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-CHM-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In Java 8+ ConcurrentHashMap, when does a bucket’s linked list convert into a Red-Black Tree (TreeBin)?',
    hint: 'BOTH thresholds must be satisfied — not just `8`!',
    mentalModel:
      'A bucket converts to a **`TreeBin` (Red-Black Tree)** when its node count reaches **≥ 8 (`TREEIFY_THRESHOLD`) AND `table.length >= 64` (`MIN_TREEIFY_CAPACITY`)**. If `table.length < 64`, it resizes instead!',
    answerMarkdown: 'When bucket size is **≥ 8 AND table capacity is ≥ 64**.',
    codeSnippet: `// BOTH conditions must hold before a bucket becomes a TreeBin (Red-Black Tree):
//   1. Bucket node count  >= TREEIFY_THRESHOLD    (8)
//   2. Backing table size >= MIN_TREEIFY_CAPACITY (64)

// Example:
//   table.length == 16, bucket hits 8 nodes -> RESIZES table (16 -> 32)!
//   table.length == 32, bucket hits 8 nodes -> RESIZES table (32 -> 64)!
//   table.length == 64, bucket hits 8 nodes -> NOW converts bucket to TreeBin!

// Untreeifies back to a linked list when bucket shrinks to <= UNTREEIFY_THRESHOLD (6).
// Gap between 6 and 8 (hysteresis) prevents constant list <-> tree thrashing!`,
    options: [
      { id: 'A', text: 'As soon as a bucket reaches 4 nodes' },
      { id: 'B', text: 'When a bucket reaches >= 8 nodes regardless of table size' },
      { id: 'C', text: 'When a bucket reaches >= 8 nodes AND table capacity >= 64' },
      { id: 'D', text: 'When the total map size exceeds 64 entries' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows both treeify thresholds (8 and 64)'],
    tags: ['Concurrency', 'ConcurrentHashMap', 'MCQ'],
  }),
  q({
    questionId: 'CON-CHM-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the cleanest, atomic one-liner to increment a word count in a ConcurrentHashMap<String, Integer>?',
    hint: 'Avoid `getOrDefault()` + `put()`!',
    mentalModel:
      '**`map.merge(word, 1, Integer::sum)`** atomically inserts `1` if absent or adds `1` to the existing value under the bucket lock — zero lost updates!',
    answerMarkdown: '**`map.merge(word, 1, Integer::sum)`** performs an atomic read-modify-write increment.',
    codeSnippet: `ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();

// WITHOUT atomicity (BROKEN — lost updates under concurrent threads!):
// counts.put(word, counts.getOrDefault(word, 0) + 1);

// WITH merge() (ATOMIC — runs under bucket lock, zero lost updates!):
counts.merge("java", 1, Integer::sum); // Absent -> inserts 1
counts.merge("java", 1, Integer::sum); // Present -> 1 + 1 = 2
counts.merge("java", 3, Integer::sum); // Present -> 2 + 3 = 5

System.out.println("java count = " + counts.get("java")); // 5
// Bonus: for ultra-hot counters across 64 cores, store LongAdder values:
// counts.computeIfAbsent(word, k -> new LongAdder()).increment();`,
    options: [
      { id: 'A', text: 'map.put(word, map.getOrDefault(word, 0) + 1)' },
      { id: 'B', text: 'map.merge(word, 1, Integer::sum)' },
      { id: 'C', text: 'if (!map.containsKey(word)) map.put(word, 1)' },
      { id: 'D', text: 'map.putIfAbsent(word, map.get(word) + 1)' },
    ],
    correctAnswers: ['B'],
    rubric: ['Identifies merge() as atomic counter update'],
    tags: ['Concurrency', 'ConcurrentHashMap', 'MCQ'],
  }),
  q({
    questionId: 'CON-CHM-019',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What can happen if you call map.put("otherKey", val) on the SAME ConcurrentHashMap inside map.computeIfAbsent("key", ...)?',
    hint: 'Your lambda is already holding the bucket’s `synchronized` monitor!',
    mentalModel:
      'Recursive updates to the **same `ConcurrentHashMap`** inside `computeIfAbsent()` throw **`IllegalStateException("Recursive update")`** (same bucket) or risk **deadlock** (different bucket)!',
    answerMarkdown: 'It may throw **`IllegalStateException("Recursive update")`** or **deadlock**.',
    codeSnippet: `ConcurrentHashMap<String, String> map = new ConcurrentHashMap<>();

// WRONG: mutating the SAME ConcurrentHashMap inside computeIfAbsent():
// Thread holds synchronized monitor on "k1"'s bucket while lambda runs!
try {
    map.computeIfAbsent("k1", k -> {
        map.put("k2", "bad"); // IllegalStateException("Recursive update") OR deadlock!
        return "val";
    });
} catch (IllegalStateException ex) {
    System.out.println("Caught: " + ex.getMessage()); // "Recursive update"
}

// RIGHT: perform any secondary map mutations OUTSIDE the computeIfAbsent() lambda!`,
    options: [
      { id: 'A', text: 'It is explicitly guaranteed safe and lock-free' },
      { id: 'B', text: 'It may throw IllegalStateException("Recursive update") or deadlock' },
      { id: 'C', text: 'It silently skips the inner put()' },
      { id: 'D', text: 'It converts the map into a HashMap' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows recursive mutation inside computeIfAbsent is illegal/deadlock-prone'],
    tags: ['Concurrency', 'ConcurrentHashMap', 'MCQ'],
  }),
  q({
    questionId: 'CON-CHM-020',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does map.putIfAbsent("k", "NEW") return when "k" is NOT currently in the ConcurrentHashMap?',
    hint: 'Contrast `putIfAbsent()` vs `computeIfAbsent()` return values on insert!',
    mentalModel:
      'Like `Map.put()`, **`putIfAbsent()` returns the *previous* value** — which is **`null`** when the key was absent! (`computeIfAbsent()` returns `"NEW"`.)',
    answerMarkdown: '`putIfAbsent()` returns **`null`** (the previous value) when inserting a brand-new key.',
    codeSnippet: `ConcurrentHashMap<String, String> map = new ConcurrentHashMap<>();

// 1. putIfAbsent(key, val): EAGER evaluation; returns PREVIOUS value!
String r1 = map.putIfAbsent("k1", "NEW"); // Absent -> inserts "NEW", returns NULL!
String r2 = map.putIfAbsent("k1", "ALT"); // Present -> keeps "NEW", returns "NEW"!

// 2. computeIfAbsent(key, fn): LAZY evaluation; returns CURRENT (new or existing) value!
String r3 = map.computeIfAbsent("k2", k -> "V2"); // Absent -> inserts "V2", returns "V2"!
String r4 = map.computeIfAbsent("k2", k -> "XX"); // Present -> lambda NOT run, returns "V2"!

System.out.printf("r1=%s, r2=%s, r3=%s, r4=%s%n", r1, r2, r3, r4);
// Output: r1=null, r2=NEW, r3=V2, r4=V2`,
    options: [
      { id: 'A', text: '"NEW"' },
      { id: 'B', text: 'true' },
      { id: 'C', text: 'null' },
      { id: 'D', text: 'Optional.of("NEW")' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows putIfAbsent returns null on fresh insert'],
    tags: ['Concurrency', 'ConcurrentHashMap', 'MCQ'],
  }),
];
