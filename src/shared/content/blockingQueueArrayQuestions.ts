import type { Question } from '../types.js';

const TS = '2026-12-29T18:35:00.000Z';
const BATCH = 'CON-ABQ-24';
const CONCEPT = 'concurrency.concurrent-queues-collections.blockingqueue-and-arrayblockingqueue';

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
    tags: ['Concurrency', 'BlockingQueue', 'ArrayBlockingQueue', 'ProducerConsumer'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const BLOCKING_QUEUE_ARRAY_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-ABQ-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is BlockingQueue in Java, and why is it used in concurrent programming?',
    hint: 'A **thread-safe producer-consumer `Queue`** (`java.util.concurrent.BlockingQueue<E>`) that **automatically parks** consumers when empty (`take()`) and **automatically parks** producers when full (`put()`) — eliminating manual `wait()`/`notifyAll()` bugs!',
    mentalModel:
      'Think of **`BlockingQueue`** as a **conveyor belt between chefs (producers) and waiters (consumers)**:\n- If the belt is **empty**, waiters automatically pause right next to it (`take()`) without wasting CPU spinning in a `while` loop.\n- If the belt is **full**, chefs automatically pause (`put()`) until a waiter lifts a plate off — giving you **built-in backpressure**!\n\nBefore Java 5, you had to hand-write `synchronized` + `while (queue.isEmpty()) wait()` + `notifyAll()` and worry about spurious wakeups, missed signals, and deadlocks. `BlockingQueue` encapsulates **all** of that synchronization cleanly, and is also the exact backbone inside **`ThreadPoolExecutor`**!',
    answerMarkdown: [
      '- **`BlockingQueue<E>`** (Java 5, `java.util.concurrent`) is a thread-safe `Queue` designed for **producer-consumer** coordination.',
      '- **Blocking behavior:**',
      '  - **`take()`** waits automatically if the queue is **empty**.',
      '  - **`put(e)`** waits automatically if the queue is **full**.',
      '- **Why used:** Eliminates fragile manual `wait()`/`notifyAll()` code, prevents busy-waiting, decouples producer/consumer speeds, enforces memory bounds, and powers `ThreadPoolExecutor`.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class BlockingQueueIntroDemo {
    public static void main(String[] args) throws InterruptedException {
        // WITHOUT BlockingQueue: you must manually write synchronized + while + wait() + notifyAll()
        // and risk spurious wakeup bugs, lost signals, or wrong notify() waking the wrong thread!

        // WITH BlockingQueue: all thread coordination is built in and battle-tested
        BlockingQueue<String> belt = new ArrayBlockingQueue<>(2); // Holds at most 2 orders

        Thread producer = new Thread(() -> {
            try {
                for (int i = 1; i <= 4; i++) {
                    String order = "Order-" + i;
                    belt.put(order); // Blocks automatically when belt already holds 2 items!
                    System.out.println("[Producer] Placed " + order + " (size=" + belt.size() + ")");
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt(); // Always restore interrupt flag
            }
        }, "chef");

        Thread consumer = new Thread(() -> {
            try {
                for (int i = 1; i <= 4; i++) {
                    Thread.sleep(300); // Simulate slower processing than producer
                    String order = belt.take(); // Blocks automatically if belt is empty!
                    System.out.println("[Consumer] Served " + order + " (size=" + belt.size() + ")");
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "waiter");

        producer.start();
        consumer.start();
        producer.join();
        consumer.join();
    }
}
/*
Expected Output (producer pauses once 2 orders are on the belt):
[Producer] Placed Order-1 (size=1)
[Producer] Placed Order-2 (size=2)
   ... producer parks inside put("Order-3") for ~300ms ...
[Consumer] Served Order-1 (size=1)
[Producer] Placed Order-3 (size=2)
[Consumer] Served Order-2 (size=1)
[Producer] Placed Order-4 (size=2)
[Consumer] Served Order-3 (size=1)
[Consumer] Served Order-4 (size=0)
*/`,
    rubric: [
      'Defines BlockingQueue as thread-safe producer-consumer queue',
      'Explains automatic blocking on empty (take) and full (put)',
      'Explains elimination of manual wait()/notifyAll() and busy-waiting',
    ],
  }),
  q({
    questionId: 'CON-ABQ-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does BlockingQueue handle thread synchronization internally?',
    hint: 'Most bounded queues use **`ReentrantLock` + *two separate `Condition` objects*** (`notEmpty` and `notFull`) so producers **only wake consumers** and consumers **only wake producers** — never wasting wakeups!',
    mentalModel:
      'Think of how clumsy `synchronized` + `wait()`/`notifyAll()` was: a single wait set forced **producers AND consumers into the same room**, so calling `notify()` could accidentally wake another producer and cause deadlock! `BlockingQueue` implementations fix this cleanly:\n- **`ArrayBlockingQueue`:** Uses **1 `ReentrantLock`** with **2 separate `Condition`s** — `notEmpty` (where consumers sleep) and `notFull` (where producers sleep). After `put()` inserts an item, it calls **`notEmpty.signal()`**, waking **only a consumer**! After `take()` removes an item, it calls **`notFull.signal()`**, waking **only a producer**!\n- **`LinkedBlockingQueue`:** Goes one step further with **2 separate locks** (`putLock` + `takeLock`) so a producer and consumer can operate **truly in parallel**!\n- **Lock-free alternatives** (like `ConcurrentLinkedQueue`): Not blocking queues — they use CAS instead.',
    answerMarkdown: [
      '- **`ArrayBlockingQueue`:** Single **`ReentrantLock`** + two **`Condition`** queues (**`notEmpty`** for consumers, **`notFull`** for producers).',
      '- **`LinkedBlockingQueue`:** Two locks (**`putLock`** with `notFull`, **`takeLock`** with `notEmpty`) + `AtomicInteger count` for higher concurrent throughput.',
      '- **Why two `Condition`s beat `notifyAll()`:** `signal()` targets the *opposite* role precisely (zero wasted wakeups), and `while` loops guard against spurious wakeups.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.locks.*;

// Simplified educational mirror of ArrayBlockingQueue's internal synchronization:
public class MiniArrayBlockingQueue<E> {
    private final Object[] items;
    private int putIndex, takeIndex, count;

    // ONE lock, TWO separate condition queues (no wasted notifyAll storms!):
    private final ReentrantLock lock;
    private final Condition notEmpty; // Consumers wait here when count == 0
    private final Condition notFull;  // Producers wait here when count == items.length

    public MiniArrayBlockingQueue(int capacity, boolean fair) {
        this.items = new Object[capacity];
        this.lock = new ReentrantLock(fair);
        this.notEmpty = lock.newCondition();
        this.notFull = lock.newCondition();
    }

    public void put(E element) throws InterruptedException {
        if (element == null) throw new NullPointerException(); // Nulls forbidden!
        lock.lockInterruptibly(); // Allows thread cancellation while waiting for lock
        try {
            while (count == items.length) {
                notFull.await(); // Releases lock & parks ONLY in the "notFull" wait set
            }
            items[putIndex] = element;
            if (++putIndex == items.length) putIndex = 0; // Circular wrap-around!
            count++;
            notEmpty.signal(); // Wakes EXACTLY one waiting consumer (not another producer!)
        } finally {
            lock.unlock();
        }
    }

    @SuppressWarnings("unchecked")
    public E take() throws InterruptedException {
        lock.lockInterruptibly();
        try {
            while (count == 0) {
                notEmpty.await(); // Releases lock & parks ONLY in the "notEmpty" wait set
            }
            E element = (E) items[takeIndex];
            items[takeIndex] = null; // Clear slot so GC can reclaim object immediately!
            if (++takeIndex == items.length) takeIndex = 0; // Circular wrap-around!
            count--;
            notFull.signal(); // Wakes EXACTLY one waiting producer!
            return element;
        } finally {
            lock.unlock();
        }
    }
}`,
    rubric: [
      'Identifies ReentrantLock + two Condition queues (notEmpty, notFull)',
      'Explains why signal() on opposite Condition beats notifyAll()',
      'Mentions while loop guard and optional contrast with LinkedBlockingQueue two-lock design',
    ],
  }),
  q({
    questionId: 'CON-ABQ-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between add(), offer(), and put() methods?',
    hint: 'All 3 **insert** an element — they differ **only when the queue is FULL**: **`add()` throws `IllegalStateException`**, **`offer()` returns `false`** (or waits up to timeout), **`put()` blocks forever**!',
    mentalModel:
      'Think of inserting into a **full mailbox**:\n- **`add(e)` — Fail loudly:** Throws **`IllegalStateException("Queue full")`** immediately. Use when a full queue is an unexpected error.\n- **`offer(e)` — Try politely:** Returns **`false`** immediately if full (zero blocking!). Plus the **timed overload `offer(e, timeout, unit)`** waits up to `timeout` before returning `false` — **my favorite for production APIs**!\n- **`put(e)` — Wait patiently:** **Blocks indefinitely** until space opens up (or throws `InterruptedException`). Great for backpressure when the producer is allowed to wait.',
    answerMarkdown: [
      '| Method | Behavior When Full | Return / Exception | Blocks? |',
      '| --- | --- | --- | --- |',
      '| **`add(e)`** | Fails immediately | Throws **`IllegalStateException`** | No |',
      '| **`offer(e)`** | Fails gracefully | Returns **`false`** | No |',
      '| **`offer(e, t, unit)`** | Waits up to `t`, then fails | Returns **`false`** on timeout | Bounded |',
      '| **`put(e)`** | Waits until space frees | `void` (throws `InterruptedException`) | **Indefinitely** |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class InsertMethodsDemo {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);
        queue.add("Task-1");
        queue.add("Task-2");
        // Queue is now FULL (2/2)!

        // 1. add(): throws IllegalStateException immediately
        try {
            queue.add("Task-3");
        } catch (IllegalStateException ex) {
            System.out.println("add() threw: " + ex.getMessage());
        }

        // 2. offer(): returns false immediately (non-blocking)
        boolean insertedNow = queue.offer("Task-3");
        System.out.println("offer() returned: " + insertedNow); // false

        // 3. offer(e, timeout, unit): waits briefly for space, then returns false
        boolean insertedTimed = queue.offer("Task-3", 200, TimeUnit.MILLISECONDS);
        System.out.println("timed offer() returned: " + insertedTimed); // false after ~200ms

        // 4. put(): blocks indefinitely until a consumer removes an element
        new Thread(() -> {
            try {
                Thread.sleep(150);
                System.out.println("Consumer took: " + queue.take()); // Frees 1 slot!
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }).start();

        queue.put("Task-3"); // Unblocks once Consumer removes Task-1!
        System.out.println("put() succeeded! Queue now: " + queue);
    }
}
/*
Expected Output:
add() threw: Queue full
offer() returned: false
timed offer() returned: false
Consumer took: Task-1
put() succeeded! Queue now: [Task-2, Task-3]
*/`,
    rubric: [
      'Contrasts IllegalStateException (add), boolean false (offer), bounded wait (timed offer), and indefinite blocking (put)',
      'Notes InterruptedException on put() and timed offer()',
    ],
  }),
  q({
    questionId: 'CON-ABQ-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between remove(), poll(), and take() methods?',
    hint: 'Mirror image of insert! All 3 **retrieve & remove the head** — they differ **only when the queue is EMPTY**: **`remove()` throws `NoSuchElementException`**, **`poll()` returns `null`** (or waits up to timeout), **`take()` blocks forever**!',
    mentalModel:
      'Think of checking an **empty inbox**:\n- **`remove()` — Fail loudly:** Throws **`NoSuchElementException`** immediately when empty.\n- **`poll()` — Peek & grab:** Returns **`null`** immediately if empty (that’s one reason `BlockingQueue` forbids `null` elements — otherwise you couldn’t tell *“empty queue”* from *“real `null` item”*!). Timed **`poll(timeout, unit)`** waits up to `timeout` before returning `null`.\n- **`take()` — Wait patiently:** **Blocks indefinitely** until an item arrives (or throws `InterruptedException`).',
    answerMarkdown: [
      '| Method | Behavior When Empty | Return / Exception | Blocks? |',
      '| --- | --- | --- | --- |',
      '| **`remove()`** | Fails immediately | Throws **`NoSuchElementException`** | No |',
      '| **`poll()`** | Fails gracefully | Returns **`null`** | No |',
      '| **`poll(t, unit)`** | Waits up to `t`, then fails | Returns **`null`** on timeout | Bounded |',
      '| **`take()`** | Waits until element arrives | Returns `E` (`InterruptedException`) | **Indefinitely** |',
    ].join('\n'),
    codeSnippet: `import java.util.NoSuchElementException;
import java.util.concurrent.*;

public class RemoveMethodsDemo {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);
        // Queue is currently EMPTY (0/2)!

        // 1. remove(): throws NoSuchElementException immediately
        try {
            queue.remove();
        } catch (NoSuchElementException ex) {
            System.out.println("remove() threw NoSuchElementException");
        }

        // 2. poll(): returns null immediately (non-blocking)
        String immediate = queue.poll();
        System.out.println("poll() returned: " + immediate); // null

        // 3. poll(timeout, unit): waits briefly, then returns null
        String timed = queue.poll(200, TimeUnit.MILLISECONDS);
        System.out.println("timed poll() returned: " + timed); // null after ~200ms

        // 4. take(): blocks until a producer inserts an item
        new Thread(() -> {
            try {
                Thread.sleep(150);
                queue.put("Fresh-Event");
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }).start();

        String taken = queue.take(); // Unblocks when producer inserts!
        System.out.println("take() returned: " + taken); // Fresh-Event
    }
}
/*
Expected Output:
remove() threw NoSuchElementException
poll() returned: null
timed poll() returned: null
take() returned: Fresh-Event
*/`,
    rubric: [
      'Contrasts NoSuchElementException (remove), null (poll), bounded wait (timed poll), and indefinite blocking (take)',
      'Connects null return value to why null elements are prohibited',
    ],
  }),
  q({
    questionId: 'CON-ABQ-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when a producer calls put() on a full BlockingQueue?',
    hint: 'The producer thread **acquires the lock interruptibly, enters `notFull.await()` (releasing the lock!), and parks in the `WAITING` state** (zero CPU spin) until a consumer removes an item and calls `notFull.signal()` — or the producer is **interrupted**!',
    mentalModel:
      'Step-by-step inside `put(e)` on a full queue:\n1. Producer enters the lock with `lock.lockInterruptibly()`.\n2. Sees `while (count == items.length)` is `true`.\n3. Calls **`notFull.await()`**, which **atomically releases the lock** (crucial — otherwise no consumer could ever enter `take()` to free a slot!) and parks the producer in the **`WAITING`** state (zero CPU usage; unmounts cleanly on Java 21 virtual threads!).\n4. When a consumer calls `take()`/`poll()`, it frees a slot and calls `notFull.signal()`, waking the producer to re-acquire the lock, re-check the `while` condition, insert its element, and signal `notEmpty`.\n5. If another thread calls `producer.interrupt()` while parked, `put()` immediately throws **`InterruptedException`** without inserting the element.',
    answerMarkdown: [
      '- The producer thread enters the **`WAITING`** state inside `notFull.await()` (releases the lock so consumers can drain!).',
      '- Zero CPU busy-waiting; on **Java 21 Virtual Threads**, it unmounts cleanly.',
      '- Resumes once a consumer removes an element and signals `notFull`, **or** throws **`InterruptedException`** if interrupted.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class PutOnFullQueueDemo {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(1);
        queue.put(100); // Queue is now FULL (1/1)

        Thread producer = new Thread(() -> {
            try {
                System.out.println("[Producer] Calling put(200) on FULL queue...");
                queue.put(200); // Releases lock & parks in WAITING state!
                System.out.println("[Producer] Resumed and inserted 200!");
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                System.out.println("[Producer] Interrupted before inserting 200!");
            }
        }, "producer-1");

        producer.start();
        Thread.sleep(100);
        System.out.println("[Main] Producer state while full: " + producer.getState()); // WAITING

        // Consumer frees 1 slot -> signals notFull -> producer wakes up!
        System.out.println("[Main] Consumed: " + queue.take()); // 100
        producer.join();
        System.out.println("[Main] Remaining in queue: " + queue); // [200]
    }
}
/*
Expected Output:
[Producer] Calling put(200) on FULL queue...
[Main] Producer state while full: WAITING
[Main] Consumed: 100
[Producer] Resumed and inserted 200!
[Main] Remaining in queue: [200]
*/`,
    rubric: [
      'States producer parks in WAITING inside notFull.await()',
      'Explains lock is released so consumers can make progress',
      'Explains wake-up via consumer signal or InterruptedException',
    ],
  }),
  q({
    questionId: 'CON-ABQ-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when a consumer calls take() on an empty BlockingQueue?',
    hint: 'The consumer **releases the lock and parks in `notEmpty.await()` (`WAITING` state)** until a producer inserts an item and calls `notEmpty.signal()` — or until the consumer is **interrupted** (`InterruptedException`)!',
    mentalModel:
      'Exact mirror of `put()` on a full queue:\n1. Consumer enters the lock with `lock.lockInterruptibly()`.\n2. Sees `while (count == 0)` is `true`.\n3. Calls **`notEmpty.await()`** — releasing the lock so producers can insert — and parks in **`WAITING`** (zero CPU spin!).\n4. When a producer inserts an element, it signals `notEmpty`, waking the consumer to re-check `count == 0`, pop the head item, clear the slot (`items[takeIndex] = null`), signal `notFull`, and return the element.\n5. If interrupted while waiting (e.g., during graceful shutdown), `take()` throws **`InterruptedException`** so the consumer can exit cleanly.',
    answerMarkdown: [
      '- The consumer thread enters the **`WAITING`** state inside `notEmpty.await()` (releases the lock so producers can insert!).',
      '- Zero CPU usage; unmounts cleanly on Java 21 virtual threads.',
      '- Resumes once a producer inserts an element and signals `notEmpty`, **or** throws **`InterruptedException`** if interrupted.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class TakeOnEmptyQueueDemo {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> queue = new ArrayBlockingQueue<>(2); // EMPTY (0/2)

        Thread consumer = new Thread(() -> {
            try {
                System.out.println("[Consumer] Waiting in take()...");
                String item = queue.take(); // Releases lock & enters WAITING
                System.out.println("[Consumer] Woke up and received: " + item);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                System.out.println("[Consumer] Interrupted while waiting — exiting cleanly!");
            }
        }, "consumer-1");

        consumer.start();
        Thread.sleep(100);
        System.out.println("[Main] Consumer state while empty: " + consumer.getState()); // WAITING

        // Producer inserts item -> signals notEmpty -> consumer wakes up!
        queue.put("Job-42");
        consumer.join();
    }
}
/*
Expected Output:
[Consumer] Waiting in take()...
[Main] Consumer state while empty: WAITING
[Consumer] Woke up and received: Job-42
*/`,
    rubric: [
      'States consumer parks in WAITING inside notEmpty.await()',
      'Explains lock release so producers can insert',
      'Explains wake-up via producer signal or InterruptedException',
    ],
  }),
  q({
    questionId: 'CON-ABQ-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is ArrayBlockingQueue, and how is it implemented internally?',
    hint: 'A **bounded, FIFO, array-backed circular ring buffer** (`final Object[] items`) guarded by **one `ReentrantLock`** + **two `Condition`s (`notEmpty`, `notFull`)** — **zero node allocations** after creation!',
    mentalModel:
      'Think of `ArrayBlockingQueue` as a **fixed-size circular carousel (`Object[] items`)** with two rotating pointers:\n- **`putIndex`:** Where the next producer writes (wraps back to `0` when it hits `items.length`).\n- **`takeIndex`:** Where the next consumer reads (also wraps back to `0`!).\n- **`count`:** Number of live elements currently in the buffer.\n\n**Why engineers love its internals:** Because the entire `Object[]` is **pre-allocated once in the constructor**, `put()` and `take()` allocate **zero wrapper `Node` objects** — making memory footprint 100% predictable and GC pressure razor-low! And when `dequeue()` pops an element, it explicitly sets `items[takeIndex] = null` to prevent memory leaks (loitering references).',
    answerMarkdown: [
      '- **Data structure:** Fixed-capacity **circular array (ring buffer)** (`final Object[] items`).',
      '- **Pointers:** `putIndex` (tail/write), `takeIndex` (head/read), and `count` (current size). Both indices wrap modulo `items.length`.',
      '- **Synchronization:** Single **`ReentrantLock`** (fair or unfair) + **`notEmpty`** and **`notFull`** `Condition`s.',
      '- **Memory behavior:** Pre-allocated once in constructor → **zero per-element node allocation** and predictable GC footprint.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class RingBufferBehaviorDemo {
    public static void main(String[] args) throws InterruptedException {
        // Pre-allocates new Object[3] once! No Node objects ever allocated on put/take.
        ArrayBlockingQueue<String> ring = new ArrayBlockingQueue<>(3);

        // Fill slots: [A, B, C] (takeIndex=0, putIndex=0 wrapped, count=3)
        ring.put("A");
        ring.put("B");
        ring.put("C");
        System.out.println("Full ring:     " + ring + " remCap=" + ring.remainingCapacity());

        // Remove A (takeIndex advances 0->1, items[0] set to null to avoid GC loitering)
        System.out.println("Removed:       " + ring.take()); // A
        // Insert D (writes into wrapped slot 0! No array shifting like ArrayList!)
        ring.put("D");
        System.out.println("After wrap:    " + ring + " remCap=" + ring.remainingCapacity());

        // Drain FIFO order: B, C, D
        while (!ring.isEmpty()) {
            System.out.println("Drained:       " + ring.take());
        }
    }
}
/*
Expected Output:
Full ring:     [A, B, C] remCap=0
Removed:       A
After wrap:    [B, C, D] remCap=0
Drained:       B
Drained:       C
Drained:       D
*/`,
    rubric: [
      'Identifies fixed Object[] circular ring buffer with putIndex, takeIndex, count',
      'Identifies single ReentrantLock + two Conditions',
      'Notes pre-allocation (zero GC node churn) and nulling removed slots',
    ],
  }),
  q({
    questionId: 'CON-ABQ-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is ArrayBlockingQueue considered a bounded queue?',
    hint: 'Its **capacity is mandatory, fixed at construction, and can NEVER be resized** — guaranteeing a hard upper bound on queued elements and memory!',
    mentalModel:
      'There is **no no-arg constructor** on `ArrayBlockingQueue`! You *must* pass `capacity` (`new ArrayBlockingQueue<>(100)`), and the internal `final Object[] items = new Object[capacity]` **never grows or shrinks** for the lifetime of the queue. That gives you two massive production benefits: **(1) predictable heap footprint** (zero runaway OOM from a slow consumer) and **(2) natural backpressure** (producers either block on `put()`, wait briefly on `offer(timeout)`, or shed load when full)!',
    answerMarkdown: [
      '- Capacity **must** be specified in the constructor (`ArrayBlockingQueue(int capacity)`).',
      '- Backed by a `final Object[]` array whose length **never changes** after creation.',
      '- **Benefits:** Prevents unbounded memory growth (`OutOfMemoryError`) and forces explicit backpressure when consumers fall behind.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class BoundedCapacityDemo {
    public static void main(String[] args) {
        // Must pass positive capacity (0 or negative throws IllegalArgumentException!)
        ArrayBlockingQueue<Integer> bounded = new ArrayBlockingQueue<>(3);

        // Fill to capacity
        for (int i = 1; i <= 3; i++) {
            System.out.printf("offer(%d) -> %s | size=%d | remaining=%d%n",
                i, bounded.offer(i), bounded.size(), bounded.remainingCapacity());
        }

        // Capacity is FIXED at 3 — cannot expand dynamically!
        System.out.printf("offer(4) -> %s | size=%d | remaining=%d%n",
            bounded.offer(4), bounded.size(), bounded.remainingCapacity());
    }
}
/*
Expected Output:
offer(1) -> true  | size=1 | remaining=2
offer(2) -> true  | size=2 | remaining=1
offer(3) -> true  | size=3 | remaining=0
offer(4) -> false | size=3 | remaining=0
*/`,
    rubric: [
      'Notes mandatory constructor capacity and immutable final Object[] length',
      'Explains OOM prevention and backpressure enforcement',
    ],
  }),
  q({
    questionId: 'CON-ABQ-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between fair and unfair ordering in ArrayBlockingQueue?',
    hint: 'Controlled by **`new ArrayBlockingQueue<>(capacity, fair)`**, which passes `fair` directly to the internal **`ReentrantLock(fair)`**! **Unfair (`false`, default)** allows barging for **high throughput**; **Fair (`true`)** grants access in **FIFO arrival order** to prevent **starvation**!',
    mentalModel:
      'Think of waiting at a bank window:\n- **Unfair (`fair = false`, default):** When the lock frees up, a brand-new arriving thread can **cut the line** while parked threads are still waking up from the OS. Because the newcomer is already warm on the CPU, **throughput is much higher** — though under heavy contention, some waiting threads can **starve**.\n- **Fair (`fair = true`):** Threads acquire the internal `ReentrantLock` strictly in **FIFO arrival order** (first thread to block gets the next slot). Eliminates starvation and smooths tail latency — **at the cost of extra context switching and lower peak throughput**.',
    answerMarkdown: [
      '- **`new ArrayBlockingQueue<>(cap, false)` (default, unfair):** Allows newly arriving threads to barge ahead of sleeping waiters. **Higher throughput**, possible **starvation**.',
      '- **`new ArrayBlockingQueue<>(cap, true)` (fair):** Strictly serves blocked producer/consumer threads in **FIFO order** via `new ReentrantLock(true)`. **Prevents starvation**, lower peak throughput due to frequent thread parking/unparking.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class FairnessConfigDemo {
    public static void main(String[] args) throws InterruptedException {
        // Default: unfair lock -> maximum throughput, threads may barge ahead
        ArrayBlockingQueue<Integer> unfairQ = new ArrayBlockingQueue<>(10);
        // Fair lock -> strict FIFO order among blocked producers/consumers
        ArrayBlockingQueue<Integer> fairQ = new ArrayBlockingQueue<>(10, true);

        System.out.println("Benchmarking 100k ops (conceptual trade-off):");
        System.out.println("  unfairQ -> typically higher ops/sec, occasional long wait tail");
        System.out.println("  fairQ   -> lower ops/sec (more OS context switches), zero starvation");

        // Example: ensure blocked consumer threads receive items strictly in arrival order
        ExecutorService pool = Executors.newFixedThreadPool(4);
        for (int i = 1; i <= 3; i++) {
            int id = i;
            pool.execute(() -> {
                try {
                    Integer val = fairQ.take(); // Served FIFO: Consumer 1 -> 2 -> 3
                    System.out.println("Consumer-" + id + " got " + val);
                } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            });
            Thread.sleep(20); // Establish arrival order: 1, then 2, then 3
        }
        fairQ.put(10); fairQ.put(20); fairQ.put(30);
        pool.shutdown();
        pool.awaitTermination(2, TimeUnit.SECONDS);
    }
}
/*
Expected Output (fairQ preserves consumer wait order):
Consumer-1 got 10
Consumer-2 got 20
Consumer-3 got 30
*/`,
    rubric: [
      'Identifies ReentrantLock(fair) constructor flag',
      'Contrasts throughput vs starvation/tail latency trade-off',
    ],
  }),
  q({
    questionId: 'CON-ABQ-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ArrayBlockingQueue maintain thread safety when multiple producers and consumers access it?',
    hint: '**Every mutating AND read operation** (`put`, `take`, `offer`, `poll`, `size`, `peek`, `drainTo`) acquires the **exact same `ReentrantLock`** — giving both **mutual exclusion** AND **JMM happens-before memory visibility**!',
    mentalModel:
      'No subtle lock-free races inside `ArrayBlockingQueue`! Because **one single `ReentrantLock`** guards `items[]`, `putIndex`, `takeIndex`, and `count`:\n1. **Atomicity / Mutual exclusion:** Only one producer *or* consumer mutates the ring buffer at a time — two producers can never overwrite the same `putIndex`, and `size()` is always **100% exact** (not an estimate!).\n2. **Memory visibility (happens-before):** Releasing the lock after `put()` *happens-before* acquiring the lock in `take()` — so every object field written by the producer is **guaranteed visible** to the consumer with zero extra `volatile`!\n3. **Trade-off:** Single lock means producers and consumers can’t run concurrently inside the queue itself (unlike `LinkedBlockingQueue`’s two locks).',
    answerMarkdown: [
      '- Every operation (`put`, `take`, `offer`, `poll`, `peek`, `size`, `drainTo`) acquires the **same `ReentrantLock`**.',
      '- Guarantees **mutual exclusion** on `items[]`, `putIndex`, `takeIndex`, and `count` (so `size()` is exact).',
      '- Provides **JMM happens-before** visibility: writes to an element before `put()` are guaranteed visible after `take()`.',
      '- Uses **`notFull`** and **`notEmpty`** `Condition`s for safe blocking & precise signaling.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ThreadSafetyVisibilityDemo {
    static class MutableOrder {
        int id;
        String status;
        MutableOrder(int id, String status) { this.id = id; this.status = status; }
    }

    public static void main(String[] args) throws InterruptedException {
        ArrayBlockingQueue<MutableOrder> queue = new ArrayBlockingQueue<>(16);

        // Producer writes fields BEFORE put() — ReentrantLock unlock publishes them safely!
        Thread producer = new Thread(() -> {
            MutableOrder order = new MutableOrder(101, "PAID");
            order.status = "READY_TO_SHIP"; // No volatile needed for safe handoff!
            try {
                queue.put(order); // Lock release creates happens-before edge
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });

        // Consumer reads fields AFTER take() — guaranteed to see "READY_TO_SHIP"!
        Thread consumer = new Thread(() -> {
            try {
                MutableOrder received = queue.take(); // Lock acquire pairs with producer release
                System.out.println("Order " + received.id + " status=" + received.status);
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });

        producer.start(); consumer.start();
        producer.join(); consumer.join();
    }
}
/*
Expected Output (always safe visibility, exact size tracking):
Order 101 status=READY_TO_SHIP
*/`,
    rubric: [
      'States single ReentrantLock guards all reads and writes',
      'Explains both mutual exclusion and JMM happens-before visibility',
      'Notes exact size() and single-lock contention trade-off',
    ],
  }),
  q({
    questionId: 'CON-ABQ-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between ArrayBlockingQueue and LinkedBlockingQueue?',
    hint: '4 killer contrasts: **Backing store (array vs linked nodes)**, **Locking (1 lock vs 2 locks: `putLock` + `takeLock`)**, **Default capacity (mandatory bounded vs unbounded `Integer.MAX_VALUE`!)**, and **GC/Memory (pre-allocated zero churn vs per-insert `Node` allocation)**!',
    mentalModel:
      'Think of it like choosing a tool for a high-traffic backend:\n- **`ArrayBlockingQueue`:** Fixed `Object[]` ring buffer, **1 shared lock**, **mandatory bounded capacity**, **zero GC allocations** after creation. Best when you want **predictable memory, low GC overhead, and optional fairness**.\n- **`LinkedBlockingQueue`:** Singly linked `Node`s, **2 separate locks (`putLock` & `takeLock`)** so producers and consumers execute **simultaneously**, **`Integer.MAX_VALUE` default capacity** (ALWAYS pass an explicit bound in prod!). Best for **very high concurrent producer+consumer throughput** when you pass a bound.',
    answerMarkdown: [
      '| Feature | `ArrayBlockingQueue` | `LinkedBlockingQueue` |',
      '| --- | --- | --- |',
      '| **Backing structure** | Fixed circular `Object[]` | Linked `Node<E>` objects |',
      '| **Locks** | **1 lock** (shared by put & take) | **2 locks** (`putLock` + `takeLock`) |',
      '| **Default capacity** | **Mandatory** (always bounded) | `Integer.MAX_VALUE` (**unbounded risk!**) |',
      '| **GC allocation** | **None** after creation (pre-allocated) | Allocates a `Node` on every insert |',
      '| **Fairness option** | **Yes** (`fair = true/false`) | No |',
      '| **Peak concurrency** | Good (single-lock limit) | **Higher** (parallel put + take) |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ArrayVsLinkedBlockingQueueDemo {
    public static void main(String[] args) {
        // 1. ArrayBlockingQueue: MUST specify capacity; pre-allocated; 1 lock; supports fairness
        BlockingQueue<String> abq = new ArrayBlockingQueue<>(1000, false);

        // 2. LinkedBlockingQueue (WRONG default!): Integer.MAX_VALUE -> OOM risk!
        BlockingQueue<String> dangerousLbq = new LinkedBlockingQueue<>();

        // 3. LinkedBlockingQueue (RIGHT): ALWAYS pass explicit capacity to get 2-lock throughput safely!
        BlockingQueue<String> safeLbq = new LinkedBlockingQueue<>(1000);

        System.out.println("ABQ remCap:           " + abq.remainingCapacity());          // 1000
        System.out.println("Unbounded LBQ remCap: " + dangerousLbq.remainingCapacity()); // 2147483647 (!!)
        System.out.println("Bounded LBQ remCap:   " + safeLbq.remainingCapacity());      // 1000
    }
}
/*
Expected Output:
ABQ remCap:           1000
Unbounded LBQ remCap: 2147483647
Bounded LBQ remCap:   1000
*/`,
    rubric: [
      'Contrasts backing store, 1 lock vs 2 locks, capacity default, GC churn, and fairness',
      'Warns against no-arg new LinkedBlockingQueue<>()',
    ],
  }),
  q({
    questionId: 'CON-ABQ-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can ArrayBlockingQueue store null elements? Why or why not?',
    hint: '**NO — throws `NullPointerException` immediately!** Why? Because **`poll()` and `peek()` return `null` as the special sentinel meaning *"queue is empty"*** — storing real `null`s would make the API completely ambiguous!',
    mentalModel:
      'Every `BlockingQueue` (including `ArrayBlockingQueue`, `LinkedBlockingQueue`, `PriorityBlockingQueue`, `SynchronousQueue`) **strictly rejects `null`** with `NullPointerException`! The reason is crystal clear: `poll()` and `peek()` already use **`null` to mean *"no element available"*** (especially timed `poll(2, SECONDS)` returning `null` on timeout). Allowing `null` values would make it impossible for consumers to distinguish a legitimate `null` element from an empty/timed-out queue. If you genuinely need to represent "absence," wrap it in **`Optional<T>`** or a dedicated **poison-pill / sentinel object**!',
    answerMarkdown: [
      '- **No.** All `BlockingQueue` implementations forbid `null` and immediately throw **`NullPointerException`**.',
      '- **Why:** `poll()`, `poll(timeout, unit)`, and `peek()` return **`null` as a sentinel** indicating the queue is empty or timed out.',
      '- **Workaround:** Wrap nullable values in **`Optional<T>`** or a dedicated sentinel object (e.g., `POISON_PILL`).',
    ].join('\n'),
    codeSnippet: `import java.util.Optional;
import java.util.concurrent.*;

public class NoNullElementsDemo {
    public static void main(String[] args) throws InterruptedException {
        ArrayBlockingQueue<String> rawQueue = new ArrayBlockingQueue<>(4);

        // WITHOUT Optional: throws NullPointerException immediately!
        try {
            rawQueue.put(null);
        } catch (NullPointerException ex) {
            System.out.println("rawQueue.put(null) threw NullPointerException!");
        }

        // WITH Optional<T>: safely represent "missing" values without breaking poll() semantics!
        ArrayBlockingQueue<Optional<String>> safeQueue = new ArrayBlockingQueue<>(4);
        safeQueue.put(Optional.empty());
        safeQueue.put(Optional.of("payload"));

        Optional<String> first = safeQueue.poll(); // Non-null Optional.empty() -> NOT timeout!
        Optional<String> second = safeQueue.poll();
        Optional<String> third = safeQueue.poll(); // Actual null -> queue is truly EMPTY!

        System.out.println("1st: " + first);  // Optional.empty
        System.out.println("2nd: " + second); // Optional[payload]
        System.out.println("3rd: " + third);  // null (empty queue)
    }
}
/*
Expected Output:
rawQueue.put(null) threw NullPointerException!
1st: Optional.empty
2nd: Optional[payload]
3rd: null
*/`,
    rubric: [
      'States null throws NullPointerException',
      'Explains poll()/peek() sentinel ambiguity',
      'Suggests Optional<T> or sentinel object workaround',
    ],
  }),
  q({
    questionId: 'CON-ABQ-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages and limitations of using ArrayBlockingQueue in a producer-consumer application?',
    hint: '**Advantages:** Bounded memory (OOM-safe), **zero GC node allocation**, CPU cache locality, exact `size()`, optional FIFO fairness. **Limitations:** **Single lock** bottleneck under high producer+consumer contention, **fixed non-resizable capacity**, upfront array allocation even if mostly empty!',
    mentalModel:
      'Think of `ArrayBlockingQueue` as the **predictable, low-GC sports sedan** of Java queues:\n- **Wins:** Pre-allocated array (no `Node` garbage), great CPU cache locality, guaranteed memory ceiling (protects against OOM), exact `size()`, optional `fair = true`.\n- **Trade-offs:** **Single `ReentrantLock`** means producers and consumers serialize against each other (under extreme multi-core contention, bounded **`LinkedBlockingQueue`** or **Disruptor / MPMC ring buffer** often wins), capacity **cannot resize dynamically** at runtime, and `new ArrayBlockingQueue<>(1_000_000)` allocates ~4–8 MB immediately even when holding 0 items!',
    answerMarkdown: [
      '- **Advantages:**',
      '  - Bounded memory (prevents OOM, enforces backpressure).',
      '  - Pre-allocated array → **zero per-element GC allocation** & strong CPU cache locality.',
      '  - Optional **FIFO fairness** (`fair = true`) and exact `size()`.',
      '- **Limitations:**',
      '  - **Single `ReentrantLock`** limits parallel put+take throughput under heavy contention.',
      '  - **Fixed capacity** (cannot grow/shrink dynamically).',
      '  - Allocates full array memory **upfront** regardless of actual load.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class AbqTradeOffSelectorDemo {
    public static void main(String[] args) {
        // Choose ArrayBlockingQueue when:
        //  - Moderate contention, strict memory bound, low GC churn, or fairness needed
        BlockingQueue<Runnable> predictablePoolQueue = new ArrayBlockingQueue<>(500, true);

        // Choose BOUNDED LinkedBlockingQueue when:
        //  - High concurrent producer+consumer throughput needs separate putLock/takeLock
        BlockingQueue<Runnable> highThroughputQueue = new LinkedBlockingQueue<>(500);

        // Note: ABQ allocates Object[500] immediately upfront;
        // LBQ starts empty and allocates Node<Runnable> objects as items arrive (then GCs them).
        System.out.println("Both bounded safely at 500: ABQ="
            + predictablePoolQueue.remainingCapacity()
            + ", LBQ=" + highThroughputQueue.remainingCapacity());
    }
}`,
    rubric: [
      'Lists memory safety, zero GC churn, cache locality, fairness',
      'Lists single-lock contention, fixed capacity, and upfront allocation limitations',
    ],
  }),
  q({
    questionId: 'CON-ABQ-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have multiple producer threads generating tasks and multiple consumer threads processing them. How would you implement this using ArrayBlockingQueue?',
    hint: 'Share **one bounded `ArrayBlockingQueue`**, run **producers & consumers in separate `ExecutorService`s**, use **`offer(timeout)` / `put()`**, restore interrupt flags, and **shut down cleanly using poison pills (one per consumer)**!',
    mentalModel:
      'Complete production-grade MPMC (Multi-Producer, Multi-Consumer) pattern with `ArrayBlockingQueue`:\n1. One shared bounded `ArrayBlockingQueue<Task>(capacity)`.\n2. Dedicated **producer pool** submitting tasks via `put()` (or `offer(timeout, unit)` to fail fast).\n3. Dedicated **consumer pool** looping on `take()`, handling `InterruptedException` cleanly by restoring the flag and breaking out.\n4. **Clean shutdown:** After **all producers finish**, enqueue **`NUM_CONSUMERS` poison-pill sentinel objects** so every consumer exits cleanly after draining all real work!',
    answerMarkdown: [
      '- Share a single bounded **`ArrayBlockingQueue<Task>`** across producers and consumers.',
      '- Run producers and consumers in separate `ExecutorService` pools.',
      '- Use **`POISON_PILL` sentinels** (1 per consumer) **after producers finish** so every consumer drains all pending tasks and terminates cleanly.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class MultiProducerConsumerAbq {
    record Task(int id, String payload) {
        static final Task POISON_PILL = new Task(-1, "STOP");
    }

    public static void main(String[] args) throws InterruptedException {
        int numProducers = 2, numConsumers = 3, tasksPerProducer = 4;
        BlockingQueue<Task> queue = new ArrayBlockingQueue<>(4); // Bounded capacity!
        AtomicInteger idGen = new AtomicInteger(1);
        AtomicInteger processed = new AtomicInteger(0);

        ExecutorService producers = Executors.newFixedThreadPool(numProducers);
        ExecutorService consumers = Executors.newFixedThreadPool(numConsumers);

        // Start 3 consumer workers
        for (int c = 1; c <= numConsumers; c++) {
            int cid = c;
            consumers.execute(() -> {
                try {
                    while (true) {
                        Task task = queue.take(); // Blocks when empty
                        if (task == Task.POISON_PILL) {
                            System.out.println("[C" + cid + "] Received POISON_PILL, exiting");
                            break;
                        }
                        System.out.println("[C" + cid + "] Processed " + task);
                        processed.incrementAndGet();
                        Thread.sleep(50);
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            });
        }

        // Start 2 producer workers
        for (int p = 1; p <= numProducers; p++) {
            int pid = p;
            producers.execute(() -> {
                try {
                    for (int i = 0; i < tasksPerProducer; i++) {
                        Task t = new Task(idGen.getAndIncrement(), "from-P" + pid);
                        queue.put(t); // Blocks when queue hits 4
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            });
        }

        // Wait for ALL producers to finish before sending poison pills!
        producers.shutdown();
        producers.awaitTermination(5, TimeUnit.SECONDS);

        for (int c = 0; c < numConsumers; c++) {
            queue.put(Task.POISON_PILL); // Exactly 1 pill per consumer!
        }

        consumers.shutdown();
        consumers.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("Total processed cleanly: " + processed.get()); // 8
    }
}
/*
Expected Output (all 8 real tasks processed, then all 3 consumers exit cleanly):
[C1] Processed Task[id=1, payload=from-P1]
...
[C2] Received POISON_PILL, exiting
[C1] Received POISON_PILL, exiting
[C3] Received POISON_PILL, exiting
Total processed cleanly: 8
*/`,
    rubric: [
      'Shows multi-producer and multi-consumer setup with bounded ArrayBlockingQueue',
      'Sends 1 POISON_PILL per consumer AFTER all producers complete',
      'Properly restores interrupt flag and shuts down both pools',
    ],
  }),
  q({
    questionId: 'CON-ABQ-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application receives tasks faster than consumers can process them, causing the queue to fill up. How would you handle backpressure?',
    hint: 'Pick the strategy matching your SLA: **(1) Block producer (`put()`)**, **(2) Timed wait + load shed (`offer(timeout)` → HTTP 429/503)**, **(3) Spill to durable store/DLQ**, **(4) Batch drain (`drainTo()`) + scale consumers**!',
    mentalModel:
      'Backpressure means **refusing to let fast producers drown slow consumers in RAM**. With `ArrayBlockingQueue`, you have 4 battle-tested levers:\n1. **Blocking backpressure (`put()`):** Slows producers directly to consumer speed (ideal for internal batch/file readers).\n2. **Timed load shedding (`offer(task, 100, MILLISECONDS)`):** Wait briefly for a burst to clear; if still full, **reject loudly** with HTTP `429`/`503` + increment a Micrometer metric!\n3. **Caller-runs / fallback:** Process synchronously on the caller thread or persist to **Kafka / DLQ**.\n4. **Speed up consumers:** Use **`queue.drainTo(batch, 100)`** to process tasks in batches (e.g., JDBC batch insert!) and/or autoscale consumer workers.',
    answerMarkdown: [
      '- **Option 1 — Block producer:** `queue.put(task)` naturally throttles internal ingestion threads.',
      '- **Option 2 — Fail fast (APIs):** `queue.offer(task, timeout, unit)` → return HTTP **`429`/`503`** + record dropped metric.',
      '- **Option 3 — Durable overflow:** Spill rejected tasks to **Kafka / SQS / DB table** for replay.',
      '- **Option 4 — Consumer batching:** Use **`queue.drainTo(batch, maxElements)`** to dramatically boost throughput.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

public class BackpressureHandlerDemo {
    private final BlockingQueue<String> queue = new ArrayBlockingQueue<>(100);
    private final AtomicLong shedCount = new AtomicLong();

    // Producer side: bounded wait + explicit load shedding (no silent drops, no OOM!)
    public boolean submit(String task) throws InterruptedException {
        boolean accepted = queue.offer(task, 50, TimeUnit.MILLISECONDS);
        if (!accepted) {
            long totalShed = shedCount.incrementAndGet();
            System.err.println("Backpressure active! Shed #" + totalShed + " -> return HTTP 429");
            // Optionally: deadLetterQueue.publish(task);
        }
        return accepted;
    }

    // Consumer side: drainTo() grabs up to 50 items under ONE lock acquisition for batch processing!
    public int drainAndProcessBatch() throws InterruptedException {
        List<String> batch = new ArrayList<>(50);
        // Wait for at least 1 item so consumer doesn't spin when idle:
        batch.add(queue.take());
        // Grab up to 49 more immediately in ONE lock acquire!
        queue.drainTo(batch, 49);
        // executeBatchInsert(batch); // Huge throughput boost vs 50 single inserts!
        return batch.size();
    }
}`,
    rubric: [
      'Covers put() throttling, timed offer() load shedding (429/503), durable spill, and drainTo() batching',
    ],
  }),
  q({
    questionId: 'CON-ABQ-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A consumer thread is blocked inside take() because the queue is empty. How would you gracefully shut down the consumer?',
    hint: 'Know **both** classic clean patterns: **(1) `POISON_PILL` sentinel** (drains **all queued items first**, then exits!) and **(2) `volatile running = false` + `consumer.interrupt()`** (exits **immediately** when interrupted inside `take()`!)!',
    mentalModel:
      'If a consumer is parked inside `queue.take()`, simply flipping a `volatile boolean running = false` **will NOT wake it up** — it stays stuck in `take()` forever! You have two reliable shutdown patterns:\n1. **Poison Pill (when you MUST drain remaining queued tasks first):** Enqueue one special sentinel object per consumer. Each consumer processes every real task ahead of it, sees `POISON_PILL`, and breaks out cleanly.\n2. **Interrupt + flag (when you want immediate stop):** Set `running = false` **and** call `consumerThread.interrupt()`. `take()` immediately wakes with `InterruptedException`, restores the flag, and exits (or finishes draining with `poll()` first if desired).',
    answerMarkdown: [
      '- Setting a boolean flag alone **does NOT** wake a thread blocked inside `take()`.',
      '- **Approach 1 — Poison Pill:** Push one sentinel object per consumer after producers stop → **guarantees zero queued items are dropped**.',
      '- **Approach 2 — `interrupt()` + `running` flag:** Immediately wakes `take()` with `InterruptedException` → fast exit (optionally drain remaining items via `poll()`).',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class GracefulConsumerShutdownDemo {
    private static final String POISON_PILL = "__SHUTDOWN__";

    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> queue = new ArrayBlockingQueue<>(10);
        queue.put("Order-1");
        queue.put("Order-2");

        // Pattern A: Poison Pill (drains Order-1 & Order-2 first, THEN exits!)
        Thread drainConsumer = new Thread(() -> {
            try {
                while (true) {
                    String item = queue.take();
                    if (POISON_PILL.equals(item)) { // Identity/equals check!
                        System.out.println("[DrainConsumer] Saw POISON_PILL -> exiting cleanly");
                        break;
                    }
                    System.out.println("[DrainConsumer] Processed " + item);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        drainConsumer.start();
        queue.put(POISON_PILL);
        drainConsumer.join();

        // Pattern B: Interrupt wake-up (exits immediately even when queue stays empty!)
        Thread idleConsumer = new Thread(() -> {
            while (!Thread.currentThread().isInterrupted()) {
                try {
                    String item = queue.take(); // Blocked here on empty queue!
                    System.out.println("[IdleConsumer] Processed " + item);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt(); // Restore flag & exit loop!
                    System.out.println("[IdleConsumer] Interrupted inside take() -> exiting!");
                    break;
                }
            }
        });
        idleConsumer.start();
        Thread.sleep(100);
        idleConsumer.interrupt(); // Wakes consumer immediately from take()!
        idleConsumer.join();
    }
}
/*
Expected Output:
[DrainConsumer] Processed Order-1
[DrainConsumer] Processed Order-2
[DrainConsumer] Saw POISON_PILL -> exiting cleanly
[IdleConsumer] Interrupted inside take() -> exiting!
*/`,
    rubric: [
      'Notes boolean flag alone does not wake take()',
      'Shows Poison Pill pattern (drains remaining items)',
      'Shows interrupt() wake-up with interrupt flag restoration',
    ],
  }),
  q({
    questionId: 'CON-ABQ-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to process tasks in FIFO order while limiting the number of pending tasks to 100. How would you design this using ArrayBlockingQueue?',
    hint: 'Pass **`new ArrayBlockingQueue<>(100)`** directly into a **`ThreadPoolExecutor`** with an explicit **`RejectedExecutionHandler`** (like `CallerRunsPolicy` or `AbortPolicy`) — giving you **strict FIFO task order** and a **hard cap of 100 pending tasks**!',
    mentalModel:
      '`ArrayBlockingQueue` is **strictly FIFO** by design (head = element waiting longest, tail = newest element), and passing `100` enforces a hard upper bound of **100 pending tasks**. Wire it straight into `ThreadPoolExecutor` with a custom `ThreadFactory` and explicit `RejectedExecutionHandler` — never rely on `Executors.newFixedThreadPool()`, which sneaks in an unbounded `LinkedBlockingQueue`!',
    answerMarkdown: [
      '- Create **`new ArrayBlockingQueue<>(100)`** (guaranteed FIFO ordering + hard cap of 100 pending tasks).',
      '- Pass it to **`ThreadPoolExecutor`** with explicit `corePoolSize`, `maximumPoolSize`, `keepAliveTime`, custom `ThreadFactory`, and `RejectedExecutionHandler`.',
      '- Note: Queue capacity bounds **pending** tasks; total in-flight = `maximumPoolSize + 100`.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class FifoBoundedTaskExecutor {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger counter = new AtomicInteger(1);
        BlockingQueue<Runnable> pendingTasks = new ArrayBlockingQueue<>(100); // FIFO, max 100!

        ThreadPoolExecutor executor = new ThreadPoolExecutor(
            4,                                          // core threads
            8,                                          // max burst threads
            60, TimeUnit.SECONDS,
            pendingTasks,                               // Hard FIFO cap of 100 queued tasks
            r -> new Thread(r, "fifo-worker-" + counter.getAndIncrement()),
            new ThreadPoolExecutor.CallerRunsPolicy()   // Backpressure when 8 active + 100 queued
        );

        for (int i = 1; i <= 10; i++) {
            int taskId = i;
            executor.execute(() ->
                System.out.println(Thread.currentThread().getName() + " ran task #" + taskId));
        }

        executor.shutdown();
        executor.awaitTermination(5, TimeUnit.SECONDS);
    }
}`,
    rubric: [
      'Uses new ArrayBlockingQueue<>(100) for FIFO + bounded pending count',
      'Wires into ThreadPoolExecutor with explicit rejection policy',
      'Notes total in-flight capacity = maxPoolSize + 100',
    ],
  }),
  q({
    questionId: 'CON-ABQ-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application experiences reduced throughput after enabling the fairness option in ArrayBlockingQueue. Why might this happen?',
    hint: 'Enabling `fair = true` **disables barging** on the internal `ReentrantLock` — forcing **constant OS thread parking/unparking, context switches, and CPU cache misses** instead of letting an already-running thread grab the lock!',
    mentalModel:
      'In unfair mode (`false`), when a lock frees up, a thread **already running on a CPU core** can barge in immediately — keeping L1/L2 CPU caches hot and avoiding a kernel context switch (~microseconds saved *every single operation*!). With **`fair = true`**, that hot thread gets forced to sleep at the back of the FIFO queue while the OS wakes up a cold, parked thread from memory. Under high contention, throughput can drop dramatically (sometimes 2×–10×!). **Rule of thumb:** Leave `fair = false` by default and only enable `fair = true` when you have **measured starvation** or strict SLA ordering requirements.',
    answerMarkdown: [
      '- **No barging:** An already-running thread cannot immediately acquire the lock — it must park at the tail of the FIFO queue.',
      '- **Heavy context switching:** Kernel must repeatedly suspend and wake parked threads (`LockSupport.park/unpark`).',
      '- **Cold CPU caches:** Switching cores loses L1/L2 cache locality on `items[]` and metadata.',
      '- **Recommendation:** Keep `fair = false` unless **starvation** is actually observed and measured.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class FairnessThroughputComparison {
    static long runOps(ArrayBlockingQueue<Integer> queue, int ops) throws InterruptedException {
        long start = System.nanoTime();
        Thread producer = new Thread(() -> {
            try {
                for (int i = 0; i < ops; i++) queue.put(i);
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        Thread consumer = new Thread(() -> {
            try {
                for (int i = 0; i < ops; i++) queue.take();
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        producer.start(); consumer.start();
        producer.join(); consumer.join();
        return TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
    }

    public static void main(String[] args) throws InterruptedException {
        int ops = 200_000;
        long unfairMs = runOps(new ArrayBlockingQueue<>(64, false), ops);
        long fairMs   = runOps(new ArrayBlockingQueue<>(64, true), ops);
        System.out.printf("200k ops -> unfair=%dms | fair=%dms%n", unfairMs, fairMs);
        // Typical result: unfair is noticeably faster than fair due to fewer context switches!
    }
}`,
    rubric: [
      'Explains disabled barging, increased OS context switches, and cache misses',
      'Recommends default unfair unless starvation is measured',
    ],
  }),
  q({
    questionId: 'CON-ABQ-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Multiple producers are competing to insert tasks into a full queue. How would you prevent indefinite blocking and handle insertion timeouts?',
    hint: 'Replace **`put()`** with **timed `offer(task, timeout, TimeUnit.MILLISECONDS)`** — handle `false` explicitly (metric + HTTP `429`/`503` + retry/DLQ) and restore the interrupt flag in `catch (InterruptedException)`!',
    mentalModel:
      'Never call unbounded **`put()`** on a request-handling thread when a downstream consumer could stall — one slow DB turns into 100% hung producers! Switch to **`queue.offer(task, 200, TimeUnit.MILLISECONDS)`**:\n- Returns **`true`**: queued safely within SLA.\n- Returns **`false`**: queue stayed full past 200ms → **increment drop/reject metric**, log context (`queue.size()`), and **fail fast (HTTP 429/503)** or push to a **fallback/DLQ**!\n- Throws **`InterruptedException`**: restore flag (`Thread.currentThread().interrupt()`) and abort cleanly.',
    answerMarkdown: [
      '- Replace `queue.put(task)` with **`queue.offer(task, timeout, unit)`**.',
      '- When `offer()` returns **`false`**: increment monitoring metric, log queue depth, and either return **HTTP `429`/`503`**, retry with jittered backoff, or write to a **DLQ**.',
      '- Always handle **`InterruptedException`** by restoring the interrupt flag.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

public class TimedProducerSubmission {
    private final BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);
    private final AtomicLong timeouts = new AtomicLong();

    public void submitWithTimeout(String task, long timeoutMs) {
        try {
            boolean accepted = queue.offer(task, timeoutMs, TimeUnit.MILLISECONDS);
            if (!accepted) {
                long count = timeouts.incrementAndGet();
                System.err.printf("Timeout #%d offering '%s' (size=%d, rem=%d) -> fallback/429%n",
                    count, task, queue.size(), queue.remainingCapacity());
                // Fallback options: retry with backoff, persist to Kafka/DLQ, or return 503
            } else {
                System.out.println("Accepted: " + task);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // Preserve interrupt status!
            System.err.println("Producer interrupted while waiting to enqueue: " + task);
        }
    }

    public static void main(String[] args) {
        TimedProducerSubmission svc = new TimedProducerSubmission();
        svc.submitWithTimeout("T1", 100); // Accepted
        svc.submitWithTimeout("T2", 100); // Accepted (now full!)
        svc.submitWithTimeout("T3", 100); // Waits ~100ms -> Timeout #1!
    }
}
/*
Expected Output:
Accepted: T1
Accepted: T2
Timeout #1 offering 'T3' (size=2, rem=0) -> fallback/429
*/`,
    rubric: [
      'Uses offer(task, timeout, unit) instead of put()',
      'Handles false return explicitly (metric, 429/503, retry/DLQ)',
      'Restores interrupt flag in catch block',
    ],
  }),
  q({
    questionId: 'CON-ABQ-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application needs to process high volumes of tasks with predictable memory usage. How would you decide whether ArrayBlockingQueue is suitable compared with an unbounded queue?',
    hint: '**Never pick an unbounded queue for production high-volume traffic** — one consumer slowdown turns into **`OutOfMemoryError`**! Choose **`ArrayBlockingQueue(cap)`** for **fixed memory + zero GC node churn**, OR **bounded `LinkedBlockingQueue(cap)`** if single-lock contention limits throughput!',
    mentalModel:
      'Think through **3 concrete questions** in the interview:\n1. **Can you tolerate `OutOfMemoryError` if consumers slow down?** **No!** So an **unbounded queue** (`new LinkedBlockingQueue<>()`) is ruled out immediately — under sustained overload, memory grows linearly until the JVM crashes!\n2. **Is predictable, low-GC memory critical?** **`ArrayBlockingQueue(cap)`** pre-allocates `Object[cap]` once → **zero `Node` allocation**, exact memory ceiling = `cap × avgTaskSize`, and rock-solid GC pauses!\n3. **What if single-lock contention shows up in profiling?** Switch to **bounded `LinkedBlockingQueue(cap)`** (2 locks: `putLock` + `takeLock`), keeping the hard bound while allowing parallel put+take — and benchmark with real load!',
    answerMarkdown: [
      '- **Rule out unbounded queues** (`LinkedBlockingQueue()` no-arg) for high-volume production services — sustained spikes cause **`OutOfMemoryError`** and terrible tail latency.',
      '- **Pick `ArrayBlockingQueue(capacity)`** when you need a **hard memory ceiling**, **zero per-element `Node` GC churn**, CPU cache locality, or optional fairness.',
      '- **Pick bounded `LinkedBlockingQueue(capacity)`** if profiling reveals single-lock contention between producers and consumers.',
      '- **Size capacity** based on `acceptableQueueWaitMs × targetThroughput` and available JVM heap.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class QueueSizingDecisionDemo {
    public static void main(String[] args) {
        // Capacity sizing formula example:
        // Target throughput = 1,000 tasks/sec
        // Max acceptable queue wait = 0.5 sec (500ms)
        // => Bound capacity = 1,000 * 0.5 = 500 tasks (NOT Integer.MAX_VALUE!)
        int maxQueueCapacity = 500;

        // Predictable upfront RAM, zero Node GC churn:
        BlockingQueue<byte[]> abq = new ArrayBlockingQueue<>(maxQueueCapacity);

        // If profiling shows single-lock contention between many producers & consumers:
        BlockingQueue<byte[]> boundedLbq = new LinkedBlockingQueue<>(maxQueueCapacity);

        // Memory ceiling check (if each task payload is ~2 KB):
        long maxPayloadBytes = maxQueueCapacity * 2_048L; // ~1 MB predictable ceiling!
        System.out.printf("Bounded at %d tasks -> ~%.2f MB max payload RAM (vs UNBOUNDED OOM!)%n",
            maxQueueCapacity, maxPayloadBytes / (1024.0 * 1024.0));
        System.out.println("ABQ cap=" + abq.remainingCapacity()
            + ", boundedLBQ cap=" + boundedLbq.remainingCapacity());
    }
}
/*
Expected Output:
Bounded at 500 tasks -> ~0.98 MB max payload RAM (vs UNBOUNDED OOM!)
ABQ cap=500, boundedLBQ cap=500
*/`,
    rubric: [
      'Rules out unbounded queue due to OOM and tail-latency risk',
      'Explains ArrayBlockingQueue fixed RAM + zero Node GC churn',
      'Mentions bounded LinkedBlockingQueue if single-lock contention appears',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-ABQ-021',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when you call add(element) on a full ArrayBlockingQueue?',
    hint: 'Compare `add()`, `offer()`, and `put()` when full!',
    mentalModel:
      'Unlike `offer()` (returns `false`) and `put()` (blocks), **`add()` throws `IllegalStateException("Queue full")`** immediately!',
    answerMarkdown: '`add()` throws **`IllegalStateException`** immediately when the queue is full.',
    codeSnippet: `// Comparing all 3 insert methods when queue is FULL (capacity = 1):
BlockingQueue<String> q = new ArrayBlockingQueue<>(1);
q.add("A"); // OK (1/1 — queue is now FULL!)

// 1. add(): fails LOUDLY -> throws IllegalStateException immediately!
try {
    q.add("B");
} catch (IllegalStateException ex) {
    System.out.println("add() threw: " + ex.getMessage()); // "Queue full"
}

// 2. offer(): fails GRACEFULLY -> returns false immediately (non-blocking)
System.out.println("offer() returned: " + q.offer("B")); // false

// 3. put(): blocks indefinitely until a consumer calls take()/poll()
// q.put("B"); // Parks in WAITING state!`,
    options: [
      { id: 'A', text: 'Blocks until space becomes available' },
      { id: 'B', text: 'Returns false silently' },
      { id: 'C', text: 'Throws IllegalStateException' },
      { id: 'D', text: 'Evicts the oldest element and inserts the new one' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows add() throws IllegalStateException when full'],
    tags: ['Concurrency', 'BlockingQueue', 'MCQ'],
  }),
  q({
    questionId: 'CON-ABQ-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does ArrayBlockingQueue use TWO Condition objects (notEmpty and notFull) on its single ReentrantLock?',
    hint: 'What problem did single-wait-set `notify()`/`notifyAll()` have?',
    mentalModel:
      'Separating **`notEmpty`** (consumers) and **`notFull`** (producers) lets `put()` wake **only a consumer** (`notEmpty.signal()`) and `take()` wake **only a producer** (`notFull.signal()`) — preventing wasted wakeups and missed-signal deadlocks!',
    answerMarkdown: 'So `put()` can wake **only a waiting consumer** (`notEmpty.signal()`) and `take()` can wake **only a waiting producer** (`notFull.signal()`).',
    codeSnippet: `// Inside JDK ArrayBlockingQueue (1 shared ReentrantLock, 2 separate Conditions):
final ReentrantLock lock = new ReentrantLock(fair);
private final Condition notEmpty = lock.newCondition(); // Consumers sleep here!
private final Condition notFull  = lock.newCondition(); // Producers sleep here!

// In enqueue(x) [called by put()]:
//   items[putIndex] = x;
//   count++;
//   notEmpty.signal(); // Wakes EXACTLY 1 waiting CONSUMER (never wakes another producer!)

// In dequeue() [called by take()]:
//   E x = (E) items[takeIndex];
//   items[takeIndex] = null;
//   count--;
//   notFull.signal();  // Wakes EXACTLY 1 waiting PRODUCER (never wakes another consumer!)`,
    options: [
      { id: 'A', text: 'To allow two threads to mutate the array simultaneously without locking' },
      { id: 'B', text: 'To wake only the opposite role (producer wakes consumer, consumer wakes producer)' },
      { id: 'C', text: 'To allow null elements to be stored separately' },
      { id: 'D', text: 'To resize the internal array automatically when full' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands targeted signaling with two Condition queues'],
    tags: ['Concurrency', 'ArrayBlockingQueue', 'MCQ'],
  }),
  q({
    questionId: 'CON-ABQ-023',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call queue.put(null) on an ArrayBlockingQueue?',
    hint: 'Why would `null` break `poll()` and `peek()`?',
    mentalModel:
      'Every `BlockingQueue` rejects `null` immediately with **`NullPointerException`** because `poll()` and `peek()` return `null` to signify an empty queue.',
    answerMarkdown: 'It immediately throws **`NullPointerException`**.',
    codeSnippet: `// ALL BlockingQueue implementations forbid null elements!
BlockingQueue<String> q = new ArrayBlockingQueue<>(5);

// Why? Because poll() / peek() return null to mean "queue is EMPTY (or timed out)"!
try {
    q.put(null); // Immediately throws java.lang.NullPointerException!
} catch (NullPointerException ex) {
    System.out.println("put(null) rejected with NullPointerException!");
}

// Workaround when "absence" is a valid value: wrap in Optional<T>
BlockingQueue<Optional<String>> safe = new ArrayBlockingQueue<>(5);
safe.put(Optional.empty());
System.out.println("1st poll: " + safe.poll()); // Optional.empty (NOT an empty queue!)
System.out.println("2nd poll: " + safe.poll()); // null (queue is truly EMPTY!)`,
    options: [
      { id: 'A', text: 'Stores null at the tail normally' },
      { id: 'B', text: 'Silently ignores the call and returns' },
      { id: 'C', text: 'Throws NullPointerException' },
      { id: 'D', text: 'Blocks indefinitely until a non-null element is inserted' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows BlockingQueue forbids null elements'],
    tags: ['Concurrency', 'ArrayBlockingQueue', 'MCQ'],
  }),
  q({
    questionId: 'CON-ABQ-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement accurately compares ArrayBlockingQueue and LinkedBlockingQueue locking?',
    hint: 'How many `ReentrantLock` instances does each class use?',
    mentalModel:
      '**`ArrayBlockingQueue`** uses **1 `ReentrantLock`** shared by both `put` and `take`. **`LinkedBlockingQueue`** uses **2 separate locks** (`putLock` and `takeLock`) so producers and consumers can operate concurrently!',
    answerMarkdown: '`ArrayBlockingQueue` uses **1 lock**; `LinkedBlockingQueue` uses **2 separate locks** (`putLock` and `takeLock`).',
    codeSnippet: `// 1. ArrayBlockingQueue: 1 SINGLE ReentrantLock shared by put() AND take()
//    -> Producer and consumer CANNOT mutate the queue at the same instant
//    -> Pre-allocated circular Object[] (zero Node GC churn), supports fair=true
//    final ReentrantLock lock;

// 2. LinkedBlockingQueue: 2 SEPARATE ReentrantLocks (putLock + takeLock)
//    -> Producer (tail) and consumer (head) CAN run IN PARALLEL on different cores!
//    -> AtomicInteger count bridges both locks safely
//    private final ReentrantLock takeLock = new ReentrantLock();
//    private final ReentrantLock putLock  = new ReentrantLock();
//    private final AtomicInteger count    = new AtomicInteger();

// Always pass an explicit capacity to LinkedBlockingQueue<> to avoid OOM!`,
    options: [
      { id: 'A', text: 'ArrayBlockingQueue uses 2 locks; LinkedBlockingQueue uses 1 lock' },
      { id: 'B', text: 'ArrayBlockingQueue uses 1 lock; LinkedBlockingQueue uses 2 locks (putLock & takeLock)' },
      { id: 'C', text: 'Both are completely lock-free using CAS' },
      { id: 'D', text: 'Both use synchronized methods on `this`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows 1-lock vs 2-lock design'],
    tags: ['Concurrency', 'ArrayBlockingQueue', 'LinkedBlockingQueue', 'MCQ'],
  }),
];
