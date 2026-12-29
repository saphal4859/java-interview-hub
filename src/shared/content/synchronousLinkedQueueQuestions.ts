import type { Question } from '../types.js';

const TS = '2026-12-29T18:40:00.000Z';
const BATCH = 'CON-SLB-24';
const CONCEPT = 'concurrency.concurrent-queues-collections.synchronousqueue-and-linkedblockingqueue';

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
    tags: ['Concurrency', 'SynchronousQueue', 'LinkedBlockingQueue', 'BlockingQueue'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SYNCHRONOUS_LINKED_QUEUE_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-SLB-001',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is SynchronousQueue in Java, and how does it work internally?',
    hint: 'A **zero-capacity direct-handoff `BlockingQueue`**! No internal storage at all — every **`put()` must pair directly with a `take()`** via a lock-free **dual data structure** (`TransferStack` LIFO for unfair / `TransferQueue` FIFO for fair)!',
    mentalModel:
      'Think of **`SynchronousQueue`** as a **baton pass in a relay race** — there is NO table to set the baton down on! A runner holding the baton (`put()`) must wait until another runner physically reaches out to grab it (`take()`), and vice versa.\n\n**Internals that impress interviewers:** It uses **zero locks** — instead, it uses a **lock-free CAS-based `Transferer<E>`**:\n- **Non-fair (default, `fair = false`):** Uses a **LIFO `TransferStack`** (like a stack — wakes the *most recently parked* thread whose CPU cache is still warm!).\n- **Fair (`fair = true`):** Uses a **FIFO `TransferQueue`** (first waiting thread gets paired first, preventing starvation!).\n- It is the exact queue powering **`Executors.newCachedThreadPool()`**!',
    answerMarkdown: [
      '- **`SynchronousQueue<E>`** is a **zero-capacity `BlockingQueue`** performing **direct thread-to-thread handoff** (no buffering).',
      '- **Internals:** Built on a **lock-free CAS dual data structure (`Transferer<E>`)**:',
      '  - **Unfair (default):** `TransferStack` (LIFO — higher throughput, better cache locality).',
      '  - **Fair (`true`):** `TransferQueue` (FIFO — prevents starvation).',
      '- `size()` is **always `0`**, `isEmpty()` is **always `true`**, `peek()` is **always `null`**, `remainingCapacity()` is **always `0`**.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class SynchronousQueueIntroDemo {
    public static void main(String[] args) throws InterruptedException {
        // Zero capacity! Every put() MUST meet a waiting take() directly.
        SynchronousQueue<String> handoff = new SynchronousQueue<>(false); // LIFO TransferStack

        System.out.println("size=" + handoff.size()
            + ", isEmpty=" + handoff.isEmpty()
            + ", remainingCapacity=" + handoff.remainingCapacity()); // Always 0, true, 0!

        Thread producer = new Thread(() -> {
            try {
                System.out.println("[Producer] Offering baton (blocks until Consumer calls take)...");
                handoff.put("Relay-Baton-1");
                System.out.println("[Producer] Handoff complete!");
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "producer");

        Thread consumer = new Thread(() -> {
            try {
                Thread.sleep(200); // Producer waits during this entire 200ms!
                System.out.println("[Consumer] Calling take() to receive baton...");
                String item = handoff.take();
                System.out.println("[Consumer] Received directly: " + item);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "consumer");

        producer.start();
        consumer.start();
        producer.join();
        consumer.join();
    }
}
/*
Expected Output:
size=0, isEmpty=true, remainingCapacity=0
[Producer] Offering baton (blocks until Consumer calls take)...
   ... ~200ms pause while producer waits for consumer ...
[Consumer] Calling take() to receive baton...
[Consumer] Received directly: Relay-Baton-1
[Producer] Handoff complete!
*/`,
    rubric: [
      'Defines zero-capacity direct handoff queue',
      'Names TransferStack (LIFO/unfair) and TransferQueue (FIFO/fair) lock-free internals',
      'Mentions size()==0 and newCachedThreadPool() usage',
    ],
  }),
  q({
    questionId: 'CON-SLB-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why does SynchronousQueue have no internal capacity to store elements?',
    hint: 'By design, it **eliminates buffering delay and hidden heap growth** — forcing **instant rendezvous** so producers know *immediately* whether a consumer is actually ready to process the task right now!',
    mentalModel:
      'Because its whole purpose is **rendezvous, NOT buffering**! If you put items into a queue, you hide backpressure: a producer thinks *"Great, accepted!"* even though nobody is free to work on it yet, and latency silently piles up in memory. With **`SynchronousQueue`**, `offer(task)` succeeds **if and only if** an idle consumer thread is **literally waiting at `take()` right this instant**! That’s exactly why **`ThreadPoolExecutor`** uses `SynchronousQueue` when you want to **spawn a new worker thread immediately** instead of letting tasks sit in a queue.',
    answerMarkdown: [
      '- **Design goal:** Direct **producer-to-consumer rendezvous** with **zero buffering latency** and **zero queued memory**.',
      '- **Immediate backpressure signal:** `offer()` returns `false` unless a consumer is waiting right now.',
      '- **Thread pool synergy:** Forces `ThreadPoolExecutor` to scale up to `maximumPoolSize` immediately instead of queueing tasks.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ZeroCapacityBehaviorDemo {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> syncQ = new SynchronousQueue<>();

        // Case 1: NO consumer is waiting -> offer() returns FALSE immediately!
        boolean acceptedWithoutConsumer = syncQ.offer("Task-A");
        System.out.println("offer() with no consumer: " + acceptedWithoutConsumer); // false!

        // Case 2: Consumer IS waiting -> offer() succeeds IMMEDIATELY via direct handoff!
        Thread consumer = new Thread(() -> {
            try {
                System.out.println("[Consumer] Waiting in take()...");
                System.out.println("[Consumer] Got: " + syncQ.take());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        consumer.start();
        Thread.sleep(100); // Ensure consumer is already parked inside take()

        boolean acceptedWithConsumer = syncQ.offer("Task-B");
        System.out.println("offer() with waiting consumer: " + acceptedWithConsumer); // true!
        consumer.join();
    }
}
/*
Expected Output:
offer() with no consumer: false
[Consumer] Waiting in take()...
offer() with waiting consumer: true
[Consumer] Got: Task-B
*/`,
    rubric: [
      'Explains zero-buffer rendezvous design and immediate backpressure',
      'Shows offer() returns false without a waiting consumer and true with one',
    ],
  }),
  q({
    questionId: 'CON-SLB-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does a producer thread behave when calling put() on a SynchronousQueue?',
    hint: 'It **blocks in `WAITING`** until **another thread calls `take()` or `poll()`** to receive that exact element — **even if the queue "looks empty"** (`size() == 0`)!',
    mentalModel:
      'Think of `put()` on `SynchronousQueue` like **handing someone a hot pizza box**:\n- **If a consumer is ALREADY waiting** at `take()` / `poll()`: the handoff happens **instantly** (zero blocking!) and both threads continue.\n- **If NO consumer is waiting**: the producer **parks inside `put()`** (`LockSupport.park()` in `TransferStack`/`TransferQueue`) until a consumer arrives and physically takes the element — **or** until the producer is interrupted (`InterruptedException`)!',
    answerMarkdown: [
      '- **Consumer already waiting:** Transfers the element **immediately** without blocking.',
      '- **No consumer waiting:** Producer **parks (`WAITING` state)** inside the transfer stack/queue until a consumer calls `take()` or `poll()` (or until interrupted with `InterruptedException`).',
      '- Note: `add()` throws `IllegalStateException("Queue full")` if no consumer is waiting right now.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ProducerPutBehaviorDemo {
    public static void main(String[] args) throws InterruptedException {
        SynchronousQueue<String> queue = new SynchronousQueue<>();

        Thread producer = new Thread(() -> {
            try {
                System.out.println("[Producer] Calling put('MSG-1') — no consumer yet!");
                queue.put("MSG-1"); // Parks here in WAITING until take()/poll() runs!
                System.out.println("[Producer] Returned from put('MSG-1') AFTER handoff!");
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                System.out.println("[Producer] Interrupted before handoff!");
            }
        }, "producer-1");

        producer.start();
        Thread.sleep(100);
        System.out.println("[Main] Producer thread state: " + producer.getState()); // WAITING
        System.out.println("[Main] Queue size still reports: " + queue.size());     // 0!

        // Consumer finally arrives -> unblocks producer immediately!
        String msg = queue.take();
        System.out.println("[Main] Consumer received: " + msg);
        producer.join();
    }
}
/*
Expected Output:
[Producer] Calling put('MSG-1') — no consumer yet!
[Main] Producer thread state: WAITING
[Main] Queue size still reports: 0
[Main] Consumer received: MSG-1
[Producer] Returned from put('MSG-1') AFTER handoff!
*/`,
    rubric: [
      'States producer blocks until take()/poll() when no consumer is waiting',
      'Notes immediate handoff when consumer is already waiting',
    ],
  }),
  q({
    questionId: 'CON-SLB-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does a consumer thread behave when calling take() on a SynchronousQueue?',
    hint: 'Exact mirror of `put()`! If a producer is already waiting at `put()`/`offer()`, the consumer **receives the element immediately**; otherwise it **parks in `WAITING`** until a producer arrives (or throws `InterruptedException`)!',
    mentalModel:
      'Think of waiting at the pickup window:\n- **If a producer is ALREADY parked in `put()` (or timed `offer()`):** The consumer matches with that producer node in `TransferStack`/`TransferQueue`, grabs the item, **unparks the producer**, and returns immediately!\n- **If NO producer is waiting:** The consumer **registers a request node and parks (`WAITING`)** until a producer calls `put()`/`offer()`, or until the consumer is interrupted (`InterruptedException`).',
    answerMarkdown: [
      '- **Producer already waiting:** Matches directly, takes the element, unparks the producer, and returns immediately.',
      '- **No producer waiting:** Parks in **`WAITING`** state until a producer arrives (or throws `InterruptedException`).',
      '- Use **`poll(timeout, unit)`** if the consumer must not wait indefinitely.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ConsumerTakeBehaviorDemo {
    public static void main(String[] args) throws InterruptedException {
        SynchronousQueue<String> queue = new SynchronousQueue<>();

        Thread consumer = new Thread(() -> {
            try {
                System.out.println("[Consumer] Calling take() — no producer yet!");
                String item = queue.take(); // Parks in WAITING until producer offers!
                System.out.println("[Consumer] Received: " + item);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                System.out.println("[Consumer] Interrupted while waiting!");
            }
        }, "consumer-1");

        consumer.start();
        Thread.sleep(100);
        System.out.println("[Main] Consumer thread state: " + consumer.getState()); // WAITING

        // Producer calls offer() with waiting consumer -> succeeds immediately!
        boolean delivered = queue.offer("Direct-Payload");
        System.out.println("[Main] offer() delivered immediately? " + delivered); // true
        consumer.join();
    }
}
/*
Expected Output:
[Consumer] Calling take() — no producer yet!
[Main] Consumer thread state: WAITING
[Main] offer() delivered immediately? true
[Consumer] Received: Direct-Payload
*/`,
    rubric: [
      'States consumer blocks when no producer is waiting and receives immediately when one is waiting',
      'Mentions poll(timeout, unit) and InterruptedException',
    ],
  }),
  q({
    questionId: 'CON-SLB-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between fair and non-fair modes in SynchronousQueue?',
    hint: '**Non-fair (`false`, default)** uses a **LIFO `TransferStack`** (wakes most recent waiter for warm CPU cache = **max throughput**). **Fair (`true`)** uses a **FIFO `TransferQueue`** (oldest waiter served first = **zero starvation**)!',
    mentalModel:
      'Both modes are **100% lock-free** (pure CAS!) — they simply pick a different data structure for parked threads:\n- **Non-fair (`new SynchronousQueue<>()` / `false`, default):** **`TransferStack` (LIFO)**. The **last** thread to park is the **first** one paired and woken up — maximizing throughput because that thread’s CPU L1/L2 cache is still warm! Downside: earlier waiters can **starve** under heavy load.\n- **Fair (`new SynchronousQueue<>(true)`):** **`TransferQueue` (FIFO)**. Serves waiting producers and consumers strictly in **first-come, first-served arrival order** — preventing starvation at slightly lower peak throughput.',
    answerMarkdown: [
      '| Mode | Internal Structure | Ordering | Throughput | Starvation Risk |',
      '| --- | --- | --- | --- | --- |',
      '| **Non-fair (`false`, default)** | **`TransferStack`** | **LIFO** (newest waiter first) | **Higher** (warm CPU cache) | Possible |',
      '| **Fair (`true`)** | **`TransferQueue`** | **FIFO** (oldest waiter first) | Slightly lower | **Prevented** |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class SyncQueueFairnessDemo {
    static void testOrder(String label, boolean fair) throws InterruptedException {
        SynchronousQueue<String> q = new SynchronousQueue<>(fair);
        System.out.println("=== " + label + " (fair=" + fair + ") ===");

        // Park 3 producers in order: P1, P2, P3
        for (int i = 1; i <= 3; i++) {
            String name = "P" + i;
            new Thread(() -> {
                try { q.put(name); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }, name).start();
            Thread.sleep(25); // Guarantee arrival order P1 -> P2 -> P3
        }

        // Now take 3 items and observe which producer gets served first!
        System.out.println("  1st received: " + q.take());
        System.out.println("  2nd received: " + q.take());
        System.out.println("  3rd received: " + q.take());
    }

    public static void main(String[] args) throws InterruptedException {
        testOrder("LIFO TransferStack", false); // Typically P3 -> P2 -> P1
        testOrder("FIFO TransferQueue", true);  // Strictly P1 -> P2 -> P3
    }
}
/*
Expected Output:
=== LIFO TransferStack (fair=false) ===
  1st received: P3
  2nd received: P2
  3rd received: P1
=== FIFO TransferQueue (fair=true) ===
  1st received: P1
  2nd received: P2
  3rd received: P3
*/`,
    rubric: [
      'Names TransferStack (LIFO/unfair) vs TransferQueue (FIFO/fair)',
      'Contrasts cache-locality throughput vs anti-starvation guarantee',
    ],
  }),
  q({
    questionId: 'CON-SLB-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is LinkedBlockingQueue, and how is it implemented internally?',
    hint: 'A **FIFO singly linked-node queue** (`Node<E> head`, `Node<E> last`) with **optional capacity bound** (default `Integer.MAX_VALUE`!), **`AtomicInteger count`**, and **TWO separate `ReentrantLock`s (`putLock` + `takeLock`)**!',
    mentalModel:
      'Think of `LinkedBlockingQueue` as a **two-door assembly line**:\n- **Back door (`putLock` + `notFull`):** Producers append new `Node<E>` objects at `last`.\n- **Front door (`takeLock` + `notEmpty`):** Consumers pop from the dummy sentinel `head` node.\n- **Shared bridge (`AtomicInteger count`):** Connects both doors atomically without needing both locks at once!\n\nBecause producers and consumers touch **different ends** of the linked list (`last` vs `head`), using two separate locks allows **one producer AND one consumer to run simultaneously inside the queue** — giving higher throughput than single-lock `ArrayBlockingQueue` under heavy concurrency!',
    answerMarkdown: [
      '- **Data structure:** Singly linked list with a dummy `head` node and tail pointer `last`.',
      '- **Two-lock design:** `putLock` (with `Condition notFull`) guards `last`/enqueues; `takeLock` (with `Condition notEmpty`) guards `head`/dequeues.',
      '- **Element count:** Tracked by **`AtomicInteger count`** (updated atomically outside needing both locks).',
      '- **Capacity:** Optionally bounded (`new LinkedBlockingQueue<>(cap)`); default no-arg constructor sets `Integer.MAX_VALUE`.',
      '- **Nulls:** Strictly forbidden (`NullPointerException`).',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class LinkedBlockingQueueInternalsDemo {
    public static void main(String[] args) throws InterruptedException {
        // ALWAYS pass an explicit capacity in production (avoid Integer.MAX_VALUE default!)
        LinkedBlockingQueue<String> lbq = new LinkedBlockingQueue<>(100);
        AtomicInteger produced = new AtomicInteger();
        AtomicInteger consumed = new AtomicInteger();

        // Producer acquires ONLY putLock; Consumer acquires ONLY takeLock!
        // They can enqueue and dequeue in PARALLEL on different CPU cores!
        Thread producer = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) {
                    lbq.put("Item-" + i);
                    produced.incrementAndGet();
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });

        Thread consumer = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) {
                    String item = lbq.take();
                    consumed.incrementAndGet();
                    System.out.println("Consumed: " + item);
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });

        producer.start(); consumer.start();
        producer.join(); consumer.join();
        System.out.printf("Done: produced=%d, consumed=%d, remaining=%d%n",
            produced.get(), consumed.get(), lbq.size());
    }
}
/*
Expected Output:
Consumed: Item-1
Consumed: Item-2
Consumed: Item-3
Consumed: Item-4
Consumed: Item-5
Done: produced=5, consumed=5, remaining=0
*/`,
    rubric: [
      'Identifies singly linked list with dummy head and tail last',
      'Identifies two locks (putLock, takeLock) + AtomicInteger count',
      'Warns about Integer.MAX_VALUE default capacity',
    ],
  }),
  q({
    questionId: 'CON-SLB-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between bounded and unbounded LinkedBlockingQueue?',
    hint: '**Bounded (`new LinkedBlockingQueue<>(cap)`)** caps size at `cap` (blocks/rejects when full, **OOM-safe**). **Unbounded (`new LinkedBlockingQueue<>()`)** defaults to **`Integer.MAX_VALUE` (~2.14 billion)** — practically infinite, **never triggers `put()` backpressure**, and risks **`OutOfMemoryError`**!',
    mentalModel:
      'Think of a warehouse:\n- **Bounded (`new LinkedBlockingQueue<>(500)`):** Has a hard fire-code limit of **500 pallets**. When pallet #501 arrives, `put()` blocks (or `offer()` returns `false`), protecting your JVM heap and letting `ThreadPoolExecutor` scale up to `maximumPoolSize`!\n- **Unbounded (`new LinkedBlockingQueue<>()`):** Sets `capacity = Integer.MAX_VALUE` (2,147,483,647). `put()` **practically never blocks**, `offer()` **practically always returns `true`**, `ThreadPoolExecutor.maximumPoolSize` becomes **dead config**, and a slow consumer silently eats RAM until **`OutOfMemoryError`**!',
    answerMarkdown: [
      '| Aspect | Bounded `LinkedBlockingQueue(cap)` | Unbounded `LinkedBlockingQueue()` |',
      '| --- | --- | --- |',
      '| **Capacity** | Explicit `cap` | `Integer.MAX_VALUE` (2,147,483,647) |',
      '| **Memory safety** | **Safe & predictable** | **High `OutOfMemoryError` risk** |',
      '| **Backpressure (`put`)** | Blocks when `count == cap` | Effectively never blocks |',
      '| **`ThreadPoolExecutor` max** | **Works properly** when queue fills | **Never reached** (dead config!) |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class BoundedVsUnboundedLbqDemo {
    public static void main(String[] args) {
        BlockingQueue<String> bounded   = new LinkedBlockingQueue<>(2);
        BlockingQueue<String> unbounded = new LinkedBlockingQueue<>(); // Integer.MAX_VALUE!

        System.out.println("Bounded initial remainingCapacity:   " + bounded.remainingCapacity());   // 2
        System.out.println("Unbounded initial remainingCapacity: " + unbounded.remainingCapacity()); // 2147483647

        // Bounded queue enforces limit cleanly:
        System.out.println("bounded.offer(A): " + bounded.offer("A")); // true
        System.out.println("bounded.offer(B): " + bounded.offer("B")); // true
        System.out.println("bounded.offer(C): " + bounded.offer("C")); // false (backpressure!)

        // Unbounded queue keeps accepting forever until OutOfMemoryError!
        System.out.println("unbounded.offer(A): " + unbounded.offer("A")); // true
        System.out.println("unbounded.offer(B): " + unbounded.offer("B")); // true
        System.out.println("unbounded.offer(C): " + unbounded.offer("C")); // true (no limit!)
    }
}
/*
Expected Output:
Bounded initial remainingCapacity:   2
Unbounded initial remainingCapacity: 2147483647
bounded.offer(A): true
bounded.offer(B): true
bounded.offer(C): false
unbounded.offer(A): true
unbounded.offer(B): true
unbounded.offer(C): true
*/`,
    rubric: [
      'States no-arg constructor defaults to Integer.MAX_VALUE',
      'Explains OOM risk, missing backpressure, and dead maximumPoolSize on ThreadPoolExecutor',
    ],
  }),
  q({
    questionId: 'CON-SLB-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does LinkedBlockingQueue handle concurrent producers and consumers?',
    hint: 'By **splitting the lock into `putLock` (tail) and `takeLock` (head)** + coordinating total size via **`AtomicInteger count`** — and only acquiring **both locks** for rare full-queue operations like `remove(Object)` or `clear()`!',
    mentalModel:
      'Trace what happens when Producer P calls `put()` at the **exact same nanosecond** Consumer C calls `take()`:\n- **P** grabs `putLock`, links a new `Node` onto `last`, and calls `count.getAndIncrement()`. **Only if `c == 0`** (the queue *was* empty and consumers might be parked!) does P acquire `takeLock` briefly to call `notEmpty.signal()`.\n- **C** grabs `takeLock`, advances `head` to unlink the first `Node`, and calls `count.getAndDecrement()`. **Only if `c == capacity`** (the queue *was* full!) does C acquire `putLock` briefly to call `notFull.signal()`.\n- **Cascading signals:** If `c + 1 < capacity` after `put()`, P calls **`notFull.signal()` itself** to wake another producer without making C do extra cross-lock signaling!',
    answerMarkdown: [
      '- **`putLock`** serializes producers at `last` (tail); **`takeLock`** serializes consumers at `head`.',
      '- A producer and a consumer can run **concurrently** without blocking each other on the same lock.',
      '- **`AtomicInteger count`** safely tracks size across both locks.',
      '- Cross-lock signaling happens **only at boundary transitions** (`0 → 1` signals `notEmpty`; `capacity → capacity - 1` signals `notFull`), plus **cascading signals** reduce lock acquisitions further.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ConcurrentLbqThroughputDemo {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Integer> queue = new LinkedBlockingQueue<>(1000);
        int totalPerProducer = 10_000;
        AtomicInteger consumed = new AtomicInteger();

        ExecutorService producers = Executors.newFixedThreadPool(2);
        ExecutorService consumers = Executors.newFixedThreadPool(2);

        // 2 producers & 2 consumers hammering queue concurrently
        for (int p = 0; p < 2; p++) {
            producers.execute(() -> {
                try {
                    for (int i = 0; i < totalPerProducer; i++) queue.put(i);
                } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            });
        }
        for (int c = 0; c < 2; c++) {
            consumers.execute(() -> {
                try {
                    while (consumed.get() < totalPerProducer * 2) {
                        Integer v = queue.poll(100, TimeUnit.MILLISECONDS);
                        if (v != null) consumed.incrementAndGet();
                    }
                } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            });
        }

        producers.shutdown(); producers.awaitTermination(5, TimeUnit.SECONDS);
        consumers.shutdown(); consumers.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("Total safely transferred: " + consumed.get()); // 20000
    }
}
/*
Expected Output:
Total safely transferred: 20000
*/`,
    rubric: [
      'Explains parallel putLock + takeLock operation',
      'Explains AtomicInteger count coordination and boundary/cascading signals',
    ],
  }),
  q({
    questionId: 'CON-SLB-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does LinkedBlockingQueue use separate locks for put and take operations?',
    hint: 'To **halve lock contention** (classic **split-lock / lock-striping** optimization)! Because linked-list inserts touch **only `last`** and removals touch **only `head`**, producers and consumers rarely interfere with each other.',
    mentalModel:
      'In `ArrayBlockingQueue`, a producer adding at index 99 **still blocks** a consumer reading index 0 because they share **1 single `ReentrantLock`**. In `LinkedBlockingQueue`, inserting at `last` and removing from `head` touch **completely independent pointers**! Splitting into `putLock` + `takeLock` lets **enqueue and dequeue happen simultaneously on different CPU cores**, dramatically boosting throughput in high-concurrency producer-consumer pipelines!',
    answerMarkdown: [
      '- Enqueues mutate **`last`** (tail); dequeues mutate **`head`** — they are independent pointers.',
      '- Using **`putLock`** + **`takeLock`** lets a producer and a consumer execute **simultaneously** on different cores.',
      '- Significantly **reduces lock contention** compared to single-lock `ArrayBlockingQueue` under heavy mixed read/write load.',
      '- Rare operations that inspect/modify both ends (`remove(Object)`, `clear()`, `toArray()`) call **`fullyLock()`** to acquire both locks in a **fixed order (`putLock` then `takeLock`)** to prevent deadlock!',
    ].join('\n'),
    codeSnippet: `// Contrast:
// 1. ArrayBlockingQueue: SINGLE lock
//      Thread P (put)  ──┐
//                        ├──> [ ReentrantLock lock ]  (serialized!)
//      Thread C (take) ──┘
//
// 2. LinkedBlockingQueue: SPLIT two locks (true overlap!)
//      Thread P (put)  ────> [ putLock  ] -> mutates tail (last)
//      Thread C (take) ────> [ takeLock ] -> mutates head
//      Both update AtomicInteger count atomically!
//
//    Deadlock-free rule for fullyLock() (used by clear/remove/iterator):
//      ALWAYS acquire putLock FIRST, then takeLock SECOND — consistent global order!`,
    rubric: [
      'Explains independent head/tail mutation enables parallel put and take',
      'Explains reduced lock contention',
      'Bonus: mentions fullyLock() consistent lock ordering prevents deadlock',
    ],
  }),
  q({
    questionId: 'CON-SLB-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between LinkedBlockingQueue and ArrayBlockingQueue?',
    hint: '4 core contrasts: **Backing store (linked `Node`s vs circular `Object[]`)**, **Locks (2 locks vs 1 lock)**, **Default capacity (`Integer.MAX_VALUE` vs mandatory bound)**, **GC/Fairness (per-insert `Node` alloc / no fairness vs zero GC alloc / optional `fair = true`)**!',
    mentalModel:
      'Quick senior decision rule:\n- **Pick `ArrayBlockingQueue(cap)`** when you want **zero per-element GC garbage**, predictable upfront memory, strong CPU cache locality, or **FIFO fairness (`fair = true`)**.\n- **Pick bounded `LinkedBlockingQueue(cap)`** when you have **high multi-threaded producer + consumer contention** and want **parallel `putLock`/`takeLock` throughput** — *just never forget the capacity argument!*',
    answerMarkdown: [
      '| Feature | `LinkedBlockingQueue` | `ArrayBlockingQueue` |',
      '| --- | --- | --- |',
      '| **Backing structure** | Singly linked `Node<E>` | Fixed circular `Object[]` |',
      '| **Locks** | **2 locks** (`putLock`, `takeLock`) | **1 lock** |',
      '| **Default capacity** | `Integer.MAX_VALUE` (**pass bound!**) | Mandatory fixed capacity |',
      '| **GC allocation** | Allocates `Node` on every insert | **Zero** after creation |',
      '| **Memory allocation** | Lazy (grows as needed) | Eager (full array allocated upfront) |',
      '| **Fairness flag** | No | **Yes** (`fair = true/false`) |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ChooseLbqOrAbqDemo {
    public static void main(String[] args) {
        // High concurrent throughput (MANY producers + MANY consumers) -> bounded LBQ
        BlockingQueue<Runnable> lbq = new LinkedBlockingQueue<>(2048);

        // Low GC pauses, predictable RAM, cache locality, or fairness -> ABQ
        BlockingQueue<Runnable> abq = new ArrayBlockingQueue<>(2048, false);

        System.out.printf("Both safely bounded: LBQ=%d, ABQ=%d%n",
            lbq.remainingCapacity(), abq.remainingCapacity());
        // Remember: NEVER use new LinkedBlockingQueue<>() without a capacity in prod!
    }
}`,
    rubric: [
      'Compares data structure, lock count, default capacity, GC churn, eager vs lazy memory, and fairness',
    ],
  }),
  q({
    questionId: 'CON-SLB-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when a producer inserts an element into a full bounded LinkedBlockingQueue?',
    hint: 'Depends on the method called: **`put()` blocks inside `notFull.await()`** (holding `putLock` released), **`offer()` returns `false`**, **`offer(e, timeout, unit)` waits up to timeout then returns `false`**, and **`add()` throws `IllegalStateException`**!',
    mentalModel:
      'Same exact `BlockingQueue` contract as `ArrayBlockingQueue` — the only internal difference is the producer waits on **`putLock`’s `notFull` `Condition`** while consumers keep draining independently on `takeLock`! The moment a consumer drops `count` below `capacity`, it signals `notFull`, waking a waiting producer.',
    answerMarkdown: [
      '- **`put(e)`:** Blocks in `WAITING` inside `notFull.await()` until a consumer removes an element (or throws `InterruptedException`).',
      '- **`offer(e)`:** Immediately returns **`false`** (non-blocking).',
      '- **`offer(e, timeout, unit)`:** Waits up to `timeout`, then returns **`false`** if still full.',
      '- **`add(e)`:** Immediately throws **`IllegalStateException("Queue full")`**.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class FullBoundedLbqDemo {
    public static void main(String[] args) throws InterruptedException {
        LinkedBlockingQueue<String> bounded = new LinkedBlockingQueue<>(2);
        bounded.put("Task-1");
        bounded.put("Task-2"); // Now FULL (2/2)

        System.out.println("offer() immediately: " + bounded.offer("Task-3")); // false
        System.out.println("offer(150ms):        " + bounded.offer("Task-3", 150, TimeUnit.MILLISECONDS)); // false

        try {
            bounded.add("Task-3"); // Throws IllegalStateException!
        } catch (IllegalStateException ex) {
            System.out.println("add() threw:         " + ex.getMessage());
        }

        // Start a consumer to free 1 slot after 150ms so put() unblocks:
        new Thread(() -> {
            try {
                Thread.sleep(150);
                System.out.println("Consumer took:       " + bounded.take());
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }).start();

        bounded.put("Task-3"); // Blocks ~150ms, then succeeds!
        System.out.println("put() completed! Queue: " + bounded);
    }
}
/*
Expected Output:
offer() immediately: false
offer(150ms):        false
add() threw:         Queue full
Consumer took:       Task-1
put() completed! Queue: [Task-2, Task-3]
*/`,
    rubric: [
      'States exact behavior for put(), offer(), timed offer(), and add()',
    ],
  }),
  q({
    questionId: 'CON-SLB-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the memory and performance implications of using an unbounded LinkedBlockingQueue?',
    hint: '**OOM crash**, **severe G1GC pause spikes** (millions of `Node` + payload objects promoted to Old Gen!), **hidden backpressure**, **skyrocketing p99 queue latency**, and **dead `ThreadPoolExecutor.maximumPoolSize`**!',
    mentalModel:
      'Unbounded `new LinkedBlockingQueue<>()` is one of the **#1 silent killers in Java production outages**:\n1. **Memory leak / OOM:** When consumers slow down (say a DB spike), producers keep pumping tasks in — every task allocates a `Node<E>` wrapper *plus* the payload. Both promote straight into **Old Generation**, triggering brutal **Full GCs** and finally **`OutOfMemoryError`**!\n2. **Latency explosion:** Even before OOM, a queue with 500,000 stale HTTP requests causes **minutes of queue wait time** (most callers have already timed out and retried, making the storm worse!).\n3. **Broken pool scaling:** In `ThreadPoolExecutor`, `maximumPoolSize` and `RejectedExecutionHandler` are **never triggered**!',
    answerMarkdown: [
      '- **`OutOfMemoryError`:** Heap grows without limit whenever arrival rate > processing rate.',
      '- **GC thrashing:** Millions of `Node<E>` wrappers + payloads get promoted to Old Gen, causing long STW pauses.',
      '- **Catastrophic tail latency:** Stale queued requests burn CPU long after clients timed out.',
      '- **Disabled scaling:** `ThreadPoolExecutor.maximumPoolSize` and `RejectedExecutionHandler` become dead config.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class UnboundedLbqRiskDemo {
    public static void main(String[] args) {
        // WITHOUT bound (DANGEROUS — also what Executors.newFixedThreadPool() uses!):
        // Under a DB slowdown, queue swells to millions of tasks -> GC thrash -> OOM!
        BlockingQueue<Runnable> risky = new LinkedBlockingQueue<>();

        // WITH explicit bound + rejection policy (PRODUCTION SAFE):
        BlockingQueue<Runnable> safe = new LinkedBlockingQueue<>(500);
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
            4, 16, 60, TimeUnit.SECONDS,
            safe,                                       // Hard memory cap of 500 pending tasks!
            new ThreadPoolExecutor.CallerRunsPolicy()   // Natural backpressure when saturated!
        );

        System.out.println("risky remainingCapacity = " + risky.remainingCapacity()); // 2147483647
        System.out.println("safe  remainingCapacity = " + safe.remainingCapacity());  // 500
        pool.shutdown();
    }
}
/*
Expected Output:
risky remainingCapacity = 2147483647
safe  remainingCapacity = 500
*/`,
    rubric: [
      'Lists OOM, GC Old Gen promotion/pauses, tail latency, and disabled ThreadPoolExecutor max/rejection',
    ],
  }),
  q({
    questionId: 'CON-SLB-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between SynchronousQueue and LinkedBlockingQueue?',
    hint: '**`SynchronousQueue`** = **zero capacity, direct handoff, lock-free CAS** (`TransferStack`/`TransferQueue`), scales thread pools immediately! **`LinkedBlockingQueue`** = **buffered FIFO linked nodes, 2 locks (`putLock`+`takeLock`)**, smooths traffic bursts!',
    mentalModel:
      'Think of two ways to handle incoming orders:\n- **`SynchronousQueue` (Direct Handoff):** *“I’m NOT holding your order — either a chef grabs it from my hand RIGHT NOW, or we hire a temp chef (`maximumPoolSize`), or we reject it!”* Zero buffering, ultra-low latency handoff, **lock-free**.\n- **`LinkedBlockingQueue(cap)` (Buffered Queue):** *“Put your order on the counter (up to `cap` orders); chefs will grab them in FIFO order as they finish.”* Smooths bursty traffic, decouples producer and consumer speeds, **2-lock concurrency**.',
    answerMarkdown: [
      '| Feature | `SynchronousQueue` | `LinkedBlockingQueue` |',
      '| --- | --- | --- |',
      '| **Capacity** | **Always `0`** (no storage) | Bounded (`cap`) or `Integer.MAX_VALUE` |',
      '| **Mechanism** | Direct thread-to-thread handoff | Buffered FIFO linked list |',
      '| **Synchronization** | **Lock-free CAS** (`TransferStack`/`TransferQueue`) | **2 `ReentrantLock`s** (`putLock`, `takeLock`) |',
      '| **Fairness option** | **Yes** (LIFO vs FIFO) | No |',
      '| **`size()` / `peek()`** | Always `0` / `null` | Real count / head element |',
      '| **`Executors` usage** | `newCachedThreadPool()` | `newFixedThreadPool()` / `newSingleThreadExecutor()` |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class SyncVsLinkedDemo {
    public static void main(String[] args) {
        BlockingQueue<String> direct = new SynchronousQueue<>();       // Capacity 0
        BlockingQueue<String> buffer = new LinkedBlockingQueue<>(100); // Capacity 100

        // No consumer is waiting right now:
        System.out.println("SynchronousQueue.offer():    " + direct.offer("T1")); // false (must hand off!)
        System.out.println("LinkedBlockingQueue.offer(): " + buffer.offer("T1")); // true  (buffered!)
        System.out.println("Sizes -> direct=" + direct.size() + ", buffer=" + buffer.size()); // 0, 1
    }
}
/*
Expected Output:
SynchronousQueue.offer():    false
LinkedBlockingQueue.offer(): true
Sizes -> direct=0, buffer=1
*/`,
    rubric: [
      'Contrasts zero-capacity direct handoff vs buffered FIFO queue',
      'Contrasts lock-free CAS Transferer vs 2-lock design',
      'Notes Executors.newCachedThreadPool vs newFixedThreadPool',
    ],
  }),
  q({
    questionId: 'CON-SLB-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application needs direct handoff of tasks from producer threads to consumer threads without storing pending tasks. Which queue would you choose and why?',
    hint: '**`SynchronousQueue`!** Zero internal storage guarantees **no pending task is ever buffered** — every task goes **straight from producer to an active consumer** (with zero queue wait latency and immediate overload signaling)!',
    mentalModel:
      'Pick **`SynchronousQueue`**! It enforces strict direct handoff with zero hidden queueing: producers either hand the task straight to an idle waiting consumer (`offer()` returns `true`), block until one is free (`put()`), or trigger immediate load shedding/backpressure (`offer()` returns `false` or timed `offer()`). Use `new SynchronousQueue<>(true)` if you need strict FIFO fairness among waiting threads; leave `false` (default LIFO) for maximum cache-warm throughput.',
    answerMarkdown: [
      '- **Choice:** **`SynchronousQueue`** (with `fair = false` for max throughput or `true` for FIFO fairness).',
      '- **Why:** Zero capacity prevents any pending task buildup, minimizes handoff latency, and surfaces backpressure immediately when consumers are busy.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class DirectHandoffPipelineDemo {
    public static void main(String[] args) throws InterruptedException {
        SynchronousQueue<String> pipe = new SynchronousQueue<>(true); // Fair direct handoff

        Thread consumer = new Thread(() -> {
            try {
                for (int i = 1; i <= 3; i++) {
                    String task = pipe.take(); // Waits directly for producer
                    System.out.println("[Consumer] Processing immediately: " + task);
                    Thread.sleep(80);
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        consumer.start();

        for (int i = 1; i <= 3; i++) {
            String task = "Urgent-" + i;
            // Wait up to 200ms for a consumer to take the baton; never buffers in memory!
            boolean handedOff = pipe.offer(task, 200, TimeUnit.MILLISECONDS);
            System.out.println("[Producer] Direct handoff " + task + " -> " + handedOff);
        }
        consumer.join();
    }
}
/*
Expected Output:
[Producer] Direct handoff Urgent-1 -> true
[Consumer] Processing immediately: Urgent-1
[Producer] Direct handoff Urgent-2 -> true
[Consumer] Processing immediately: Urgent-2
[Producer] Direct handoff Urgent-3 -> true
[Consumer] Processing immediately: Urgent-3
*/`,
    rubric: [
      'Selects SynchronousQueue and explains zero buffering + immediate backpressure',
    ],
  }),
  q({
    questionId: 'CON-SLB-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You are implementing a thread pool where new tasks should be handed directly to available workers. How would SynchronousQueue influence thread pool behavior?',
    hint: 'Because `offer()` **fails immediately when no worker is idle**, `ThreadPoolExecutor` **bypasses queueing completely** and **immediately scales from `corePoolSize` up to `maximumPoolSize`** — then triggers **`RejectedExecutionHandler`** when all `max` threads are busy!',
    mentalModel:
      'Plug `new SynchronousQueue<>()` into a `ThreadPoolExecutor(core, max, keepAlive, unit, new SynchronousQueue<>())` and watch how **completely different** it behaves:\n- If an idle worker is waiting → handed straight to that worker (**zero queue latency**).\n- If all core workers are busy → `workQueue.offer(task)` immediately returns **`false`**, so the pool **immediately spawns a non-core thread** up to `maximumPoolSize`!\n- If all `maximumPoolSize` workers are busy → **`RejectedExecutionHandler` fires immediately**!\n\n**Production warning:** Always set a **finite `maximumPoolSize`** (e.g., `64` or `128`), **NEVER `Integer.MAX_VALUE`** like `Executors.newCachedThreadPool()` — otherwise a traffic spike spawns 50,000 OS threads and crashes the box!',
    answerMarkdown: [
      '- Idle worker available → **direct handoff** (zero queue wait).',
      '- All core workers busy → `offer()` returns `false` → **immediately spawns non-core threads** up to `maximumPoolSize`.',
      '- All `maximumPoolSize` workers busy → **`RejectedExecutionHandler` fires immediately** (no queueing buffer).',
      '- **Safety rule:** Always set a **bounded `maximumPoolSize`** (unlike `Executors.newCachedThreadPool()`!).',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class SyncQueueThreadPoolDemo {
    public static void main(String[] args) throws InterruptedException {
        // SAFE cached-style pool: direct handoff + HARD max thread cap (4)!
        ThreadPoolExecutor pool = new ThreadPoolExecutor(
            2,                                      // corePoolSize
            4,                                      // BOUNDED maximumPoolSize (never Integer.MAX_VALUE!)
            30, TimeUnit.SECONDS,
            new SynchronousQueue<>(),               // Zero buffer -> direct handoff / scale immediately!
            new ThreadPoolExecutor.AbortPolicy()
        );

        for (int i = 1; i <= 5; i++) {
            int taskId = i;
            try {
                pool.execute(() -> {
                    System.out.println("Task-" + taskId + " on " + Thread.currentThread().getName());
                    try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                });
                System.out.println("Submitted Task-" + taskId + " | poolSize=" + pool.getPoolSize());
            } catch (RejectedExecutionException ex) {
                System.out.println("Task-" + taskId + " REJECTED immediately (all 4 workers busy, 0 queue)!");
            }
        }
        pool.shutdown();
        pool.awaitTermination(2, TimeUnit.SECONDS);
    }
}
/*
Expected Output:
Submitted Task-1 | poolSize=1
Submitted Task-2 | poolSize=2
Submitted Task-3 | poolSize=3  (scaled immediately instead of queueing!)
Submitted Task-4 | poolSize=4  (reached maximumPoolSize!)
Task-5 REJECTED immediately (all 4 workers busy, 0 queue)!
*/`,
    rubric: [
      'Explains immediate scaling to maximumPoolSize and immediate rejection when full',
      'Warns against Integer.MAX_VALUE maximumPoolSize like newCachedThreadPool()',
    ],
  }),
  q({
    questionId: 'CON-SLB-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application has multiple producers generating tasks faster than consumers can process them. How would you use a bounded LinkedBlockingQueue to control memory usage?',
    hint: 'Create **`new LinkedBlockingQueue<>(maxCapacity)`** (explicit capacity!), handle full-queue pressure with **`offer(task, timeout, unit)`** or **`put()`**, monitor **`size()` / `remainingCapacity()`**, and tune consumers!',
    mentalModel:
      'Replace any unbounded queue with **`new LinkedBlockingQueue<>(capacity)`** sized strictly to your heap budget (e.g., `capacity = 500`). That gives you **both** the high multi-producer/consumer throughput of two separate locks (`putLock` + `takeLock`) **and** a hard memory ceiling! Pair it with **timed `offer(timeout)`** on API producers (return HTTP `429`/`503` when full) or **`put()`** on internal batch producers so memory stays completely flat no matter how fast traffic spikes.',
    answerMarkdown: [
      '- Always pass an explicit bound: **`new LinkedBlockingQueue<>(capacity)`**.',
      '- Producers use **`offer(task, timeout, unit)`** (load shedding) or **`put(task)`** (blocking backpressure).',
      '- Expose queue metrics (**`size()`**, **`remainingCapacity()`**, drop counter) to alert before saturation.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

public class BoundedLbqMemoryControl {
    private final LinkedBlockingQueue<String> queue = new LinkedBlockingQueue<>(5);
    private final AtomicLong rejected = new AtomicLong();

    public boolean enqueue(String event) throws InterruptedException {
        // Wait at most 100ms for a consumer slot; reject cleanly instead of exhausting heap!
        if (!queue.offer(event, 100, TimeUnit.MILLISECONDS)) {
            long drops = rejected.incrementAndGet();
            System.err.printf("[Backpressure] Queue full (size=%d, drops=%d) -> reject '%s'%n",
                queue.size(), drops, event);
            return false;
        }
        System.out.printf("[Accepted] '%s' (size=%d, rem=%d)%n",
            event, queue.size(), queue.remainingCapacity());
        return true;
    }

    public static void main(String[] args) throws InterruptedException {
        BoundedLbqMemoryControl svc = new BoundedLbqMemoryControl();
        for (int i = 1; i <= 7; i++) {
            svc.enqueue("evt-" + i);
        }
    }
}
/*
Expected Output:
[Accepted] 'evt-1' (size=1, rem=4)
[Accepted] 'evt-2' (size=2, rem=3)
[Accepted] 'evt-3' (size=3, rem=2)
[Accepted] 'evt-4' (size=4, rem=1)
[Accepted] 'evt-5' (size=5, rem=0)
[Backpressure] Queue full (size=5, drops=1) -> reject 'evt-6'
[Backpressure] Queue full (size=5, drops=2) -> reject 'evt-7'
*/`,
    rubric: [
      'Uses explicit capacity bound on LinkedBlockingQueue',
      'Applies offer(timeout) or put() for backpressure and monitors queue depth',
    ],
  }),
  q({
    questionId: 'CON-SLB-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A producer thread is blocked while inserting into a full LinkedBlockingQueue. How would you implement timeout handling and prevent indefinite blocking?',
    hint: 'Switch from **`put()`** to **`offer(element, timeout, unit)`** — check the returned `boolean`, trigger fallback/429/DLQ on `false`, and **restore the interrupt flag** in `catch (InterruptedException)`!',
    mentalModel:
      'Replace `queue.put(item)` with **`queue.offer(item, 250, TimeUnit.MILLISECONDS)`**. It waits up to 250ms on `putLock`’s `notFull` condition; if space frees up in time, it inserts and returns `true`. If the queue stays full past 250ms, it gives up cleanly and returns **`false`** so the producer never hangs indefinitely — letting you alert, retry with backoff, return HTTP `503`, or write to a dead-letter queue!',
    answerMarkdown: [
      '- Replace indefinite `put(item)` with **`offer(item, timeout, unit)`**.',
      '- On **`false`**: record metric and fail fast / retry with backoff / route to DLQ.',
      '- On **`InterruptedException`**: call `Thread.currentThread().interrupt()` and abort cleanly.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class LbqTimeoutDemo {
    public static boolean publishSafely(BlockingQueue<String> queue, String msg, long timeoutMs) {
        try {
            boolean ok = queue.offer(msg, timeoutMs, TimeUnit.MILLISECONDS);
            if (!ok) {
                System.err.println("Timed out after " + timeoutMs + "ms offering: " + msg);
                // Fallback: save to DLQ / return HTTP 503
            }
            return ok;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // Always preserve interrupt flag!
            System.err.println("Interrupted while waiting to publish: " + msg);
            return false;
        }
    }

    public static void main(String[] args) {
        BlockingQueue<String> fullQueue = new LinkedBlockingQueue<>(1);
        fullQueue.offer("Existing-Task"); // Now FULL (1/1)

        long start = System.currentTimeMillis();
        boolean result = publishSafely(fullQueue, "New-Task", 200);
        long elapsed = System.currentTimeMillis() - start;
        System.out.printf("Returned %s in ~%dms (never blocked forever!)%n", result, elapsed);
    }
}
/*
Expected Output:
Timed out after 200ms offering: New-Task
Returned false in ~200ms (never blocked forever!)
*/`,
    rubric: [
      'Uses offer(item, timeout, unit)',
      'Handles false explicitly and restores interrupt flag on InterruptedException',
    ],
  }),
  q({
    questionId: 'CON-SLB-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application uses an unbounded LinkedBlockingQueue, and memory usage keeps increasing under heavy load. What is causing this, and how would you fix it?',
    hint: '**Producer arrival rate > consumer processing rate** with **`capacity = Integer.MAX_VALUE`** — tasks (plus `Node` wrappers) accumulate until **`OutOfMemoryError`**! Fix by **bounding the queue**, **adding backpressure**, **scaling/batching consumers**, and **monitoring queue depth + GC**!',
    mentalModel:
      'Root cause: **zero backpressure**! Because `new LinkedBlockingQueue<>()` defaults to `Integer.MAX_VALUE`, whenever consumers slow down (e.g., slow DB, downstream outage, too few workers), producers happily keep allocating `Node<E>` + payload objects forever until heap explodes and GC thrashes.\n**4-step fix:**\n1. **Bound the queue** (`new LinkedBlockingQueue<>(maxCapacity)` or `ArrayBlockingQueue<>(maxCapacity)`).\n2. **Add explicit backpressure/load shedding** (`offer(timeout)` or `CallerRunsPolicy` / `AbortPolicy` → HTTP 429/503).\n3. **Increase consumer throughput** (profile slow handlers, batch with `drainTo()`, scale workers or move I/O to Virtual Threads).\n4. **Alert on `queue.size()` & heap usage** before saturation!',
    answerMarkdown: [
      '- **Cause:** Producers insert tasks faster than consumers drain them, and the `Integer.MAX_VALUE` default capacity allows infinite buffering → heap growth, Old Gen GC thrashing, and `OutOfMemoryError`.',
      '- **Fixes:**',
      '  1. Switch to a **bounded queue** (`new LinkedBlockingQueue<>(cap)` or `new ArrayBlockingQueue<>(cap)`).',
      '  2. Enforce **backpressure / load shedding** (`offer(timeout)`, `CallerRunsPolicy`, or `AbortPolicy`).',
      '  3. Speed up consumers (optimize DB/HTTP calls, use `drainTo()` batching, scale consumer count).',
      '  4. Add **Micrometer metrics** for `queue.size()`, rejection count, and GC pauses.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class FixUnboundedQueueOomDemo {
    public static void main(String[] args) {
        // BEFORE (causes steadily rising heap & eventual OOM under load):
        // ExecutorService leaky = Executors.newFixedThreadPool(8);
        // -> Internally uses new LinkedBlockingQueue<>() (Integer.MAX_VALUE)!

        // AFTER (bounded memory, burst scaling, explicit backpressure, observable):
        BlockingQueue<Runnable> boundedQueue = new LinkedBlockingQueue<>(500);
        ThreadPoolExecutor fixed = new ThreadPoolExecutor(
            8, 16, 60, TimeUnit.SECONDS,
            boundedQueue,
            new ThreadPoolExecutor.CallerRunsPolicy() // Or custom handler emitting metric + 503
        );

        System.out.println("Fixed pool queue remainingCapacity: "
            + fixed.getQueue().remainingCapacity()); // 500 (strictly bounded!)
        fixed.shutdown();
    }
}`,
    rubric: [
      'Identifies producer > consumer rate + Integer.MAX_VALUE default capacity',
      'Fixes with bounded queue, backpressure/rejection policy, consumer optimization, and metrics',
    ],
  }),
  q({
    questionId: 'CON-SLB-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need high-throughput producer-consumer processing with multiple producers and consumers. How would you decide between LinkedBlockingQueue and ArrayBlockingQueue?',
    hint: 'Compare **lock contention (`putLock`+`takeLock` vs 1 lock)**, **GC allocation (`Node` churn vs zero alloc)**, **fairness requirement**, and **benchmark under your real thread count & payload size**!',
    mentalModel:
      'Give the interviewer a crisp, data-driven selection framework:\n- **Start with bounded `LinkedBlockingQueue(cap)`** when **many producers AND many consumers** hit the queue simultaneously — its **separate `putLock` and `takeLock`** let enqueue and dequeue run in parallel.\n- **Start with `ArrayBlockingQueue(cap)`** when **GC pause sensitivity** is strict (low-latency trading/payments), memory must be pre-allocated upfront, cache locality dominates, or you need **FIFO fairness (`fair = true`)**.\n- **Always benchmark** with JMH / load tests using your actual producer:consumer ratio — and if *both* hit lock limits at millions of ops/sec, mention lock-free **`ConcurrentLinkedQueue`** or **LMAX Disruptor / JCTools MPMC queue**!',
    answerMarkdown: [
      '- **Bounded `LinkedBlockingQueue(cap)`:** Better peak throughput with **heavy concurrent producers + consumers** (2 locks allow parallel put & take), at the cost of per-insert `Node` allocation.',
      '- **`ArrayBlockingQueue(cap)`:** Better **GC predictability** (zero node allocation), cache locality, upfront bounded memory, and optional FIFO fairness — but 1 shared lock.',
      '- **Ultra-high throughput alternative:** Lock-free **`ConcurrentLinkedQueue`** (non-blocking) or **JCTools / LMAX Disruptor**.',
      '- Always **benchmark** under realistic load and thread ratios.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class HighThroughputQueueChoiceDemo {
    static BlockingQueue<Integer> createQueue(boolean prioritizeLowGc, int capacity) {
        if (prioritizeLowGc) {
            // Zero per-insert Node allocation, pre-allocated ring buffer, optional fairness:
            return new ArrayBlockingQueue<>(capacity, false);
        }
        // Two-lock concurrency (putLock + takeLock) for parallel multi-producer/consumer overlap:
        return new LinkedBlockingQueue<>(capacity);
    }

    public static void main(String[] args) {
        BlockingQueue<Integer> lowGcQ = createQueue(true, 4096);
        BlockingQueue<Integer> splitLockQ = createQueue(false, 4096);
        System.out.println("Low-GC choice:     " + lowGcQ.getClass().getSimpleName());
        System.out.println("Split-lock choice: " + splitLockQ.getClass().getSimpleName());
    }
}
/*
Expected Output:
Low-GC choice:     ArrayBlockingQueue
Split-lock choice: LinkedBlockingQueue
*/`,
    rubric: [
      'Contrasts 2-lock throughput vs zero-GC pre-allocated array + fairness',
      'Mentions benchmarking and lock-free/Disruptor alternatives for extreme throughput',
    ],
  }),
  q({
    questionId: 'CON-SLB-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application requires both direct task handoff and buffering during peak traffic. How would you choose between SynchronousQueue and LinkedBlockingQueue?',
    hint: '**`SynchronousQueue` cannot buffer!** If you need buffering during spikes, **pick bounded `LinkedBlockingQueue(cap)`** (or pair a **small bounded queue** with `core < max` threads so workers scale during spikes while still absorbing short bursts)!',
    mentalModel:
      'Call out the hard truth first: **`SynchronousQueue` has capacity `0`**, so it **cannot** buffer during traffic spikes — excess tasks either spawn more threads or get rejected immediately!\n- If **zero-buffering direct handoff** is mandatory → **`SynchronousQueue`** (with a bounded `maximumPoolSize` to absorb spikes via *threads*, not queue memory).\n- If **peak-traffic buffering** is required → **bounded `LinkedBlockingQueue(cap)`** (e.g., `cap = 200`) so short bursts wait briefly in RAM without instant rejections, while still keeping memory strictly capped!\n- **Hybrid trick for ThreadPoolExecutor:** Use a **small bounded `LinkedBlockingQueue`** + `core < max` threads so you absorb tiny spikes cleanly *and* scale up to `maximumPoolSize` during real traffic surges.',
    answerMarkdown: [
      '- **`SynchronousQueue`:** Zero buffering — absorbs spikes **only** by spawning threads up to `maximumPoolSize` (best for low-latency direct handoff).',
      '- **Bounded `LinkedBlockingQueue(cap)`:** Absorbs traffic spikes **in memory** up to `cap` before rejecting or scaling (best when buffering is required).',
      '- **Practical middle ground:** Use a **small bounded `LinkedBlockingQueue`** (e.g., 50–200) inside `ThreadPoolExecutor` with `core < max` threads so brief bursts buffer and sustained bursts scale workers.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class HybridBurstHandlingDemo {
    public static void main(String[] args) {
        // Option 1: Direct handoff (spikes handled by THREADS 8->64, zero queue memory)
        ThreadPoolExecutor directPool = new ThreadPoolExecutor(
            8, 64, 60, TimeUnit.SECONDS,
            new SynchronousQueue<>(),
            new ThreadPoolExecutor.AbortPolicy()
        );

        // Option 2: Direct burst absorption + scaling (small bounded buffer of 100!)
        ThreadPoolExecutor bufferedPool = new ThreadPoolExecutor(
            8, 32, 60, TimeUnit.SECONDS,
            new LinkedBlockingQueue<>(100), // Absorbs short bursts, THEN scales 8 -> 32!
            new ThreadPoolExecutor.CallerRunsPolicy()
        );

        System.out.println("directPool   queue cap: " + directPool.getQueue().remainingCapacity());   // 0
        System.out.println("bufferedPool queue cap: " + bufferedPool.getQueue().remainingCapacity()); // 100
        directPool.shutdown();
        bufferedPool.shutdown();
    }
}
/*
Expected Output:
directPool   queue cap: 0
bufferedPool queue cap: 100
*/`,
    rubric: [
      'Clarifies SynchronousQueue cannot buffer',
      'Explains thread-based spike handling vs bounded memory buffering',
      'Suggests small bounded LinkedBlockingQueue hybrid approach',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-SLB-021',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does new SynchronousQueue<>().offer("task") return when NO consumer thread is currently waiting in take() or poll()?',
    hint: 'Remember: `SynchronousQueue` has **capacity 0**!',
    mentalModel:
      'Because `SynchronousQueue` has **zero storage**, `offer()` succeeds **only** if a consumer is already waiting at `take()`/`poll()`. Otherwise it returns **`false`** immediately!',
    answerMarkdown: 'It immediately returns **`false`** because there is no buffer and no waiting consumer.',
    codeSnippet: `SynchronousQueue<String> sq = new SynchronousQueue<>(); // Capacity == 0 (no buffer!)

// 1. NO consumer waiting -> offer() returns FALSE immediately!
System.out.println("No consumer: " + sq.offer("task")); // false

// 2. Consumer waiting -> offer() succeeds IMMEDIATELY via direct handoff!
Thread consumer = new Thread(() -> {
    try {
        System.out.println("Consumer received: " + sq.take());
    } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});
consumer.start();
Thread.sleep(50); // Ensure consumer is waiting in take()
System.out.println("With consumer: " + sq.offer("task")); // true!
consumer.join();`,
    options: [
      { id: 'A', text: 'true (stores the task in an internal buffer)' },
      { id: 'B', text: 'false' },
      { id: 'C', text: 'Blocks until a consumer calls take()' },
      { id: 'D', text: 'Throws IllegalStateException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows SynchronousQueue.offer() returns false without waiting consumer'],
    tags: ['Concurrency', 'SynchronousQueue', 'MCQ'],
  }),
  q({
    questionId: 'CON-SLB-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which internal data structures does SynchronousQueue use for fair=false (default) and fair=true?',
    hint: 'LIFO **stack** for warm cache throughput vs FIFO **queue** for fairness!',
    mentalModel:
      'Non-fair (`false`, default) uses a lock-free **LIFO `TransferStack`**. Fair (`true`) uses a lock-free **FIFO `TransferQueue`**.',
    answerMarkdown: 'Non-fair uses **`TransferStack` (LIFO)**; fair uses **`TransferQueue` (FIFO)**.',
    codeSnippet: `// Inside JDK SynchronousQueue constructor (both modes are LOCK-FREE CAS!):
//
//   public SynchronousQueue(boolean fair) {
//       transferer = fair ? new TransferQueue<E>()  // FIFO: oldest waiter served first
//                         : new TransferStack<E>(); // LIFO: newest waiter (warm CPU cache!)
//   }
//
// Default constructor new SynchronousQueue<>() passes fair = false:
//   -> Uses TransferStack (LIFO) for higher throughput
//   -> Pass true for TransferQueue (FIFO) when preventing starvation matters!`,
    options: [
      { id: 'A', text: 'ReentrantLock for unfair and synchronized for fair' },
      { id: 'B', text: 'TransferStack (LIFO) for unfair and TransferQueue (FIFO) for fair' },
      { id: 'C', text: 'ArrayBlockingQueue for unfair and LinkedBlockingQueue for fair' },
      { id: 'D', text: 'TransferQueue for unfair and TransferStack for fair' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows TransferStack vs TransferQueue internals'],
    tags: ['Concurrency', 'SynchronousQueue', 'MCQ'],
  }),
  q({
    questionId: 'CON-SLB-023',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the default capacity of new LinkedBlockingQueue<>() (the no-argument constructor)?',
    hint: 'Why is this constructor dangerous in production?',
    mentalModel:
      'The no-arg `new LinkedBlockingQueue<>()` calls `this(Integer.MAX_VALUE)` (~2.14 billion elements) — effectively **unbounded** and an OOM trap!',
    answerMarkdown: 'It defaults to **`Integer.MAX_VALUE`** (2,147,483,647).',
    codeSnippet: `// DANGEROUS default: calls this(Integer.MAX_VALUE) (~2.14 billion elements)!
BlockingQueue<String> unbounded = new LinkedBlockingQueue<>();
System.out.println("Default cap: " + unbounded.remainingCapacity()); // 2147483647!

// Problem: put() practically never blocks, ThreadPoolExecutor maximumPoolSize is ignored,
// and slow consumers silently accumulate tasks until OutOfMemoryError!

// PRODUCTION-SAFE: ALWAYS pass an explicit bound!
BlockingQueue<String> bounded = new LinkedBlockingQueue<>(500);
System.out.println("Bounded cap: " + bounded.remainingCapacity());   // 500`,
    options: [
      { id: 'A', text: '10' },
      { id: 'B', text: '16' },
      { id: 'C', text: '1024' },
      { id: 'D', text: 'Integer.MAX_VALUE (2,147,483,647)' },
    ],
    correctAnswers: ['D'],
    rubric: ['Knows LinkedBlockingQueue default capacity is Integer.MAX_VALUE'],
    tags: ['Concurrency', 'LinkedBlockingQueue', 'MCQ'],
  }),
  q({
    questionId: 'CON-SLB-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which BlockingQueue is used internally by Executors.newCachedThreadPool() and Executors.newFixedThreadPool() respectively?',
    hint: 'Cached = **zero buffer** (spawn threads right away); Fixed = **unbounded FIFO buffer**!',
    mentalModel:
      '`newCachedThreadPool()` uses **`SynchronousQueue`** (direct handoff → spawns threads immediately up to `Integer.MAX_VALUE`). `newFixedThreadPool()` uses an **unbounded `LinkedBlockingQueue`**. ',
    answerMarkdown: '`newCachedThreadPool()` uses **`SynchronousQueue`**; `newFixedThreadPool()` uses **`LinkedBlockingQueue`** (unbounded).',
    codeSnippet: `// Exact JDK Executors factory definitions:
//
// 1. Executors.newCachedThreadPool():
//      new ThreadPoolExecutor(0, Integer.MAX_VALUE, 60L, TimeUnit.SECONDS,
//                             new SynchronousQueue<>())
//    -> Direct handoff, spawns unlimited threads under spike! (OOM / thread exhaustion risk)
//
// 2. Executors.newFixedThreadPool(n):
//      new ThreadPoolExecutor(n, n, 0L, TimeUnit.MILLISECONDS,
//                             new LinkedBlockingQueue<>())
//    -> Fixed thread count, UNBOUNDED queue! (Heap OOM risk under slow consumers)
//
// Production habit: construct ThreadPoolExecutor directly with bounded queue & max threads!`,
    options: [
      { id: 'A', text: 'ArrayBlockingQueue and PriorityBlockingQueue' },
      { id: 'B', text: 'SynchronousQueue and LinkedBlockingQueue' },
      { id: 'C', text: 'LinkedBlockingQueue and SynchronousQueue' },
      { id: 'D', text: 'ConcurrentLinkedQueue and ArrayBlockingQueue' },
    ],
    correctAnswers: ['B'],
    rubric: ['Maps Executors factories to their internal BlockingQueues'],
    tags: ['Concurrency', 'SynchronousQueue', 'LinkedBlockingQueue', 'ExecutorService', 'MCQ'],
  }),
];
