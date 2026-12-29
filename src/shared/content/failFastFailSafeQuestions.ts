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
    codeSnippet: `// Fail-fast (ArrayList): mutating directly during for-each throws CME
List<String> list = new ArrayList<>(List.of("A", "B", "C"));
// for (String s : list) { list.remove(s); } // ConcurrentModificationException!

// Fail-safe snapshot (CopyOnWriteArrayList): NEVER throws CME
List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B", "C"));
for (String s : cow) {
    cow.add("D"); // Safe! Loop iterates original snapshot ["A", "B", "C"] only!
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
    codeSnippet: `// Trap: CopyOnWriteArrayList's snapshot iterator does NOT support remove()!
List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B"));
Iterator<String> it = cow.iterator();
it.next();
// it.remove(); // Throws UnsupportedOperationException! Use cow.remove("A") instead!`,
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
    codeSnippet: `// Exact mechanism inside OpenJDK ArrayList.Itr:
private class Itr implements Iterator<E> {
    int cursor;
    int expectedModCount = modCount; // Snapshot at iterator creation!

    public E next() {
        checkForComodification();    // Check before returning element!
        // ... return elementData[cursor++] ...
    }

    final void checkForComodification() {
        if (modCount != expectedModCount) {
            throw new ConcurrentModificationException();
        }
    }
}`,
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
    codeSnippet: `// Single-threaded CME (no second thread involved!):
Map<String, Integer> map = new HashMap<>(Map.of("A", 1, "B", 2));
for (String key : map.keySet()) {
    if ("A".equals(key)) {
        map.remove(key); // Throws ConcurrentModificationException on next step!
    }
}

// Clean single-threaded fix:
map.entrySet().removeIf(entry -> "A".equals(entry.getKey()));`,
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
    codeSnippet: `// Value replacement does NOT bump modCount -> NO ConcurrentModificationException!
List<String> names = new ArrayList<>(List.of("asha", "ravi"));
int idx = 0;
for (String name : names) {
    names.set(idx++, name.toUpperCase()); // Safe! Replaces element in place, size unchanged
}
System.out.println(names); // [ASHA, RAVI]`,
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
    codeSnippet: `// Surprise trap: Collections.synchronizedList() STILL has a fail-fast iterator!
List<String> sync = Collections.synchronizedList(new ArrayList<>(List.of("A", "B")));
synchronized (sync) { // You MUST hold this lock across the entire loop!
    for (String s : sync) {
        System.out.println(s);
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
    codeSnippet: `// Snapshot (never sees writes added after iterator creation):
List<String> snapshot = new CopyOnWriteArrayList<>();

// Weakly consistent (safe concurrent iteration; may see new writes):
Map<String, Integer> map = new ConcurrentHashMap<>();
Queue<String> queue = new ConcurrentLinkedQueue<>();
NavigableMap<Long, String> sorted = new ConcurrentSkipListMap<>();`,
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
    codeSnippet: `// Famous single-threaded loophole: NO ConcurrentModificationException thrown!
List<String> list = new ArrayList<>(List.of("A", "B", "C"));
for (String s : list) {
    if ("B".equals(s)) {      // Second-to-last element!
        list.remove(s);       // size shrinks 3 -> 2; next hasNext() sees cursor(2) == size(2) -> exits!
    }
}
System.out.println(list);     // [A, C] — silently missed checking modCount!`,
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

// WITHOUT safe add -> throws ConcurrentModificationException!
// for (String s : list) { if ("A".equals(s)) list.add("A-copy"); }

// WITH ListIterator.add() -> safe & clean!
ListIterator<String> it = list.listIterator();
while (it.hasNext()) {
    if ("A".equals(it.next())) {
        it.add("A-copy"); // Updates expectedModCount safely!
    }
}
System.out.println(list); // [A, A-copy, B]`,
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

// Compiles to an implicit fail-fast Iterator!
for (String s : list) {
    if ("A".equals(s)) {
        list.remove(s); // Bumps modCount, NOT expectedModCount -> CME on next step!
    }
}`,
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

// 1. BEST (Java 8+): single-pass O(n) in-place removal!
nums.removeIf(n -> n < 20); // [25, 40]

// 2. Classic Iterator.remove() (also safe):
Iterator<Integer> it = nums.iterator();
while (it.hasNext()) {
    if (it.next() < 20) {
        it.remove(); // Keeps expectedModCount synchronized
    }
}

// 3. Non-mutating Stream filter:
List<Integer> kept = nums.stream().filter(n -> n >= 20).toList();`,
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
    codeSnippet: `// WITHOUT concurrency protection -> CME / stale reads / corruption!
// Map<String, Integer> bad = new HashMap<>();

// WITH ConcurrentHashMap -> safe concurrent iteration & writes!
ConcurrentHashMap<String, Integer> safe = new ConcurrentHashMap<>();
safe.forEach((k, v) -> process(k, v)); // Never throws ConcurrentModificationException!`,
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
    codeSnippet: `List<String> cow = new CopyOnWriteArrayList<>(List.of("A", "B"));
for (String s : cow) {
    if ("A".equals(s)) {
        cow.add("C"); // Creates a brand-new array copy! NO exception!
    }
    System.out.println(s); // Prints ONLY: A, B (snapshot!)
}
System.out.println(cow);   // Prints: [A, B, C] (visible on NEXT iteration!)`,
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

// Thread 1 iterates weakly consistently:
for (var entry : map.entrySet()) {
    // Thread 2 concurrently calls map.put(99, "Z") or map.remove(2):
    // - Thread 1 NEVER throws CME
    // - Thread 1 may or may not see (99, "Z") depending on bucket traversal position!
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
    codeSnippet: `// Great pattern for write-heavy synchronizedList:
// Hold the lock ONLY for the microsecond copy — NOT during slow processing!
List<Task> shared = Collections.synchronizedList(new ArrayList<>());

List<Task> snapshot;
synchronized (shared) {
    snapshot = new ArrayList<>(shared); // Microsecond copy inside lock
}
for (Task t : snapshot) {
    sendEmail(t); // Slow I/O runs COMPLETELY outside the lock!
}`,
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
it.next();
it.remove(); // Throws UnsupportedOperationException!`,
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
    codeSnippet: `// After removing "B": size = 2, cursor = 2!
// hasNext() checks: cursor != size -> 2 != 2 -> false -> loop exits silently!
// If you removed "A" or "C" instead -> THROWS ConcurrentModificationException!`,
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
    list.set(0, "NEW"); // Safe! Does NOT change modCount!
}
System.out.println(list); // [NEW, two]`,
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
    codeSnippet: `List<String> syncList = Collections.synchronizedList(new ArrayList<>());
// REQUIRED when iterating:
synchronized (syncList) {
    for (String s : syncList) {
        System.out.println(s);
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
