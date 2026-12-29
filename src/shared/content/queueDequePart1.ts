import type { Question } from '../types.js';

const TS = '2026-12-29T09:15:00.000Z';
const BATCH = 'CJ-QDP-34';
const CONCEPT = 'core-java.collections.queue-deque-and-priorityqueue';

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
    tags: ['Queue', 'Deque', 'PriorityQueue', 'Collections'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const QUEUE_DEQUE_PART1: Question[] = [
  q({
    questionId: 'CJ-QDP-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the `Queue` interface in Java, and how does it work?',
    hint: 'Extends **`Collection<E>`** for holding elements **prior to processing** — typically **FIFO** (or **priority order** in `PriorityQueue`), with **two method families** (throws vs returns special value)!',
    mentalModel:
      'Think of `Queue<E>` (in `java.util`, extending `Collection<E>`) as a **waiting line for elements waiting to be processed**. Most queues follow **FIFO (First-In, First-Out)** — add at the **tail**, inspect/remove from the **head** — though **`PriorityQueue`** orders elements by priority instead of arrival time. What makes `Queue`’s API special is its **paired method design**: every core operation (insert, remove, inspect) comes in **two flavors** — one that **throws an exception** on failure (`add`, `remove`, `element`) and one that **returns a special value** (`offer` → `false`, `poll`/`peek` → `null`).',
    answerMarkdown: [
      '- **Hierarchy:** `Iterable` → `Collection` → **`Queue<E>`**.',
      '- **Standard ordering:** **FIFO** (`ArrayDeque`, `LinkedList`, `ArrayBlockingQueue`), or **priority** (`PriorityQueue`).',
      '- **Complete 2×3 method matrix:**',
      '| Operation | Throws Exception | Returns Special Value |',
      '| :--- | :--- | :--- |',
      '| **Insert** (at tail) | `add(e)` *(IllegalStateException if full)* | **`offer(e)`** *(`false` if full)* |',
      '| **Remove** (head) | `remove()` *(NoSuchElementException if empty)* | **`poll()`** *(`null` if empty)* |',
      '| **Inspect** (head) | `element()` *(NoSuchElementException if empty)* | **`peek()`** *(`null` if empty)* |',
    ].join('\n'),
    codeSnippet: `Queue<String> jobs = new ArrayDeque<>();

// Enqueue at the TAIL (safe non-throwing offer):
jobs.offer("send-welcome-email");
jobs.offer("generate-invoice");

// Inspect HEAD without removing:
System.out.println("Next job: " + jobs.peek());    // "send-welcome-email" (still in queue!)
System.out.println("Queue size: " + jobs.size());  // 2

// Remove & return HEAD (FIFO order):
System.out.println("Done: " + jobs.poll());        // "send-welcome-email"
System.out.println("Done: " + jobs.poll());        // "generate-invoice"
System.out.println("Empty poll: " + jobs.poll());  // null (safe when empty — no crash!)`,
    rubric: ['Explains FIFO/priority waiting line', 'Shows all 3 paired method groups (throw vs special value)'],
    tags: ['Queue', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-QDP-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Queue` and `Deque`?',
    hint: '**Single-ended (tail in, head out)** vs **Double-Ended Queue (both ends — works as FIFO Queue *and* LIFO Stack!)**.',
    mentalModel:
      'A **`Queue`** is strictly **one-way**: insert at the **tail**, remove from the **head** (FIFO or priority). A **`Deque`** (*“deck”*, **Double-Ended Queue**) extends `Queue` and unlocks insert, remove, and inspect at **BOTH the front (`First`) and back (`Last`)**! Because it handles both FIFO and LIFO effortlessly, `Deque` — specifically **`ArrayDeque`** — is Java’s **official replacement for both legacy `Stack` and `LinkedList`-as-a-queue**!',
    answerMarkdown: [
      '| Aspect | `Queue<E>` | `Deque<E>` (extends `Queue<E>`) |',
      '| :--- | :--- | :--- |',
      '| **Access ends** | Insert at **tail**, remove at **head** | **Both ends** (`First` & `Last`) |',
      '| **Orderings supported** | FIFO or Priority | **FIFO Queue** *and* **LIFO Stack** |',
      '| **Key methods** | `offer`, `poll`, `peek` | `offerFirst/Last`, `pollFirst/Last`, `push/pop` |',
      '| **Top implementations** | `ArrayDeque`, `PriorityQueue`, `LinkedBlockingQueue` | **`ArrayDeque`**, `LinkedList`, `ConcurrentLinkedDeque` |',
    ].join('\n'),
    codeSnippet: `// Queue: one-way FIFO (tail in, head out)
Queue<String> fifo = new ArrayDeque<>();
fifo.offer("first");
fifo.offer("second");
System.out.println("FIFO poll: " + fifo.poll());   // "first"

// Deque: BOTH ends unlocked (FIFO Queue AND LIFO Stack!)
Deque<String> deque = new ArrayDeque<>();
deque.offerFirst("front");        // [front]
deque.offerLast("back");          // [front, back]
System.out.println("First: " + deque.pollFirst()); // "front"
System.out.println("Last:  " + deque.pollLast());  // "back"

// Using Deque as a LIFO Stack (replaces legacy java.util.Stack!):
Deque<String> stack = new ArrayDeque<>();
stack.push("page1");
stack.push("page2");
System.out.println("Pop: " + stack.pop());         // "page2" (last in, first out!)`,
    rubric: ['Distinguishes single-ended vs double-ended', 'Notes Deque replaces legacy Stack'],
    tags: ['Queue', 'Deque', 'Comparison'],
  }),
  q({
    questionId: 'CJ-QDP-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the differences between `add()` and `offer()` methods in `Queue`?',
    hint: 'Same behavior on **unbounded** queues; on **bounded/capacity-restricted queues**, `add()` throws **`IllegalStateException`** while `offer()` returns **`false`**!',
    mentalModel:
      'Both insert an element at the tail (or heap position in `PriorityQueue`) and return `true` when space is available. The difference shows up on **bounded queues** (like `new ArrayBlockingQueue<>(2)`): when the queue is **full**, **`add(e)` throws `IllegalStateException: Queue full`**, whereas **`offer(e)` gracefully returns `false`** without throwing! That’s why **`offer()` is strongly preferred** in production queue code whenever fullness is a normal, expected condition.',
    answerMarkdown: [
      '| Method | Space Available | Queue Full (bounded queue) | Origin |',
      '| :--- | :--- | :--- | :--- |',
      '| **`add(e)`** | Inserts, returns `true` | Throws **`IllegalStateException`** | Inherited from `Collection` |',
      '| **`offer(e)`** | Inserts, returns `true` | Returns **`false`** (no exception!) | Defined on `Queue` |',
      '',
      '*(Note: On **unbounded** queues like `ArrayDeque` or `PriorityQueue`, both always succeed unless `null` is passed or JVM runs out of memory.)*',
    ].join('\n'),
    codeSnippet: `// Bounded queue with capacity = 2
Queue<String> bounded = new ArrayBlockingQueue<>(2);
bounded.add("A"); // Returns true
bounded.add("B"); // Returns true — queue is now FULL!

// 1. offer(e) when FULL: returns false gracefully (preferred in production!)
boolean inserted = bounded.offer("C");
System.out.println("offer('C') returned: " + inserted); // false (no exception!)

// 2. add(e) when FULL: throws IllegalStateException!
try {
    bounded.add("C");
} catch (IllegalStateException e) {
    System.out.println("add('C') threw: " + e.getMessage()); // Queue full
}`,
    rubric: ['Distinguishes IllegalStateException vs false on bounded queues'],
    tags: ['Queue', 'API'],
  }),
  q({
    questionId: 'CJ-QDP-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the differences between `remove()` and `poll()` methods in `Queue`?',
    hint: 'On an **empty** queue: `remove()` throws **`NoSuchElementException`**; `poll()` returns **`null`**! (Plus `remove(Object)` overload removes a specific value.)',
    mentalModel:
      'Both **remove and return the head element** of the queue. When the queue is **empty**, **`remove()` throws `NoSuchElementException`**, while **`poll()` returns `null`** — making `poll()` ideal for draining loops like `while ((job = queue.poll()) != null)`! *(Quick reminder: `remove(Object o)` is a separate overload inherited from `Collection` that searches and removes a matching element anywhere in the queue.)*',
    answerMarkdown: [
      '| Method | Non-Empty Queue | Empty Queue |',
      '| :--- | :--- | :--- |',
      '| **`remove()`** | Removes & returns head | Throws **`NoSuchElementException`** |',
      '| **`poll()`** | Removes & returns head | Returns **`null`** |',
    ].join('\n'),
    codeSnippet: `Queue<String> q = new ArrayDeque<>(); // Empty queue!

// 1. poll() on empty queue: returns null safely
System.out.println("poll() on empty: " + q.poll()); // null

// 2. remove() on empty queue: throws NoSuchElementException!
try {
    q.remove();
} catch (NoSuchElementException e) {
    System.out.println("remove() threw NoSuchElementException!");
}

// 3. Idiomatic drain loop using poll() (no extra isEmpty() check needed!):
q.offer("job-1");
q.offer("job-2");
String item;
while ((item = q.poll()) != null) {
    System.out.println("Processing: " + item); // job-1, then job-2
}`,
    rubric: ['States NoSuchElementException vs null on empty queue'],
    tags: ['Queue', 'API'],
  }),
  q({
    questionId: 'CJ-QDP-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the differences between `element()` and `peek()` methods in `Queue`?',
    hint: 'Both **inspect without removing** — on an **empty** queue, `element()` throws **`NoSuchElementException`**, while `peek()` returns **`null`**!',
    mentalModel:
      'Both methods let you **read the head element without removing it** (size stays unchanged!). The only difference is empty-queue behavior: **`element()` throws `NoSuchElementException`**, whereas **`peek()` returns `null`**. (Notice `peek()` is unambiguous in `ArrayDeque` and `PriorityQueue` because neither allows `null` elements!)',
    answerMarkdown: [
      '| Method | Non-Empty Queue | Empty Queue | Mutates Queue? |',
      '| :--- | :--- | :--- | :--- |',
      '| **`element()`** | Returns head | Throws **`NoSuchElementException`** | No |',
      '| **`peek()`** | Returns head | Returns **`null`** | No |',
    ].join('\n'),
    codeSnippet: `Queue<Integer> q = new PriorityQueue<>(); // Empty queue!

// 1. peek() on empty queue: returns null safely
System.out.println("peek() on empty: " + q.peek()); // null

// 2. element() on empty queue: throws NoSuchElementException!
try {
    q.element();
} catch (NoSuchElementException e) {
    System.out.println("element() threw NoSuchElementException!");
}

// 3. Non-destructive inspect when non-empty:
q.offer(42);
System.out.println("peek(): " + q.peek()); // 42 (kept in queue!)
System.out.println("size(): " + q.size()); // 1`,
    rubric: ['Non-destructive inspect + NoSuchElementException vs null'],
    tags: ['Queue', 'API'],
  }),
  q({
    questionId: 'CJ-QDP-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `PriorityQueue` in Java, and how does it work internally?',
    hint: 'Unbounded queue backed by a **resizable `Object[] queue` binary min-heap** — `siftUp()` on `offer()`, `siftDown()` on `poll()`, **initial capacity `11`**!',
    mentalModel:
      '`PriorityQueue<E>` (in `java.util`) is an **unbounded priority queue** where the **highest-priority element always sits at index `0` (the head)**, regardless of insertion order! Internally, it stores elements inside a **resizable `Object[] queue` array representing a complete binary min-heap** (default initial capacity **`11`** — not 10 or 16!). For any node at index `i`: **`parent = (i - 1) / 2`**, **`left = 2i + 1`**, and **`right = 2i + 2`**. On **`offer(e)`**, it appends at the end and calls **`siftUp()`** (swapping upward until the heap property holds). On **`poll()`**, it removes `queue[0]`, moves the *last* element to index `0`, and calls **`siftDown()`** (swapping downward with the smaller child). And when full, it **doubles (`+oldCap + 2`) if `< 64`, else grows by `1.5×`**!',
    answerMarkdown: [
      '- **Backing store:** `transient Object[] queue` (default capacity **`11`**).',
      '- **Heap index math (zero child pointers needed!):**',
      '  - `parent(i) = (i - 1) >>> 1`',
      '  - `left(i)   = (i << 1) + 1`',
      '  - `right(i)  = (i << 1) + 2`',
      '- **`offer(e)`:** Place at end → **`siftUp()`** (`O(log n)`).',
      '- **`poll()`:** Save `queue[0]`, move last element to root → **`siftDown()`** (`O(log n)`).',
      '- **`peek()`:** Simply return `queue[0]` (`O(1)`!).',
      '- **Dynamic growth:** Doubles (roughly `2×`, specifically `old + old + 2`) when `< 64`; grows **`1.5×`** when `>= 64`.',
    ].join('\n'),
    codeSnippet: `// Array representation of binary min-heap [2, 5, 10, 15, 20]:
// Index:  0   1   2   3   4
// Value: [2,  5, 10, 15, 20]
//
// Tree view:      2 (i=0)
//               /         \
//           5 (i=1)      10 (i=2)
//          /      \
//      15 (i=3)  20 (i=4)
// Notice: queue[0] is ALWAYS the smallest element! (No pointer objects needed!)`,
    rubric: ['Explains Object[] binary min-heap + index formulas', 'Explains siftUp/siftDown + default cap 11'],
    tags: ['PriorityQueue', 'Internals'],
  }),
  q({
    questionId: 'CJ-QDP-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which data structure does `PriorityQueue` use internally?',
    hint: 'A **complete binary heap** (**min-heap** by default) implemented cleanly over a flat **resizable `Object[]` array**!',
    mentalModel:
      '`PriorityQueue` uses a **binary heap** (specifically a **min-heap** by default), stored compactly inside a flat **`Object[]` array**! Because a binary heap is always a *complete* binary tree (every level filled left-to-right), Java doesn’t need `left`/`right`/`parent` node objects at all — parent and child positions are computed with pure bit-shifts (`2i + 1`, `2i + 2`, `(i - 1) / 2`), giving awesome memory efficiency and CPU cache locality!',
    answerMarkdown: [
      '- **Data structure:** **Binary Heap** (min-heap by default; max-heap via reversed `Comparator`).',
      '- **Physical layout:** Flat **`Object[] queue`** array (no `Node` wrappers!).',
      '- **Heap rule (min-heap):** `parent <= leftChild` and `parent <= rightChild` (siblings have **no** ordering requirement!).',
    ].join('\n'),
    codeSnippet: `// Siblings in a binary heap need NOT be sorted — ONLY parent <= children!
// Valid min-heap backing array: [1, 10, 2, 15, 20]
//
//        1 (index 0)            <- global minimum ALWAYS at root queue[0]!
//       /           \
//   10 (index 1)   2 (index 2)  <- 10 > 2 is completely valid!
//   /        \
// 15 (i=3)  20 (i=4)
//
// Index math (no Node pointer objects needed!):
//   parent(i) = (i - 1) / 2   e.g. parent(4) = 1
//   left(i)   = 2*i + 1       e.g. left(1)   = 3
//   right(i)  = 2*i + 2       e.g. right(1)  = 4`,
    rubric: ['Names binary heap (min-heap default) over Object[] array'],
    tags: ['PriorityQueue', 'DataStructures'],
  }),
  q({
    questionId: 'CJ-QDP-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a min-heap and a max-heap?',
    hint: 'Min-heap: **parent ≤ children (smallest at root)** — Java default. Max-heap: **parent ≥ children (largest at root)** — use **`Collections.reverseOrder()`**!',
    mentalModel:
      'In a **min-heap**, every parent node is **less than or equal to** its children — so the **minimum element always sits at the root (`peek()`/`poll()`)**. Java’s `PriorityQueue` is a **min-heap by default**. In a **max-heap**, every parent node is **greater than or equal to** its children — so the **maximum element always sits at the root**. In Java, you get a max-heap simply by passing **`Collections.reverseOrder()`** (or `.reversed()` on a `Comparator`) to the `PriorityQueue` constructor!',
    answerMarkdown: [
      '| Property | Min-Heap (Java Default) | Max-Heap |',
      '| :--- | :--- | :--- |',
      '| **Invariant** | `parent <= children` | `parent >= children` |',
      '| **Root (`peek()` / `poll()`)** | **Smallest** element | **Largest** element |',
      '| **Java creation** | `new PriorityQueue<>()` | `new PriorityQueue<>(Collections.reverseOrder())` |',
      '| **Classic use case** | K **largest** elements, Dijkstra, earliest deadline | K **smallest** elements, highest-score task scheduler |',
    ].join('\n'),
    codeSnippet: `// 1. MIN-HEAP (Java default): smallest element ALWAYS comes out first!
Queue<Integer> minHeap = new PriorityQueue<>();
minHeap.addAll(List.of(10, 30, 20));
System.out.println("Min-heap peek: " + minHeap.peek()); // 10
System.out.println("Min-heap poll: " + minHeap.poll()); // 10

// 2. MAX-HEAP: pass Collections.reverseOrder() -> largest element first!
Queue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
maxHeap.addAll(List.of(10, 30, 20));
System.out.println("Max-heap peek: " + maxHeap.peek()); // 30
System.out.println("Max-heap poll: " + maxHeap.poll()); // 30`,
    rubric: ['Contrasts invariant, root element, Java constructor, and K-largest/smallest use'],
    tags: ['PriorityQueue', 'Heap', 'Comparison'],
  }),
  q({
    questionId: 'CJ-QDP-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does `PriorityQueue` maintain insertion order?',
    hint: '**No** — neither insertion order **nor sorted iteration order!** Only **`poll()`** removes in priority order (and ties have **NO FIFO guarantee**!).',
    mentalModel:
      '**No — and in fact, there’s a double trap here!** **(1)** `PriorityQueue` does **NOT** preserve insertion order — `poll()` always returns the highest-priority (smallest) element first. **(2)** Calling `for (E x : pq)` or `System.out.println(pq)` does **NOT** return elements in sorted priority order either — it just prints the raw internal **heap array**! Only repeatedly calling **`poll()`** extracts elements in strict priority order. **(3)** Even among **equal-priority ties**, `PriorityQueue` does **not** guarantee FIFO order — add an explicit sequence counter if tie-breaking order matters!',
    answerMarkdown: [
      '- **Insertion order?** **No.**',
      '- **Sorted `for-each` / `toString()` order?** **No!** Iterates the raw heap array order.',
      '- **Strict priority order?** **Only via repeated `poll()` / `remove()`.**',
      '- **Tie-breaking (equal priority)?** **Arbitrary** unless you include a sequence number in your `Comparator`!',
    ].join('\n'),
    codeSnippet: `PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(30, 10, 20, 5, 15));

// TRAP: toString() & for-each iterate RAW internal heap array — NOT sorted order!
System.out.println("toString(): " + pq); // e.g. [5, 10, 20, 30, 15] (NOT sorted!)

// ONLY draining via poll() returns elements in strict priority order:
System.out.print("poll() order: ");
while (!pq.isEmpty()) {
    System.out.print(pq.poll() + " ");   // Prints: 5 10 15 20 30
}`,
    rubric: ['States No insertion order', 'Warns for-each/toString is NOT sorted', 'Notes arbitrary tie order'],
    tags: ['PriorityQueue', 'Trap'],
  }),
  q({
    questionId: 'CJ-QDP-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `PriorityQueue` determine the priority of elements?',
    hint: '**`Comparator`** (if passed to constructor) takes precedence — otherwise falls back to **`Comparable.compareTo()`** (throws **`ClassCastException`** if neither exists!).',
    mentalModel:
      'Just like `TreeSet` and `TreeMap`, `PriorityQueue` checks in exact order: **(1)** If you supplied a **`Comparator<? super E>`** to `new PriorityQueue<>(comparator)`, it uses **`comparator.compare()`**. **(2)** Otherwise, it casts elements to **`Comparable`** and uses **`compareTo()`** (natural ordering). If an element does not implement `Comparable` and no `Comparator` was given, `offer()` immediately throws **`ClassCastException`**!',
    answerMarkdown: [
      '1. **Custom `Comparator`:** `new PriorityQueue<>(cmp)` → uses `cmp.compare(a, b)` (smallest according to `cmp` has highest priority).',
      '2. **Natural ordering (`Comparable`):** `new PriorityQueue<>()` → uses `a.compareTo(b)`.',
      '3. **Neither present:** Throws **`ClassCastException`** at runtime on insert.',
    ].join('\n'),
    codeSnippet: `// Option 1: Custom Comparator (highest priority = smallest severity number)
record Job(String id, int severity) {} // 1 = P1 Critical, 3 = P3 Low

PriorityQueue<Job> jobs = new PriorityQueue<>(Comparator.comparingInt(Job::severity));
jobs.offer(new Job("low-job", 3));
jobs.offer(new Job("critical-job", 1));
jobs.offer(new Job("medium-job", 2));

System.out.println("Next: " + jobs.poll().id()); // "critical-job"
System.out.println("Next: " + jobs.poll().id()); // "medium-job"

// Option 2: Natural ordering (requires Comparable; else throws ClassCastException!)
record BadJob(String id) {} // Does NOT implement Comparable!
// new PriorityQueue<BadJob>().offer(new BadJob("x")); // ClassCastException!`,
    rubric: ['Covers Comparator precedence, Comparable fallback, and ClassCastException'],
    tags: ['PriorityQueue', 'Comparable', 'Comparator'],
  }),
  q({
    questionId: 'CJ-QDP-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ArrayDeque` and `LinkedList`?',
    hint: '**Circular resizable array** (faster, ~6× less RAM, **no `null`**) vs **doubly-linked `Node`s** (implements **`List`**, allows **`null`**, heavier RAM)!',
    mentalModel:
      'Both implement `Deque<E>`, so you can use either as a FIFO queue or LIFO stack — **and `ArrayDeque` wins almost every time!** `ArrayDeque` uses a **circular resizable array** (`head` and `tail` wrap around using bitwise AND), giving blazing-fast cache-friendly `O(1)` amortized operations at both ends with **zero `Node` wrapper allocations**! `LinkedList` only wins in two niche cases: **(1)** you specifically need **`List` operations** (indexed access / `ListIterator`), or **(2)** you genuinely must store **`null` elements** (`ArrayDeque` forbids `null`!).',
    answerMarkdown: [
      '| Aspect | `ArrayDeque` | `LinkedList` |',
      '| :--- | :--- | :--- |',
      '| **Backing structure** | Resizable **circular array** (`Object[]`) | Doubly-linked `Node` chain |',
      '| **Implements `List`?** | **No** (`Deque` + `Queue` only) | **Yes** (`List` + `Deque` + `Queue`) |',
      '| **Allows `null`?** | **No (`NullPointerException`)** | **Yes** |',
      '| **Memory per element** | **Low** (~4B ref) | High (~24B `Node` + 2 refs) |',
      '| **Speed as Stack / Queue** | **Fastest** (CPU cache-friendly!) | Slower (node alloc + cache misses) |',
      '| **Recommended default?** | **Yes** (official Javadoc pick!) | Only if `List` or `null` needed |',
    ].join('\n'),
    codeSnippet: `// ArrayDeque: circular resizable array — fastest Stack & Queue, ~6x less RAM!
Deque<String> stack = new ArrayDeque<>();
stack.push("step1");
stack.push("step2");
System.out.println("Stack pop: " + stack.pop());        // "step2" (LIFO)

Deque<String> queue = new ArrayDeque<>();
queue.offerLast("req1");
queue.offerLast("req2");
System.out.println("Queue poll: " + queue.pollFirst()); // "req1" (FIFO)

// When to pick LinkedList instead: ONLY if you need List API OR null elements!
Deque<String> nullableQueue = new LinkedList<>();
nullableQueue.offer(null); // Legal in LinkedList; NPE in ArrayDeque!`,
    rubric: ['Compares circular array vs doubly-linked nodes, List interface, null support, and speed/memory'],
    tags: ['ArrayDeque', 'LinkedList', 'Comparison'],
  }),
  q({
    questionId: 'CJ-QDP-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can `ArrayDeque` contain `null` elements?',
    hint: '**NO — throws `NullPointerException`!** Because `pollFirst()` / `peekFirst()` use `null` as the special **“deque is empty”** return sentinel!',
    mentalModel:
      '**No — passing `null` to any `ArrayDeque` insert method (`add`, `offer`, `push`, `offerFirst`, `offerLast`) immediately throws `NullPointerException`!** The reason is crystal clear: methods like `pollFirst()` and `peekFirst()` return **`null` to mean “the deque is empty.”** If `null` were allowed as a real element, callers couldn’t tell the difference between an empty deque and a deque containing `null`! (If you *truly* need `null` entries, use `LinkedList` or wrap in `Optional`.)',
    answerMarkdown: [
      '- **Answer:** **No** — throws **`NullPointerException`** immediately.',
      '- **Why:** `ArrayDeque` reserves `null` as the **empty-deque sentinel** returned by `poll()`, `pollFirst()`, `pollLast()`, `peek()`, `peekFirst()`, `peekLast()`.',
      '- **Alternative if needed:** Wrap values in `Optional.ofNullable(x)` or use `LinkedList`.',
    ].join('\n'),
    codeSnippet: `Deque<String> dq = new ArrayDeque<>();

// ALL insert methods reject null immediately with NullPointerException!
try {
    dq.offer(null); // Same for add(), offerFirst(), offerLast(), push()
} catch (NullPointerException e) {
    System.out.println("ArrayDeque forbids null elements!");
}

// Workaround if absent values must be queued: wrap in Optional!
Deque<Optional<String>> optQueue = new ArrayDeque<>();
optQueue.offer(Optional.empty()); // Legal!
System.out.println("Polled: " + optQueue.poll()); // Optional.empty`,
    rubric: ['Answers No (NPE) and explains empty-sentinel reason'],
    tags: ['ArrayDeque', 'NullHandling'],
  }),
  q({
    questionId: 'CJ-QDP-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `offerFirst()`, `offerLast()`, `pollFirst()`, and `pollLast()`?',
    hint: 'Clean **2×2 grid**: **(Insert vs Remove)** × **(Head/`First` vs Tail/`Last`)** — all **safe** (no exception on empty/full)!',
    mentalModel:
      'These four are the **non-throwing double-ended workhorses of `Deque`**. **`offerFirst(e)`** inserts at the **front** (head) and **`offerLast(e)`** inserts at the **back** (tail) — both return `false` if a bounded deque is full. **`pollFirst()`** removes and returns from the **front** and **`pollLast()`** removes and returns from the **back** — both return `null` if the deque is empty! Pair `offerLast` + `pollFirst` for a **FIFO Queue**, or `offerFirst` + `pollFirst` for a **LIFO Stack**!',
    answerMarkdown: [
      '| Method | End | Action | Empty / Full Behavior |',
      '| :--- | :--- | :--- | :--- |',
      '| **`offerFirst(e)`** | Front (Head) | Insert | Returns `false` if bounded & full |',
      '| **`offerLast(e)`** | Back (Tail) | Insert | Returns `false` if bounded & full |',
      '| **`pollFirst()`** | Front (Head) | Remove & return | Returns **`null`** if empty |',
      '| **`pollLast()`** | Back (Tail) | Remove & return | Returns **`null`** if empty |',
      '',
      '- **FIFO Queue:** `offerLast()` + `pollFirst()` · **LIFO Stack:** `offerFirst()` + `pollFirst()`.',
    ].join('\n'),
    codeSnippet: `Deque<String> dq = new ArrayDeque<>();

dq.offerLast("B");   // [B]
dq.offerFirst("A");  // [A, B]
dq.offerLast("C");   // [A, B, C]
System.out.println("Deque: " + dq);

System.out.println("pollFirst(): " + dq.pollFirst()); // "A" -> [B, C]
System.out.println("pollLast():  " + dq.pollLast());  // "C" -> [B]
System.out.println("pollFirst(): " + dq.pollFirst()); // "B" -> []
System.out.println("pollFirst(): " + dq.pollFirst()); // null (safe on empty!)`,
    rubric: ['Distinguishes First vs Last and offer vs poll cleanly'],
    tags: ['Deque', 'API'],
  }),
  q({
    questionId: 'CJ-QDP-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is `PriorityQueue` thread-safe? What alternatives are available?',
    hint: '**No!** Use **`PriorityBlockingQueue`** (blocking producer-consumer, unbounded) or external `synchronized` / `Lock` if you need bounded control!',
    mentalModel:
      '**No — `PriorityQueue` is NOT thread-safe!** Concurrent `offer()`/`poll()` calls can corrupt the binary heap array, lose elements, or throw `ArrayIndexOutOfBoundsException`. The standard concurrent replacement is **`PriorityBlockingQueue<E>`** (in `java.util.concurrent`), which uses a `ReentrantLock` internally, provides blocking `take()` when empty, never throws `ConcurrentModificationException` (weakly consistent iterator), and still orders elements by priority! *(Watch out: `PriorityBlockingQueue` is **unbounded**, so `put()` never blocks — add a backpressure guard/semaphore if producers can outpace consumers!)*',
    answerMarkdown: [
      '- **Thread-safe?** **No.**',
      '- **Primary replacement:** **`PriorityBlockingQueue<E>`** (`java.util.concurrent`).',
      '  - Thread-safe priority heap with blocking `take()` when empty.',
      '  - Unbounded (note: `offer()`/`put()` never block — watch memory growth under spike load!).',
      '  - Forbids `null`; weakly consistent iterator.',
      '- **Alternative:** Guard a regular `PriorityQueue` with an explicit `ReentrantLock` / `synchronized` (useful if you want a strict capacity cap).',
    ].join('\n'),
    codeSnippet: `record Job(String name, int severity) {}

// PriorityQueue is NOT thread-safe -> use PriorityBlockingQueue for multiple threads!
PriorityBlockingQueue<Job> pbq = new PriorityBlockingQueue<>(
    11,
    Comparator.comparingInt(Job::severity)
);

// Producer thread:
pbq.put(new Job("low-cleanup", 3));
pbq.put(new Job("urgent-alert", 1)); // Unbounded — put() never blocks!

// Consumer thread:
Job next = pbq.take();               // Blocks cleanly if empty; returns urgent-alert!
System.out.println("Handled: " + next.name());`,
    rubric: ['States PriorityQueue is not thread-safe', 'Names PriorityBlockingQueue + notes unbounded caveat'],
    tags: ['PriorityQueue', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-QDP-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the time complexity of insertion, deletion, and peek operations in `PriorityQueue`?',
    hint: '`offer`/`add`: **`O(log n)`** · `poll`/`remove()` (head): **`O(log n)`** · `peek`/`element`: **`O(1)`** · **`remove(Object)` / `contains(Object)`: `O(n)`**!',
    mentalModel:
      'Because a binary heap always maintains height `log₂ n`, inserting (**`offer`/`add`**) and removing the head (**`poll`/`remove()`**) both sift along a single root-to-leaf path in **`O(log n)`** time! Inspecting the head (**`peek`/`element`**) just reads **`queue[0]`** in **`O(1)`**! And interviewers *always* slip in the surprise follow-up: **`contains(o)` and `remove(Object o)` (arbitrary value) are `O(n)`**, because a heap is *not* sorted like a BST — Java must scan the backing array linearly first!',
    answerMarkdown: [
      '| Operation | Time Complexity | Why |',
      '| :--- | :--- | :--- |',
      '| **`offer(e)` / `add(e)`** | **`O(log n)`** *(resize `O(n)` rare)* | `siftUp()` along tree height |',
      '| **`poll()` / `remove()`** (head) | **`O(log n)`** | `siftDown()` from root `queue[0]` |',
      '| **`peek()` / `element()`** | **`O(1)`** | Direct read of `queue[0]` |',
      '| **`remove(Object o)`** (arbitrary) | **`O(n)`** | Linear scan to locate + `O(log n)` sift |',
      '| **`contains(Object o)`** | **`O(n)`** | Linear scan (heap is not fully sorted!) |',
      '| **`new PriorityQueue<>(collection)`** | **`O(n)`** | Floyd’s bottom-up `heapify()`! |',
    ].join('\n'),
    codeSnippet: `List<Integer> unsorted = List.of(40, 10, 30, 20, 5);

// Floyd's bottom-up heapify() builds the heap in O(n) linear time!
PriorityQueue<Integer> pq = new PriorityQueue<>(unsorted);

pq.offer(7);             // O(log n) — appends & sifts UP
int min = pq.peek();     // O(1)     — reads queue[0] (5)
int removed = pq.poll(); // O(log n) — removes root & sifts DOWN
boolean has = pq.contains(42); // O(n) — linear scan (heap is NOT fully sorted!)
pq.remove(30);           // O(n)     — linear scan to find + O(log n) sift

System.out.println(min + " | " + removed + " | " + has); // 5 | 5 | false`,
    rubric: ['Exact Big-O for offer, poll, peek, contains, and remove(Object)'],
    tags: ['PriorityQueue', 'Complexity'],
  }),
  // Part 2 starts (Q16–Q17 in Part 1, Q18–Q34 in Part 2)
  q({
    questionId: 'CJ-QDP-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you insert `10, 5, 20, 2, 15` into a default `PriorityQueue`, in what order will elements be removed?',
    hint: 'Default `PriorityQueue` is a **min-heap** — repeated `poll()` ALWAYS outputs ascending order: **`2, 5, 10, 15, 20`**!',
    mentalModel:
      'Regardless of insertion order, a default `PriorityQueue<Integer>` is a **min-heap** using `Integer.compareTo()`. So repeated `poll()` calls will **always** remove the smallest remaining element first, outputting: **`2, 5, 10, 15, 20`**! *(Reminder: `System.out.println(pq)` will NOT print `[2, 5, 10, 15, 20]` — it prints the internal heap array order!)*',
    answerMarkdown: [
      '- **Removal order (`poll()`):** **`2 → 5 → 10 → 15 → 20`** (ascending!).',
      '- **Heap array snapshot before polling:** `[2, 5, 20, 10, 15]` (root is `2`, NOT fully sorted!).',
    ].join('\n'),
    codeSnippet: `PriorityQueue<Integer> pq = new PriorityQueue<>();
for (int x : List.of(10, 5, 20, 2, 15)) {
    pq.offer(x);
}

while (!pq.isEmpty()) {
    System.out.print(pq.poll() + " "); // Prints: 2 5 10 15 20
}`,
    rubric: ['States 2, 5, 10, 15, 20', 'Distinguishes poll() order from raw array print'],
    tags: ['PriorityQueue', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you implement a max-heap using Java’s `PriorityQueue`?',
    hint: 'Pass **`Collections.reverseOrder()`** (or `Comparator.reverseOrder()`) — **never** `(a, b) -> b - a` (overflow trap!).',
    mentalModel:
      'Pass **`Collections.reverseOrder()`** (or `Comparator.reverseOrder()`) into the `PriorityQueue` constructor! For custom objects, pass **`Comparator.comparingInt(Task::priority).reversed()`**. And I always warn against writing `(a, b) -> b - a` because subtracting extreme integers like `Integer.MAX_VALUE - (-1)` **overflows silently** and flips the heap order!',
    answerMarkdown: [
      '- **For `Comparable` types (`Integer`, `String`):** `new PriorityQueue<>(Collections.reverseOrder())`.',
      '- **For custom objects:** `new PriorityQueue<>(Comparator.comparingInt(Task::priority).reversed())`.',
      '- **Avoid:** `(a, b) -> b - a` (integer subtraction overflow bug!).',
    ].join('\n'),
    codeSnippet: `// Max-heap for Integers (safe, clean, zero overflow):
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
maxHeap.addAll(List.of(10, 5, 20, 2, 15));

while (!maxHeap.isEmpty()) {
    System.out.print(maxHeap.poll() + " "); // Prints: 20 15 10 5 2
}

// Max-heap for custom objects (highest score first):
PriorityQueue<Task> topTasks = new PriorityQueue<>(
    Comparator.comparingInt(Task::score).reversed()
);`,
    rubric: ['Uses Collections.reverseOrder() / .reversed()', 'Warns against b - a subtraction overflow'],
    tags: ['PriorityQueue', 'MaxHeap', 'Scenario'],
  }),
];
