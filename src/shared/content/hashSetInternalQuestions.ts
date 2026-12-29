import type { Question } from '../types.js';

const TS = '2026-12-29T07:45:00.000Z';
const BATCH = 'CJ-HSI-14';
const CONCEPT = 'core-java.collections.hashset-internal-implementation';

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
    tags: ['HashSet', 'Internals', 'Collections'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const HASHSET_INTERNAL_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-HSI-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashSet` work internally in Java?',
    hint: 'One sentence punchline: **`HashSet` is a thin wrapper over `HashMap<E, Object>`** where elements become **keys** and every entry shares one static **`PRESENT`** dummy object!',
    mentalModel:
      'The easiest way to nail this question is to say up front: **`HashSet` doesn’t build its own hash table — it delegates *everything* to an internal `HashMap<E, Object>`!** Every element you add to a `HashSet` is stored as a **key** in that backing `HashMap`, mapped to a single shared static dummy value called **`PRESENT`** (`new Object()`). Because `HashMap` enforces unique keys using `hashCode()` and `equals()` with **`O(1)`** average operations, `HashSet` inherits **uniqueness, bucket hashing, collision handling (linked list → Red-Black Tree in Java 8+), dynamic resizing (`16`, `0.75`), and single-`null` support** completely for free! The trade-offs come straight from `HashMap` too: **no guaranteed iteration order** and **not thread-safe**.',
    answerMarkdown: [
      '- **Backing store:** `private transient HashMap<E, Object> map;`',
      '- **Dummy value:** `private static final Object PRESENT = new Object();` (allocated **once** for the whole JVM, shared by every `HashSet`!).',
      '- **Defaults inherited from `HashMap`:** Initial capacity **`16`**, load factor **`0.75`**, resize threshold **`12`**, Java 8+ treeification at **`8` nodes & capacity `64`**.',
      '- **Operations:** `add(e)` → `map.put(e, PRESENT) == null`, `contains(o)` → `map.containsKey(o)`, `remove(o)` → `map.remove(o) == PRESENT`, `iterator()` → `map.keySet().iterator()`.',
    ].join('\n'),
    codeSnippet: `// Exact core pattern inside OpenJDK java.util.HashSet:
public class SimpleHashSet<E> {
    private transient HashMap<E, Object> map = new HashMap<>();
    private static final Object PRESENT = new Object(); // Single shared dummy object!

    public boolean add(E e)      { return map.put(e, PRESENT) == null; }
    public boolean remove(Object o) { return map.remove(o) == PRESENT; }
    public boolean contains(Object o) { return map.containsKey(o); }
    public int size()            { return map.size(); }
    public Iterator<E> iterator(){ return map.keySet().iterator(); }
}`,
    rubric: ['Explains HashMap<E, Object> backing + shared PRESENT dummy object', 'Maps add/remove/contains/iterator directly to map'],
    tags: ['HashSet', 'Internals'],
  }),
  q({
    questionId: 'CJ-HSI-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashSet` use `HashMap` internally to store elements?',
    hint: 'Your element = **key** · shared `PRESENT` = **value** · **constructor secret**: `LinkedHashSet` calls a package-private `HashSet` constructor that creates a **`LinkedHashMap`**!',
    mentalModel:
      'Think of `HashSet` as an adapter over `HashMap` where the **set element is placed in the `key` slot** and the constant `PRESENT` occupies the `value` slot. That way **zero extra objects** are allocated for values — whether your `HashSet` holds 10 items or 10 million, there is still just **one** `PRESENT` object in memory! Every `HashSet` constructor literally initializes `map = new HashMap<>(...)` — and here’s a great bonus OpenJDK detail: **`LinkedHashSet` extends `HashSet`** and calls a special package-private constructor `HashSet(int cap, float lf, boolean dummy)` that instantiates **`map = new LinkedHashMap<>(cap, lf)`** instead, giving insertion-order iteration with almost zero duplicated code!',
    answerMarkdown: [
      '- **`key` slot:** Holds the element you passed to `set.add(e)`.',
      '- **`value` slot:** Always points to `private static final Object PRESENT = new Object();` (1 shared instance across all sets).',
      '- **Why `map.put()` instead of custom array?** Reuses `HashMap`’s battle-tested hashing, resizing, and Java 8+ Red-Black Tree collision handling.',
      '- **Bonus OpenJDK trick:** `LinkedHashSet` extends `HashSet` and swaps the backing map to `LinkedHashMap` via a package-private constructor!',
    ].join('\n'),
    codeSnippet: `// OpenJDK HashSet constructors:
public HashSet() {
    map = new HashMap<>();
}
public HashSet(int initialCapacity, float loadFactor) {
    map = new HashMap<>(initialCapacity, loadFactor);
}
// Package-private constructor used exclusively by LinkedHashSet:
HashSet(int initialCapacity, float loadFactor, boolean dummy) {
    map = new LinkedHashMap<>(initialCapacity, loadFactor); // Preserves insertion order!
}`,
    rubric: ['Element stored as key, PRESENT as value', 'Notes LinkedHashSet reuses HashSet with LinkedHashMap'],
    tags: ['HashSet', 'HashMap', 'Internals'],
  }),
  q({
    questionId: 'CJ-HSI-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens internally when we add an element using `HashSet.add()`?',
    hint: 'Trace **`set.add(e)` → `map.put(e, PRESENT) == null`** step by step — including the return value (`true` vs `false`) and what happens to the **existing key** on duplicates!',
    mentalModel:
      'Trace `set.add(e)` straight through the stack: **(1)** `HashSet.add(e)` calls **`map.put(e, PRESENT) == null`**. **(2)** `HashMap` computes the spread hash: `(e == null) ? 0 : (h = e.hashCode()) ^ (h >>> 16)`. **(3)** It finds bucket `index = (table.length - 1) & hash`. **(4)** If the bucket is empty, it inserts `new Node<>(hash, e, PRESENT, null)`, `map.put()` returns **`null`**, so `null == null` evaluates to **`true`** (element added!). **(5)** If the bucket is occupied, `HashMap` walks the linked list (or Red-Black Tree) checking `node.hash == hash && (node.key == e || e.equals(node.key))`. If **no match** is found, it appends a new node and returns **`true`**. If a **match IS found**, it replaces the value (`PRESENT` with `PRESENT`), leaves the **original key object untouched**, returns the old value (`PRESENT`, which is **non-null**!), so `PRESENT == null` evaluates to **`false`** — rejecting the duplicate!',
    answerMarkdown: [
      '1. Calls `return map.put(e, PRESENT) == null;`',
      '2. Computes `hash = (e == null) ? 0 : (h = e.hashCode()) ^ (h >>> 16)` → `index = (n - 1) & hash`.',
      '3. **New element:** Inserts `Node(hash, e, PRESENT)`, resizes if `++size > threshold`, `put()` returns `null` → **`add()` returns `true`**.',
      '4. **Duplicate element:** Finds existing matching key, leaves old key intact, overwrites `PRESENT` with `PRESENT`, `put()` returns `PRESENT` (non-null) → **`add()` returns `false`**.',
    ].join('\n'),
    codeSnippet: `Set<String> tags = new HashSet<>();

// Call 1: "java" not found -> inserts Node(hash, "java", PRESENT), put() returns null
boolean first  = tags.add("java"); // (null == null) -> true!

// Call 2: "java" found -> keeps original key, put() returns PRESENT (not null!)
boolean second = tags.add("java"); // (PRESENT == null) -> false! (Ignored)

System.out.println(first + ", " + second + ", size=" + tags.size()); // true, false, size=1`,
    rubric: ['Traces full add() -> map.put(e, PRESENT) == null path', 'Explains why true is returned for new & false for duplicate'],
    tags: ['HashSet', 'Internals'],
  }),
  q({
    questionId: 'CJ-HSI-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashSet` identify duplicate elements?',
    hint: '**Bucket lookup via `hashCode()`** followed by **equality check via `==` and `equals()`** (NOT `equals()` alone!).',
    mentalModel:
      'Many beginners say “`HashSet` calls `equals()` against every element” — that would be `O(n)` and way too slow! Instead, `HashSet` uses a **two-stage filter** inherited from `HashMap`: **(1) `hashCode()`** narrows the search in **`O(1)`** to a single bucket (if no existing element shares that bucket hash, **`equals()` is NEVER even called**!). **(2) Inside that bucket**, it checks `node.hash == hash && (node.key == e || e.equals(node.key))`. Only if **both** the hash matches *and* reference/logical equality is `true` does `HashSet` declare the element a duplicate and ignore it.',
    answerMarkdown: [
      '- **Stage 1 (`hashCode()`):** Picks the exact bucket in `O(1)`. Different bucket = guaranteed **NOT a duplicate** (`equals()` skipped completely!).',
      '- **Stage 2 (`==` then `equals()`):** Within the same bucket, compares against existing keys.',
      '- **Duplicate rule:** `node.hash == hash` **AND** `(node.key == e || e.equals(node.key))`.',
      '- **Original kept:** Unlike some maps where values overwrite, `HashSet` retains the **first** inserted object instance when a duplicate arrives.',
    ].join('\n'),
    codeSnippet: `Set<String> set = new HashSet<>();
String s1 = new String("Spring"); // Heap object #1
String s2 = new String("Spring"); // Heap object #2 (same text, different reference!)

set.add(s1);                      // Added!
boolean added = set.add(s2);      // Same hashCode() AND s2.equals(s1) == true -> false!
System.out.println(added);        // false
System.out.println(set.size());   // 1

// Proof that the FIRST instance (s1) stays inside the set:
System.out.println(set.iterator().next() == s1); // true!`,
    rubric: ['Explains 2-stage hashCode -> equals filter', 'Notes equals() is skipped on different buckets', 'Notes original object is retained'],
    tags: ['HashSet', 'Internals', 'Duplicates'],
  }),
  q({
    questionId: 'CJ-HSI-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of `hashCode()` and `equals()` in `HashSet`?',
    hint: '**`hashCode()` = fast bucket selector** · **`equals()` = exact duplicate check** · **Both must follow the contract** (same equality ⇒ same hash!).',
    mentalModel:
      'Think of a library: **`hashCode()` tells you which bookshelf (bucket)** to walk straight to, and **`equals()` checks the book titles on that shelf** to see if you already own a copy. If two objects are equal according to `equals()`, they **must** produce the same `hashCode()` — otherwise `HashSet` checks two different shelves, never compares them with `equals()`, and mistakenly accepts **both duplicates**! And note the reverse: two *unequal* objects *can* share the same `hashCode()` (a collision), and `equals()` cleanly tells `HashSet` to keep both.',
    answerMarkdown: [
      '- **`hashCode()`:** Computes bucket index so `add()`/`contains()`/`remove()` stay **`O(1)`** on average.',
      '- **`equals()`:** Resolves exact logical equality inside the bucket (handles collisions).',
      '- **Mandatory contract:** `a.equals(b) == true` ⇒ **`a.hashCode() == b.hashCode()`**.',
      '- **Performance impact:** Poor `hashCode()` (e.g., always returning `1`) crams everything into 1 bucket → slows from `O(1)` down to `O(log n)` (Java 8+) or `O(n)`!',
    ].join('\n'),
    codeSnippet: `// Java record automatically generates consistent immutable equals() & hashCode():
record UserEmail(String email) {
    UserEmail {
        email = email.trim().toLowerCase(Locale.ROOT); // Normalize once!
    }
}

Set<UserEmail> users = new HashSet<>();
users.add(new UserEmail("Asha@Example.com"));
users.add(new UserEmail("asha@example.com")); // Same hashCode() & equals() -> deduplicated!
System.out.println(users.size());             // 1`,
    rubric: ['Clearly separates hashCode (bucket) and equals (identity)', 'States contract and poor-hash performance impact'],
    tags: ['HashSet', 'Contract', 'equalsHashCode'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-HSI-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you add the same element twice to a `HashSet`? What will be its size?',
    hint: '**Second `add()` returns `false`**, the duplicate is ignored, the **first object stays**, and **`size()` remains `1`** (no exception thrown!).',
    mentalModel:
      'Nothing crashes and no exception is thrown! The first `add()` inserts the element and returns **`true`** (`size = 1`). The second `add()` sees the matching key already in the backing `HashMap`, leaves the **first inserted object** untouched, returns **`false`**, and keeps **`size()` at `1`**. That boolean return value is actually super handy in real code — you can write `if (!seen.add(id)) { /* handle duplicate */ }` in a single `O(1)` lookup instead of calling `contains()` and then `add()` separately!',
    answerMarkdown: [
      '- **Size:** **`1`** (duplicates are never stored).',
      '- **Return values:** First `add()` → **`true`**; second `add()` → **`false`**.',
      '- **Exception?** **No** — silently rejected.',
      '- **Idiomatic Java trick:** `if (!seen.add(item))` detects and inserts in **one** hash lookup instead of two (`contains` + `add`)!',
    ].join('\n'),
    codeSnippet: `Set<String> ids = new HashSet<>();
System.out.println(ids.add("TXN-1")); // true  -> size is 1
System.out.println(ids.add("TXN-1")); // false -> duplicate ignored, size is STILL 1

// Idiomatic duplicate check in 1 single O(1) lookup (not contains() + add()):
if (!ids.add("TXN-1")) {
    System.out.println("Duplicate transaction skipped!");
}`,
    rubric: ['States size=1, first true / second false, no exception', 'Shows single-lookup !set.add(x) idiom'],
    tags: ['HashSet', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HSI-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if two different objects have the same `hashCode()` but are not equal?',
    hint: '**Both are stored safely** (`size = 2`) in the **same bucket** of the internal `HashMap`, distinguished by `equals()`!',
    mentalModel:
      'That’s a completely valid **hash collision**, and **`HashSet` stores *both* objects (`size = 2`)**. Both map to the exact same bucket inside the backing `HashMap`; when the second object arrives, `equals()` returns `false`, so `HashMap` appends it to the bucket’s linked list (upgrading to a **Red-Black Tree** in Java 8+ once the bucket hits **8 nodes and capacity ≥ 64**). No data is lost — only lookup slows slightly if tons of objects collide.',
    answerMarkdown: [
      '- **Both added?** **Yes** (`add()` returns **`true`** for both; `size()` = **`2`**).',
      '- **Internal layout:** Both occupy the same bucket of the backing `HashMap` (linked list → Red-Black Tree at ≥ 8 nodes & capacity ≥ 64).',
      '- **Why legal?** The `hashCode()` contract only requires equal objects to share a hash — unequal objects are *allowed* to collide.',
    ].join('\n'),
    codeSnippet: `// "FB" and "Ea" have the exact same hashCode() (2236) in Java!
Set<String> set = new HashSet<>();
System.out.println("FB".hashCode() == "Ea".hashCode()); // true  (collision!)
System.out.println("FB".equals("Ea"));                  // false (not equal!)

System.out.println(set.add("FB")); // true
System.out.println(set.add("Ea")); // true  -> BOTH stored in same bucket!
System.out.println(set.size());    // 2`,
    rubric: ['Confirms both stored (size=2)', 'Explains chaining & Red-Black Tree inside same bucket'],
    tags: ['HashSet', 'Collisions', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HSI-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you add a custom `Employee` object to a `HashSet` without overriding `equals()` and `hashCode()`?',
    hint: '**Duplicates slip right in!** `Object`’s default methods compare **memory references**, so `new Employee(1)` twice results in **`size = 2`** and **`contains(new Employee(1))` returns `false`**!',
    mentalModel:
      'Because `Employee` inherits `Object.hashCode()` (distinct identity hash per instance) and `Object.equals()` (`this == obj`, memory address check), **`HashSet` treats two separate `new Employee(101, "Asha")` objects as completely different elements!** So adding both succeeds (`size = 2` — silent duplicate bug!), AND calling `set.contains(new Employee(101, "Asha"))` returns **`false`**! The fix is always to override **both** `equals()` and `hashCode()` based on the immutable business key (like `empId`), or even cleaner, define it as a Java **`record`**.',
    answerMarkdown: [
      '- **Result:** **Duplicates ARE added** (`size() == 2`!) and `contains(new Employee(101))` returns **`false`**.',
      '- **Why:** Inherited `Object.equals()` checks `==` (memory address) and `Object.hashCode()` returns distinct instance hashes.',
      '- **Fix:** Override **both** `equals()` and `hashCode()` consistently (or use a Java 16+ **`record`**).',
    ].join('\n'),
    codeSnippet: `// WITHOUT overriding equals() & hashCode() -> duplicates allowed!
class BadEmployee {
    final int id;
    BadEmployee(int id) { this.id = id; }
}
Set<BadEmployee> badSet = new HashSet<>();
badSet.add(new BadEmployee(101));
badSet.add(new BadEmployee(101));
System.out.println(badSet.size()); // 2 (BUG! Same ID treated as different!)

// WITH proper equals() & hashCode() (Java record does it automatically):
record GoodEmployee(int id) {}
Set<GoodEmployee> goodSet = new HashSet<>();
goodSet.add(new GoodEmployee(101));
goodSet.add(new GoodEmployee(101));
System.out.println(goodSet.size()); // 1 (Deduplicated correctly!)`,
    rubric: ['Predicts size=2 and contains()=false', 'Explains Object default ==/identity hash', 'Shows override or record fix'],
    tags: ['HashSet', 'Contract', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HSI-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if an object’s fields used in `hashCode()` and `equals()` are modified after adding it to a `HashSet`?',
    hint: '**The object becomes “ghosted” inside the set!** `contains(obj)` and `remove(obj)` both return **`false`**, **a duplicate can even sneak in**, and it causes a **silent memory leak**!',
    mentalModel:
      'Mutating a field that participates in `hashCode()`/`equals()` after insertion **breaks the `HashSet` completely**! When you added `emp`, the backing `HashMap` stored `emp` in the bucket for its **old hash** (and cached `final int hash` inside the `Node`). After modifying `emp.id`: **(1)** `set.contains(emp)` returns **`false`** (searches the *new* bucket / fails `node.hash` check!). **(2)** `set.remove(emp)` returns **`false`** — leaving the object **stranded forever** (**memory leak**!). **(3)** Even wilder: if you add `emp` *again*, `HashSet` thinks it’s brand-new and inserts the **exact same object reference a second time (`size = 2`)**! **(4)** Iterating `for (Employee e : set)` *still sees* the ghosted object! Lesson: only put **immutable** key fields into `equals()`/`hashCode()`.',
    answerMarkdown: [
      '- **`contains(emp)` / `remove(emp)`:** Return **`false`** (even for the exact same reference!).',
      '- **Memory leak:** Object remains stuck in the old bucket forever until the set is discarded.',
      '- **Same-reference duplicate hazard:** Adding `emp` again inserts it into the *new* bucket — now `set.size() == 2` with the **same object twice**!',
      '- **Fix:** Make fields used in `hashCode()`/`equals()` **`final` and immutable** (e.g., Java `record`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT immutability -> object becomes unreachable "ghost" in HashSet!
Set<Employee> set = new HashSet<>();
Employee e = new Employee(101);
set.add(e);                        // Stored in bucket for hash(101), Node.hash = hash(101)

e.setId(999);                      // MUTATED!
System.out.println(set.contains(e)); // false! (Wrong bucket / stale Node.hash!)
System.out.println(set.remove(e));   // false! (Cannot be removed -> memory leak!)

set.add(e);                        // Even WORSE: inserts SAME object a 2nd time!
System.out.println(set.size());      // 2! (Set contract completely broken!)`,
    rubric: ['Predicts contains/remove return false', 'Mentions memory leak + duplicate same-reference re-add hazard', 'Recommends immutable key fields'],
    tags: ['HashSet', 'Immutability', 'Scenario', 'Trap'],
  }),
  q({
    questionId: 'CJ-HSI-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you add `null` multiple times to a `HashSet`?',
    hint: '**First `add(null)` returns `true` (stored in bucket `0` via `hash(null) == 0`); every subsequent `add(null)` returns `false`!** Size counts it **once**.',
    mentalModel:
      '**`HashSet` allows exactly one `null` element.** When you call `set.add(null)` the first time, the backing `HashMap` computes `hash(null) = 0`, places `(null, PRESENT)` in **bucket `0`**, and returns `null` → so `add(null)` returns **`true`**. Every subsequent `set.add(null)` finds that existing `null` key in bucket `0` (`key == null`), leaves it untouched, and returns **`false`** — so no matter how many times you add `null`, `HashSet` holds **at most one `null`** (unlike `TreeSet`, which throws `NullPointerException`!).',
    answerMarkdown: [
      '- **First `add(null)`:** Stored as the `null` key in **`table[0]`** (`hash(null) == 0`) → returns **`true`**.',
      '- **Repeated `add(null)`:** Treated as a duplicate → returns **`false`**, size **unchanged**.',
      '- **Contrast:** `LinkedHashSet` also allows **1 `null`**; `TreeSet` throws **`NullPointerException`** immediately.',
    ].join('\n'),
    codeSnippet: `Set<String> set = new HashSet<>();
System.out.println(set.add(null)); // true  (bucket 0 in backing HashMap)
System.out.println(set.add(null)); // false (duplicate null ignored!)
System.out.println(set.add(null)); // false

System.out.println(set.size());         // 1
System.out.println(set.contains(null)); // true`,
    rubric: ['First true, subsequent false, size 1', 'Explains bucket 0 via hash(null)==0'],
    tags: ['HashSet', 'NullHandling', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-HSI-011',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does `HashSet` NOT provide a `get(Object o)` method (unlike `HashMap`)?',
    hint: 'Think about what you’d pass to `get(o)` — you *already have* an equal object, and `Set` has no separate value slot!',
    mentalModel:
      'A great conceptual interview question! In a `Map`, you pass a `key` to look up a *different* `value`. In a `Set`, there is **only one element** (the value slot is the dummy `PRESENT` object). If you wanted to check membership, `contains(o)` already gives `true`/`false` in `O(1)` — though in rare cases where you need the *canonical stored instance* (like object interning), you’d just use a `HashMap<E, E>`!',
    answerMarkdown: 'A `Set` only tracks **membership** (no separate value slot to return — backing map stores dummy `PRESENT`). Use `Map<E, E>` if you need to retrieve the canonical existing instance.',
    codeSnippet: `// To get back the canonical stored instance (interning), use Map<E, E>:
Map<OrderKey, OrderKey> pool = new HashMap<>();
OrderKey canonical = pool.computeIfAbsent(incomingKey, k -> k);`,
    options: [
      { id: 'A', text: 'Because `HashSet` lookup is `O(n)` and too slow for `get()`' },
      { id: 'B', text: 'Because `Set` stores only keys (dummy `PRESENT` value) and tracks membership via `contains()`' },
      { id: 'C', text: 'Because `HashSet` does not allow reading elements once added' },
      { id: 'D', text: 'Because `PRESENT` is a `private` checked exception' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains membership vs key-value retrieval'],
    tags: ['HashSet', 'MCQ', 'Design'],
  }),
  q({
    questionId: 'CJ-HSI-012',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Suppose you add `new Short((short) 1)` to a `Set<Short>`, then call `s.remove(i - 1)` where `int i = 1`. Wait — let’s trace: `Set<Short> s = new HashSet<>(); for (short i = 0; i < 10; i++) { s.add(i); s.remove(i - 1); }`. What is `s.size()`?',
    hint: '**Classic Java Puzzler!** What type is the expression **`i - 1`** (`short` minus `int`)?!',
    mentalModel:
      'One of the **most famous Java autoboxing + `HashSet` traps**! `s.add(i)` boxes `short` → **`Short`**. Inside `s.remove(i - 1)`, subtracting `int 1` from `short i` **promotes the result to `int`**, which autoboxes to **`Integer`** — NOT `Short`! Because `remove(Object o)` accepts any `Object`, it compiles cleanly — and **`Integer.equals(Short)` is ALWAYS `false`!** So **nothing is ever removed**, and **`s.size()` is `10`**!',
    answerMarkdown: '`i - 1` promotes to `int` → autoboxes to **`Integer`**. A `HashSet<Short>` contains **`Short`** objects, and `Short.equals(Integer)` is always `false` — so `remove()` never deletes anything (`size() == 10`)!',
    codeSnippet: `Set<Short> s = new HashSet<>();
for (short i = 0; i < 10; i++) {
    s.add(i);           // Boxes to Short
    s.remove(i - 1);    // i - 1 is int -> boxes to Integer! NEVER matches Short!
}
System.out.println(s.size()); // 10! (Fix: s.remove((short) (i - 1));)`,
    options: [
      { id: 'A', text: '`0`' },
      { id: 'B', text: '`1`' },
      { id: 'C', text: '`9`' },
      { id: 'D', text: '`10`' },
    ],
    correctAnswers: ['D'],
    rubric: ['Catches short - int -> Integer promotion vs Short in HashSet'],
    tags: ['HashSet', 'MCQ', 'Trap', 'Autoboxing'],
  }),
  q({
    questionId: 'CJ-HSI-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Does `HashSet` keep its elements in insertion order? And what if you need **thread-safe** `HashSet` behavior?',
    hint: 'No order guarantee (use `LinkedHashSet` for insertion order). For concurrency, use **`ConcurrentHashMap.newKeySet()`**!',
    mentalModel:
      '`HashSet` iterates over `HashMap.keySet()` bucket-by-bucket, so **order is NOT guaranteed** (and can even shift when resizing doubles the table!). For insertion order use **`LinkedHashSet`**; for a high-concurrency thread-safe set, Java 8+ provides **`ConcurrentHashMap.newKeySet()`** — way faster than `Collections.synchronizedSet(new HashSet<>())`!',
    answerMarkdown: '`HashSet` has **no ordering guarantee**. Use **`LinkedHashSet`** for insertion order and **`ConcurrentHashMap.newKeySet()`** for high-concurrency thread-safe sets.',
    codeSnippet: `// Best modern thread-safe HashSet alternative (Java 8+):
Set<String> concurrentSet = ConcurrentHashMap.newKeySet();
concurrentSet.add("active-user-1");`,
    options: [
      { id: 'A', text: 'Yes, `HashSet` preserves insertion order and is thread-safe' },
      { id: 'B', text: 'No order guarantee; use `ConcurrentHashMap.newKeySet()` for high concurrency' },
      { id: 'C', text: 'Yes, `HashSet` sorts elements alphabetically' },
      { id: 'D', text: 'No order guarantee; `HashSet` becomes thread-safe automatically inside `Stream.parallel()`' },
    ],
    correctAnswers: ['B'],
    rubric: ['No order guarantee + recommends ConcurrentHashMap.newKeySet()'],
    tags: ['HashSet', 'MCQ', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-HSI-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'How many `PRESENT` dummy `Object` instances exist in memory if you create **1,000 different `HashSet` objects**, each holding **100 elements**?',
    hint: 'Check the modifier on `PRESENT`: **`private static final Object PRESENT = new Object();`**!',
    mentalModel:
      'Because `PRESENT` is declared **`static final`**, it belongs to the **`HashSet` class itself**, not to each instance or entry! So even with 1,000 `HashSet`s and 100,000 total entries, there is still **exactly `1` single `PRESENT` object** in the entire JVM.',
    answerMarkdown: 'Exactly **`1`** — `private static final Object PRESENT = new Object();` is shared across every entry of every `HashSet` in the JVM.',
    codeSnippet: `// Inside java.util.HashSet:
private static final Object PRESENT = new Object(); // Class-level constant -> 1 total!`,
    options: [
      { id: 'A', text: '`100,000` (one per element)' },
      { id: 'B', text: '`1,000` (one per `HashSet` instance)' },
      { id: 'C', text: '`1` (shared `static final` constant across all `HashSet`s)' },
      { id: 'D', text: '`0` (Java stores `null` as the value)' },
    ],
    correctAnswers: ['C'],
    rubric: ['Understands static final shared PRESENT constant'],
    tags: ['HashSet', 'MCQ', 'Memory', 'Internals'],
  }),
];
