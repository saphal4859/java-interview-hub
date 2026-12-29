import type { Question } from '../types.js';

const TS = '2026-12-29T18:55:00.000Z';
const BATCH = 'CON-COW-24';
const CONCEPT = 'concurrency.concurrent-queues-collections.copyonwritearraylist-and-copyonwritearrayset';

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
    tags: ['Concurrency', 'CopyOnWriteArrayList', 'CopyOnWriteArraySet', 'SnapshotIterator'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const COPY_ON_WRITE_COLLECTIONS_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-COW-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are CopyOnWriteArrayList and CopyOnWriteArraySet in Java, and why are they used in concurrent programming?',
    hint: '**Thread-safe, read-optimized collections** where **every write copies the entire backing array** (`Arrays.copyOf`) while **reads & iterations are 100% lock-free** over an **immutable snapshot** — ideal when **reads vastly outnumber writes** (like event listener registries)!',
    mentalModel:
      'Think of a **printed restaurant menu**:\n- Thousands of diners (**readers**) can read the current menu at the exact same time with **zero waiting and zero locks**!\n- When the chef updates a price (**write**), they don’t scribble over the menu while diners are holding it — they **print a brand-new copy** of the menu with the update, and quietly **swap the stack (`volatile Object[] array`)** so the *next* diner gets the new edition!\n\nThat makes `CopyOnWriteArrayList` and `CopyOnWriteArraySet` unbeatable for **read-mostly, tiny collections** (event listeners, observer lists, feature-flag allowlists) where you want **zero locking on reads** and **never** want a `ConcurrentModificationException`!',
    answerMarkdown: [
      '- **`CopyOnWriteArrayList<E>`:** Thread-safe `List` where every mutating operation (`add`, `set`, `remove`) acquires a lock, **copies the entire internal array**, applies the mutation to the copy, and atomically swaps the `volatile` reference.',
      '- **`CopyOnWriteArraySet<E>`:** Thread-safe `Set` backed internally by a **`CopyOnWriteArrayList`** (prevents duplicates via `addIfAbsent()`).',
      '- **Why used:** **100% lock-free reads** and **snapshot iterators** that never throw `ConcurrentModificationException` — perfect for **99% reads / 1% writes** (listeners, observers, config sets).',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class EventBusListenersDemo {
    // 99% reads (firing events), 1% writes (subscribing/unsubscribing listeners)
    private final CopyOnWriteArrayList<String> listeners = new CopyOnWriteArrayList<>();
    private final CopyOnWriteArraySet<String> uniqueTags = new CopyOnWriteArraySet<>();

    public void addListener(String name) {
        listeners.add(name); // Copies internal array under lock; rare operation!
    }

    public void publish(String event) {
        // 100% LOCK-FREE iteration over an immutable snapshot — safe even if another
        // thread calls addListener()/remove() mid-loop!
        for (String listener : listeners) {
            System.out.println("  Notified [" + listener + "] -> " + event);
        }
    }

    public static void main(String[] args) {
        EventBusListenersDemo bus = new EventBusListenersDemo();
        bus.addListener("AuditLogger");
        bus.addListener("MetricsCollector");
        bus.uniqueTags.add("payments");
        bus.uniqueTags.add("payments"); // Duplicate ignored!

        bus.publish("ORDER_CREATED");
        System.out.println("Unique tags: " + bus.uniqueTags); // [payments]
    }
}
/*
Expected Output:
  Notified [AuditLogger] -> ORDER_CREATED
  Notified [MetricsCollector] -> ORDER_CREATED
Unique tags: [payments]
*/`,
    rubric: [
      'Defines Copy-On-Write array copy on write + lock-free reads',
      'Notes CopyOnWriteArraySet wraps CopyOnWriteArrayList',
      'Identifies read-heavy, write-rare ideal workload (event listeners)',
    ],
  }),
  q({
    questionId: 'CON-COW-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does CopyOnWriteArrayList work internally?',
    hint: 'Holds a **`transient volatile Object[] array`** + a private **`final Object lock`** (replaced `ReentrantLock` in Java 11+). **Reads** just read the `volatile` array reference (**zero lock!**). **Writes** synchronize on `lock`, **copy the array**, mutate the copy, and **reassign `array`**!',
    mentalModel:
      'Only **two tiny fields** power the entire class:\n1. **`private transient volatile Object[] array;`** — holds the current immutable snapshot of elements.\n2. **`final transient Object lock = new Object();`** (Java 11+; used `ReentrantLock` in Java 8) — serializes **writers only**!\n\nEvery **read** (`get(i)`, `iterator()`, `size()`) simply reads the `volatile` `array` pointer — **never acquires `lock`!** Every **write** (`add`, `set`, `remove`) acquires `lock`, makes a fresh copy with `Arrays.copyOf`, applies the change on the private copy, and publishes it with one **`volatile` write `setArray(newElements)`** (giving instant JMM happens-before visibility to all subsequent readers!).',
    answerMarkdown: [
      '- **`private transient volatile Object[] array`:** Always points to an **effectively immutable** array snapshot.',
      '- **`final transient Object lock`:** Guards **only mutating operations** (serialized writes; Java 8 used `ReentrantLock`, Java 11+ uses `synchronized (lock)`).',
      '- **Read path (`get`, `iterator`, `contains`):** Pure `volatile` read of `array` — **zero locks, zero CAS**.',
      '- **Write path (`add`, `set`, `remove`):** Lock → `Arrays.copyOf` → mutate copy → `setArray(copy)` (`volatile` publish).',
    ].join('\n'),
    codeSnippet: `import java.util.Arrays;

// Simplified mirror of JDK CopyOnWriteArrayList internals:
public class MiniCopyOnWriteArrayList<E> {
    private final Object lock = new Object();      // Serializes WRITERS only
    private transient volatile Object[] array = new Object[0]; // Immutable snapshot!

    // READ PATH: 100% lock-free! Reads current immutable snapshot directly.
    @SuppressWarnings("unchecked")
    public E get(int index) {
        return (E) array[index]; // Volatile read guarantees fresh reference & elements!
    }

    public int size() {
        return array.length; // O(1), lock-free!
    }

    // WRITE PATH: O(n) copy under lock, then atomic volatile reference swap!
    public boolean add(E element) {
        synchronized (lock) {
            Object[] current = array;
            int len = current.length;
            Object[] copy = Arrays.copyOf(current, len + 1); // Fresh array allocated!
            copy[len] = element;
            array = copy; // Volatile write publishes complete copy atomically to readers!
            return true;
        }
    }

    public static void main(String[] args) {
        MiniCopyOnWriteArrayList<String> list = new MiniCopyOnWriteArrayList<>();
        list.add("alpha");
        list.add("beta");
        System.out.println("size=" + list.size() + ", first=" + list.get(0));
    }
}
/*
Expected Output:
size=2, first=alpha
*/`,
    rubric: [
      'Names volatile Object[] array and writer lock',
      'Traces lock-free read path vs lock -> copyOf -> volatile publish write path',
    ],
  }),
  q({
    questionId: 'CON-COW-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Copy-On-Write mechanism, and when does copying happen?',
    hint: '**Copy-On-Write (COW)** means **never mutating the array currently visible to readers** — instead, **every single mutating call (`add`, `set`, `remove`, `addIfAbsent`, `sort`) allocates a brand-new copy**, mutates the copy, and swaps the reference!',
    mentalModel:
      'Think of Git commit snapshots (or printing a new edition of a book instead of using white-out on the reader’s page!): **no existing array is ever modified in place**. Copying happens on **every single write method**: `add()`, `add(index, e)`, `set(index, e)`, `remove()`, `addIfAbsent()`, `sort()`, `replaceAll()` — even if you’re only changing 1 element in a 10,000-element list! That’s why calling `list.add(x)` in a loop of 10,000 items is **`O(N²)`** unless you batch them with **`addAll(collection)`** (which copies **only ONCE**!).',
    answerMarkdown: [
      '- **Copy-On-Write:** Shared state is never mutated in place; writes clone the backing array, apply changes to the clone, and atomically replace the reference.',
      '- **When copying happens:** On **every mutating call** (`add`, `add(i, e)`, `set`, `remove`, `addIfAbsent`, `sort`, `retainAll`, etc.).',
      '- **Pro optimization:** Prefer **`addAll(batch)`** / **`removeAll(batch)`** over calling `add()` / `remove()` in a loop — does **1 copy** instead of `N` copies!',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class BatchCopyOptimizationDemo {
    public static void main(String[] args) {
        List<Integer> batch = List.of(10, 20, 30, 40, 50);

        // WITHOUT batching (EXPENSIVE): 5 separate add() calls -> 5 full array copies!
        // With 10,000 items -> 10,000 array copies = O(n^2) memory & CPU churn!
        CopyOnWriteArrayList<Integer> slow = new CopyOnWriteArrayList<>();
        for (Integer x : batch) {
            slow.add(x); // Copies [1], [1,2], [1,2,3], [1,2,3,4], [1,2,3,4,5]
        }

        // WITH addAll() (FAST): acquires lock ONCE, makes EXACTLY 1 array copy!
        CopyOnWriteArrayList<Integer> fast = new CopyOnWriteArrayList<>();
        fast.addAll(batch); // Single Arrays.copyOf()!

        System.out.println("Both equal? " + slow.equals(fast) + " -> " + fast);
    }
}
/*
Expected Output:
Both equal? true -> [10, 20, 30, 40, 50]
*/`,
    rubric: [
      'Explains copying happens on every mutating call',
      'Recommends batch addAll()/removeAll() to avoid O(n^2) copying in loops',
    ],
  }),
  q({
    questionId: 'CON-COW-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does CopyOnWriteArrayList ensure thread safety during concurrent read and write operations?',
    hint: 'Through **3 guarantees working together**: **(1) Immutable snapshots** (readers never see a half-modified array), **(2) Exclusive writer lock** (two writers never overwrite each other’s copy), and **(3) `volatile` reference swap** (JMM happens-before visibility to all readers)!',
    mentalModel:
      'Because **readers read an array that will NEVER change again**, readers and writers **literally never touch the same array object** while a write is in progress!\n- **Writer vs Writer:** Serialized by the internal `lock` — no lost updates!\n- **Writer vs Reader:** Writer builds a brand-new copy privately and publishes it via a single **`volatile` write (`array = copy`)**. Per the JMM, every element written into `copy` *happens-before* any reader sees the new `array` reference.\n- **Reader vs Reader:** 100% lock-free, pure memory reads!',
    answerMarkdown: [
      '- **Immutability of published arrays:** Once assigned to `volatile Object[] array`, that array is **never modified**.',
      '- **Writer mutual exclusion:** Writers acquire the internal `lock` so concurrent modifications never lose updates.',
      '- **JMM happens-before:** Assigning `array = copy` is a **`volatile` write**, guaranteeing all elements inside `copy` are fully visible to any reader performing a `volatile` read of `array`.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ConcurrentReadWriteSafetyDemo {
    public static void main(String[] args) throws InterruptedException {
        CopyOnWriteArrayList<Integer> list = new CopyOnWriteArrayList<>();
        list.add(0);

        ExecutorService pool = Executors.newFixedThreadPool(4);
        CountDownLatch done = new CountDownLatch(4);

        // 2 writers constantly copying & publishing new snapshots
        for (int w = 1; w <= 2; w++) {
            int wid = w;
            pool.execute(() -> {
                try {
                    for (int i = 1; i <= 50; i++) list.add(wid * 1000 + i);
                } finally {
                    done.countDown();
                }
            });
        }

        // 2 readers iterating simultaneously with ZERO locks and ZERO exceptions!
        for (int r = 1; r <= 2; r++) {
            pool.execute(() -> {
                try {
                    int maxSeen = 0;
                    for (int pass = 0; pass < 20; pass++) {
                        int count = 0;
                        for (Integer val : list) { // Reads immutable snapshot!
                            if (val != null) count++;
                        }
                        if (count > maxSeen) maxSeen = count;
                    }
                    System.out.println(Thread.currentThread().getName() + " max snapshot size: " + maxSeen);
                } finally {
                    done.countDown();
                }
            });
        }

        done.await();
        pool.shutdown();
        System.out.println("Final exact list size (1 + 50 + 50): " + list.size()); // 101
    }
}
/*
Expected Output (ZERO exceptions, ZERO lost writes, exact final size 101):
pool-1-thread-3 max snapshot size: 101
pool-1-thread-4 max snapshot size: 101
Final exact list size (1 + 50 + 50): 101
*/`,
    rubric: [
      'Explains immutable array snapshots, writer lock, and volatile happens-before publication',
    ],
  }),
  q({
    questionId: 'CON-COW-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why are read operations in CopyOnWriteArrayList generally faster than write operations?',
    hint: '**Reads = `O(1)` (or `O(n)` scan) with ZERO locks and ZERO allocations** (pure `volatile` read of a contiguous array with great CPU cache locality!). **Writes = lock + `O(n)` full array copy + heap allocation + GC pressure!**',
    mentalModel:
      'Compare the exact work done per call:\n- **`get(index)` (Read):** Just reads the `volatile` `array` pointer and returns `array[index]` — **no lock, no CAS, no allocation, ~1 nanosecond**, and scales linearly across 64 cores!\n- **`add(element)` (Write):** Acquires the mutex `lock`, allocates a **brand-new `Object[n + 1]` on the heap**, copies **all `n` elements** (`System.arraycopy`), writes the new element, updates `volatile array`, and leaves the **old `Object[n]` as garbage for GC**!',
    answerMarkdown: [
      '- **Reads (`get`, `iterator`, `size`):** **Lock-free**, zero allocation, direct contiguous array access (excellent L1/L2 CPU cache locality).',
      '- **Writes (`add`, `set`, `remove`):** Must acquire the **writer lock**, allocate a **new `Object[]`**, copy all **`n` existing elements (`O(n)`)**, and create garbage from the old array.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ReadVsWriteCostDemo {
    public static void main(String[] args) {
        CopyOnWriteArrayList<Integer> list = new CopyOnWriteArrayList<>();
        for (int i = 0; i < 10_000; i++) list.add(i); // Initial population

        // Measure 100,000 lock-free reads (O(1), zero allocation!)
        long readStart = System.nanoTime();
        long sum = 0;
        for (int i = 0; i < 100_000; i++) {
            sum += list.get(i % list.size());
        }
        long readMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - readStart);

        // Measure 1,000 writes (each copies ~10,000+ element array!)
        long writeStart = System.nanoTime();
        for (int i = 0; i < 1_000; i++) {
            list.add(i); // Lock + allocate + copy 10,000+ refs EVERY iteration!
        }
        long writeMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - writeStart);

        System.out.printf("100,000 reads: %dms (sum=%d) | 1,000 writes: %dms%n",
            readMs, sum, writeMs);
        // Reads finish in ~1ms; writes are orders of magnitude slower due to copying!
    }
}`,
    rubric: [
      'Contrasts lock-free zero-alloc reads vs locked O(n) copy + heap/GC writes',
    ],
  }),
  q({
    questionId: 'CON-COW-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when multiple threads try to modify a CopyOnWriteArrayList simultaneously?',
    hint: '**Writers are serialized one at a time by the internal `lock`**, so **no writes are lost or corrupted** — each writer copies the *latest* array left by the previous writer, mutates it, and publishes it! Meanwhile, **readers continue completely unblocked**!',
    mentalModel:
      'Trace Thread A and Thread B both calling `list.add(...)` at the same instant:\n1. **Thread A** acquires `lock` first; **Thread B** blocks waiting for `lock`.\n2. Thread A copies `[1, 2]` → `[1, 2, A]`, assigns `array`, and releases `lock`.\n3. Thread B acquires `lock`, reads the **fresh** `[1, 2, A]`, copies it → `[1, 2, A, B]`, assigns `array`, and releases `lock`.\n4. **Zero lost updates, zero corruption** — and while both writers fought for `lock`, 100 reader threads kept iterating over their snapshots without stalling for a single nanosecond!',
    answerMarkdown: [
      '- Mutating threads **serialize** on the internal `lock` (one writer executes at a time).',
      '- Each writer sees the **latest published array** from the previous writer, copies it, applies its change, and swaps `volatile array` — **zero lost updates**.',
      '- **Readers never wait** for contending writers.',
      '- Under heavy write contention, copying + lock contention causes severe latency and GC churn.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ConcurrentWritersDemo {
    public static void main(String[] args) throws InterruptedException {
        CopyOnWriteArrayList<String> list = new CopyOnWriteArrayList<>();
        int writers = 4, addsEach = 250;
        CountDownLatch gun = new CountDownLatch(1);
        CountDownLatch done = new CountDownLatch(writers);
        ExecutorService pool = Executors.newFixedThreadPool(writers);

        for (int w = 1; w <= writers; w++) {
            int wid = w;
            pool.execute(() -> {
                try {
                    gun.await();
                    for (int i = 1; i <= addsEach; i++) {
                        list.add("W" + wid + "-" + i); // Serialized on internal lock!
                    }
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
        System.out.println("Expected: " + (writers * addsEach) + ", Actual: " + list.size());
    }
}
/*
Expected Output (all 1,000 concurrent writes preserved, zero lost updates!):
Expected: 1000, Actual: 1000
*/`,
    rubric: [
      'Explains writers serialize on internal lock and copy latest array',
      'Notes zero lost updates and unblocked concurrent readers',
    ],
  }),
  q({
    questionId: 'CON-COW-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does iteration work in CopyOnWriteArrayList?',
    hint: 'When `iterator()` is called, it **captures a `final Object[] snapshot = getArray()` reference** inside a **`COWIterator`** — then simply loops an `int cursor` over that **unchanging snapshot array** with **zero locking**!',
    mentalModel:
      'Because `iterator()` grabs a reference to the **exact immutable `Object[]` that existed at the moment `iterator()` was invoked**:\n- No lock is acquired before, during, or after the loop.\n- Even if writers call `add()`/`remove()` 500 times while you’re looping, the **writers allocate new arrays** — your `COWIterator.snapshot` array **never changes**!\n- **No `modCount` check** is needed, so `ConcurrentModificationException` is mathematically impossible!',
    answerMarkdown: [
      '- `list.iterator()` returns a **`COWIterator`** holding a direct reference (`final Object[] snapshot`) to the array present **when the iterator was created**.',
      '- Iteration reads `snapshot[cursor++]` with **zero locks** and **zero synchronization overhead**.',
      '- Subsequent writes swap `list.array` to a **new** array, leaving the iterator’s `snapshot` untouched.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class CowIterationMechanicsDemo {
    public static void main(String[] args) {
        CopyOnWriteArrayList<String> list = new CopyOnWriteArrayList<>(List.of("A", "B", "C"));

        // Captures snapshot = ["A", "B", "C"] at THIS exact moment:
        Iterator<String> it = list.iterator();

        // Mutate the list AFTER iterator creation (creates a NEW backing array ["A","B","C","D"]):
        list.add("D");
        list.remove("A");

        // Iterator still cleanly reads its original untouched snapshot!
        System.out.print("Iterator sees: ");
        while (it.hasNext()) {
            System.out.print(it.next() + " ");
        }
        System.out.println("\nActual list now: " + list);
    }
}
/*
Expected Output:
Iterator sees: A B C
Actual list now: [B, C, D]
*/`,
    rubric: [
      'Explains COWIterator captures final Object[] snapshot reference',
      'Explains zero locks and why writes create separate arrays',
    ],
  }),
  q({
    questionId: 'CON-COW-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a snapshot iterator, and why does it not throw ConcurrentModificationException?',
    hint: 'A **snapshot iterator** iterates over an **immutable frozen copy/reference** captured at `iterator()` creation time — **because the underlying snapshot NEVER mutates**, there is **no `modCount` mismatch** and **zero possibility of `ConcurrentModificationException`**!',
    mentalModel:
      'Contrast Java’s **3 iterator families** cleanly:\n1. **Fail-fast (`ArrayList`, `HashMap`):** Checks `expectedModCount != modCount` and **throws `ConcurrentModificationException`** on structural change.\n2. **Weakly consistent (`ConcurrentHashMap`, `ConcurrentLinkedQueue`):** Never throws `CME`; *may or may not* reflect concurrent edits made after creation.\n3. **Snapshot (`CopyOnWriteArrayList`, `CopyOnWriteArraySet`):** Never throws `CME`; **guaranteed** to see the **exact frozen state** from the moment `iterator()` was called — **never** sees concurrent writes made afterward!',
    answerMarkdown: [
      '- **Snapshot iterator:** Holds a frozen reference to the backing array captured at iterator creation.',
      '- **Why no `ConcurrentModificationException`:** Subsequent writes allocate a **new** array instead of mutating the iterator’s `snapshot` array — so there is no `modCount` check or structural conflict.',
      '- **Bonus trade-off:** Memory for the old `snapshot` array cannot be garbage-collected until the iterator finishes and is unreferenced.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class FailFastVsSnapshotDemo {
    public static void main(String[] args) {
        // 1. WITHOUT CopyOnWrite (ArrayList fail-fast): throws ConcurrentModificationException!
        List<String> arrayList = new ArrayList<>(List.of("X", "Y"));
        try {
            for (String s : arrayList) {
                arrayList.add("Z"); // Mutates modCount while iterating!
            }
        } catch (ConcurrentModificationException ex) {
            System.out.println("ArrayList threw: ConcurrentModificationException!");
        }

        // 2. WITH CopyOnWriteArrayList (snapshot iterator): NEVER throws CME!
        CopyOnWriteArrayList<String> cowList = new CopyOnWriteArrayList<>(List.of("X", "Y"));
        for (String s : cowList) {
            cowList.add("Z"); // Creates new array; current loop finishes over ["X", "Y"]!
            System.out.println("COW loop saw: " + s);
        }
        System.out.println("COW list after loop: " + cowList); // [X, Y, Z, Z]
    }
}
/*
Expected Output:
ArrayList threw: ConcurrentModificationException!
COW loop saw: X
COW loop saw: Y
COW list after loop: [X, Y, Z, Z]
*/`,
    rubric: [
      'Defines snapshot iterator and explains why CME cannot occur',
      'Contrasts fail-fast vs weakly consistent vs snapshot iterators',
    ],
  }),
  q({
    questionId: 'CON-COW-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you modify a CopyOnWriteArrayList while iterating over it? What happens?',
    hint: '**Split the answer in TWO — classic interview trap!** **(1) Via the *list* (`list.add()` / `list.remove()`)** → **YES, completely safe!** (Iterator keeps reading the old snapshot.) **(2) Via the *iterator* (`it.remove()`, `it.set()`, `it.add()`)** → **NO! Throws `UnsupportedOperationException`!**',
    mentalModel:
      'Many candidates blindly say *"Yes, you can modify it!"* and walk right into the **`it.remove()` trap!** Be crystal clear:\n- **`list.remove(x)` / `list.add(x)` inside a `for-each` loop:** **ALLOWED and thread-safe!** Creates a new array; the current loop keeps reading its old snapshot untouched.\n- **`it.remove()` / `it.set(x)` / `it.add(x)` on `COWIterator`:** **Throws `UnsupportedOperationException`!** Because the iterator is just walking a read-only frozen snapshot array!',
    answerMarkdown: [
      '- **Modifying via the `List` (`list.add()` / `list.remove()`):** **YES** — safe, never throws `ConcurrentModificationException`, and does **not** affect the active iterator’s snapshot.',
      '- **Modifying via the `Iterator` (`it.remove()`, `it.set()`, `it.add()`):** **NO** — always throws **`UnsupportedOperationException`** because `COWIterator` is strictly read-only.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class ModifyDuringIterationDemo {
    public static void main(String[] args) {
        CopyOnWriteArrayList<String> list = new CopyOnWriteArrayList<>(List.of("A", "B", "C"));

        // 1. Modifying via LIST method during iteration -> ALLOWED!
        for (String item : list) {
            if ("B".equals(item)) {
                list.remove("B"); // Safe! Copies array without "B"; loop still finishes ["A","B","C"]!
            }
        }
        System.out.println("After list.remove('B'): " + list); // [A, C]

        // 2. Modifying via ITERATOR method -> THROWS UnsupportedOperationException!
        Iterator<String> it = list.iterator();
        it.next();
        try {
            it.remove(); // NOT supported on COWIterator!
        } catch (UnsupportedOperationException ex) {
            System.out.println("it.remove() threw: UnsupportedOperationException!");
        }
    }
}
/*
Expected Output:
After list.remove('B'): [A, C]
it.remove() threw: UnsupportedOperationException!
*/`,
    rubric: [
      'Distinguishes list.add()/remove() (SAFE) vs iterator.remove()/set()/add() (UnsupportedOperationException)',
    ],
  }),
  q({
    questionId: 'CON-COW-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How is CopyOnWriteArraySet internally implemented?',
    hint: '**Composition!** It simply wraps a private **`final CopyOnWriteArrayList<E> al`** — delegating `add(e)` to **`al.addIfAbsent(e)`** (which does an **`O(n)` linear scan** for duplicates before copying)!',
    mentalModel:
      'Think of `CopyOnWriteArraySet` as a **thin `Set` adapter over `CopyOnWriteArrayList`** (it does *not* use a `HashMap` like `HashSet`!). Because it has no hash table:\n- **`add(e)`** calls `al.addIfAbsent(e)` → **`O(n)` duplicate scan** + **`O(n)` array copy** if absent!\n- **`contains(e)`** → **`O(n)` linear scan** (fast only for **small sets**, e.g., < 50–100 elements!).\n- **Iteration order:** Preserves **insertion order** (unlike `HashSet`!), and inherits lock-free **snapshot iterators**!',
    answerMarkdown: [
      '- Internally delegates everything to a private **`CopyOnWriteArrayList<E> al`** (does **not** use hashing!).',
      '- **`add(e)`** calls **`al.addIfAbsent(e)`** to enforce uniqueness.',
      '- **Complexity:** `add()`, `remove()`, and `contains()` are all **`O(n)`** — suited **only for small, read-mostly sets**.',
      '- **Ordering:** Preserves **insertion order** (unlike `HashSet`).',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.CopyOnWriteArraySet;

public class CowSetInternalsDemo {
    public static void main(String[] args) {
        // Backed by CopyOnWriteArrayList<String> — NOT a HashMap!
        // Preserves insertion order; O(n) contains/add; ideal for small sets!
        CopyOnWriteArraySet<String> allowedRegions = new CopyOnWriteArraySet<>();
        System.out.println("add us-east: " + allowedRegions.add("us-east")); // true
        System.out.println("add eu-west: " + allowedRegions.add("eu-west")); // true
        System.out.println("add us-east: " + allowedRegions.add("us-east")); // false (duplicate!)

        // Iteration preserves insertion order: [us-east, eu-west]
        System.out.println("Regions (insertion order): " + allowedRegions);

        // For LARGE unique sets (10,000+ elements), use ConcurrentHashMap.newKeySet() (O(1)!) instead!
    }
}
/*
Expected Output:
add us-east: true
add eu-west: true
add us-east: false
Regions (insertion order): [us-east, eu-west]
*/`,
    rubric: [
      'States it delegates to CopyOnWriteArrayList and addIfAbsent()',
      'Notes O(n) complexity and insertion-order preservation',
      'Mentions ConcurrentHashMap.newKeySet() for large sets',
    ],
  }),
  q({
    questionId: 'CON-COW-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between CopyOnWriteArrayList and CopyOnWriteArraySet?',
    hint: 'Same exact COW engine! **`CopyOnWriteArrayList`** = **`List` (allows duplicates, indexed `get(i)` access)**. **`CopyOnWriteArraySet`** = **`Set` (unique elements only via `addIfAbsent()`, no index access)**!',
    mentalModel:
      'Because `CopyOnWriteArraySet` literally wraps a `CopyOnWriteArrayList`, they share the exact same snapshot-iterator and copy-on-write trade-offs — the only difference is the **collection contract**: duplicates + indexing (`List`) vs uniqueness (`Set`).',
    answerMarkdown: [
      '| Feature | `CopyOnWriteArrayList` | `CopyOnWriteArraySet` |',
      '| --- | --- | --- |',
      '| **Interface** | `List<E>` | `Set<E>` |',
      '| **Duplicates** | **Allowed** | **Not allowed** (`addIfAbsent`) |',
      '| **Indexed access** | **Yes** (`get(index)`, `set(index, e)`) | No |',
      '| **Insertion order** | Preserved | Preserved |',
      '| **`null` elements** | Allowed | Allowed (at most one) |',
      '| **`add()` cost** | `O(n)` copy | `O(n)` scan + `O(n)` copy |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class CowListVsCowSetDemo {
    public static void main(String[] args) {
        CopyOnWriteArrayList<String> cowList = new CopyOnWriteArrayList<>();
        CopyOnWriteArraySet<String>  cowSet  = new CopyOnWriteArraySet<>();

        cowList.add("A"); cowList.add("A"); // Duplicates allowed!
        cowSet.add("A");  cowSet.add("A");  // Duplicate rejected via addIfAbsent()!

        System.out.println("List: " + cowList + " (index 1=" + cowList.get(1) + ")"); // [A, A]
        System.out.println("Set:  " + cowSet);                                          // [A]
    }
}
/*
Expected Output:
List: [A, A] (index 1=A)
Set:  [A]
*/`,
    rubric: [
      'Contrasts List vs Set, duplicates, indexed access, and addIfAbsent() overhead',
    ],
  }),
  q({
    questionId: 'CON-COW-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the memory and performance limitations of Copy-On-Write collections?',
    hint: '**3 classic downsides:** **(1) High memory & GC churn** (`O(n)` full copy on every write!), **(2) Slow writes** (mutex serialization + `System.arraycopy`, `O(N²)` when adding in loops), and **(3) Eventual consistency only** (active snapshot iterators see stale data)!',
    mentalModel:
      'Keep these **3 concrete limits** ready:\n1. **Memory & GC spike:** Updating 1 element in a 100,000-element list temporarily allocates **2× the array memory** (old + new simultaneously!) and dumps the old array into GC!\n2. **Write cost:** Every write holds the mutex lock and copies `n` elements (`O(n)` per write, `O(N²)` for `N` individual adds!). Plus `CopyOnWriteArraySet.contains()` is **`O(n)`**, not `O(1)`.\n3. **Data staleness (eventual consistency):** A reader iterating a snapshot won’t see newly added or deleted elements until it creates a **new iterator**.',
    answerMarkdown: [
      '- **Memory overhead:** Writes briefly hold **two copies** of the backing array (plus long-lived snapshot iterators keep old arrays pinned from GC!).',
      '- **GC pressure:** Frequent writes allocate/discard massive arrays rapidly.',
      '- **Poor write throughput:** Every write is `O(n)` under a single lock (`O(n²)` if inserting in a loop).',
      '- **Stale reads during iteration:** Snapshot iterators reflect the state at creation time, not real-time mutations.',
    ].join('\n'),
    codeSnippet: `// Memory & GC math for a large CopyOnWriteArrayList:
// Suppose the list holds 1,000,000 Object references (~4-8 MB per backing array):
//   1. Single list.add(x) allocates a BRAND-NEW ~4-8 MB array (temporarily 2x RAM!)
//   2. Copies ALL 1,000,000 references with System.arraycopy() under the writer lock
//   3. Discards the old ~4-8 MB array into garbage collection
//   4. 1,000 writes/sec => ~4-8 GB/sec allocation rate -> severe G1GC pauses!
//
// Plus: any long-lived COWIterator holds the old array alive, blocking GC!
//
// Rule of thumb:
//   - Keep CopyOnWrite collections SMALL (dozens to low hundreds of items)
//   - Keep writes RARE (< 1% of operations)
//   - Always batch updates using addAll() / removeAll() instead of add() in a loop!`,
    rubric: [
      'Covers memory doubling/GC churn, O(n) write cost, and stale snapshot reads',
    ],
  }),
  q({
    questionId: 'CON-COW-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do CopyOnWriteArrayList and CopyOnWriteArraySet compare with Collections.synchronizedList() and Collections.synchronizedSet()?',
    hint: 'Biggest difference: **`synchronizedList/Set`** lock **BOTH reads AND writes** (and **STILL require manual `synchronized(list)` during iteration** or throw `CME`!). **`CopyOnWrite*`** have **lock-free reads** and **never throw `CME` during iteration** — at the cost of **`O(n)` array copies on writes**!',
    mentalModel:
      'Think of `Collections.synchronizedList(new ArrayList<>())` as the older, coarse-locked wrapper:\n- Every `get()`, `add()`, and `remove()` locks the whole list — **readers block other readers AND writers!**\n- **Worst trap:** Calling `for (var x : syncList)` is **NOT thread-safe** without wrapping the whole loop in **`synchronized (syncList) { ... }`** — otherwise it throws `ConcurrentModificationException`!\n- **`CopyOnWriteArrayList`** flips the trade-off: **zero locking on reads and iteration** (never throws `CME`!), ideal for read-heavy small lists; **pick `synchronizedList` (or `ConcurrentLinkedQueue` / `ConcurrentHashMap.newKeySet()`)** when writes are frequent and lists are large!',
    answerMarkdown: [
      '| Feature | `CopyOnWriteArrayList` / `Set` | `Collections.synchronizedList` / `Set` |',
      '| --- | --- | --- |',
      '| **Reads** | **Lock-free** (`volatile` read) | Locked (`synchronized (mutex)`) |',
      '| **Writes** | Locked + **`O(n)` full array copy** | Locked + **`O(1)` in-place mutation** |',
      '| **Iteration safety** | **Automatic** (snapshot, no `CME`) | **Manual `synchronized (list)` required!** |',
      '| **Iterator sees live writes?** | No (frozen snapshot) | Yes (while holding lock) |',
      '| **Best workload** | **Small, read-mostly** (listeners) | **Frequent writes**, larger lists |',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;

public class CowVsSynchronizedListDemo {
    public static void main(String[] args) {
        // 1. Collections.synchronizedList: MUST manually synchronize during iteration!
        List<String> syncList = Collections.synchronizedList(new ArrayList<>(List.of("A", "B")));
        synchronized (syncList) { // Forgetting this block risks ConcurrentModificationException!
            for (String s : syncList) {
                System.out.println("syncList item: " + s);
            }
        }

        // 2. CopyOnWriteArrayList: NO manual lock needed for reads or iteration!
        CopyOnWriteArrayList<String> cowList = new CopyOnWriteArrayList<>(List.of("A", "B"));
        for (String s : cowList) { // Lock-free snapshot, never throws CME!
            System.out.println("cowList item:  " + s);
        }
    }
}
/*
Expected Output:
syncList item: A
syncList item: B
cowList item:  A
cowList item:  B
*/`,
    rubric: [
      'Contrasts lock-free reads vs locked reads',
      'Highlights manual synchronized(list) required for iterating synchronizedList',
      'Contrasts O(n) copy writes vs in-place writes',
    ],
  }),
  q({
    questionId: 'CON-COW-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application maintains a list of event listeners. Reads happen frequently, but listeners are added or removed very rarely. Which collection would you choose and why?',
    hint: '**`CopyOnWriteArrayList`** (or **`CopyOnWriteArraySet`** if listeners must be unique)! It’s literally the **#1 textbook use case** for Copy-On-Write collections!',
    mentalModel:
      'Event listener registries have **small size** (usually 5–50 listeners), **massive read frequency** (every single event iterates over all listeners), and **tiny write frequency** (listeners register once at startup). **`CopyOnWriteArrayList`** (or **`CopyOnWriteArraySet`** if duplicate registrations should be ignored!) gives you **zero lock contention on every event dispatch**, **no `ConcurrentModificationException` even if a listener unsubscribes itself mid-callback**, and clean, bug-free code!',
    answerMarkdown: [
      '- **Choice:** **`CopyOnWriteArrayList`** (or **`CopyOnWriteArraySet`** to prevent duplicate listener registrations).',
      '- **Why:** Small size + 99% read iterations + rare startup writes → **lock-free event dispatch** and safe even if a listener removes itself during notification.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.CopyOnWriteArraySet;

public class ListenerRegistryDemo {
    interface EventListener { void onEvent(String event); }

    // Unique listeners, lock-free notification, safe even if a listener removes itself mid-loop!
    private final CopyOnWriteArraySet<EventListener> listeners = new CopyOnWriteArraySet<>();

    public void register(EventListener l)   { listeners.add(l); }
    public void unregister(EventListener l) { listeners.remove(l); }

    public void fireEvent(String event) {
        for (EventListener listener : listeners) {
            listener.onEvent(event); // Zero locks, zero ConcurrentModificationException!
        }
    }

    public static void main(String[] args) {
        ListenerRegistryDemo registry = new ListenerRegistryDemo();
        EventListener oneShot = new EventListener() {
            @Override public void onEvent(String event) {
                System.out.println("OneShot received: " + event + " (unregistering self!)");
                registry.unregister(this); // SAFE inside CopyOnWrite iteration!
            }
        };
        registry.register(oneShot);
        registry.register(e -> System.out.println("Logger received:  " + e));

        registry.fireEvent("USER_SIGNED_UP"); // Both notified!
        registry.fireEvent("ORDER_PLACED");   // Only Logger notified!
    }
}
/*
Expected Output:
OneShot received: USER_SIGNED_UP (unregistering self!)
Logger received:  USER_SIGNED_UP
Logger received:  ORDER_PLACED
*/`,
    rubric: [
      'Selects CopyOnWriteArrayList or CopyOnWriteArraySet',
      'Explains lock-free dispatch and self-removal safety',
    ],
  }),
  q({
    questionId: 'CON-COW-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Multiple threads iterate over a shared list while another thread frequently modifies it. How would CopyOnWriteArrayList handle this situation?',
    hint: '**Thread-safely without throwing `ConcurrentModificationException`!** Each reader iterates over its **own frozen snapshot**, while the writer copies and replaces the array — **just watch out for GC/CPU cost if writes are truly *frequent* and the list is large**!',
    mentalModel:
      'Functionally, `CopyOnWriteArrayList` handles this **effortlessly**: zero reader blocking, zero `ConcurrentModificationException`, each reader finishes iterating over the exact snapshot present when it called `iterator()`. **Performance caveat (senior bonus):** if *“frequently modifies”* means thousands of writes/sec on a big list, copying the entire array on every write will hammer CPU and G1GC — switch to **`ConcurrentLinkedQueue`**, **`ConcurrentHashMap`**, or **`ReadWriteLock`** if writes are hot!',
    answerMarkdown: [
      '- **Correctness:** 100% thread-safe; readers iterate lock-free over immutable snapshots without throwing `ConcurrentModificationException`.',
      '- **Consistency:** Readers do **not** see mutations made after their iterator was created.',
      '- **Performance warning:** If writes are genuinely **frequent** (especially on a large list), repeated `O(n)` copying causes heavy **GC churn** — consider `ReadWriteLock`, `ConcurrentLinkedQueue`, or `ConcurrentHashMap`.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ConcurrentIterAndModifyDemo {
    public static void main(String[] args) throws InterruptedException {
        CopyOnWriteArrayList<String> shared = new CopyOnWriteArrayList<>();
        shared.add("v1");
        shared.add("v2");

        // Reader captures snapshot ["v1", "v2"] and loops slowly while writer mutates!
        Thread reader = new Thread(() -> {
            System.out.println("[Reader] Starting iteration over snapshot...");
            for (String s : shared) {
                System.out.println("[Reader] saw: " + s);
                try { Thread.sleep(60); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
            System.out.println("[Reader] Finished with ZERO exceptions!");
        });

        Thread writer = new Thread(() -> {
            for (int i = 3; i <= 6; i++) {
                shared.add("v" + i); // Creates new array each time; never disturbs reader's snapshot!
            }
            System.out.println("[Writer] Added v3..v6 -> live size=" + shared.size());
        });

        reader.start();
        Thread.sleep(10);
        writer.start();
        reader.join();
        writer.join();
    }
}
/*
Expected Output:
[Reader] Starting iteration over snapshot...
[Reader] saw: v1
[Writer] Added v3..v6 -> live size=6
[Reader] saw: v2
[Reader] Finished with ZERO exceptions!
*/`,
    rubric: [
      'Explains lock-free snapshot safety (no CME)',
      'Flags GC/copying performance risk under frequent writes',
    ],
  }),
  q({
    questionId: 'CON-COW-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application stores millions of records in a CopyOnWriteArrayList, and every update causes performance degradation. What is the reason, and how would you improve it?',
    hint: '**Every single update copies millions of references (`O(n)`) under a single lock** — burning massive CPU and gigabytes of short-lived garbage! **Replace it** with **`ConcurrentHashMap`** (keyed lookup), **`ConcurrentLinkedQueue`** (FIFO), **`ArrayList` + `ReadWriteLock`**, or **batch updates (`addAll`)**!',
    mentalModel:
      'Storing **1,000,000+ elements** in `CopyOnWriteArrayList` is a textbook anti-pattern: one single `add()` or `remove()` locks the list, allocates a brand-new **4–8 MB array**, copies **all 1,000,000 pointers**, and dumps the old 4–8 MB array straight into GC! **How to fix it:**\n1. **Need key-based lookup/updates?** → **`ConcurrentHashMap`** (`O(1)` updates, zero full-array copies!).\n2. **Need sequential processing?** → **`ConcurrentLinkedQueue`** or bounded **`BlockingQueue`**.\n3. **Need indexed list with rare writes?** → **`ArrayList` + `ReentrantReadWriteLock`** (or **`StampedLock`**) — in-place `O(1)` writes!\n4. **If you MUST keep COW temporarily:** Batch writes with **`addAll()` / `removeAll()`** instead of calling `add()` in a loop.',
    answerMarkdown: [
      '- **Root cause:** Every single write copies the **entire multi-million-element array (`O(n)`)** under an exclusive lock → extreme CPU overhead, memory doubling, and **G1GC pause storms**.',
      '- **Fixes:**',
      '  - Key-value records → **`ConcurrentHashMap`** (`O(1)` per-bucket updates).',
      '  - Ordered queue/stream → **`ConcurrentLinkedQueue`** or bounded `BlockingQueue`.',
      '  - Large list needing reads/writes → **`ArrayList` + `ReentrantReadWriteLock`** (or `StampedLock`).',
      '  - Short-term mitigation → batch writes using `addAll()` / `removeAll()`.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;

public class ReplaceGiantCowListDemo {
    record Customer(long id, String name) {}

    public static void main(String[] args) {
        // WITHOUT fix (CATASTROPHIC at 1,000,000 records!):
        // CopyOnWriteArrayList<Customer> giant = new CopyOnWriteArrayList<>();
        // giant.add(new Customer(1_000_001, "Alice")); // Copies 1,000,000 refs!

        // WITH fix: ConcurrentHashMap gives O(1) concurrent updates & lock-free reads!
        ConcurrentHashMap<Long, Customer> fastStore = new ConcurrentHashMap<>();
        fastStore.put(1L, new Customer(1L, "Alice"));
        fastStore.put(2L, new Customer(2L, "Bob"));
        fastStore.put(1_000_001L, new Customer(1_000_001L, "Carol")); // O(1) — zero full copy!

        System.out.println("O(1) lookup: " + fastStore.get(1_000_001L));
    }
}
/*
Expected Output:
O(1) lookup: Customer[id=1000001, name=Carol]
*/`,
    rubric: [
      'Identifies O(n) full array copy, memory spike, and GC thrash',
      'Suggests ConcurrentHashMap, ConcurrentLinkedQueue, or ReadWriteLock alternatives',
    ],
  }),
  q({
    questionId: 'CON-COW-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A thread iterates over a CopyOnWriteArrayList while another thread adds a new element. Will the first thread see the newly added element? Explain.',
    hint: '**NO!** `COWIterator` holds a frozen reference to the **old array snapshot** created when `iterator()` was called — the new element lives in a **brand-new array**, so Thread 1 will only see it on a **fresh iterator**!',
    mentalModel:
      'Think of reading **Edition 1** of a printed magazine while the publisher releases **Edition 2**: your hands still hold Edition 1, so you **never** see the new article until you pick up a **new copy (`list.iterator()`)**! That’s why `CopyOnWriteArrayList` offers **snapshot consistency** (guaranteed stable view per iteration) rather than live updates mid-loop.',
    answerMarkdown: [
      '- **No.** The iterating thread will **not** see the newly added element.',
      '- **Why:** `iterator()` captured a reference to the **previous immutable array**. Adding an element created a **brand-new array** and reassigned `list.array`, leaving the active iterator’s snapshot unchanged.',
      '- To see the new element, the thread must obtain a **new `iterator()`** (or call `get()`/`forEach` again later).',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class SnapshotVisibilityDemo {
    public static void main(String[] args) {
        CopyOnWriteArrayList<String> list = new CopyOnWriteArrayList<>(List.of("one", "two"));

        // Thread 1 takes snapshot ["one", "two"]:
        Iterator<String> firstIterator = list.iterator();

        // Thread 2 adds "three" (replaces backing array with NEW ["one", "two", "three"]):
        list.add("three");

        // firstIterator STILL points to ["one", "two"] -> does NOT see "three"!
        List<String> seenByFirst = new ArrayList<>();
        firstIterator.forEachRemaining(seenByFirst::add);

        // A NEW iterator sees the latest snapshot ["one", "two", "three"]:
        List<String> seenBySecond = new ArrayList<>();
        list.iterator().forEachRemaining(seenBySecond::add);

        System.out.println("First iterator saw:  " + seenByFirst);  // [one, two]
        System.out.println("Second iterator saw: " + seenBySecond); // [one, two, three]
    }
}
/*
Expected Output:
First iterator saw:  [one, two]
Second iterator saw: [one, two, three]
*/`,
    rubric: [
      'Clearly answers No and explains immutable snapshot reference',
      'Notes calling iterator() again sees the new element',
    ],
  }),
  q({
    questionId: 'CON-COW-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need a thread-safe collection that maintains unique elements and supports frequent concurrent reads. Would you choose CopyOnWriteArraySet? Why or why not?',
    hint: '**It depends on size & write rate!** **YES** for a **small, read-mostly set** (e.g., < 100 items, rare writes, insertion order). **NO** for a **large set or frequent `contains()` / writes** — pick **`ConcurrentHashMap.newKeySet()`** (`O(1)` lookup & updates!)!',
    mentalModel:
      'Give the interviewer a crisp **2-way trade-off**:\n- **Choose `CopyOnWriteArraySet`** when the set is **small** (say 5–50 listeners, feature flags, allowed roles), **writes are very rare**, and you want **lock-free snapshot iteration** in insertion order.\n- **Choose `ConcurrentHashMap.newKeySet()`** when the set is **large** (thousands/millions of user IDs, active sessions) OR has **frequent writes/`contains()` lookups** — because `CopyOnWriteArraySet` is backed by a **plain array**, making `contains()` and `add()` **`O(n)`** instead of **`O(1)`**!',
    answerMarkdown: [
      '- **Use `CopyOnWriteArraySet` IF:** Set is **small**, writes are **very rare**, and you need **snapshot iteration** or insertion order.',
      '- **Use `ConcurrentHashMap.newKeySet()` IF:** Set is **large** (hundreds/millions of items), needs **`O(1)` `contains()`/`add()`**, or has **frequent updates**.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;

public class UniqueConcurrentSetChoiceDemo {
    public static void main(String[] args) {
        // Case 1: Small, rarely changing set (e.g., 5 whitelisted admin roles) -> CopyOnWriteArraySet
        Set<String> adminRoles = new CopyOnWriteArraySet<>(List.of("SUPER_ADMIN", "OPS_LEAD"));
        System.out.println("Small set contains OPS_LEAD? " + adminRoles.contains("OPS_LEAD")); // O(n) tiny

        // Case 2: Large, frequently checked/updated set (e.g., 500,000 active sessions) -> CHM KeySet!
        Set<String> activeSessions = ConcurrentHashMap.newKeySet();
        activeSessions.add("sess-1001");
        activeSessions.add("sess-1002");
        System.out.println("CHM KeySet contains sess-1001? " + activeSessions.contains("sess-1001")); // O(1)!
    }
}
/*
Expected Output:
Small set contains OPS_LEAD? true
CHM KeySet contains sess-1001? true
*/`,
    rubric: [
      'Differentiates small/read-mostly (CopyOnWriteArraySet) vs large/frequent writes (ConcurrentHashMap.newKeySet())',
    ],
  }),
  q({
    questionId: 'CON-COW-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application performs frequent writes and occasional reads on a shared list. Why might CopyOnWriteArrayList be a poor choice, and what alternatives would you consider?',
    hint: 'It’s the **exact opposite** of what COW was built for! Frequent writes trigger **constant `O(n)` array copies, lock serialization, and GC storms**. Use **`ArrayList` + `ReentrantLock`/`ReentrantReadWriteLock`**, **`Collections.synchronizedList`**, or **`ConcurrentLinkedQueue`**!',
    mentalModel:
      'Copy-On-Write **optimizes reads by punishing writes**. On a write-heavy workload, you pay the full `O(n)` copy penalty on **almost every operation** while barely ever enjoying the lock-free read benefit! Switch immediately to:\n- **`ConcurrentLinkedQueue` / `BlockingQueue`** if access is FIFO/queue-like.\n- **`ConcurrentHashMap`** if elements have unique IDs/keys.\n- **`ArrayList` guarded by `ReentrantLock` / `ReentrantReadWriteLock`** if you truly need random-access list indexing with fast `O(1)` amortized appends!',
    answerMarkdown: [
      '- **Why poor:** Write-heavy workloads pay **`O(n)` array copy + lock contention + heavy GC allocation** on almost every operation.',
      '- **Better alternatives:**',
      '  - **`ArrayList` + `ReentrantLock` / `ReentrantReadWriteLock`:** Amortized `O(1)` appends, zero full-copy churn.',
      '  - **`Collections.synchronizedList(new ArrayList<>())`:** Simple in-place updates (synchronize during iteration).',
      '  - **`ConcurrentLinkedQueue` / `BlockingQueue`:** If FIFO queue semantics fit.',
      '  - **`ConcurrentHashMap`:** If records can be keyed by ID.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.locks.*;

public class WriteHeavyListAlternativeDemo {
    private final List<String> data = new ArrayList<>();
    private final ReentrantReadWriteLock rwLock = new ReentrantReadWriteLock();

    // Fast amortized O(1) append — NO full array copy on every write!
    public void add(String item) {
        rwLock.writeLock().lock();
        try {
            data.add(item);
        } finally {
            rwLock.writeLock().unlock();
        }
    }

    // Multiple readers can still read concurrently when no writer is active!
    public String get(int index) {
        rwLock.readLock().lock();
        try {
            return data.get(index);
        } finally {
            rwLock.readLock().unlock();
        }
    }

    public static void main(String[] args) {
        WriteHeavyListAlternativeDemo store = new WriteHeavyListAlternativeDemo();
        store.add("event-1");
        store.add("event-2");
        System.out.println("Read index 1: " + store.get(1)); // event-2
    }
}
/*
Expected Output:
Read index 1: event-2
*/`,
    rubric: [
      'Explains COW optimizes reads at write cost',
      'Names appropriate write-heavy alternatives (ReadWriteLock, synchronizedList, ConcurrentLinkedQueue, ConcurrentHashMap)',
    ],
  }),
  q({
    questionId: 'CON-COW-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need consistent snapshot-based iteration without manually synchronizing readers. How would you implement this using CopyOnWriteArrayList, and what trade-offs would you accept?',
    hint: 'Store data in **`CopyOnWriteArrayList`**, capture **`list.iterator()`** (or `toArray()`) once per read pass — **zero reader locks, consistent point-in-time view** — accepting **`O(n)` write copies, GC churn, eventual consistency, and read-only iterators**!',
    mentalModel:
      'Every call to `configList.iterator()` hands the reader a **point-in-time immutable snapshot** with **zero `synchronized` blocks**! You get 100% consistent iteration (no half-updated lists, no `ConcurrentModificationException`, no reader blocking). **Trade-offs you explicitly accept:**\n1. Expensive **`O(n)` array copies** on every write (keep the list small & batch writes with `addAll()`).\n2. **Old snapshot memory stays alive** until the slowest active iterator finishes (so don’t hold iterators open for minutes!).\n3. **Slightly stale reads** during concurrent updates.\n4. **`it.remove()` / `it.set()` unsupported** (`UnsupportedOperationException`).',
    answerMarkdown: [
      '- **Implementation:** Store items in `CopyOnWriteArrayList`, call `list.iterator()` (or `for-each`) with **no external locks** — guaranteed point-in-time snapshot per pass.',
      '- **Accepted trade-offs:**',
      '  - `O(n)` copy cost and memory/GC overhead on every write.',
      '  - Long-lived iterators retain old arrays from GC.',
      '  - Readers see a slightly stale view if a write occurs mid-iteration.',
      '  - Iterator is read-only (`UnsupportedOperationException` on `remove`/`set`/`add`).',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class ConsistentSnapshotConfigDemo {
    private final CopyOnWriteArrayList<String> routingRules = new CopyOnWriteArrayList<>();

    // Rare admin reload: replace all rules atomically in ONE snapshot swap!
    public void replaceRules(List<String> newRules) {
        // Note: prefer clear+addAll or AtomicReference<List<String>> for truly atomic full swap!
        routingRules.clear();
        routingRules.addAll(newRules);
    }

    // Hot request path: consistent snapshot iteration, ZERO reader synchronization!
    public List<String> snapshotRules() {
        List<String> result = new ArrayList<>();
        for (String rule : routingRules) { // Guaranteed immutable snapshot for this loop!
            result.add(rule);
        }
        return result;
    }

    public static void main(String[] args) {
        ConsistentSnapshotConfigDemo router = new ConsistentSnapshotConfigDemo();
        router.replaceRules(List.of("/api/v1 -> svc-a", "/api/v2 -> svc-b"));
        System.out.println("Consistent snapshot: " + router.snapshotRules());
    }
}
/*
Expected Output:
Consistent snapshot: [/api/v1 -> svc-a, /api/v2 -> svc-b]
*/`,
    rubric: [
      'Shows lock-free snapshot iteration via CopyOnWriteArrayList',
      'Lists all trade-offs: O(n) write copy, retained old arrays, staleness, read-only iterator',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-COW-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when you call iterator.remove() on an iterator obtained from CopyOnWriteArrayList?',
    hint: 'Remember: `COWIterator` walks a read-only **frozen snapshot**!',
    mentalModel:
      '`list.remove(x)` is **safe**, **but `iterator.remove()` ALWAYS throws `UnsupportedOperationException`** on `CopyOnWriteArrayList` / `CopyOnWriteArraySet`!',
    answerMarkdown: 'It throws **`UnsupportedOperationException`** because snapshot iterators do not support mutation.',
    codeSnippet: `CopyOnWriteArrayList<String> list = new CopyOnWriteArrayList<>(List.of("A", "B"));

// SAFE: modifying via the LIST method during iteration (copies array; loop unaffected)
for (String s : list) {
    if ("B".equals(s)) list.remove("B");
}
System.out.println("After list.remove(): " + list); // [A]

// UNSUPPORTED: modifying via the ITERATOR (COWIterator is strictly read-only!)
Iterator<String> it = list.iterator();
it.next();
try {
    it.remove(); // Throws java.lang.UnsupportedOperationException!
} catch (UnsupportedOperationException ex) {
    System.out.println("it.remove() threw UnsupportedOperationException!");
}`,
    options: [
      { id: 'A', text: 'Removes the element safely from the backing array' },
      { id: 'B', text: 'Throws ConcurrentModificationException' },
      { id: 'C', text: 'Throws UnsupportedOperationException' },
      { id: 'D', text: 'Removes the element only from the snapshot copy' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows COWIterator.remove() throws UnsupportedOperationException'],
    tags: ['Concurrency', 'CopyOnWriteArrayList', 'MCQ'],
  }),
  q({
    questionId: 'CON-COW-022',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which collection backs CopyOnWriteArraySet internally in the JDK?',
    hint: 'Does it use a `HashMap` or a `CopyOnWriteArrayList`?',
    mentalModel:
      '**`CopyOnWriteArraySet`** wraps a private **`CopyOnWriteArrayList`** and prevents duplicates via **`addIfAbsent()`** (so `contains()` and `add()` are `O(n)`!).',
    answerMarkdown: 'It is backed internally by **`CopyOnWriteArrayList`**.',
    codeSnippet: `// Simplified mirror of JDK CopyOnWriteArraySet internals:
//   public class CopyOnWriteArraySet<E> extends AbstractSet<E> {
//       private final CopyOnWriteArrayList<E> al = new CopyOnWriteArrayList<>();
//
//       public boolean add(E e) {
//           return al.addIfAbsent(e); // O(n) linear scan + O(n) array copy!
//       }
//       public boolean contains(Object o) {
//           return al.contains(o);    // O(n) linear scan (NOT O(1) hashing!)
//       }
//   }
//
// Result: preserves insertion order, great for SMALL sets, slow for large sets!
// For large thread-safe unique sets, use ConcurrentHashMap.newKeySet() (O(1)!).`,
    options: [
      { id: 'A', text: 'ConcurrentHashMap' },
      { id: 'B', text: 'CopyOnWriteArrayList' },
      { id: 'C', text: 'HashSet' },
      { id: 'D', text: 'ConcurrentSkipListSet' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows CopyOnWriteArraySet delegates to CopyOnWriteArrayList'],
    tags: ['Concurrency', 'CopyOnWriteArraySet', 'MCQ'],
  }),
  q({
    questionId: 'CON-COW-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why is calling cowList.add(item) inside a loop of 10,000 items much slower than calling cowList.addAll(batchOf10000)?',
    hint: 'How many array copies happen in each approach?',
    mentalModel:
      'Calling `add()` in a loop makes **10,000 separate full array copies (`O(n²)`)**! Calling **`addAll()`** acquires the lock once and makes **exactly 1 copy**!',
    answerMarkdown: '`add()` in a loop performs **10,000 full array copies (`O(n²)`)**, whereas `addAll()` copies the array **only once**.',
    codeSnippet: `List<Integer> batch = List.of(1, 2, 3, 4, 5); // Imagine 10,000 items!

// SLOW (O(n^2) total work!): copies backing array on EVERY single iteration
CopyOnWriteArrayList<Integer> slow = new CopyOnWriteArrayList<>();
for (Integer x : batch) {
    slow.add(x); // 10,000 locks + 10,000 full array copies!
}

// FAST (O(n) total work!): acquires lock ONCE and copies array ONCE!
CopyOnWriteArrayList<Integer> fast = new CopyOnWriteArrayList<>();
fast.addAll(batch); // 1 lock + 1 Arrays.copyOf()!

System.out.println("Same contents: " + slow.equals(fast)); // true`,
    options: [
      { id: 'A', text: 'add() uses a slower hash function than addAll()' },
      { id: 'B', text: 'add() copies the entire array on every iteration (O(n²)), whereas addAll() copies once' },
      { id: 'C', text: 'addAll() skips thread synchronization entirely' },
      { id: 'D', text: 'add() blocks all reader threads until the loop finishes' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows batch addAll() avoids O(n^2) repeated copies'],
    tags: ['Concurrency', 'CopyOnWriteArrayList', 'Performance', 'MCQ'],
  }),
  q({
    questionId: 'CON-COW-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'A thread calls Iterator<String> it = cowList.iterator() when cowList contains ["A", "B"]. Another thread immediately calls cowList.add("C"). What does `it` yield?',
    hint: 'Snapshot iterator semantics!',
    mentalModel:
      '`it` captured a frozen reference to **`["A", "B"]`** when created. Adding `"C"` created a **new** array, so `it` only yields **`"A"` and `"B"`**!',
    answerMarkdown: 'It yields only **`"A"` and `"B"`** because it reads the immutable snapshot captured when `iterator()` was called.',
    codeSnippet: `CopyOnWriteArrayList<String> list = new CopyOnWriteArrayList<>(List.of("A", "B"));

// Captures frozen reference to snapshot = ["A", "B"]:
Iterator<String> it = list.iterator();

// Creates a BRAND-NEW backing array ["A", "B", "C"]; old array untouched!
list.add("C");

// Active iterator STILL sees only ["A", "B"]!
System.out.print("Iterator sees: ");
while (it.hasNext()) System.out.print(it.next() + " "); // A B
System.out.println("\nLive list is:  " + list);         // [A, B, C]`,
    options: [
      { id: 'A', text: '"A", "B", "C"' },
      { id: 'B', text: '"A", "B"' },
      { id: 'C', text: 'Throws ConcurrentModificationException' },
      { id: 'D', text: 'Undefined behavior depending on CPU cache' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows snapshot iterator does not see subsequent adds'],
    tags: ['Concurrency', 'CopyOnWriteArrayList', 'SnapshotIterator', 'MCQ'],
  }),
];
