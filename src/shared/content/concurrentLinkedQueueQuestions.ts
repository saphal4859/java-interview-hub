import type { Question } from '../types.js';

const TS = '2026-12-29T18:45:00.000Z';
const BATCH = 'CON-CLQ-20';
const CONCEPT = 'concurrency.concurrent-queues-collections.concurrentlinkedqueue';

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
    tags: ['Concurrency', 'ConcurrentLinkedQueue', 'LockFree', 'CAS'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CONCURRENT_LINKED_QUEUE_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-CLQ-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is ConcurrentLinkedQueue in Java, and why is it used in concurrent programming?',
    hint: 'An **unbounded, thread-safe, lock-free FIFO queue** (`java.util.concurrent.ConcurrentLinkedQueue`) built on **non-blocking CAS (Michael-Scott algorithm)** — designed for **high-throughput, non-blocking multi-producer / multi-consumer** scenarios!',
    mentalModel:
      'Think of **`ConcurrentLinkedQueue`** as the **no-gates, multi-lane expressway** of Java queues: instead of making threads wait in line at a lock tollbooth (`ReentrantLock`), every thread uses **hardware CAS (Compare-And-Swap)** instructions to link/unlink nodes directly! It **never blocks** producers or consumers, never throws `ConcurrentModificationException` on iteration (weakly consistent!), and shines in **high-contention, event-driven workloads** like Netty task queues, async loggers, and work buffers — as long as you watch memory since it is **unbounded**!',
    answerMarkdown: [
      '- **`ConcurrentLinkedQueue<E>`** (Java 5) is an **unbounded, FIFO, thread-safe, non-blocking queue**.',
      '- **Lock-free:** Uses **CAS (`VarHandle` / `Unsafe`)** instead of `synchronized` or `ReentrantLock`.',
      '- **Never blocks:** `offer()` always returns `true`; `poll()` immediately returns `null` when empty.',
      '- **Weakly consistent iterators:** Never throw `ConcurrentModificationException`.',
      '- **Warning:** `size()` is **`O(n)`** (not `O(1)`!) and the queue is **unbounded**.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ConcurrentLinkedQueueIntroDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentLinkedQueue<String> queue = new ConcurrentLinkedQueue<>();
        AtomicInteger processed = new AtomicInteger();

        // 2 producers inserting concurrently without ANY locks!
        ExecutorService pool = Executors.newFixedThreadPool(4);
        for (int p = 1; p <= 2; p++) {
            int pid = p;
            pool.execute(() -> {
                for (int i = 1; i <= 3; i++) {
                    String evt = "P" + pid + "-Event-" + i;
                    queue.offer(evt); // Lock-free CAS insert; always returns true!
                    System.out.println("[Producer " + pid + "] offered " + evt);
                }
            });
        }

        // Wait briefly so producers enqueue, then drain non-blockingly from 2 consumers
        Thread.sleep(100);
        for (int c = 1; c <= 2; c++) {
            int cid = c;
            pool.execute(() -> {
                String item;
                // poll() returns null IMMEDIATELY when empty (never blocks!)
                while ((item = queue.poll()) != null) {
                    System.out.println("[Consumer " + cid + "] polled  " + item);
                    processed.incrementAndGet();
                }
            });
        }

        pool.shutdown();
        pool.awaitTermination(2, TimeUnit.SECONDS);
        System.out.println("Total processed=" + processed.get() + ", isEmpty=" + queue.isEmpty());
    }
}
/*
Expected Output (order varies across threads, zero lost items, zero locks!):
[Producer 1] offered P1-Event-1
...
[Consumer 1] polled  P1-Event-1
...
Total processed=6, isEmpty=true
*/`,
    rubric: [
      'Defines unbounded, thread-safe, lock-free FIFO queue',
      'Explains non-blocking offer()/poll() and CAS usage',
      'Notes weakly consistent iterator and O(n) size()',
    ],
  }),
  q({
    questionId: 'CON-CLQ-002',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'How is ConcurrentLinkedQueue implemented internally?',
    hint: 'Based on the classic **Michael-Scott (1996) non-blocking linked queue algorithm** — a singly linked list of `Node<E>` with **`volatile` `head` / `tail` pointers**, **lagging `head`/`tail` updates (hops = 2)** to cut CAS writes in half, and **CAS (`VarHandle`)**!',
    mentalModel:
      'Impress your interviewer with the **3 clever JDK optimizations** inside `ConcurrentLinkedQueue`:\n1. **Singly linked `Node<E>`** where both `item` and `next` are `volatile` (updated via `VarHandle.compareAndSet`).\n2. **Slack / Lagging `head` and `tail` pointers (Hops Optimization):** Unlike textbook Michael-Scott (which CAS-updates `tail` on *every* insert), Java only updates `head` and `tail` **every second node (when 2+ hops behind)**! That cuts expensive global CAS writes on `head`/`tail` in **half**, dramatically boosting multi-core scalability!\n3. **Self-linking on unlink:** When a node is dequeued, its `next` pointer is set to **`this`** (itself) so GC doesn’t retain long chains of dead nodes and concurrent iterators know they hit an unlinked node.',
    answerMarkdown: [
      '- Implements a variant of the **Michael-Scott lock-free linked queue**.',
      '- `Node<E>` has `volatile E item` and `volatile Node<E> next`, updated via **`VarHandle` CAS**.',
      '- **Lagging `head` and `tail` (slack optimization):** `head` and `tail` are **not** always pointing to the exact first/last node — they update lazily (every ~2 hops) to halve CAS contention on hot pointers.',
      '- **GC safety:** Unlinked nodes self-link (`node.next = node`) to avoid retaining garbage chains.',
    ].join('\n'),
    codeSnippet: `// Simplified conceptual diagram of ConcurrentLinkedQueue's lagging tail optimization:
//
// Initial:
//   head -> [null] <- tail        (dummy sentinel node)
//
// After offer("A") (1 hop from tail -> DO NOT CAS tail yet! Saves 1 global CAS!):
//   head -> [null] -> ["A"]
//             ^
//            tail  (lags 1 node behind!)
//
// After offer("B") (2 hops from tail -> NOW CAS-advance tail forward to "B"!):
//   head -> [null] -> ["A"] -> ["B"] <- tail
//
// Key invariants:
//  1. Every live element is reachable from head by following .next pointers.
//  2. The true tail is the node with next == null (always reachable from tail).
//  3. Because head/tail lag slightly, size() cannot simply read a counter;
//     it must traverse nodes from head to null -> O(n) and weakly consistent!`,
    rubric: [
      'Names Michael-Scott lock-free queue algorithm',
      'Explains volatile item/next + VarHandle/CAS updates',
      'Explains lagging head/tail (hops) optimization reducing CAS contention',
    ],
  }),
  q({
    questionId: 'CON-CLQ-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ConcurrentLinkedQueue achieve thread safety without using locks?',
    hint: 'By combining **3 lock-free building blocks**: **`volatile` fields** (memory visibility/ordering), **atomic CAS loops** (`compareAndSet` — retry on conflict instead of blocking!), and **cooperative pointer advancement**!',
    mentalModel:
      'Instead of *pessimistic locking* (*“Stop everyone else while I mutate the queue!”*), `ConcurrentLinkedQueue` uses **optimistic CAS retries**:\n1. **`volatile` reads & writes** give JMM happens-before visibility across CPU cores without mutexes.\n2. **Atomic CAS (`compareAndSet`)** executes as a single CPU instruction (`LOCK CMPXCHG` on x86) — if two threads race to link a node at the tail, **one succeeds immediately** and **the loser simply reads the new tail and retries** (no OS sleep/context switch!).\n3. **Wait-free helping:** If a thread stalls right after linking a new node but before advancing `tail`, another thread sees the lagging tail and advances it cooperatively — so **one slow thread never blocks the rest!**',
    answerMarkdown: [
      '- **`volatile` references** (`head`, `tail`, `node.item`, `node.next`) guarantee cross-thread **memory visibility**.',
      '- **Atomic CAS retry loops** (`compareAndSet` via `VarHandle`) perform updates atomically in hardware without OS mutexes.',
      '- **Cooperative helping:** Any thread encountering a lagging `head`/`tail` helps advance it — ensuring **system-wide forward progress**.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.atomic.AtomicReference;

// Educational lock-free CAS retry pattern (same principle used inside ConcurrentLinkedQueue):
public class LockFreeCasDemo {
    record Node(String value, AtomicReference<Node> next) {
        Node(String value) { this(value, new AtomicReference<>(null)); }
    }

    public static void main(String[] args) {
        AtomicReference<Node> tail = new AtomicReference<>(new Node("DUMMY"));
        Node newNode = new Node("MSG-1");

        // Optimistic CAS loop: no synchronized, no ReentrantLock!
        while (true) {
            Node currentTail = tail.get();
            Node tailNext = currentTail.next().get();

            if (tailNext == null) {
                // Step 1: Try to atomically attach newNode as currentTail.next
                if (currentTail.next().compareAndSet(null, newNode)) {
                    // Step 2: Best-effort advance tail (even if another thread fails/lags, others help!)
                    tail.compareAndSet(currentTail, newNode);
                    System.out.println("CAS-linked: " + newNode.value());
                    break;
                }
                // Lost the CAS race -> another producer attached first; simply retry!
            } else {
                // Cooperative helping: advance lagging tail before retrying!
                tail.compareAndSet(currentTail, tailNext);
            }
        }
    }
}
/*
Expected Output:
CAS-linked: MSG-1
*/`,
    rubric: [
      'Explains volatile visibility, atomic CAS retry loops, and cooperative helping',
      'Contrasts optimistic non-blocking retry vs pessimistic OS blocking',
    ],
  }),
  q({
    questionId: 'CON-CLQ-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of CAS (Compare-And-Swap) operations in ConcurrentLinkedQueue?',
    hint: 'CAS (`expected`, `newValue`) **atomically updates a reference (`next`, `item`, `head`, `tail`) ONLY if nobody else modified it first** — guaranteeing **linearizable, race-free node insertion and removal** with zero locks!',
    mentalModel:
      'Think of CAS as the single **atomic hardware handshake** that makes lock-free queues possible: `compareAndSet(expected, update)` says to the CPU: *"Only swap this pointer to `update` if it STILL equals `expected`; tell me `true` if I won or `false` if another thread beat me."* Inside `ConcurrentLinkedQueue`, CAS drives **every** critical mutation:\n- **Enqueue (`offer`):** `CAS(tail.next, null, newNode)` — guarantees exactly one winner appends at the end.\n- **Dequeue (`poll`):** `CAS(node.item, item, null)` — guarantees **exactly one consumer** claims each element (no double-processing!).\n- **Pointer maintenance:** `CAS(head, h, next)` and `CAS(tail, t, newTail)` — lazily advances head/tail without locks.',
    answerMarkdown: [
      '- **`CAS(expected, newValue)`** maps to a single atomic CPU instruction (`LOCK CMPXCHG` on x86).',
      '- **3 exact roles in `ConcurrentLinkedQueue`:**',
      '  1. **Append node (`offer`):** `CAS(p.next, null, newNode)` ensures no lost inserts.',
      '  2. **Claim element (`poll`):** `CAS(p.item, item, null)` ensures no element is ever consumed twice.',
      '  3. **Advance pointers:** `CAS(tail, ...)` and `CAS(head, ...)` update lagging pointers safely.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.atomic.AtomicReference;

public class CasClaimElementDemo {
    public static void main(String[] args) throws InterruptedException {
        // Simulate 2 consumers racing to claim the SAME single node.item via CAS!
        AtomicReference<String> nodeItem = new AtomicReference<>("ORDER-999");

        Runnable consumer = () -> {
            String expected = nodeItem.get();
            if (expected != null && nodeItem.compareAndSet(expected, null)) {
                // ONLY ONE thread can ever flip "ORDER-999" -> null!
                System.out.println(Thread.currentThread().getName() + " WON the CAS and claimed " + expected);
            } else {
                System.out.println(Thread.currentThread().getName() + " LOST the CAS — moves to next node!");
            }
        };

        Thread c1 = new Thread(consumer, "Consumer-1");
        Thread c2 = new Thread(consumer, "Consumer-2");
        c1.start(); c2.start();
        c1.join(); c2.join();
    }
}
/*
Expected Output (guaranteed EXACTLY ONE winner, zero locks!):
Consumer-1 WON the CAS and claimed ORDER-999
Consumer-2 LOST the CAS — moves to next node!
*/`,
    rubric: [
      'Explains CAS atomically checks expected value and swaps',
      'Covers all 3 roles: link newNode, claim node.item (no duplicates), and advance head/tail',
    ],
  }),
  q({
    questionId: 'CON-CLQ-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ConcurrentLinkedQueue handle concurrent insertion by multiple producer threads?',
    hint: 'Every producer **walks from `tail` to find the true last node (`next == null`)**, tries **`CAS(p.next, null, newNode)`** — **winner links in**, **losers loop to the new end and retry**, and **`tail` advances lazily every 2+ hops**!',
    mentalModel:
      'Trace 2 producers (`P1` and `P2`) calling `offer("X")` and `offer("Y")` at the exact same nanosecond:\n1. Both allocate their own `Node` (`newNodeX`, `newNodeY`).\n2. Both read `tail` and walk forward until they see `p.next == null`.\n3. Both fire **`CAS(p.next, null, myNode)`**.\n4. **P1 wins!** `p.next` becomes `newNodeX`. `P1` checks if `p != t` (lagging by 1+ hop) — if so, it calls `CAS(tail, t, newNodeX)` to catch `tail` up.\n5. **P2’s CAS returns `false`!** Instead of blocking or sleeping, `P2` simply follows `p.next` to `newNodeX`, sees `newNodeX.next == null`, and retries `CAS(newNodeX.next, null, newNodeY)` — **succeeding immediately!** Neither thread ever acquired a lock, and **zero items are lost!**',
    answerMarkdown: [
      '- Each producer allocates its `Node<E>` and locates the current end node where `p.next == null`.',
      '- Producers race on **`CAS(p.next, null, newNode)`**.',
      '- **Winner** inserts its node (and lazily CAS-advances `tail` if `p != t`).',
      '- **Losers** advance `p` forward to the newly inserted node and retry — **zero blocking, zero lost writes**.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class MultiProducerClqDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentLinkedQueue<String> clq = new ConcurrentLinkedQueue<>();
        int producers = 8, itemsEach = 10_000;

        CountDownLatch startGun = new CountDownLatch(1);
        CountDownLatch done = new CountDownLatch(producers);
        ExecutorService pool = Executors.newFixedThreadPool(producers);

        for (int p = 0; p < producers; p++) {
            int pid = p;
            pool.execute(() -> {
                try {
                    startGun.await(); // Force ALL 8 producers to collide at the exact same instant!
                    for (int i = 0; i < itemsEach; i++) {
                        clq.offer("P" + pid + "-" + i); // Lock-free CAS retry loop handles all races!
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            });
        }

        startGun.countDown(); // FIRE!
        done.await();
        pool.shutdown();

        // Exact count ONLY safe to call after ALL modifiers have stopped!
        System.out.println("Expected: " + (producers * itemsEach) + ", Actual: " + clq.size());
    }
}
/*
Expected Output (all 80,000 concurrent inserts preserved with ZERO locks!):
Expected: 80000, Actual: 80000
*/`,
    rubric: [
      'Traces CAS race at p.next == null',
      'Explains loser retries by advancing to winner node',
      'Mentions lazy tail advancement',
    ],
  }),
  q({
    questionId: 'CON-CLQ-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does ConcurrentLinkedQueue handle concurrent removal by multiple consumer threads?',
    hint: 'Consumers walk from `head` looking for the first node with **`item != null`**, race on **`CAS(p.item, item, null)`** — **exactly one winner returns `item`**, **losers skip to `p.next`**, and **`head` is lazily advanced**!',
    mentalModel:
      'Removing from `ConcurrentLinkedQueue` is a **two-step lock-free dance**:\n1. A consumer reads `p = head` and scans forward for the first node where `item != null`.\n2. It fires **`CAS(p.item, item, null)`**.\n   - **Winner (`true`):** It **exclusively owns** that element! If it walked past `head`, it calls `updateHead(h, next)` to lazily move `head` forward (and self-links the old `head.next = head` so GC collects it cleanly).\n   - **Loser (`false`):** Another consumer already claimed `p` — so the loser simply jumps to `p.next` and tries the next node!\n3. If it reaches `next == null` without finding a non-null `item`, the queue is empty and `poll()` returns **`null` immediately**!',
    answerMarkdown: [
      '- Consumers scan from `head` for the first node with a non-null `item`.',
      '- Race atomically with **`CAS(p.item, item, null)`**.',
      '- **Winner** returns `item` (guaranteed **exactly-once** delivery!) and lazily advances `head` when hops allow.',
      '- **Losers** advance to `p.next` and retry; return **`null`** if the end is reached.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;

public class MultiConsumerNoDuplicatesDemo {
    public static void main(String[] args) throws InterruptedException {
        ConcurrentLinkedQueue<Integer> clq = new ConcurrentLinkedQueue<>();
        int totalItems = 50_000;
        for (int i = 0; i < totalItems; i++) clq.offer(i);

        // Concurrent Set verifies NO element is ever returned to 2 consumers!
        Set<Integer> seen = ConcurrentHashMap.newKeySet();
        int consumers = 6;
        CountDownLatch done = new CountDownLatch(consumers);
        ExecutorService pool = Executors.newFixedThreadPool(consumers);

        for (int c = 0; c < consumers; c++) {
            pool.execute(() -> {
                try {
                    Integer item;
                    while ((item = clq.poll()) != null) {
                        if (!seen.add(item)) {
                            throw new IllegalStateException("DUPLICATE consumed: " + item);
                        }
                    }
                } finally {
                    done.countDown();
                }
            });
        }

        done.await();
        pool.shutdown();
        System.out.println("Unique items consumed (zero duplicates): " + seen.size()); // 50000
    }
}
/*
Expected Output:
Unique items consumed (zero duplicates): 50000
*/`,
    rubric: [
      'Explains CAS(p.item, item, null) prevents duplicate consumption',
      'Explains loser moves to p.next and lazy head advancement',
    ],
  }),
  q({
    questionId: 'CON-CLQ-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is ConcurrentLinkedQueue considered a lock-free data structure?',
    hint: '**Formal computer science definition:** **Lock-free ≠ just "no `synchronized` keyword"!** It guarantees **system-wide forward progress** — even if any thread pauses or dies mid-operation, **at least one other thread finishes in a finite number of steps**!',
    mentalModel:
      'Many candidates stop at *"Because it doesn’t use `synchronized` or `ReentrantLock`."* Give the **true textbook answer** and watch the interviewer nod:\n- **Lock-based:** If the thread holding the lock gets descheduled by the OS (or hits a GC safepoint / crashes), **every other thread stalls** waiting for it.\n- **Lock-free (non-blocking progress guarantee):** `ConcurrentLinkedQueue` uses **CAS loops + cooperative helping** (no thread ever holds a mutex!). Even if Thread A is suspended in the middle of linking a node or advancing `tail`, Threads B and C can **still complete `offer()`/`poll()` in a finite number of steps** — guaranteeing **at least one thread always makes progress**!\n- **Bonus distinction:** *Lock-free* guarantees **at least one** thread makes progress (individual threads *can* theoretically retry many times under extreme contention); *wait-free* is even stronger (guarantees **every** thread finishes in bounded steps).',
    answerMarkdown: [
      '- Uses **zero mutexes** (`synchronized` or `Lock`) — relies on atomic **CAS** instructions.',
      '- **Progress guarantee:** Even if a thread is suspended or delayed mid-operation, **other threads still make forward progress** in a finite number of steps (no blocking, no deadlocks, no priority inversion!).',
      '- **Distinction:** **Lock-free** guarantees *at least one* thread completes (vs **wait-free**, which guarantees *every* thread completes in bounded steps).',
    ].join('\n'),
    codeSnippet: `// Compare progress guarantees:
//
// 1. Lock-based (ArrayBlockingQueue / LinkedBlockingQueue):
//    Thread A acquires ReentrantLock -> OS pauses Thread A
//    Thread B calls put()  -> BLOCKED waiting for Thread A!
//    Thread C calls take() -> BLOCKED waiting for Thread A!
//    (Zero system progress while Thread A is paused!)
//
// 2. Lock-free (ConcurrentLinkedQueue):
//    Thread A loses CPU right after CAS(p.next, null, nodeA) before updating tail
//    Thread B calls offer() -> sees lagging tail, HELPS advance tail, inserts nodeB!
//    Thread C calls poll()  -> claims nodeA immediately!
//    (System keeps making forward progress — no deadlock, no lock contention wait!)`,
    rubric: [
      'Goes beyond "no synchronized" to explain system-wide forward progress guarantee',
      'Distinguishes lock-free vs wait-free',
    ],
  }),
  q({
    questionId: 'CON-CLQ-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between ConcurrentLinkedQueue and LinkedBlockingQueue?',
    hint: '5 killer contrasts: **Blocking (NO vs YES)**, **Synchronization (Lock-free CAS vs 2 `ReentrantLock`s)**, **Boundedness (ALWAYS unbounded vs optional bound)**, **`size()` complexity (`O(n)` vs `O(1)`)**, **Use case (non-blocking event queue vs producer-consumer backpressure)**!',
    mentalModel:
      'Pick cleanly in 2 seconds:\n- **Need `put()`/`take()` blocking, timeouts, or bounded memory?** → **Bounded `LinkedBlockingQueue(cap)`**!\n- **Never want to block threads, want lock-free CAS speed & non-blocking `poll()`?** → **`ConcurrentLinkedQueue`** (just add your own bound/backpressure if producers can outrun consumers!).',
    answerMarkdown: [
      '| Feature | `ConcurrentLinkedQueue` | `LinkedBlockingQueue` |',
      '| --- | --- | --- |',
      '| **Synchronization** | **Lock-free CAS** (`VarHandle`) | **2 `ReentrantLock`s** (`putLock`, `takeLock`) |',
      '| **Blocking (`put`/`take`)?** | **No** (not a `BlockingQueue`) | **Yes** |',
      '| **Capacity** | **Always unbounded** | Optionally bounded (default `Integer.MAX_VALUE`) |',
      '| **`size()` complexity** | **`O(n)`** (full traversal, approximate) | **`O(1)`** (`AtomicInteger count`) |',
      '| **Empty `poll()`** | Returns `null` immediately | Returns `null` (or waits with timeout) |',
      '| **Best for** | Non-blocking event queues, Netty, async logs | Producer-consumer with backpressure |',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class ClqVsLbqDemo {
    public static void main(String[] args) {
        // Non-blocking, lock-free, ALWAYS unbounded, O(n) size():
        ConcurrentLinkedQueue<String> clq = new ConcurrentLinkedQueue<>();
        clq.offer("evt-1");
        System.out.println("CLQ poll: " + clq.poll() + " | empty poll: " + clq.poll()); // evt-1, null

        // Blocking, 2-lock, BOUNDED safely, O(1) size():
        BlockingQueue<String> lbq = new LinkedBlockingQueue<>(100);
        lbq.offer("job-1");
        System.out.println("LBQ size=" + lbq.size() + " | remCap=" + lbq.remainingCapacity()); // 1, 99
    }
}
/*
Expected Output:
CLQ poll: evt-1 | empty poll: null
LBQ size=1 | remCap=99
*/`,
    rubric: [
      'Compares blocking support, CAS vs 2 locks, boundedness, O(n) vs O(1) size(), and use cases',
    ],
  }),
  q({
    questionId: 'CON-CLQ-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does ConcurrentLinkedQueue not support blocking operations like put() and take()?',
    hint: '**Two reasons:** (1) It is **unbounded**, so `put()` would never block anyway; (2) **Blocking requires OS parking/wakeup coordination (locks + `Condition`s / `LockSupport`)**, which fundamentally contradicts its **lock-free, non-blocking design**!',
    mentalModel:
      'Blocking a thread means **suspending it in the OS scheduler until another thread signals it** (`Condition.await()` / `signal()` or `LockSupport.park()` / `unpark()`). `ConcurrentLinkedQueue` specifically trades away blocking so that **no thread is ever suspended** — guaranteeing ultra-low tail latency and lock-free forward progress! If you need blocking `put()`/`take()`, Java provides the **`BlockingQueue`** family (`ArrayBlockingQueue`, `LinkedBlockingQueue`, `SynchronousQueue`) and **`LinkedTransferQueue`** (which supports *both* lock-free non-blocking ops AND blocking `take()`/`transfer()`!).',
    answerMarkdown: [
      '- **`put()` makes no sense:** `ConcurrentLinkedQueue` is **unbounded**, so it never fills up.',
      '- **`take()` conflicts with lock-free design:** Parking and waking sleeping threads requires lock/condition/wait-queue machinery, adding latency and OS context-switch overhead.',
      '- **Need blocking + lock-free-style speed?** Look at **`LinkedTransferQueue`** (supports both non-blocking `offer`/`poll` and blocking `take`/`transfer`!).',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class NonBlockingVsTransferQueueDemo {
    public static void main(String[] args) throws InterruptedException {
        // ConcurrentLinkedQueue implements Queue (NOT BlockingQueue) -> NO put() or take()!
        ConcurrentLinkedQueue<String> clq = new ConcurrentLinkedQueue<>();
        System.out.println("CLQ implements BlockingQueue? " + (clq instanceof BlockingQueue)); // false

        // Want non-blocking offer() + blocking take() in a lock-free-friendly queue?
        // Use LinkedTransferQueue!
        TransferQueue<String> ltq = new LinkedTransferQueue<>();
        ltq.offer("Async-Event"); // Never blocks!
        String taken = ltq.take(); // Blocks efficiently without busy-waiting if empty!
        System.out.println("LinkedTransferQueue delivered: " + taken);
    }
}
/*
Expected Output:
CLQ implements BlockingQueue? false
LinkedTransferQueue delivered: Async-Event
*/`,
    rubric: [
      'Notes unbounded queue means put() would never block',
      'Explains parking/wakeup contradicts non-blocking lock-free design',
      'Bonus: mentions LinkedTransferQueue',
    ],
  }),
  q({
    questionId: 'CON-CLQ-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you call size() on a ConcurrentLinkedQueue while other threads are modifying it?',
    hint: '**BIG interview trap!** `size()` is **`O(n)`** (walks every node from `head` to `tail`!), **NOT atomic**, and returns only an **approximate snapshot** — because elements can be added/removed **while** it’s counting! Always use **`isEmpty()` (`O(1)`)** instead of `size() == 0`!',
    mentalModel:
      'Why doesn’t `ConcurrentLinkedQueue` just keep an `AtomicInteger size`? Because updating a single global `AtomicInteger` on *every* `offer()` and `poll()` would create a **massive CPU cache-line bottleneck**, destroying its lock-free scalability! Instead, `size()` traverses the linked list from `first()` to `null` counting non-null items — which means:\n1. **Time complexity is `O(n)`** (catastrophically slow on a queue with 1,000,000 items!).\n2. **Not a consistent snapshot:** By the time `size()` returns `500`, the actual size might be `420` or `700`.\n3. **Never write `if (queue.size() == 0)`** — call **`queue.isEmpty()`** instead (just checks `first() == null`, which is **`O(1)`**)!',
    answerMarkdown: [
      '- **`O(n)` traversal:** Walks the entire linked list from `head` to end.',
      '- **NOT atomic / approximate:** Concurrent `offer()` and `poll()` calls mutate the queue mid-traversal, so the returned count may already be stale or slightly inaccurate.',
      '- **Performance trap:** Calling `size()` inside a tight loop destroys throughput!',
      '- **Fix:** Use **`isEmpty()` (`O(1)`)** to check emptiness, or maintain a separate **`LongAdder`** counter for monitoring.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;
import java.util.concurrent.atomic.LongAdder;

public class ClqSizeTrapDemo {
    public static void main(String[] args) {
        ConcurrentLinkedQueue<String> queue = new ConcurrentLinkedQueue<>();
        LongAdder approxSize = new LongAdder(); // O(1) low-contention monitoring counter!

        // On offer:
        queue.offer("event-1");
        approxSize.increment();

        // WITHOUT isEmpty (SLOW O(n) traversal!):
        if (queue.size() == 0) {
            System.out.println("Slow check");
        }

        // WITH isEmpty (FAST O(1) check!):
        if (!queue.isEmpty()) {
            String item = queue.poll();
            if (item != null) approxSize.decrement();
            System.out.println("Processed: " + item + " | approxSize=" + approxSize.sum());
        }
    }
}
/*
Expected Output:
Processed: event-1 | approxSize=0
*/`,
    rubric: [
      'States size() is O(n) and NOT atomic/consistent',
      'Explains why no global AtomicInteger counter is kept',
      'Recommends isEmpty() (O(1)) and LongAdder for approximate tracking',
    ],
  }),
  q({
    questionId: 'CON-CLQ-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can ConcurrentLinkedQueue contain null elements? Why or why not?',
    hint: '**NO — throws `NullPointerException`!** Because **(1) `poll()`/`peek()` return `null` for an empty queue**, and **(2) internally, `node.item == null` literally marks a node as *already dequeued (logically deleted)*!**',
    mentalModel:
      'Two rock-solid reasons (mention **both** to stand out!):\n1. **API contract:** `poll()` and `peek()` return **`null`** to mean *“queue is empty.”*\n2. **Internal algorithm invariant:** Remember how `poll()` claims a node? It executes **`CAS(node.item, item, null)`**! So **`item == null` is literally the internal tombstone** meaning *"this node has already been removed by a consumer!"* Storing real `null` elements would completely break the lock-free Michael-Scott algorithm!',
    answerMarkdown: [
      '- **No.** Inserting `null` immediately throws **`NullPointerException`**.',
      '- **Reason 1 (API):** `poll()` and `peek()` use `null` as the empty-queue sentinel.',
      '- **Reason 2 (Internals):** `node.item == null` marks a **logically deleted/dequeued node** in the lock-free CAS algorithm.',
      '- **Workaround:** Wrap optional values in **`Optional<E>`**.',
    ].join('\n'),
    codeSnippet: `import java.util.Optional;
import java.util.concurrent.ConcurrentLinkedQueue;

public class ClqNoNullsDemo {
    public static void main(String[] args) {
        ConcurrentLinkedQueue<String> raw = new ConcurrentLinkedQueue<>();
        try {
            raw.offer(null); // Throws NullPointerException!
        } catch (NullPointerException ex) {
            System.out.println("raw.offer(null) threw NullPointerException!");
        }

        // Workaround: wrap values in Optional<String>
        ConcurrentLinkedQueue<Optional<String>> safe = new ConcurrentLinkedQueue<>();
        safe.offer(Optional.empty());
        safe.offer(Optional.of("real-data"));

        System.out.println("1st poll: " + safe.poll()); // Optional.empty (NOT an empty queue!)
        System.out.println("2nd poll: " + safe.poll()); // Optional[real-data]
        System.out.println("3rd poll: " + safe.poll()); // null (truly empty queue!)
    }
}
/*
Expected Output:
raw.offer(null) threw NullPointerException!
1st poll: Optional.empty
2nd poll: Optional[real-data]
3rd poll: null
*/`,
    rubric: [
      'States NullPointerException is thrown',
      'Gives both API sentinel reason AND internal CAS deletion tombstone reason',
    ],
  }),
  q({
    questionId: 'CON-CLQ-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application has multiple producer and consumer threads, and you need a thread-safe queue without blocking threads. How would you use ConcurrentLinkedQueue?',
    hint: 'Share a single **`ConcurrentLinkedQueue`**, let producers call **`offer()`** (non-blocking), let consumers drain via **`poll()`** (stop when `null` or schedule periodically / event-driven) — **and track an approximate count with `LongAdder`** if you need memory guardrails!',
    mentalModel:
      'Wire all producers straight to `queue.offer(event)` — zero locks, zero parking. On the consumer side, drain batches in a loop `while ((item = queue.poll()) != null)` (ideal for scheduled flushers like async metrics/loggers or event loops like Netty!). Avoid an unbounded tight `while (true) poll()` busy-spin on empty queues (it burns 100% CPU!) — instead trigger drain on a short scheduled tick or signal with a `Semaphore` / `LockSupport`.',
    answerMarkdown: [
      '- Share one **`ConcurrentLinkedQueue<Event>`** across all producers and consumers.',
      '- Producers enqueue non-blockingly via **`offer(event)`**.',
      '- Consumers drain via **`while ((e = queue.poll()) != null)`** (no blocking, no `ConcurrentModificationException`).',
      '- Avoid pure busy-spinning when idle — use a scheduled flusher or lightweight wakeup signal.',
    ].join('\n'),
    codeSnippet: `import java.util.*;
import java.util.concurrent.*;

public class NonBlockingEventBusDemo {
    private final ConcurrentLinkedQueue<String> buffer = new ConcurrentLinkedQueue<>();

    // Any producer thread calls this: NEVER blocks, lock-free CAS!
    public void publish(String event) {
        buffer.offer(event);
    }

    // Scheduled consumer flushes everything currently queued in one non-blocking sweep:
    public List<String> flushBatch(int maxBatch) {
        List<String> batch = new ArrayList<>(maxBatch);
        String event;
        while (batch.size() < maxBatch && (event = buffer.poll()) != null) {
            batch.add(event);
        }
        return batch;
    }

    public static void main(String[] args) throws InterruptedException {
        NonBlockingEventBusDemo bus = new NonBlockingEventBusDemo();
        ScheduledExecutorService flusher = Executors.newSingleThreadScheduledExecutor();

        // Drain every 100ms instead of spinning at 100% CPU!
        flusher.scheduleAtFixedRate(() -> {
            List<String> batch = bus.flushBatch(100);
            if (!batch.isEmpty()) System.out.println("Flushed batch: " + batch);
        }, 50, 100, TimeUnit.MILLISECONDS);

        bus.publish("login");
        bus.publish("purchase");
        bus.publish("logout");
        Thread.sleep(200);
        flusher.shutdown();
    }
}
/*
Expected Output:
Flushed batch: [login, purchase, logout]
*/`,
    rubric: [
      'Shows non-blocking offer() and poll() drain loop',
      'Avoids 100% CPU busy-spin on idle queue',
    ],
  }),
  q({
    questionId: 'CON-CLQ-013',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application experiences high contention when multiple threads insert elements simultaneously. How does the lock-free design of ConcurrentLinkedQueue help, and what limitations remain?',
    hint: '**Helps:** Zero OS blocking/context switches, cooperative tail advancement, **lagging `head`/`tail` halves CAS writes**. **Limitations:** **CAS retry storms** under extreme contention, **CPU cache-line bouncing (false sharing)** on `tail`, **per-insert `Node` GC churn**, and **unbounded OOM risk**!',
    mentalModel:
      'Be balanced like a senior performance engineer:\n- **How it wins:** Eliminates mutex acquisition, OS thread parking, lock convoying, and priority inversion — especially great when threads come and go quickly or spikes are brief.\n- **Where it STILL hurts:**\n  1. **CAS retry spinning:** When 64 cores hammer `tail.next` simultaneously, 63 lose each CAS round and burn CPU retrying!\n  2. **Cache-line bouncing:** The `tail` reference bounces across CPU L1/L2 caches constantly (MESI invalidations).\n  3. **GC allocation:** Every `offer()` allocates a new `Node<E>` object.\n  4. **Unbounded:** No built-in backpressure.\n- **Next-level alternatives:** **JCTools (`MpmcArrayQueue`)** or **LMAX Disruptor** (bounded, pre-allocated ring buffer with cache-line padding)!',
    answerMarkdown: [
      '- **How lock-free helps:** No OS parking/context switches, no lock convoying, cooperative helping, and lazy `head`/`tail` updates reduce CAS frequency.',
      '- **Remaining limitations:**',
      '  - **CAS retry storms** under extreme multi-core contention (wasted CPU cycles).',
      '  - **Cache-line bouncing** on the shared tail node.',
      '  - **GC pressure** from allocating a `Node<E>` on every insert.',
      '  - **Unbounded memory** (no native backpressure).',
      '- **Extreme-scale alternatives:** Bounded ring buffers with padding (**LMAX Disruptor**, **JCTools `MpmcArrayQueue`**).',
    ].join('\n'),
    codeSnippet: `// Contention comparison mental model (64 concurrent producers):
//
// 1. Single-lock ArrayBlockingQueue:
//    1 runs, 63 parked by OS -> heavy context-switch latency!
//
// 2. ConcurrentLinkedQueue:
//    No OS parking! Great up to moderate/high contention.
//    Under EXTREME contention -> CAS retry storm + cache-line ping-pong + Node GC!
//
// 3. Mitigation strategies in real systems:
//    - Shard into N queues (striped queues per producer hash / core!)
//    - Batch events locally before calling offer()
//    - Use LMAX Disruptor / JCTools MpscArrayQueue for ultra-low-latency pipelines`,
    rubric: [
      'Explains lock-free advantages AND CAS retry storms, cache-line bouncing, GC churn, unboundedness',
      'Mentions sharding/batching or Disruptor/JCTools alternatives',
    ],
  }),
  q({
    questionId: 'CON-CLQ-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to process events asynchronously, but consumers should not wait when the queue is empty. Would you choose ConcurrentLinkedQueue or BlockingQueue? Why?',
    hint: '**`ConcurrentLinkedQueue`!** Consumers call **`poll()`**, get **`null` immediately** if empty (never park/wait), and move on to other work — **zero lock overhead**! (Only pick `BlockingQueue` if you also need a **hard capacity bound**!)',
    mentalModel:
      'If consumers should **never wait** when empty (e.g., an event loop, periodic batch flusher, or worker doing multiple chores that just checks for new events once per tick), **`ConcurrentLinkedQueue`** is the cleanest, fastest choice: `poll()` is **lock-free and returns `null` immediately**! Add a separate atomic counter if you need a soft cap on queue size — otherwise if strict boundedness matters more than lock-free speed, pick bounded `ArrayBlockingQueue` / `LinkedBlockingQueue` and call non-blocking `poll()`.',
    answerMarkdown: [
      '- **Choice:** **`ConcurrentLinkedQueue`**.',
      '- **Why:** Lock-free CAS, zero mutex overhead, and `poll()` returns **`null` immediately** when empty.',
      '- **Exception:** Choose a bounded `BlockingQueue` (using non-blocking `poll()`) if you **must** enforce a strict memory bound natively.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.ConcurrentLinkedQueue;

public class NonWaitingConsumerDemo {
    public static void main(String[] args) {
        ConcurrentLinkedQueue<String> events = new ConcurrentLinkedQueue<>();
        events.offer("metric-cpu");
        events.offer("metric-mem");

        // Consumer drains whatever is available and moves on IMMEDIATELY when empty:
        for (int tick = 1; tick <= 3; tick++) {
            String evt = events.poll(); // Never blocks!
            if (evt != null) {
                System.out.println("Tick " + tick + ": processed " + evt);
            } else {
                System.out.println("Tick " + tick + ": queue empty — doing other work immediately!");
            }
        }
    }
}
/*
Expected Output:
Tick 1: processed metric-cpu
Tick 2: processed metric-mem
Tick 3: queue empty — doing other work immediately!
*/`,
    rubric: [
      'Chooses ConcurrentLinkedQueue for non-waiting consumers',
      'Notes bounded BlockingQueue + poll() alternative if strict memory cap needed',
    ],
  }),
  q({
    questionId: 'CON-CLQ-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your application uses ConcurrentLinkedQueue.size() to decide whether to accept more tasks. Why could this approach cause concurrency issues, and what would you use instead?',
    hint: '**Two fatal bugs:** **(1) Check-then-act race condition** (`if (q.size() < 100) q.offer(t)` allows way over 100!) and **(2) `O(n)` traversal bottleneck** on every insert! Fix with **`ArrayBlockingQueue` / bounded `LinkedBlockingQueue`** (atomic capacity check) or a **`Semaphore(100)`**!',
    mentalModel:
      'Writing `if (queue.size() < MAX) { queue.offer(task); }` is a **double anti-pattern** on `ConcurrentLinkedQueue`:\n1. **Race condition (TOCTOU — Time-of-Check to Time-of-Use):** 50 threads can *all* call `size()`, *all* see `99 < 100`, and *all* call `offer()` — pushing the queue to **149** (and under bursts, way higher!).\n2. **Catastrophic `O(n)` cost:** `size()` walks the entire linked list on *every single insert* — turning `N` inserts into **`O(N²)`**!\n\n**Two clean fixes:**\n- **Best fix:** Replace with a **bounded `BlockingQueue`** (`new ArrayBlockingQueue<>(100)` or `new LinkedBlockingQueue<>(100)`) and just call **`queue.offer(task)`** — atomic capacity check in **`O(1)`**!\n- **Keep `ConcurrentLinkedQueue` + `Semaphore(100)`** (or `AtomicInteger` CAS reservation loop) to enforce a hard bound **outside** the queue in **`O(1)`**!',
    answerMarkdown: [
      '- **Bug 1 — TOCTOU race condition:** Multiple threads pass `size() < MAX` simultaneously and all enqueue past the limit.',
      '- **Bug 2 — `O(n)` performance collapse:** Every call to `size()` traverses the whole queue (`O(N²)` total work!).',
      '- **Fix 1 (Recommended):** Use **`ArrayBlockingQueue(MAX)`** or bounded **`LinkedBlockingQueue(MAX)`** with atomic `offer(task)`.',
      '- **Fix 2 (Keep lock-free CLQ):** Guard inserts with **`Semaphore(MAX)`** (`tryAcquire()` before `offer()`, `release()` after `poll()`) or an `AtomicInteger` CAS counter.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class SafeQueueBoundDemo {
    public static void main(String[] args) {
        // WITHOUT fix (BROKEN: O(n) + check-then-act race allows > MAX!):
        // if (clq.size() < MAX) clq.offer(task);

        // FIX 1 (Cleanest!): Bounded BlockingQueue checks capacity atomically in O(1)
        BlockingQueue<String> bounded = new ArrayBlockingQueue<>(2);
        System.out.println("ABQ offer 1: " + bounded.offer("T1")); // true
        System.out.println("ABQ offer 2: " + bounded.offer("T2")); // true
        System.out.println("ABQ offer 3: " + bounded.offer("T3")); // false (atomic!)

        // FIX 2 (Keep ConcurrentLinkedQueue + O(1) Semaphore permit bound!):
        ConcurrentLinkedQueue<String> clq = new ConcurrentLinkedQueue<>();
        Semaphore limit = new Semaphore(2);

        boolean ok1 = limit.tryAcquire() && clq.offer("T1");
        boolean ok2 = limit.tryAcquire() && clq.offer("T2");
        boolean ok3 = limit.tryAcquire() && clq.offer("T3"); // false in O(1), race-free!
        System.out.printf("CLQ+Semaphore -> %s, %s, %s%n", ok1, ok2, ok3);

        // On consumer poll: ALWAYS release permit ONLY when poll() returned non-null!
        String consumed = clq.poll();
        if (consumed != null) limit.release();
    }
}
/*
Expected Output:
ABQ offer 1: true
ABQ offer 2: true
ABQ offer 3: false
CLQ+Semaphore -> true, true, false
*/`,
    rubric: [
      'Identifies TOCTOU check-then-act race AND O(n) performance cost',
      'Shows bounded BlockingQueue fix AND Semaphore + CLQ O(1) fix',
    ],
  }),
  q({
    questionId: 'CON-CLQ-016',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to implement a producer-consumer system where producers must never block, but consumers should avoid busy-waiting. How would you design the solution?',
    hint: 'Pick **one of two clean Java designs**: **(1) `LinkedTransferQueue`** (lock-free non-blocking `offer()` + blocking `take()` — **best built-in!**) OR **(2) `ConcurrentLinkedQueue` + `Semaphore(0)`** (`offer()` then `release()` / consumer calls `acquire()` then `poll()`)!',
    mentalModel:
      'Think through **what each side needs**:\n- **Producers:** Must **never block** (instant `offer()` — lock-free or near-lock-free).\n- **Consumers:** Must **park efficiently with zero CPU spin** when the queue is empty!\n\n**Option A (Cleanest JDK built-in — `LinkedTransferQueue`):** Producers call **`queue.offer(item)`** (never blocks!), consumers call **`queue.take()`** (parks efficiently when empty!).\n**Option B (`ConcurrentLinkedQueue` + `Semaphore(0)`):** Producer calls `queue.offer(item)` then `available.release()`; consumer calls `available.acquire()` (parks with zero CPU!) then `queue.poll()`! (Bonus: pair with a memory limit / shedding strategy if producers permanently outpace consumers.)',
    answerMarkdown: [
      '- **Option 1 (Best JDK built-in) — `LinkedTransferQueue`:** Producers call non-blocking `offer()`; consumers call blocking `take()` (zero busy-wait!).',
      '- **Option 2 — `ConcurrentLinkedQueue` + `Semaphore(0)`:** Producer does `queue.offer(item); signal.release();` while consumer does `signal.acquire(); queue.poll();`.',
      '- **Memory guardrail:** Because both are unbounded, monitor queue depth and shed/spill overload if producers sustain a faster rate than consumers.',
    ].join('\n'),
    codeSnippet: `import java.util.concurrent.*;

public class NonBlockingProducerBlockingConsumerDemo {
    public static void main(String[] args) throws InterruptedException {
        // Approach A: ConcurrentLinkedQueue + Semaphore(0)
        ConcurrentLinkedQueue<String> queue = new ConcurrentLinkedQueue<>();
        Semaphore itemsAvailable = new Semaphore(0); // Consumer parks cleanly when 0!

        Thread consumer = new Thread(() -> {
            try {
                for (int i = 0; i < 3; i++) {
                    itemsAvailable.acquire(); // Zero CPU busy-wait! Parks until producer releases
                    String msg = queue.poll();
                    System.out.println("[Consumer] Received: " + msg);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        consumer.start();

        // Producers NEVER block:
        Thread.sleep(100);
        queue.offer("Order-1"); itemsAvailable.release();
        queue.offer("Order-2"); itemsAvailable.release();
        queue.offer("Order-3"); itemsAvailable.release();
        consumer.join();

        // Approach B (Even simpler built-in!): LinkedTransferQueue
        TransferQueue<String> ltq = new LinkedTransferQueue<>();
        ltq.offer("Fast-Event");             // Never blocks producer!
        System.out.println("LTQ got: " + ltq.take()); // Consumer parks with zero busy-wait!
    }
}
/*
Expected Output:
[Consumer] Received: Order-1
[Consumer] Received: Order-2
[Consumer] Received: Order-3
LTQ got: Fast-Event
*/`,
    rubric: [
      'Shows LinkedTransferQueue OR ConcurrentLinkedQueue + Semaphore(0)',
      'Explains why producer never blocks and consumer never busy-waits',
      'Mentions unbounded memory monitoring caveat',
    ],
  }),
  // 4 Bonus sharp interview-trap MCQs
  q({
    questionId: 'CON-CLQ-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the time complexity of calling size() on a ConcurrentLinkedQueue?',
    hint: 'Does `ConcurrentLinkedQueue` keep a global `int` or `AtomicInteger` counter?',
    mentalModel:
      'No! Maintaining a single global counter would cause heavy contention. **`size()` traverses every node from head to tail**, making it **`O(n)`** and only approximate during concurrent updates!',
    answerMarkdown: '`size()` is **`O(n)`** because it traverses the linked list. Use **`isEmpty()` (`O(1)`)** to check emptiness.',
    codeSnippet: `ConcurrentLinkedQueue<String> queue = new ConcurrentLinkedQueue<>();
queue.offer("evt-1");
queue.offer("evt-2");

// SLOW: O(n) — traverses EVERY node from head to tail (and NOT atomic under concurrency!)
if (queue.size() == 0) {
    System.out.println("Don't do this in hot loops!");
}

// FAST: O(1) — simply checks whether first() == null!
if (!queue.isEmpty()) {
    System.out.println("Next item: " + queue.poll()); // evt-1
}
// Tip: maintain a separate LongAdder if you need O(1) approximate size metrics.`,
    options: [
      { id: 'A', text: 'O(1) using an AtomicInteger counter' },
      { id: 'B', text: 'O(log n)' },
      { id: 'C', text: 'O(n) via full node traversal' },
      { id: 'D', text: 'O(1) using a volatile int field' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows ConcurrentLinkedQueue.size() is O(n)'],
    tags: ['Concurrency', 'ConcurrentLinkedQueue', 'Complexity', 'MCQ'],
  }),
  q({
    questionId: 'CON-CLQ-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if Thread A iterates over a ConcurrentLinkedQueue while Thread B concurrently calls offer() and poll()?',
    hint: 'Are `java.util.concurrent` iterators *fail-fast* or *weakly consistent*?',
    mentalModel:
      '`ConcurrentLinkedQueue` iterators are **weakly consistent** — they **never throw `ConcurrentModificationException`**, reflect elements present at/after creation, and proceed safely without locking!',
    answerMarkdown: 'No exception is thrown; the iterator is **weakly consistent** and safely traverses elements without locking.',
    codeSnippet: `ConcurrentLinkedQueue<String> queue = new ConcurrentLinkedQueue<>();
queue.offer("A");
queue.offer("B");

// Weakly consistent iterator:
//  - NEVER throws ConcurrentModificationException!
//  - May or may not reflect elements added/removed after iterator creation.
for (String item : queue) {
    if ("A".equals(item)) {
        queue.offer("C"); // Safe concurrent modification during iteration!
    }
    System.out.println("Saw: " + item);
}
System.out.println("Final queue: " + queue); // [A, B, C]`,
    options: [
      { id: 'A', text: 'Throws ConcurrentModificationException immediately' },
      { id: 'B', text: 'Blocks Thread B until iteration completes' },
      { id: 'C', text: 'Safely completes using a weakly consistent iterator without throwing CME' },
      { id: 'D', text: 'Clones the entire queue array before iterating' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows ConcurrentLinkedQueue uses weakly consistent iterators'],
    tags: ['Concurrency', 'ConcurrentLinkedQueue', 'Iterator', 'MCQ'],
  }),
  q({
    questionId: 'CON-CLQ-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside ConcurrentLinkedQueue, what does node.item == null mean internally?',
    hint: 'Why can’t `ConcurrentLinkedQueue` store real `null` elements?',
    mentalModel:
      'Consumers claim elements via `CAS(node.item, item, null)`. Therefore, **`node.item == null`** is the internal sentinel meaning the node has **already been dequeued (logically deleted)**!',
    answerMarkdown: 'It marks a node whose element has **already been logically deleted / dequeued** via CAS.',
    codeSnippet: `// Inside ConcurrentLinkedQueue.poll():
// Consumers race to claim the first node whose item != null via atomic CAS:
//
//   if (item != null && p.casItem(item, null)) {
//       // THIS consumer exclusively won 'item'! (Guaranteed exactly-once delivery)
//       return item;
//   }
//
// Therefore, node.item == null is the internal tombstone meaning:
//   "This node has ALREADY been dequeued (logically deleted)!"
//
// That's why storing real null elements is impossible -> offer(null) throws NullPointerException!`,
    options: [
      { id: 'A', text: 'A user explicitly inserted a null value' },
      { id: 'B', text: 'The queue has reached maximum capacity' },
      { id: 'C', text: 'The node has already been logically removed/dequeued' },
      { id: 'D', text: 'The lock on that node is currently held by a producer' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows node.item == null marks logically deleted node'],
    tags: ['Concurrency', 'ConcurrentLinkedQueue', 'CAS', 'MCQ'],
  }),
  q({
    questionId: 'CON-CLQ-020',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement about ConcurrentLinkedQueue’s tail pointer is TRUE?',
    hint: 'Does `tail` get CAS-updated on every single `offer()` call?',
    mentalModel:
      'To halve global CAS contention, `ConcurrentLinkedQueue` allows **`tail` (and `head`) to lag behind the actual end** by a hop or two — updating `tail` only lazily when needed!',
    answerMarkdown: '`tail` is **allowed to lag behind** the true last node and is updated lazily to reduce CAS contention.',
    codeSnippet: `// Lagging tail optimization inside ConcurrentLinkedQueue (halves global CAS writes!):
//
// Start:
//   head -> [dummy(null)] <- tail
//
// After offer("A") (only 1 hop from tail -> DO NOT CAS tail yet!):
//   head -> [dummy(null)] -> ["A"]
//             ^
//            tail  (intentionally lags 1 node behind!)
//
// After offer("B") (2 hops from tail -> NOW CAS-advance tail to "B"!):
//   head -> [dummy(null)] -> ["A"] -> ["B"] <- tail
//
// Invariant: the true tail (next == null) is always reachable by walking from tail.`,
    options: [
      { id: 'A', text: 'tail ALWAYS points to the exact last node after every offer()' },
      { id: 'B', text: 'tail is allowed to lag behind the true last node and is updated lazily' },
      { id: 'C', text: 'tail is protected by a ReentrantLock' },
      { id: 'D', text: 'tail is only updated when size() is called' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows lagging head/tail hop optimization'],
    tags: ['Concurrency', 'ConcurrentLinkedQueue', 'Internals', 'MCQ'],
  }),
];
