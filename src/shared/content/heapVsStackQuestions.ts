import type { Question } from '../types.js';

const TS = '2026-12-29T12:30:00.000Z';
const BATCH = 'CJ-HVS-19';
const CONCEPT = 'core-java.jvm-garbage-collection.heap-vs-stack';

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
    groupName: 'JVM & Garbage Collection',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['JVM', 'Memory', 'Heap', 'Stack'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const HEAP_VS_STACK_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-HVS-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Heap Memory and Stack Memory in Java?',
    hint: '**Stack** = fast, per-thread **LIFO** memory for method call frames & local primitives/refs. **Heap** = large, shared **GC-managed** pool for **all objects, arrays, and instance fields**!',
    mentalModel:
      'Think of **Stack** as each thread’s **personal desk** and **Heap** as a **shared warehouse**! Every time a method runs, the thread puts a neat **Stack Frame** on top of its desk holding local primitive values and sticky-note *addresses* (references) pointing into the warehouse. The instant the method returns, that frame vanishes cleanly — zero Garbage Collection required! Meanwhile, **every actual `new Object()`, array, String Pool literal, and instance field lives inside the shared Heap warehouse**, where the **Garbage Collector** sweeps up objects once nobody holds a reference to them anymore.',
    answerMarkdown: [
      '- **Stack Memory:** Per-thread **LIFO** memory allocated automatically when a thread starts; holds **Stack Frames** (method params, local primitives, object references, operand stack).',
      '- **Heap Memory:** Single **shared** pool created when the JVM starts; holds **all objects, arrays, instance variables, and the String Pool** (since Java 7), managed automatically by the **Garbage Collector**.',
    ].join('\n'),
    codeSnippet: `public class MemoryDemo {
    public static void main(String[] args) {
        int id = 101;                        // Primitive '101' -> STACK (main frame)
        Order o = new Order(id, "Laptop");   // Ref 'o' -> STACK | Order object -> HEAP
    } // 'main' frame popped: 'id' and 'o' gone; Order becomes eligible for GC!
}`,
    rubric: ['Clearly defines LIFO per-thread Stack vs GC-managed shared Heap'],
    tags: ['Memory', 'Heap', 'Stack', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-HVS-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the key differences between Heap and Stack memory?',
    hint: 'Compare **contents, thread visibility, lifetime, allocation speed, GC, sizing flags (`-Xms`/`-Xmx` vs `-Xss`), and error thrown**!',
    mentalModel:
      'I hit all seven high-signal contrasts in one crisp table: **what’s stored**, **shared vs private**, **lifetime** (GC vs LIFO pop), **speed** (pointer bump on Stack vs TLAB/heap alloc + GC), **size flags** (`-Xms`/`-Xmx` vs `-Xss`), **thread-safety**, and **failure error** (`OutOfMemoryError` vs `StackOverflowError`)!',
    answerMarkdown: [
      '| Aspect | Heap Memory | Stack Memory |',
      '| :--- | :--- | :--- |',
      '| **Stores** | Objects, arrays, instance fields, String Pool | Method frames, local primitives, object **references** |',
      '| **Thread visibility** | **Shared** across ALL threads | **Private** per thread |',
      '| **Thread-safety** | Needs sync / volatile / immutability | **Inherently thread-safe** |',
      '| **Allocation / Cleanup** | Dynamic + **Garbage Collector** | LIFO pointer bump (instant pop!) |',
      '| **Size** | Much larger (GBs) | Small per thread (~1 MB default) |',
      '| **JVM Flags** | **`-Xms`**, **`-Xmx`** | **`-Xss`** |',
      '| **When exhausted** | **`OutOfMemoryError: Java heap space`** | **`StackOverflowError`** |',
    ].join('\n'),
    codeSnippet: `# Typical Spring Boot microservice JVM memory flags:
java -Xms1g -Xmx2g -Xss512k -XX:MaxMetaspaceSize=512m -jar order-service.jar`,
    codeLang: 'bash',
    rubric: ['Covers storage, sharing, lifetime/GC, flags (-Xmx/-Xss), and OOM vs StackOverflow'],
    tags: ['Memory', 'Heap', 'Stack', 'Comparison'],
  }),
  q({
    questionId: 'CJ-HVS-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Where are objects and their references stored in Java?',
    hint: '**Objects ALWAYS live on the Heap** *(unless JIT Escape Analysis optimizes them onto the Stack/registers!)*. **References live wherever they are declared** — local ref on **Stack**, instance-field ref on **Heap**!',
    mentalModel:
      'Give the super-accurate nuance that separates senior answers from textbook ones! **Actual object instances** (`new Employee()`) **live on the Heap** *(with a cool JIT note: if HotSpot’s **Escape Analysis** proves a short-lived object never escapes a method, it can allocate/scalar-replace it directly on the Stack or CPU registers!)*. **References**, on the other hand, **live *wherever they are declared***: a **local reference** (`Employee e = ...`) lives inside the **Stack frame**; an **instance-field reference** (`class Department { Employee lead; }`) lives inside the enclosing `Department` object on the **Heap**!',
    answerMarkdown: [
      '- **Object itself (`new Foo()`):** **Heap** *(JIT Escape Analysis may eliminate heap alloc for non-escaping locals!)*.',
      '- **Local variable reference:** **JVM Stack** (inside current method frame).',
      '- **Instance field reference:** **Heap** (inside the owning object!).',
      '- **`static` field reference (Java 8+):** **Heap** (inside the `java.lang.Class<?>` object!).',
    ].join('\n'),
    codeSnippet: `class Department {
    Employee lead = new Employee("Asha"); // 'lead' ref -> HEAP (inside Department!)
                                          // Employee object -> HEAP
    void printTemp() {
        Employee temp = new Employee("Ravi"); // 'temp' ref -> STACK (printTemp frame!)
                                              // Employee object -> HEAP
    }
}`,
    rubric: ['Objects on Heap (+ optional Escape Analysis)', 'References follow declaration scope (Stack for locals, Heap for fields)'],
    tags: ['Memory', 'Heap', 'Stack', 'Trap'],
  }),
  q({
    questionId: 'CJ-HVS-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Where are local variables, instance variables, and `static` variables stored?',
    hint: '**Local:** Stack (objects they point to on Heap). **Instance:** Heap (inside owner object). **`static`:** **`Class<?>` object on the Heap in Java 8+** *(metadata in Metaspace)*!',
    mentalModel:
      'Crystal-clear 3-row breakdown: **(1) Local variables** (primitives & object references declared inside methods/blocks) live in the **Stack frame** on the thread’s JVM Stack. **(2) Instance variables** (primitives & object references declared on a class without `static`) live **inside the owning object on the Heap**. **(3) `static` variables:** watch the Java 8+ interview detail! The *class metadata* lives in **Metaspace**, **while the actual `static` variable slots live inside the `java.lang.Class<?>` object on the Heap** (and of course any object a `static` reference points to also lives on the Heap!).',
    answerMarkdown: [
      '| Variable Kind | Primitive Value Stored | Reference Stored | Pointed-To Object Stored |',
      '| :--- | :--- | :--- | :--- |',
      '| **Local variable** | **Stack** | **Stack** | **Heap** |',
      '| **Instance variable** | **Heap** (in owning object) | **Heap** (in owning object) | **Heap** |',
      '| **`static` variable (Java 8+)** | **Heap** (in `Class<?>` object) | **Heap** (in `Class<?>` object) | **Heap** |',
    ].join('\n'),
    codeSnippet: `class Account {
    static double interestRate = 0.05; // Stored in Class<Account> on HEAP (Java 8+)
    private double balance;            // Stored inside each Account object on HEAP

    void deposit(double amount) {      // 'amount' -> STACK frame
        double updated = balance + amount; // 'updated' -> STACK frame
        balance = updated;
    }
}`,
    rubric: ['Distinguishes local (Stack), instance (Heap), and static (Heap Class<?> in Java 8+ / Metaspace metadata)'],
    tags: ['Memory', 'Heap', 'Stack'],
  }),
  q({
    questionId: 'CJ-HVS-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is Heap memory shared between multiple threads?',
    hint: '**YES — one single Heap shared by ALL threads in the JVM!** That’s *exactly* why shared mutable objects need **`synchronized`, `volatile`, `Lock`, or `Atomic*`**!',
    mentalModel:
      '**Yes — Heap memory is completely shared across every thread inside a JVM process.** Any two threads holding a reference to the same object read and write the exact same Heap memory (potentially cached in separate CPU L1/L2 caches!). That’s why **race conditions and visibility bugs** happen on Heap objects — and why we protect shared mutable Heap state with **`synchronized`**, **`volatile`**, **`Lock`**, **atomic classes**, or **immutability**!',
    answerMarkdown: [
      '- **Answer:** **Yes** — single shared Heap per JVM process.',
      '- **Concurrency impact:** Shared mutable objects require synchronization (`synchronized`, `Lock`, `ConcurrentHashMap`, `Atomic*`, or immutable `record`s).',
      '- **Performance detail:** HotSpot gives each thread a private **TLAB (Thread-Local Allocation Buffer)** slice *inside* Eden so fast concurrent object allocations don’t fight over a global Heap lock!',
    ].join('\n'),
    codeSnippet: `// Shared counter object lives on HEAP -> two threads racing causes lost updates!
class SharedCounter {
    private int count = 0; // On HEAP (shared across all threads!)
    public synchronized void increment() { count++; } // Protected!
}`,
    rubric: ['Answers Yes + ties to race conditions/synchronization + optional TLAB bonus'],
    tags: ['Memory', 'Heap', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-HVS-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is Stack memory shared between multiple threads?',
    hint: '**NO — strictly private per thread!** Each thread owns its own JVM Stack — so **local primitive variables are 100% thread-safe automatically!**',
    mentalModel:
      '**No — Stack memory is strictly private to each individual thread.** Thread A can never read or modify Thread B’s Stack frames! That’s why **local primitive variables inside a method are inherently thread-safe** with zero locks — even when 1,000 concurrent Spring Boot request threads execute the exact same `@Service` method simultaneously! *(Note: if two threads share a **reference** to the **same Heap object**, the references are private on each stack, **but the Heap object itself IS still shared**!)*',
    answerMarkdown: [
      '- **Answer:** **No** — every thread gets its own isolated JVM Stack (`-Xss` per thread).',
      '- **Thread-safety payoff:** Local variables in singleton Spring `@Service` beans are **naturally thread-safe**!',
      '- **Watch out:** Calling `new ArrayList<>()` locally is safe; mutating a *shared field* from two threads is **not**.',
    ].join('\n'),
    codeSnippet: `@Service // Singleton bean shared by 200 HTTP threads!
public class TaxService {
    public BigDecimal calculate(BigDecimal amount) {
        // 'rate' & 'tax' live in EACH thread's OWN private stack frame -> 100% thread-safe!
        BigDecimal rate = new BigDecimal("0.18");
        BigDecimal tax = amount.multiply(rate);
        return tax;
    }
}`,
    rubric: ['Answers No + ties to stateless Spring singletons being thread-safe'],
    tags: ['Memory', 'Stack', 'Concurrency', 'Spring'],
  }),
  q({
    questionId: 'CJ-HVS-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when Stack memory gets exhausted?',
    hint: 'Throws **`java.lang.StackOverflowError`** (a `VirtualMachineError` subclass — **do NOT catch it in normal code**!) — OR **`OutOfMemoryError: unable to create native thread`** when spawning too many threads!',
    mentalModel:
      'There are **two exact JVM failures** tied to Stack memory: **(1) Single thread pushes too many frames** (deep/infinite recursion) → throws **`StackOverflowError`** (if uncaught, that thread terminates!). **(2) Spawning too many threads** so the OS runs out of RAM to allocate another new thread’s `-Xss` stack (e.g., 10,000 platform threads × 1 MB = 10 GB!) → throws **`OutOfMemoryError: unable to create native thread`** *(one huge reason Java 21 **Virtual Threads** are such a game-changer!)*',
    answerMarkdown: [
      '- **Single thread too deep:** Throws **`java.lang.StackOverflowError`** (extends `VirtualMachineError` → `Error`).',
      '- **Too many platform threads (OS can’t allocate new `-Xss` stacks):** Throws **`OutOfMemoryError: unable to create native thread`**.',
      '- **Mitigation:** Fix unbounded recursion (convert to iteration/tail logic), tune `-Xss` carefully, or adopt **bounded thread pools / Java 21 Virtual Threads**.',
    ].join('\n'),
    codeSnippet: `// Deep recursion exceeds thread's -Xss stack limit -> StackOverflowError!
int factorial(int n) {
    if (n <= 1) return 1; // Missing this base case triggers StackOverflowError!
    return n * factorial(n - 1);
}`,
    rubric: ['Names StackOverflowError + bonus OOM unable to create native thread'],
    tags: ['Memory', 'Stack', 'Errors'],
  }),
  q({
    questionId: 'CJ-HVS-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `StackOverflowError`, and when does it occur?',
    hint: 'Unchecked JVM **`Error`** thrown when a thread’s **Stack Frame depth exceeds `-Xss`** — classic causes: **missing recursion base case, circular `toString()`/`hashCode()`/`equals()`, and Jackson bidirectional JSON cycles!**',
    mentalModel:
      '**`StackOverflowError`** is an unchecked JVM `Error` thrown when a thread runs out of stack space pushing method frames. Beyond textbook **infinite recursion**, I always name **two real-world Spring Boot causes** interviewers love hearing: **(1) Bidirectional JPA entity relationships** (`Order` → `OrderItem` → `Order` → ...) triggering infinite recursion inside Lombok `@Data`’s generated **`toString()` / `hashCode()`** OR **Jackson JSON serialization** (fix with `@JsonIgnore` / DTOs / `@ToString.Exclude`!), and **(2) Mutual recursion** (`methodA()` calls `methodB()` which calls `methodA()`!).',
    answerMarkdown: [
      '- **Hierarchy:** `Throwable` → `Error` → `VirtualMachineError` → **`StackOverflowError`**.',
      '- **Top 3 causes:**',
      '  1. **Unbounded recursion** (missing or unreachable base case).',
      '  2. **Mutual recursion** (`A() → B() → A()`).',
      '  3. **Real Spring/JPA classic:** Bidirectional entity cycle (`User ↔ Order`) inside `toString()`, `hashCode()`, or Jackson serialization!',
      '- **Fix:** Fix base case / switch to iterative loop / break entity cycles with DTOs or `@ToString.Exclude`.',
    ].join('\n'),
    codeSnippet: `// Real-world Spring/JPA StackOverflowError trap:
@Entity class Order {
    @OneToMany(mappedBy = "order")
    List<OrderItem> items; // Lombok @ToString includes items -> item.toString() calls order.toString()!
}
@Entity class OrderItem {
    @ManyToOne
    @ToString.Exclude      // FIX: break bidirectional cycle!
    Order order;
}`,
    rubric: ['Explains StackOverflowError + real-world JPA/Jackson/Lombok circular cause'],
    tags: ['Memory', 'Stack', 'Errors', 'Spring'],
  }),
  q({
    questionId: 'CJ-HVS-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `OutOfMemoryError`, and how can it occur in Heap memory?',
    hint: '**`OutOfMemoryError: Java heap space`** happens when the **Heap hits `-Xmx`** and **GC cannot reclaim enough memory** — common causes: **memory leaks (`static` Maps, unclosed caches, `ThreadLocal`), loading huge DB/file sets into RAM, or undersized `-Xmx`!**',
    mentalModel:
      '**`OutOfMemoryError: Java heap space`** fires when your app requests memory for a new object on the Heap, the JVM is already at **`-Xmx`**, and even a **Full Garbage Collection** cannot free enough bytes! Notice the two distinct root causes: **(1) True memory leaks** — objects stay *unintentionally reachable* (e.g., unbounded `static HashMap` cache with no eviction/TTL, unremoved `ThreadLocal` values on pooled threads, or forgotten event listeners). **(2) Excessive live data / spikes** — e.g., running `SELECT *` on 10 million DB rows into a `List` instead of **paginating/streaming**, or parsing giant JSON/Excel files fully in memory!',
    answerMarkdown: [
      '- **Trigger:** Allocation fails at `-Xmx` even after Full GC.',
      '- **Top causes:**',
      '  1. **Unbounded caches / `static` collections** (no TTL / LRU max size).',
      '  2. **`ThreadLocal` leaks** in Tomcat / thread pools (forgot `.remove()` in `finally`).',
      '  3. **Loading massive DB/file payloads** into RAM at once (`findAll()` without pagination!).',
      '  4. **Undersized `-Xmx`** for genuine traffic.',
      '- **Debugging toolkit:** **`-XX:+HeapDumpOnOutOfMemoryError`** → inspect `.hprof` dump in **Eclipse MAT / VisualVM** to find GC roots holding the leaked objects!',
    ].join('\n'),
    codeSnippet: `# Always enable automatic heap dumps on OOM in production microservices:
java -Xmx2g -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/dumps/ -jar app.jar`,
    codeLang: 'bash',
    rubric: ['Explains cause at -Xmx after Full GC', 'Lists leaks vs giant queries + HeapDumpOnOutOfMemoryError'],
    tags: ['Memory', 'Heap', 'Errors', 'Production'],
  }),
  q({
    questionId: 'CJ-HVS-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Garbage Collection work with Heap memory?',
    hint: 'Uses **GC Roots reachability** (NOT reference counting — handles circular references cleanly!) + **Mark → Sweep/Compact** across **Generations**!',
    mentalModel:
      'Java’s Garbage Collector keeps the Heap clean automatically using **Reachability Analysis** (not reference counting!). Starting from **GC Roots** — active local references on **JVM Stacks**, **`static` variables**, active threads, and JNI global refs — the GC traces every live object graph. Anything **NOT reachable** from any GC Root (even two dead objects pointing to each other in a cycle!) is garbage and reclaimed via **Mark → Sweep → Compact** (moving survivors together to eliminate memory fragmentation!). Most objects die young (**Weak Generational Hypothesis**), so GC cleans the **Young Generation** fast and frequently while scanning the **Old Generation** far less often.',
    answerMarkdown: [
      '- **GC Roots:** Local refs on all **Stacks**, **`static` refs**, active thread objects, JNI refs.',
      '- **Cycle handling:** Two unreachable objects referencing *each other* (`A ↔ B`) **ARE collected** (unlike naive reference counting!).',
      '- **Core phases:** **Mark** (trace reachable graph) → **Sweep** (free dead slots) → **Compact/Copy** (remove fragmentation).',
      '- **Does GC clean Stack?** **No** — Stack frames pop automatically in `O(1)` on method return.',
    ].join('\n'),
    codeSnippet: `// Circular reference is NOT a leak in Java!
void createCycle() {
    Node a = new Node();
    Node b = new Node();
    a.next = b;
    b.next = a; // Cycle!
} // Method exits: stack refs 'a' & 'b' popped -> unreachable from GC Roots -> BOTH collected!`,
    rubric: ['Explains GC Roots reachability + cycle collection + Mark/Sweep/Compact'],
    tags: ['Memory', 'Heap', 'GC'],
  }),
  q({
    questionId: 'CJ-HVS-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Young Generation and Old Generation in Heap memory?',
    hint: 'Built on the **Weak Generational Hypothesis (95%+ of objects die young!)** — **Eden + S0/S1** (fast **Minor GC**) vs **Tenured/Old** (less frequent **Major/Full GC**)!',
    mentalModel:
      'Because **90%–98% of Java objects are short-lived** (DTOs, iterators, `StringBuilder`s inside HTTP requests — the **Weak Generational Hypothesis**!), scanning the entire multi-GB Heap every time would waste huge CPU. So Java splits the Heap into **two generations**: **(1) Young Generation** (`Eden` + two Survivor spaces `S0`/`S1`) — brand-new objects allocate in **`Eden`**. When `Eden` fills, a super-fast **Minor GC** copies surviving objects to a Survivor space and increments their **age counter**. **(2) Old (Tenured) Generation** — once an object survives enough Minor GCs (default threshold **`15`**, `-XX:MaxTenuringThreshold`), or is too big for Survivor space, it gets **promoted** to Old Gen! Old Gen is collected much less often by **Major / Mixed / Full GC** (which can cause longer pauses if poorly tuned!).',
    answerMarkdown: [
      '| Aspect | Young Generation (`Eden` + `S0` + `S1`) | Old / Tenured Generation |',
      '| :--- | :--- | :--- |',
      '| **What lives here?** | Newly created, short-lived objects (DTOs, request vars) | Long-lived objects (caches, Spring beans, sessions) |',
      '| **GC type** | **Minor GC** (copying collector — very fast!) | **Major / Mixed / Full GC** (slower) |',
      '| **Frequency** | Frequent | Rare |',
      '| **Promotion rule** | Survives **age threshold** (default `15`) or Survivor full | Stays until unreachable & Major/Full GC runs |',
    ].join('\n'),
    codeSnippet: `// Life journey of an object on HotSpot Heap:
// new OrderDto() -> [Eden] --(Minor GC #1)--> [Survivor S0 (age=1)]
//                          --(Minor GC #2)--> [Survivor S1 (age=2)]
//                          ...
//                          --(age == 15)----> [Old / Tenured Gen]`,
    rubric: ['Explains Weak Generational Hypothesis + Eden/S0/S1 vs Old Gen + promotion age 15'],
    tags: ['Memory', 'Heap', 'GC'],
  }),
  // Part 2: 4 Scenario-Based Questions
  q({
    questionId: 'CJ-HVS-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you create an object inside a method and return it, what happens to the object and its reference after the method finishes execution?',
    hint: 'The **local reference inside the callee’s Stack frame is popped and destroyed**, **BUT the Heap object SURVIVES** because the **caller’s Stack frame now holds the copied reference**!',
    mentalModel:
      'Trace both Stack frames cleanly! Inside `createUser()`, the local variable `u` sits in **`createUser`’s Stack frame** and points to the new `User` object on the **Heap**. When `return u;` runs, Java **copies that Heap address back to the caller** (`User callerRef = createUser()`), and immediately **pops `createUser`’s Stack frame** (destroying local ref `u`). The **`User` object stays 100% alive on the Heap** because `callerRef` (still on the caller’s Stack!) keeps it reachable from GC Roots — it only becomes eligible for GC once the *caller* stops referencing it too!',
    answerMarkdown: [
      '- **Callee’s local reference (`u`):** **Destroyed immediately** when callee’s Stack frame pops.',
      '- **The `User` object on the Heap:** **Survives untouched** — NOT garbage-collected!',
      '- **Why:** Returned reference value is assigned to the **caller’s Stack frame** (`callerRef`), keeping the Heap object reachable from GC Roots.',
    ].join('\n'),
    codeSnippet: `User createUser() {
    User u = new User("Asha"); // 'u' on createUser's STACK -> User on HEAP
    return u;                  // Reference value copied back to caller!
} // createUser's stack frame popped ('u' gone), User object stays ALIVE on HEAP!

void caller() {
    User alice = createUser(); // 'alice' on caller's STACK keeps Heap User reachable!
}`,
    rubric: ['Local ref popped, Heap object stays alive via caller ref'],
    tags: ['Memory', 'Heap', 'Stack', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HVS-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If two threads create objects inside their respective methods, where are those objects and local references stored?',
    hint: '**2 separate Stack frames (1 per thread’s private Stack)** holding their own local refs — **pointing to 2 separate objects inside the SAME shared Heap!**',
    mentalModel:
      '**Each thread’s local reference** sits in **its own private JVM Stack** (Thread 1 cannot see Thread 2’s local variable!). **Both actual objects** are allocated inside the **single shared Heap** (typically from each thread’s own fast TLAB slice inside `Eden`!). Even though they share the same physical Heap, they are **two completely distinct objects** — so unless one thread publishes its object reference to a shared field/map/queue, **no synchronization is needed!**',
    answerMarkdown: [
      '- **Local reference 1:** Thread 1’s **private Stack**.',
      '- **Local reference 2:** Thread 2’s **private Stack**.',
      '- **Both created objects:** Inside the **same shared Heap** (separate addresses — allocated lock-free via each thread’s TLAB in Eden!).',
      '- **Thread-safe?** **Yes**, as long as neither object reference escapes to shared state.',
    ].join('\n'),
    codeSnippet: `// Thread-1 Stack: [ref1 -> 0x100]  \
//                                   +--> Shared HEAP: [0x100: User("T1")]  [0x200: User("T2")]
// Thread-2 Stack: [ref2 -> 0x200]  /`,
    rubric: ['Private Stacks for refs + shared Heap for distinct objects + thread-safe unless escaped'],
    tags: ['Memory', 'Heap', 'Stack', 'Concurrency', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HVS-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if a method recursively calls itself without a termination condition?',
    hint: 'Every call pushes a **new Stack Frame** until the thread’s **`-Xss` limit fills up** → throws **`StackOverflowError`**! *(Note: Java does **NOT** perform tail-call optimization!)*',
    mentalModel:
      'Every recursive call pushes another **Stack Frame** onto that thread’s JVM Stack without ever popping the previous ones. Within milliseconds (typically a few thousand frames depending on frame size and `-Xss`), the thread hits its Stack limit and the JVM throws **`java.lang.StackOverflowError`**! And here’s a great extra fact: **HotSpot Java does NOT perform automatic Tail-Call Optimization (TCO)** — so even tail-recursive methods without a base case (or with depth 100,000!) will still throw `StackOverflowError`. Convert deep recursion to an **iterative loop** (or explicit `ArrayDeque` stack)!',
    answerMarkdown: [
      '- **Result:** **`java.lang.StackOverflowError`** (crashes that thread if uncaught).',
      '- **Why:** Each call pushes a frame; zero frames pop → exhausts `-Xss`.',
      '- **Java quirk:** **No Tail-Call Optimization (TCO)** in HotSpot — rewrite very deep recursion as an **iterative loop**!',
    ].join('\n'),
    codeSnippet: `// Infinite recursion -> throws StackOverflowError!
void recurseForever() {
    recurseForever(); // Pushes a new frame onto JVM Stack every single call!
}`,
    rubric: ['Predicts StackOverflowError + explains frame buildup + notes no TCO in Java'],
    tags: ['Memory', 'Stack', 'Errors', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HVS-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If multiple references point to the same object, what happens when one reference is set to `null`? Can the object be garbage-collected?',
    hint: '**NO!** As long as **even ONE active reference** keeps the object reachable from a GC Root, it **CANNOT be garbage-collected**!',
    mentalModel:
      'Setting **`ref1 = null;`** only **clears that single sticky note** — it does **NOT** delete the object on the Heap! Because **`ref2`** (and any other live references) still point to that object, it remains **strongly reachable from GC Roots**, so the Garbage Collector **will NOT touch it**. The object becomes **eligible for GC** *only after* **ALL** strong references (`ref1`, `ref2`, etc.) are cleared or go out of scope — and even then, actual collection happens later whenever GC runs (not instantly!).',
    answerMarkdown: [
      '- **Can it be collected?** **No** — stays alive as long as **≥ 1 strong reference** reaches it from GC Roots.',
      '- **When eligible?** Only when **every** strong reference is set to `null` or goes out of scope (or holds only `WeakReference`/`SoftReference`).',
      '- **Timing:** “Eligible for GC” ≠ collected immediately; JVM runs GC when needed.',
    ].join('\n'),
    codeSnippet: `Order r1 = new Order("ORD-1");
Order r2 = r1;  // TWO references pointing to the SAME Heap Order object!

r1 = null;      // Only clears r1! 'r2' STILL holds the Order object alive!
// NOT eligible for GC yet!

r2 = null;      // NOW zero strong references remain -> ELIGIBLE for Garbage Collection!`,
    rubric: ['Answers No + explains all strong refs must drop + eligible != instant collection'],
    tags: ['Memory', 'Heap', 'GC', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-HVS-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which JVM flag controls the **maximum Stack size per thread** (affecting how deep recursion can go before `StackOverflowError`)?',
    hint: 'Compare **`-Xms`**, **`-Xmx`**, **`-Xss`**, and **`-XX:MaxMetaspaceSize`**!',
    mentalModel:
      'Easy memory hook: **`-Xms`** = Heap **M**in/Start · **`-Xmx`** = Heap **M**ax · **`-Xss`** = **S**tack **S**ize per thread (default ~1 MB on 64-bit Linux)!',
    answerMarkdown: '**`-Xss`** (e.g., `-Xss1m` or `-Xss512k`) sets each thread’s JVM Stack size.',
    codeSnippet: `# -Xms = initial Heap | -Xmx = max Heap | -Xss = per-thread Stack size`,
    options: [
      { id: 'A', text: '`-Xms`' },
      { id: 'B', text: '`-Xmx`' },
      { id: 'C', text: '`-Xss`' },
      { id: 'D', text: '`-XX:MaxMetaspaceSize`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows -Xss controls per-thread stack size'],
    tags: ['Memory', 'JVM', 'MCQ'],
  }),
  q({
    questionId: 'CJ-HVS-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'When you spawn **2,000 platform threads** with default `-Xss1m`, why might the JVM throw **`OutOfMemoryError: unable to create native thread`** even when the Heap has 4 GB free?',
    hint: 'Where do **thread stacks** live — inside `-Xmx` Heap or **outside** it in OS RAM?',
    mentalModel:
      'Crucial production insight: **thread stacks are allocated in *native OS memory*, NOT inside the `-Xmx` Heap!** So spawning thousands of platform threads burns `threads × -Xss` of container RAM (plus OS thread limits!) and crashes with **`OutOfMemoryError: unable to create native thread`** even with an almost-empty Heap! *(This is a huge reason **Java 21 Virtual Threads** grow dynamically from a few KB on the Heap instead of reserving 1 MB upfront!)*',
    answerMarkdown: 'Platform thread stacks live in **native OS memory** (outside `-Xmx` Heap), so `2,000 × 1 MB ≈ 2 GB` of native memory gets consumed independently of Heap usage.',
    codeSnippet: `// Container RAM = Heap (-Xmx) + Metaspace + (Threads * -Xss) + Direct Buffers + Code Cache!`,
    options: [
      { id: 'A', text: 'Because thread stacks live inside the Eden generation of the Heap' },
      { id: 'B', text: 'Because platform thread stacks allocate outside the `-Xmx` Heap in native OS memory' },
      { id: 'C', text: 'Because Java limits every JVM to 512 threads hard-coded' },
      { id: 'D', text: 'Because the PC Register fills the Heap' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows thread stacks reside off-heap in native OS memory'],
    tags: ['Memory', 'Stack', 'Production', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-HVS-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In a method, `Node a = new Node(); Node b = new Node(); a.next = b; b.next = a;` — when the method exits (and neither `a` nor `b` escapes), what happens to `a` and `b`?',
    hint: 'Does Java use **reference counting** or **GC Roots reachability**?',
    mentalModel:
      'Java uses **tracing reachability from GC Roots** — NOT reference counting! Even though `a` and `b` point to each other (each has reference count `1`!), **neither is reachable from any active GC Root** once the method returns — so **both are cleanly garbage-collected!**',
    answerMarkdown: '**Both `a` and `b` become eligible for GC** — reachability analysis handles circular references cleanly.',
    codeSnippet: `// Tracing GC collects unreachable cycles (a <-> b) with zero leaks!`,
    options: [
      { id: 'A', text: 'Neither can ever be garbage-collected (permanent memory leak)' },
      { id: 'B', text: 'Only `a` is collected' },
      { id: 'C', text: 'Both become eligible for GC because neither is reachable from any GC Root' },
      { id: 'D', text: 'Throws `StackOverflowError`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows tracing GC collects unreachable cycles'],
    tags: ['Memory', 'GC', 'MCQ'],
  }),
  q({
    questionId: 'CJ-HVS-019',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Which HotSpot **JIT optimization** allows allocating a short-lived `new Point(3, 4)` **without ever placing it on the Heap**?',
    hint: 'Checks whether the object reference **leaves the current method/thread**!',
    mentalModel:
      '**Escape Analysis** proves at runtime whether an object reference *escapes* the current method or thread. If it doesn’t escape, HotSpot applies **scalar replacement** (splitting `p.x` and `p.y` straight into local CPU registers / Stack!) and **lock elision** — dramatically reducing Heap allocation and Minor GC pressure!',
    answerMarkdown: '**Escape Analysis** (with scalar replacement) lets HotSpot avoid Heap allocation for objects that never leave the method scope.',
    codeSnippet: `// Escape Analysis proves 'p' never escapes -> scalar-replaced onto registers/Stack!
int distSq(int x, int y) {
    Point p = new Point(x, y);
    return p.x * p.x + p.y * p.y;
}`,
    options: [
      { id: 'A', text: 'Class Verification' },
      { id: 'B', text: 'String Interning' },
      { id: 'C', text: 'Escape Analysis (scalar replacement)' },
      { id: 'D', text: 'Reference Counting' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows JIT Escape Analysis / scalar replacement'],
    tags: ['Memory', 'JIT', 'MCQ'],
  }),
];
