import type { Question } from '../types.js';

const TS = '2026-12-29T15:50:00.000Z';
const BATCH = 'CON-PC-19';
const CONCEPT = 'concurrency.thread-communication.producer-consumer-pattern-with-wait-and-notifyall';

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
    groupName: 'Thread Communication',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'Producer-Consumer', 'Bounded Buffer'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const PRODUCER_CONSUMER_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-PC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Producer-Consumer problem in Java, and why is synchronization required?',
    hint: 'Decouples **producers** (generating work) from **consumers** (processing work) via a **shared bounded buffer** — needs synchronization to prevent **race conditions, lost/duplicate items, overflow, underflow, and memory visibility bugs**!',
    mentalModel:
      'Think of a **restaurant kitchen**: chefs (**Producers**) cook dishes and place them on a small pass counter (**Bounded Buffer**), while waiters (**Consumers**) pick them up and deliver them! Without coordination, **five bugs** hit immediately: **(1) Race conditions** (two waiters grab the same dish, or two chefs overwrite the same slot!), **(2) Buffer overflow** (chefs keep piling dishes on a full counter -> `OutOfMemoryError`!), **(3) Buffer underflow** (waiters grab from an empty counter -> `NoSuchElementException`!), **(4) Visibility bugs** (waiters don’t see newly added dishes across CPU caches!), and **(5) Busy waiting** (waiters spin endlessly checking the counter!). Synchronization guarantees **mutual exclusion + safe backpressure + visibility**.',
    answerMarkdown: [
      '- **Problem:** One or more **Producers** push items into a shared (usually bounded) buffer while one or more **Consumers** pull items out concurrently — often at **different speeds**.',
      '- **Why synchronization is mandatory:**',
      '  1. **Mutual exclusion:** Prevents race conditions, lost items, duplicates, and corrupted queue internals.',
      '  2. **Overflow / Underflow protection:** Producers pause when full (backpressure); consumers pause when empty.',
      '  3. **Memory visibility:** Ensures consumer sees all fields written by the producer (happens-before).',
      '  4. **CPU efficiency:** Replaces spinning busy-wait loops with efficient `wait()` / `notifyAll()`.',
    ].join('\n'),
    codeSnippet: `// WITHOUT synchronization (BROKEN!): LinkedList is NOT thread-safe!
// - Race condition: size++ / remove() corrupt internal node pointers -> NullPointerException
// - Underflow: consumer calls remove() on empty queue -> NoSuchElementException
// - Overflow: fast producer grows queue endlessly -> OutOfMemoryError!
Queue<Integer> unsafeQueue = new LinkedList<>();

// WITH synchronization (SAFE): Shared monitor coordinates capacity, emptiness & visibility!
class SafeQueue<T> {
    private final Queue<T> queue = new LinkedList<>();
    private final int capacity;

    SafeQueue(int capacity) { this.capacity = capacity; }

    public synchronized void put(T item) throws InterruptedException {
        while (queue.size() == capacity) wait(); // Backpressure when FULL
        queue.offer(item);
        notifyAll(); // Wake waiting consumers
    }

    public synchronized T take() throws InterruptedException {
        while (queue.isEmpty()) wait(); // Wait efficiently when EMPTY
        T item = queue.poll();
        notifyAll(); // Wake waiting producers
        return item;
    }
}`,
    rubric: ['Explains decoupling via shared buffer', 'Lists mutual exclusion, overflow/underflow, and visibility'],
    tags: ['Producer-Consumer', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-PC-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can you implement the Producer-Consumer pattern using wait() and notifyAll()?',
    hint: 'Create a thread-safe **`SharedBuffer<T>`** with a **`private final Queue<T>`**, `capacity`, **`synchronized put(T)`** (`while (full) wait(); ... notifyAll();`), and **`synchronized take()`** (`while (empty) wait(); ... notifyAll();`)!',
    mentalModel:
      'In an interview whiteboard session, I write a **clean, cohesive `BoundedBuffer<T>` class** instead of scattering `synchronized` blocks inside `Producer` and `Consumer`! Encapsulating the lock, queue, `while` guards, and `notifyAll()` inside `put()` and `take()` makes the Producer and Consumer threads super readable and impossible to misuse. Always make sure to highlight the **4 pillars**: **(1)** shared private lock, **(2)** `while` loop around `wait()`, **(3)** state mutation, and **(4)** `notifyAll()` as the last line inside the synchronized block!',
    answerMarkdown: [
      '1. Encapsulate a `Queue<T>` and `capacity` inside a shared `BoundedBuffer<T>` class.',
      '2. **`put(T item)` (`synchronized`):** Loop `while (queue.size() == capacity) wait();`, add item, call `notifyAll()`.',
      '3. **`take()` (`synchronized`):** Loop `while (queue.isEmpty()) wait();`, remove item, call `notifyAll()`, return item.',
      '4. Run Producer and Consumer threads calling `buffer.put(...)` and `buffer.take()`, handling `InterruptedException` cleanly.',
    ].join('\n'),
    codeSnippet: `class BoundedBuffer<T> {
    private final Queue<T> queue = new ArrayDeque<>();
    private final int capacity;

    public BoundedBuffer(int capacity) {
        if (capacity <= 0) throw new IllegalArgumentException("Capacity must be > 0");
        this.capacity = capacity;
    }

    public synchronized void put(T item) throws InterruptedException {
        while (queue.size() == capacity) {
            wait(); // Buffer full -> release monitor & sleep until a consumer takes
        }
        queue.add(item);
        notifyAll(); // Signal waiting consumers that an item is available
    }

    public synchronized T take() throws InterruptedException {
        while (queue.isEmpty()) {
            wait(); // Buffer empty -> release monitor & sleep until a producer puts
        }
        T item = queue.remove();
        notifyAll(); // Signal waiting producers that space opened up
        return item;
    }
}

public class ProducerConsumerDemo {
    public static void main(String[] args) throws InterruptedException {
        BoundedBuffer<Integer> buffer = new BoundedBuffer<>(3);

        Thread producer = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) {
                    buffer.put(i);
                    System.out.println("[Producer] Produced: " + i);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "producer");

        Thread consumer = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) {
                    int val = buffer.take();
                    System.out.println("[Consumer] Consumed: " + val);
                    Thread.sleep(150); // Slower consumer triggers producer backpressure!
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "consumer");

        producer.start();
        consumer.start();
        producer.join();
        consumer.join();
    }
}`,
    rubric: ['Encapsulates put/take inside shared buffer', 'Uses while loops and notifyAll() cleanly'],
    tags: ['Producer-Consumer', 'Implementation'],
  }),
  q({
    questionId: 'CON-PC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should wait() always be called inside a while loop instead of an if statement?',
    hint: '**Two exact reasons:** **(1) Spurious wakeups** (OS wakes thread with no notify!) and **(2) Stolen condition** (another woken consumer/producer changed the buffer before you re-acquired the lock!).',
    mentalModel:
      'Think of `wait()` returning as **“go look at the counter again — someone yelled, *maybe* there’s food!”** With an `if`, the consumer blindly reaches onto the counter *without looking* and crashes with **`NoSuchElementException`**! There are **two exact ways** the condition can still be false after `wait()` returns: **(1) Spurious wakeup** — POSIX/Linux threads can wake up for literally no reason without any `notify()`! **(2) Multiple waiters race** — a producer adds *1 item* and calls `notifyAll()`, waking Consumer 1 and Consumer 2; Consumer 1 grabs the lock first and takes the item; when Consumer 2 finally acquires the lock, the buffer is **empty again**! A `while` loop forces Consumer 2 to re-check `queue.isEmpty()` and safely go right back to `wait()`.',
    answerMarkdown: [
      'Always use **`while (!condition) wait();`** — never `if (!condition) wait();` — for **two reasons**:',
      '1. **Spurious wakeups:** The JVM/OS is legally permitted to wake a thread from `wait()` without any `notify()`, `notifyAll()`, timeout, or interrupt.',
      '2. **Condition changed by another thread:** With multiple consumers (or producers), another thread may re-acquire the monitor first and consume the only item (or fill the last slot) before this thread resumes.',
    ].join('\n'),
    codeSnippet: `// WITHOUT while loop (BUG with 2 consumers!):
public synchronized T buggyTake() throws InterruptedException {
    if (queue.isEmpty()) {
        wait(); // Consumer 1 & Consumer 2 BOTH wake up when Producer adds 1 item!
    }
    // Consumer 1 removes item (queue now EMPTY).
    // Consumer 2 enters next -> skips re-check -> BOOM! NoSuchElementException!
    return queue.remove();
}

// WITH while loop (SAFE against BOTH spurious wakeups AND stolen items!):
public synchronized T safeTake() throws InterruptedException {
    while (queue.isEmpty()) {
        wait(); // Consumer 2 re-checks queue.isEmpty() -> TRUE -> waits safely again!
    }
    return queue.remove(); // Guaranteed non-empty because we hold the lock!
}`,
    rubric: ['Identifies spurious wakeups and stolen condition', 'Shows concrete 2-consumer failure'],
    tags: ['while Loop', 'Spurious Wakeup', 'Best Practice'],
  }),
  q({
    questionId: 'CON-PC-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is notifyAll() generally preferred over notify() in the Producer-Consumer implementation?',
    hint: 'Because **Producers and Consumers share ONE wait set** on the buffer! `notify()` can accidentally wake **the same role** (Producer waking Producer!), causing a **silent deadlock**!',
    mentalModel:
      'In a single-monitor Producer-Consumer buffer, **both Producers (waiting for space) and Consumers (waiting for items) sleep in the *same* wait set!** When a Producer adds an item into a previously empty buffer and calls **`notify()`**, it has **zero control** over who wakes up — if it wakes up *another Producer* on a now-full buffer, that Producer sees the buffer is full, goes right back to `wait()`, and **no Consumer ever wakes up!** Eventually **every single thread is asleep -> permanent deadlock!** **`notifyAll()`** avoids that completely by waking *all* threads so Consumers definitely get to run. *(And if you want targeted wakeups with zero wasted context switches, switch to **`ReentrantLock` + two `Condition`s (`notFull`, `notEmpty`)**!)*',
    answerMarkdown: [
      '- **The `notify()` deadlock:** When multiple Producers and Consumers share **one object monitor**, they share **one wait set**.',
      '- A Producer calling `notify()` might wake **another Producer** instead of a Consumer → the woken Producer re-enters `wait()` → the signal is lost → **system deadlocks**!',
      '- **Why `notifyAll()` fixes it:** Wakes every thread in the wait set so at least one eligible opposite-role thread always sees the condition change and proceeds.',
      '- **Better in production:** Use `ArrayBlockingQueue` (which internally uses `ReentrantLock` + two separate `Condition`s: `notFull` and `notEmpty`).',
    ].join('\n'),
    codeSnippet: `// Trace of how notify() DEADLOCKS with Capacity = 1, 2 Producers (P1, P2), 1 Consumer (C1):
// 1. P1 adds item [1] (buffer FULL). P2 tries put -> WAITING. C1 already consumed earlier -> WAITING.
// 2. P1 calls notify() -> JVM picks P2 (WRONG thread!).
// 3. P2 sees buffer.size() == 1 (FULL) -> calls wait() -> WAITING!
// 4. Result: P1 exited/waiting, P2 WAITING, C1 WAITING -> DEADLOCK!

// FIX: notifyAll() wakes BOTH P2 and C1!
// P2 re-checks while (full) -> waits.
// C1 re-checks while (empty) -> false -> consumes item [1] and calls notifyAll()!`,
    rubric: ['Traces concrete Producer-wakes-Producer deadlock', 'Notes BlockingQueue / two Conditions improvement'],
    tags: ['notifyAll()', 'notify()', 'Deadlock'],
  }),
  q({
    questionId: 'CON-PC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when the producer tries to add an item to a full bounded buffer?',
    hint: 'It hits **`while (queue.size() == capacity) wait();`**, **releases the monitor lock**, and parks in **`WAITING`** (natural **backpressure**) until a consumer removes an item and notifies!',
    mentalModel:
      'Instead of throwing an exception or growing memory forever, the producer provides **automatic backpressure**! It enters `while (queue.size() == capacity)`, calls **`wait()`**, **releases the buffer’s monitor lock** (so consumers *can* enter and drain it!), and sleeps at 0% CPU in **`WAITING`**. The moment a consumer removes an item and calls `notifyAll()`, the producer wakes up, re-acquires the monitor, re-checks `queue.size() < capacity`, inserts its item, and calls `notifyAll()`!',
    answerMarkdown: [
      '1. Producer checks `while (queue.size() == capacity)` → **`true`**.',
      '2. Calls `wait()` → **releases the buffer’s monitor lock** and transitions to **`WAITING`**.',
      '3. Consumers can now enter `synchronized take()`, remove items, and call `notifyAll()`.',
      '4. Producer wakes up, re-acquires the monitor, re-checks the `while` condition, adds the item, and calls `notifyAll()`.',
      '- **Benefit:** Natural **backpressure** — prevents unbounded heap growth (`OutOfMemoryError`).',
    ].join('\n'),
    codeSnippet: `public synchronized void put(T item) throws InterruptedException {
    while (queue.size() == capacity) {
        // Buffer FULL -> release monitor lock & wait peacefully for a consumer to drain!
        wait();
    }
    queue.add(item);
    System.out.println("[" + Thread.currentThread().getName()
            + "] Added: " + item + " (size=" + queue.size() + ")");
    notifyAll(); // Wake waiting consumers (and any other waiters)
}`,
    rubric: ['Explains releasing monitor lock and entering WAITING', 'Connects to backpressure / OOM prevention'],
    tags: ['Bounded Buffer', 'Backpressure'],
  }),
  q({
    questionId: 'CON-PC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when the consumer tries to retrieve an item from an empty buffer?',
    hint: 'It hits **`while (queue.isEmpty()) wait();`**, **releases the monitor lock**, and parks in **`WAITING`** (0% CPU) until a producer inserts an item and notifies!',
    mentalModel:
      'The consumer never crashes with `NoSuchElementException` and never burns CPU spinning! It checks **`while (queue.isEmpty())`**, calls **`wait()`** (atomically **releasing the monitor lock** so producers can enter!), and sleeps in **`WAITING`**. Once a producer adds an item and calls `notifyAll()`, the consumer wakes up, re-acquires the monitor, confirms `!queue.isEmpty()`, removes the item, and calls `notifyAll()` to wake any producers that might have been waiting for space.',
    answerMarkdown: [
      '1. Consumer checks `while (queue.isEmpty())` → **`true`**.',
      '2. Calls `wait()` → **releases the buffer’s monitor lock** and enters **`WAITING`** (0% CPU).',
      '3. Producer can now enter `synchronized put()`, add an item, and call `notifyAll()`.',
      '4. Consumer wakes up, re-acquires the monitor, re-checks `queue.isEmpty()`, removes and returns the item, and calls `notifyAll()`.',
    ].join('\n'),
    codeSnippet: `public synchronized T take() throws InterruptedException {
    while (queue.isEmpty()) {
        // Buffer EMPTY -> release monitor lock & wait peacefully for a producer to add!
        wait();
    }
    T item = queue.remove();
    System.out.println("[" + Thread.currentThread().getName()
            + "] Took: " + item + " (size=" + queue.size() + ")");
    notifyAll(); // Wake producers if buffer was previously full
    return item;
}`,
    rubric: ['Explains lock release, WAITING state, and re-check loop'],
    tags: ['Bounded Buffer', 'Consumer'],
  }),
  q({
    questionId: 'CON-PC-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does the wait() method help prevent busy waiting in the Producer-Consumer pattern?',
    hint: '**Busy waiting** spins in `while (empty) {}` burning **100% CPU**. **`wait()`** parks the thread in the OS scheduler’s wait queue consuming **~0% CPU** until explicitly notified!',
    mentalModel:
      'Compare a **kid repeatedly asking “Are we there yet?” every millisecond** (**busy waiting**: 100% CPU core wasted, higher power draw, starves real worker threads!) against **a kid taking a nap until Dad taps them on the shoulder at arrival** (**`wait()`**: OS deschedules the thread completely off the CPU core — **0% CPU** until `notifyAll()` wakes it up!). On a server running 50 idle consumer threads, busy waiting would burn 50 cores doing nothing, whereas `wait()` uses virtually zero CPU!',
    answerMarkdown: [
      '- **Busy waiting (Polling loop):** Thread stays `RUNNABLE` checking `queue.isEmpty()` millions of times/second → **100% CPU core burn**, latency jitter, starves other threads.',
      '- **With `wait()`:** Thread is **parked off the CPU** in `WAITING` state inside the object’s wait set → **~0% CPU** until `notifyAll()` wakes it up.',
      '- **Bonus:** Also releases the monitor lock immediately (unlike a naive `while` loop inside `synchronized`, which deadlocks outright!).',
    ].join('\n'),
    codeSnippet: `// WITHOUT wait() (BUSY WAITING — burns 100% CPU core!):
while (true) {
    synchronized (buffer) {
        if (!buffer.isEmpty()) {
            consume(buffer.remove());
            break;
        }
    } // Immediately loops back and grabs the lock again millions of times/sec!
}

// WITH wait() (EVENT-DRIVEN — ~0% CPU while idle!):
synchronized (buffer) {
    while (buffer.isEmpty()) {
        buffer.wait(); // OS removes thread from CPU run queue until notified!
    }
    consume(buffer.remove());
}`,
    rubric: ['Contrasts 100% CPU spin vs 0% CPU OS-parked wait'],
    tags: ['Busy Waiting', 'CPU Efficiency'],
  }),
  q({
    questionId: 'CON-PC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you implement a bounded buffer using synchronized, wait(), and notifyAll()?',
    hint: 'Show a **circular array** (`Object[] items`, `head`, `tail`, `count`) — **O(1) zero-allocation**, exact same mental model as `ArrayBlockingQueue`!',
    mentalModel:
      'Using an `ArrayDeque` works fine, **but interviewers are seriously impressed** when you implement a **fixed-size circular ring buffer** (`T[] items`, `putIdx`, `takeIdx`, `count`) — because that’s literally how **`java.util.concurrent.ArrayBlockingQueue`** works inside the JDK! Zero node object allocations, strict **O(1)** `put()` and `take()`, cache-friendly contiguous memory, and crystal-clear `count == items.length` / `count == 0` guards inside `synchronized` methods.',
    answerMarkdown: [
      '- Store elements in a fixed-size **circular array** `Object[] items` with `putIdx`, `takeIdx`, and `count`.',
      '- **`put(T item)`:** `while (count == items.length) wait();` → write at `putIdx`, wrap modulo `items.length`, increment `count`, `notifyAll()`.',
      '- **`take()`:** `while (count == 0) wait();` → read at `takeIdx`, **null out slot** (prevents memory leak!), wrap modulo `items.length`, decrement `count`, `notifyAll()`.',
      '- **Bonus detail:** Nulling out `items[takeIdx] = null;` is essential so removed objects become eligible for Garbage Collection!',
    ].join('\n'),
    codeSnippet: `class CircularBoundedBuffer<T> {
    private final Object[] items;
    private int putIdx = 0;
    private int takeIdx = 0;
    private int count = 0;

    public CircularBoundedBuffer(int capacity) {
        if (capacity <= 0) throw new IllegalArgumentException("Capacity must be > 0");
        this.items = new Object[capacity];
    }

    public synchronized void put(T item) throws InterruptedException {
        Objects.requireNonNull(item, "Null items not allowed");
        while (count == items.length) {
            wait(); // Ring buffer is FULL
        }
        items[putIdx] = item;
        putIdx = (putIdx + 1) % items.length; // Wrap around circularly
        count++;
        notifyAll();
    }

    @SuppressWarnings("unchecked")
    public synchronized T take() throws InterruptedException {
        while (count == 0) {
            wait(); // Ring buffer is EMPTY
        }
        T item = (T) items[takeIdx];
        items[takeIdx] = null; // Prevent loitering memory leak for GC!
        takeIdx = (takeIdx + 1) % items.length; // Wrap around circularly
        count--;
        notifyAll();
        return item;
    }
}`,
    rubric: ['Implements circular array with modulo wrap', 'Nulls out taken slot to prevent memory leak'],
    tags: ['Bounded Buffer', 'Ring Buffer', 'ArrayBlockingQueue'],
  }),
  q({
    questionId: 'CON-PC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What synchronization issues can occur if multiple producers and consumers access the same shared buffer?',
    hint: 'Hit the **6 classic failure modes**: **race conditions**, **visibility bugs**, **spurious wakeups**, **lost signals (`notify()`)**, **thundering herd (`notifyAll()`)**, and **deadlocks / livelocks**!',
    mentalModel:
      'When you scale from **1P–1C** to **multiple Producers & multiple Consumers (MPMC)**, subtle bugs that stayed hidden suddenly explode! I walk through them cleanly: **(1) Race conditions** (two consumers taking the same slot or corrupting `size` without locks). **(2) Lost signals / deadlock** if using `notify()` instead of `notifyAll()`. **(3) `NoSuchElementException` / overflow** if using `if` instead of `while`. **(4) Thundering herd overhead** when `notifyAll()` wakes 20 producers just for 1 slot. **(5) Memory visibility bugs** if reading `count` or queue outside synchronization. **(6) Nested-lock deadlocks** if holding an external lock while calling `buffer.put()`/`take()`!',
    answerMarkdown: [
      '1. **Race conditions:** Duplicate consumption, lost items, or corrupted internal pointers without mutual exclusion.',
      '2. **Lost signals / Deadlock:** Using `notify()` instead of `notifyAll()` wakes the wrong role and stalls everyone.',
      '3. **Underflow / Overflow on wake-up:** Using `if` instead of `while` fails when another thread consumes/fills first (or on spurious wakeup).',
      '4. **Thundering herd:** `notifyAll()` wakes *all* producers and consumers when only one slot changed (context-switch overhead).',
      '5. **Stale reads / Visibility bugs:** Reading buffer state outside the synchronized lock.',
      '6. **Starvation / Unfairness:** Intrinsic `synchronized` monitors are **non-fair** — a thread can repeatedly wait behind newcomers.',
    ].join('\n'),
    codeSnippet: `// MPMC Stress Comparison:
// - Single monitor + if + notify()      -> CRASHES & DEADLOCKS under 4P/4C!
// - Single monitor + while + notifyAll()-> CORRECT, slight thundering-herd cost
// - ArrayBlockingQueue(cap, true)       -> BEST: fair lock + 2 Conditions (notFull, notEmpty)!

BlockingQueue<String> productionQueue = new ArrayBlockingQueue<>(100, true); // fair = true
// put() blocks ONLY when full; signals ONLY notEmpty!
// take() blocks ONLY when empty; signals ONLY notFull!`,
    rubric: ['Names race conditions, notify() deadlock, if bug, and thundering herd'],
    tags: ['MPMC', 'Synchronization Issues'],
  }),
  q({
    questionId: 'CON-PC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages and limitations of implementing Producer-Consumer using wait() and notifyAll() compared to BlockingQueue?',
    hint: '**`wait()`/`notifyAll()`** = great for **learning internals & custom predicates**. **`BlockingQueue`** (`ArrayBlockingQueue`, `LinkedBlockingQueue`) = **production standard** (cleaner, faster, **two `Condition`s**, timeouts, zero boilerplate)!',
    mentalModel:
      'I always end with the real-world engineering verdict: **“In production Spring Boot/Java code, *always* use `BlockingQueue` (`ArrayBlockingQueue` or `LinkedBlockingQueue`) — write `wait()`/`notifyAll()` only to understand monitor mechanics or when you have a custom multi-variable invariant that `BlockingQueue` can’t express!”** `ArrayBlockingQueue` uses `ReentrantLock` with **two separate `Condition`s** (`notFull` & `notEmpty`) so producers wake *only* consumers and vice versa, plus it gives you built-in **fairness**, **timed `offer`/`poll`**, **`drainTo()`**, and battle-tested correctness!',
    answerMarkdown: [
      '| Aspect | `wait()` / `notifyAll()` | `BlockingQueue` (`java.util.concurrent`) |',
      '|---|---|---|',
      '| **Code complexity** | High (manual locks, `while`, `notifyAll`) | Minimal (`put()` / `take()` one-liners) |',
      '| **Error-proneness** | Easy to hit deadlocks, `if` bugs, missed signals | Battle-tested JDK implementation |',
      '| **Signaling efficiency** | Single wait set (wakes both producers & consumers) | Separate `Condition`s (`notFull`, `notEmpty`) — targeted! |',
      '| **Timeout / non-blocking** | Must write manually | Built-in `offer(e, time, unit)`, `poll(time, unit)`, `drainTo()` |',
      '| **Fairness option** | No (`synchronized` is always non-fair) | Optional (`new ArrayBlockingQueue<>(cap, true)`) |',
      '| **Best use case** | Interviews / custom non-queue state predicates | **All production Producer-Consumer systems** |',
    ].join('\n'),
    codeSnippet: `// PRODUCTION STANDARD: 5 lines, ZERO wait()/notifyAll() bugs, targeted signaling!
BlockingQueue<String> queue = new ArrayBlockingQueue<>(10);

// Producer:
queue.put("order-101"); // Blocks if full; wakes ONLY a consumer!
boolean ok = queue.offer("order-102", 500, TimeUnit.MILLISECONDS); // Built-in timeout!

// Consumer:
String order = queue.take(); // Blocks if empty; wakes ONLY a producer!
String polled = queue.poll(500, TimeUnit.MILLISECONDS); // Returns null on timeout!`,
    rubric: ['Recommends BlockingQueue for production', 'Highlights two Conditions, timeouts, and fairness'],
    tags: ['BlockingQueue', 'wait()', 'Comparison'],
  }),
  q({
    questionId: 'CON-PC-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple producers are adding items to a bounded buffer. The buffer becomes full. How do you make all producers wait until space becomes available?',
    hint: 'Use **`while (queue.size() == capacity) wait();`** inside `synchronized put()` — every producer sleeps safely and **re-checks capacity** when woken!',
    mentalModel:
      'Every producer calls `synchronized put(item)`. As soon as `queue.size() == capacity`, **all arriving producers enter the `while` loop and call `wait()`**, releasing the monitor lock and parking in the wait set. When a consumer later removes **1 item** and calls `notifyAll()`, **all waiting producers wake up** and compete for the monitor one by one: the **first winner** sees `queue.size() < capacity`, inserts its item, fills the buffer again, and exits — and the **remaining producers** re-check `while (queue.size() == capacity)`, see it’s full again, and **go straight back to `wait()`** with zero overflow!',
    answerMarkdown: [
      '- Guard `put()` with **`synchronized`** and **`while (queue.size() == capacity) { wait(); }`**.',
      '- All producers hitting a full buffer park cleanly in `WAITING` without overwriting or overflowing.',
      '- When a consumer frees **one slot** and calls `notifyAll()`, **only one producer** wins the slot; the others re-check `while (full)` and wait again.',
    ].join('\n'),
    codeSnippet: `public synchronized void put(T item) throws InterruptedException {
    while (queue.size() == capacity) {
        // ALL excess producers wait here peacefully until a consumer frees space:
        wait();
    }
    queue.add(item); // Guaranteed size <= capacity because while loop re-checked!
    notifyAll();     // Wake consumers (and other waiters)
}

// Trace with capacity = 2, P1, P2, P3:
// - P1 adds A (size=1)
// - P2 adds B (size=2 -> FULL)
// - P3 enters put(C) -> size==2 -> wait() [WAITING]
// - Consumer removes A (size=1) -> notifyAll() -> P3 wakes, re-checks size==1 < 2, adds C (size=2)!`,
    rubric: ['Uses synchronized while(full) wait()', 'Explains only one producer fills the single freed slot'],
    tags: ['Scenario', 'Multiple Producers'],
  }),
  q({
    questionId: 'CON-PC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Multiple consumers are waiting because the buffer is empty. A producer adds one item and calls notifyAll(). What happens to the waiting consumers?',
    hint: '**ALL consumers wake up** from Wait Set → **`BLOCKED`** → acquire lock **one by one**: **the FIRST takes the item**, the **rest see `queue.isEmpty() == true` and go right back to `wait()`**!',
    mentalModel:
      'Trace it step by step — interviewers love seeing the exact sequence: **(1)** Producer adds 1 item and calls `notifyAll()`, moving **ALL waiting consumers** from the Wait Set into the **Entry Set (`BLOCKED`)**. **(2)** When Producer exits `synchronized`, **exactly ONE consumer** (say Consumer-2 — arbitrary, not necessarily FIFO!) acquires the monitor first. **(3)** Consumer-2 checks `while (queue.isEmpty())` → **`false`** → **removes the 1 item** (`queue` is now empty again!) → calls `notifyAll()` → exits `synchronized`. **(4)** Each remaining consumer acquires the monitor one by one, checks `while (queue.isEmpty())` → **`true`** → **calls `wait()` again** and returns safely to the Wait Set!',
    answerMarkdown: [
      '1. **All waiting consumers wake** and move from Wait Set → Entry Set (`BLOCKED`).',
      '2. Producer exits `synchronized`, releasing the monitor.',
      '3. **One arbitrary consumer** wins the lock, exits `while (queue.isEmpty())`, **takes the 1 item**, calls `notifyAll()`, and exits.',
      '4. **All other consumers** acquire the lock one at a time, re-check `while (queue.isEmpty())` → **`true`**, and go straight back to **`wait()`**!',
      '- **No error, no duplicate read** — *strictly because of the `while` loop!*',
    ].join('\n'),
    codeSnippet: `// Trace with 3 Consumers (C1, C2, C3) waiting on EMPTY buffer:
// 1. Producer adds "JOB-1" (size=1) & calls notifyAll()
//    -> C1, C2, C3 ALL move WAITING -> BLOCKED
// 2. C2 wins the lock first:
//    -> while (queue.isEmpty()) is FALSE -> removes "JOB-1" (size=0) -> exits!
// 3. C1 acquires lock next:
//    -> while (queue.isEmpty()) is TRUE  -> goes back to wait() [WAITING]!
// 4. C3 acquires lock next:
//    -> while (queue.isEmpty()) is TRUE  -> goes back to wait() [WAITING]!
// Result: "JOB-1" consumed EXACTLY ONCE! Zero exceptions!`,
    rubric: ['Traces winner taking the single item and losers returning to wait()'],
    tags: ['Scenario', 'Multiple Consumers', 'notifyAll()'],
  }),
  q({
    questionId: 'CON-PC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Your Producer-Consumer implementation uses if instead of while around wait(). Under what circumstances can this cause incorrect behavior?',
    hint: '**Three exact scenarios:** **(1) Multiple consumers** (stolen last item → `NoSuchElementException`), **(2) Multiple producers** (stolen last slot → overflow), and **(3) Spurious wakeups** (OS wakes thread with no notify)!',
    mentalModel:
      'Using `if` around `wait()` is a **time bomb** that breaks in **three exact situations**: **(1) Multiple consumers + 1 item:** `notifyAll()` wakes two consumers; the first removes the item, the second skips the `if` re-check and crashes with `NoSuchElementException` (or returns `null`)! **(2) Multiple producers + 1 free slot:** `notifyAll()` wakes two producers; the first fills the slot, the second overflows the buffer! **(3) Spurious wakeups:** Even with *only 1 producer and 1 consumer*, the JVM/OS can legally wake a thread from `wait()` for no reason while the buffer is still empty or full!',
    answerMarkdown: [
      '1. **Multiple consumers competing for 1 item:** Consumer-1 grabs the item; Consumer-2 wakes up after `if`, assumes non-empty, and throws **`NoSuchElementException`** (or returns `null`).',
      '2. **Multiple producers competing for 1 slot:** Producer-1 fills the slot; Producer-2 wakes up after `if` and **exceeds `capacity`** (buffer overflow / `ArrayIndexOutOfBoundsException`).',
      '3. **Spurious wakeups:** Even in a 1P–1C setup, the OS can wake a waiting thread without any `notify()` while the condition is still false.',
    ].join('\n'),
    codeSnippet: `// BROKEN with if (fails on 2C, 2P, OR spurious wakeup!):
if (queue.isEmpty()) {
    wait();
}
// Even if queue is EMPTY right now, execution falls straight through!
return queue.remove(); // BOOM: NoSuchElementException!

// SAFE with while (always re-verifies invariant under the lock!):
while (queue.isEmpty()) {
    wait();
}
return queue.remove(); // Guaranteed safe under ALL 3 scenarios!`,
    rubric: ['Lists multiple consumers, multiple producers, and spurious wakeups'],
    tags: ['Scenario', 'if vs while', 'Bug'],
  }),
  q({
    questionId: 'CON-PC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'You have two producers and three consumers sharing a buffer of capacity five. How would you ensure that no items are lost, duplicated, or consumed when the buffer is empty?',
    hint: 'Combine **5 guarantees**: **(1)** private `synchronized` monitor lock, **(2)** `while (size == 5)` / `while (isEmpty)`, **(3)** `notifyAll()`, **(4)** atomic add/remove inside the lock, and **(5)** clean `Poison Pill` / shutdown coordination *(or use `ArrayBlockingQueue(5)`!)*',
    mentalModel:
      'I spell out the **exact 5 guarantees** that make a `2P / 3C / capacity=5` system rock-solid: **(1) Mutual exclusion** — every `put()` and `take()` acquires the **exact same private monitor lock**, guaranteeing zero duplicates and zero lost items! **(2) `while` guards** — `while (queue.size() == 5)` prevents overflow; `while (queue.isEmpty())` prevents consuming when empty! **(3) `notifyAll()`** — ensures cross-role notifications never get lost in the shared wait set! **(4) Happens-before** — exiting/entering `synchronized` guarantees every consumer sees the producer’s fully initialized item! **(5) Clean termination** — use a **Poison Pill** (3 sentinel pills, one per consumer) so all 3 consumers drain every queued item and exit cleanly!',
    answerMarkdown: [
      '1. **Single shared lock** (`synchronized` on private `lock` or `this`) around *all* reads & writes → prevents duplicates & lost items.',
      '2. **Capacity guard:** `while (queue.size() == 5) wait();` → never overflows.',
      '3. **Emptiness guard:** `while (queue.isEmpty()) wait();` → never consumes empty.',
      '4. **`notifyAll()`** after every `add()` and `remove()` → prevents deadlocks across 2P + 3C.',
      '5. **Graceful shutdown:** Enqueue **3 poison-pill tokens** (1 per consumer) after producers finish — or use **`new ArrayBlockingQueue<>(5)`** in production!',
    ].join('\n'),
    codeSnippet: `// Rock-solid 2P / 3C / capacity=5 setup using Poison Pill for zero lost items on shutdown:
static final int POISON_PILL = -1;
static final int PRODUCERS = 2;
static final int CONSUMERS = 3;

BoundedBuffer<Integer> buffer = new BoundedBuffer<>(5);

// After BOTH producers finish (producer1.join(); producer2.join();):
for (int i = 0; i < CONSUMERS; i++) {
    buffer.put(POISON_PILL); // Each of the 3 consumers receives 1 pill & exits cleanly!
}
// Every single real item produced before the pills is guaranteed consumed EXACTLY ONCE!`,
    rubric: ['Covers single lock, while guards, notifyAll(), and poison-pill shutdown'],
    tags: ['Scenario', '2P-3C', 'Poison Pill'],
  }),
  q({
    questionId: 'CON-PC-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Your application occasionally hangs because producers and consumers remain waiting indefinitely. How would you investigate and fix the synchronization issue?',
    hint: '**Diagnose first:** take a **thread dump (`jstack <pid>` / `jcmd Thread.print`)** — look for all threads in **`WAITING` on the same monitor**! Then fix the **root cause** (`notify()` -> `notifyAll()`, missing state flag, nested lock, uncaught producer crash, or switch to `BlockingQueue`)!',
    mentalModel:
      'I answer like an engineer who’s actually debugged a hung production JVM! **Step 1 — Investigate:** Capture **2–3 thread dumps** spaced a few seconds apart using **`jstack <pid>`** or **`jcmd <pid> Thread.print`** (or `ThreadMXBean.findDeadlockedThreads()`). Confirm which monitor address every Producer and Consumer is parked in **`WAITING (on object monitor)`** on! **Step 2 — Check the 5 classic root causes:** **(a)** `notify()` used instead of `notifyAll()` (woke wrong role!), **(b)** **Missed signal** (`notifyAll()` called before `wait()` without a state guard), **(c)** **Uncaught exception** killed the Producer silently while Consumers wait forever, **(d)** **Nested lock** held while calling `wait()`, or **(e)** **`interrupt()` swallowed** without waking/exiting! **Step 3 — Fix:** Switch to **`ArrayBlockingQueue` + `poll(timeout)` + `try/finally` poison pill** so the app can never silently hang forever!',
    answerMarkdown: [
      '**Step 1 — Investigate:**',
      '- Run **`jstack <pid>`** or **`jcmd <pid> Thread.print`** (take 2–3 dumps 5s apart).',
      '- Check whether all producers & consumers are stuck in **`WAITING (on object monitor)`** on the same lock address (or `BLOCKED` in a lock cycle).',
      '- Inspect logs for **uncaught exceptions** that silently terminated a producer/consumer thread.',
      '**Step 2 — Common Root Causes & Fixes:**',
      '1. **`notify()` instead of `notifyAll()`** → Replace with `notifyAll()` (or two `Condition`s).',
      '2. **Missed signal** → Always guard `wait()` with `while (!condition)`.',
      '3. **Producer crashed before notifying** → Wrap producer work in `try/finally` and signal shutdown (poison pill).',
      '4. **Nested monitor lockout** → Never hold an outer lock while calling `wait()` on an inner lock.',
      '5. **No timeouts** → Use **`BlockingQueue.poll(timeout, unit)` / `offer(e, timeout, unit)`** so hangs self-surface with alerts!',
    ].join('\n'),
    codeSnippet: `# Step 1: Capture thread dump of the hung Java process (find PID with jps):
jps -l
jcmd <PID> Thread.print > dump1.txt
sleep 5
jcmd <PID> Thread.print > dump2.txt

# Look for lines like:
# "producer-1" WAITING (on object monitor)
#    at java.lang.Object.wait(Native Method)
#    - waiting on <0x000000076b4c1a20> (a BoundedBuffer)
# "consumer-1" WAITING (on object monitor)
#    - waiting on <0x000000076b4c1a20> (a BoundedBuffer)  <-- ALL stuck on same monitor!

// Step 2: Defensive production consumer using bounded timeout instead of blind forever-wait:
String item = queue.poll(5, TimeUnit.SECONDS);
if (item == null) {
    log.warn("No items received for 5s — check producer health!");
}`,
    rubric: ['Uses jstack/jcmd thread dumps to diagnose', 'Identifies notify(), missed signal, dead producer, nested lock, and timeouts'],
    tags: ['Scenario', 'Debugging', 'jstack', 'Deadlock'],
  }),
  q({
    questionId: 'CON-PC-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In a bounded buffer of capacity 1 shared by 2 Producers and 2 Consumers using a single monitor, why can calling notify() instead of notifyAll() deadlock the entire app?',
    hint: 'Think about **which thread role** might be picked by `notify()`!',
    mentalModel:
      'When both Producers and Consumers wait in the **same monitor wait set**, a Producer calling `notify()` can arbitrarily wake **the other Producer** instead of a Consumer. Seeing the buffer is still full, that second Producer goes right back to `wait()` — losing the notification until every thread is permanently asleep!',
    answerMarkdown:
      '**Correct Answer: B.** Because Producers and Consumers share **one wait set**, `notify()` can wake a thread of the **same role** whose condition is still `false`, losing the signal and stalling all threads.',
    options: [
      { id: 'A', text: 'notify() throws IllegalMonitorStateException when more than 2 threads exist.' },
      { id: 'B', text: 'notify() may wake another Producer instead of a Consumer, losing the signal and causing deadlock.' },
      { id: 'C', text: 'notify() only wakes threads with higher priority.' },
      { id: 'D', text: 'notify() clears the buffer before waking any thread.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// Trace of why notify() DEADLOCKS with Capacity = 1, 2 Producers (P1, P2), 2 Consumers (C1, C2):
//   1. P1 fills buffer (size = 1). P2 calls put() -> WAITING. C1 & C2 waiting earlier -> WAITING.
//   2. P1 calls notify() -> JVM arbitrarily picks P2 (WRONG role!).
//   3. P2 wakes, sees size == 1 (FULL) -> calls wait() -> WAITING!
//   4. Now ALL threads are asleep -> PERMANENT DEADLOCK!
//
// FIX: notifyAll() wakes Consumers too (or use ReentrantLock with 2 Conditions: notFull, notEmpty)!`,
    rubric: ['Explains same-role wake-up deadlock'],
    tags: ['MCQ', 'notify()', 'Deadlock', 'Trap'],
  }),
  q({
    questionId: 'CON-PC-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the main advantage of ArrayBlockingQueue’s ReentrantLock + two Condition objects (notFull, notEmpty) over a single synchronized monitor with notifyAll()?',
    hint: 'Compare **who gets woken up** when an item is added or removed!',
    mentalModel:
      'With **two separate `Condition` objects**, `put()` calls **`notEmpty.signal()`** (waking **only a waiting Consumer**!) and `take()` calls **`notFull.signal()`** (waking **only a waiting Producer**!). No wasted wakeups of the wrong role, no thundering herd, and zero risk of wrong-role deadlock!',
    answerMarkdown:
      '**Correct Answer: A.** Separate `notFull` and `notEmpty` `Condition` queues allow **targeted signaling** (`notEmpty.signal()` wakes only a Consumer; `notFull.signal()` wakes only a Producer), avoiding wasted wakeups and thundering herd.',
    options: [
      { id: 'A', text: 'Targeted signaling: producers wake only consumers and consumers wake only producers.' },
      { id: 'B', text: 'It removes the need for any mutual exclusion lock.' },
      { id: 'C', text: 'It allows null items to be stored in the queue.' },
      { id: 'D', text: 'It eliminates the need for while loops around await().' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// Inside ArrayBlockingQueue (ReentrantLock + 2 separate Condition queues):
//   final Condition notEmpty = lock.newCondition(); // Consumers wait here
//   final Condition notFull  = lock.newCondition(); // Producers wait here
//
//   enqueue(x): adds item, calls notEmpty.signal()  -> wakes ONLY a Consumer!
//   dequeue():  removes item, calls notFull.signal() -> wakes ONLY a Producer!
// Zero wasted wakeups, zero thundering herd, zero cross-role deadlock!`,
    rubric: ['Identifies targeted signaling via separate Condition queues'],
    tags: ['MCQ', 'Condition', 'ArrayBlockingQueue'],
  }),
  q({
    questionId: 'CON-PC-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'You have 3 Consumer threads blocked inside queue.take(). How does the Poison Pill pattern shut them all down gracefully WITHOUT losing queued items?',
    hint: 'How many sentinel pills do you need if **each consumer exits as soon as it consumes one**?',
    mentalModel:
      'In the **Poison Pill** pattern, the producer enqueues **one sentinel `POISON_PILL` object per consumer** (so **3 pills** for 3 consumers) right after the last real item! Because the queue is FIFO, every consumer finishes processing **all real items first**, then each consumes exactly one pill and exits cleanly!',
    answerMarkdown:
      '**Correct Answer: C.** Enqueue **one `POISON_PILL` sentinel per consumer (3 total)** after the real items. Each consumer processes all real items before taking its pill and exiting cleanly.',
    options: [
      { id: 'A', text: 'Enqueue 1 poison pill; all 3 consumers see it simultaneously and exit.' },
      { id: 'B', text: 'Call Thread.stop() on all 3 consumers once the producer finishes.' },
      { id: 'C', text: 'Enqueue 3 poison pills (1 per consumer) so each drains real work and exits cleanly.' },
      { id: 'D', text: 'Set the queue reference to null.' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `static final Task POISON_PILL = new Task("SHUTDOWN");
int consumerCount = 3;

// After ALL producers finish adding real tasks, enqueue 1 Poison Pill PER consumer:
for (int i = 0; i < consumerCount; i++) {
    queue.put(POISON_PILL); // FIFO: every real task is consumed BEFORE the pills!
}

// Inside each consumer loop:
//   Task t = queue.take();
//   if (t == POISON_PILL) break; // Exit cleanly!`,
    rubric: ['Knows 1 poison pill per consumer enables clean FIFO drain'],
    tags: ['MCQ', 'Poison Pill', 'Shutdown'],
  }),
  q({
    questionId: 'CON-PC-019',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside synchronized(buffer) in put(item), what happens if a developer writes buffer.notifyAll(); BEFORE buffer.add(item);?',
    hint: 'When does the **monitor lock actually get released**?',
    mentalModel:
      'Subtle trap! **It is still functionally correct** because `notifyAll()` does **NOT** release `buffer`’s monitor lock — the waiting consumers cannot re-enter `synchronized(buffer)` until `put()` finishes executing `buffer.add(item)` and exits the `synchronized` block! *However*, calling `notifyAll()` at the **end** of the block is much cleaner and clearer coding style.',
    answerMarkdown:
      '**Correct Answer: B.** It is **still thread-safe** because `notifyAll()` does **not** release the monitor lock until the `synchronized` block exits (after `buffer.add(item)` has already run) — though calling `notifyAll()` **last** is preferred style.',
    options: [
      { id: 'A', text: 'Consumers immediately wake up and crash with NoSuchElementException.' },
      { id: 'B', text: 'It still works correctly because the lock is not released until synchronized exits (after add()).' },
      { id: 'C', text: 'It throws IllegalMonitorStateException.' },
      { id: 'D', text: 'Java fails to compile.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `public synchronized void put(T item) throws InterruptedException {
    while (queue.size() == capacity) wait();
    notifyAll();     // Lock STILL held! Consumers CANNOT run yet!
    queue.add(item); // Runs safely BEFORE lock is released on method exit!
} // <-- NOW lock is released, and consumers see the added item!`,
    rubric: ['Knows notifyAll() does not release monitor until block exit'],
    tags: ['MCQ', 'notifyAll()', 'Monitor Lock', 'Trap'],
  }),
];
