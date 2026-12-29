import type { Question } from '../types.js';

const TS = '2026-12-29T07:00:00.000Z';
const BATCH = 'CJ-JCF-54';
const CONCEPT = 'core-java.java-fundamentals.java-collections-framework';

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
    groupName: 'Java fundamentals',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Collections', 'JCF'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const COLLECTIONS_FRAMEWORK_PART1: Question[] = [
  q({
    questionId: 'CJ-JCF-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Java Collections Framework? Why do we need it?',
    hint: 'Unified architecture of **interfaces + implementations + algorithms** for storing and manipulating groups of objects dynamically.',
    mentalModel:
      'When an interviewer asks me this, I frame the Java Collections Framework (JCF) as Java’s standard **toolkit for working with groups of objects**. Before JCF arrived in Java 1.2, we only had fixed-size arrays plus mismatched legacy classes like `Vector`, `Hashtable`, and `Stack` — each with different method names and no common contract. JCF solved that by giving us three clean pieces: **interfaces** (`List`, `Set`, `Queue`, `Map`) that define *what* you can do, **implementations** (`ArrayList`, `HashSet`, `ArrayDeque`, `HashMap`) tuned for different speed/memory trade-offs, and **reusable algorithms** (`Collections.sort()`, `binarySearch()`, Streams) that work across all of them. Because it’s standardized and battle-tested, you write less boilerplate, swap data structures without rewriting callers, and get predictable Big-O performance.',
    answerMarkdown: [
      '**Three pillars of JCF (`java.util`):**',
      '1. **Interfaces:** `Collection`, `List`, `Set`, `Queue`, `Deque`, `Map` — decouple API contracts from storage details.',
      '2. **Implementations:** Dynamic arrays (`ArrayList`), linked nodes (`LinkedList`), hash tables (`HashMap`, `HashSet`), red-black trees (`TreeMap`, `TreeSet`), heaps (`PriorityQueue`), concurrent structures (`ConcurrentHashMap`).',
      '3. **Algorithms:** Polymorphic helpers in `Collections` & `Arrays` (sorting, searching, shuffling, immutable views).',
      '',
      '**Why we need it:** Fixed-size arrays cannot grow/shrink, lack built-in deduplication, key-value lookup, sorting, or thread-safe variants.',
    ].join('\n'),
    codeSnippet: `// WITHOUT JCF: fixed-size array requires manual resizing & linear searches
String[] users = new String[2];
users[0] = "Asha";
users[1] = "Ravi";
// users[2] = "Meera"; // Throws ArrayIndexOutOfBoundsException!

// WITH JCF: dynamic sizing, O(1) lookup, deduplication, and rich helpers
List<String> userList = new ArrayList<>(List.of("Asha", "Ravi"));
userList.add("Meera");                              // Grows automatically
Set<String> uniqueEmails = new HashSet<>();         // O(1) duplicate prevention
Map<String, String> userById = new HashMap<>();     // O(1) key -> value lookup`,
    rubric: ['Names interfaces + implementations + algorithms', 'Explains advantages over fixed arrays/legacy classes'],
    tags: ['Collections', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-JCF-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Collection` and `Collections` in Java?',
    hint: '**Interface** (root container type) vs **utility class** (static helper methods).',
    mentalModel:
      'This is a classic quick warm-up question, so I keep it super crisp: **`Collection`** (singular) is an **interface** in `java.util` that sits at the top of the `List`, `Set`, and `Queue` hierarchy — it defines container operations like `add()`, `remove()`, `size()`, and `iterator()`. **`Collections`** (plural) is a **`final` utility class** in `java.util` with a private constructor that provides **static helper methods** to operate *on* collections — things like `sort()`, `reverse()`, `synchronizedList()`, `unmodifiableList()`, `max()`, and `emptyList()`.',
    answerMarkdown: [
      '| Aspect | `Collection` | `Collections` |',
      '| :--- | :--- | :--- |',
      '| **Type** | **Interface** (`java.util.Collection<E>`) | **`final` Utility Class** (`java.util.Collections`) |',
      '| **Purpose** | Root contract for single-element containers (`List`, `Set`, `Queue`) | Provides static algorithms & wrappers |',
      '| **Instantiable?** | Implemented by classes like `ArrayList`, `HashSet` | Private constructor — call static methods only |',
      '| **Examples** | `add()`, `remove()`, `contains()`, `size()`, `stream()` | `sort()`, `shuffle()`, `reverse()`, `min()`, `max()`, `unmodifiableList()` |',
    ].join('\n'),
    codeSnippet: `// Collection (interface) — represents a group of elements
Collection<Integer> nums = new ArrayList<>();
nums.add(30);
nums.add(10);
nums.add(20);

// Collections (utility class) — static algorithms operating on a collection
List<Integer> list = new ArrayList<>(nums);
Collections.sort(list);                           // [10, 20, 30]
int maxVal = Collections.max(list);               // 30
List<Integer> readOnly = Collections.unmodifiableList(list);`,
    rubric: ['Distinguishes interface vs final utility class', 'Gives concrete method examples for each'],
    tags: ['Collections', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-JCF-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Explain the hierarchy of the Java Collections Framework.',
    hint: 'Two separate roots: **`Iterable → Collection`** (`List`, `Set`, `Queue`) and **`Map`** (separate!).',
    mentalModel:
      'I always draw the JCF hierarchy as **two separate trees** because interviewers love checking whether you know `Map` does *not* extend `Collection`. Tree 1 starts at **`Iterable<E>`**, extended by **`Collection<E>`**, which branches into three core interfaces: **`List<E>`** (ordered, duplicates allowed: `ArrayList`, `LinkedList`, `Vector`/`Stack`), **`Set<E>`** (unique elements: `HashSet`, `LinkedHashSet`, `SortedSet → NavigableSet → TreeSet`), and **`Queue<E>`** (processing order: `PriorityQueue`, plus **`Deque<E>`** implemented by `ArrayDeque` and `LinkedList`). Tree 2 is **`Map<K, V>`** for key-value pairs — implemented by `HashMap`, `LinkedHashMap`, `Hashtable`, `SortedMap → NavigableMap → TreeMap`, and `ConcurrentHashMap`. `Map` stays separate because single-element methods like `add(E)` don’t make sense for key-value pairs.',
    answerMarkdown: [
      '- **`Iterable<E>` → `Collection<E>`**',
      '  - **`List<E>`:** `ArrayList`, `LinkedList`, `Vector` (`Stack`), `CopyOnWriteArrayList`',
      '  - **`Set<E>`:** `HashSet`, `LinkedHashSet`, `SortedSet` → `NavigableSet` → `TreeSet`, `CopyOnWriteArraySet`',
      '  - **`Queue<E>`:** `PriorityQueue`, `Deque<E>` (`ArrayDeque`, `LinkedList`)',
      '- **`Map<K, V>` *(does NOT extend `Collection`)*:**',
      '  - `HashMap`, `LinkedHashMap`, `Hashtable`, `WeakHashMap`',
      '  - `SortedMap` → `NavigableMap` → `TreeMap`',
      '  - `ConcurrentMap` → `ConcurrentHashMap`',
      '',
      '**Why `Map` is separate:** `Map` stores `(key, value)` entries (`put(k, v)`), not standalone elements (`add(e)`). You view it as collections via `keySet()`, `values()`, and `entrySet()`.',
    ].join('\n'),
    codeSnippet: `// Tree 1: Collection hierarchy
Iterable<String> it = new ArrayList<>();
List<String> list   = new ArrayList<>();       // Ordered, duplicates OK
Set<String> set     = new LinkedHashSet<>();   // Unique, insertion-ordered
Queue<String> queue = new ArrayDeque<>();      // FIFO / Deque

// Tree 2: Map hierarchy (separate root!)
Map<String, Integer> scores = new HashMap<>();
scores.put("Asha", 95);
Set<String> keys = scores.keySet();            // View as Set
Collection<Integer> vals = scores.values();    // View as Collection
Set<Map.Entry<String, Integer>> entries = scores.entrySet();`,
    rubric: ['Covers Iterable -> Collection -> List/Set/Queue/Deque', 'Places Map outside Collection and explains why'],
    tags: ['Collections', 'Hierarchy'],
  }),
  q({
    questionId: 'CJ-JCF-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `List`, `Set`, `Queue`, and `Map`?',
    hint: 'Compare **duplicates, ordering, null handling, lookup style, and real-world use case**.',
    mentalModel:
      'I answer this with a quick mental model for each: **`List`** is an ordered sequence that allows duplicates and supports index access (`cartItems.get(0)`). **`Set`** is a mathematical bag of **unique** elements — great for deduplicating email addresses or tags. **`Queue`** is a waiting line designed for adding at one end and removing/processing from the other in FIFO or priority order (job schedulers, BFS). **`Map`** is a dictionary pairing unique keys to values for instant lookup (`usersById.get(id)`).',
    answerMarkdown: [
      '| Interface | Duplicates? | Ordering | Key-Value? | Typical Use Case |',
      '| :--- | :--- | :--- | :--- | :--- |',
      '| **`List`** | Yes | Insertion order (indexed) | No | Shopping cart items, search results |',
      '| **`Set`** | **No** | Depends (`HashSet` none, `LinkedHashSet` insertion, `TreeSet` sorted) | No | Unique emails, role names, visited IDs |',
      '| **`Queue`** | Yes | FIFO or Priority (`PriorityQueue`) | No | Task scheduling, message buffers, BFS |',
      '| **`Map`** | Keys: **No** · Values: Yes | Depends (`HashMap` none, `LinkedHashMap` insertion/access, `TreeMap` sorted) | **Yes** | Caches, ID → Entity lookup, counters |',
    ].join('\n'),
    codeSnippet: `List<String> cart = new ArrayList<>(List.of("Pen", "Pen", "Book")); // Keeps duplicate "Pen"
Set<String> tags  = new HashSet<>(Set.of("java", "spring"));         // Ignores duplicates
Queue<String> jobs = new ArrayDeque<>();
jobs.offer("send-email");                                            // FIFO enqueue
String next = jobs.poll();                                           // FIFO dequeue
Map<Long, String> byId = Map.of(101L, "Asha", 102L, "Ravi");         // Key -> Value lookup`,
    rubric: ['Distinguishes duplicates, order, and primary access pattern for all 4'],
    tags: ['Collections', 'Comparison'],
  }),
  q({
    questionId: 'CJ-JCF-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between an Array and an `ArrayList`?',
    hint: 'Fixed vs dynamic size, primitives vs objects, `.length` vs `.size()`, speed/memory.',
    mentalModel:
      'Think of an **array** (`int[]`) as a fixed row of numbered lockers — blazing fast, can hold raw primitives like `int` with zero boxing overhead, and its length never changes once allocated. An **`ArrayList`** wraps an `Object[]` under the hood and **grows automatically** when you run out of space (by 1.5× in Java), supports rich methods (`add`, `remove`, `contains`, `stream`), and enforces compile-time type safety with Generics — though it stores **objects only** (so `ArrayList<Integer>` boxes every `int`).',
    answerMarkdown: [
      '| Aspect | Array (`T[]` / `int[]`) | `ArrayList<T>` |',
      '| :--- | :--- | :--- |',
      '| **Size** | **Fixed** at creation | **Dynamic** (grows by `1.5×`) |',
      '| **Primitives?** | **Yes** (`int[]`, `double[]`) | **No** (needs Wrappers: `Integer`, `Double`) |',
      '| **Length check** | `arr.length` (field) | `list.size()` (method) |',
      '| **Generics?** | Covariant; no generic arrays (`new T[]` invalid) | Full Generics support (invariant) |',
      '| **Rich API?** | Minimal (`Arrays` helper) | Built-in `add`, `remove`, `sort`, `stream` |',
      '| **Performance** | Slightly faster for tight primitive loops | Tiny boxing/indirection overhead |',
    ].join('\n'),
    codeSnippet: `// Primitive array: fixed size, zero boxing overhead
int[] scores = new int[3];
scores[0] = 90;
int len = scores.length;          // Field (not a method!)

// ArrayList: dynamic size, rich API, Wrapper objects
List<Integer> dynamicScores = new ArrayList<>();
dynamicScores.add(90);            // Autoboxes int -> Integer
dynamicScores.add(95);
dynamicScores.remove(Integer.valueOf(90));
int count = dynamicScores.size(); // Method`,
    rubric: ['Covers fixed vs dynamic, primitives vs wrappers, .length vs .size()'],
    tags: ['Collections', 'ArrayList'],
  }),
  q({
    questionId: 'CJ-JCF-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ArrayList` and `LinkedList`?',
    hint: 'Contiguous array vs doubly-linked nodes — and mention **CPU cache locality** (why `ArrayList` usually wins even in the middle!).',
    mentalModel:
      'Textbook-wise, **`ArrayList`** uses a contiguous resizable `Object[]`, giving **`O(1)` random access (`get(i)`)** and `O(n)` middle inserts/deletes due to array shifting; **`LinkedList`** uses doubly-linked `Node` objects (each holding `prev`, `item`, `next`), giving **`O(1)` insert/delete at the head or tail** (or via an existing `ListIterator`) and **`O(n)` random access** because it must traverse nodes. In *real-world JVM performance*, I always add a senior detail: **`ArrayList` almost always beats `LinkedList`** even for moderate inserts because contiguous memory is massively **CPU-cache friendly** and uses far less memory per element (no `Node` object header + 2 extra pointers!).',
    answerMarkdown: [
      '| Operation / Trait | `ArrayList` | `LinkedList` |',
      '| :--- | :--- | :--- |',
      '| **Backing structure** | Resizable `Object[]` | Doubly-linked list (`prev`, `item`, `next`) |',
      '| **`get(index)`** | **`O(1)`** | `O(n)` (walks from nearest end) |',
      '| **`add(e)` (end)** | Amortized **`O(1)`** | `O(1)` |',
      '| **`add(0, e)` / `remove(0)`** | `O(n)` (shifts array) | **`O(1)`** |',
      '| **`add(mid, e)` (by index)** | `O(n)` (`System.arraycopy`, cache-friendly) | `O(n)` to traverse + `O(1)` relink |',
      '| **Memory per element** | Low (~4B ref on compressed oops) | High (~24B–32B extra `Node` + 2 refs) |',
      '| **Interfaces** | `List`, `RandomAccess` | `List`, **`Deque`**, `Queue` |',
    ].join('\n'),
    codeSnippet: `// ArrayList: contiguous memory — O(1) index jump, compact & cache-friendly
List<String> arrayList = new ArrayList<>();
arrayList.add("A");
arrayList.add("B");
String item = arrayList.get(0); // O(1) direct array offset: elementData[0]

// LinkedList: doubly-linked nodes — implements BOTH List and Deque
LinkedList<String> linked = new LinkedList<>();
linked.addFirst("Head");        // O(1) head insert (no shifting!)
linked.addLast("Tail");         // O(1) tail insert
System.out.println(item + " | " + linked); // A | [Head, Tail]

// Tip: For a pure Queue/Deque/Stack, ArrayDeque is faster than LinkedList!`,
    rubric: ['Contrasts backing structures and Big-O', 'Mentions memory overhead / CPU cache locality'],
    tags: ['Collections', 'ArrayList', 'LinkedList'],
  }),
  q({
    questionId: 'CJ-JCF-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ArrayList` and `Vector`?',
    hint: 'Non-synchronized vs synchronized legacy (Java 1.0), **1.5× vs 2×** growth, and why `Vector` is obsolete.',
    mentalModel:
      '`Vector` is basically Java 1.0’s legacy synchronized cousin of `ArrayList`. Almost every method on `Vector` is marked `synchronized`, which makes single-threaded code slower due to unnecessary locking — and even in multithreaded code, compound actions like *check-then-add* still aren’t atomic without external locking! `ArrayList` (Java 1.2) is **unsynchronized** (fast), grows by **50% (`1.5×`)** instead of **`Vector`’s 100% (`2×`)**, and uses fail-fast `Iterator` rather than `Vector`’s legacy `Enumeration`. For thread-safe lists today, we use `CopyOnWriteArrayList` or `Collections.synchronizedList(new ArrayList<>())` instead of `Vector`.',
    answerMarkdown: [
      '| Aspect | `ArrayList` | `Vector` (Legacy) |',
      '| :--- | :--- | :--- |',
      '| **Thread-safe?** | No (faster) | Yes (every method `synchronized`) |',
      '| **Growth factor** | **`1.5×`** (`old + old >> 1`) | **`2×`** (doubles capacity) |',
      '| **Introduced** | Java 1.2 (JCF) | Java 1.0 (legacy) |',
      '| **Traversal** | `Iterator` / `ListIterator` (fail-fast) | `Enumeration` (not fail-fast) + `Iterator` |',
      '| **Modern choice?** | **Yes** | Avoid — use `CopyOnWriteArrayList` or `synchronizedList` |',
    ].join('\n'),
    codeSnippet: `// Legacy Java 1.0 (avoid in new code — locks every method, grows 2x):
List<String> legacy = new Vector<>();

// Modern replacements depending on concurrency needs:
List<String> singleThread = new ArrayList<>();                             // Default (1.5x growth)
List<String> syncList     = Collections.synchronizedList(new ArrayList<>()); // External lock on iterate!
List<String> readHeavy    = new CopyOnWriteArrayList<>();                  // Lock-free snapshot reads`,
    rubric: ['Compares synchronization, 1.5x vs 2x growth, legacy status, modern replacements'],
    tags: ['Collections', 'ArrayList', 'Vector'],
  }),
  q({
    questionId: 'CJ-JCF-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `HashSet`, `LinkedHashSet`, and `TreeSet`?',
    hint: 'Compare **backing structure, ordering, `null` support, and Big-O**.',
    mentalModel:
      'All three guarantee **no duplicates**, so I pick between them purely based on **ordering** and **performance**. **`HashSet`** (backed by `HashMap`) gives the fastest **`O(1)`** average operations with *no order guarantee* and allows one `null`. **`LinkedHashSet`** (backed by `LinkedHashMap`) keeps **`O(1)`** speed while remembering **insertion order** via a doubly-linked list across entries, and also allows one `null`. **`TreeSet`** (backed by `TreeMap`, a Red-Black Tree) keeps elements **sorted** (`Comparable` or `Comparator`) at **`O(log n)`** cost and **forbids `null`** (since it needs to compare elements!).',
    answerMarkdown: [
      '| Trait | `HashSet` | `LinkedHashSet` | `TreeSet` |',
      '| :--- | :--- | :--- | :--- |',
      '| **Backing Map** | `HashMap` | `LinkedHashMap` | `TreeMap` (Red-Black Tree) |',
      '| **Ordering** | **None** (hash order) | **Insertion order** | **Sorted** (natural / `Comparator`) |',
      '| **`add` / `contains` / `remove`** | **`O(1)` avg** | **`O(1)` avg** | `O(log n)` |',
      '| **Allows `null`?** | Yes (1 `null`) | Yes (1 `null`) | **No** (`NullPointerException`) |',
      '| **Requirement** | `equals()` & `hashCode()` | `equals()` & `hashCode()` | `Comparable` or `Comparator` |',
    ].join('\n'),
    codeSnippet: `Set<String> hash   = new HashSet<>(List.of("C", "A", "B"));       // Unpredictable hash order
Set<String> linked = new LinkedHashSet<>(List.of("C", "A", "B")); // [C, A, B] (insertion order)
Set<String> tree   = new TreeSet<>(List.of("C", "A", "B"));       // [A, B, C] (sorted order)

System.out.println("HashSet:       " + hash);
System.out.println("LinkedHashSet: " + linked);
System.out.println("TreeSet:       " + tree);

tree.add("D");
// tree.add(null); // Throws NullPointerException when comparing!`,
    rubric: ['Compares backing Map, ordering, O(1) vs O(log n), null support'],
    tags: ['Collections', 'Set'],
  }),
  q({
    questionId: 'CJ-JCF-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is an `ArrayList`? How does it work internally?',
    hint: 'Mention `transient Object[] elementData`, lazy default capacity (`{}` → `10` on first `add`), and `modCount`.',
    mentalModel:
      'Under the hood, `ArrayList` is literally a dynamic wrapper around a **`transient Object[] elementData`** array and an `int size` counter. One subtle Java 8+ detail interviewers love: calling `new ArrayList<>()` does **not** immediately allocate 10 slots — it points to a shared empty array (`DEFAULTCAPACITY_EMPTY_ELEMENTDATA`) to save memory until you add your **first element**, at which point it allocates capacity **10**. After that, `add()` simply drops the item at `elementData[size++]`. When removing an element in the middle, `System.arraycopy()` shifts the remaining elements left by one and sets the last slot to `null` so Garbage Collection can reclaim the removed object.',
    answerMarkdown: [
      '- **Core fields:** `transient Object[] elementData`, `private int size`, and inherited `modCount` (for fail-fast iteration).',
      '- **Lazy allocation:** `new ArrayList<>()` starts with capacity `0` (shared empty array); the **first `add()`** allocates **10** slots.',
      '- **Why `transient`?** Custom `writeObject`/`readObject` serializes only the `size` occupied slots, skipping unused trailing capacity.',
      '- **On `remove(index)`:** Shifts elements left via `System.arraycopy()` and nulls out `elementData[--size]` to prevent memory leaks.',
    ].join('\n'),
    codeSnippet: `// Simplified view of OpenJDK ArrayList internals:
public class SimpleArrayList<E> {
    private Object[] elementData = {}; // Lazy empty array
    private int size = 0;

    public boolean add(E e) {
        if (size == elementData.length) {
            int newCap = (elementData.length == 0) ? 10
                       : elementData.length + (elementData.length >> 1); // 1.5x growth
            elementData = Arrays.copyOf(elementData, newCap);
        }
        elementData[size++] = e;
        return true;
    }
}`,
    rubric: ['Mentions Object[] elementData, lazy capacity 10, System.arraycopy + nulling last slot'],
    tags: ['Collections', 'ArrayList', 'Internals'],
  }),
  q({
    questionId: 'CJ-JCF-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `ArrayList` grow dynamically when its capacity is exceeded?',
    hint: 'Formula: `newCapacity = oldCapacity + (oldCapacity >> 1)` (**1.5×**), copied via `Arrays.copyOf()`.',
    mentalModel:
      'Whenever `size == elementData.length`, `ArrayList` calls its internal `grow()` method. It computes the new capacity using a fast bit-shift: **`oldCapacity + (oldCapacity >> 1)`**, which increases capacity by **50% (1.5×)** — so `10 → 15 → 22 → 33 → 49...`. Then it calls `Arrays.copyOf(elementData, newCapacity)` (backed by native `System.arraycopy`) to copy existing references into the new larger array. Even though a single resize takes `O(n)`, growing geometrically keeps the **amortized cost of `add()` at `O(1)`**. If you already know you’re loading 50,000 rows, pre-sizing with `new ArrayList<>(50_000)` avoids all intermediate copies and GC churn!',
    answerMarkdown: [
      '- **Growth formula:** `int newCapacity = oldCapacity + (oldCapacity >> 1);` (`≈ 1.5×`).',
      '- **Sequence:** `0 → 10 → 15 → 22 → 33 → 49 → 73...`',
      '- **Copy step:** `Arrays.copyOf(elementData, newCapacity)` allocates a new array and copies references.',
      '- **Amortized complexity:** Single resize is `O(n)`, amortized `add()` is **`O(1)`**.',
      '- **Production tip:** Pre-size with `new ArrayList<>(expectedCount)` when the rough count is known.',
    ].join('\n'),
    codeSnippet: `// WITHOUT pre-sizing: ~20 reallocations + copies for 100,000 elements!
List<Integer> slow = new ArrayList<>();

// WITH pre-sizing: 1 allocation, zero intermediate copies or GC garbage!
List<Integer> fast = new ArrayList<>(100_000);
for (int i = 0; i < 100_000; i++) {
    fast.add(i);
}`,
    rubric: ['Gives 1.5x bit-shift formula', 'Mentions Arrays.copyOf, amortized O(1), and pre-sizing optimization'],
    tags: ['Collections', 'ArrayList', 'Performance'],
  }),
  q({
    questionId: 'CJ-JCF-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `size()` and capacity in `ArrayList`?',
    hint: '`size()` = elements **actually stored**; capacity = length of the **internal backing array** (no public `capacity()` method!).',
    mentalModel:
      '**`size()`** tells you how many elements are *currently inside* the list (`0` for a brand-new list). **Capacity** is the total length of the internal `Object[]` allocated to hold elements *before* the next resize is needed. A nice detail to drop in an interview: `ArrayList` intentionally does **not** expose a public `capacity()` method (unlike `Vector`), though it *does* let you influence capacity via `new ArrayList<>(initialCapacity)`, `ensureCapacity(int)`, and `trimToSize()`.',
    answerMarkdown: [
      '- **`size()`:** Number of elements currently added (public method; starts at `0`).',
      '- **Capacity:** Allocated length of internal `elementData[]` (starts at `0`, becomes `10` on first `add`, then `15`, `22`, ...).',
      '- **Invariant:** Always `0 <= size() <= capacity`.',
      '- **Capacity controls:** `new ArrayList<>(cap)`, `list.ensureCapacity(cap)`, and `list.trimToSize()` (frees unused slots).',
    ].join('\n'),
    codeSnippet: `ArrayList<String> list = new ArrayList<>(20); // capacity = 20, size() = 0
list.add("Java");
list.add("Spring");
System.out.println(list.size()); // 2 (elements stored — 18 spare slots remain!)

list.trimToSize();               // Shrinks backing array capacity down to 2
list.ensureCapacity(100);        // Pre-grows backing array to avoid multiple resizes`,
    rubric: ['Distinguishes stored count vs backing array length', 'Mentions ensureCapacity() and trimToSize()'],
    tags: ['Collections', 'ArrayList'],
  }),
  q({
    questionId: 'CJ-JCF-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `remove(int index)` and `remove(Object o)` in `ArrayList`?',
    hint: 'The classic **`List<Integer>` overload trap** — `list.remove(1)` removes **index 1**, NOT the value `1`!',
    mentalModel:
      'I always call out the famous **`List<Integer>` overload trap** right away! `remove(int index)` deletes the element **at that position** and returns the removed element (`E`). `remove(Object o)` scans left-to-right for the **first matching element** using `.equals()`, deletes it, and returns a `boolean` (`true` if found). When you have a `List<Integer>`, calling `list.remove(2)` matches the exact primitive overload **`remove(int index)`**, NOT `remove(Object)` — so it removes whatever sits at index `2` instead of the number `2`! To remove the number `2`, wrap it as `Integer.valueOf(2)`.',
    answerMarkdown: [
      '| Method | Parameter | Behavior | Return Type |',
      '| :--- | :--- | :--- | :--- |',
      '| **`remove(int index)`** | Position (`0..size-1`) | Removes element at index; shifts right side left | `E` (removed element) |',
      '| **`remove(Object o)`** | Value | Removes **first** occurrence matching `.equals()` | `boolean` (`true` if removed) |',
      '',
      '**`List<Integer>` trap:** Exact primitive match wins overload resolution — always pass `Integer.valueOf(val)` to remove by value!',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = new ArrayList<>(List.of(10, 2, 30));

// TRAP: primitive '2' matches remove(int INDEX), NOT remove(Object)!
nums.remove(2);                  // Removes element at INDEX 2 (30) -> [10, 2]
System.out.println("After remove(2): " + nums);

// FIX: wrap with Integer.valueOf(2) to call remove(Object)!
nums.remove(Integer.valueOf(2)); // Removes VALUE 2 -> [10]
System.out.println("After remove(Integer.valueOf(2)): " + nums);`,
    rubric: ['Distinguishes return types & behavior', 'Demonstrates List<Integer> overload trap + Integer.valueOf fix'],
    tags: ['Collections', 'ArrayList', 'Trap'],
  }),
  q({
    questionId: 'CJ-JCF-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashSet` work internally? How does it prevent duplicate elements?',
    hint: 'Backed by a **`HashMap<E, Object>`** where your element is the **key** and a shared dummy `PRESENT` object is the value!',
    mentalModel:
      '`HashSet` doesn’t reimplement hashing at all — it simply delegates to a **`HashMap<E, Object>`**! Every element you pass to `set.add(e)` is stored as a **key** inside that internal `HashMap`, mapped to a single shared static dummy value called **`PRESENT`** (`new Object()`). Because `HashMap` guarantees unique keys using `hashCode()` (to find the bucket) and `equals()` (to detect equality inside the bucket), `HashSet` gets `O(1)` duplicate prevention for free. Calling `set.add(e)` calls `map.put(e, PRESENT) == null` — returning `true` if it was newly added, and `false` if the duplicate was already present!',
    answerMarkdown: [
      '- **Backing store:** `private transient HashMap<E, Object> map;`',
      '- **Dummy value:** `private static final Object PRESENT = new Object();` (1 object shared by every entry — zero wasted value allocations).',
      '- **Duplicate check:** `map.put(e, PRESENT)` checks **`hashCode()`** → bucket → **`equals()`**. If key already exists, `put` returns `PRESENT` (non-null), so `add(e)` returns **`false`** and keeps the set unique.',
      '- **Crucial rule:** Custom objects stored in a `HashSet` **must** override both `equals()` and `hashCode()` consistently.',
    ].join('\n'),
    codeSnippet: `// Inside OpenJDK HashSet:
private transient HashMap<E, Object> map;
private static final Object PRESENT = new Object();

public boolean add(E e) {
    return map.put(e, PRESENT) == null; // true if new, false if duplicate!
}

// Usage:
Set<String> emails = new HashSet<>();
System.out.println(emails.add("a@x.com")); // true  (map.put returned null)
System.out.println(emails.add("a@x.com")); // false (map.put returned PRESENT)`,
    rubric: ['Explains HashMap backing + PRESENT dummy object', 'Links duplicate detection to hashCode() & equals()'],
    tags: ['Collections', 'HashSet', 'Internals'],
  }),
  q({
    questionId: 'CJ-JCF-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `HashSet` and `TreeSet`?',
    hint: 'Hash table (`O(1)`, unordered, allows 1 `null`) vs Red-Black Tree (`O(log n)`, sorted, **no `null`**).',
    mentalModel:
      'Pick **`HashSet`** when you only care about **fast uniqueness** (`O(1)` `add`/`contains`) and don’t care about order — it relies on `equals()`/`hashCode()` and allows one `null`. Pick **`TreeSet`** when you need elements kept **continuously sorted** or need **range queries** (`subSet`, `ceiling`, `floor`, `first`, `last`) — it uses a self-balancing Red-Black Tree (`O(log n)`), relies on `Comparable`/`Comparator` (not `hashCode()`!), and rejects `null`.',
    answerMarkdown: [
      '| Aspect | `HashSet` | `TreeSet` |',
      '| :--- | :--- | :--- |',
      '| **Data structure** | Hash table (`HashMap`) | Red-Black Tree (`TreeMap`) |',
      '| **Time complexity** | **`O(1)` avg** | `O(log n)` |',
      '| **Order** | Unordered | **Sorted** (natural or `Comparator`) |',
      '| **Duplicate check** | `hashCode()` + `equals()` | `compareTo()` / `compare() == 0` |',
      '| **`null` element?** | **1 `null` allowed** | **Not allowed** (`NullPointerException`) |',
      '| **Range APIs?** | No | `first()`, `last()`, `ceiling()`, `floor()`, `subSet()` |',
    ].join('\n'),
    codeSnippet: `NavigableSet<Integer> scores = new TreeSet<>(List.of(40, 10, 90, 60));

System.out.println("Sorted:      " + scores);              // [10, 40, 60, 90]
System.out.println("first():     " + scores.first());      // 10
System.out.println("last():      " + scores.last());       // 90
System.out.println("ceiling(55): " + scores.ceiling(55));  // 60 (smallest >= 55) — O(log n)!
System.out.println("floor(55):   " + scores.floor(55));    // 40 (largest  <= 55) — O(log n)!
System.out.println("subSet:      " + scores.subSet(20, 80)); // [40, 60]`,
    rubric: ['Compares HashMap vs Red-Black Tree, O(1) vs O(log n), null, and NavigableSet range methods'],
    tags: ['Collections', 'Set'],
  }),
  q({
    questionId: 'CJ-JCF-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can `HashSet` store `null` values? Can `TreeSet` store `null` values?',
    hint: '`HashSet`: **one `null`** (mapped to bucket 0). `TreeSet`: **no `null`** (comparison throws `NPE`!).',
    mentalModel:
      '**`HashSet` allows exactly one `null` element** because its backing `HashMap` supports one `null` key (always hashed to bucket index `0`). Adding a second `null` simply treats it as a duplicate and returns `false`. **`TreeSet` does NOT allow `null`** because it must compare elements using `compareTo()` or `Comparator.compare()` to maintain sorted Red-Black Tree order — comparing anything to `null` throws a **`NullPointerException`**! (Bonus nuance: since Java 7, even adding `null` as the *very first* element to a `TreeSet` throws `NullPointerException`.)',
    answerMarkdown: [
      '- **`HashSet`:** **Yes — allows at most ONE `null`** (stored as `null` key in bucket `0` of the backing `HashMap`).',
      '- **`TreeSet`:** **No — throws `NullPointerException`** (even on the first insert in Java 7+!) because sorting requires `compareTo()` / `compare()`.',
      '- **Exception to note:** A `TreeSet` with a *custom null-safe `Comparator`* (`Comparator.nullsFirst(...)`) can technically accept `null`, though it’s rarely recommended.',
    ].join('\n'),
    codeSnippet: `Set<String> hs = new HashSet<>();
System.out.println(hs.add(null)); // true  (bucket 0)
System.out.println(hs.add(null)); // false (duplicate ignored)

Set<String> ts = new TreeSet<>();
ts.add(null);                     // Throws NullPointerException immediately!

// Workaround only if truly needed:
Set<String> nullSafe = new TreeSet<>(Comparator.nullsFirst(Comparator.naturalOrder()));
nullSafe.add(null);               // Allowed because custom Comparator handles null`,
    rubric: ['HashSet allows 1 null', 'TreeSet throws NPE even on first element (Java 7+)'],
    tags: ['Collections', 'Set', 'NullHandling'],
  }),
  q({
    questionId: 'CJ-JCF-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `HashMap`, `Hashtable`, `LinkedHashMap`, and `TreeMap`?',
    hint: 'Compare **thread-safety, ordering, `null` keys/values, Big-O, and backing structure**.',
    mentalModel:
      'I walk through all four maps in one crisp comparison: **`HashMap`** is the default fast, unsynchronized, unordered `O(1)` map (1 `null` key, many `null` values). **`Hashtable`** is Java 1.0’s obsolete, whole-table `synchronized` cousin (no `null` keys *or* values — replaced by `ConcurrentHashMap`). **`LinkedHashMap`** extends `HashMap` with a doubly-linked list to keep **insertion order** (or **access order** for LRU caches!) at `O(1)` speed. **`TreeMap`** is a Red-Black Tree keeping keys **sorted** (`O(log n)`), rejecting `null` keys (while still allowing `null` values!).',
    answerMarkdown: [
      '| Feature | `HashMap` | `Hashtable` (Legacy) | `LinkedHashMap` | `TreeMap` |',
      '| :--- | :--- | :--- | :--- | :--- |',
      '| **Thread-safe?** | No | Yes (method-level lock) | No | No |',
      '| **Ordering** | None | None | **Insertion** or **Access** | **Sorted by key** |',
      '| **`null` key?** | **1 `null`** | **No** (`NPE`) | **1 `null`** | **No** (`NPE`) |',
      '| **`null` values?** | Yes | **No** (`NPE`) | Yes | Yes |',
      '| **Avg time** | **`O(1)`** | `O(1)` (slow locked) | **`O(1)`** | `O(log n)` |',
      '| **Best for** | General lookup | Avoid (use `ConcurrentHashMap`) | Ordered JSON / LRU cache | Sorted keys / range queries |',
    ].join('\n'),
    codeSnippet: `Map<String, Integer> hm  = new HashMap<>();              // Fast default, unordered
Map<String, Integer> ht  = new Hashtable<>();            // Legacy — prefer ConcurrentHashMap
Map<String, Integer> lhm = new LinkedHashMap<>();        // Insertion order preserved
Map<String, Integer> tm  = new TreeMap<>();              // Sorted alphabetically by key
tm.put("Zara", null);                                    // null VALUE is allowed in TreeMap!`,
    rubric: ['Compares all 4 on thread safety, ordering, null key/value, and Big-O'],
    tags: ['Collections', 'Map', 'Comparison'],
  }),
  q({
    questionId: 'CJ-JCF-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashMap` work internally in Java?',
    hint: 'Array of buckets (`16`), load factor `0.75`, hash spreading `(h ^ (h >>> 16))`, `(n - 1) & hash`, resizing `2×`, and **Java 8 treeification (8 & 64)**.',
    mentalModel:
      'Think of `HashMap` as a power-of-2 array of **buckets** (`Node<K,V>[] table`, default capacity **`16`**, load factor **`0.75`**). When you call `put(key, value)`, Java computes `key.hashCode()`, mixes the top 16 bits into the bottom (`h ^ (h >>> 16)`) so collisions drop, and finds the bucket with a super-fast bitwise AND: **`(n - 1) & hash`**. If the bucket is empty, it inserts a new `Node`. If occupied (a **collision**), it walks the chain checking `hash == node.hash && (key == node.key || key.equals(node.key))` — updating the value if found, or appending at the end. In **Java 8+**, once a single bucket hits **8 nodes AND table capacity ≥ 64**, it converts that linked list into a **Red-Black Tree**, turning worst-case lookup from `O(n)` into **`O(log n)`** (and shrinks back to a list at **6** nodes). When entries exceed `capacity × 0.75` (12 at default), it doubles the table capacity and rehashes.',
    answerMarkdown: [
      '1. **Defaults:** Capacity **`16`** (always power of 2), load factor **`0.75`**, resize threshold **`12`** (`16 × 0.75`).',
      '2. **Hash & index:** `hash = (h = key.hashCode()) ^ (h >>> 16)` → `index = (n - 1) & hash` (faster than `% n`).',
      '3. **Collision handling (Java 8+):** Separate chaining with linked list → **treeifies into Red-Black Tree** when **bucket size ≥ 8 AND `table.length ≥ 64`** (untreeifies at **6**).',
      '4. **Resize (`2×`):** Creates double-sized array; each node either stays at `index` or moves to `index + oldCap` (checked via a single bit!).',
      '5. **Complexity:** Average `O(1)` `get`/`put`; worst-case **`O(log n)`** in Java 8+ (was `O(n)` in Java 7).',
    ].join('\n'),
    codeSnippet: `// Exact OpenJDK 8+ hash spreading & bucket index formula:
static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}
// Why capacity MUST be a power of 2 (e.g., 16 = 0b10000 -> n-1 = 0b01111):
int bucketIndex = (table.length - 1) & hash(key);

// Threshold constants in OpenJDK HashMap:
// TREEIFY_THRESHOLD   = 8;  // List -> Red-Black Tree (only if capacity >= 64)
// UNTREEIFY_THRESHOLD = 6;  // Tree -> List when entries shrink
// MIN_TREEIFY_CAPACITY = 64;// Below 64, HashMap resizes instead of treeifying`,
    rubric: ['Capacity 16 + load factor 0.75', 'Bit spreading + (n-1) & hash', 'Both treeify thresholds (8 and 64)'],
    tags: ['Collections', 'HashMap', 'Internals'],
  }),
  q({
    questionId: 'CJ-JCF-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when two different keys have the same hash code in `HashMap`?',
    hint: 'Same bucket = **hash collision**, NOT an overwrite! Both live safely in the bucket via linked list → Red-Black Tree (Java 8+).',
    mentalModel:
      'Two *different* keys producing the same hash code is completely legal — it’s called a **hash collision**. Both keys land in the **same bucket index**, and `HashMap` keeps **both** of them! During `put()`, `HashMap` walks the bucket and checks `equals()` against each existing key. Since the keys are *not* equal, it **appends the new entry** to the bucket’s linked list (or Red-Black Tree if the bucket has ≥ 8 nodes and capacity ≥ 64). During `get()`, it jumps to that bucket and uses `equals()` to return the exact matching value — trading a small bucket scan for 100% correctness.',
    answerMarkdown: [
      '- **Both entries are stored** in the same bucket — neither overwrites the other because `equals()` returns `false`.',
      '- **Java 8+ structure:** Stored as a **linked list** (appended at tail, fixing Java 7’s head-insert infinite loop bug) and upgraded to a **Red-Black Tree** when bucket size ≥ 8 (and capacity ≥ 64).',
      '- **Performance impact:** Too many collisions degrade lookup from `O(1)` toward `O(log n)` (Java 8+) or `O(n)` (Java 7).',
    ].join('\n'),
    codeSnippet: `// "FB" and "Ea" famously share the exact same hashCode in Java (2236)!
String k1 = "FB";
String k2 = "Ea";
System.out.println(k1.hashCode() == k2.hashCode()); // true  (2236 == 2236) -> collision!
System.out.println(k1.equals(k2));                  // false -> different keys!

Map<String, String> map = new HashMap<>();
map.put(k1, "First");
map.put(k2, "Second");

System.out.println(map.size());    // 2 (BOTH stored safely in same bucket!)
System.out.println(map.get("FB")); // "First"
System.out.println(map.get("Ea")); // "Second"`,
    rubric: ['Explains collision != overwrite', 'Shows equals() differentiates keys inside same bucket', 'Notes linked list -> Red-Black Tree'],
    tags: ['Collections', 'HashMap', 'Collisions'],
  }),
  q({
    questionId: 'CJ-JCF-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `equals()` and `hashCode()` in `HashMap`?',
    hint: '`hashCode()` **finds the right bucket** (fast narrowing); `equals()` **confirms exact key identity** inside that bucket.',
    mentalModel:
      'I use a filing-cabinet analogy: **`hashCode()` picks the drawer** (the bucket index in `O(1)`), and **`equals()` reads the folder labels** inside that drawer to find the exact match. If two keys are equal according to `equals()`, they **must** return the same `hashCode()` — otherwise `get()` searches the wrong bucket and mysteriously returns `null`! The reverse isn’t required: two unequal keys *may* share a hash code (a collision), and `equals()` cleanly tells them apart.',
    answerMarkdown: [
      '- **`hashCode()`:** Returns an `int` used to compute the **bucket index** (`O(1)` narrowing).',
      '- **`equals()`:** Returns a `boolean` used inside the bucket to confirm whether two keys are **logically identical**.',
      '- **Contract:** `a.equals(b) == true` ⇒ **`a.hashCode() == b.hashCode()`** (mandatory!).',
      '- **Short-circuit in `HashMap`:** Checks `node.hash == hash` and `key == node.key` *before* calling `key.equals(node.key)` for speed.',
    ].join('\n'),
    codeSnippet: `// Custom key with matching equals() & hashCode() (Java record generates both!)
record EmployeeKey(int id) {}

Map<EmployeeKey, String> map = new HashMap<>();
map.put(new EmployeeKey(101), "Asha");

// Step 1: hashCode() jumps straight to the SAME bucket as the inserted key
// Step 2: equals() confirms id 101 == 101 inside that bucket
String name = map.get(new EmployeeKey(101));
System.out.println("Found: " + name); // Found: Asha`,
    rubric: ['hashCode selects bucket; equals confirms key match', 'States mandatory equals/hashCode contract'],
    tags: ['Collections', 'HashMap', 'Contract'],
  }),
  q({
    questionId: 'CJ-JCF-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can `HashMap` contain `null` keys and `null` values? What about `Hashtable` and `ConcurrentHashMap`?',
    hint: '`HashMap`: **yes to both**. `Hashtable` & `ConcurrentHashMap`: **NO to both** (and explain *why* for `ConcurrentHashMap` — Doug Lea’s ambiguity!).',
    mentalModel:
      '**`HashMap`** allows **one `null` key** (always placed in bucket `0`) and **any number of `null` values**. **`Hashtable`** and **`ConcurrentHashMap`** forbid **both** `null` keys and `null` values — passing either throws a `NullPointerException`. Interviewers love the *why* behind `ConcurrentHashMap` banning `null` values: in a concurrent map, if `map.get(key)` returned `null`, you couldn’t tell whether the key was **absent** or **mapped to `null`**, because calling `containsKey(key)` afterward might race with another thread!',
    answerMarkdown: [
      '| Map Type | `null` Key? | `null` Value? | Why? |',
      '| :--- | :--- | :--- | :--- |',
      '| **`HashMap`** | **Yes (max 1)** | **Yes (many)** | Single-threaded; `hash(null)` returns `0`; `containsKey()` disambiguates `null` |',
      '| **`Hashtable`** | **No (`NPE`)** | **No (`NPE`)** | Legacy design; explicitly rejects nulls |',
      '| **`ConcurrentHashMap`** | **No (`NPE`)** | **No (`NPE`)** | In concurrent code, `get() == null` would be **ambiguous** (absent vs `null` value) because `containsKey()` can race! |',
    ].join('\n'),
    codeSnippet: `// HashMap: allows 1 null key (bucket 0) + any number of null values
Map<String, String> hm = new HashMap<>();
hm.put(null, "default");
hm.put("a", null);
System.out.println("HashMap: " + hm); // {null=default, a=null}

// Hashtable & ConcurrentHashMap: forbid BOTH null keys and null values!
Map<String, String> chm = new ConcurrentHashMap<>();
// chm.put(null, "x"); // Throws NullPointerException!
// chm.put("x", null); // Throws NullPointerException! (get()==null must mean ABSENT!)`,
    rubric: ['Gives exact null rules for all 3 maps', 'Explains concurrency ambiguity reason for ConcurrentHashMap'],
    tags: ['Collections', 'Map', 'Concurrency', 'NullHandling'],
  }),
  q({
    questionId: 'CJ-JCF-021',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you insert a duplicate key into a `HashMap`?',
    hint: 'Key is **kept**, old value is **overwritten**, and `put()` **returns the previous value**!',
    mentalModel:
      'When you call `map.put(key, newValue)` with a key that already exists (same bucket hash **and** `equals()` returns `true`), `HashMap` does **not** add a second entry and does **not** throw an exception. It keeps the existing key object in place, **replaces the old value with `newValue`**, and **returns the previous value** (`V`). If you instead want “insert only if absent,” use **`putIfAbsent(key, value)`**!',
    answerMarkdown: [
      '- **Size stays unchanged** (no duplicate entry created).',
      '- **Old value is replaced** with the new value (existing key instance is retained).',
      '- **Return value of `put()`:** Returns the **old value** (or `null` if the key wasn’t previously mapped / was mapped to `null`).',
      '- **Alternative:** Use `map.putIfAbsent(k, v)` when you must NOT overwrite an existing value.',
    ].join('\n'),
    codeSnippet: `Map<String, String> roles = new HashMap<>();
String first = roles.put("u1", "USER");    // Returns null (brand-new key)
String prev  = roles.put("u1", "ADMIN");   // Overwrites! Returns "USER"

System.out.println(roles.size());          // 1
System.out.println(roles.get("u1"));       // "ADMIN"
System.out.println(prev);                  // "USER"

// Don't overwrite if present:
roles.putIfAbsent("u1", "GUEST");          // Ignored! Still "ADMIN"`,
    rubric: ['Explains overwrite + size unchanged + put() returns previous value', 'Mentions putIfAbsent()'],
    tags: ['Collections', 'HashMap'],
  }),
  q({
    questionId: 'CJ-JCF-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `HashMap` and `ConcurrentHashMap`?',
    hint: 'Lock-free reads (`volatile`) + **CAS / per-bucket `synchronized` (Java 8+)**, weakly consistent iterators, and no `null`s.',
    mentalModel:
      '`HashMap` is **not thread-safe** — concurrent writes can lose updates, corrupt structure, or throw `ConcurrentModificationException` (and even caused infinite CPU loops during resize in Java 7!). **`ConcurrentHashMap`** is built specifically for high-concurrency reads and writes: in **Java 8+**, it dropped Java 7’s segment locking in favor of **lock-free reads** (via `volatile` nodes), **CAS (Compare-And-Swap)** when inserting into an empty bucket, and **`synchronized` on just the head node of one colliding bucket** when updating. It also forbids `null` keys/values and uses **weakly consistent iterators** that never throw `ConcurrentModificationException`.',
    answerMarkdown: [
      '| Aspect | `HashMap` | `ConcurrentHashMap` (Java 8+) |',
      '| :--- | :--- | :--- |',
      '| **Thread-safe?** | **No** | **Yes** |',
      '| **Locking strategy** | None | **Lock-free reads** + **CAS** + **per-bucket `synchronized`** |',
      '| **Iterator type** | **Fail-fast** (`ConcurrentModificationException`) | **Weakly consistent** (never throws CME) |',
      '| **`null` key / value?** | Yes (1 key, many values) | **No** (`NullPointerException`) |',
      '| **Single-thread speed** | Slightly faster | Tiny CAS/volatile overhead |',
      '| **Atomic helpers** | Non-atomic | `compute()`, `merge()`, `putIfAbsent()` are atomic! |',
    ].join('\n'),
    codeSnippet: `// WITHOUT ConcurrentHashMap: race condition loses counts under concurrent writes!
// Map<String, Integer> bad = new HashMap<>();

// WITH ConcurrentHashMap: lock-free read, atomic per-key update via merge()
ConcurrentHashMap<String, Integer> hits = new ConcurrentHashMap<>();
hits.merge("/api/orders", 1, Integer::sum); // Atomic! No external synchronized needed

// Safe iteration even while other threads write concurrently:
hits.forEach((path, count) -> System.out.println(path + ": " + count));`,
    rubric: ['Java 8+ CAS + per-bucket lock (not Java 7 segments)', 'Weakly consistent iterator + no nulls + atomic merge/compute'],
    tags: ['Collections', 'HashMap', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-JCF-023',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Queue` and `Deque` in Java?',
    hint: '**One end** (FIFO queue) vs **Double-Ended Queue** (both ends — works as FIFO Queue *and* LIFO Stack!).',
    mentalModel:
      'A **`Queue`** is a standard single-ended waiting line (typically **FIFO** — add at the tail, remove from the head). A **`Deque`** (pronounced *“deck”*, **Double-Ended Queue**) extends `Queue` and lets you insert, inspect, and remove from **both the front and the back**. That makes `Deque` — specifically **`ArrayDeque`** — the **recommended replacement for both `LinkedList` (as a queue) and legacy `Stack` (LIFO)** because it’s faster, non-synchronized, and cache-friendly.',
    answerMarkdown: [
      '- **`Queue<E>`:** Add at **tail** (`offer`/`add`), remove from **head** (`poll`/`remove`). Typical order: FIFO (or priority with `PriorityQueue`).',
      '- **`Deque<E>` (extends `Queue`):** Supports operations at **both ends**: `offerFirst`/`offerLast`, `pollFirst`/`pollLast`, `peekFirst`/`peekLast`, plus `push`/`pop` for **LIFO stack** usage.',
      '- **Best implementation:** **`ArrayDeque`** (faster than `Stack` and `LinkedList`; forbids `null`).',
    ].join('\n'),
    codeSnippet: `// Queue (FIFO: First-In, First-Out)
Queue<String> ticketQueue = new ArrayDeque<>();
ticketQueue.offer("T1");
ticketQueue.offer("T2");
System.out.println(ticketQueue.poll()); // "T1" (head removed)

// Deque as Stack (LIFO: Last-In, First-Out) — replaces legacy java.util.Stack!
Deque<String> undoStack = new ArrayDeque<>();
undoStack.push("type A");
undoStack.push("delete B");
System.out.println(undoStack.pop());    // "delete B" (most recent undone first)`,
    rubric: ['FIFO single-end vs double-end', 'Recommends ArrayDeque over legacy Stack'],
    tags: ['Collections', 'Queue', 'Deque'],
  }),
  q({
    questionId: 'CJ-JCF-024',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `PriorityQueue` and `LinkedList`?',
    hint: '**Binary min-heap** (orders by **priority**, `O(log n)` insert/poll) vs **doubly-linked list** (orders by **insertion/FIFO**, `O(1)` ends).',
    mentalModel:
      'Both implement `Queue`, but they serve totally different jobs. **`LinkedList`** preserves strict **insertion/FIFO order** using doubly-linked nodes with `O(1)` enqueue/dequeue — great when “first come, first served” is what you want. **`PriorityQueue`** is backed by a **binary heap array** (`min-heap` by default) so **`poll()` always returns the highest-priority (smallest) element** regardless of when it arrived, taking **`O(log n)`** per `offer`/`poll`. One favorite trap: iterating over a `PriorityQueue` with a `for-each` loop does **NOT** return elements in sorted order — only repeated `poll()` does!',
    answerMarkdown: [
      '| Aspect | `PriorityQueue` | `LinkedList` |',
      '| :--- | :--- | :--- |',
      '| **Backing structure** | Resizable binary heap array | Doubly-linked list |',
      '| **Order returned by `poll()`** | **Priority** (min-heap / `Comparator`) | **Insertion (FIFO)** |',
      '| **`offer()` / `poll()`** | `O(log n)` | **`O(1)`** |',
      '| **`peek()`** | `O(1)` (top of heap) | `O(1)` |',
      '| **Allows `null`?** | **No** (`NullPointerException`) | Yes |',
      '| **Interfaces** | `Queue` | `List`, `Deque`, `Queue` |',
    ].join('\n'),
    codeSnippet: `Queue<Integer> pq = new PriorityQueue<>(); // Min-heap by default
pq.offer(30);
pq.offer(10);
pq.offer(20);

System.out.println(pq.poll()); // 10 (lowest value = highest priority!)
System.out.println(pq.poll()); // 20
// Trap: for (int x : pq) iterates heap array order, NOT strictly sorted order!`,
    rubric: ['Binary heap vs doubly-linked list', 'O(log n) vs O(1)', 'Notes iterator order trap on PriorityQueue'],
    tags: ['Collections', 'Queue', 'PriorityQueue'],
  }),
  q({
    questionId: 'CJ-JCF-025',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `poll()`, `remove()`, `peek()`, and `element()` in `Queue`?',
    hint: '2×2 grid: **(Remove vs Inspect)** × **(Returns `null` vs Throws `NoSuchElementException`)** when empty!',
    mentalModel:
      'I remember these four as a super simple **2×2 matrix** — it never fails! Two methods **inspect** without removing (`peek` and `element`), and two **remove and return** the head (`poll` and `remove`). On an empty queue, the “safe” pair (**`peek()`** and **`poll()`**) return **`null`**, while the “strict” pair (**`element()`** and **`remove()`**) throw **`NoSuchElementException`**. (Same pattern holds for inserting: `offer()` returns `false` on full bounded queues, while `add()` throws `IllegalStateException`.)',
    answerMarkdown: [
      '| Action | Returns special value (`null`) if empty | Throws `NoSuchElementException` if empty |',
      '| :--- | :--- | :--- |',
      '| **Inspect head (keep)** | **`peek()`** | **`element()`** |',
      '| **Remove & return head** | **`poll()`** | **`remove()`** |',
      '',
      '*(Insert bonus: `offer(e)` returns `false` when full vs `add(e)` throws `IllegalStateException`.)*',
    ].join('\n'),
    codeSnippet: `Queue<String> q = new ArrayDeque<>(); // Empty queue!

System.out.println(q.peek());    // null (safe inspect)
System.out.println(q.poll());    // null (safe remove)
// System.out.println(q.element()); // Throws NoSuchElementException!
// System.out.println(q.remove());  // Throws NoSuchElementException!`,
    rubric: ['Accurate 2x2 table (inspect vs remove, null vs NoSuchElementException)'],
    tags: ['Collections', 'Queue'],
  }),
  q({
    questionId: 'CJ-JCF-026',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Iterator` and `ListIterator`?',
    hint: 'Any `Collection` (**forward-only**, `remove`) vs **`List` only** (**bidirectional**, `add`/`set`/`remove`, index access).',
    mentalModel:
      '**`Iterator`** works on *every* `Collection` (`List`, `Set`, `Queue`), moves **forward only** (`hasNext()`, `next()`), and lets you safely `remove()` the last visited element. **`ListIterator`** extends `Iterator` exclusively for **`List`** implementations — it adds **backward traversal** (`hasPrevious()`, `previous()`), **in-place mutation** (`add()`, `set()`), and **index reporting** (`nextIndex()`, `previousIndex()`).',
    answerMarkdown: [
      '| Feature | `Iterator` | `ListIterator` |',
      '| :--- | :--- | :--- |',
      '| **Applies to** | Any `Collection` (`List`, `Set`, `Queue`) | **`List` only** |',
      '| **Direction** | Forward only | **Both forward & backward** |',
      '| **Modifications** | `remove()` only | `remove()`, **`add()`**, **`set()`** |',
      '| **Indexes?** | No | `nextIndex()`, `previousIndex()` |',
    ].join('\n'),
    codeSnippet: `List<String> names = new ArrayList<>(List.of("Asha", "Ravi", "Meera"));

ListIterator<String> li = names.listIterator(names.size()); // Start at end!
while (li.hasPrevious()) {
    String name = li.previous();
    if (name.equals("Ravi")) {
        li.set("Ravi K."); // Replace element in-place safely!
    }
}
System.out.println(names); // [Asha, Ravi K., Meera]`,
    rubric: ['Covers scope, direction, add/set/remove, and index methods'],
    tags: ['Collections', 'Iterator'],
  }),
  q({
    questionId: 'CJ-JCF-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between fail-fast and fail-safe iterators?',
    hint: '`modCount` check throwing **`ConcurrentModificationException`** vs **snapshot / weakly consistent** traversal with zero CME.',
    mentalModel:
      '**Fail-fast iterators** (used by `ArrayList`, `HashMap`, `HashSet`, `LinkedList`) operate directly on the live collection and track a modification counter (`modCount`). The moment any structural change (`add`/`remove`) happens *outside* the iterator’s own `remove()`, the next iteration sees `modCount != expectedModCount` and immediately fails loudly with **`ConcurrentModificationException`** (note: it’s *best-effort*, not guaranteed across threads without sync!). **Fail-safe (weakly consistent) iterators** (used by `CopyOnWriteArrayList` and `ConcurrentHashMap`) never throw `ConcurrentModificationException` — `CopyOnWriteArrayList` iterates an immutable **snapshot array**, while `ConcurrentHashMap` uses a **weakly consistent** view reflecting some or all concurrent updates.',
    answerMarkdown: [
      '| Aspect | Fail-Fast | Fail-Safe / Weakly Consistent |',
      '| :--- | :--- | :--- |',
      '| **Examples** | `ArrayList`, `HashMap`, `HashSet` | `CopyOnWriteArrayList`, `ConcurrentHashMap` |',
      '| **On structural edit during iteration** | Throws **`ConcurrentModificationException`** | **No exception** |',
      '| **Mechanism** | Checks `expectedModCount == modCount` | Snapshot copy (`COWArrayList`) or live weakly consistent (`CHM`) |',
      '| **Extra memory** | None | Snapshot copy allocates array on write (`COWArrayList`) |',
      '| **Sees concurrent edits?** | Fails immediately (best-effort) | `COW`: No (snapshot) · `CHM`: Maybe (weakly consistent) |',
    ].join('\n'),
    codeSnippet: `// FAIL-FAST: mutating list directly inside for-each throws CME!
List<String> list = new ArrayList<>(List.of("A", "B", "C"));
// for (String s : list) { if (s.equals("B")) list.remove(s); } // Throws ConcurrentModificationException!

// Safe fix on fail-fast list: removeIf() or iterator.remove()
list.removeIf(s -> s.equals("B"));

// FAIL-SAFE (snapshot): CopyOnWriteArrayList allows concurrent add during iteration
List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B"));
for (String s : cow) {
    cow.add("X"); // Safe! Iterator sees original snapshot ["A", "B"] only
}`,
    rubric: ['Explains modCount + CME for fail-fast', 'Distinguishes snapshot (COW) vs weakly consistent (CHM)'],
    tags: ['Collections', 'Iterator', 'Concurrency'],
  }),
];
