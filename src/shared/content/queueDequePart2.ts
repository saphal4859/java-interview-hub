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

export const QUEUE_DEQUE_PART2: Question[] = [
  q({
    questionId: 'CJ-QDP-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you want to process tasks based on their priority rather than insertion order, which collection would you use?',
    hint: '**`PriorityQueue`** (single-threaded) or **`PriorityBlockingQueue`** (multi-threaded) — with a **FIFO `arrivalSeq` tie-breaker** for fairness!',
    mentalModel:
      '**`PriorityQueue<Task>`** (or **`PriorityBlockingQueue<Task>`** if multiple worker threads consume tasks concurrently)! Supply a `Comparator` ordering by priority — *and* always add a monotonic **`arrivalSeq`** tie-breaker (`thenComparingLong(Task::seq)`) because `PriorityQueue` makes **no FIFO guarantee** between equal-priority tasks!',
    answerMarkdown: [
      '- **Single-threaded:** **`PriorityQueue<Task>`** (`O(log n)` `offer`/`poll`, `O(1)` `peek`).',
      '- **Multi-threaded:** **`PriorityBlockingQueue<Task>`** (blocking `take()`).',
      '- **Real-world fairness tip:** Add a sequence counter (`AtomicLong`) as secondary comparator so equal-priority tasks execute FIFO.',
    ].join('\n'),
    codeSnippet: `record Task(String name, int priority, long seq) {} // 1 = High, 3 = Low

PriorityQueue<Task> queue = new PriorityQueue<>(
    Comparator.comparingInt(Task::priority)
              .thenComparingLong(Task::seq) // Fair FIFO order for equal priority!
);

queue.offer(new Task("email-batch", 3, 1));
queue.offer(new Task("pager-alert-1", 1, 2));
queue.offer(new Task("pager-alert-2", 1, 3));

while (!queue.isEmpty()) {
    System.out.println("Running: " + queue.poll().name());
}
// Output:
//   Running: pager-alert-1
//   Running: pager-alert-2
//   Running: email-batch`,
    rubric: ['Chooses PriorityQueue / PriorityBlockingQueue', 'Adds FIFO tie-breaker'],
    tags: ['PriorityQueue', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you sort/process custom `Employee` objects by salary using `PriorityQueue`?',
    hint: 'Pass **`Comparator.comparing(Employee::salary)`** (lowest first) or **`.reversed()`** (highest first) — use **`BigDecimal`** for real money!',
    mentalModel:
      'Pass a `Comparator<Employee>` directly into `new PriorityQueue<>(...)`: `Comparator.comparing(Employee::salary)` gives **lowest-salary first** (min-heap), and appending **`.reversed()`** gives **highest-salary first** (max-heap). Then drain via **`while (!pq.isEmpty()) pq.poll()`** — never a `for-each` loop, which only iterates the internal heap array!',
    answerMarkdown: [
      '- **Min-heap (lowest salary first):** `new PriorityQueue<>(Comparator.comparing(Employee::salary))`',
      '- **Max-heap (highest salary first):** `new PriorityQueue<>(Comparator.comparing(Employee::salary).reversed())`',
      '- **Tie-breaker:** Add `.thenComparing(Employee::name)` or `.thenComparingInt(Employee::id)`.',
    ].join('\n'),
    codeSnippet: `record Employee(int id, String name, BigDecimal salary) {}

// Highest-paid employees polled first:
PriorityQueue<Employee> bySalaryDesc = new PriorityQueue<>(
    Comparator.comparing(Employee::salary)
              .reversed()
              .thenComparing(Employee::name)
);
bySalaryDesc.offer(new Employee(1, "Asha", new BigDecimal("85000")));
bySalaryDesc.offer(new Employee(2, "Ravi", new BigDecimal("120000")));

while (!bySalaryDesc.isEmpty()) {
    System.out.println(bySalaryDesc.poll().name()); // Ravi, then Asha
}`,
    rubric: ['Supplies Comparator for BigDecimal/double salary', 'Drains with poll()'],
    tags: ['PriorityQueue', 'Comparator', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if you insert duplicate elements into a `PriorityQueue`?',
    hint: '**Duplicates ARE allowed!** Unlike `TreeSet`, `PriorityQueue` keeps every duplicate copy (`size` increases!) — just without guaranteed FIFO tie order.',
    mentalModel:
      '**Duplicates are completely allowed!** Unlike `TreeSet` (which drops duplicates whenever `compareTo() == 0`), `PriorityQueue` is a **Queue**, not a `Set` — so inserting `10` three times stores **all three `10`s (`size == 3`)**, and polling returns `10`, `10`, `10`! If you have custom objects with the same priority, remember `PriorityQueue` doesn’t preserve arrival order among ties unless you add a sequence tie-breaker.',
    answerMarkdown: [
      '- **Duplicates allowed?** **Yes** — every duplicate is stored (`size()` increments each time).',
      '- **Contrast with `TreeSet`:** `TreeSet` drops elements where `compareTo() == 0`; `PriorityQueue` keeps **all** of them.',
      '- **Tie order:** Arbitrary unless you include a sequence number.',
    ].join('\n'),
    codeSnippet: `PriorityQueue<Integer> pq = new PriorityQueue<>();
pq.offer(10);
pq.offer(5);
pq.offer(10); // Duplicate kept!

System.out.println(pq.size()); // 3
while (!pq.isEmpty()) {
    System.out.print(pq.poll() + " "); // 5 10 10
}`,
    rubric: ['Confirms duplicates allowed + contrasts with TreeSet'],
    tags: ['PriorityQueue', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-021',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you insert a `null` element into a `PriorityQueue`, what happens?',
    hint: 'Throws **`NullPointerException` immediately** (even on the very first insert!) — `PriorityQueue` forbids `null`.',
    mentalModel:
      'Inserting `null` into a `PriorityQueue` **immediately throws `NullPointerException`** inside `offer(e)` (`if (e == null) throw new NullPointerException();`) — even if the queue is empty or you supplied a custom null-safe `Comparator`! That’s because `poll()`/`peek()` reserve `null` to mean “empty,” and heap comparisons assume non-null elements.',
    answerMarkdown: [
      '- **Result:** Immediately throws **`NullPointerException`** (even with a custom `Comparator.nullsFirst(...)` — unlike `TreeSet`!).',
      '- **Why:** Explicit null guard at the very top of `PriorityQueue.offer(e)`.',
    ].join('\n'),
    codeSnippet: `PriorityQueue<String> pq = new PriorityQueue<>();

// Immediate NPE on insert (even when queue is empty!)
try {
    pq.offer(null);
} catch (NullPointerException e) {
    System.out.println("PriorityQueue rejected null immediately!");
}

// TRAP: Even with Comparator.nullsFirst, PriorityQueue STILL rejects null!
PriorityQueue<String> evenNullSafe =
    new PriorityQueue<>(Comparator.nullsFirst(String::compareTo));
// evenNullSafe.offer(null); // STILL throws NullPointerException inside offer()!`,
    rubric: ['Predicts immediate NPE', 'Bonus: even nullsFirst Comparator still rejects null'],
    tags: ['PriorityQueue', 'NullHandling', 'Scenario', 'Trap'],
  }),
  q({
    questionId: 'CJ-QDP-022',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you implement a stack (LIFO) using `Deque`?',
    hint: 'Use **`Deque<T> stack = new ArrayDeque<>()`** with **`push()`, `pop()`, and `peek()`** — explicitly explain why it beats legacy **`java.util.Stack`**!',
    mentalModel:
      'Always use **`Deque<T> stack = new ArrayDeque<>()`** — *never* legacy `java.util.Stack`! Legacy `Stack` extends **`Vector`**, which synchronizes every single method (unnecessary lock overhead) and even lets callers break LIFO rules via `get(index)` / `add(index, x)`. `ArrayDeque` gives fast, unsynchronized, cache-friendly **`O(1)` amortized `push()`, `pop()`, and `peek()`** at the head!',
    answerMarkdown: [
      '- **Declaration:** `Deque<String> stack = new ArrayDeque<>();`',
      '- **Core LIFO methods:** `push(e)` (= `addFirst`), `pop()` (= `removeFirst`, throws if empty), `peek()` (= `peekFirst`, returns `null` if empty).',
      '- **Safe pop:** Check `!stack.isEmpty()` or call **`pollFirst()`** to avoid `NoSuchElementException`.',
      '- **Why not `java.util.Stack`?** Legacy Java 1.0 class extending synchronized `Vector` (slow & breaks stack encapsulation).',
    ].join('\n'),
    codeSnippet: `// Modern Java LIFO Stack (recommended by official Javadoc!):
Deque<String> stack = new ArrayDeque<>();
stack.push("A"); // [A]
stack.push("B"); // [B, A]
stack.push("C"); // [C, B, A]

System.out.println(stack.peek());      // "C" (top of stack)
System.out.println(stack.pop());       // "C" -> [B, A]
System.out.println(stack.pollFirst()); // "B" (safe — returns null if empty!)`,
    rubric: ['Uses ArrayDeque with push/pop/peek', 'Explains why it replaces legacy Stack/Vector'],
    tags: ['Deque', 'Stack', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-023',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you implement a FIFO queue using `ArrayDeque`?',
    hint: 'Use **`Queue<T> q = new ArrayDeque<>()`** with **`offer()`** (tail), **`poll()`** (head), and **`peek()`** (head).',
    mentalModel:
      'Program to the **`Queue<T>`** interface backed by **`new ArrayDeque<>()`**! Call **`offer(e)`** to enqueue at the tail, **`peek()`** to inspect the front, and **`poll()`** to dequeue from the head — all **`O(1)` amortized** using a circular buffer with zero `Node` allocations and zero array shifting!',
    answerMarkdown: [
      '- **Declaration:** `Queue<String> queue = new ArrayDeque<>();`',
      '- **Enqueue:** `queue.offer(e)` (or `offerLast(e)`).',
      '- **Dequeue:** `queue.poll()` (or `pollFirst()`).',
      '- **Inspect:** `queue.peek()` (or `peekFirst()`).',
      '- **Complexity:** **`O(1)`** amortized for all three!',
    ].join('\n'),
    codeSnippet: `Queue<String> printQueue = new ArrayDeque<>();
printQueue.offer("doc1.pdf"); // Enqueue at tail — O(1) amortized
printQueue.offer("doc2.pdf");
printQueue.offer("doc3.pdf");

System.out.println("Next up: " + printQueue.peek()); // "doc1.pdf" (not removed)
while (!printQueue.isEmpty()) {
    System.out.println("Printing: " + printQueue.poll()); // doc1 -> doc2 -> doc3 (FIFO!)
}`,
    rubric: ['Uses Queue<T> = new ArrayDeque<>() with offer/poll/peek'],
    tags: ['ArrayDeque', 'Queue', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-024',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you need to add and remove elements from both ends, which collection would you choose?',
    hint: '**`ArrayDeque`** (single-threaded, fastest & leanest) · **`ConcurrentLinkedDeque`** (multi-threaded) · `LinkedList` only if you also need `List` or `null`!',
    mentalModel:
      '**`ArrayDeque`** is the default answer for single-threaded double-ended work — `O(1)` amortized operations at both ends (`offerFirst`/`offerLast`, `pollFirst`/`pollLast`), tiny memory footprint, and awesome CPU cache performance. If multiple threads touch it concurrently, switch to **`ConcurrentLinkedDeque`** (or `LinkedBlockingDeque` if you want blocking producer-consumer semantics). Only pick `LinkedList` if you specifically need `null` elements or indexed `List` access.',
    answerMarkdown: [
      '- **Single-threaded default:** **`ArrayDeque`** (`O(1)` amortized both ends, cache-friendly, no `null`).',
      '- **Multi-threaded lock-free:** **`ConcurrentLinkedDeque`**.',
      '- **Multi-threaded blocking:** **`LinkedBlockingDeque`**.',
      '- **Need `null`s or `List` API:** `LinkedList`.',
    ].join('\n'),
    codeSnippet: `// Sliding-window / palindrome / work-stealing deque -> ArrayDeque!
Deque<Integer> window = new ArrayDeque<>();
window.offerFirst(10);              // [10]
window.offerLast(20);               // [10, 20]
window.offerFirst(5);               // [5, 10, 20]

System.out.println(window.pollFirst()); // 5  -> [10, 20]
System.out.println(window.pollLast());  // 20 -> [10]

// Multi-threaded lock-free double-ended queue:
Deque<Integer> concurrent = new ConcurrentLinkedDeque<>();`,
    rubric: ['Chooses ArrayDeque + mentions ConcurrentLinkedDeque / LinkedList exceptions'],
    tags: ['Deque', 'ArrayDeque', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-025',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you reverse a queue using a stack?',
    hint: '**Step 1:** Poll everything from `Queue` and `push()` onto `ArrayDeque` stack. **Step 2:** Pop everything back into `Queue` with `offer()`. **`O(n)` time, `O(n)` space!**',
    mentalModel:
      'Because a queue is **FIFO** and a stack is **LIFO**, draining the queue into a stack flips the order effortlessly! Step 1: while `!queue.isEmpty()`, `stack.push(queue.poll())`. Step 2: while `!stack.isEmpty()`, `queue.offer(stack.pop())`. Notice I use **`ArrayDeque`** for the stack (not legacy `Stack`!). Total complexity is **`O(n)` time** and **`O(n)` extra space** — and for a *first `K` elements* follow-up, just push/pop `K` items and rotate the remaining `n - K` items to the back!',
    answerMarkdown: [
      '- **Algorithm:** Queue → Stack (`push(queue.poll())`) → Queue (`queue.offer(stack.pop())`).',
      '- **Complexity:** **`O(n)` time**, **`O(n)` auxiliary space**.',
      '- **Bonus follow-up (reverse first `K` only):** Move `K` through stack → back to queue → rotate remaining `size - K` items from front to back.',
    ].join('\n'),
    codeSnippet: `public static <T> void reverseQueue(Queue<T> queue) {
    Deque<T> stack = new ArrayDeque<>(); // Modern stack (avoid legacy Stack!)

    while (!queue.isEmpty()) {
        stack.push(queue.poll()); // FIFO out -> LIFO in
    }
    while (!stack.isEmpty()) {
        queue.offer(stack.pop()); // LIFO out -> reversed FIFO in!
    }
}
// [1, 2, 3, 4] -> [4, 3, 2, 1]`,
    rubric: ['Clean O(n) drain-to-stack-and-back code using ArrayDeque'],
    tags: ['Queue', 'Stack', 'DSA', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-026',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If multiple threads need to process tasks based on priority, which Java collection would you choose?',
    hint: '**`PriorityBlockingQueue<Task>`** — and explain **how Spring/JDK `ThreadPoolExecutor`** plugs it in *(plus watch for starvation & unbounded memory!)*',
    mentalModel:
      '**`PriorityBlockingQueue<Task>`** (in `java.util.concurrent`)! Producer threads call `offer(task)` safely, and worker threads block on `take()` until the highest-priority task is available. In real backend apps, I also mention **two production gotchas**: **(1)** it’s **unbounded** — so monitor queue depth or gate producers with a `Semaphore` to prevent `OutOfMemoryError`, and **(2)** **low-priority starvation** — if high-priority tasks arrive non-stop, low-priority tasks can wait forever (fix with **aging** or separate worker pools per priority lane!).',
    answerMarkdown: [
      '- **Choice:** **`PriorityBlockingQueue<Task>`** (thread-safe binary heap + blocking `take()`).',
      '- **Gotchas in production:**',
      '  1. **Unbounded** — can grow without limit under spikes; enforce admission limits (`Semaphore` / rate limit).',
      '  2. **Starvation** — low-priority tasks can starve; solve with **priority aging** or **dedicated thread pools** for critical vs background lanes.',
      '  3. **Tie order** — add `arrivalSeq` for FIFO within the same priority.',
    ].join('\n'),
    codeSnippet: `BlockingQueue<Task> pq = new PriorityBlockingQueue<>(
    100,
    Comparator.comparingInt(Task::priority).thenComparingLong(Task::seq)
);

// Plug straight into a ThreadPoolExecutor for priority-ordered async processing:
ExecutorService workers = new ThreadPoolExecutor(
    4, 4, 0L, TimeUnit.MILLISECONDS,
    new PriorityBlockingQueue<>() // Tasks implement Comparable<Task>
);`,
    rubric: ['Chooses PriorityBlockingQueue', 'Mentions unbounded OOM risk + starvation mitigation'],
    tags: ['PriorityQueue', 'Concurrency', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you find the **K largest** elements from an array using `PriorityQueue`?',
    hint: '**COUNTER-INTUITIVE TRICK:** Use a **MIN-heap of size `K`!** Keep evicting the *smallest* whenever `size() > K` → **`O(n log K)` time, `O(K)` space!**',
    mentalModel:
      'Classic interview DSA gem — **use a MIN-heap (NOT a max-heap!) of fixed size `K`!** Walk through the array once: `offer(num)` into the min-heap; the instant **`minHeap.size() > K`**, call **`minHeap.poll()`** to kick out the *smallest* element! At the end, only the **`K` largest survivors** remain inside the heap — and `minHeap.peek()` is even the exact **Kth largest element**! Time is **`O(n log K)`** (way better than sorting the entire array in `O(n log n)` when `K ≪ n`, like Top 10 out of 10 million records!), and space is just **`O(K)`**!',
    answerMarkdown: [
      '- **Heap type:** **MIN-heap** of size **`K`** *(evicts smaller candidates; keeps the K biggest!)*.',
      '- **Complexity:** **`O(n log K)` time**, **`O(K)` space** (beats `O(n log n)` full sort whenever `K ≪ n`!).',
      '- **Edge cases:** Handle `k <= 0` or `k >= nums.length`.',
    ].join('\n'),
    codeSnippet: `public static List<Integer> kLargest(int[] nums, int k) {
    if (k <= 0 || nums.length == 0) return List.of();

    // MIN-heap of size K: smallest among the top-K sits at root ready to be evicted!
    PriorityQueue<Integer> minHeap = new PriorityQueue<>(k + 1);
    for (int num : nums) {
        minHeap.offer(num);
        if (minHeap.size() > k) {
            minHeap.poll(); // Evict smallest — only K largest survive!
        }
    }
    return new ArrayList<>(minHeap); // Contains the K largest (minHeap.peek() = Kth largest)
}`,
    rubric: ['Uses MIN-heap of size K (not max-heap)', 'States O(n log K) time and O(K) space'],
    tags: ['PriorityQueue', 'DSA', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you find the **K smallest** elements from an array using `PriorityQueue`?',
    hint: '**MIRROR TRICK:** Use a **MAX-heap of size `K`!** (`Collections.reverseOrder()`) — keep evicting the *largest* whenever `size() > K` → **`O(n log K)` time, `O(K)` space!**',
    mentalModel:
      'Exact mirror of K largest: **use a MAX-heap of fixed size `K`!** (`new PriorityQueue<>(Collections.reverseOrder())`). For every number in the array, push it onto the max-heap; if **`maxHeap.size() > K`**, call **`maxHeap.poll()`** to evict the *largest* candidate! When the loop finishes, the **`K` smallest elements** remain inside the heap — and `maxHeap.peek()` is the exact **Kth smallest element**! Complexity: **`O(n log K)` time** and **`O(K)` space**.',
    answerMarkdown: [
      '- **Heap type:** **MAX-heap** of size **`K`** (`Collections.reverseOrder()`).',
      '- **Complexity:** **`O(n log K)` time**, **`O(K)` space**.',
      '- **Quick memory hook:** *K **largest** → **MIN**-heap* · *K **smallest** → **MAX**-heap* (root is always the **bouncer** kicking out the wrong extreme!).',
    ].join('\n'),
    codeSnippet: `public static List<Integer> kSmallest(int[] nums, int k) {
    if (k <= 0 || nums.length == 0) return List.of();

    // MAX-heap of size K: largest among the bottom-K sits at root ready to be evicted!
    PriorityQueue<Integer> maxHeap = new PriorityQueue<>(k + 1, Collections.reverseOrder());
    for (int num : nums) {
        maxHeap.offer(num);
        if (maxHeap.size() > k) {
            maxHeap.poll(); // Evict largest — only K smallest survive!
        }
    }
    return new ArrayList<>(maxHeap); // Contains K smallest (maxHeap.peek() = Kth smallest)
}`,
    rubric: ['Uses MAX-heap of size K', 'States O(n log K) time and O(K) space'],
    tags: ['PriorityQueue', 'DSA', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if an object’s priority field changes **after** it has been inserted into a `PriorityQueue`?',
    hint: '**`PriorityQueue` does NOT re-heapify automatically!** The heap invariant silently breaks — wrong element gets polled! Fix: **immutable priorities** or **remove → update → re-offer** (or **lazy deletion**)!',
    mentalModel:
      '**`PriorityQueue` has NO idea you mutated the object** — it does **NOT** automatically re-sift it! That silently **breaks the heap invariant**: `peek()` and `poll()` can return the **wrong element** (for example, a job bumped from priority `10` to `1` stays stuck at the bottom of the heap!). You have three clean fixes: **(1) Best:** keep priority fields **immutable** (`record`). **(2) Update in place:** `pq.remove(task)` (`O(n)`), mutate priority, then `pq.offer(task)` (`O(log n)`). **(3) Fast production/DSA pattern (“lazy deletion”):** mark the old task as `cancelled = true` and **`offer()` a new `Task` instance** — skip cancelled entries when polling (`O(log n)`!).',
    answerMarkdown: [
      '- **Automatic re-sorting?** **No!** Heap order is **silently corrupted** — `poll()` may return stale/wrong priority order.',
      '- **3 safe fixes:**',
      '  1. **Immutable priority** (best default).',
      '  2. **Remove → mutate → re-insert:** `pq.remove(item); item.setPriority(p); pq.offer(item);` (`O(n)`).',
      '  3. **Lazy deletion (fastest):** Mark old entry stale/invalid, insert updated copy, skip stale entries on `poll()` (`O(log n)` — classic Dijkstra trick!).',
    ].join('\n'),
    codeSnippet: `// WITHOUT re-heapify: mutating priority after offer() silently corrupts heap order!
// Task t = new Task("job-1", 10);
// pq.offer(t);
// t.setPriority(1); // BUG! PriorityQueue does NOT notice or re-sift!

// WITH explicit remove -> update -> re-offer (safe for small queues):
pq.remove(t);        // O(n) linear scan + O(log n) sift
t.setPriority(1);
pq.offer(t);         // O(log n) sifts cleanly to its new priority position!

// BEST for large queues: keep priority immutable & use lazy deletion (mark old cancelled)!`,
    rubric: ['Explains heap does NOT auto-reheapify', 'Shows immutable / remove+re-offer / lazy-deletion fixes'],
    tags: ['PriorityQueue', 'Immutability', 'Trap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-QDP-030',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you need a queue with constant-time insertion order retrieval and frequent operations at both ends, would you choose `LinkedList` or `ArrayDeque`, and why?',
    hint: '**`ArrayDeque`!** Circular array gives **`O(1)` amortized** at both ends, **~6× less memory**, **zero `Node` GC churn**, and **superior CPU cache speed** *(unless you must store `null`s)*!',
    mentalModel:
      '**`ArrayDeque` — hands down!** Both give `O(1)` operations at the front and back while preserving insertion order, *but* `ArrayDeque` stores elements inside a **contiguous circular array** instead of allocating a brand-new `Node` object on every push! That means **dramatically better CPU cache locality, ~6× less memory overhead, and far less Garbage Collection pressure** under heavy throughput. The *only* times I’d still choose `LinkedList` are if I genuinely needed to store **`null` elements** or needed indexed `List` methods on the exact same structure.',
    answerMarkdown: [
      '- **Winner:** **`ArrayDeque`** (official OpenJDK recommendation over `LinkedList` for both queues and stacks).',
      '- **Why:**',
      '  - **`O(1)` amortized** at both ends (`head`/`tail` circular bitmask wrap).',
      '  - **No `Node` object allocation** on every enqueue (minimal GC pressure).',
      '  - **Contiguous memory** → much faster CPU cache performance.',
      '- **Only exception:** Use `LinkedList` if you **must store `null`** or also require the `List` interface.',
    ].join('\n'),
    codeSnippet: `// Preferred double-ended queue in modern Java:
Deque<Order> deque = new ArrayDeque<>();
deque.offerFirst(urgentOrder);  // O(1) amortized, zero Node alloc
deque.offerLast(normalOrder);   // O(1) amortized, zero Node alloc
Order next = deque.pollFirst(); // O(1), contiguous CPU-cache hit!`,
    rubric: ['Chooses ArrayDeque', 'Justifies with circular array, cache locality, memory/GC, and null caveat'],
    tags: ['ArrayDeque', 'LinkedList', 'Scenario', 'Performance'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-QDP-031',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the **default initial capacity** of `new PriorityQueue<>()` (no-arg constructor) in Java?',
    hint: 'It’s an unusual **prime/odd** number — NOT `10` (like `ArrayList`) and NOT `16` (like `HashMap`/`ArrayDeque`)!',
    mentalModel:
      'A classic trivia/internals gotcha: **`ArrayList` = `10`**, **`HashMap` = `16`**, **`ArrayDeque` = `16`**, and **`PriorityQueue` = `11`**!',
    answerMarkdown: '`PriorityQueue`’s default initial capacity is **`11`** (`DEFAULT_INITIAL_CAPACITY = 11`).',
    codeSnippet: `// Quick OpenJDK default initial capacity cheat sheet:
//   ArrayList     -> 10 (lazy, allocated on first add)
//   HashMap       -> 16 (lazy, allocated on first put)
//   ArrayDeque    -> 16 (backing array has 17 slots internally in Java 17)
//   PriorityQueue -> 11 (DEFAULT_INITIAL_CAPACITY = 11!)
PriorityQueue<Integer> pq = new PriorityQueue<>();`,
    options: [
      { id: 'A', text: '`8`' },
      { id: 'B', text: '`10`' },
      { id: 'C', text: '`11`' },
      { id: 'D', text: '`16`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows PriorityQueue DEFAULT_INITIAL_CAPACITY = 11'],
    tags: ['PriorityQueue', 'MCQ', 'Internals'],
  }),
  q({
    questionId: 'CJ-QDP-032',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the output of:\n`PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(40, 10, 30, 20)); System.out.println(pq.poll() + ", " + pq.peek());`?',
    hint: '`poll()` removes the smallest; `peek()` inspects the **next smallest** without removing it!',
    mentalModel:
      'The min-heap orders removals as `10, 20, 30, 40`. `pq.poll()` removes and returns **`10`**, sifting `20` up to the root `queue[0]`. Then `pq.peek()` reads **`20`** (leaving `20, 30, 40` in the queue). Output: **`10, 20`**!',
    answerMarkdown: '`poll()` returns **`10`** and promotes `20` to `queue[0]`; `peek()` returns **`20`** → **`10, 20`**.',
    codeSnippet: `PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(40, 10, 30, 20));

int first  = pq.poll(); // Removes & returns 10; sifts 20 up to root queue[0]
int second = pq.peek(); // Inspects 20 (does NOT remove; size is still 3!)
System.out.println(first + ", " + second); // Output: 10, 20`,
    options: [
      { id: 'A', text: '`40, 30`' },
      { id: 'B', text: '`10, 10`' },
      { id: 'C', text: '`10, 20`' },
      { id: 'D', text: '`10, 30`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Traces min-heap poll() + peek()'],
    tags: ['PriorityQueue', 'MCQ'],
  }),
  q({
    questionId: 'CJ-QDP-033',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the time complexity of building a `PriorityQueue` from an existing collection of `n` elements via **`new PriorityQueue<>(list)`**?',
    hint: 'It does **NOT** call `offer()` `n` times! It uses **Floyd’s bottom-up `heapify()`**!',
    mentalModel:
      'Calling `offer()` `n` times in a loop costs `O(n log n)`. Passing a collection directly into **`new PriorityQueue<>(list)`** copies the array and runs **Floyd’s bottom-up `heapify()`** (`siftDown` from `(size / 2) - 1` down to `0`), mathematically converging in **`O(n)` linear time**!',
    answerMarkdown: '**`O(n)`** — OpenJDK uses **Floyd’s bottom-up `heapify()`** starting from the last non-leaf node (`(size >>> 1) - 1`).',
    codeSnippet: `List<Integer> unsortedList = List.of(50, 20, 40, 10, 30);

// O(n) — Floyd's bottom-up heapify() starting from (size >>> 1) - 1!
PriorityQueue<Integer> fast = new PriorityQueue<>(unsortedList);

// Compare with inserting one by one in a loop -> O(n log n):
PriorityQueue<Integer> slower = new PriorityQueue<>();
for (int x : unsortedList) slower.offer(x);`,
    options: [
      { id: 'A', text: '`O(1)`' },
      { id: 'B', text: '`O(n)` (Floyd’s bottom-up `heapify()`)' },
      { id: 'C', text: '`O(n log n)`' },
      { id: 'D', text: '`O(n²)`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows O(n) bottom-up heapify in PriorityQueue constructor'],
    tags: ['PriorityQueue', 'Complexity', 'MCQ', 'Internals'],
  }),
  q({
    questionId: 'CJ-QDP-034',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of the following `Queue` / `Deque` implementations **DOES allow `null` elements**?',
    hint: '`ArrayDeque`, `PriorityQueue`, and `ConcurrentLinkedQueue` ALL forbid `null`!',
    mentalModel:
      'Almost every modern queue/deque in Java bans `null` because `poll()`/`peek()` return `null` to mean “empty.” **`LinkedList`** is the classic exception (allowed only for backward compatibility with its `List` heritage)!',
    answerMarkdown: '**`LinkedList`** allows `null`. `ArrayDeque`, `PriorityQueue`, and `ConcurrentLinkedQueue` all throw **`NullPointerException`** on `null`.',
    codeSnippet: `// ONLY LinkedList allows null (for backward compatibility with List heritage):
Queue<String> ll = new LinkedList<>();
ll.offer(null); // Allowed!

// ALL modern Queue/Deque implementations reject null with NullPointerException:
// new ArrayDeque<>().offer(null);            // NullPointerException!
// new PriorityQueue<>().offer(null);         // NullPointerException!
// new ConcurrentLinkedQueue<>().offer(null); // NullPointerException!`,
    options: [
      { id: 'A', text: '`ArrayDeque`' },
      { id: 'B', text: '`PriorityQueue`' },
      { id: 'C', text: '`ConcurrentLinkedQueue`' },
      { id: 'D', text: '`LinkedList`' },
    ],
    correctAnswers: ['D'],
    rubric: ['Identifies LinkedList as the exception allowing null'],
    tags: ['Queue', 'Deque', 'NullHandling', 'MCQ', 'Trap'],
  }),
];
