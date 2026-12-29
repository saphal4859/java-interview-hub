import type { Question } from '../types.js';

const TS = '2026-12-29T07:15:00.000Z';
const BATCH = 'CJ-ALL-24';
const CONCEPT = 'core-java.collections.arraylist-vs-linkedlist';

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
    tags: ['Collections', 'ArrayList', 'LinkedList'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const ARRAYLIST_LINKEDLIST_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-ALL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ArrayList` and `LinkedList` in Java?',
    hint: 'Compare **backing structure (`Object[]` vs doubly-linked `Node`s), `get(i)`, end/head edits, memory, interfaces, and CPU cache locality**.',
    mentalModel:
      'I always start with the data structure underneath because every difference flows directly from it. **`ArrayList`** wraps a **contiguous resizable `Object[]`** — so jumping to any index (`get(i)`) is instant **`O(1)`**, memory per element is tiny, and CPU caches love it, though inserting/deleting at the front or middle shifts elements (`O(n)`). **`LinkedList`** wraps a **doubly-linked list of `Node` objects** (each storing `prev`, `item`, `next`) — so adding/removing at the **head or tail** is **`O(1)`** with zero shifting, and it also implements **`Deque`/`Queue`**, *but* random access is **`O(n)`** and every element pays a heavy memory tax for its wrapper `Node`. In practice, **`ArrayList` is the default 95% choice** (and `ArrayDeque` beats `LinkedList` for queues/stacks!).',
    answerMarkdown: [
      '| Aspect | `ArrayList` | `LinkedList` |',
      '| :--- | :--- | :--- |',
      '| **Backing structure** | Dynamic `Object[]` array | Doubly-linked `Node<E>` chain |',
      '| **Interfaces** | `List`, `RandomAccess` | `List`, **`Deque`**, `Queue` |',
      '| **`get(index)`** | **`O(1)`** | `O(n)` (walks from head or tail) |',
      '| **`add(0, e)` / `remove(0)`** | `O(n)` (shifts array) | **`O(1)`** |',
      '| **`add(e)` (at end)** | Amortized **`O(1)`** | `O(1)` |',
      '| **Memory per element** | Low (~4B ref w/ compressed oops) | **High** (~24B `Node` + 2 pointers) |',
      '| **CPU cache locality** | **Excellent** (contiguous RAM) | Poor (scattered heap nodes) |',
    ].join('\n'),
    codeSnippet: `// ArrayList: contiguous memory — blazing fast reads & iteration
List<String> orders = new ArrayList<>();
orders.add("ORD-1");
orders.add("ORD-2");
String second = orders.get(1);          // O(1) direct index jump

// LinkedList: doubly-linked nodes — implements List AND Deque
LinkedList<String> tasks = new LinkedList<>();
tasks.addFirst("URGENT");               // O(1) head insert (no shifting)
tasks.addLast("NORMAL");                // O(1) tail insert
String head = tasks.removeFirst();      // O(1) head removal`,
    rubric: ['Contrasts Object[] vs doubly-linked nodes', 'Covers Big-O, memory, Deque interface, and cache locality'],
    tags: ['ArrayList', 'LinkedList', 'Comparison'],
  }),
  q({
    questionId: 'CJ-ALL-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `ArrayList` work internally? Explain its internal implementation.',
    hint: 'Walk through `transient Object[] elementData`, `size`, **lazy allocation (`{}` → `10`)**, `grow()` (`1.5×`), and `System.arraycopy()` on removal.',
    mentalModel:
      'Inside `java.util.ArrayList`, there are really just **three key pieces**: `transient Object[] elementData` (the backing array), `private int size` (count of real elements stored), and inherited `modCount` (incremented on structural changes to catch concurrent modification during iteration). When you run `new ArrayList<>()`, Java 8+ **lazily points `elementData` to an empty shared array** so empty lists waste zero slots. On the **very first `add()`**, it allocates capacity **`10`**. When full, `grow()` allocates a **`1.5×` larger array** and copies elements via `Arrays.copyOf()`. On `remove(i)`, it shifts elements left with native `System.arraycopy()` and sets the vacated trailing slot to **`null`** so GC can collect the removed object.',
    answerMarkdown: [
      '- **`transient Object[] elementData`:** Backing array (`transient` so custom serialization writes only occupied `size` elements, skipping empty trailing slots).',
      '- **`private int size`:** Number of elements currently stored (`0 <= size <= elementData.length`).',
      '- **Lazy capacity:** `new ArrayList<>()` starts at `0`; **first `add()`** allocates **`10`**.',
      '- **Resize (`grow()`):** `newCap = oldCap + (oldCap >> 1)` (`1.5×`), copied via `Arrays.copyOf()`.',
      '- **Removal:** `System.arraycopy()` shifts elements left; `elementData[--size] = null` prevents loitering references (memory leaks).',
    ].join('\n'),
    codeSnippet: `// Mental model of OpenJDK ArrayList core fields & operations:
class MiniArrayList<E> {
    private static final int DEFAULT_CAPACITY = 10;
    private transient Object[] elementData = {}; // Lazy empty array!
    private int size = 0;

    public boolean add(E e) {
        if (size == elementData.length) {
            int newCap = (elementData.length == 0)
                ? DEFAULT_CAPACITY
                : elementData.length + (elementData.length >> 1); // 1.5x growth
            elementData = Arrays.copyOf(elementData, newCap);
        }
        elementData[size++] = e;
        return true;
    }

    @SuppressWarnings("unchecked")
    public E remove(int index) {
        E old = (E) elementData[index];
        int numMoved = size - index - 1;
        if (numMoved > 0) {
            System.arraycopy(elementData, index + 1, elementData, index, numMoved);
        }
        elementData[--size] = null; // Clear reference so GC can reclaim object!
        return old;
    }
}`,
    rubric: ['Explains elementData, size, modCount', 'Covers lazy 0->10 init, 1.5x grow(), and nulling slot on remove'],
    tags: ['ArrayList', 'Internals'],
  }),
  q({
    questionId: 'CJ-ALL-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `LinkedList` work internally? Explain its doubly linked list structure.',
    hint: 'Mention `first`, `last`, `size`, and inner `Node<E> { item, next, prev }` — plus the **half-list optimization** inside `node(int index)`!',
    mentalModel:
      '`java.util.LinkedList` keeps just **three fields**: `size`, `Node<E> first` (head pointer), and `Node<E> last` (tail pointer). Each element lives inside its own heap-allocated **`Node<E>`** object holding three references: **`item`** (your data), **`next`** (the following node), and **`prev`** (the preceding node). Because it’s *doubly* linked, inserting or unlinking at either end just flips two pointers in **`O(1)`** time. And here’s a neat OpenJDK detail interviewers appreciate: when you call `get(index)`, `LinkedList` checks `if (index < (size >> 1))` — if the index is in the **first half**, it walks forward from `first`; otherwise it walks **backward from `last`**, cutting worst-case hops in half (still `O(n)`!).',
    answerMarkdown: [
      '- **Header fields:** `transient int size`, `transient Node<E> first`, `transient Node<E> last`.',
      '- **Node structure:** `private static class Node<E> { E item; Node<E> next; Node<E> prev; }`',
      '- **Head / tail ops:** Rewires `first` / `last` pointers in **`O(1)`** (no resizing, no shifting!).',
      '- **Index lookup optimization (`node(index)`):** Walks forward from `first` if `index < size / 2`, or backward from `last` otherwise — at most `n/2` hops, still **`O(n)`**.',
    ].join('\n'),
    codeSnippet: `// Exact concept behind OpenJDK LinkedList:
private static class Node<E> {
    E item;
    Node<E> next; // Pointer to next node
    Node<E> prev; // Pointer to previous node
    Node(Node<E> prev, E element, Node<E> next) {
        this.item = element;
        this.next = next;
        this.prev = prev;
    }
}

// Smart half-list traversal inside LinkedList.node(int index):
Node<E> node(int index) {
    if (index < (size >> 1)) {      // First half: start from head
        Node<E> x = first;
        for (int i = 0; i < index; i++) x = x.next;
        return x;
    } else {                        // Second half: start from tail
        Node<E> x = last;
        for (int i = size - 1; i > index; i--) x = x.prev;
        return x;
    }
}`,
    rubric: ['Describes first/last/size and Node(prev, item, next)', 'Mentions bidirectional half-list optimization'],
    tags: ['LinkedList', 'Internals'],
  }),
  q({
    questionId: 'CJ-ALL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between insertion and deletion operations in `ArrayList` and `LinkedList`?',
    hint: 'Always split into **3 positions**: Beginning (`index 0`), End (`size`), and Middle (by index vs by `ListIterator`)!',
    mentalModel:
      'Never give a blanket “LinkedList is faster for insert/delete” answer — that’s the #1 trap interviewers test! Always split by **position**: **(1) At the beginning (`index 0`):** `LinkedList` wins cleanly in **`O(1)`** (pointer swap), while `ArrayList` shifts every element (`O(n)`). **(2) At the end:** Both are **`O(1)`** (`ArrayList` amortized when resizing occasionally). **(3) In the middle *by index* (`add(mid, x)`):** **Both are `O(n)`**! `ArrayList` pays `O(n)` for `System.arraycopy()` (very fast in CPU cache), while `LinkedList` pays `O(n)` traversing nodes to *find* the index before relinking in `O(1)`. **(4) In the middle *via `ListIterator`*:** `LinkedList` genuinely wins (`O(1)` relink with zero traversal!).',
    answerMarkdown: [
      '| Position | `ArrayList` | `LinkedList` | Real Winner |',
      '| :--- | :--- | :--- | :--- |',
      '| **Beginning (`add(0, e)` / `remove(0)`)** | `O(n)` (shifts whole array) | **`O(1)`** (pointer swap) | `LinkedList` *(or `ArrayDeque`!)* |',
      '| **End (`add(e)` / `removeLast`)** | Amortized **`O(1)`** | **`O(1)`** | Tie (`ArrayList` better memory) |',
      '| **Middle by index (`add(i, e)`)** | `O(n)` (`System.arraycopy`) | `O(n)` (traverse + `O(1)` link) | Often **`ArrayList`** (cache locality!) |',
      '| **Middle via `ListIterator`** | `O(n)` (shifts right side) | **`O(1)`** (already positioned) | `LinkedList` |',
    ].join('\n'),
    codeSnippet: `// Head insert: LinkedList O(1) pointer swap vs ArrayList O(n) array shift
linked.addFirst("X");    // 2 pointer updates — O(1)
arrayList.add(0, "X");   // Shifts ALL existing elements right by 1 — O(n)

// Middle insert using an ALREADY-positioned ListIterator -> LinkedList O(1)!
ListIterator<String> it = linked.listIterator();
while (it.hasNext()) {
    if ("pivot".equals(it.next())) {
        it.add("newItem"); // True O(1) relink once iterator is positioned!
        break;
    }
}`,
    rubric: ['Breaks down beginning, end, middle-by-index, and middle-via-iterator', 'Correctly notes both are O(n) for middle by index'],
    tags: ['ArrayList', 'LinkedList', 'Complexity'],
  }),
  q({
    questionId: 'CJ-ALL-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the time complexity of searching, inserting, deleting, and accessing elements in `ArrayList` and `LinkedList`?',
    hint: 'Include **best/average/worst** nuance where it matters (`add` amortized `O(1)`, resize worst `O(n)`).',
    mentalModel:
      'I present a crystal-clear Big-O matrix covering **access, search, insert, and delete** — and call out the two nuances interviewers watch for: **(1)** searching by value (`contains(x)` / `indexOf(x)`) is **`O(n)` in both** (unless `ArrayList` is sorted, where `Collections.binarySearch()` drops it to **`O(log n)`**!), and **(2)** `ArrayList.add(e)` at the end is **amortized `O(1)`** with rare `O(n)` resizes.',
    answerMarkdown: [
      '| Operation | `ArrayList` | `LinkedList` |',
      '| :--- | :--- | :--- |',
      '| **`get(index)` (access)** | **`O(1)`** | `O(n)` |',
      '| **`contains(o)` / `indexOf(o)` (search)** | `O(n)` *(or **`O(log n)`** if sorted + binary search)* | `O(n)` |',
      '| **`add(e)` (insert at end)** | Amortized **`O(1)`** *(worst `O(n)` resize)* | **`O(1)`** |',
      '| **`add(0, e)` (insert at head)** | `O(n)` | **`O(1)`** |',
      '| **`add(index, e)` (middle)** | `O(n)` | `O(n)` *(to locate node)* |',
      '| **`remove(0)` (delete head)** | `O(n)` | **`O(1)`** |',
      '| **`remove(size - 1)` (delete tail)** | **`O(1)`** | **`O(1)`** |',
      '| **`remove(index)` / `remove(o)` (middle)** | `O(n)` | `O(n)` |',
      '| **`iterator.remove()` (once positioned)** | `O(n)` | **`O(1)`** |',
    ].join('\n'),
    codeSnippet: `// Bonus: ONLY ArrayList (RandomAccess) achieves true O(log n) binary search!
List<String> sortedArrayList = new ArrayList<>(List.of("Alpha", "Beta", "Gamma", "Omega"));
int idx = Collections.binarySearch(sortedArrayList, "Gamma"); // O(log n) -> returns 2

// On LinkedList, binarySearch falls back to iterator traversal -> O(n) time!
LinkedList<String> sortedLinked = new LinkedList<>(sortedArrayList);
int idx2 = Collections.binarySearch(sortedLinked, "Gamma");   // O(n) traversal!`,
    rubric: ['Accurate Big-O for access, search, insert, delete at head/middle/tail', 'Notes binarySearch O(log n) advantage on sorted ArrayList'],
    tags: ['ArrayList', 'LinkedList', 'Complexity'],
  }),
  q({
    questionId: 'CJ-ALL-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `ArrayList` increase its capacity when it becomes full? What is its default capacity?',
    hint: 'Default capacity = **`10`** (lazily allocated on **first `add()`**). Growth = **`oldCapacity + (oldCapacity >> 1)` (`1.5×`)**.',
    mentalModel:
      'In Java 8+, `new ArrayList<>()` starts **lazily at capacity `0`** (pointing to a shared empty array) and allocates **`10`** slots on the **first `add()`**. Each time the array fills up, `grow()` grows capacity by **50% (`1.5×`)** using the bit-shift formula `oldCapacity + (oldCapacity >> 1)` — producing the sequence **`10 → 15 → 22 → 33 → 49 → 73...`** — and copies references via `Arrays.copyOf()`. That geometric growth keeps appending at **amortized `O(1)`**, though pre-sizing (`new ArrayList<>(expectedSize)`) avoids wasted copies when you already know the rough size.',
    answerMarkdown: [
      '- **Default capacity:** **`10`** (allocated lazily on the **first `add()`** since Java 8).',
      '- **Growth formula:** `int newCapacity = oldCapacity + (oldCapacity >> 1);` (`≈ 1.5×`).',
      '- **Progression:** `0 → 10 → 15 → 22 → 33 → 49 → 73 → ...`',
      '- **Max array size:** `Integer.MAX_VALUE - 8` (some JVMs reserve header words).',
      '- **Comparison:** `Vector` doubles (`2×`), wasting more unused memory per resize.',
    ].join('\n'),
    codeSnippet: `// OpenJDK ArrayList growth progression (newCap = oldCap + (oldCap >> 1)  ~ 1.5x):
//   new ArrayList<>() -> 0 (lazy empty shared array)
//   1st add()         -> 10
//   11th add()        -> 10 + 5  = 15
//   16th add()        -> 15 + 7  = 22  (integer right-shift drops remainder)
//   23rd add()        -> 22 + 11 = 33

// Best practice when final size is known ahead of time (1 allocation, 0 resizes!):
List<String> rows = new ArrayList<>(10_000);`,
    rubric: ['States default capacity 10 (lazy init)', 'Gives 1.5x bit-shift formula and sequence'],
    tags: ['ArrayList', 'Capacity', 'Internals'],
  }),
  q({
    questionId: 'CJ-ALL-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is accessing an element by index faster in `ArrayList` than in `LinkedList`?',
    hint: '**Contiguous memory address math (`base + i * refSize`)** + CPU cache prefetching vs **pointer chasing across scattered heap nodes**.',
    mentalModel:
      'Because `ArrayList` stores element references **side-by-side in a single contiguous memory block**, finding `elementData[750_000]` takes a **single arithmetic jump** (`baseAddress + index * referenceSize`) — literally **`O(1)`** whether the list has 10 elements or 10 million! `LinkedList` nodes are **scattered randomly across the heap**, with each node only knowing the address of its immediate neighbors. So `get(750_000)` has to **hop pointer-by-pointer** through hundreds of thousands of nodes (**`O(n)`**), causing a **CPU cache miss** on almost every hop!',
    answerMarkdown: [
      '- **`ArrayList` (`O(1)`):** Contiguous `Object[]` → `address = base + index × refSize` (1 memory read, hardware-friendly).',
      '- **`LinkedList` (`O(n)`):** Scattered heap nodes → must traverse up to `n/2` `next`/`prev` references (pointer chasing + CPU cache misses).',
      '- **Marker interface:** `ArrayList` implements **`RandomAccess`** so algorithms like `Collections.binarySearch()` know indexed access is `O(1)`.',
    ].join('\n'),
    codeSnippet: `// Memory layout visualization:
// ArrayList:  [ ref0 | ref1 | ref2 | ref3 | ref4 ]  <-- contiguous! get(4) = 1 jump
// LinkedList: [Node0] -> (heap jump) -> [Node1] -> (heap jump) -> ... -> [Node4]

List<Integer> a = new ArrayList<>(List.of(10, 20, 30, 40));
int v = a.get(3); // O(1) — checks bounds, returns elementData[3]!

// RandomAccess marker lets JDK pick fast indexed loops vs iterators:
System.out.println(a instanceof RandomAccess);              // true
System.out.println(new LinkedList<>() instanceof RandomAccess); // false`,
    rubric: ['Explains contiguous address math vs pointer chasing', 'Mentions CPU cache misses and RandomAccess marker'],
    tags: ['ArrayList', 'LinkedList', 'Performance'],
  }),
  q({
    questionId: 'CJ-ALL-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does `LinkedList` consume more memory than `ArrayList`? Explain why.',
    hint: '**YES — ~6× more memory per slot!** Every `LinkedList` element needs a **`Node` object header (12B) + `item` (4B) + `next` (4B) + `prev` (4B) = ~24B** (vs ~4B in `ArrayList`!).',
    mentalModel:
      '**Yes, dramatically more!** With compressed OOPs on a typical 64-bit JVM (pointers = 4 bytes), an **`ArrayList` slot costs just `4 bytes`** — a single reference inside `elementData[]` (plus slight unused slack up to ~1.5×). A **`LinkedList` element requires its own heap-allocated `Node` wrapper object**: **12-byte object header + 4B `item` ref + 4B `next` ref + 4B `prev` ref = 24 bytes per element** (and up to **40 bytes** without compressed OOPs on heaps > 32 GB!). For 1 million items, that’s roughly **~4–6 MB for `ArrayList` vs ~24–40 MB for `LinkedList`** — before even counting the stored objects themselves!',
    answerMarkdown: [
      '| Per-Element Structural Overhead (64-bit JVM, Compressed OOPs) | `ArrayList` | `LinkedList` |',
      '| :--- | :--- | :--- |',
      '| **Object header** | Shared once for the whole array | **12 bytes *per element*** |',
      '| **Item reference** | 4 bytes | 4 bytes |',
      '| **`next` + `prev` pointers** | 0 bytes | **8 bytes** (4B + 4B) |',
      '| **Total per element** | **~4 bytes** *(+ small slack)* | **~24 bytes** *(~40B w/o compressed oops)* |',
      '| **1,000,000 elements overhead** | **~4–6 MB** | **~24–40 MB** *(~6× heavier!)* |',
      '',
      '*(Note: A heavily shrunken `ArrayList` that once held 1M items and now holds 10 keeps its old array until you call `trimToSize()`.)*',
    ].join('\n'),
    codeSnippet: `// After bulk removals, an ArrayList keeps its large backing array until trimToSize()!
ArrayList<String> list = new ArrayList<>(1_000_000);
list.add("only-one-left");
System.out.println("Logical size: " + list.size()); // 1 (but backing array still 1,000,000!)

list.trimToSize(); // Shrinks backing Object[] from 1,000,000 slots down to 1!`,
    rubric: ['Quantifies Node header + prev + next + item (~24B vs ~4B)', 'Mentions trimToSize() caveat for ArrayList'],
    tags: ['ArrayList', 'LinkedList', 'Memory'],
  }),
  q({
    questionId: 'CJ-ALL-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Are `ArrayList` and `LinkedList` thread-safe? How can you make them thread-safe?',
    hint: '**Neither** is thread-safe! Options: `Collections.synchronizedList(...)`, **`CopyOnWriteArrayList`** (read-heavy), or **`ConcurrentLinkedQueue`** (queue/FIFO).',
    mentalModel:
      '**No — neither `ArrayList` nor `LinkedList` is thread-safe.** Concurrent writes without synchronization cause lost updates, `null` slots, `ArrayIndexOutOfBoundsException`, corrupted `prev`/`next` pointers, and `ConcurrentModificationException`. You have three modern ways to make them safe depending on your workload: **(1)** **`Collections.synchronizedList(new ArrayList<>())`** (remember: still need an explicit **`synchronized (list)` block around iteration**!); **(2)** **`CopyOnWriteArrayList`** when reads hugely outnumber writes; or **(3)** **`ConcurrentLinkedDeque` / `LinkedBlockingQueue`** if you’re really using `LinkedList` as a queue across threads. (Don’t recommend legacy `Vector`!)',
    answerMarkdown: [
      '- **Thread-safe by default?** **No** (both unsynchronized for speed).',
      '- **Option 1 (`Collections.synchronizedList`):** Wraps every method in a mutex. *Gotcha:* Must manually wrap loops in `synchronized (list) { ... }`!',
      '- **Option 2 (`CopyOnWriteArrayList`):** Lock-free snapshot reads, zero CME — best for **read-heavy, rare-write** lists.',
      '- **Option 3 (`ConcurrentLinkedQueue` / `LinkedBlockingQueue`):** Best thread-safe replacement when `LinkedList` is used as a **queue**.',
      '- **Option 4 (Explicit lock):** `ReentrantLock` / `ReadWriteLock` guarding the list for compound atomic operations.',
    ].join('\n'),
    codeSnippet: `// Option 1: Synchronized wrapper (manual lock required while iterating!)
List<String> syncList = Collections.synchronizedList(new ArrayList<>());
syncList.add("A");
synchronized (syncList) {
    for (String s : syncList) {
        System.out.println(s);
    }
}

// Option 2: CopyOnWriteArrayList (lock-free reads, no CME!)
List<String> readHeavy = new CopyOnWriteArrayList<>();

// Option 3: Thread-safe queue replacement for LinkedList
Queue<String> safeQueue = new ConcurrentLinkedQueue<>();`,
    rubric: ['States neither is thread-safe', 'Names synchronizedList(+iteration lock), CopyOnWriteArrayList, and concurrent queues'],
    tags: ['ArrayList', 'LinkedList', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-ALL-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can `ArrayList` and `LinkedList` store duplicate elements and `null` values?',
    hint: '**YES to both!** Both implement `List`, allowing duplicates, multiple `null`s, and preserving insertion order (unlike `ArrayDeque`, which forbids `null`!).',
    mentalModel:
      '**Yes — both `ArrayList` and `LinkedList` allow duplicate elements and multiple `null` values**, and both strictly preserve **insertion order**. That’s actually a subtle distinction to mention when recommending **`ArrayDeque`** as a queue replacement: unlike `LinkedList`, **`ArrayDeque` does NOT allow `null` elements** (it uses `null` internally as a sentinel in `poll()`/`peek()`).',
    answerMarkdown: [
      '- **Duplicates allowed?** **Yes** — both preserve every inserted occurrence.',
      '- **Multiple `null`s allowed?** **Yes** — both allow `0`, `1`, or many `null` entries.',
      '- **Order preserved?** **Yes** — strict insertion order.',
      '- **Bonus contrast:** `ArrayDeque` **forbids `null`** (throws `NullPointerException`), so keep that in mind when migrating from `LinkedList`.',
    ].join('\n'),
    codeSnippet: `List<String> al = new ArrayList<>();
al.add("Java");
al.add("Java"); // Duplicate OK
al.add(null);   // First null OK
al.add(null);   // Multiple nulls OK -> [Java, Java, null, null]

List<String> ll = new LinkedList<>(al); // Exact same: [Java, Java, null, null]

// Watch out: ArrayDeque forbids null!
Deque<String> dq = new ArrayDeque<>();
// dq.offer(null); // Throws NullPointerException!`,
    rubric: ['Confirms duplicates and multiple nulls allowed in both', 'Mentions ArrayDeque forbids null'],
    tags: ['ArrayList', 'LinkedList', 'NullHandling'],
  }),
  // Part 2: 10 Scenario-Based Interview Questions
  q({
    questionId: 'CJ-ALL-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Frequent random access scenario: An employee management app holds 1 million employee records and frequently retrieves employees by index. Would you choose `ArrayList` or `LinkedList`? Why?',
    hint: '**`ArrayList<>(1_000_000)`** — `O(1)` access + ~6× less structural memory + pre-sized to avoid intermediate resizes!',
    mentalModel:
      '**`ArrayList` — pre-sized with `new ArrayList<>(1_000_000)`!** Random access `get(i)` is **`O(1)`** direct array offset vs `O(n)` pointer traversal (up to 500,000 hops *per lookup*!) in `LinkedList`. On top of being orders of magnitude faster for reads, pre-sizing avoids ~29 intermediate array reallocations and saves ~20–30 MB of extra `Node` wrapper overhead on the JVM heap.',
    answerMarkdown: [
      '- **Choice:** **`new ArrayList<>(1_000_000)`**.',
      '- **Why:** **`O(1)`** `get(i)` (`RandomAccess`), contiguous CPU-cache-friendly RAM, **~20–30 MB lower structural overhead**, and zero resizing copies when pre-sized.',
    ].join('\n'),
    codeSnippet: `List<Employee> employees = new ArrayList<>(1_000_000); // Pre-sized!
// ... load 1M employees ...
Employee target = employees.get(650_000); // O(1) instant lookup!`,
    rubric: ['Chooses ArrayList with pre-sizing', 'Explains O(1) vs O(n) + memory savings'],
    tags: ['ArrayList', 'Scenario', 'Performance'],
  }),
  q({
    questionId: 'CJ-ALL-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Frequent insertion and deletion scenario: You are building a music playlist where songs are frequently inserted and removed from the beginning and middle of the list. Would you choose `ArrayList` or `LinkedList`? Explain your decision.',
    hint: 'Compare **head-heavy / iterator-based edits (`LinkedList`)** vs **realistic playlist size (100–1,000 songs)** where `ArrayList`’s cache speed often wins anyway!',
    mentalModel:
      'I give the nuanced engineering answer that interviewers love! **Algorithmically**, if you frequently insert/remove at the **beginning** (like “Play Next”) or remove/move nodes through a held **`ListIterator`** / cursor, **`LinkedList`** gives true **`O(1)`** pointer updates without shifting. **Practically**, however, most user playlists hold **50–5,000 songs**, where `ArrayList`’s native `System.arraycopy()` on contiguous RAM shifts a few hundred pointers in **microseconds** — often *faster* than `LinkedList` chasing heap nodes when jumping to a song by index or shuffling! For a huge Spotify-scale playlist with heavy “Play Next” queue behavior, I’d pair **`ArrayList`** (for random access/shuffle) with an **`ArrayDeque`** (for the “Up Next” queue).',
    answerMarkdown: [
      '- **Textbook choice for frequent head/iterator edits:** **`LinkedList`** (`O(1)` insert/delete at head & via `ListIterator`).',
      '- **Real-world benchmark caveat:** For typical playlists (dozens to a few thousand songs), **`ArrayList`** is often **faster overall** (instant jump-to-track `get(i)`, faster shuffle, microseconds to shift via `System.arraycopy`).',
      '- **Best architecture:** Separate the **playlist** (`ArrayList` — display, shuffle, random jump) from the **“Up Next” queue** (`ArrayDeque` — `O(1)` `addFirst`/`pollFirst`).',
    ].join('\n'),
    codeSnippet: `// Clean separation for a music player:
List<Song> playlist = new ArrayList<>();    // Fast display, jump-to-track & Collections.shuffle()
Deque<Song> upNextQueue = new ArrayDeque<>(); // True O(1) "Play Next" (addFirst) & consume (pollFirst)

upNextQueue.addFirst(favoriteSong);         // Play immediately after current song — O(1)!
Song next = upNextQueue.pollFirst();        // Instant dequeue — O(1)!`,
    rubric: ['Compares LinkedList head/iterator O(1) vs ArrayList real-world speed', 'Proposes playlist + queue split'],
    tags: ['ArrayList', 'LinkedList', 'Scenario', 'Design'],
  }),
  q({
    questionId: 'CJ-ALL-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Large data processing scenario: You are processing 5 lakh (500,000) records. You frequently iterate through the collection and occasionally access elements by index. Which collection would you prefer? Why?',
    hint: '**`ArrayList<>(500_000)`** — sequential iteration over contiguous RAM triggers **CPU hardware prefetching** (vastly faster than `LinkedList`!).',
    mentalModel:
      '**`ArrayList` wins on *both* requirements!** Even sequential iteration — where beginners often assume `ArrayList` and `LinkedList` tie because both are `O(n)` — is **much faster on `ArrayList`** because modern CPUs prefetch contiguous memory lines straight into L1/L2 cache. `LinkedList` suffers pointer-chasing cache misses across 500,000 scattered heap `Node`s *and* burns ~10–12 MB more RAM *and* takes `O(n)` on your occasional `get(i)` calls!',
    answerMarkdown: [
      '- **Choice:** **`new ArrayList<>(500_000)`**.',
      '- **Iteration speed:** Contiguous array triggers CPU cache-line prefetching (typically **3×–10× faster** than walking a 500k `LinkedList`!).',
      '- **Index access:** **`O(1)`** vs `O(n)`.',
      '- **Memory:** **~2 MB** refs vs **~12 MB** `Node` overhead (less GC pressure!).',
    ].join('\n'),
    codeSnippet: `List<String> batch = new ArrayList<>(500_000); // Single allocation, zero resizes!

// Sequential iteration over contiguous array triggers CPU hardware prefetching:
for (String row : batch) {
    process(row); // Much faster than LinkedList node-chasing cache misses!
}

// Occasional random access is still instant O(1):
String sample = batch.get(250_000);`,
    rubric: ['Chooses ArrayList', 'Explains CPU cache prefetching benefit even during O(n) iteration'],
    tags: ['ArrayList', 'Scenario', 'Performance'],
  }),
  q({
    questionId: 'CJ-ALL-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Removing elements while iterating scenario: You have an `ArrayList` of employees and need to remove all employees earning below ₹20,000 while iterating. How would you safely remove them? What happens if you call `list.remove()` inside an enhanced `for` loop?',
    hint: 'Direct `list.remove()` throws **`ConcurrentModificationException`**. Prefer **`removeIf()`** (single-pass **`O(n)`**!) over `Iterator.remove()` (`O(n²)` on `ArrayList`!).',
    mentalModel:
      'Calling `list.remove(emp)` inside an enhanced `for-each` loop throws **`ConcurrentModificationException`** immediately because the implicit `Iterator` detects `modCount != expectedModCount`. To fix it safely, use **`employees.removeIf(e -> e.salary() < 20_000)`** (best!) or an explicit `Iterator.remove()`. Here’s the bonus senior detail for `ArrayList`: **`removeIf()` compacts the array in a *single `O(n)` pass*** using a `BitSet`, whereas calling `iterator.remove()` inside a loop shifts elements on *every* match (**`O(n²)`** worst case on a huge `ArrayList`!).',
    answerMarkdown: [
      '- **Direct `list.remove()` in `for-each`:** Throws **`ConcurrentModificationException`**.',
      '- **Best fix:** **`employees.removeIf(e -> e.salary() < 20_000);`** — safe, readable, and **`O(n)`** single-pass compaction!',
      '- **Classic fix:** Explicit `Iterator.remove()` (safe, though `O(n²)` when deleting many items from a large `ArrayList`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT safe removal — throws ConcurrentModificationException!
// for (Employee e : employees) {
//     if (e.salary() < 20_000) employees.remove(e);
// }

// WITH removeIf() — BEST! Single-pass O(n) compaction on ArrayList!
employees.removeIf(e -> e.salary() < 20_000);

// WITH Iterator.remove() — classic alternative:
Iterator<Employee> it = employees.iterator();
while (it.hasNext()) {
    if (it.next().salary() < 20_000) {
        it.remove(); // Keeps expectedModCount in sync
    }
}`,
    rubric: ['Identifies ConcurrentModificationException', 'Explains removeIf() O(n) compaction vs Iterator.remove() O(n^2)'],
    tags: ['ArrayList', 'Scenario', 'Iterator'],
  }),
  q({
    questionId: 'CJ-ALL-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Queue implementation scenario: You are building a ticket booking system where customers are processed in FIFO order. Would you use `ArrayList` or `LinkedList`? Why? Is there a better collection?',
    hint: 'Between the two → **`LinkedList`** (`O(1)` `removeFirst`). **Even better:** **`ArrayDeque`** (single-threaded) or **`LinkedBlockingQueue` / `ArrayBlockingQueue`** (multi-threaded)!',
    mentalModel:
      'Between `ArrayList` and `LinkedList`, **`LinkedList`** wins easily because dequeuing the front customer (`poll()`) is **`O(1)`**, whereas `ArrayList.remove(0)` shifts *every waiting customer left* (`O(n)`). Then I immediately upgrade the answer: in real Java, **`ArrayDeque`** is **strictly better than `LinkedList`** for single-threaded FIFO queues (circular array, zero `Node` allocations, faster cache speed, forbids `null`). And in a real **multi-threaded ticket booking server**, you’d actually use **`LinkedBlockingQueue` / `ArrayBlockingQueue`** (or a distributed broker like **Kafka / RabbitMQ** across microservices!).',
    answerMarkdown: [
      '- **`ArrayList` vs `LinkedList`:** Choose **`LinkedList`** (`O(1)` `offer`/`poll` vs `ArrayList` `O(n)` `remove(0)` shift).',
      '- **Better single-threaded choice:** **`ArrayDeque`** (circular buffer — faster, far less memory, zero per-node GC; note: disallows `null`).',
      '- **Multi-threaded booking system:** **`ArrayBlockingQueue` / `LinkedBlockingQueue`** (or **Kafka/RabbitMQ** across pods).',
    ].join('\n'),
    codeSnippet: `// Better than BOTH ArrayList and LinkedList for FIFO queue:
Queue<String> bookingQueue = new ArrayDeque<>();
bookingQueue.offer("Customer-1"); // O(1) tail enqueue
bookingQueue.offer("Customer-2"); // O(1) tail enqueue

String served = bookingQueue.poll(); // "Customer-1" — O(1) head dequeue, zero shifts!`,
    rubric: ['Picks LinkedList over ArrayList (O(1) poll vs O(n) shift)', 'Recommends ArrayDeque / BlockingQueue'],
    tags: ['LinkedList', 'Queue', 'Scenario'],
  }),
  q({
    questionId: 'CJ-ALL-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Memory optimization scenario: Your application stores millions of objects, and memory consumption is becoming a problem. Between `ArrayList` and `LinkedList`, which consumes less memory and why?',
    hint: '**`ArrayList`** (~4B per slot vs ~24B `Node` wrapper per element — **saves tens of MB per million items!**). Add pre-sizing & `trimToSize()`!',
    mentalModel:
      '**`ArrayList` consumes dramatically less memory** — roughly **5×–6× less container overhead** per element! Every element in `LinkedList` forces a separate `Node` object allocation (~24 bytes with compressed OOPs, ~40 bytes without), creating millions of extra objects that also **slow down Garbage Collection mark/sweep pauses**! With `ArrayList`, there is just *one* contiguous array object (~4 bytes per reference). Bonus memory tips: **pre-size** (or call `trimToSize()` after bulk loads), and if storing millions of raw numbers like `int`/`double`, use a **primitive array (`int[]`)** or **Eclipse Collections** to eliminate Wrapper boxing overhead too!',
    answerMarkdown: [
      '- **Winner:** **`ArrayList`** (saves **~20 MB per million elements** on compressed oops, **~36 MB** without!).',
      '- **GC impact:** 1M `LinkedList` nodes = **1M extra heap objects** the GC must trace.',
      '- **Bonus tuning:** Call `trimToSize()` after shrinking, pre-size to exact count, or use **`int[]` / `double[]`** for primitive-heavy datasets.',
    ].join('\n'),
    codeSnippet: `// Memory comparison for 1,000,000 elements (typical 64-bit JVM w/ compressed oops):
//   ArrayList<Order>  -> ~4 MB  (1 contiguous Object[] array!)
//   LinkedList<Order> -> ~24 MB (1,000,000 individual Node wrapper objects!)
//
// Bonus: GC must trace 1M extra Node objects in LinkedList during mark/sweep!
ArrayList<Order> orders = new ArrayList<>(1_000_000); // Zero wasted slack capacity!`,
    rubric: ['Chooses ArrayList with byte math', 'Mentions GC object-graph overhead + trimToSize()'],
    tags: ['ArrayList', 'Memory', 'Scenario'],
  }),
  q({
    questionId: 'CJ-ALL-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Frequent operations at both ends scenario: You are building a browser history or navigation system adding and removing from both the beginning and end. Would you choose `ArrayList` or `LinkedList`? Would `ArrayDeque` be a better option?',
    hint: '**`ArrayDeque` wins over BOTH** — `O(1)` amortized at both ends using a **circular array** with zero `Node` overhead! (And note the classic browser back/forward = **two stacks**!)',
    mentalModel:
      'Between `ArrayList` and `LinkedList`, **`LinkedList`** is better because `addFirst`/`removeFirst` are **`O(1)`** (vs `ArrayList` `O(n)` shifting). **Yes — `ArrayDeque` is even better than `LinkedList`!** It uses a resizable **circular array** (`head` and `tail` indices wrap around using bitwise AND), giving **`O(1)` amortized operations at *both* ends**, far less memory, better CPU cache locality, and zero `Node` allocations — making it the official JDK recommendation for both stacks and queues (as long as you don’t store `null`s). For browser Back/Forward specifically, I’d use **two `ArrayDeque<String>` stacks** (`backStack` and `forwardStack`).',
    answerMarkdown: [
      '- **`ArrayList` vs `LinkedList`:** `LinkedList` wins (`O(1)` at both ends).',
      '- **Best overall:** **`ArrayDeque`** (circular buffer: `O(1)` amortized `addFirst`/`addLast`/`removeFirst`/`removeLast`, ~6× less memory, cache-friendly!).',
      '- **Only caveat:** `ArrayDeque` **forbids `null`** elements.',
    ].join('\n'),
    codeSnippet: `// Browser Back / Forward navigation using ArrayDeque (modern replacement for Stack/LinkedList):
Deque<String> backStack = new ArrayDeque<>();
Deque<String> forwardStack = new ArrayDeque<>();
String current = "home.com";

void visit(String url) {
    backStack.push(current);   // O(1)
    current = url;
    forwardStack.clear();      // New branch clears forward history
}

void back() {
    if (!backStack.isEmpty()) {
        forwardStack.push(current);
        current = backStack.pop(); // O(1)
    }
}`,
    rubric: ['Picks LinkedList over ArrayList, then upgrades to ArrayDeque', 'Explains circular array + no nulls'],
    tags: ['LinkedList', 'ArrayDeque', 'Scenario'],
  }),
  q({
    questionId: 'CJ-ALL-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Thread safety scenario: Multiple threads are accessing and modifying the same `ArrayList` simultaneously. What problems can occur? How would you make it thread-safe?',
    hint: '**Lost updates, `ArrayIndexOutOfBoundsException`, `null` slots, stale reads, `ConcurrentModificationException`!** Fix by **read/write ratio**.',
    mentalModel:
      'Simultaneous writes to an unsynchronized `ArrayList` trigger real production bugs: **lost updates** (two threads read the same `size` and overwrite each other’s slot), **`ArrayIndexOutOfBoundsException`** (writing during a concurrent resize), **unexpected `null` entries**, **memory visibility bugs** (stale reads), and **`ConcurrentModificationException`** while iterating. Pick your thread-safe solution based on **read vs write ratio**: **`CopyOnWriteArrayList`** for read-heavy/rare-write lists; **`Collections.synchronizedList(new ArrayList<>())`** (with manual `synchronized (list)` around iteration) for balanced/write-heavy lists; or **keep lists thread-local / immutable (`List.copyOf`)** when sharing snapshots across threads.',
    answerMarkdown: [
      '- **Failures:** Lost updates (`elementData[size++]` race), `ArrayIndexOutOfBoundsException`, stale visibility, `null` slots, `ConcurrentModificationException`.',
      '- **Fixes:**',
      '  - **Read-heavy, rare writes:** **`CopyOnWriteArrayList`** (lock-free reads, snapshot iterator).',
      '  - **Write-heavy:** `Collections.synchronizedList(new ArrayList<>())` + **`synchronized (list)` block around loops**.',
      '  - **Best when possible:** Don’t share mutable state — pass immutable `List.copyOf(list)` snapshots!',
    ].join('\n'),
    codeSnippet: `// Read-heavy shared config/listeners -> CopyOnWriteArrayList
List<String> safeReads = new CopyOnWriteArrayList<>();

// Write-heavy shared list -> synchronizedList + explicit lock for iteration/compound checks
List<String> safeWrites = Collections.synchronizedList(new ArrayList<>());
synchronized (safeWrites) {
    if (!safeWrites.contains("item")) { // Check-then-act MUST be under same lock!
        safeWrites.add("item");
    }
}`,
    rubric: ['Names race condition / lost writes / AIOOBE / CME', 'Chooses fix based on read/write ratio'],
    tags: ['ArrayList', 'Concurrency', 'Scenario'],
  }),
  q({
    questionId: 'CJ-ALL-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Performance comparison scenario: Application A frequently searches and retrieves elements by index. Application B frequently inserts and deletes elements at the beginning. Which collection would you choose for each? Explain using time complexity.',
    hint: 'App A → **`ArrayList`** (`O(1)` `get(i)`, `O(log n)` binary search if sorted). App B → **`LinkedList` or `ArrayDeque`** (`O(1)` head ops vs `ArrayList` `O(n)` shift!).',
    mentalModel:
      'Clean, decisive split backed directly by Big-O: **Application A** clearly needs **`ArrayList`** — `get(i)` is **`O(1)`** (vs `LinkedList` `O(n)`), and if the data is sorted, `Collections.binarySearch()` drops value lookups to **`O(log n)`** (vs `O(n)`). Note: if App A searches *by key/ID* rather than index, **`HashMap`** drops even that to **`O(1)`**! **Application B** clearly needs **`LinkedList`** (or even faster: **`ArrayDeque`** if index access isn’t needed!) — head insert/delete is **`O(1)`** pointer update (vs `ArrayList` **`O(n)`** shifting every existing element on every operation).',
    answerMarkdown: [
      '| Application | Best Choice | Time Complexity | Why Alternative Hurts |',
      '| :--- | :--- | :--- | :--- |',
      '| **App A** (index access / search) | **`ArrayList`** *(or `HashMap` if searching by key)* | `get(i)`: **`O(1)`** · binary search: **`O(log n)`** | `LinkedList.get(i)` is `O(n)` |',
      '| **App B** (head insert / delete) | **`LinkedList`** *(upgrade: **`ArrayDeque`**)* | `addFirst` / `removeFirst`: **`O(1)`** | `ArrayList.add(0, e)` shifts `O(n)` |',
    ].join('\n'),
    codeSnippet: `// App A: random access & sorted binary search
List<Integer> appA = new ArrayList<>();
appA.get(500);                               // O(1)

// App B: frequent head insert/delete
Deque<String> appB = new ArrayDeque<>();     // Faster than LinkedList if List API isn't needed!
appB.addFirst("new-head");                   // O(1)
appB.removeFirst();                          // O(1)`,
    rubric: ['App A -> ArrayList O(1)/O(log n)', 'App B -> LinkedList/ArrayDeque O(1) head ops'],
    tags: ['ArrayList', 'LinkedList', 'Complexity', 'Scenario'],
  }),
  q({
    questionId: 'CJ-ALL-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Real-world shopping cart scenario: Users add products, remove products, retrieve products by index, and iterate through all products. Would you choose `ArrayList` or `LinkedList`? Explain based on performance, memory, and actual usage patterns.',
    hint: '**`ArrayList`**! Typical carts hold **1–50 items** — `O(1)` index reads, fastest iteration, minimal memory, and shifting 20 items takes nanoseconds! *(Bonus: `LinkedHashMap<ProductId, CartItem>` for quantity merges.)*',
    mentalModel:
      '**`ArrayList` every time!** Look at real e-commerce usage patterns: **(1) Size:** A shopping cart almost always has **1 to 50 items**. Shifting 10–50 array references on `remove()` takes **nanoseconds**, so `LinkedList`’s theoretical head-delete advantage never shows up in real life. **(2) Reads & Iteration:** Carts are *read and iterated* constantly (rendering UI, calculating subtotal, applying coupons, checking inventory, tax calculation) — `ArrayList` gives **`O(1)`** `get(i)` and cache-friendly iteration. **(3) Memory:** Millions of concurrent user carts across an e-commerce cluster make `ArrayList`’s ~6× lower overhead a massive heap savings! *(And in a full production cart model, I’d wrap items in a **`LinkedHashMap<String, CartItem>`** so adding the same product twice cleanly increments `quantity` in `O(1)` while keeping display order.)*',
    answerMarkdown: [
      '- **Choice:** **`ArrayList`** (over `LinkedList`).',
      '- **Usage pattern:** Reads/iterations (render, subtotal, tax, promo check) vastly outnumber edits; carts are small (1–50 items), so `remove()` shifting takes nanoseconds.',
      '- **Performance:** `O(1)` indexed lookup + cache-friendly iteration + `O(1)` amortized append.',
      '- **Memory:** Across millions of active user carts, avoids millions of redundant `LinkedList.Node` objects.',
      '- **Production upgrade:** `LinkedHashMap<String, CartItem>` to merge duplicate SKUs by incrementing `quantity` in `O(1)`.',
    ].join('\n'),
    codeSnippet: `// Simple cart: ArrayList wins easily on reads, iteration & memory
List<CartItem> items = new ArrayList<>();
items.add(new CartItem("SKU-101", 2));
items.removeIf(i -> i.sku().equals("SKU-101")); // Fast, single-pass, tiny array

// Production cart (deduplicates SKUs + keeps add order):
Map<String, CartItem> cart = new LinkedHashMap<>();`,
    rubric: ['Chooses ArrayList with real cart size + read/write ratio + memory', 'Mentions LinkedHashMap upgrade'],
    tags: ['ArrayList', 'Scenario', 'SystemDesign'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-ALL-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'You call `Collections.binarySearch(list, target)` on a sorted **`LinkedList`** of 1,000,000 elements. What is the time complexity?',
    hint: '`LinkedList` does **NOT** implement `RandomAccess` — so `Collections.binarySearch` switches to an iterator fallback!',
    mentalModel:
      'A classic JDK internals trap! Because `LinkedList` does **not** implement `RandomAccess`, `Collections.binarySearch()` falls back to `iteratorBinarySearch()`. Even though it performs only `O(log n)` **comparisons**, moving the `ListIterator` forward/backward across nodes still costs **`O(n)` total traversal time**! Only a `RandomAccess` list like **`ArrayList`** achieves true **`O(log n)`** binary search.',
    answerMarkdown: 'JDK checks `list instanceof RandomAccess`. For `LinkedList`, it uses an iterator fallback that makes `O(log n)` comparisons but takes **`O(n)` traversal time**.',
    codeSnippet: `// Inside OpenJDK Collections.binarySearch():
if (list instanceof RandomAccess || list.size() < BINARYSEARCH_THRESHOLD) {
    return indexedBinarySearch(list, key);   // ArrayList  -> O(log n)!
} else {
    return iteratorBinarySearch(list, key);  // LinkedList -> O(n) traversal time!
}`,
    options: [
      { id: 'A', text: '`O(1)`' },
      { id: 'B', text: '`O(log n)`' },
      { id: 'C', text: '`O(n)` traversal time (`O(log n)` comparisons)' },
      { id: 'D', text: 'Throws `UnsupportedOperationException`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows RandomAccess check switches binarySearch to O(n) iterator fallback'],
    tags: ['ArrayList', 'LinkedList', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-ALL-022',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'After calling `new ArrayList<>()` (no arguments) in Java 17 — **before** calling `add()` — what is the length of its internal `elementData` array?',
    hint: 'Java 8+ introduced **lazy allocation** using `DEFAULTCAPACITY_EMPTY_ELEMENTDATA`!',
    mentalModel:
      'In Java 7 and earlier, `new ArrayList<>()` immediately allocated `new Object[10]` — wasting memory whenever you returned empty lists. Since **Java 8**, the no-arg constructor sets `elementData = DEFAULTCAPACITY_EMPTY_ELEMENTDATA` (length **`0`**) and waits until the **first `add()`** to allocate length **`10`**!',
    answerMarkdown: 'Length is **`0`** initially (lazy empty shared array). Capacity jumps to **`10`** on the **first `add()`**.',
    codeSnippet: `// Java 8+ lazy allocation saves memory for empty lists:
List<String> list = new ArrayList<>(); // Backing array length = 0 (shared empty array!)
list.add("first");                     // NOW allocates Object[10]!`,
    options: [
      { id: 'A', text: '`0` (allocated lazily to `10` on the first `add()`)' },
      { id: 'B', text: '`10` immediately in the constructor' },
      { id: 'C', text: '`16` immediately in the constructor' },
      { id: 'D', text: '`1` initially, then doubles' },
    ],
    correctAnswers: ['A'],
    rubric: ['Knows lazy 0 -> 10 allocation introduced in Java 8'],
    tags: ['ArrayList', 'MCQ', 'Internals'],
  }),
  q({
    questionId: 'CJ-ALL-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call `list.subList(1, 3)` on an `ArrayList`, then **modify the original list structurally** (`list.add("Z")`), and then read from `sub`?',
    hint: '`subList()` returns a **live view**, NOT an independent copy!',
    mentalModel:
      'One of the sneakiest `ArrayList` traps in production! `subList(from, to)` returns a **live backed view** sharing the parent’s `elementData` and checking `parent.modCount`. If you structurally add/remove on the **original** `ArrayList` directly, reading or iterating `sub` immediately throws **`ConcurrentModificationException`**. If you want an independent slice, wrap it: `new ArrayList<>(list.subList(1, 3))` or `List.copyOf(...)`!',
    answerMarkdown: '`subList()` is a **backed view**, not a copy — structurally modifying the parent directly invalidates the view and triggers **`ConcurrentModificationException`**.',
    codeSnippet: `List<String> base = new ArrayList<>(List.of("A", "B", "C", "D"));
List<String> sub  = base.subList(1, 3); // View: [B, C]
base.add("E");                          // Structural edit on parent!
// sub.get(0); // Throws ConcurrentModificationException!

// Safe independent copy:
List<String> safeCopy = new ArrayList<>(base.subList(1, 3));`,
    options: [
      { id: 'A', text: '`sub` stays completely unaffected because it is a copy' },
      { id: 'B', text: '`sub` automatically includes `"E"`' },
      { id: 'C', text: 'Reading `sub` throws `ConcurrentModificationException`' },
      { id: 'D', text: 'It fails to compile' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows subList returns a backed view with CME risk'],
    tags: ['ArrayList', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-ALL-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'If you have a `LinkedList` of `1,000` elements and call `list.get(998)`, approximately how many node hops does OpenJDK perform?',
    hint: 'Remember `LinkedList.node(int index)` checks whether `index` is in the **first half or second half**!',
    mentalModel:
      'Because `LinkedList` is **doubly linked** and maintains a `last` tail pointer, `node(998)` notices `998 >= 500` (`size >> 1`) and walks **backward from `last` (`index 999`)** — reaching `998` in **just `1` hop**! It’s still `O(n)` worst case (index `500` takes `500` hops), never `1,000`.',
    answerMarkdown: 'OpenJDK checks `index < (size >> 1)`. Since `998 >= 500`, it starts at **`last` (index `999`)** and steps backward **1 hop** (`x = x.prev`).',
    codeSnippet: `// size = 1000, last node = index 999
// LinkedList.node(998) checks: is 998 < (1000 >> 1) (500)? NO!
// Starts from tail (index 999) and walks backward just 1 hop (x = x.prev)!
LinkedList<Integer> list = new LinkedList<>();
for (int i = 0; i < 1000; i++) list.add(i);
System.out.println(list.get(998)); // 998 (found in just 1 hop from tail!)`,
    options: [
      { id: 'A', text: '998 hops (always starts from head)' },
      { id: 'B', text: '500 hops' },
      { id: 'C', text: '1 hop (starts backward from tail)' },
      { id: 'D', text: '0 hops (uses an internal array index)' },
    ],
    correctAnswers: ['C'],
    rubric: ['Understands LinkedList bidirectional tail lookup'],
    tags: ['LinkedList', 'MCQ', 'Internals'],
  }),
];
