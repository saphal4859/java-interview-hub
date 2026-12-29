import type { Question } from '../types.js';

const TS = '2026-12-29T09:00:00.000Z';
const BATCH = 'CJ-FFS-19';
const CONCEPT = 'core-java.collections.fail-fast-vs-fail-safe-iterators';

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
    tags: ['Iterators', 'FailFast', 'Concurrency', 'Collections'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const FAIL_FAST_FAIL_SAFE_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-FFS-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are fail-fast and fail-safe iterators in Java?',
    hint: '**Fail-fast** aborts loudly with **`ConcurrentModificationException`** on structural edits; **fail-safe** (officially **snapshot** or **weakly consistent**) never throws CME!',
    mentalModel:
      'Think of two different philosophies when a collection changes *while* you’re looping over it. **Fail-fast iterators** (in `ArrayList`, `HashMap`, `HashSet`, `TreeMap`, `LinkedList`) iterate directly over the live backing structure and **immediately throw `ConcurrentModificationException`** if they spot an unexpected structural change (`add`/`remove`) — alerting you early to bugs instead of silently skipping or duplicating elements! **Fail-safe iterators** — and I always mention the JDK prefers the precise terms **“snapshot”** (`CopyOnWriteArrayList`, `CopyOnWriteArraySet`) and **“weakly consistent”** (`ConcurrentHashMap`, `ConcurrentLinkedQueue`, `ConcurrentSkipListMap`) — **never throw `ConcurrentModificationException`**, because they either walk an immutable copy of the array or tolerate concurrent mutations cleanly.',
    answerMarkdown: [
      '- **Fail-fast iterator:** Operates directly on the live collection; throws **`ConcurrentModificationException`** on unexpected structural modification (best-effort!). Examples: `ArrayList`, `LinkedList`, `HashMap`, `HashSet`, `TreeMap`.',
      '- **Fail-safe iterator** *(note: official Javadoc avoids the term “fail-safe” and uses 2 precise categories)*:',
      '  - **Snapshot:** Walks an immutable copy created when iteration started (`CopyOnWriteArrayList`, `CopyOnWriteArraySet`).',
      '  - **Weakly consistent:** Walks the live concurrent structure safely; sees some/all edits, visits elements at most once (`ConcurrentHashMap`, `ConcurrentSkipListMap`, `ConcurrentLinkedQueue`).',
    ].join('\n'),
    codeSnippet: `// 1. FAIL-FAST (ArrayList): walks the LIVE backing array and checks modCount
List<String> list = new ArrayList<>(List.of("A", "B", "C"));
for (String s : list) {
    if ("A".equals(s)) {
        // list.remove(s); // Changes size directly -> bumps modCount!
        // Next step calls iterator.next() -> modCount != expectedModCount
        // Result: throws ConcurrentModificationException immediately!
    }
}

// 2. FAIL-SAFE SNAPSHOT (CopyOnWriteArrayList): walks a FROZEN array copy
List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B", "C"));
for (String s : cow) {
    if ("A".equals(s)) {
        cow.add("D"); // Allocates a brand-new array ["A","B","C","D"] and swaps ref
    }
    System.out.print(s + " "); // Output: A B C (loop ONLY sees original snapshot!)
}
System.out.println("\\nAfter loop: " + cow); // After loop: [A, B, C, D]

// 3. WEAKLY CONSISTENT (ConcurrentHashMap): walks live nodes safely
ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();
map.put("Java", 1);
map.put("Spring", 2);
for (String key : map.keySet()) {
    map.put("Kafka", 3); // NEVER throws CME! May or may not appear in this loop
    System.out.println("Visiting: " + key);
}`,
    rubric: ['Defines fail-fast vs fail-safe', 'Uses official Javadoc terms: snapshot & weakly consistent'],
    tags: ['Iterators', 'FailFast', 'FailSafe'],
  }),
  q({
    questionId: 'CJ-FFS-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the differences between fail-fast and fail-safe iterators?',
    hint: 'Compare **exception behavior, memory overhead, backing view (live vs copy/weak), seeing live edits, and `iterator.remove()` support**.',
    mentalModel:
      'I hit the five crisp differences interviewers look for: **(1) Exception:** fail-fast throws `ConcurrentModificationException`; fail-safe never does. **(2) What it reads:** fail-fast reads the live array/buckets; snapshot fail-safe reads an immutable copy; weakly consistent reads live concurrent nodes. **(3) Memory:** fail-fast needs zero extra copy; `CopyOnWriteArrayList` allocates a brand-new array on **every write**! **(4) Visibility of concurrent edits:** snapshot iterators *never* see edits made after creation; weakly consistent iterators *may or may not* see them. **(5) `iterator.remove()`:** supported on fail-fast collections (`ArrayList`, `HashMap`), **NOT supported** (`UnsupportedOperationException`) on `CopyOnWriteArrayList` snapshot iterators!',
    answerMarkdown: [
      '| Aspect | Fail-Fast | Fail-Safe (Snapshot) | Fail-Safe (Weakly Consistent) |',
      '| :--- | :--- | :--- | :--- |',
      '| **Examples** | `ArrayList`, `HashMap`, `HashSet` | `CopyOnWriteArrayList` | `ConcurrentHashMap`, `ConcurrentLinkedQueue` |',
      '| **Throws CME?** | **Yes** (best-effort) | **No** | **No** |',
      '| **Memory overhead** | **Zero copy** | Copies full array on **every write** | Low (no full copy) |',
      '| **Sees concurrent edits?** | Fails on edit | **No** (frozen snapshot) | **Maybe** (some or all) |',
      '| **`iterator.remove()`?** | **Yes** (safe!) | **No** (`UnsupportedOperationException`) | **Yes** (`CHM` supports it) |',
      '| **Package** | `java.util` | `java.util.concurrent` | `java.util.concurrent` |',
    ].join('\n'),
    codeSnippet: `// Difference 1: Fail-fast SUPPORTS iterator.remove() safely
List<String> fast = new ArrayList<>(List.of("A", "B", "C"));
Iterator<String> fastIt = fast.iterator();
while (fastIt.hasNext()) {
    if ("B".equals(fastIt.next())) {
        fastIt.remove(); // Safe! Updates BOTH modCount and expectedModCount
    }
}
System.out.println("ArrayList after remove: " + fast); // [A, C]

// Difference 2: CopyOnWriteArrayList snapshot iterator FORBIDS iterator.remove()
List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B", "C"));
Iterator<String> cowIt = cow.iterator();
cowIt.next(); // returns "A"
try {
    cowIt.remove(); // Snapshot is immutable/detached!
} catch (UnsupportedOperationException e) {
    System.out.println("Cannot call iterator.remove() on snapshot!");
    cow.remove("A"); // Fix: mutate directly on the list instead!
}
System.out.println("CopyOnWriteArrayList after remove: " + cow); // [B, C]`,
    rubric: ['Distinguishes live vs snapshot vs weakly consistent', 'Mentions memory overhead and iterator.remove() difference'],
    tags: ['Iterators', 'Comparison'],
  }),
  q({
    questionId: 'CJ-FFS-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does a fail-fast iterator detect structural modifications?',
    hint: 'Walk through **`modCount`** (collection) vs **`expectedModCount`** (copied when iterator is created) inside `checkForComodification()`!',
    mentalModel:
      'Every non-concurrent `java.util` collection keeps an internal `int modCount` counter that increments on every **structural modification** (`add()`, `remove()`, `clear()`, `trimToSize()` — *not* `list.set(i, newVal)` because replacing an element doesn’t change the list’s size/structure!). When you call `collection.iterator()`, the iterator copies that counter into its own field: **`int expectedModCount = modCount`**. On every subsequent `next()` (or `iterator.remove()`), the iterator calls **`checkForComodification()`**: if **`modCount != expectedModCount`**, someone modified the collection *behind the iterator’s back*, so it immediately throws **`ConcurrentModificationException`**!',
    answerMarkdown: [
      '1. Collection tracks `protected transient int modCount` (incremented on every structural change: `add`, `remove`, `clear`).',
      '2. Iterator snapshots `int expectedModCount = modCount;` at creation.',
      '3. On each `next()` / `previous()` / `remove()`, iterator checks **`if (modCount != expectedModCount) throw new ConcurrentModificationException();`**.',
      '4. Calling **`iterator.remove()`** updates **both** `modCount` *and* `expectedModCount = modCount`, which is why it stays legal!',
      '5. **Note:** `list.set(i, val)` and `map.put(existingKey, newVal)` are **value replacements** (not structural!), so they do **NOT** bump `modCount`.',
    ].join('\n'),
    codeSnippet: `// Simplified OpenJDK ArrayList.Itr showing the exact 3-step detection:
private class Itr implements Iterator<E> {
    int cursor = 0;                 // Index of next element to return
    int lastRet = -1;               // Index of last returned element (-1 if none)
    int expectedModCount = modCount;// Step 1: COPY collection's modCount at creation!

    public E next() {
        checkForComodification();   // Step 2: Check BEFORE reading element
        int i = cursor;
        cursor = i + 1;
        lastRet = i;
        return elementData[i];
    }

    public void remove() {
        checkForComodification();
        ArrayList.this.remove(lastRet); // Increments modCount!
        cursor = lastRet;
        lastRet = -1;
        expectedModCount = modCount;    // Step 3: Re-sync so iterator stays valid!
    }

    final void checkForComodification() {
        if (modCount != expectedModCount) {
            throw new ConcurrentModificationException(); // Caught someone editing behind our back!
        }
    }
}

// Trace:
// 1. list has ["A", "B"], modCount = 2
// 2. Iterator created -> expectedModCount = 2
// 3. list.add("C") called directly -> modCount = 3 (expectedModCount is STILL 2!)
// 4. it.next() -> 3 != 2 -> throws ConcurrentModificationException!`,
    rubric: ['Explains expectedModCount == modCount check', 'Distinguishes structural vs non-structural edits (set / put overwrite)'],
    tags: ['Iterators', 'FailFast', 'Internals'],
  }),
  q({
    questionId: 'CJ-FFS-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `ConcurrentModificationException`, and when does it occur?',
    hint: '**Unchecked `RuntimeException`** — and **it does NOT require two threads!** Most CMEs happen in **single-threaded code** modifying a collection inside a `for-each` loop!',
    mentalModel:
      '`ConcurrentModificationException` (CME) is an **unchecked `RuntimeException`** in `java.util` thrown when a fail-fast iterator (or view like `ArrayList.subList()`) detects an unexpected **structural modification** (`modCount != expectedModCount`). The #1 misconception to bust right away: **you do NOT need multithreading to trigger CME!** 90% of CMEs happen in a **single thread** when you call `list.add()` or `list.remove()` directly inside an enhanced `for-each` loop instead of using `removeIf()` or `iterator.remove()`. It also fires when iterating `subList()` after editing the parent list, or when a second thread modifies an unsynchronized collection.',
    answerMarkdown: [
      '- **Type:** Unchecked (`extends RuntimeException`).',
      '- **When it occurs:**',
      '  1. **Single-threaded (most common!):** Calling `list.add()`/`remove()` or `map.put(newKey)`/`remove()` directly inside a `for-each` loop.',
      '  2. **Multithreaded:** One thread iterates an unsynchronized `ArrayList`/`HashMap` while another structurally modifies it.',
      '  3. **Backed views:** Structurally editing a parent `ArrayList` after calling `subList()`, then accessing the `subList`.',
      '  4. **Mutating inside `forEach()` / `Stream` pipeline** backed by a fail-fast collection.',
    ].join('\n'),
    codeSnippet: `// Case 1: SINGLE-THREADED CME (most common bug — no second thread at all!)
Map<String, Integer> scores = new HashMap<>();
scores.put("Java", 90);
scores.put("Python", 80);

// WITHOUT safe removal: crashes on the next loop step!
try {
    for (String lang : scores.keySet()) {
        if ("Python".equals(lang)) {
            scores.remove(lang); // Structural edit while iterating! modCount bumped!
        }
    }
} catch (ConcurrentModificationException e) {
    System.out.println("Caught CME in a single thread!");
}

// WITH removeIf(): single-pass, safe, readable!
scores.entrySet().removeIf(entry -> "Python".equals(entry.getKey()));
System.out.println("After removeIf: " + scores); // {Java=90}

// Case 2: subList() CME — structural edit on parent invalidates the view!
List<String> parent = new ArrayList<>(List.of("A", "B", "C"));
List<String> view = parent.subList(0, 2); // ["A", "B"]
parent.add("D");                          // Bumps parent.modCount!
// view.size();                           // Throws ConcurrentModificationException!`,
    rubric: ['Identifies unchecked RuntimeException', 'Busts myth that 2 threads are required', 'Lists subList & for-each causes'],
    tags: ['Iterators', 'CME', 'Exceptions'],
  }),
  q({
    questionId: 'CJ-FFS-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `modCount` in Java collections, and how does it help fail-fast iterators?',
    hint: 'A **structural-change counter** inherited from **`AbstractList` / `AbstractMap` subclasses** (`protected transient int modCount`) — **NOT `volatile`** (best-effort bug detector, not a lock!).',
    mentalModel:
      '**`modCount`** is simply an `int` counter (inherited from `AbstractList` on `ArrayList`/`LinkedList`, or declared directly on `HashMap`/`TreeMap`) recording **how many times the collection has been structurally modified** — meaning size changed or internal structure was rearranged (`add`, `remove`, `clear`, `sort`). Every iterator records `expectedModCount = modCount` when created and checks equality on each step. **Crucial subtlety:** `modCount` is **NOT `volatile`** and **NOT synchronized**, because adding memory barriers to every `ArrayList.add()` would hurt single-threaded performance — which is exactly why fail-fast detection is **best-effort** and *never* a replacement for real thread synchronization!',
    answerMarkdown: [
      '- **Field:** `protected transient int modCount = 0;` (`transient` because it doesn’t need serialization).',
      '- **Incremented on:** `add()`, `remove()`, `clear()`, `addAll()`, `removeAll()`, `retainAll()`, `replaceAll()` (size/structure changes).',
      '- **NOT incremented on:** `list.set(i, v)` or `map.put(existingKey, v)` (in-place value updates).',
      '- **Not `volatile`:** Zero synchronization overhead for single-threaded code — meant strictly as a **bug-catching signal**, NOT thread-safety.',
    ].join('\n'),
    codeSnippet: `// NON-STRUCTURAL edits do NOT bump modCount -> NO exception!
List<String> names = new ArrayList<>(List.of("asha", "ravi", "meera"));
int idx = 0;
for (String name : names) {
    names.set(idx++, name.toUpperCase()); // Replaces value in existing slot; size stays 3
}
System.out.println("List after set(): " + names); // [ASHA, RAVI, MEERA]

// Same for HashMap: updating an EXISTING key's value is NOT structural!
Map<String, Integer> counts = new HashMap<>();
counts.put("apples", 1);
counts.put("oranges", 2);
for (Map.Entry<String, Integer> entry : counts.entrySet()) {
    // Updating value of an existing key -> modCount unchanged -> SAFE!
    counts.put(entry.getKey(), entry.getValue() * 10);
}
System.out.println("Map after value update: " + counts); // {apples=10, oranges=20}

// Adding a brand-new key ("bananas") IS structural -> bumps modCount -> CME!`,
    rubric: ['Explains structural change counter + expectedModCount', 'Notes modCount is NOT volatile / NOT synchronization'],
    tags: ['Iterators', 'FailFast', 'Internals'],
  }),
  q({
    questionId: 'CJ-FFS-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which Java collections provide fail-fast iterators?',
    hint: 'Virtually **every standard non-concurrent `java.util` collection** — including `Collections.synchronized*` wrappers and legacy `Vector`/`Hashtable` iterators!',
    mentalModel:
      'As a clean rule of thumb: **pretty much every collection in `java.util` returns a fail-fast `Iterator`!** That includes `ArrayList`, `LinkedList`, `ArrayDeque`, `PriorityQueue`, `HashSet`, `LinkedHashSet`, `TreeSet`, `HashMap`, `LinkedHashMap`, `TreeMap` — **AND** watch out for the classic trap: **`Vector`, `Hashtable`, and `Collections.synchronizedList/Map()` also return fail-fast `Iterator`s** (only `Vector.elements()` / `Hashtable.keys()` legacy `Enumeration`s are *not* fail-fast!).',
    answerMarkdown: [
      '- **Lists:** `ArrayList`, `LinkedList`, `Vector` (`iterator()`), `Stack`, `Collections.synchronizedList(...)`.',
      '- **Sets:** `HashSet`, `LinkedHashSet`, `TreeSet`, `Collections.synchronizedSet(...)`.',
      '- **Maps:** `HashMap`, `LinkedHashMap`, `TreeMap`, `Hashtable` (`keySet`/`entrySet` iterators), `Collections.synchronizedMap(...)`.',
      '- **Queues / Deques:** `ArrayDeque`, `PriorityQueue`.',
      '- **Legacy caveat:** `Vector.elements()` (`Enumeration`) is **not** fail-fast (still not safe without external locking).',
    ].join('\n'),
    codeSnippet: `// TRAP: Collections.synchronizedList() wraps single method calls,
// NOT the whole iteration! Its iterator is STILL fail-fast!
List<String> syncList = Collections.synchronizedList(new ArrayList<>(List.of("A", "B", "C")));

// UNSAFE across threads: Thread 2 could call syncList.add("D") between hasNext() and next()
// for (String s : syncList) { System.out.println(s); } // Risk of CME!

// SAFE: hold the list's monitor lock across the ENTIRE loop!
synchronized (syncList) {
    for (String s : syncList) {
        System.out.println(s); // Guaranteed no CME while we hold syncList's lock
    }
}

// Same rule for Collections.synchronizedMap() — lock on the map itself!
Map<String, Integer> syncMap = Collections.synchronizedMap(new HashMap<>());
syncMap.put("X", 1);
synchronized (syncMap) {
    for (var entry : syncMap.entrySet()) {
        System.out.println(entry.getKey() + "=" + entry.getValue());
    }
}`,
    rubric: ['Lists java.util List/Set/Map/Queue classes', 'Highlights Vector/Hashtable/synchronizedList iterators are fail-fast'],
    tags: ['Iterators', 'FailFast'],
  }),
  q({
    questionId: 'CJ-FFS-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which Java collections provide weakly consistent or snapshot-based iterators?',
    hint: 'Split **`java.util.concurrent`** cleanly into **Snapshot** (`CopyOnWrite*`) vs **Weakly Consistent** (`Concurrent*`, `*BlockingQueue`)!',
    mentalModel:
      'I split **`java.util.concurrent`** into its **two exact iterator families** so the interviewer sees crystal-clear precision: **(1) Snapshot iterators** copy the backing array on every write, so the iterator reads a **frozen immutable array**: **`CopyOnWriteArrayList`** and **`CopyOnWriteArraySet`**. **(2) Weakly consistent iterators** walk the live concurrent structure with zero locks and zero CME — reflecting some or all concurrent edits: **`ConcurrentHashMap`**, **`ConcurrentSkipListMap`**, **`ConcurrentSkipListSet`**, **`ConcurrentLinkedQueue`**, **`ConcurrentLinkedDeque`**, **`LinkedBlockingQueue`**, **`ArrayBlockingQueue`**, and **`PriorityBlockingQueue`**.',
    answerMarkdown: [
      '**Snapshot-based (frozen copy at iterator creation):**',
      '- `CopyOnWriteArrayList`',
      '- `CopyOnWriteArraySet` (backed by `CopyOnWriteArrayList`)',
      '',
      '**Weakly consistent (live concurrent view, no CME):**',
      '- `ConcurrentHashMap` *(and `ConcurrentHashMap.newKeySet()`)*',
      '- `ConcurrentSkipListMap` / `ConcurrentSkipListSet`',
      '- `ConcurrentLinkedQueue` / `ConcurrentLinkedDeque`',
      '- `ArrayBlockingQueue` / `LinkedBlockingQueue` / `PriorityBlockingQueue`',
    ].join('\n'),
    codeSnippet: `// 1. SNAPSHOT-BASED (frozen array copy created when iterator() is called)
//    - Never throws CME
//    - NEVER sees adds/removes made after iteration began
List<String> listeners = new CopyOnWriteArrayList<>(List.of("L1", "L2"));
for (String l : listeners) {
    listeners.add("L3"); // Loop still prints only L1, L2
}
// CopyOnWriteArraySet is backed by CopyOnWriteArrayList internally!
Set<String> activeUsers = new CopyOnWriteArraySet<>();

// 2. WEAKLY CONSISTENT (walks live concurrent structure with zero CME)
//    - May or may not see edits made after iteration began
//    - Visits each unchanged element at most once
Map<String, Integer> cache = new ConcurrentHashMap<>();
Set<String> concurrentSet = ConcurrentHashMap.newKeySet();
Queue<String> taskQueue = new ConcurrentLinkedQueue<>();
NavigableMap<Long, String> timeline = new ConcurrentSkipListMap<>();
BlockingQueue<String> workQueue = new LinkedBlockingQueue<>();`,
    rubric: ['Separates snapshot (CopyOnWrite*) vs weakly consistent (Concurrent* / BlockingQueue*)'],
    tags: ['Iterators', 'FailSafe', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-FFS-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Are fail-fast iterators guaranteed to detect every concurrent modification?',
    hint: '**NO — strictly “best-effort”!** `modCount` isn’t `volatile`, **plus** removing the **penultimate (2nd-to-last) element** in `ArrayList` famously **skips CME**!',
    mentalModel:
      '**No — Java’s own Javadoc explicitly says fail-fast behavior is strictly *“best-effort”* and should only be used to detect bugs, NEVER relied on for program correctness!** There are two great reasons why: **(1) Multithreading:** `modCount` is **not `volatile`**, so one thread may simply keep reading a stale CPU-cached value of `modCount` and miss another thread’s modification entirely! **(2) Single-threaded `ArrayList` quirk:** if you remove the **second-to-last element** inside a `for-each` loop (`["A", "B", "C"]`, remove `"B"`), `cursor` becomes `2` and `size` shrinks to `2` — so `hasNext()` (`cursor != size`) returns **`false`** and exits the loop **without ever calling `next()` / `checkForComodification()`!** Zero exception thrown even though you broke the rule!',
    answerMarkdown: [
      '- **Answer:** **No!** Official Javadoc warns fail-fast is **best-effort only**.',
      '- **Why it can miss edits:**',
      '  1. **Non-`volatile` `modCount`:** Reader threads can see stale CPU-cached values.',
      '  2. **Race timing:** Another thread can modify the list right *after* `checkForComodification()` and *before* reading `elementData[i]`.',
      '  3. **Penultimate-element trap:** Removing the 2nd-to-last element in `ArrayList` makes `hasNext()` return `false` (`cursor == size`), exiting **silently without throwing CME**!',
      '  4. **Never write `catch (ConcurrentModificationException)`** as control flow — fix the bug or use a concurrent collection!',
    ].join('\n'),
    codeSnippet: `// FAMOUS INTERVIEW LOOPHOLE: Removing the SECOND-TO-LAST element skips CME!
List<String> list = new ArrayList<>(List.of("A", "B", "C")); // size = 3

for (String s : list) {
    // Trace:
    //   Step 1: cursor=0, next() returns "A", cursor becomes 1
    //   Step 2: cursor=1, next() returns "B", cursor becomes 2
    if ("B".equals(s)) {
        list.remove(s); // size shrinks 3 -> 2, modCount bumps!
    }
    //   Step 3: loop calls hasNext() -> checks (cursor != size) -> (2 != 2) -> FALSE!
    //   Loop EXITS immediately without calling next() / checkForComodification()!
}

System.out.println("Final list (no CME thrown!): " + list); // [A, C]

// Compare: removing "A" or "C" instead leaves cursor != size -> THROWS CME!`,
    rubric: ['Answers No (best-effort)', 'Gives non-volatile modCount + penultimate-element trap'],
    tags: ['Iterators', 'FailFast', 'Trap'],
  }),
  // Part 2: 7 Scenario-Based Questions
  q({
    questionId: 'CJ-FFS-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if you iterate over an `ArrayList` and add an element directly using `list.add()` inside the loop?',
    hint: 'Throws **`ConcurrentModificationException`** on the next `iterator.next()` — fix using a **separate buffer list + `addAll()`**, **`ListIterator.add()`**, or a snapshot copy!',
    mentalModel:
      'Calling `list.add(...)` directly inside a `for-each` loop increments `modCount`, so on the very next iteration `next()` detects `modCount != expectedModCount` and throws **`ConcurrentModificationException`**! (Note: even in a classic `for (int i = 0; i < list.size(); i++)` loop, calling `list.add()` won’t throw CME — **instead it risks an infinite loop or `OutOfMemoryError`!**) The cleanest fix is either collecting new items into a **separate `toAdd` list** and calling `list.addAll(toAdd)` *after* the loop, OR using **`ListIterator.add()`** (which updates `expectedModCount` properly!).',
    answerMarkdown: [
      '- **Enhanced `for-each` loop:** Throws **`ConcurrentModificationException`** on the next step.',
      '- **Indexed `for (int i = 0; i < list.size(); i++)`:** Does *not* throw CME, **but risks an infinite loop** if you always append!',
      '- **Safe fixes:**',
      '  1. Collect new items into a `List<T> toAdd`, then `list.addAll(toAdd)` after the loop.',
      '  2. Use **`ListIterator.add()`** (updates `expectedModCount` and inserts right before cursor without revisiting).',
    ].join('\n'),
    codeSnippet: `List<String> list = new ArrayList<>(List.of("A", "B"));

// WITHOUT safe add -> throws ConcurrentModificationException on next step!
// for (String s : list) {
//     if ("A".equals(s)) list.add("A-copy");
// }

// FIX 1: Use ListIterator.add() (updates expectedModCount safely)
ListIterator<String> it = list.listIterator();
while (it.hasNext()) {
    String current = it.next();
    if ("A".equals(current)) {
        it.add("A-copy"); // Inserted right BEFORE next cursor position; NOT revisited
    }
}
System.out.println("After ListIterator.add(): " + list); // [A, A-copy, B]

// FIX 2: Collect additions in a separate buffer list, then addAll() AFTER the loop
List<String> toAdd = new ArrayList<>();
for (String s : list) {
    if ("B".equals(s)) {
        toAdd.add("B-copy"); // Does not touch 'list' while iterating!
    }
}
list.addAll(toAdd);
System.out.println("After buffer addAll(): " + list); // [A, A-copy, B, B-copy]`,
    rubric: ['Predicts CME in for-each (and infinite-loop risk in index loop)', 'Shows buffer list or ListIterator.add() fix'],
    tags: ['Iterators', 'ArrayList', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FFS-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if you remove an element from an `ArrayList` using `list.remove()` inside an enhanced `for` loop?',
    hint: '**Usually throws `ConcurrentModificationException`** — *mention the 2nd-to-last element exception!*',
    mentalModel:
      'In almost every case, calling `list.remove()` inside an enhanced `for-each` loop throws **`ConcurrentModificationException`** on the very next call to `iterator.next()`, because `for-each` compiles down to an implicit fail-fast `Iterator` and `list.remove()` increments `modCount` without updating `expectedModCount`. **Bonus detail that impresses interviewers:** there’s *one* sneaky edge case where it won’t throw — removing the **second-to-last element** — because `hasNext()` sees `cursor == size` and exits early before `checkForComodification()` runs. Either way, it’s a bug and must be replaced with **`removeIf()`** or **`Iterator.remove()`**!',
    answerMarkdown: [
      '- **Enhanced `for` desugars to:** `for (Iterator<T> it = list.iterator(); it.hasNext(); ) { T x = it.next(); ... }`.',
      '- **Result:** Throws **`ConcurrentModificationException`** on the next `it.next()` call.',
      '- **Edge-case trap:** Removing the **second-to-last** element exits silently (`cursor == size`) without throwing — still a bug!',
    ].join('\n'),
    codeSnippet: `List<String> list = new ArrayList<>(List.of("A", "B", "C", "D"));

// What you write:
for (String s : list) {
    if ("A".equals(s)) {
        list.remove(s); // Bumps modCount, NOT the hidden iterator's expectedModCount!
    }
}

// What the Java compiler actually generates behind the scenes:
// Iterator<String> hiddenIt = list.iterator(); // expectedModCount = 4
// while (hiddenIt.hasNext()) {
//     String s = hiddenIt.next();              // Calls checkForComodification()!
//     if ("A".equals(s)) {
//         list.remove(s);                      // modCount becomes 5!
//     }
// }
// On next iteration -> hiddenIt.next() sees modCount(5) != expectedModCount(4) -> CME!`,
    rubric: ['Explains for-each desugars to Iterator + CME', 'Mentions penultimate-element edge case'],
    tags: ['Iterators', 'ArrayList', 'Scenario', 'Trap'],
  }),
  q({
    questionId: 'CJ-FFS-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How can you safely remove elements from an `ArrayList` while iterating?',
    hint: 'Rank the 3 clean ways: **1. `list.removeIf(...)` (`O(n)` single-pass!)**, **2. `Iterator.remove()`**, **3. `stream().filter().toList()`** (non-mutating)!',
    mentalModel:
      'I give all three clean options in exact preference order: **(1) Best in Java 8+:** **`list.removeIf(predicate)`** — one crystal-clear line AND **`O(n)`** single-pass compaction on `ArrayList` (zero repeated shifting!). **(2) Classic:** explicit **`Iterator<T>`** calling **`iterator.remove()`** (safe, though `O(n²)` if removing many elements from a huge `ArrayList`). **(3) Immutable / functional style:** **`list = list.stream().filter(keep).toList()`** when you prefer leaving the original list untouched. *(Bonus: backward index loop `for (int i = list.size() - 1; i >= 0; i--)` also works, though `removeIf()` is much cleaner.)*',
    answerMarkdown: [
      '1. **`list.removeIf(predicate)` *(Recommended!)*:** Concise, zero CME, **`O(n)`** single-pass compaction in OpenJDK `ArrayList`.',
      '2. **`Iterator.remove()`:** Classic pre-Java-8 safe approach (updates `expectedModCount`).',
      '3. **`stream().filter(...).toList()`:** Non-mutating — produces a brand-new filtered list.',
      '4. **Reverse index loop:** `for (int i = list.size() - 1; i >= 0; i--)` (safe index shifting, though verbose).',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = new ArrayList<>(List.of(5, 25, 10, 40, 15));

// 1. BEST (Java 8+): single-pass O(n) in-place compaction (no repeated array shifts!)
nums.removeIf(n -> n < 20);
System.out.println("After removeIf: " + nums); // [25, 40]

// 2. Classic Iterator.remove() (works on older Java versions & other collections)
List<Integer> nums2 = new ArrayList<>(List.of(5, 25, 10, 40, 15));
Iterator<Integer> it = nums2.iterator();
while (it.hasNext()) {
    if (it.next() < 20) {
        it.remove(); // Safely updates expectedModCount alongside modCount
    }
}
System.out.println("After Iterator.remove: " + nums2); // [25, 40]

// 3. Non-mutating Stream filter (original list stays completely untouched!)
List<Integer> original = List.of(5, 25, 10, 40, 15);
List<Integer> kept = original.stream()
    .filter(n -> n >= 20)
    .toList();
System.out.println("Kept (new list): " + kept); // [25, 40]

// 4. Reverse indexed loop (shifting only affects already-visited indices)
List<Integer> nums3 = new ArrayList<>(List.of(5, 25, 10, 40, 15));
for (int i = nums3.size() - 1; i >= 0; i--) {
    if (nums3.get(i) < 20) nums3.remove(i);
}`,
    rubric: ['Recommends removeIf() first with O(n) advantage', 'Shows Iterator.remove() and Stream filter'],
    tags: ['Iterators', 'ArrayList', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FFS-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if one thread iterates over a `HashMap` while another thread modifies it?',
    hint: '**`ConcurrentModificationException`, missed/duplicate entries, stale reads, or corrupted state!** Fix: **`ConcurrentHashMap`** (preferred) or `synchronizedMap` with manual lock around the loop.',
    mentalModel:
      'Because `HashMap` is **neither thread-safe nor fail-safe**, the iterator thread will usually crash with **`ConcurrentModificationException`** — *or worse*, silently miss updates, read stale CPU-cached values, or hit corrupted bucket pointers if the writer triggers a `2×` resize! *(And note: updating an **existing** key’s value doesn’t even bump `modCount`, so it won’t throw CME yet still lacks happens-before memory visibility!)* The fix is simple: switch to **`ConcurrentHashMap`** (weakly consistent iterator, lock-free reads, zero CME), or wrap a `HashMap` in `Collections.synchronizedMap()` and hold `synchronized (map)` around **the entire iteration**.',
    answerMarkdown: [
      '- **Likely outcome:** **`ConcurrentModificationException`** (on structural edits like new key `put` / `remove` / resize).',
      '- **Worse silent outcomes:** Stale values (no `volatile` visibility!), missed entries, or structural corruption.',
      '- **Fixes:**',
      '  1. **Preferred:** Replace with **`ConcurrentHashMap`** (no CME, lock-free reads).',
      '  2. **Alternative:** `Collections.synchronizedMap(map)` + explicit **`synchronized (map)` block covering the entire loop**.',
      '  3. **Read-only copy:** Copy entries into an immutable snapshot (`Map.copyOf(map)`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT protection: Thread 1 iterates HashMap while Thread 2 puts new keys
// Result: ConcurrentModificationException, stale cached reads, or lost entries!
Map<String, Integer> unsafe = new HashMap<>();

// FIX 1 (PREFERRED): ConcurrentHashMap — lock-free reads, weakly consistent, zero CME!
ConcurrentHashMap<String, Integer> safe = new ConcurrentHashMap<>();
safe.put("A", 1);
safe.put("B", 2);

// Thread 1 iterates while Thread 2 concurrently writes safe.put("C", 3):
safe.forEach((key, val) -> {
    System.out.println(key + " -> " + val); // Never throws CME!
});

// FIX 2: Synchronized wrapper — MUST lock the map for the ENTIRE loop!
Map<String, Integer> wrapped = Collections.synchronizedMap(new HashMap<>(safe));
synchronized (wrapped) {
    for (Map.Entry<String, Integer> entry : wrapped.entrySet()) {
        System.out.println(entry.getKey() + " -> " + entry.getValue());
    }
}`,
    rubric: ['Explains CME + non-volatile visibility/corruption risks', 'Recommends ConcurrentHashMap'],
    tags: ['Iterators', 'HashMap', 'Concurrency', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FFS-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you modify a `CopyOnWriteArrayList` while iterating over it, will the iterator throw `ConcurrentModificationException`?',
    hint: '**NO — NEVER!** It walks a **frozen snapshot array** created when `iterator()` was called — so new writes **will NOT appear in the current loop** (and `iterator.remove()` throws `UnsupportedOperationException`!).',
    mentalModel:
      '**No — it will NEVER throw `ConcurrentModificationException`!** The moment `iterator()` is called, `CopyOnWriteArrayList` captures a reference to the **current immutable array snapshot**. Any `cow.add()` or `cow.remove()` during the loop creates a **brand-new copy** of the array and swaps the list’s `volatile` reference — leaving the running iterator walking the **untouched original snapshot**! Two subtle gotchas to always mention: **(1)** the running loop **will NOT see the newly added element** until the *next* iteration, and **(2)** calling **`it.remove()`** throws **`UnsupportedOperationException`**!',
    answerMarkdown: [
      '- **Throws CME?** **No — never.**',
      '- **Sees newly added elements during current loop?** **No** (iterates the frozen snapshot captured before the write).',
      '- **Gotcha:** Calling `iterator.remove()`, `set()`, or `add()` throws **`UnsupportedOperationException`** — mutate via `list.remove(...)` instead.',
    ].join('\n'),
    codeSnippet: `// CopyOnWriteArrayList captures a frozen snapshot array when iterator() starts!
List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B"));

for (String s : cow) {
    if ("A".equals(s)) {
        cow.add("C"); // Creates a NEW backing array ["A", "B", "C"]! NO CME!
    }
    System.out.println("In loop (snapshot): " + s);
}
// Output during loop:
//   In loop (snapshot): A
//   In loop (snapshot): B   <-- "C" is NOT visible in the current loop!

System.out.println("After loop (live): " + cow);
// Output after loop:
//   After loop (live): [A, B, C]   <-- Visible on the NEXT iteration!`,
    rubric: ['Answers No CME', 'Clarifies loop sees old snapshot only + iterator.remove() throws UOE'],
    tags: ['Iterators', 'FailSafe', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FFS-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If one thread modifies a `ConcurrentHashMap` while another thread iterates over it, what will the iterator observe?',
    hint: '**Weakly consistent view**: guaranteed **NO CME**, guaranteed **every unchanged entry visited once**, and new/removed entries **MAY or MAY NOT** be observed depending on bucket position!',
    mentalModel:
      'It observes a **weakly consistent view** — not a frozen snapshot! Specifically, Java guarantees three crisp things: **(1)** **Zero `ConcurrentModificationException`**, **(2)** every entry present at iterator creation (and not removed) is visited **exactly once**, and **(3)** concurrent writes/deletes made *after* iteration started **may or may not be seen** (roughly: edits to buckets *ahead* of the iterator’s current index are usually seen; edits to buckets *already passed* are not!). Every entry it *does* return reflects a clean, valid key-value pair — never torn or half-written state.',
    answerMarkdown: [
      '- **Guarantee 1:** Never throws `ConcurrentModificationException`.',
      '- **Guarantee 2:** Visits elements **at most once** (reflects state at or after iterator creation).',
      '- **Guarantee 3:** Concurrent edits in buckets **not yet visited** *may* be seen; edits in buckets **already passed** will *not* be seen.',
      '- **Not a snapshot:** Don’t rely on `ConcurrentHashMap` iteration for a consistent point-in-time financial balance total!',
    ].join('\n'),
    codeSnippet: `ConcurrentHashMap<Integer, String> map = new ConcurrentHashMap<>();
map.put(1, "A");
map.put(2, "B");
map.put(3, "C");

// Thread 1 starts a weakly consistent iteration:
for (Map.Entry<Integer, String> entry : map.entrySet()) {
    System.out.println("Seen: " + entry.getKey() + "=" + entry.getValue());

    // Suppose Thread 2 concurrently executes:
    //   map.put(99, "Z");   -> Goes into some bucket (ahead or behind cursor)
    //   map.remove(2);      -> If not visited yet, Thread 1 may skip it
    //
    // Guarantees:
    //   1. NEVER throws ConcurrentModificationException
    //   2. Every entry is a valid, non-torn key-value pair
    //   3. Unchanged entries are visited at most once
    //   4. NOT a consistent point-in-time snapshot (unlike a frozen copy)
}`,
    rubric: ['Defines weakly consistent guarantees precisely', 'Distinguishes from frozen snapshot'],
    tags: ['Iterators', 'ConcurrentHashMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FFS-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you need to iterate over a collection while multiple threads modify it, which collection or iteration strategy would you choose, and why?',
    hint: 'Match the **exact tool to the read/write pattern + data shape** (`CopyOnWriteArrayList`, `ConcurrentHashMap`, `ConcurrentSkipListMap`, `ConcurrentLinkedQueue`, or **lock + snapshot copy**)!',
    mentalModel:
      'There’s no single magic collection — I pick based on **data shape, read/write ratio, and whether I need a consistent snapshot**! **(1) Key-Value map (any read/write ratio):** **`ConcurrentHashMap`** (or **`ConcurrentSkipListMap`** if sorted). **(2) List, read-heavy & rare writes** (listeners, allowlists): **`CopyOnWriteArrayList`** (lock-free snapshots, zero contention). **(3) List, write-heavy:** `Collections.synchronizedList(new ArrayList<>())` — and **copy a quick snapshot inside `synchronized (list)`**, then iterate the **copy outside the lock** so readers don’t block writers during slow loop work! **(4) Queue / producer-consumer:** **`ConcurrentLinkedQueue`** or **`LinkedBlockingQueue`**.',
    answerMarkdown: [
      '| Workload | Best Choice | Why |',
      '| :--- | :--- | :--- |',
      '| **Map (read/write concurrent)** | **`ConcurrentHashMap`** *(or `ConcurrentSkipListMap` sorted)* | Lock-free reads, per-bucket locks, weakly consistent |',
      '| **List (99% reads, rare writes)** | **`CopyOnWriteArrayList`** | Lock-free immutable snapshot reads |',
      '| **List (frequent writes)** | **`synchronizedList` + copy-under-lock** | Copy snapshot fast under mutex, iterate unlocked |',
      '| **Queue / work items** | **`ConcurrentLinkedQueue`** / **`BlockingQueue`** | Lock-free FIFO / producer-consumer |',
      '| **Need strict atomic snapshot** | Lock around `List.copyOf()` / `Map.copyOf()` | Guarantees consistent point-in-time view |',
    ].join('\n'),
    codeSnippet: `// BEST PATTERN for a WRITE-HEAVY synchronizedList:
// Don't hold the lock during slow I/O/processing!
List<String> sharedTasks = Collections.synchronizedList(new ArrayList<>());
sharedTasks.add("email-1");
sharedTasks.add("email-2");

// Step 1: Take a fast snapshot copy inside synchronized (takes microseconds!)
List<String> snapshot;
synchronized (sharedTasks) {
    snapshot = new ArrayList<>(sharedTasks);
}

// Step 2: Iterate the private copy OUTSIDE the lock (writers are NOT blocked!)
for (String task : snapshot) {
    System.out.println("Sending slow email for: " + task);
}

// For READ-HEAVY lists (e.g., event listeners, 99% reads):
List<String> listeners = new CopyOnWriteArrayList<>(); // Zero locking on reads!

// For concurrent Maps (any read/write ratio):
ConcurrentHashMap<String, Integer> counters = new ConcurrentHashMap<>();`,
    rubric: ['Matches CopyOnWriteArrayList, ConcurrentHashMap, Queue, and copy-under-lock pattern to workloads'],
    tags: ['Iterators', 'Concurrency', 'Design', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-FFS-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when you call `it.remove()` on an `Iterator` obtained from a **`CopyOnWriteArrayList`**?',
    hint: 'Remember: `CopyOnWriteArrayList`’s iterator reads a **frozen snapshot array**!',
    mentalModel:
      'Because a `CopyOnWriteArrayList` iterator walks a detached **immutable snapshot**, OpenJDK intentionally does **NOT** support mutating methods (`remove()`, `set()`, `add()`) on that iterator — calling them immediately throws **`UnsupportedOperationException`**! Use `cowList.remove(element)` directly on the list instead.',
    answerMarkdown: 'Throws **`UnsupportedOperationException`**. Snapshot iterators are read-only; remove elements using `list.remove(...)` directly.',
    codeSnippet: `List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B"));
Iterator<String> it = cow.iterator();
System.out.println(it.next()); // Prints "A"

try {
    it.remove(); // Throws UnsupportedOperationException! Snapshot is read-only
} catch (UnsupportedOperationException e) {
    System.out.println("Snapshot iterator cannot remove!");
    cow.remove("A"); // Correct way: remove directly on the list
}
System.out.println(cow); // [B]`,
    options: [
      { id: 'A', text: 'Safely removes `"A"` from the live list' },
      { id: 'B', text: 'Throws `ConcurrentModificationException`' },
      { id: 'C', text: 'Throws `UnsupportedOperationException`' },
      { id: 'D', text: 'Silently does nothing' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows CopyOnWriteArrayList iterator.remove() throws UOE'],
    tags: ['Iterators', 'FailSafe', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-FFS-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the output of:\n`List<String> list = new ArrayList<>(List.of("A", "B", "C")); for (String s : list) { if (s.equals("B")) list.remove(s); } System.out.println(list);`?',
    hint: '**TRACE `cursor` vs `size` carefully!** `"B"` is the **second-to-last** element!',
    mentalModel:
      'The most famous `ArrayList` fail-fast gotcha! After `"A"` (`cursor=1`), `next()` returns `"B"` (`cursor=2`). `list.remove("B")` shrinks `size` from `3` → **`2`** and bumps `modCount`. On the next loop check, `hasNext()` evaluates **`cursor != size`** → **`2 != 2`** → **`false`!** The loop exits **without calling `next()`**, so `checkForComodification()` NEVER runs and it prints **`[A, C]`** with **no exception!** *(Never rely on this — always use `removeIf()`!)*',
    answerMarkdown: 'Prints **`[A, C]`** with **no exception** — removing the second-to-last element makes `hasNext()` (`cursor != size`) return `false`, skipping `checkForComodification()`!',
    codeSnippet: `List<String> list = new ArrayList<>(List.of("A", "B", "C")); // size = 3

for (String s : list) {
    if ("B".equals(s)) {      // "B" is at index 1 (second-to-last!)
        list.remove(s);       // size shrinks 3 -> 2; modCount bumped!
    }
    // Next hasNext() checks: cursor != size  =>  2 != 2  =>  FALSE!
    // Loop exits silently WITHOUT calling next() or checkForComodification()!
}

System.out.println(list); // Prints: [A, C] (NO exception thrown!)
// NOTE: If you removed "A" or "C" instead -> THROWS ConcurrentModificationException!`,
    options: [
      { id: 'A', text: 'Throws `ConcurrentModificationException`' },
      { id: 'B', text: 'Prints `[A, C]` with no exception (fail-fast best-effort loophole!)' },
      { id: 'C', text: 'Prints `[A, B, C]`' },
      { id: 'D', text: 'Throws `IndexOutOfBoundsException`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Traces penultimate-element cursor == size loophole'],
    tags: ['Iterators', 'FailFast', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-FFS-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Does calling **`list.set(0, "NEW")`** inside an enhanced `for` loop on an `ArrayList` throw `ConcurrentModificationException`?',
    hint: 'Is replacing a value at an existing index a **structural modification**?',
    mentalModel:
      '**No!** `ArrayList.set(index, element)` only overwrites an existing slot without changing `size` or array structure — so it does **NOT** increment `modCount`, and no `ConcurrentModificationException` is thrown!',
    answerMarkdown: '**No** — `set()` is a non-structural update and does **not** increment `modCount`.',
    codeSnippet: `List<String> list = new ArrayList<>(List.of("old", "two"));
for (String s : list) {
    // set() only replaces an existing slot; size stays 2 and modCount does NOT change!
    list.set(0, "NEW");
}
System.out.println(list); // Prints: [NEW, two] (NO ConcurrentModificationException!)`,
    options: [
      { id: 'A', text: 'Yes — every write inside a `for-each` loop throws CME' },
      { id: 'B', text: 'No — `set()` is non-structural and does not increment `modCount`' },
      { id: 'C', text: 'Yes — only if the list has more than 10 elements' },
      { id: 'D', text: 'Fails to compile' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes non-structural set() from structural add()/remove()'],
    tags: ['Iterators', 'FailFast', 'MCQ'],
  }),
  q({
    questionId: 'CJ-FFS-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement about **`Collections.synchronizedList(new ArrayList<>())`** is **true**?',
    hint: 'Check what happens when you **iterate** over it without a manual `synchronized (list)` block!',
    mentalModel:
      'Wrapping an `ArrayList` in `Collections.synchronizedList()` synchronizes **individual method calls** (`add`, `get`, `remove`), **NOT iteration!** Its iterator is **still fail-fast** — so the official Javadoc explicitly requires wrapping every `for-each` / `Iterator` loop in **`synchronized (syncList) { ... }`** to prevent `ConcurrentModificationException` and races!',
    answerMarkdown: 'Its iterator is **still fail-fast** — you **must** wrap the loop in `synchronized (syncList) { ... }` when iterating across threads.',
    codeSnippet: `List<String> syncList = Collections.synchronizedList(new ArrayList<>(List.of("A", "B")));

// Individual calls like syncList.add("C") are synchronized automatically,
// BUT iterating requires holding syncList's monitor lock across the ENTIRE loop!
synchronized (syncList) {
    for (String s : syncList) {
        System.out.println(s); // Safe from CME and race conditions!
    }
}`,
    options: [
      { id: 'A', text: 'Its iterator is automatically fail-safe and lock-free' },
      { id: 'B', text: 'Its iterator is still fail-fast and requires an explicit `synchronized (list)` block' },
      { id: 'C', text: 'It copies the entire array on every write like `CopyOnWriteArrayList`' },
      { id: 'D', text: 'It forbids `null` elements' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows synchronizedList iterator is still fail-fast and needs manual lock'],
    tags: ['Iterators', 'Concurrency', 'MCQ', 'Trap'],
  }),
];
