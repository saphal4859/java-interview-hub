import type { Question } from '../types.js';

const TS = '2026-12-29T16:10:00.000Z';
const BATCH = 'CON-ATM-19';
const CONCEPT = 'concurrency.visibility-atomicity.atomic-classes-atomicinteger-atomicreference-cas';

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
    groupName: 'Visibility & Atomicity',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Concurrency', 'Atomic', 'CAS', 'Lock-Free'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const ATOMIC_CLASSES_QUESTIONS: Question[] = [
  q({
    questionId: 'CON-ATM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are atomic classes in Java, and why are they needed in multithreaded programming?',
    hint: 'Lock-free, thread-safe wrapper classes in **`java.util.concurrent.atomic`** (`AtomicInteger`, `AtomicLong`, `AtomicBoolean`, `AtomicReference`, etc.) backed by **CPU-level CAS** + **`volatile` visibility**!',
    mentalModel:
      'Without atomic classes, even a tiny counter like `count++` forces you to choose between **broken races (`volatile int`)** or **heavy blocking locks (`synchronized`)**! Java’s **`java.util.concurrent.atomic`** package gives you the best of both worlds for single-variable updates: **full atomicity + `volatile` visibility + ordering** using **lock-free hardware CAS (Compare-And-Swap)** instructions — zero thread blocking, zero deadlocks, and dramatically higher throughput under low-to-moderate contention!',
    answerMarkdown: [
      '- **What they are:** Thread-safe, **lock-free** classes in `java.util.concurrent.atomic` for atomic single-variable updates:',
      '  - Primitives: `AtomicInteger`, `AtomicLong`, `AtomicBoolean`.',
      '  - References & ABA guards: `AtomicReference<V>`, `AtomicStampedReference<V>`, `AtomicMarkableReference<V>`.',
      '  - Arrays: `AtomicIntegerArray`, `AtomicLongArray`, `AtomicReferenceArray`.',
      '  - High-contention adders: `LongAdder`, `LongAccumulator`.',
      '- **Why needed:** `volatile` gives visibility but *not* compound atomicity (`count++`), while `synchronized` blocks threads and incurs context-switch overhead.',
    ].join('\n'),
    codeSnippet: `// WITHOUT atomic class (RACE CONDITION — even with volatile!):
int unsafeCount = 0;
// unsafeCount++; // 3 non-atomic steps: READ -> +1 -> WRITE (loses updates!)

// WITH AtomicInteger (LOCK-FREE & THREAD-SAFE via CPU CAS!):
AtomicInteger safeCount = new AtomicInteger(0);
int afterInc = safeCount.incrementAndGet();     // Single atomic operation -> 1
boolean swapped = safeCount.compareAndSet(1, 100); // Sets 100 ONLY if currently 1!
System.out.println("afterInc=" + afterInc + ", swapped=" + swapped + ", val=" + safeCount.get());`,
    rubric: ['Names key classes in java.util.concurrent.atomic', 'Contrasts against volatile and synchronized'],
    tags: ['Atomic', 'Fundamentals'],
  }),
  q({
    questionId: 'CON-ATM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is AtomicInteger, and how does it ensure thread-safe operations without using synchronized?',
    hint: 'Stores a **`private volatile int value`** + updates it via **lock-free hardware CAS loops** (`VarHandle` / `Unsafe.compareAndSwapInt`)!',
    mentalModel:
      '`AtomicInteger` is a thread-safe integer wrapper built on **two simple mechanisms** — zero locks! **(1) `private volatile int value;`** gives every read and write immediate **cross-thread visibility and ordering**. **(2) Optimistic CAS retry loop** (via `Unsafe` in Java 8 / `VarHandle` in Java 9+): to increment, it reads the current value `prev`, computes `next = prev + 1`, and asks the CPU *“atomically replace `value` with `next` ONLY IF it is still `prev`!”* If another thread snuck in first, CAS returns `false` and it simply loops and retries with the fresh value — never blocking any thread!',
    answerMarkdown: [
      '- Stores its state in a **`private volatile int value`** field (ensures visibility & ordering).',
      '- Performs mutations using **optimistic lock-free CAS** (via `Unsafe` in Java 8, `VarHandle` / `jdk.internal.misc.Unsafe` in Java 9+).',
      '- **CPU instruction:** Compiles down to a single indivisible hardware instruction (e.g., `LOCK CMPXCHG` on x86, `LDXR`/`STXR` on ARM).',
      '- **If contention occurs:** Losing thread immediately retries with the newly observed value — **never blocks or enters `BLOCKED`**.',
    ].join('\n'),
    codeSnippet: `// Conceptual view of how AtomicInteger#incrementAndGet() works internally:
public final int incrementAndGet() {
    int prev, next;
    do {
        prev = this.value;        // 1. volatile read
        next = prev + 1;          // 2. compute new value locally
    } while (!compareAndSet(prev, next)); // 3. atomic CPU CAS; retry if another thread won!
    return next;
}

// Usage:
AtomicInteger requestId = new AtomicInteger(1000);
System.out.println("Assigned ID: " + requestId.incrementAndGet()); // 1001`,
    rubric: ['Mentions volatile int value and CAS retry loop', 'Names VarHandle/Unsafe and CPU instruction'],
    tags: ['AtomicInteger', 'CAS', 'Internals'],
  }),
  q({
    questionId: 'CON-ATM-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is Compare-And-Swap (CAS), and how does it work internally?',
    hint: 'A **single indivisible CPU instruction** taking **3 operands**: **`(memoryLocation V, expectedValue E, newValue N)`** — “if `V == E`, set `V = N` and return `true`; else leave `V` unchanged and return `false`!”',
    mentalModel:
      'Think of **CAS (Compare-And-Swap)** as **optimistic locking directly in silicon**! It takes **3 inputs**: **(1) Memory address `V`**, **(2) Expected old value `E`**, and **(3) New value `N`**. In **one single indivisible CPU instruction** (like `LOCK CMPXCHG` on x86), the hardware checks: *“Does memory at `V` still equal `E`?”* If **yes**, it writes `N` to `V` and returns `true`! If **no** (another CPU core modified `V` in the meantime!), it leaves `V` untouched and returns `false` — letting your Java code read the fresh value and retry!',
    answerMarkdown: [
      '- **3 operands:** `(V, E, N)` = *(memory location, expected current value, new value)*.',
      '- **Atomic semantics (single hardware instruction):**',
      '  ```text',
      '  if (*V == E) {',
      '      *V = N;',
      '      return true;',
      '  } else {',
      '      return false; // V untouched; caller retries with fresh value',
      '  }',
      '  ```',
      '- **Hardware support:** `LOCK CMPXCHG` (x86-64) or Load-Link/Store-Conditional (`LL/SC`) on ARM.',
      '- **Optimistic model:** Assumes rare conflict; retries in a spin loop instead of suspending the thread.',
    ].join('\n'),
    codeSnippet: `// Exact CAS contract demonstrated with AtomicInteger:
AtomicInteger stock = new AtomicInteger(10);

// Thread A read expected=10, wants to decrement to 9:
boolean threadAWon = stock.compareAndSet(10, 9); // V(10) == E(10) -> sets 9, returns TRUE!

// Thread B ALSO read expected=10 earlier, tries same CAS:
boolean threadBWon = stock.compareAndSet(10, 9); // V(9) != E(10) -> leaves 9, returns FALSE!

System.out.println("A won: " + threadAWon + " | B won: " + threadBWon + " | stock: " + stock.get());
// Output: A won: true | B won: false | stock: 9`,
    rubric: ['Names all 3 CAS operands (V, E, N)', 'Explains single atomic CPU instruction + retry'],
    tags: ['CAS', 'Hardware', 'Lock-Free'],
  }),
  q({
    questionId: 'CON-ATM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does compareAndSet() work in AtomicInteger?',
    hint: 'Atomically updates to `update` **if and only if** the current value `== expected` — returns **`true`** on success, **`false`** on mismatch (**does NOT loop/retry automatically**)!',
    mentalModel:
      '`compareAndSet(expected, update)` is a **single-shot atomic CAS attempt**: it compares the current `volatile` value against `expected`; if they match, it writes `update` and returns **`true`**; if not, it leaves the value untouched and returns **`false`**! Notice the difference from `incrementAndGet()`: `compareAndSet()` does **not** retry automatically — you decide whether to retry in a loop, abort, or handle the conflict!',
    answerMarkdown: [
      '- Signature: **`boolean compareAndSet(int expectedValue, int newValue)`**.',
      '- **Atomically:** If `current == expectedValue`, sets `current = newValue` and returns **`true`**; otherwise makes **no change** and returns **`false`**.',
      '- **Memory semantics:** Has full **`volatile` read + `volatile` write** (happens-before) semantics.',
      '- **Single attempt:** Unlike `getAndUpdate()`/`incrementAndGet()`, it does *not* retry on failure.',
    ].join('\n'),
    codeSnippet: `// Practical use case: Lock-free "initialize once" / "claim task" guard!
AtomicInteger taskStatus = new AtomicInteger(0); // 0 = PENDING, 1 = RUNNING, 2 = DONE

public void tryRunTask() {
    // Only the ONE thread that flips 0 -> 1 actually executes the task!
    if (taskStatus.compareAndSet(0, 1)) {
        try {
            System.out.println(Thread.currentThread().getName() + " claimed & executing task!");
            taskStatus.set(2); // DONE
        } catch (RuntimeException e) {
            taskStatus.set(0); // Rollback to PENDING on error
            throw e;
        }
    } else {
        System.out.println(Thread.currentThread().getName() + " skipped (already claimed/done).");
    }
}`,
    rubric: ['Explains single-shot expected/update boolean return', 'Shows practical claim/guard example'],
    tags: ['compareAndSet()', 'AtomicInteger'],
  }),
  q({
    questionId: 'CON-ATM-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between AtomicInteger and volatile int?',
    hint: '**`volatile int`** = visibility + ordering ONLY (**`count++` LOSES updates!**). **`AtomicInteger`** = visibility + ordering **AND compound atomicity** (via CAS)!',
    mentalModel:
      'Think of **`AtomicInteger`** as **`volatile int` + hardware CAS superpowers**! Both are lock-free and both guarantee visibility and ordering — *but* `volatile int` breaks the moment you do **`count++`**, **`count += 5`**, or *check-then-act*, because those are multi-step operations. `AtomicInteger` wraps those compound operations (`incrementAndGet()`, `addAndGet()`, `compareAndSet()`, `updateAndGet()`) in indivisible CAS loops so updates are **never lost**!',
    answerMarkdown: [
      '| Aspect | `volatile int` | `AtomicInteger` |',
      '|---|---|---|',
      '| **Visibility & Ordering** | **Yes** | **Yes** |',
      '| **Single read/write atomic?** | **Yes** | **Yes** |',
      '| **Compound ops (`++`, `+=`, CAS) atomic?** | **No (lost updates!)** | **Yes (via CAS)** |',
      '| **Memory overhead** | Primitive (`4` bytes) | Object wrapper + `volatile int` field |',
      '| **When to use** | Single-writer status/version overwritten independently | Multi-threaded counters, IDs, CAS state transitions |',
    ].join('\n'),
    codeSnippet: `volatile int vCount = 0;
AtomicInteger aCount = new AtomicInteger(0);

// Suppose 10 threads each increment 10,000 times (expected total = 100,000):
vCount++;                 // BROKEN! Final value often ~78,412 (lost updates!)
aCount.incrementAndGet(); // CORRECT! Final value ALWAYS exactly 100,000!

// volatile = visibility + ordering ONLY (no compound atomicity!)
// AtomicInteger = visibility + ordering + compound CAS atomicity!`,
    rubric: ['Distinguishes compound atomicity gap of volatile int'],
    tags: ['AtomicInteger', 'volatile', 'Comparison'],
  }),
  q({
    questionId: 'CON-ATM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is AtomicReference, and when would you use it instead of AtomicInteger?',
    hint: '**`AtomicReference<V>`** atomically reads/writes/CAS-swaps **object references** (not just `int`) — ideal for **immutable state records, lock-free stacks/queues, and hot-swapping multi-field snapshots**!',
    mentalModel:
      'Use **`AtomicInteger`** when your state fits in a single `int` (counters, flags, sequence IDs). Use **`AtomicReference<V>`** whenever you need to atomically swap or CAS an **object reference** — especially **multiple correlated fields grouped inside an immutable Java `record`**! Instead of locking two separate `AtomicInteger`s (which would break atomicity across the pair!), you pack `(balance, version, lastTxId)` into an **immutable `record AccountSnapshot(...)`** and atomically update the entire snapshot in **one lock-free `updateAndGet()` CAS**!',
    answerMarkdown: [
      '- **`AtomicReference<V>`** provides lock-free atomic reads, writes, and CAS operations on an **object reference `V`**.',
      '- **Crucial nuance:** `compareAndSet(expected, update)` compares references using **`==` (identity)**, **NOT `.equals()`**!',
      '- **Best use cases:**',
      '  1. **Multi-field atomic updates** using an **immutable `record`** snapshot (no locks!).',
      '  2. **Lock-free data structures** (Treiber stack head pointer, Michael-Scott queue tail).',
      '  3. **Atomic config/cache reference swaps**.',
    ].join('\n'),
    codeSnippet: `// Immutable record groups MULTIPLE correlated fields into ONE atomic snapshot!
record WalletState(int balance, long txCount) {}

class LockFreeWallet {
    private final AtomicReference<WalletState> state =
        new AtomicReference<>(new WalletState(1000, 0));

    public WalletState deposit(int amount) {
        // Atomically updates BOTH balance AND txCount together — NO lock needed!
        return state.updateAndGet(old ->
            new WalletState(old.balance() + amount, old.txCount() + 1)
        );
    }

    public WalletState getSnapshot() {
        return state.get(); // Always consistent pair of (balance, txCount)!
    }
}`,
    rubric: ['Explains object reference CAS and immutable record multi-field updates', 'Notes == identity comparison'],
    tags: ['AtomicReference', 'Immutable Snapshot'],
  }),
  q({
    questionId: 'CON-ATM-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do atomic classes achieve thread safety using CAS operations?',
    hint: 'The **4-part lock-free loop**: **(1) `volatile` read** current state → **(2) compute new state locally** → **(3) atomic CPU CAS** → **(4) retry if another thread won!**',
    mentalModel:
      'Every mutating method on `Atomic*` (`incrementAndGet`, `getAndAdd`, `updateAndGet`, `accumulateAndGet`) runs the **exact same 4-step optimistic pattern**: read the current `volatile` value `prev`, compute `next` locally with a **pure side-effect-free function**, attempt hardware **`CAS(prev, next)`**, and if another thread modified it first (`CAS` returns `false`), **loop and retry with the new value**! Because your lambda inside `updateAndGet(fn)` can be **called more than once** under contention, **never put side effects** (DB writes, logging, API calls) inside it!',
    answerMarkdown: [
      '1. **Read** current `volatile` value (`prev`).',
      '2. **Compute** desired next value (`next = op(prev)`) locally — **must be side-effect-free!**',
      '3. **Execute hardware CAS:** atomically swap `prev → next` only if memory still equals `prev`.',
      '4. **Retry on failure:** If another thread changed it first, loop back to step 1 with the fresh value.',
      '- **Result:** Lock-free thread safety (at least one competing thread always makes progress in a finite number of steps).',
    ].join('\n'),
    codeSnippet: `AtomicInteger balance = new AtomicInteger(500);

// WARNING: The lambda passed to updateAndGet() may execute MULTIPLE times if CAS retries!
// Keep it PURE & side-effect-free (NO DB writes, NO HTTP calls, NO logging inside!).
int updated = balance.updateAndGet(current -> Math.max(0, current - 100));
System.out.println("Updated balance: " + updated); // prints: Updated balance: 400`,
    rubric: ['Walks through read -> compute -> CAS -> retry', 'Warns against side effects in updateAndGet() lambdas'],
    tags: ['CAS', 'updateAndGet()', 'Lock-Free'],
  }),
  q({
    questionId: 'CON-ATM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between getAndIncrement(), incrementAndGet(), and compareAndSet()?',
    hint: '**`getAndIncrement()`** = `i++` (returns **OLD** value). **`incrementAndGet()`** = `++i` (returns **NEW** value). **`compareAndSet(e, n)`** = conditional single-shot swap (returns **`boolean`**)!',
    mentalModel:
      'Super quick mental map: **`getAndIncrement()`** is atomic **`i++`** (returns the **old** value, then increments — great for **0-based array indexing**!). **`incrementAndGet()`** is atomic **`++i`** (increments first, returns the **new** value — great for **1-based ID generation**!). **`compareAndSet(expected, update)`** is **conditional** (updates *only if* current equals `expected`, returns **`true`/`false`**, does *not* retry automatically!).',
    answerMarkdown: [
      '| Method | Equivalent To | Return Value | Retries Automatically? |',
      '|---|---|---|---|',
      '| `getAndIncrement()` | Atomic `i++` | **Old** value (before `+1`) | **Yes** (internal CAS loop) |',
      '| `incrementAndGet()` | Atomic `++i` | **New** value (after `+1`) | **Yes** (internal CAS loop) |',
      '| `compareAndSet(e, n)` | `if (v == e) v = n` | **`boolean`** (`true` if swapped) | **No** (single attempt) |',
    ].join('\n'),
    codeSnippet: `AtomicInteger counter = new AtomicInteger(10);

int oldVal = counter.getAndIncrement(); // returns 10, counter is now 11 (like counter++)
int newVal = counter.incrementAndGet(); // counter is now 12, returns 12 (like ++counter)
boolean ok = counter.compareAndSet(12, 50); // matches 12 -> sets 50, returns true
boolean fail = counter.compareAndSet(12, 99); // current is 50 != 12 -> unchanged, returns false

System.out.printf("old=%d, new=%d, ok=%s, fail=%s, final=%d%n", oldVal, newVal, ok, fail, counter.get());
// Output: old=10, new=12, ok=true, fail=false, final=50`,
    rubric: ['Distinguishes return values and retry behavior of all 3 methods'],
    tags: ['AtomicInteger', 'API'],
  }),
  q({
    questionId: 'CON-ATM-009',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is the ABA problem in CAS, and how can it be prevented using AtomicStampedReference?',
    hint: '**ABA:** Value changes **`A → B → A`** while Thread 1 sleeps; CAS blindly sees **`A == A`** and succeeds even though state changed underneath! **Fix:** Pair value with a **monotonic version `stamp` (`(A, v1) → (B, v2) → (A, v3)`)** via **`AtomicStampedReference`**!',
    mentalModel:
      'Think of **leaving a ₹500 note on your desk**: while you step out, someone steals your ₹500 note (**A → B**) and later puts a *different* ₹500 note back (**B → A**). When you return, CAS only checks *“is there still a ₹500 note?”* (**A == A** → `true`!) and never notices the sneaky swap! In a **lock-free stack**, popping `A`, freeing/modifying `A.next`, and pushing `A` back causes **silent stack corruption**! **`AtomicStampedReference<V>`** solves this by pairing the reference with an **`int` version stamp**: every write bumps the stamp (`v1 → v2 → v3`). Now Thread 1’s CAS checks `(ref == A && stamp == 1)` — sees actual `(A, stamp == 3)` — and **correctly rejects the stale update!**',
    answerMarkdown: [
      '- **The ABA Problem:**',
      '  1. Thread 1 reads value **`A`** and gets preempted.',
      '  2. Thread 2 changes **`A → B → A`** (possibly mutating underlying links/memory).',
      '  3. Thread 1 wakes up, executes `CAS(expected=A, new=C)` → **succeeds wrongly** because value looks unchanged (`A == A`)!',
      '- **Where it actually hurts:** Lock-free linked data structures (stacks/queues) or state machines where transitions matter, not just equality.',
      '- **Fix — `AtomicStampedReference<V>`:** Stores `(reference, int stamp)`. Every modification increments `stamp`, so `(A, 1)` ≠ `(A, 3)` — CAS fails cleanly!',
      '- *(Related: **`AtomicMarkableReference<V>`** pairs reference with a `boolean` mark bit, used for lazy-delete flags.)*',
    ].join('\n'),
    codeSnippet: `public class AbaPreventionDemo {
    public static void main(String[] args) throws InterruptedException {
        AtomicStampedReference<String> ref = new AtomicStampedReference<>("A", 1);

        // Thread 1 captures BOTH reference "A" AND version stamp 1:
        int[] stampHolder = new int[1];
        String expectedRef = ref.get(stampHolder); // expectedRef="A", stamp=1
        int expectedStamp = stampHolder[0];

        // Thread 2 sneakily performs A -> B -> A, bumping the stamp every time!
        ref.compareAndSet("A", "B", 1, 2); // (A, 1) -> (B, 2)
        ref.compareAndSet("B", "A", 2, 3); // (B, 2) -> (A, 3)

        // Thread 1 attempts CAS expecting (A, 1) — actual is (A, 3)!
        boolean success = ref.compareAndSet(expectedRef, "C", expectedStamp, expectedStamp + 1);
        System.out.println("CAS succeeded? " + success); // FALSE! ABA detected & prevented!
        System.out.println("Current: (" + ref.getReference() + ", stamp=" + ref.getStamp() + ")"); // (A, stamp=3)
    }
}`,
    rubric: ['Explains A -> B -> A sequence accurately', 'Demonstrates AtomicStampedReference with version stamp'],
    tags: ['ABA Problem', 'AtomicStampedReference', 'CAS'],
  }),
  q({
    questionId: 'CON-ATM-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages and limitations of atomic classes compared to synchronized and ReentrantLock?',
    hint: '**Pros:** **lock-free, no deadlocks, no context-switch blocking, blazing fast** under low-moderate contention. **Cons:** **single variable only**, **CPU spin storms under extreme contention** (use `LongAdder`!), **ABA problem**, **no `wait()/Condition`**!',
    mentalModel:
      'I frame the trade-off sharply so interviewers know I pick the **right tool for the job**: **`Atomic*` wins** for **single-variable counters, flags, and simple CAS updates** under low-to-moderate contention (no blocking, no context switches, immune to deadlocks!). **Locks (`synchronized` / `ReentrantLock`) win** whenever you must guard **multiple mutable variables together**, need **`wait()/notify()` or `Condition` signaling**, need **fairness**, or face **extreme write contention** where CAS retries burn CPU spinning endlessly *(except pure counters, where **`LongAdder`** crushes both!)*',
    answerMarkdown: [
      '| Aspect | Atomic Classes (`CAS`) | `synchronized` / `ReentrantLock` |',
      '|---|---|---|',
      '| **Blocking / Deadlocks** | **Lock-free** (no blocking, no deadlocks) | Blocking (deadlock possible) |',
      '| **Low/moderate contention speed** | **Very fast** (no OS context switch) | Slower (monitor/park overhead) |',
      '| **Extreme write contention** | **Degrades** (CPU spin retries, cache ping-pong) | Handles via parking (*use `LongAdder` for counters!*) |',
      '| **Multiple related variables** | Hard (must wrap in immutable `record`) | **Natural & clean** |',
      '| **Condition waiting (`wait`/`await`)** | **Not supported** | **Supported** |',
      '| **ABA risk** | Yes (need `AtomicStampedReference`) | No |',
    ].join('\n'),
    codeSnippet: `// Choosing the right concurrency primitive for your exact workload:
//
//   1. Single counter (low-moderate contention) -> AtomicLong / AtomicInteger
//   2. Single counter (HIGH write contention!)  -> LongAdder (striped @Contended Cells!)
//   3. Multi-field atomic snapshot swap         -> AtomicReference<MyImmutableRecord>
//   4. Multi-variable mutable invariant / wait  -> synchronized or ReentrantLock (+ Condition)`,
    rubric: ['Balances lock-free pros against spin storms, ABA, and single-variable scope'],
    tags: ['Atomic', 'synchronized', 'ReentrantLock', 'Trade-offs'],
  }),
  q({
    questionId: 'CON-ATM-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple threads increment a shared counter one million times each. How would you implement this using AtomicInteger without losing updates?',
    hint: 'Share a single **`AtomicInteger counter`**, call **`counter.incrementAndGet()`** in each thread, and **`join()`** (or `ExecutorService`) before reading **`counter.get()`**!',
    mentalModel:
      'Every thread calls **`counter.incrementAndGet()`** (never `counter.set(counter.get() + 1)` — that breaks atomicity!). After all threads complete (`join()` or `awaitTermination`), `counter.get()` is **guaranteed to equal `numThreads × 1_000_000`** with zero lost updates! *(Senior bonus tip: if 16+ threads hammer this single counter continuously, mention **`LongAdder`** — it avoids cache-line bouncing and runs 5–10× faster!)*',
    answerMarkdown: [
      '- Declare a shared **`AtomicInteger`** (or **`AtomicLong`** if total can exceed `Integer.MAX_VALUE`).',
      '- Call **`counter.incrementAndGet()`** inside each worker thread (never `set(get() + 1)`!).',
      '- Wait for all threads to finish (`join()` / `CountDownLatch`) before reading **`counter.get()`**.',
      '- *High-contention note:* Prefer **`LongAdder`** if many threads increment simultaneously and you only read the total occasionally.',
    ].join('\n'),
    codeSnippet: `public class MillionIncrementDemo {
    public static void main(String[] args) throws InterruptedException {
        AtomicInteger counter = new AtomicInteger(0);
        int threads = 4;
        int incrementsPerThread = 1_000_000;

        List<Thread> workers = new ArrayList<>();
        for (int t = 0; t < threads; t++) {
            Thread worker = new Thread(() -> {
                for (int i = 0; i < incrementsPerThread; i++) {
                    counter.incrementAndGet(); // Atomic CAS — NEVER loses an update!
                }
            });
            workers.add(worker);
            worker.start();
        }
        for (Thread w : workers) w.join();

        System.out.println("Final count: " + counter.get()); // ALWAYS 4000000!
    }
}`,
    rubric: ['Uses incrementAndGet() and joins before get()', 'Mentions LongAdder and AtomicLong overflow note'],
    tags: ['Scenario', 'AtomicInteger', 'Counter'],
  }),
  q({
    questionId: 'CON-ATM-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Two threads attempt to update the same AtomicReference simultaneously. How does CAS ensure that only a valid update succeeds?',
    hint: 'Both read the same `expected` reference; the **hardware executes one CAS before the other** — the **first succeeds (`true`)**, the **second sees the changed reference (`!= expected`) and fails (`false`)** so it retries!',
    mentalModel:
      'Because CAS runs as a **single indivisible CPU instruction** serialized across cores via cache coherency (MESI), the two simultaneous `compareAndSet(oldRef, newRef)` calls **cannot both succeed**! Whoever reaches the memory cache line first sees `current == oldRef`, swaps in its `newRef`, and gets **`true`**. The second thread sees `current == newRefFromWinner` (which is `!= oldRef`!), leaves memory untouched, and gets **`false`** — so it re-reads the winner’s reference and decides whether to retry or abort!',
    answerMarkdown: [
      '1. Both threads read the current reference (`oldRef`).',
      '2. Both call `ref.compareAndSet(oldRef, myNewRef)`.',
      '3. CPU cache coherency serializes the two atomic CAS instructions:',
      '   - **Winner:** Sees `current == oldRef` → swaps to `myNewRef` → returns **`true`**.',
      '   - **Loser:** Sees `current != oldRef` → makes **no change** → returns **`false`** (re-reads & retries if using `updateAndGet()`).',
    ].join('\n'),
    codeSnippet: `AtomicReference<String> leader = new AtomicReference<>("NONE");

// Thread A and Thread B BOTH attempt to claim leadership simultaneously:
boolean aWon = leader.compareAndSet("NONE", "Node-A"); // true  (first wins!)
boolean bWon = leader.compareAndSet("NONE", "Node-B"); // false ("Node-A" != "NONE"!)

System.out.println("Leader: " + leader.get() + " | A=" + aWon + ", B=" + bWon);
// Output: Leader: Node-A | A=true, B=false`,
    rubric: ['Explains serialized atomic CAS producing exactly one true and one false'],
    tags: ['Scenario', 'AtomicReference', 'CAS'],
  }),
  q({
    questionId: 'CON-ATM-013',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'You are implementing a lock-free stack using AtomicReference. What problems can occur if the same reference value changes from A to B and then back to A?',
    hint: '**Classic ABA corruption in a Treiber Stack!** Thread 1 prepares `CAS(head: A -> A.next)`, while Thread 2 pops `A`, pops `B`, and **re-pushes `A` pointing to a DIFFERENT `next` (say `C`)** → Thread 1’s CAS wrongly succeeds and **silently drops nodes from the stack!**',
    mentalModel:
      'This is the **exact canonical ABA textbook failure** (Treiber Stack)! Trace it cleanly: **(1)** Stack is `A → B → C`. Thread 1 wants to `pop()`: it reads `head = A` and `next = B`, then gets paused! **(2)** Thread 2 pops `A`, pops `B`, and pushes **`A` back** on top of `C` — so the stack is now `A → C`! **(3)** Thread 1 wakes up and runs `head.compareAndSet(A, B)`. Because `head` is `A` again, **CAS returns `true`!** — setting `head = B`, **even though `B` was already popped and lost from the stack!** Fix: use **`AtomicStampedReference<Node<T>>`** so `(A, stamp=1)` ≠ `(A, stamp=4)`, or **allocate a fresh immutable `Node` on every push** (in garbage-collected Java, fresh nodes have unique addresses so ABA vanishes for newly pushed nodes!).',
    answerMarkdown: [
      '- **Failure (ABA in Treiber Stack):**',
      '  1. Stack: `A -> B -> C`. Thread 1 reads `oldHead = A`, `newHead = B` (paused).',
      '  2. Thread 2 pops `A`, pops `B`, then **re-pushes `A`** → Stack is now `A -> C`.',
      '  3. Thread 1 resumes `CAS(head, A, B)` → **succeeds wrongly!** Stack is corrupted (`head` points to popped node `B`; `C` is lost!).',
      '- **Fixes:**',
      '  1. Use **`AtomicStampedReference<Node<T>>`** (increment version stamp on every push/pop).',
      '  2. Never reuse `Node` instances in Java — allocate a fresh `new Node<>(value, oldHead)` on every push so GC ensures unique identities!',
    ].join('\n'),
    codeSnippet: `// SAFE Lock-Free Treiber Stack (fresh Node per push avoids node-reuse ABA in Java!):
class LockFreeStack<T> {
    private static final class Node<T> {
        final T value;
        final Node<T> next;
        Node(T value, Node<T> next) { this.value = value; this.next = next; }
    }

    private final AtomicReference<Node<T>> head = new AtomicReference<>();

    public void push(T item) {
        Node<T> oldHead;
        Node<T> newHead;
        do {
            oldHead = head.get();
            newHead = new Node<>(item, oldHead); // Fresh object identity every push!
        } while (!head.compareAndSet(oldHead, newHead));
    }

    public T pop() {
        Node<T> oldHead;
        Node<T> newHead;
        do {
            oldHead = head.get();
            if (oldHead == null) return null;
            newHead = oldHead.next;
        } while (!head.compareAndSet(oldHead, newHead));
        return oldHead.value;
    }
}`,
    rubric: ['Traces exact A->B->C to A->C stack corruption', 'Mentions AtomicStampedReference and fresh Node allocation'],
    tags: ['Scenario', 'ABA Problem', 'Treiber Stack'],
  }),
  q({
    questionId: 'CON-ATM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'A CAS operation repeatedly fails because multiple threads are updating the same variable. What performance problems can occur, and how would you address them?',
    hint: '**Problems:** **CPU spin-loop burn**, **cache-line bouncing (false sharing)**, **livelock / starvation**! **Fixes:** **`LongAdder` / `LongAccumulator` (cell striping)**, **ThreadLocal batching**, **exponential backoff**, or **lock**!',
    mentalModel:
      'Under heavy write contention (say 32 threads smashing one `AtomicLong`), CAS hits a wall: **every winning write invalidates the CPU cache line on all 31 other cores** (*cache-line bouncing*), causing 31 cores to fail their CAS, burn 100% CPU retrying in spin loops, and drop throughput below a plain lock! **How to fix it:** **(1)** For counters/sums, switch to **`LongAdder` / `LongAccumulator`** — it stripes updates across an array of padded `Cell`s (one per core/thread hash!) and sums them only when you call `.sum()`! **(2)** **Batch updates locally** (increment a local variable in a loop, flush once!). **(3)** Use **adaptive backoff / yield** or switch to a **blocking lock** when contention is extreme.',
    answerMarkdown: [
      '**Performance problems under high CAS contention:**',
      '1. **Spin-loop CPU waste:** Threads retry CAS continuously without making progress.',
      '2. **Cache-line bouncing:** Every write invalidates that cache line across all CPU cores (MESI traffic storm).',
      '3. **Starvation / high tail latency:** Unlucky threads can repeatedly lose CAS races.',
      '**Solutions:**',
      '1. **`LongAdder` / `LongAccumulator`** for high-contention counters/metrics (cell striping!).',
      '2. **Thread-local batching:** Accumulate locally and flush to the atomic once per batch.',
      '3. **Backoff / Jitter** before retrying custom CAS loops.',
      '4. **Switch to `ReentrantLock` / `synchronized`** if work is large enough that spinning wastes more CPU than parking.',
    ].join('\n'),
    codeSnippet: `// WITHOUT striping (SLOW under 32 threads): 1 cache line hammered by CAS retries!
AtomicLong hotCounter = new AtomicLong();
hotCounter.incrementAndGet(); // Constant MESI cache-line invalidation!

// WITH LongAdder (5x-10x FASTER under high contention!):
// Stripes updates across padded @Contended Cell[] slots; sums lazily on .sum()!
LongAdder fastCounter = new LongAdder();
fastCounter.increment();
long total = fastCounter.sum(); // Reads base + all Cells`,
    rubric: ['Explains cache-line bouncing & spin waste', 'Recommends LongAdder and batching'],
    tags: ['Scenario', 'CAS Contention', 'LongAdder'],
  }),
  q({
    questionId: 'CON-ATM-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'You need to atomically update an object’s state only if its current value matches an expected value. How would you implement this using AtomicReference?',
    hint: 'Use **`atomicRef.compareAndSet(expectedRef, newImmutableState)`** — and remember it compares with **`==` (reference identity)**, **NOT `.equals()`**!',
    mentalModel:
      'Simply call **`ref.compareAndSet(expectedRef, newState)`** — passing the exact object reference you previously read via `ref.get()`! For multi-field domain state, wrap the fields in an **immutable Java `record`** so you never mutate the object in place (mutating in place breaks `==` detection!). And always remember the **#1 `AtomicReference` trap**: `compareAndSet` uses **`==` reference identity**, *NOT* `.equals()` — so if you pass `new OrderState("PAID")` instead of the exact `expected` reference returned by `ref.get()`, CAS will return `false` even when all field values look identical!',
    answerMarkdown: [
      '- Read the current snapshot: `State expected = stateRef.get();`',
      '- Construct a **new immutable state object**: `State next = new State(...);`',
      '- Call **`stateRef.compareAndSet(expected, next)`** — returns `true` only if no other thread swapped the reference in the meantime.',
      '- **Crucial rule:** `compareAndSet` compares with **`==`**, **not `.equals()`**!',
    ].join('\n'),
    codeSnippet: `record OrderStatus(String status, int version) {}

AtomicReference<OrderStatus> orderRef =
    new AtomicReference<>(new OrderStatus("CREATED", 1));

// 1. Read exact current reference:
OrderStatus expected = orderRef.get();

// 2. Build NEW immutable instance (never mutate expected in place!):
OrderStatus next = new OrderStatus("PAID", expected.version() + 1);

// 3. Conditional atomic swap (compares using == reference identity!):
boolean updated = orderRef.compareAndSet(expected, next);
System.out.println("Transitioned CREATED -> PAID? " + updated + " | Current: " + orderRef.get());`,
    rubric: ['Uses immutable object + compareAndSet(expected, next)', 'Highlights == comparison'],
    tags: ['Scenario', 'AtomicReference', 'CAS'],
  }),
  q({
    questionId: 'CON-ATM-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Does AtomicReference.compareAndSet(expected, newValue) compare the current reference with expected using .equals() or ==?',
    hint: 'Think about **object identity vs logical equality** at the hardware pointer-CAS level!',
    mentalModel:
      'Hardware CAS compares raw **memory addresses / pointers** — so `AtomicReference.compareAndSet()` strictly uses **`==` (reference identity)**, **never `.equals()`**! Passing a *different* object instance that merely happens to be `.equals()` will return **`false`**!',
    answerMarkdown:
      '**Correct Answer: B.** `AtomicReference.compareAndSet()` compares references using **`==` (reference identity)**, **not `.equals()`**.',
    options: [
      { id: 'A', text: 'Uses .equals() so logically equal objects match.' },
      { id: 'B', text: 'Uses == (reference identity) so only the exact same object instance matches.' },
      { id: 'C', text: 'Uses hashCode() first, then .equals().' },
      { id: 'D', text: 'Uses Comparable.compareTo().' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `// TRAP: AtomicReference.compareAndSet() compares with == (IDENTITY), NOT .equals()!
AtomicReference<String> ref = new AtomicReference<>(new String("OPEN"));

// Different String object instance with identical text -> == is FALSE!
boolean failed = ref.compareAndSet(new String("OPEN"), "CLOSED");
System.out.println("With new String: " + failed); // prints: false!

// Using the exact reference returned by ref.get() -> == is TRUE!
String current = ref.get();
boolean ok = ref.compareAndSet(current, "CLOSED");
System.out.println("With exact ref:  " + ok);     // prints: true!`,
    rubric: ['Knows AtomicReference uses == rather than .equals()'],
    tags: ['MCQ', 'AtomicReference', 'Trap'],
  }),
  q({
    questionId: 'CON-ATM-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'You write: if (count.get() == 0) { count.set(1); } using an AtomicInteger. Is this check-then-act sequence thread-safe?',
    hint: 'Are **`get()` and `set()`** combined into a **single atomic operation**?',
    mentalModel:
      '**No!** Even though `get()` is individually atomic and `set()` is individually atomic, **combining two separate atomic calls is STILL a race condition**! Thread A and Thread B can both observe `count.get() == 0` simultaneously and both execute `count.set(1)`. Fix it with a single **`count.compareAndSet(0, 1)`**!',
    answerMarkdown:
      '**Correct Answer: B.** Two separate atomic calls (`get()` then `set()`) form a non-atomic **check-then-act race condition**. Replace them with a single **`count.compareAndSet(0, 1)`**.',
    options: [
      { id: 'A', text: 'Yes — because AtomicInteger is thread-safe, any combination of its methods is atomic.' },
      { id: 'B', text: 'No — it is a race condition; use a single count.compareAndSet(0, 1) instead.' },
      { id: 'C', text: 'Yes, if count is also marked volatile.' },
      { id: 'D', text: 'It throws ConcurrentModificationException.' },
    ],
    correctAnswers: ['B'],
    codeSnippet: `AtomicInteger count = new AtomicInteger(0);

// BROKEN (two separate atomic calls -> check-then-act RACE CONDITION!):
if (count.get() == 0) {
    // Another thread can slip in right here and also see 0!
    count.set(1);
}

// FIXED (single indivisible hardware CAS!):
boolean initialized = count.compareAndSet(0, 1);
System.out.println("This thread won init? " + initialized);`,
    rubric: ['Spots compound check-then-act race on AtomicInteger'],
    tags: ['MCQ', 'AtomicInteger', 'Race Condition'],
  }),
  q({
    questionId: 'CON-ATM-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'How does AtomicMarkableReference<V> differ from AtomicStampedReference<V>?',
    hint: 'Compare the **extra metadata** each one pairs with the reference `V`!',
    mentalModel:
      '**`AtomicStampedReference<V>`** pairs the reference with an **`int` version stamp** (great for full ABA prevention with version numbers!). **`AtomicMarkableReference<V>`** pairs the reference with a **`boolean` mark bit** (great for “is this node logically deleted?” in lock-free linked lists!).',
    answerMarkdown:
      '**Correct Answer: A.** `AtomicStampedReference` attaches an **`int` stamp** (full version counter for ABA); `AtomicMarkableReference` attaches a **`boolean` mark bit** (e.g., logical deletion flag).',
    options: [
      { id: 'A', text: 'AtomicStampedReference pairs V with an int stamp; AtomicMarkableReference pairs V with a boolean mark bit.' },
      { id: 'B', text: 'AtomicMarkableReference uses synchronized locks; AtomicStampedReference uses CAS.' },
      { id: 'C', text: 'AtomicStampedReference works only for primitives.' },
      { id: 'D', text: 'They are aliases for the exact same class.' },
    ],
    correctAnswers: ['A'],
    codeSnippet: `// 1. AtomicStampedReference: pairs reference with an int version stamp (full ABA guard!)
AtomicStampedReference<String> stamped = new AtomicStampedReference<>("A", 1);
stamped.compareAndSet("A", "B", 1, 2); // (A, 1) -> (B, 2)

// 2. AtomicMarkableReference: pairs reference with a boolean mark bit (e.g., lazy delete!)
AtomicMarkableReference<String> marked = new AtomicMarkableReference<>("A", false);
marked.compareAndSet("A", "A", false, true); // Logically marked deleted!`,
    rubric: ['Differentiates int stamp vs boolean mark'],
    tags: ['MCQ', 'ABA Problem', 'AtomicMarkableReference'],
  }),
  q({
    questionId: 'CON-ATM-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In a Java microservice where 64 threads constantly increment a single global request counter (read only once per minute for metrics), which class gives the best throughput?',
    hint: 'Think about **avoiding single cache-line CAS spin storms**!',
    mentalModel:
      'With 64 threads hammering one `AtomicLong`, **cache-line bouncing and CAS retries crush performance**. **`LongAdder`** (Java 8+) dynamically stripes increments across an array of padded `Cell` objects so threads rarely collide, delivering **up to 10× higher write throughput** — you only pay to sum the cells when calling `.sum()` once per minute!',
    answerMarkdown:
      '**Correct Answer: C.** **`LongAdder`** uses **cell striping** to spread writes across multiple cache-padded cells, drastically reducing CAS contention compared to `AtomicLong` or `volatile long`.',
    options: [
      { id: 'A', text: 'volatile long' },
      { id: 'B', text: 'synchronized long' },
      { id: 'C', text: 'LongAdder' },
      { id: 'D', text: 'AtomicLong' },
    ],
    correctAnswers: ['C'],
    codeSnippet: `// 64 threads incrementing continuously, read once/min -> LongAdder crushes AtomicLong!
LongAdder requestCounter = new LongAdder();

// Called on hot HTTP request path (distributed across padded Cells):
requestCounter.increment();

// Called once per minute by Prometheus / Actuator metrics scraper:
long total = requestCounter.sum();`,
    rubric: ['Identifies LongAdder for high-contention write-heavy counters'],
    tags: ['MCQ', 'LongAdder', 'Performance'],
  }),
];
