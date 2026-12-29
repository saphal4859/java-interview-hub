import type { Question } from '../types.js';

const TS = '2026-12-29T08:00:00.000Z';
const BATCH = 'CJ-CHM-19';
const CONCEPT = 'core-java.collections.concurrenthashmap';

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
    groupName: 'Collections',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['ConcurrentHashMap', 'Concurrency', 'Collections'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CONCURRENT_HASHMAP_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-CHM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `ConcurrentHashMap` in Java, and why do we use it?',
    hint: 'High-concurrency `Map` in `java.util.concurrent` offering **lock-free reads**, **CAS + per-bucket locking**, **no CME**, and **atomic compound ops**!',
    mentalModel:
      '`ConcurrentHashMap` (in `java.util.concurrent`) is Java’s **high-performance, thread-safe replacement for `HashMap` and `Hashtable`** when multiple threads read and write a shared map at the same time. Raw `HashMap` corrupts data or throws `ConcurrentModificationException` under concurrent writes, while `Hashtable` / `Collections.synchronizedMap()` lock the *entire map* on every single call — creating a brutal bottleneck where threads line up single-file. `ConcurrentHashMap` solves both: **reads are 100% lock-free**, **writes lock only a single colliding bucket** (or use lock-free **CAS** for empty buckets!), iterators **never throw `ConcurrentModificationException`**, and methods like `computeIfAbsent()` and `merge()` execute atomically!',
    answerMarkdown: [
      '- **Why `HashMap` fails:** Race conditions, lost updates, corrupted buckets, stale visibility, CME.',
      '- **Why `Hashtable` / `synchronizedMap` fail at scale:** Single global lock serializes *all* reads and writes.',
      '- **How `ConcurrentHashMap` wins:**',
      '  - **Lock-free reads** (`volatile` `val` & `next` fields).',
      '  - **CAS** for empty-bucket inserts + **per-bucket `synchronized`** for collisions (Java 8+).',
      '  - **Weakly consistent iterators** (never throw `ConcurrentModificationException`).',
      '  - Built-in atomic compound operations (`putIfAbsent`, `merge`, `computeIfAbsent`).',
    ].join('\n'),
    codeSnippet: `// Typical Spring Boot / backend cache & rate-limiter use case:
ConcurrentHashMap<String, AtomicInteger> requestCounts = new ConcurrentHashMap<>();

boolean allowRequest(String clientId, int maxPerWindow) {
    // Atomic lazy creation: even if 500 threads hit the SAME new clientId at once,
    // only ONE AtomicInteger is created and shared by all threads!
    AtomicInteger counter = requestCounts.computeIfAbsent(clientId, id -> new AtomicInteger(0));
    int current = counter.incrementAndGet();
    return current <= maxPerWindow;
}

// Trace:
//   Thread A & B call allowRequest("client-1", 5) simultaneously
//   -> Both get the SAME AtomicInteger instance
//   -> Thread A gets 1 (true), Thread B gets 2 (true)`,
    rubric: ['Explains thread-safety + scalability vs HashMap/Hashtable', 'Mentions lock-free reads, per-bucket locking, atomic methods'],
    tags: ['ConcurrentHashMap', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-CHM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How is `ConcurrentHashMap` different from `HashMap`?',
    hint: 'Compare **thread-safety, locking, `null` support, iterator type, atomic ops, and single-threaded speed**.',
    mentalModel:
      'I contrast them across six sharp points: **`HashMap`** is unsynchronized (single-thread / read-only after init), slightly faster with zero volatile/CAS overhead, allows **1 `null` key and many `null` values**, and uses a **fail-fast iterator** that throws `ConcurrentModificationException`. **`ConcurrentHashMap`** is fully thread-safe using **lock-free reads + CAS + per-bucket `synchronized`**, **forbids both `null` keys and `null` values**, uses a **weakly consistent iterator** (never throws CME), and guarantees atomic execution of `compute()`, `merge()`, and `putIfAbsent()`.',
    answerMarkdown: [
      '| Aspect | `HashMap` | `ConcurrentHashMap` (Java 8+) |',
      '| :--- | :--- | :--- |',
      '| **Thread-safe?** | **No** | **Yes** |',
      '| **Concurrency mechanism** | None | Lock-free reads + **CAS** + **per-bucket `synchronized`** |',
      '| **`null` key / value?** | 1 `null` key, many `null` values | **No `null` keys or values** (`NPE`) |',
      '| **Iterator** | **Fail-fast** (throws CME) | **Weakly consistent** (never throws CME) |',
      '| **Atomic helpers** | Non-atomic | `putIfAbsent`, `computeIfAbsent`, `merge` are atomic |',
      '| **Best use case** | Single thread or read-only snapshot | Shared mutable map across threads |',
    ].join('\n'),
    codeSnippet: `// HashMap: allows 1 null key + multiple null values (single-threaded only!)
Map<String, Integer> hm = new HashMap<>();
hm.put(null, 1);
hm.put("a", null);
System.out.println("HashMap: " + hm); // {null=1, a=null}

// ConcurrentHashMap: forbids null keys AND null values (throws NPE!)
ConcurrentHashMap<String, Integer> chm = new ConcurrentHashMap<>();
// chm.put(null, 1);  // Throws NullPointerException!
// chm.put("a", null);// Throws NullPointerException!

// Atomic thread-safe counter update with zero external locking:
chm.merge("hits", 1, Integer::sum); // Absent -> inserts 1
chm.merge("hits", 1, Integer::sum); // Present -> atomically updates 1 -> 2!
System.out.println("CHM hits: " + chm.get("hits")); // 2`,
    rubric: ['Compares thread-safety, nulls, iterator behavior, locking, and atomic helpers'],
    tags: ['ConcurrentHashMap', 'HashMap', 'Comparison'],
  }),
  q({
    questionId: 'CJ-CHM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How is `ConcurrentHashMap` different from `Hashtable`?',
    hint: '**Lock-free reads + per-bucket lock** vs **whole-table `synchronized` lock** + legacy `Enumeration` vs weakly consistent `Iterator`.',
    mentalModel:
      '`Hashtable` is Java 1.0’s **legacy, whole-table locked** map: every `get()`, `put()`, and `remove()` acquires a single mutex on the *entire* table, blocking even two readers from running simultaneously! **`ConcurrentHashMap`** gives **orders of magnitude higher throughput** under multi-core contention: reads don’t lock at all, empty-bucket writes use CAS, and colliding writes lock **only that single bucket’s head node**. Also, `Hashtable`’s `Iterator` is **fail-fast**, whereas `ConcurrentHashMap`’s is **weakly consistent** — and `Hashtable` lacks modern atomic helpers like `computeIfAbsent()`.',
    answerMarkdown: [
      '| Aspect | `Hashtable` (Legacy) | `ConcurrentHashMap` (Java 8+) |',
      '| :--- | :--- | :--- |',
      '| **Read locking** | Acquires full-table mutex! | **100% Lock-free** (`volatile` reads) |',
      '| **Write locking** | Locks **entire table** | **CAS** (empty bucket) or **per-bucket `synchronized`** |',
      '| **Parallel throughput** | Poor under contention | **Very high** |',
      '| **Iterator** | Fail-fast (+ legacy `Enumeration`) | **Weakly consistent** (no CME) |',
      '| **`null` key / value?** | No (`NPE`) | No (`NPE`) |',
      '| **Use in new code?** | **Never** (obsolete) | **Yes — standard choice** |',
    ].join('\n'),
    codeSnippet: `// WITHOUT ConcurrentHashMap: Hashtable puts ONE global mutex on the entire table!
// Even 50 reader threads block each other while waiting for one writer!
// Map<String, String> legacy = new Hashtable<>();

// WITH ConcurrentHashMap: reads are 100% LOCK-FREE; writes lock ONLY 1 bucket!
ConcurrentHashMap<String, String> sessions = new ConcurrentHashMap<>();
sessions.put("session-1", "Asha");        // Empty bucket -> lock-free CAS!
String user = sessions.get("session-1");  // Volatile read -> ZERO locks!
System.out.println("User: " + user);      // User: Asha

// Plus modern atomic helpers that Hashtable lacks:
sessions.computeIfAbsent("session-2", k -> "Guest");`,
    rubric: ['Contrasts whole-table lock vs lock-free reads + per-bucket lock', 'Marks Hashtable obsolete'],
    tags: ['ConcurrentHashMap', 'Hashtable', 'Comparison'],
  }),
  q({
    questionId: 'CJ-CHM-004',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'How does `ConcurrentHashMap` work internally in Java 8?',
    hint: 'Cover **`volatile Node[] table`**, **spread hash (`& 0x7fffffff`)**, **CAS for empty bucket**, **`synchronized (f)` on bucket head node**, **Red-Black Tree (`TreeBin`)**, **`sizeCtl`**, and **cooperative resizing (`ForwardingNode`)**!',
    mentalModel:
      'In Java 8, Doug Lea completely rewrote `ConcurrentHashMap` — throwing out Java 7’s `Segment[]` array and building directly on a **`volatile Node<K, V>[] table`** (just like `HashMap`!). Walk through `put(k, v)` step-by-step: **(1)** Reject `null` key/value with `NPE`. **(2)** Spread hash with **`(h ^ (h >>> 16)) & 0x7fffffff`** (clearing the sign bit so negative hashes stay reserved for special nodes like `MOVED = -1` and `TREEBIN = -2`!). **(3)** If the table isn’t initialized yet, initialize lazily using **`CAS` on `sizeCtl`**. **(4)** If the target bucket is **empty (`null`)**, insert the new `Node` using **lock-free `CAS` (`casTabAt`)**! **(5)** If the bucket holds a **`ForwardingNode` (`hash == MOVED`)**, this thread **pitches in to help resize**! **(6)** Otherwise, acquire **`synchronized (firstNode)`** on **just that single bucket’s head node**, traverse the linked list or **`TreeBin` (Red-Black Tree)**, update or append! **(7)** Increment size using a striped **`CounterCell[]`** (like `LongAdder`) to avoid single-counter contention!',
    answerMarkdown: [
      '1. **Core array:** `transient volatile Node<K, V>[] table;` (`Node.val` and `Node.next` are `volatile` → lock-free reads!).',
      '2. **Hash spreading:** `(h ^ (h >>> 16)) & 0x7fffffff` (non-negative; negative hashes mark special nodes: `MOVED = -1`, `TREEBIN = -2`).',
      '3. **Empty bucket:** Lock-free **`CAS`** (`casTabAt`) — zero locking!',
      '4. **Occupied bucket:** **`synchronized (bucketHead)`** — locks *only* that bucket (never the whole map).',
      '5. **Collision treeification:** Bucket size ≥ `8` & capacity ≥ `64` → **`TreeBin`** (Red-Black Tree, `O(log n)`).',
      '6. **Cooperative resize:** When resizing, threads hitting a `ForwardingNode` (`hash == -1`) **help migrate buckets in parallel**!',
      '7. **Scalable `size()`:** Uses **`baseCount` + striped `CounterCell[]`** (same idea as `LongAdder`).',
    ].join('\n'),
    codeSnippet: `// Exact Java 8+ spread formula (clears sign bit so hash is always >= 0):
// Negative hashes are reserved for special nodes: MOVED(-1), TREEBIN(-2), RESERVED(-3)
static final int HASH_BITS = 0x7fffffff;
static final int spread(int h) {
    return (h ^ (h >>> 16)) & HASH_BITS;
}

// Simplified putVal() decision tree inside OpenJDK 8+ ConcurrentHashMap:
// 1. table == null?                -> initTable() using CAS on sizeCtl
// 2. target bucket is empty?       -> casTabAt(tab, i, null, newNode)  // LOCK-FREE CAS!
// 3. head.hash == MOVED (-1)?      -> helpTransfer(tab, head)          // HELP RESIZE!
// 4. otherwise (collision/update): -> synchronized (head) {
//                                         walk linked list OR TreeBin (Red-Black Tree)
//                                         update existing value or append at tail
//                                     }                                // 1 BUCKET LOCK ONLY!
// 5. addCount() using baseCount + striped CounterCell[] (like LongAdder)!`,
    rubric: ['Volatile Node fields', 'CAS empty bucket + synchronized head node', 'Special hashes (MOVED/TREEBIN) & cooperative resize', 'Striped CounterCell size'],
    tags: ['ConcurrentHashMap', 'Internals', 'Java8'],
  }),
  q({
    questionId: 'CJ-CHM-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of CAS (Compare-And-Swap) in `ConcurrentHashMap`?',
    hint: 'Atomic CPU instruction (`Unsafe` / `VarHandle`): **expected == current ? swap to new : retry** — used for **empty-bucket inserts, table init (`sizeCtl`), and `baseCount`**!',
    mentalModel:
      '**CAS (Compare-And-Swap)** is a hardware-level atomic CPU instruction (*“if memory location `X` still equals expected value `E`, atomically replace it with new value `N`; otherwise tell me it failed so I can retry”*) — requiring **zero OS mutex locks or thread parking**! In Java 8+ `ConcurrentHashMap`, CAS powers the hottest lock-free paths: **(1) inserting into an empty bucket** (`casTabAt(tab, i, null, newNode)`), **(2) initializing the table** and claiming resize strides via **`sizeCtl`**, **(3) updating `baseCount` / `CounterCell`** when tracking `size()`, and **(4) reading buckets cleanly** via volatile array semantics (`tabAt`). If two threads CAS the same empty bucket simultaneously, **exactly one wins** lock-free, and the loser simply retries its loop and falls into the bucket’s `synchronized` block!',
    answerMarkdown: [
      '- **What CAS does:** Atomically executes `if (mem == expected) { mem = newVal; return true; } else return false;` in a single CPU instruction (`CMPXCHG` on x86).',
      '- **Where `ConcurrentHashMap` uses CAS:**',
      '  1. **Empty-bucket insert:** `casTabAt(tab, i, null, new Node(...))` — skips `synchronized` completely!',
      '  2. **Lazy table initialization:** Coordinating which thread creates `table[]` using `sizeCtl`.',
      '  3. **Resizing coordination:** Claiming transfer bucket ranges across threads.',
      '  4. **Size counting:** Updating `baseCount` (spills to `CounterCell[]` under contention).',
    ].join('\n'),
    codeSnippet: `// Concept of CAS inside putVal() loop (optimistic lock-free insert):
for (Node<K, V>[] tab = table;;) {
    Node<K, V> f;
    if ((f = tabAt(tab, i)) == null) {
        // Atomic CPU instruction: write newNode ONLY if bucket[i] is still null!
        if (casTabAt(tab, i, null, new Node<>(hash, key, value))) {
            break; // Won the race lock-free — done!
        }
        // Lost the race (another thread inserted first) -> loop retries & locks bucket!
    }
}`,
    rubric: ['Explains atomic expected/new CAS semantics', 'Lists empty bucket insert, sizeCtl init, resize, and counter usage'],
    tags: ['ConcurrentHashMap', 'CAS', 'Internals'],
  }),
  q({
    questionId: 'CJ-CHM-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `ConcurrentHashMap` handle concurrent read and write operations?',
    hint: '**Reads (`get()`) never lock** thanks to `volatile` `table`, `Node.val`, and `Node.next`; **writes lock only 1 bucket** (or use CAS) — establishing a Java Memory Model **happens-before** edge!',
    mentalModel:
      'This is the beauty of `ConcurrentHashMap`’s Java Memory Model design: **concurrent reads and writes almost never block each other!** **`get(key)` does ZERO locking** — it reads the `volatile` `table[]` reference via `tabAt()`, walks the chain following **`volatile Node.next`**, and returns **`volatile Node.val`**. Because Java’s Memory Model guarantees a **happens-before** edge between a write to a `volatile` field and a subsequent read of that field, a reader *never* sees a half-constructed `Node` or stale value! Meanwhile, **writes** to *different* buckets run completely in **parallel** (each acquires `synchronized` on its own bucket head or uses CAS on an empty slot), so readers never wait on writers *and* writers in different buckets never wait on each other.',
    answerMarkdown: [
      '- **Concurrent Reads (`get`, `containsKey`):** **100% lock-free.** Uses `volatile` reads (`tabAt`, `Node.val`, `Node.next`) for fresh memory visibility.',
      '- **Concurrent Writes to DIFFERENT buckets:** Run in **full parallel** (separate bucket monitors or CAS).',
      '- **Concurrent Writes to the SAME bucket:** Serialized cleanly by `synchronized (bucketHead)`.',
      '- **Read + Write on the SAME key:** Never blocks! Read returns either the clean *previous* value or the clean *new* value (never corrupt/partial state).',
      '- **Resize during Read:** Readers follow `ForwardingNode.nextTable` seamlessly without stopping!',
    ].join('\n'),
    codeSnippet: `// Node fields make lock-free reads safe under the Java Memory Model (JMM):
static class Node<K, V> {
    final int hash;           // Immutable after creation
    final K key;              // Immutable after creation
    volatile V val;           // Write to val happens-before any subsequent read!
    volatile Node<K, V> next; // Safe lock-free traversal while tail appends happen!
}

// Trace when Thread 1 writes & Thread 2 reads at the exact same moment:
// - Thread 2 calls get(k): acquires ZERO locks!
// - Thread 2 reads volatile table[] -> reads volatile Node.next -> reads volatile Node.val
// - Result: Thread 2 ALWAYS sees either clean old value OR clean new value (never torn)!`,
    rubric: ['Lock-free volatile reads (happens-before)', 'Parallel writes across different buckets', 'ForwardingNode during resize'],
    tags: ['ConcurrentHashMap', 'JMM', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-CHM-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why does `ConcurrentHashMap` not allow `null` keys or values?',
    hint: '**Ambiguity under concurrency!** If `get(k)` returns `null`, calling `containsKey(k)` afterward can **race with another thread** — unlike single-threaded `HashMap`!',
    mentalModel:
      'In single-threaded `HashMap`, if `map.get(key)` returns `null`, you can safely ask `map.containsKey(key)` to find out whether the key was **missing** or **explicitly mapped to `null`**. In **`ConcurrentHashMap`**, that two-step check is **broken by design**: between your `get(key)` and your `containsKey(key)`, **another thread can insert or delete `key`!** So Doug Lea banned both `null` keys and `null` values outright — guaranteeing that `map.get(key) == null` **unambiguously means “key was absent”** (and freeing `null` internally as a clean sentinel for empty slots!). If you genuinely need to represent “present with no value,” store `Optional.empty()` or a sentinel constant instead.',
    answerMarkdown: [
      '- **Core reason (ambiguity):** `get(k) == null` cannot be disambiguated via `containsKey(k)` in multithreaded code because another thread may modify `k` between the two calls.',
      '- **Internal clarity:** `null` values are prohibited so internal CAS checks (`tabAt == null`) and `putIfAbsent()` return values stay unambiguous.',
      '- **Workaround if needed:** Store **`Optional.ofNullable(value)`** or a custom sentinel constant (e.g., `static final Object NONE = new Object()`).',
    ].join('\n'),
    codeSnippet: `// Problem: raw ConcurrentHashMap rejects null values (to avoid get() vs containsKey() race)
ConcurrentHashMap<String, Optional<String>> cache = new ConcurrentHashMap<>();

// Pattern: wrap nullable DB results in Optional so "cached null" is distinct from "absent"!
cache.put("user:missing", Optional.empty()); // Present in cache -> means user doesn't exist!
cache.put("user:101", Optional.of("Asha"));  // Present in cache -> means user is "Asha"

Optional<String> result = cache.get("user:missing");
if (result == null) {
    System.out.println("Cache MISS — query DB now");
} else if (result.isEmpty()) {
    System.out.println("Cache HIT (negative lookup) — skip DB!");
} else {
    System.out.println("Cache HIT: " + result.get());
}`,
    rubric: ['Explains get()/containsKey() race ambiguity', 'Shows Optional or sentinel workaround'],
    tags: ['ConcurrentHashMap', 'NullHandling', 'Design'],
  }),
  q({
    questionId: 'CJ-CHM-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `ConcurrentHashMap` handle hash collisions?',
    hint: '**`synchronized` on bucket head node** + **linked list** → **`TreeBin` (Red-Black Tree)** when bucket size ≥ `8` and capacity ≥ `64` (with `ReadWrite`-style lock inside `TreeBin` so readers stay fast!).',
    mentalModel:
      'Just like Java 8 `HashMap`, colliding keys share a bucket via a **linked list** (appended at the tail) and upgrade to a **Red-Black Tree** once a bucket hits **8 nodes AND table capacity ≥ 64** (dropping back to a list at **6**). The concurrency twist is **`TreeBin`**: instead of exposing raw mutable tree pointers to lock-free readers, `ConcurrentHashMap` wraps the Red-Black Tree inside a `TreeBin` node (`hash == -2`) that maintains **both** a tree *and* a secondary linked list (`next` pointers) plus a lightweight **internal reader/writer state** — so even during tree rotations, readers never crash and fall back smoothly to linear scanning if a writer holds the tree lock!',
    answerMarkdown: [
      '- **Write synchronization:** Acquires `synchronized (firstNode)` on **only that colliding bucket**.',
      '- **Small buckets (< 8 nodes):** Tail-appended linked list (`volatile next` allows lock-free readers).',
      '- **Large buckets (≥ 8 nodes & capacity ≥ 64):** Converted into a **`TreeBin` (`hash == -2`)** wrapping a Red-Black Tree (`O(log n)`).',
      '- **Why `TreeBin` matters:** During tree **rotations**, readers safely traverse the fallback linked list using lightweight `lockState` flags instead of seeing broken tree links!',
      '- **Untreeifies at:** **6** nodes.',
    ].join('\n'),
    codeSnippet: `// Collision thresholds match HashMap (8 / 6 / 64):
//   TREEIFY_THRESHOLD    = 8   -> linked list upgrades to TreeBin (Red-Black Tree)
//   UNTREEIFY_THRESHOLD  = 6   -> TreeBin downgrades back to linked list
//   MIN_TREEIFY_CAPACITY = 64  -> below 64, CHM resizes table instead of treeifying!

// Special negative hash marker placed on the bucket head node:
//   static final int MOVED    = -1;  // ForwardingNode (table is resizing)
//   static final int TREEBIN  = -2;  // TreeBin wrapper (holds Red-Black Tree + fallback list!)
//   static final int RESERVED = -3;  // ReservationNode (computeIfAbsent placeholder)
//
// Why TreeBin keeps a fallback linked list:
//   If a writer is rotating the Red-Black Tree, lock-free readers safely scan the list!`,
    rubric: ['Per-bucket synchronized + 8/64/6 thresholds', 'Explains TreeBin protecting readers during rotations'],
    tags: ['ConcurrentHashMap', 'Collisions', 'Internals'],
  }),
  q({
    questionId: 'CJ-CHM-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between segment locking in Java 7 and synchronized/CAS-based locking in Java 8?',
    hint: 'Fixed **`16 Segment`s (`ReentrantLock`)** vs **dynamic per-bucket granularity (`CAS` + `synchronized`)** — dramatically higher concurrency AND lower memory!',
    mentalModel:
      'In **Java 7**, `ConcurrentHashMap` split the table into a fixed array of **`16 Segments`**, where each `Segment` extended **`ReentrantLock`** and owned a sub-table of buckets. That capped max concurrent writers at **16** (even on a 64-core server with 1,000,000 entries!) and wasted extra memory on `Segment` + `ReentrantLock` objects. In **Java 8**, Doug Lea threw away `Segment`s entirely: locking granularity dropped from *per-segment* down to **per-bucket** (`table.length` buckets — so with 1,024 buckets, up to 1,024 writers can run in parallel!), empty buckets skip locks altogether with **CAS**, and occupied buckets use JVM-optimized **`synchronized`** (which benefits from thin locks / adaptive spinning and uses *zero* extra `ReentrantLock` memory!).',
    answerMarkdown: [
      '| Aspect | Java 7 (`Segment[]`) | Java 8+ (`Node[]` + CAS + `synchronized`) |',
      '| :--- | :--- | :--- |',
      '| **Lock granularity** | Per **Segment** (default **16** fixed) | Per **bucket** (scales as table grows!) |',
      '| **Lock type** | `ReentrantLock` (`Segment extends ReentrantLock`) | **CAS** (empty bucket) + **`synchronized`** (occupied) |',
      '| **Max parallel writers** | Fixed at `concurrencyLevel` (default `16`) | Equal to **number of buckets** (hundreds/thousands!) |',
      '| **Memory overhead** | Higher (`Segment` + `ReentrantLock` objects) | **Lower** (flat `Node[]` table) |',
      '| **Collision worst-case** | `O(n)` linked list | **`O(log n)`** `TreeBin` (Red-Black Tree) |',
      '| **Resizing** | Per-segment independently | **Cooperative multi-threaded resize** |',
    ].join('\n'),
    codeSnippet: `// Java 7: fixed 16 Segments (each Segment extends ReentrantLock)
//   [Seg0 Lock -> b0, b1, b2]  [Seg1 Lock -> b3, b4, b5] ... [Seg15 Lock -> ...]
//   Writing to b0 ALSO blocked writing to b1 & b2! Max parallel writers = 16!

// Java 8+: flat volatile Node[] table — NO Segments!
//   b0 (empty -> LOCK-FREE CAS!)
//   b1 (occupied -> synchronized(node1) ONLY!)
//   b2 (empty -> LOCK-FREE CAS!)
//   b3 (occupied -> synchronized(node3) ONLY!)
//
// Payoff: 1,024 buckets = up to 1,024 simultaneous writers + much lower memory!`,
    rubric: ['Contrasts fixed 16 ReentrantLock Segments vs dynamic per-bucket CAS/synchronized', 'Mentions memory savings, TreeBin, and cooperative resize'],
    tags: ['ConcurrentHashMap', 'Java7vsJava8', 'Internals'],
  }),
  q({
    questionId: 'CJ-CHM-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is `ConcurrentHashMap` completely lock-free? Explain.',
    hint: '**No!** **Reads** and **empty-bucket inserts** are lock-free, **but** colliding writes, updates, removals, `compute()`, and `merge()` **do acquire a per-bucket `synchronized` lock**!',
    mentalModel:
      'I answer with an immediate, clear **“No — it’s *mostly* lock-free, not *completely* lock-free.”** **`get()`**, **`containsKey()`**, and **empty-bucket `put()`** are genuinely **lock-free** (using `volatile` reads and hardware **CAS**). However, the moment a write touches a **non-empty bucket** (hash collision, updating an existing key, deleting, `compute()`, `computeIfAbsent()`, `merge()`, or bucket migration during resize), it **acquires a `synchronized` monitor lock on that bucket’s head node**. That hybrid approach beats a pure lock-free design in Java because complex bucket/tree mutations stay simple, fast, and safe without insane retry storms under heavy contention.',
    answerMarkdown: [
      '- **Verdict:** **No** — it is a **hybrid** (lock-free fast paths + fine-grained per-bucket locking).',
      '- **Lock-free paths:** `get()`, `containsKey()`, iteration, **inserting into an empty bucket** (CAS), `size()` updates (`baseCount`/`CounterCell` CAS).',
      '- **Locked paths (`synchronized` on 1 bucket head):** Inserting into an **occupied bucket**, updating/removing an existing key, `compute()`/`computeIfAbsent()`/`merge()`, and migrating a bucket during resize.',
    ].join('\n'),
    codeSnippet: `ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();

// 1. LOCK-FREE fast paths:
map.put("a", 1);                   // Empty bucket -> lock-free CAS!
int v = map.get("a");              // Read         -> lock-free volatile read!
boolean has = map.containsKey("a");// Read         -> lock-free volatile read!

// 2. LOCKED paths (acquires synchronized on JUST that single bucket's head node):
map.put("a", 2);                   // Existing key / collision -> synchronized(bucketHead)
map.compute("a", (k, old) -> old + 1); // Atomic remapping -> synchronized(bucketHead)
map.remove("a");                   // Delete node -> synchronized(bucketHead)

System.out.println(v + " | " + has); // 1 | true`,
    rubric: ['Clearly answers No (hybrid)', 'Lists which operations are lock-free vs per-bucket locked'],
    tags: ['ConcurrentHashMap', 'Concurrency', 'Internals'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-CHM-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens when two threads try to insert **different keys** into the **same bucket** simultaneously?',
    hint: 'Distinguish **empty bucket** (1 wins CAS, 1 retries into `synchronized`) vs **already-occupied bucket** (1 acquires `synchronized(head)`, 1 waits briefly, **both entries are safely stored!**).',
    mentalModel:
      'Both entries end up stored safely with zero data loss — and tracing the exact race shows real mastery! **Case 1 (bucket starts empty):** Both threads try **`casTabAt(tab, i, null, node)`** simultaneously. The CPU guarantees **exactly one thread wins** lock-free and finishes immediately. The losing thread sees CAS return `false`, loops around, sees the winner’s node as the new bucket head, **acquires `synchronized (winnerNode)`**, sees the keys aren’t equal, and appends its own node at the tail! **Case 2 (bucket already occupied):** Both contend on **`synchronized (firstNode)`**; Thread A appends first, releases the lock, and Thread B immediately enters and appends second. Wait time is literally nanoseconds, and threads writing to *other* buckets aren’t blocked at all!',
    answerMarkdown: [
      '- **Outcome:** **Both entries are safely inserted** (no lost write, no corruption!).',
      '- **If bucket was empty:** Both race on **`CAS`** → 1 wins lock-free; the loser loops, sees the new head node, locks it with `synchronized`, and appends its node.',
      '- **If bucket was already occupied:** Both serialize briefly on `synchronized (bucketHead)` — first appends, releases lock, second appends.',
      '- **Other buckets:** Completely unaffected (full parallel writes!).',
    ].join('\n'),
    codeSnippet: `// "FB" and "Ea" famously have the EXACT SAME hashCode (2236) -> SAME bucket!
ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();

// Simulate Thread 1 & Thread 2 racing simultaneously:
//   Thread 1: map.put("FB", 1);
//   Thread 2: map.put("Ea", 2);
//
// Case A (bucket starts empty):
//   Both invoke casTabAt(tab, idx, null, node) simultaneously
//   -> CPU lets Thread 1 win lock-free (bucket[idx] = Node("FB", 1))
//   -> Thread 2 retries loop, sees Node("FB", 1), locks it with synchronized,
//      checks equals() (false), and appends Node("Ea", 2) at the tail!
//
// Result: BOTH stored safely! map.size() == 2
// bucket[idx]: [Node("FB", 1)] -> [Node("Ea", 2)]`,
    rubric: ['Covers both empty-bucket CAS race and occupied-bucket synchronized serialization', 'Confirms zero lost data'],
    tags: ['ConcurrentHashMap', 'Scenario', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-CHM-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens when two threads try to insert or update the **same key** simultaneously?',
    hint: '**Single-call `put()` is thread-safe (last writer wins)** — *never corrupts!* Use **`putIfAbsent()`**, **`replace(k, expected, new)`**, or **`merge()`/`compute()`** if you need conditional/atomic logic!',
    mentalModel:
      'Both writes serialize on the **exact same bucket’s `synchronized (bucketHead)` monitor** (or if the bucket was empty, one wins CAS and the other retries into `synchronized`). So there is **zero corruption** and **exactly one entry** exists for that key. For plain `put(k, v)`, whichever thread acquires the bucket lock **second wins** (last-writer-wins). Watch out though: if you actually want “only insert once” or “increment safely,” plain `put()` can overwrite the first thread’s update — use **`putIfAbsent()`**, **`compute()`**, **`merge()`**, or **optimistic `replace(key, oldVal, newVal)`** instead!',
    answerMarkdown: [
      '- **Data safety:** Guaranteed **1 entry**, zero corruption.',
      '- **With `put(k, v)`:** Both serialize on the bucket monitor → **last writer wins**.',
      '- **When you want “first writer wins”:** **`putIfAbsent(k, v)`** (returns the winning existing value to the loser!).',
      '- **When you want atomic update:** **`compute(k, fn)`**, **`merge(k, val, fn)`**, or **`replace(k, oldVal, newVal)`**.',
    ].join('\n'),
    codeSnippet: `ConcurrentHashMap<String, String> winners = new ConcurrentHashMap<>();

// Two threads race to claim the same coupon code simultaneously:
String threadName = Thread.currentThread().getName();
String existing = winners.putIfAbsent("PROMO50", threadName);

if (existing == null) {
    // THIS thread atomically won the claim (map now holds "PROMO50" -> threadName)!
    System.out.println(threadName + " WON coupon PROMO50!");
} else {
    // Another thread ("existing") already claimed it first!
    System.out.println(threadName + " lost; already claimed by " + existing);
}`,
    rubric: ['Explains last-writer-wins with zero corruption', 'Shows putIfAbsent() / merge() / replace() for atomic semantics'],
    tags: ['ConcurrentHashMap', 'Scenario', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-CHM-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If one thread iterates over a `ConcurrentHashMap` while another thread modifies it, will you get `ConcurrentModificationException`?',
    hint: '**NO!** Its iterator is **weakly consistent** — never throws CME, *may or may not* reflect concurrent edits made after iteration began!',
    mentalModel:
      '**No — you will NEVER get a `ConcurrentModificationException`!** `ConcurrentHashMap` uses **weakly consistent iterators** rather than `HashMap`’s fail-fast iterators. It walks the live `volatile` table without holding locks or checking a `modCount`. Every entry that existed when the iterator started (and wasn’t removed) is guaranteed to be visited **at most once**, and updates made *after* iteration began **may or may not** be visible depending on whether the iterator has already passed that bucket. (Note: `ConcurrentHashMap` is **not** a point-in-time frozen snapshot — if you need a strict snapshot, copy entries first or synchronize externally.)',
    answerMarkdown: [
      '- **`ConcurrentModificationException`?** **Never thrown.**',
      '- **Iterator guarantee (weakly consistent):**',
      '  - Thread-safe to iterate concurrently with writes/removals.',
      '  - Traverses elements **at most once** (no duplicate visits).',
      '  - **May or may not** reflect modifications made after iterator creation (not a frozen snapshot!).',
      '- **Note:** `forEach()` and `size()` follow the same weakly consistent semantics.',
    ].join('\n'),
    codeSnippet: `ConcurrentHashMap<String, Integer> scores = new ConcurrentHashMap<>();
scores.put("A", 1);
scores.put("B", 2);

// Weakly consistent iterator: NEVER throws ConcurrentModificationException!
for (Map.Entry<String, Integer> entry : scores.entrySet()) {
    scores.put("C", 3); // Safe even while iterating!
    System.out.println("Visited: " + entry.getKey() + "=" + entry.getValue());
    // Note: "C" MAY or MAY NOT appear in this loop depending on bucket index!
}
System.out.println("Final map: " + scores); // {A=1, B=2, C=3}`,
    rubric: ['Answers No CME', 'Defines weakly consistent (may/may not reflect edits, not a frozen snapshot)'],
    tags: ['ConcurrentHashMap', 'Iterator', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CHM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Multiple threads increment a counter in a `ConcurrentHashMap` using `get()` followed by `put()`. Can you lose updates? How would you solve it?',
    hint: '**YES — classic check-then-act race!** Even though each individual call is thread-safe, `get() + 1 + put()` is **NOT atomic**. Fix: **`merge(key, 1, Integer::sum)`**, **`compute()`**, or **`LongAdder`**!',
    mentalModel:
      '**Yes, you will definitely lose updates!** This is one of the **most important concurrency traps** in Java interviews. Thread A and Thread B both call `map.get("hits")` at the same time and both read **`10`**; both compute **`11`**; both call `map.put("hits", 11)` — **two requests arrived, but the counter only went from `10` to `11`!** Individual methods on `ConcurrentHashMap` are thread-safe, **but combining two separate calls (`get` then `put`) is NOT atomic!** Give three clean fixes ordered from best to great: **(1) `map.merge("hits", 1, Integer::sum)`** (one atomic line!), **(2) `map.compute("hits", (k, v) -> v == null ? 1 : v + 1)`**, or **(3) `ConcurrentHashMap<String, LongAdder>`** (`computeIfAbsent(k, _ -> new LongAdder()).increment()`) for extreme multi-core write throughput (no bucket lock on every increment!).',
    answerMarkdown: [
      '- **Can updates be lost?** **Yes!** Classic **read-modify-write race condition** (`get` → `+1` → `put` is 3 separate steps).',
      '- **Fix 1 (Best & cleanest):** **`map.merge(key, 1, Integer::sum)`** — executes atomically under the bucket lock.',
      '- **Fix 2:** **`map.compute(key, (k, v) -> v == null ? 1 : v + 1)`** — atomic arbitrary remapping.',
      '- **Fix 3 (Ultra-high contention):** **`ConcurrentHashMap<String, LongAdder>`** → `counters.computeIfAbsent(k, x -> new LongAdder()).increment()` (lock-free striped increments!).',
    ].join('\n'),
    codeSnippet: `ConcurrentHashMap<String, Integer> hits = new ConcurrentHashMap<>();
String path = "/api/orders";

// WITHOUT atomic op -> LOSES UPDATES (read 10, read 10, write 11, write 11)!
// Integer c = hits.get(path);
// hits.put(path, c == null ? 1 : c + 1);

// FIX 1 (Cleanest): merge() runs atomically under the bucket monitor!
hits.merge(path, 1, Integer::sum); // 1
hits.merge(path, 1, Integer::sum); // 2

// FIX 2: compute() allows arbitrary atomic transformation
hits.compute(path, (k, v) -> (v == null) ? 1 : v + 1); // 3

// FIX 3 (Ultra-high contention): LongAdder stripes increments across CPU cores!
ConcurrentHashMap<String, LongAdder> hotHits = new ConcurrentHashMap<>();
hotHits.computeIfAbsent(path, k -> new LongAdder()).increment();`,
    rubric: ['Explains check-then-act / lost update race', 'Shows merge(), compute(), and LongAdder high-contention upgrade'],
    tags: ['ConcurrentHashMap', 'Scenario', 'Concurrency', 'Trap'],
  }),
  q({
    questionId: 'CJ-CHM-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If multiple threads call `computeIfAbsent()` for the same key simultaneously, how does `ConcurrentHashMap` handle the operation?',
    hint: 'Acquires **per-bucket `synchronized` lock** (using a **`ReservationNode`** for empty buckets!) → **mapping function runs AT MOST ONCE** — *plus* warn about the **recursive deadlock trap (`computeIfAbsent` calling itself on the same bucket)**!',
    mentalModel:
      'That’s a fantastic senior-level question! `ConcurrentHashMap.computeIfAbsent(key, mappingFn)` guarantees **atomic “compute once” semantics** for the same key. If the bucket is **empty**, the first thread inserts a temporary **`ReservationNode` (`hash == RESERVED = -3`)** via CAS, **locks that `ReservationNode` with `synchronized`**, runs `mappingFn` **once**, and swaps in the real `Node`! Any other thread calling `computeIfAbsent()` for that **same key** (or even another key colliding into that same bucket) **blocks on the monitor**, then wakes up, sees the newly inserted value, **skips running `mappingFn`**, and returns the computed value! **Two huge production warnings I always share:** **(1)** Keep `mappingFn` **fast** — don’t make slow HTTP/DB calls inside it while holding the bucket lock! **(2)** **NEVER mutate the same `ConcurrentHashMap` (e.g., recursive `computeIfAbsent`!) inside `mappingFn`** — in Java 9+, that throws **`IllegalStateException: Recursive update`** (in Java 8, it could actually **deadlock forever**)!',
    answerMarkdown: [
      '- **Atomic guarantee:** `mappingFunction` executes **at most once** per absent key (no duplicate object creation!).',
      '- **How it locks empty buckets:** Installs a placeholder **`ReservationNode` (`hash == -3`)** inside `synchronized` while `mappingFunction` runs; concurrent callers wait on that lock and receive the finished result.',
      '- **If `mappingFunction` returns `null`:** Nothing is inserted (reservation removed) and `null` is returned.',
      '- **2 critical traps:**',
      '  1. **Slow blocking I/O inside `mappingFunction`** stalls *all* writes to that bucket (and can even delay unrelated colliding keys!).',
      '  2. **Calling `map.put()` / `map.computeIfAbsent()` recursively inside `mappingFunction`** throws **`IllegalStateException: Recursive update`** (Java 9+; deadlocked in Java 8!).',
    ].join('\n'),
    codeSnippet: `ConcurrentHashMap<String, String> cache = new ConcurrentHashMap<>();

// SAFE: fast, non-recursive factory runs AT MOST ONCE even with 50 racing threads!
String value = cache.computeIfAbsent("user:101", id -> "Profile-" + id);
System.out.println(value); // Profile-user:101

// TRAP: Recursive update on the SAME bucket (keys "Aa" & "BB" collide at hash 2112)!
try {
    cache.computeIfAbsent("Aa", k ->
        cache.computeIfAbsent("BB", k2 -> "boom") // Same bucket monitor already held!
    );
} catch (IllegalStateException e) {
    System.out.println("Java 9+ caught: " + e.getMessage()); // Recursive update!
}`,
    rubric: ['Explains at-most-once execution & ReservationNode lock', 'Mentions slow-I/O contention & recursive update trap'],
    tags: ['ConcurrentHashMap', 'Scenario', 'Concurrency', 'Trap'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-CHM-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call `map.computeIfAbsent("Aa", k -> map.computeIfAbsent("BB", k2 -> 42))` on a Java 17 `ConcurrentHashMap` (where `"Aa"` and `"BB"` share the same hash code)?',
    hint: 'Both keys hash to the **same bucket**, whose `ReservationNode` monitor is already held by the outer call!',
    mentalModel:
      'In Java 8, this could **deadlock or loop forever**. In **Java 9+**, OpenJDK added explicit cycle detection inside `computeIfAbsent()` and throws **`IllegalStateException: Recursive update`**!',
    answerMarkdown: 'Since `"Aa"` and `"BB"` collide in the same bucket, Java 9+ detects the nested bucket mutation and throws **`IllegalStateException: Recursive update`**.',
    codeSnippet: `ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();
// "Aa".hashCode() == "BB".hashCode() == 2112!
map.computeIfAbsent("Aa", k -> map.computeIfAbsent("BB", k2 -> 42));
// Throws: java.lang.IllegalStateException: Recursive update`,
    options: [
      { id: 'A', text: 'Returns `42` and inserts both `"Aa"` and `"BB"`' },
      { id: 'B', text: 'Throws `IllegalStateException: Recursive update`' },
      { id: 'C', text: 'Throws `ConcurrentModificationException`' },
      { id: 'D', text: 'Silently ignores `"BB"` and returns `null`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Java 9+ IllegalStateException: Recursive update trap'],
    tags: ['ConcurrentHashMap', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-CHM-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In Java 8+ `ConcurrentHashMap`, what does `map.size()` do internally to stay fast under high multi-threaded write contention?',
    hint: 'Same clever trick used by **`LongAdder`**!',
    mentalModel:
      'If 64 threads hammered one single `AtomicLong size` on every `put()`, cache-line ping-ponging would kill scalability! So `ConcurrentHashMap` maintains a **`baseCount`** plus a striped **`CounterCell[]` array** — threads under contention update different cells, and `size()` (or `mappingCount()`) sums them all up! (Bonus: prefer **`mappingCount()`** for huge maps since it returns `long`, not capped `int`!)',
    answerMarkdown: 'It sums **`baseCount` + striped `CounterCell[]`** (like `LongAdder`). Because it doesn’t lock the whole map, `size()` returns a **best-effort estimate** during active writes.',
    codeSnippet: `// On Java 8+: size() sums baseCount + striped CounterCell[] (no single-lock bottleneck!)
ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();
map.put("A", 1);
map.put("B", 2);

// Prefer mappingCount() on huge maps — returns long instead of int capped at 2.1B!
long count = map.mappingCount();
System.out.println("Approximate entry count: " + count); // 2`,
    options: [
      { id: 'A', text: 'Locks every bucket in the map and counts nodes one by one' },
      { id: 'B', text: 'Uses `baseCount` plus a striped `CounterCell[]` array (like `LongAdder`)' },
      { id: 'C', text: 'Uses a single `synchronized` global integer counter' },
      { id: 'D', text: 'Always returns `-1` when writes are active' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows baseCount + CounterCell[] striped counting'],
    tags: ['ConcurrentHashMap', 'MCQ', 'Internals'],
  }),
  q({
    questionId: 'CJ-CHM-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does a `ForwardingNode` (`hash == MOVED == -1`) indicate inside a Java 8+ `ConcurrentHashMap` bucket?',
    hint: 'Think about **multi-threaded resizing**!',
    mentalModel:
      'When `ConcurrentHashMap` resizes (`2×`), it replaces each already-migrated bucket in the old table with a **`ForwardingNode`** pointing to **`nextTable`**! Readers encountering it transparently jump straight to `nextTable` to find the key, while **writers encountering it call `helpTransfer()` and pitch in to migrate remaining buckets in parallel**!',
    answerMarkdown: '`ForwardingNode` (`hash == -1`) marks a bucket that has already been migrated to `nextTable` during resizing — redirecting readers and inviting other writers to help resize cooperatively.',
    codeSnippet: `// Special negative hash values on bucket head nodes inside ConcurrentHashMap:
//   static final int MOVED    = -1;  // ForwardingNode: bucket migrated to nextTable!
//                                    //   - Readers follow nextTable transparently
//                                    //   - Writers call helpTransfer() to help resize!
//   static final int TREEBIN  = -2;  // TreeBin: Red-Black Tree wrapper
//   static final int RESERVED = -3;  // ReservationNode: computeIfAbsent placeholder`,
    options: [
      { id: 'A', text: 'The bucket has been permanently deleted' },
      { id: 'B', text: 'A resize is in progress and that bucket moved to `nextTable` (other writers help migrate)' },
      { id: 'C', text: 'The bucket encountered a `NullPointerException`' },
      { id: 'D', text: 'The bucket is locked by a `ReentrantLock` segment' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands ForwardingNode & cooperative resize'],
    tags: ['ConcurrentHashMap', 'MCQ', 'Internals'],
  }),
  q({
    questionId: 'CJ-CHM-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement about `ConcurrentHashMap.merge(key, 1, Integer::sum)` is **true** when `key` is already mapped to `5`?',
    hint: 'All remapping happens atomically inside the bucket lock!',
    mentalModel:
      '`merge()` checks if `key` is absent or present: since `"k"` is already mapped to `5`, it atomically computes **`Integer.sum(5, 1)` = `6`**, stores **`6`**, and returns **`6`** — all inside the bucket’s `synchronized` monitor so concurrent threads can never lose an increment!',
    answerMarkdown: '`merge()` atomically updates `"k"` from `5` to `6` and returns `6`. (If the key had been absent, it would insert `1` without calling the remapping function!)',
    codeSnippet: `ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();
counts.put("k", 5);

// Key "k" is present (5) -> atomically runs Integer.sum(5, 1) = 6 and stores 6!
int updated = counts.merge("k", 1, Integer::sum);
System.out.println("Updated: " + updated); // 6

// When key "m" is absent -> inserts 1 directly WITHOUT calling Integer::sum!
int inserted = counts.merge("m", 1, Integer::sum);
System.out.println("Inserted: " + inserted); // 1`,
    options: [
      { id: 'A', text: 'Throws `IllegalStateException` because `"k"` already exists' },
      { id: 'B', text: 'Overwrites `5` with `1` without calling `Integer::sum`' },
      { id: 'C', text: 'Atomically updates `"k"` to `6` and returns `6`' },
      { id: 'D', text: 'Still loses updates unless wrapped in `synchronized (counts)`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows atomic merge() semantics'],
    tags: ['ConcurrentHashMap', 'MCQ', 'Concurrency'],
  }),
];
