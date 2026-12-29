import type { Question } from '../types.js';

const TS = '2026-12-29T08:45:00.000Z';
const BATCH = 'CJ-TMH-19';
const CONCEPT = 'core-java.collections.treemap-vs-hashmap';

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
    tags: ['TreeMap', 'HashMap', 'Collections'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const TREEMAP_HASHMAP_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-TMH-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `TreeMap` and `HashMap` in Java?',
    hint: 'Compare **data structure (Red-Black Tree vs Hash Table), ordering, Big-O (`O(log n)` vs `O(1)`), `null` keys, key comparison contract, and range queries**.',
    mentalModel:
      'I pick between them instantly based on one question: **“Do I need keys kept sorted or range-queried?”** If **no**, choose **`HashMap`** — backed by a hash table (`Node[]` buckets), it gives **`O(1)`** average `get`/`put`/`remove`, allows **1 `null` key + many `null` values**, uses `hashCode()` + `equals()`, and has no ordering guarantee. If **yes**, choose **`TreeMap`** — backed by a self-balancing **Red-Black Tree**, it implements **`SortedMap` / `NavigableMap`** to keep keys continuously sorted (`O(log n)` operations), **forbids `null` keys** (allows `null` values!), uses `Comparable`/`Comparator`, and unlocks fast range APIs like `subMap()`, `ceilingKey()`, and `floorKey()`.',
    answerMarkdown: [
      '| Aspect | `HashMap` | `TreeMap` |',
      '| :--- | :--- | :--- |',
      '| **Data structure** | Hash table (`Node[]` + list / tree buckets) | **Red-Black Tree** (self-balancing BST) |',
      '| **Interfaces** | `Map` | `Map`, **`SortedMap`**, **`NavigableMap`** |',
      '| **Key ordering** | **None** (unordered) | **Sorted** (natural or `Comparator`) |',
      '| **`put` / `get` / `remove`** | **`O(1)` avg** *(worst `O(log n)` Java 8+)* | **`O(log n)`** guaranteed |',
      '| **`null` key?** | **1 `null` allowed** | **No (`NullPointerException`)** |',
      '| **`null` values?** | Yes (many) | **Yes (many)** |',
      '| **Key equality contract** | `hashCode()` + `equals()` | **`compareTo()` / `compare() == 0`** |',
      '| **Range queries?** | No | `subMap`, `headMap`, `tailMap`, `floorKey`, `ceilingKey` |',
    ].join('\n'),
    codeSnippet: `// HashMap: O(1) avg lookup, NO ordering guarantee (depends on hash buckets)
Map<Integer, String> hm = new HashMap<>();
hm.put(30, "C");
hm.put(10, "A");
hm.put(20, "B");
System.out.println("HashMap: " + hm); // Unpredictable bucket order!

// TreeMap: O(log n) lookup, ALWAYS sorted by key + unlocks NavigableMap range APIs!
NavigableMap<Integer, String> tm = new TreeMap<>(hm);
System.out.println("TreeMap:     " + tm);                // {10=A, 20=B, 30=C}
System.out.println("ceiling(15): " + tm.ceilingKey(15)); // 20 (smallest key >= 15)
System.out.println("floor(25):   " + tm.floorKey(25));   // 20 (largest key <= 25)
System.out.println("subMap:      " + tm.subMap(10, 30)); // {10=A, 20=B} ([from, to))`,
    rubric: ['Compares backing structure, ordering, Big-O, null key/value, contract, and NavigableMap'],
    tags: ['TreeMap', 'HashMap', 'Comparison'],
  }),
  q({
    questionId: 'CJ-TMH-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashMap` work internally compared to `TreeMap`?',
    hint: '**`HashMap`:** array of buckets (`16`, `0.75`) + hash mask + resize (`2×`). **`TreeMap`:** node-based **Red-Black Tree** (`root`, `left`, `right`, `parent`, `color`) — **zero array resizing, zero hashing!**',
    mentalModel:
      '**`HashMap`** stores entries inside a **resizable power-of-2 array (`Node[] table`)**: it hashes each key, masks into a bucket with `(n - 1) & hash`, resolves collisions with separate chaining (upgrading hot buckets to a Red-Black Tree in Java 8+), and doubles the entire array whenever `size > capacity × 0.75`. **`TreeMap`** never hashes keys and never resizes an array! It keeps a single **`Entry<K, V> root`** pointer to a **Red-Black Tree** — every `put()` starts at `root`, walks left/right using `compareTo()` / `compare()`, links the new red leaf, and calls `fixAfterInsertion()` to rebalance via **rotations and recoloring** so tree height stays strictly **`O(log n)`**!',
    answerMarkdown: [
      '- **`HashMap` internals:** Array `Node<K,V>[] table` → `hash(key)` → bucket `(n - 1) & hash` → chaining/treeify → `2×` resize at `0.75` load factor.',
      '- **`TreeMap` internals:** No backing array, no `hashCode()`, no load factor, no resize! Just `Entry<K, V> root` with `left`, `right`, `parent`, and `boolean color` (`RED`/`BLACK`).',
      '- **Memory note:** `TreeMap` never wastes unused array slots, though each `Entry` node is slightly larger than a plain `HashMap.Node` (extra `parent`/`left`/`right`/`color` fields).',
    ].join('\n'),
    codeSnippet: `// TreeMap Entry node — NO hash field, NO backing bucket array, NO resizing!
static final class Entry<K, V> implements Map.Entry<K, V> {
    K key;                 // Compared via compareTo() or Comparator.compare()
    V value;               // Stored payload
    Entry<K, V> left;      // All keys strictly smaller than this.key
    Entry<K, V> right;     // All keys strictly larger than this.key
    Entry<K, V> parent;    // Helps Red-Black rotations & in-order successor()
    boolean color = BLACK; // RED or BLACK balancing bit
}

// Contrast with HashMap.Node:
//   HashMap.Node  = { final int hash, final K key, V value, Node<K,V> next }
//   TreeMap.Entry = { K key, V value, left, right, parent, boolean color }`,
    rubric: ['Contrasts bucket array/hashing/resize vs root/left/right/color tree rotations'],
    tags: ['TreeMap', 'HashMap', 'Internals'],
  }),
  q({
    questionId: 'CJ-TMH-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which data structure does `TreeMap` use internally?',
    hint: 'A **self-balancing Red-Black Tree** (a specialized Binary Search Tree guaranteeing height ≤ `2 × log₂(n + 1)`!).',
    mentalModel:
      '`TreeMap` uses a **Red-Black Tree** — a self-balancing Binary Search Tree (BST) modeled on *Cormen, Leiserson, Rivest, and Stein (CLRS)*. In a plain unbalanced BST, inserting sorted keys (`1, 2, 3, 4, 5...`) degenerates into a linked list with **`O(n)`** lookups! A Red-Black Tree prevents that by coloring every node **RED or BLACK** and rebalancing via fast **O(1) rotations and recoloring**, guaranteeing height never exceeds **`2 × log₂(n + 1)`** — so `get()`, `put()`, and `remove()` stay strictly **`O(log n)`** even in the worst case! *(Bonus: Why Red-Black instead of AVL? Slightly looser balance = **faster inserts/deletes** with fewer rotations, which fits a general-purpose `Map` better!)*',
    answerMarkdown: [
      '- **Structure:** **Red-Black Tree** (self-balancing Binary Search Tree).',
      '- **Core invariants (why it stays balanced):**',
      '  1. Every node is `RED` or `BLACK`; the `root` is always `BLACK`.',
      '  2. No two consecutive `RED` nodes exist (red parent cannot have red child).',
      '  3. Every root-to-leaf path contains the **exact same count of `BLACK` nodes**.',
      '- **Payoff:** Height ≤ `2 × log₂(n + 1)` → guaranteed **`O(log n)`** worst case (even when inserting sorted keys!).',
    ].join('\n'),
    codeSnippet: `// Why Red-Black Tree beats a plain unbalanced BST:
// Inserting keys in strictly ascending order: 1, 2, 3, ..., 1,000,000
//   - Plain BST:       becomes a skewed linked list! Depth = 1,000,000 -> O(n) lookup!
//   - Red-Black Tree:  rotates & recolors automatically! Depth <= 40   -> O(log n) lookup!

TreeMap<Integer, String> tm = new TreeMap<>();
for (int i = 1; i <= 1_000_000; i++) {
    tm.put(i, "val-" + i); // Stays balanced even on sorted input!
}
System.out.println("Found 999_999 in ~20 comparisons: " + tm.get(999_999));`,
    rubric: ['Names Red-Black Tree', 'Explains why it beats plain BST (and optional AVL rotation comparison)'],
    tags: ['TreeMap', 'Internals', 'DataStructures'],
  }),
  q({
    questionId: 'CJ-TMH-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the time complexity of `put()`, `get()`, and `remove()` in `HashMap` vs `TreeMap`?',
    hint: 'Always state **average AND worst-case** (`HashMap`: `O(1)` avg / **`O(log n)`** worst in Java 8+; `TreeMap`: **`O(log n)`** guaranteed)!',
    mentalModel:
      'In **`HashMap`**, `put()`, `get()`, and `remove()` are **`O(1)` on average** (and **`O(log n)` worst-case in Java 8+** thanks to Red-Black Tree buckets — down from `O(n)` in Java 7!). Note that individual `put()` calls can occasionally spike to `O(n)` during a `2×` resize, though amortized cost stays `O(1)`. In **`TreeMap`**, `put()`, `get()`, and `remove()` are **`O(log n)` guaranteed** (both average and worst case) — plus `firstKey()`/`lastKey()` take `O(log n)`, and `containsValue()` takes **`O(n)` in both**!',
    answerMarkdown: [
      '| Operation | `HashMap` (Avg) | `HashMap` (Worst, Java 8+) | `TreeMap` (Avg & Worst) |',
      '| :--- | :--- | :--- | :--- |',
      '| **`get(key)`** | **`O(1)`** | `O(log n)` | **`O(log n)`** |',
      '| **`put(key, val)`** | **`O(1)`** *(amortized)* | `O(log n)` *(resize: `O(n)`)* | **`O(log n)`** |',
      '| **`remove(key)`** | **`O(1)`** | `O(log n)` | **`O(log n)`** |',
      '| **`containsKey(key)`** | **`O(1)`** | `O(log n)` | **`O(log n)`** |',
      '| **`containsValue(val)`** | `O(n)` | `O(n)` | `O(n)` |',
      '| **`firstKey()` / `lastKey()`** | N/A | N/A | **`O(log n)`** |',
    ].join('\n'),
    codeSnippet: `// Practical comparison at n = 1,000,000 entries:
//   HashMap.get(key)        -> ~1 step       (O(1) average)
//   TreeMap.get(key)        -> ~20 steps     (O(log n): log2(1,000,000) ≈ 20)
//   HashMap.containsValue() -> ~1,000,000    (O(n) — values are NOT hashed!)
//   TreeMap.containsValue() -> ~1,000,000    (O(n) — values are NOT sorted!)
//
// Takeaway: TreeMap is still very fast (microseconds), just slightly slower than
// HashMap — choose TreeMap whenever sorted order or range queries are needed!`,
    rubric: ['Exact Big-O table including HashMap avg vs worst (Java 8+) and containsValue O(n)'],
    tags: ['TreeMap', 'HashMap', 'Complexity'],
  }),
  q({
    questionId: 'CJ-TMH-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `TreeMap` maintain the sorting order of keys?',
    hint: '**BST ordering invariant** (`left < node < right`) maintained on every `put()` + **in-order traversal** during iteration!',
    mentalModel:
      'Every time you insert a key, `TreeMap` places it strictly according to the **Binary Search Tree invariant**: **smaller keys go to the `left` subtree, larger keys go to the `right` subtree** (decided by the supplied `Comparator`, or the key’s `Comparable.compareTo()`). Rotations during Red-Black rebalancing **preserve** that exact left-to-right ordering! Then whenever you iterate (`entrySet()`, `keySet()`, `forEach()`), `TreeMap` performs an **in-order traversal** (`left → node → right`), automatically yielding every key in sorted ascending order!',
    answerMarkdown: [
      '1. **BST Placement:** On `put()`, walks from `root`: `< 0` goes **`left`**, `> 0` goes **`right`**, `== 0` updates value in place.',
      '2. **Balancing rotations:** `fixAfterInsertion()` recolors and rotates nodes to keep depth `O(log n)` *without* breaking left-to-right order.',
      '3. **Sorted iteration:** `entrySet()`/`keySet()` use **in-order traversal** (`successor(Entry)`), always visiting keys from smallest (`firstEntry()`) to largest (`lastEntry()`).',
    ].join('\n'),
    codeSnippet: `// Keys inserted in RANDOM order:
TreeMap<String, Integer> scores = new TreeMap<>();
scores.put("Zara", 88);
scores.put("Asha", 95);
scores.put("Ravi", 91);

// Red-Black BST maintains: left < node < right
//          "Ravi"
//         /      \\
//     "Asha"    "Zara"
//
// In-order traversal (left -> node -> right) ALWAYS prints sorted keys:
scores.forEach((k, v) -> System.out.println(k + " = " + v));
// Output:
//   Asha = 95
//   Ravi = 91
//   Zara = 88`,
    rubric: ['Explains BST left < root < right + rotation preservation + in-order traversal'],
    tags: ['TreeMap', 'Internals', 'Sorting'],
  }),
  q({
    questionId: 'CJ-TMH-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of `Comparable` and `Comparator` in `TreeMap`?',
    hint: 'No-arg `new TreeMap<>()` uses **`Comparable`** (natural order); `new TreeMap<>(cmp)` uses **`Comparator`** (and **ignores `Comparable`!**).',
    mentalModel:
      '`TreeMap` relies **100% on comparisons** (it never calls `hashCode()`!). When you use the **no-arg constructor `new TreeMap<>()`**, keys **must implement `Comparable<K>`** — otherwise the very first `put()` throws **`ClassCastException`**. When you pass a **`Comparator<? super K>`** to **`new TreeMap<>(comparator)`**, `TreeMap` uses that custom comparator *instead* of `Comparable`, letting you sort in reverse order, sort case-insensitively, or use third-party key classes that don’t implement `Comparable`!',
    answerMarkdown: [
      '- **`new TreeMap<>()` (no Comparator):** Uses key’s **`Comparable.compareTo()`** (throws **`ClassCastException`** if key isn’t `Comparable`).',
      '- **`new TreeMap<>(Comparator)`:** Uses **`Comparator.compare()`** — overrides `Comparable` even if keys implement it!',
      '- **Never used by `TreeMap`:** `hashCode()` (and `equals()` is ignored for key matching!).',
    ].join('\n'),
    codeSnippet: `// 1. Default no-arg constructor: relies on key's Comparable.compareTo()
TreeMap<String, Integer> natural = new TreeMap<>();
natural.put("banana", 1);
natural.put("Apple", 2);
System.out.println("Natural (UTF-16): " + natural.keySet()); // [Apple, banana] ('A'=65 < 'b'=98)

// 2. Custom Comparator constructor: OVERRIDES Comparable completely!
TreeMap<String, Integer> custom = new TreeMap<>(String.CASE_INSENSITIVE_ORDER.reversed());
custom.put("apple", 1);
custom.put("Banana", 2);
System.out.println("Custom reversed:  " + custom.keySet());  // [Banana, apple]

// 3. Key NOT implementing Comparable with no Comparator -> throws ClassCastException!
// new TreeMap<Object, String>().put(new Object(), "x"); // CRASH: ClassCastException!`,
    rubric: ['Contrasts no-arg Comparable vs Comparator constructor', 'Notes ClassCastException for non-Comparable keys'],
    tags: ['TreeMap', 'Comparable', 'Comparator'],
  }),
  q({
    questionId: 'CJ-TMH-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can `TreeMap` contain `null` keys and `null` values? How does this differ from `HashMap`?',
    hint: '`TreeMap`: **NO `null` key (`NPE`), YES multiple `null` values!** `HashMap`: **1 `null` key, YES multiple `null` values!** *(Bonus: `nullsFirst` custom `Comparator` exception.)*',
    mentalModel:
      '**`TreeMap` forbids `null` keys** (throws **`NullPointerException`** immediately, even on the very first `put()` since Java 7!) because sorting requires comparing every key with `compareTo()` / `compare()`. **HOWEVER, `TreeMap` *DOES* allow unlimited `null` values** — because values are never compared! Compare that with **`HashMap`**, which allows **one `null` key** (stored in bucket `0` via `hash(null) == 0`) **and** unlimited `null` values. *(Subtle bonus: if you pass a null-safe custom `Comparator` like `Comparator.nullsFirst(...)` to `new TreeMap<>(cmp)`, `TreeMap` actually accepts one `null` key!)*',
    answerMarkdown: [
      '| Map | `null` Keys? | `null` Values? | Reason |',
      '| :--- | :--- | :--- | :--- |',
      '| **`HashMap`** | **Yes (1 max)** | **Yes (many)** | `hash(null) == 0` → stored in bucket `0` |',
      '| **`TreeMap` (natural order)** | **No (`NPE`)** | **Yes (many)** | Keys must be compared; values are never compared! |',
      '| **`TreeMap` (`nullsFirst` Comparator)** | **Yes (1 max)** | **Yes (many)** | Custom comparator explicitly handles `null` |',
    ].join('\n'),
    codeSnippet: `TreeMap<String, String> tm = new TreeMap<>();
tm.put("A", null);      // ALLOWED! Values are NEVER compared
tm.put("B", null);      // ALLOWED! Multiple null values are fine!
System.out.println("TreeMap with null values: " + tm); // {A=null, B=null}

// Default TreeMap rejects null KEYS immediately (even on 1st put!):
try {
    tm.put(null, "X");  // Calls compareTo() on null -> NullPointerException!
} catch (NullPointerException ex) {
    System.out.println("Default TreeMap rejected null key with NPE!");
}

// Exception: passing a null-safe custom Comparator permits 1 null key!
TreeMap<String, String> nullSafe = new TreeMap<>(
    Comparator.nullsFirst(Comparator.naturalOrder())
);
nullSafe.put(null, "default");
nullSafe.put("A", "first");
System.out.println("Null-safe TreeMap: " + nullSafe); // {null=default, A=first}`,
    rubric: ['TreeMap: no null key, yes null values', 'Contrasts with HashMap + optional nullsFirst Comparator nuance'],
    tags: ['TreeMap', 'HashMap', 'NullHandling'],
  }),
  q({
    questionId: 'CJ-TMH-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does `TreeMap` allow duplicate keys? What happens when an existing key is inserted again?',
    hint: '**No duplicate keys!** When `compare(newKey, existingKey) == 0`, `TreeMap` **overwrites the old value**, keeps the existing key, and **returns the previous value** (just like `HashMap`).',
    mentalModel:
      '**No — like every `Map`, `TreeMap` forbids duplicate keys.** When you insert a key that matches an existing node (specifically, **`compareTo()` / `compare()` returns `0`** — *not* `equals()`!), `TreeMap` keeps the original key reference in the tree node, **replaces its old value with the new value**, keeps `size()` unchanged, and **returns the previous value** from `put()`.',
    answerMarkdown: [
      '- **Duplicates allowed?** **No** (keys are strictly unique).',
      '- **Duplicate match rule:** `compareTo() == 0` (or `Comparator.compare() == 0`).',
      '- **Effect of `put(existingKey, newVal)`:** Overwrites the old value in place, returns the **old value**, keeps `size()` unchanged.',
      '- **Keep-existing alternative:** `map.putIfAbsent(k, v)`.',
    ].join('\n'),
    codeSnippet: `TreeMap<Integer, String> ranks = new TreeMap<>();

// 1st insert: key 1 is NEW -> inserts "Asha", returns null
System.out.println("1st put returned: " + ranks.put(1, "Asha")); // null

// 2nd insert: key 1 ALREADY EXISTS (compareTo == 0) -> overwrites with "Ravi", returns "Asha"!
System.out.println("2nd put returned: " + ranks.put(1, "Ravi")); // "Asha"

System.out.println("size:    " + ranks.size());  // 1 (no duplicates!)
System.out.println("rank #1: " + ranks.get(1));  // "Ravi"

// Want to KEEP "Asha" instead of overwriting? Use putIfAbsent():
ranks.putIfAbsent(1, "Kiran");
System.out.println("after putIfAbsent: " + ranks.get(1)); // Still "Ravi"!`,
    rubric: ['States no duplicates, overwrite + returns old value, matched via compareTo/compare == 0'],
    tags: ['TreeMap', 'Sorting'],
  }),
  // Part 2: 7 Scenario-Based Questions
  q({
    questionId: 'CJ-TMH-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you insert keys in random order into a `HashMap` and `TreeMap`, how will their iteration order differ?',
    hint: '**`HashMap`:** unpredictable bucket order (can even shift after resize!). **`TreeMap`:** strictly **sorted ascending** key order every time!',
    mentalModel:
      'Iterating over **`HashMap`** walks `table[0] → table[1] → ...` bucket-by-bucket, so keys appear in an **unpredictable hash-bucket order** (which can even change when a resize doubles capacity!). Iterating over **`TreeMap`** performs an **in-order tree traversal**, so keys *always* appear in **strictly sorted ascending order** (or whatever `Comparator` order you configured), regardless of insertion order. *(Bonus: if you want **insertion order**, use **`LinkedHashMap`**!)*',
    answerMarkdown: [
      '- **`HashMap`:** **Unpredictable** order based on hash buckets (may change on resize).',
      '- **`TreeMap`:** **Always sorted** by key (`Comparable` or `Comparator`), independent of insert order.',
      '- **`LinkedHashMap` (bonus):** Preserves **exact insertion order** (or access order).',
    ].join('\n'),
    codeSnippet: `List<Integer> randomOrder = List.of(42, 7, 100, 15, 3);

Map<Integer, String> hashMap       = new HashMap<>();
Map<Integer, String> linkedHashMap = new LinkedHashMap<>();
Map<Integer, String> treeMap       = new TreeMap<>();

for (int k : randomOrder) {
    hashMap.put(k, "v");
    linkedHashMap.put(k, "v");
    treeMap.put(k, "v");
}

System.out.println("HashMap:       " + hashMap.keySet());       // Unpredictable hash order!
System.out.println("LinkedHashMap: " + linkedHashMap.keySet()); // [42, 7, 100, 15, 3] (insertion!)
System.out.println("TreeMap:       " + treeMap.keySet());       // [3, 7, 15, 42, 100] (sorted!)`,
    rubric: ['HashMap unpredictable vs TreeMap sorted vs LinkedHashMap insertion order'],
    tags: ['TreeMap', 'HashMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-TMH-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you need to retrieve employee records sorted by employee ID, would you use `HashMap` or `TreeMap`, and why?',
    hint: '**Continuous sorted reads / range queries → `TreeMap`**. **Heavy `O(1)` lookups + rare sorted export → `HashMap` + sort once!**',
    mentalModel:
      'If the app **constantly iterates or queries employees in sorted ID order** (or asks for ID ranges like `1000..1500` or “next employee ID after `1024`”), **`TreeMap<Integer, Employee>`** is the cleanest choice — keys stay sorted permanently at **`O(log n)`** cost. However, I always mention the pragmatic alternative: if **99% of traffic is single-ID `get(empId)`** and sorted output happens only once a day for a report, **`HashMap`** gives **`O(1)`** hot lookups and you just sort the `entrySet()` once during export!',
    answerMarkdown: [
      '- **Frequent sorted reads / range queries:** **`TreeMap<Integer, Employee>`** (always sorted, `O(log n)` lookup, `subMap()`/`ceilingKey()` built in).',
      '- **Lookup-heavy, rare sorted display:** **`HashMap<Integer, Employee>`** (`O(1)` reads) + sort once via `entrySet().stream().sorted(Map.Entry.comparingByKey())`.',
    ].join('\n'),
    codeSnippet: `// Option A: Frequent sorted reads / range queries -> TreeMap (always sorted in O(log n)!)
TreeMap<Integer, String> employees = new TreeMap<>();
employees.put(105, "Zara");
employees.put(101, "Asha");
employees.put(103, "Ravi");

System.out.println("Always sorted by ID: " + employees); // {101=Asha, 103=Ravi, 105=Zara}
System.out.println("IDs 101..103:        " + employees.subMap(101, true, 103, true));

// Option B: 99% single-ID lookups, rare report export -> HashMap + sort once!
Map<Integer, String> fastMap = new HashMap<>(employees);
List<Map.Entry<Integer, String>> sortedOnce = fastMap.entrySet().stream()
    .sorted(Map.Entry.comparingByKey())
    .toList();`,
    rubric: ['Picks TreeMap for continuous sorting + notes HashMap + sort-on-demand alternative'],
    tags: ['TreeMap', 'HashMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-TMH-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if you insert two keys into a `TreeMap` that compare as equal using `compareTo()` (`0`) but are NOT equal using `equals()`?',
    hint: '**`TreeMap` treats them as the SAME KEY and silently OVERWRITES the first value** (classic **`BigDecimal("10.0")` vs `BigDecimal("10.00")`** trap!).',
    mentalModel:
      '`TreeMap` **ignores `equals()` and `hashCode()` completely** — key identity is defined strictly by **`compareTo() == 0` (or `Comparator.compare() == 0`)**! So if you insert `new BigDecimal("10.0") → "A"` and then `new BigDecimal("10.00") → "B"` into a `TreeMap`, `compareTo()` returns **`0`**, so `TreeMap` **overwrites `"A"` with `"B"`**, leaves **`size() == 1`**, and keeps the original `"10.0"` key object! (Whereas a `HashMap` would keep **both** because `equals()` checks scale and returns `false`!) Always add a unique tie-breaker in custom comparators so ordering stays consistent with `equals()`.',
    answerMarkdown: [
      '- **Result:** **Second entry overwrites the first value** (`size()` remains **`1`**); the first key object stays in the node.',
      '- **Why:** `TreeMap` uses **`compareTo() / compare() == 0`**, ignoring `equals()` completely.',
      '- **Famous real example:** `new BigDecimal("10.0")` vs `new BigDecimal("10.00")` (`equals()` is `false`, `compareTo()` is `0`!).',
      '- **Fix:** Add a unique tie-breaker (e.g., `.thenComparing(Key::id)`) in custom `Comparator`s.',
    ].join('\n'),
    codeSnippet: `// Classic BigDecimal inconsistency between compareTo() and equals():
TreeMap<BigDecimal, String> tm = new TreeMap<>();
tm.put(new BigDecimal("10.0"), "First");
tm.put(new BigDecimal("10.00"), "Second"); // compareTo() == 0 -> OVERWRITES "First"!
System.out.println(tm.size()); // 1!
System.out.println(tm.get(new BigDecimal("10.0"))); // "Second"!

// Contrast with HashMap (uses equals(), which checks scale!):
HashMap<BigDecimal, String> hm = new HashMap<>();
hm.put(new BigDecimal("10.0"), "First");
hm.put(new BigDecimal("10.00"), "Second"); // equals() == false -> BOTH kept!
System.out.println(hm.size()); // 2!`,
    rubric: ['Predicts overwrite & size 1', 'Demonstrates BigDecimal or custom comparator inconsistency'],
    tags: ['TreeMap', 'Trap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-TMH-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you need faster key-based lookups and do not need sorted keys, which map would you choose?',
    hint: '**`HashMap`** (single-threaded) or **`ConcurrentHashMap`** (multi-threaded) — **`O(1)`** avg vs `TreeMap`’s `O(log n)`!',
    mentalModel:
      '**`HashMap`** — no contest! Without any sorting or range-query requirement, `HashMap` delivers **`O(1)`** average lookup instead of `TreeMap`’s `O(log n)` tree traversal (plus avoids allocating parent/left/right pointers on every node). Note two quick production upgrades: pre-size with **`HashMap.newHashMap(expected)`** (Java 19+) to skip resizes, and switch to **`ConcurrentHashMap`** if multiple threads share it!',
    answerMarkdown: [
      '- **Choice:** **`HashMap`** (or **`ConcurrentHashMap`** if accessed concurrently by multiple threads).',
      '- **Why:** **`O(1)`** avg lookup vs **`O(log n)`**; simpler `Node` footprint.',
      '- **Pre-sizing tip:** `HashMap.newHashMap(expectedCount)` (Java 19+) avoids intermediate resizing.',
    ].join('\n'),
    codeSnippet: `// Unsorted, fastest single-thread key lookup:
Map<String, Product> catalog = HashMap.newHashMap(50_000);
Product p = catalog.get("SKU-1042"); // O(1) instant lookup!`,
    rubric: ['Chooses HashMap (+ ConcurrentHashMap caveat for threads) with O(1) vs O(log n)'],
    tags: ['HashMap', 'Scenario', 'Performance'],
  }),
  q({
    questionId: 'CJ-TMH-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you retrieve all keys between two given values efficiently using `TreeMap`?',
    hint: 'Use **`NavigableMap.subMap(fromKey, true, toKey, true)`** — runs in **`O(log n)`** to jump to `fromKey` and returns a **live backed view** (zero full-map scan!).',
    mentalModel:
      'Use **`subMap()`** from the `NavigableMap` interface! Specifically, I prefer the **4-argument overload `treeMap.subMap(fromKey, true, toKey, true)`** because it makes inclusivity crystal clear (whereas the old 2-arg `subMap(from, to)` is `[inclusive, exclusive)` and easy to misread!). It locates the start bound in **`O(log n)`** and streams only matching entries (**`O(log n + k)`** total where `k` is results) — way faster than scanning `HashMap` in `O(n)`! Watch out for one subtle note: `subMap()` returns a **live view**, so edits mutate the parent map (and putting a key outside `[from, to]` into the view throws `IllegalArgumentException: key out of range`!).',
    answerMarkdown: [
      '- **Best method:** `treeMap.subMap(fromKey, fromInclusive, toKey, toInclusive)` → **`O(log n + k)`**!',
      '- **Related `NavigableMap` helpers:**',
      '  - `headMap(toKey, true)` → all keys `<= toKey`.',
      '  - `tailMap(fromKey, true)` → all keys `>= fromKey`.',
      '  - `floorKey(k)` / `ceilingKey(k)` → nearest key `<= k` / `>= k` in **`O(log n)`**!',
      '- **Live view caveat:** Adding a key *outside* the range to the returned `subMap` throws **`IllegalArgumentException: key out of range`**.',
    ].join('\n'),
    codeSnippet: `TreeMap<Integer, String> events = new TreeMap<>();
events.put(100, "login");
events.put(200, "browse");
events.put(300, "checkout");
events.put(400, "logout");

// Inclusive range [200, 300] in O(log n + k) — NO full scan!
NavigableMap<Integer, String> slice = events.subMap(200, true, 300, true);
System.out.println(slice); // {200=browse, 300=checkout}

// Also handy:
System.out.println(events.headMap(200, true)); // {100=login, 200=browse}
System.out.println(events.tailMap(300, true)); // {300=checkout, 400=logout}`,
    rubric: ['Uses 4-arg subMap(from, inc, to, inc)', 'Notes O(log n + k) and live-view out-of-range trap'],
    tags: ['TreeMap', 'NavigableMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-TMH-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if you modify an object’s fields used for comparison after inserting it as a key into a `TreeMap`?',
    hint: '**The Red-Black Tree BST invariant shatters silently!** `get()`, `containsKey()`, and `remove()` can return **`null`/`false`** (stranded key!), *duplicates can sneak in*, and range queries return wrong results!',
    mentalModel:
      'Just like mutating `hashCode()` keys in a `HashMap`, mutating a field used by `compareTo()`/`compare()` **silently corrupts the `TreeMap`**! The entry stays sitting at its **old tree position** (say, left subtree of `root` because its old value was `10`). After you change it to `999`, calling `map.get(key)` walks down the **right subtree**, misses it completely, and returns **`null`**! Worse, calling `map.remove(key)` fails too (memory leak), inserting the key again creates a **duplicate**, and sorted iteration prints out-of-order keys! Always use **immutable keys** (`record`, `final` fields).',
    answerMarkdown: [
      '- **Impact:** Violates the BST ordering invariant (`left < node < right`).',
      '- **Symptoms:** `get(key)` returns **`null`**, `remove(key)` returns **`null`** (orphaned entry / leak), iteration appears **unsorted**, `subMap()` returns wrong ranges, duplicate keys can be inserted!',
      '- **Fix:** Make all fields used in `compareTo()`/`compare()` **`final` and immutable** (e.g., Java `record`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT immutability -> TreeMap BST ordering corrupted!
Employee key = new Employee(10, "Asha");
TreeMap<Employee, String> map = new TreeMap<>(Comparator.comparingInt(Employee::getId));
map.put(key, "Lead");         // Placed in LEFT subtree for id = 10

key.setId(999);               // MUTATED comparison field!
System.out.println(map.get(key));    // null! Searches RIGHT subtree for 999!
System.out.println(map.remove(key)); // null! Cannot even delete it!

// WITH immutable record key: impossible to corrupt tree order!
record EmployeeIdKey(int id) implements Comparable<EmployeeIdKey> {
    @Override public int compareTo(EmployeeIdKey o) { return Integer.compare(id, o.id); }
}`,
    rubric: ['Predicts broken BST invariant -> null get/remove, unsorted iteration, leaks', 'Recommends immutable keys'],
    tags: ['TreeMap', 'Immutability', 'Trap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-TMH-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If multiple threads access and modify a `TreeMap` simultaneously, is it thread-safe? What alternatives would you consider?',
    hint: '**NOT thread-safe!** **Best modern sorted concurrent replacement:** **`ConcurrentSkipListMap`** (lock-free `O(log n)` sorted map!) — vs `Collections.synchronizedSortedMap(...)` (coarse lock).',
    mentalModel:
      '**No — `TreeMap` is NOT thread-safe!** Concurrent writes can corrupt Red-Black Tree rotations, lose entries, throw `NullPointerException`, or trigger `ConcurrentModificationException` (fail-fast iterator). My #1 recommended alternative for a **concurrent sorted map** is **`ConcurrentSkipListMap`** (in `java.util.concurrent`) — it implements `ConcurrentNavigableMap`, delivers **`O(log n)`** sorted operations using a **lock-free skip list**, never throws `ConcurrentModificationException`, and supports concurrent `subMap()`/`ceilingKey()`! (Only fall back to `Collections.synchronizedSortedMap(new TreeMap<>())` for low-contention cases where you wrap iteration in `synchronized (map)`.)',
    answerMarkdown: [
      '- **Thread-safe?** **No** (fail-fast iterator, unguarded rotations can corrupt tree structure).',
      '- **Best alternative:** **`ConcurrentSkipListMap<K, V>`** (`java.util.concurrent`).',
      '  - Sorted `ConcurrentNavigableMap` with **`O(log n)`** lock-free skip list (no tree-rotation locking bottlenecks!).',
      '  - Weakly consistent iterators (no CME); forbids `null` keys & values.',
      '- **Simple alternative:** `Collections.synchronizedSortedMap(new TreeMap<>())` — single coarse mutex, *requires manual `synchronized (map)` when iterating*.',
    ].join('\n'),
    codeSnippet: `// Best concurrent sorted replacement for TreeMap: ConcurrentSkipListMap!
//   - Implements ConcurrentNavigableMap (supports subMap, ceilingKey, floorKey!)
//   - Lock-free skip list -> O(log n) concurrent reads & writes
//   - Weakly consistent iterators -> NEVER throws ConcurrentModificationException!
//   - Note: forbids null keys AND null values (just like ConcurrentHashMap)!
ConcurrentNavigableMap<Long, String> eventsByTime = new ConcurrentSkipListMap<>();
eventsByTime.put(1000L, "order-created");
eventsByTime.put(2000L, "payment-done");
eventsByTime.put(3000L, "shipped");

// Safe range query even while other threads keep inserting new events!
NavigableMap<Long, String> recent = eventsByTime.tailMap(2000L, true);
System.out.println("Recent events: " + recent); // {2000=payment-done, 3000=shipped}`,
    rubric: ['States TreeMap is not thread-safe', 'Recommends ConcurrentSkipListMap (+ synchronizedSortedMap fallback)'],
    tags: ['TreeMap', 'Concurrency', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-TMH-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you call `slice.put(50, "out")` on `var slice = treeMap.subMap(100, true, 200, true);`?',
    hint: '`subMap()` returns a **range-restricted live view**!',
    mentalModel:
      'Because `subMap(100, true, 200, true)` returns a **live backed view constrained to `[100, 200]`**, trying to insert key **`50`** (outside `[100, 200]`) immediately throws **`IllegalArgumentException: key out of range`**! (Conversely, inserting `150` succeeds and appears in *both* `slice` and `treeMap`!)',
    answerMarkdown: 'Throws **`IllegalArgumentException: key out of range`**. Valid keys inserted into `slice` must fall within `[100, 200]` and mutate the backing `treeMap` directly.',
    codeSnippet: `TreeMap<Integer, String> treeMap = new TreeMap<>(Map.of(100, "A", 150, "B", 200, "C"));

// subMap returns a LIVE BACKED VIEW restricted to [100, 200]:
NavigableMap<Integer, String> slice = treeMap.subMap(100, true, 200, true);

slice.put(120, "ok");   // INSIDE range -> succeeds & appears in BOTH slice and treeMap!
System.out.println("treeMap now: " + treeMap); // {100=A, 120=ok, 150=B, 200=C}

try {
    slice.put(50, "bad"); // OUTSIDE [100, 200] -> throws IllegalArgumentException!
} catch (IllegalArgumentException ex) {
    System.out.println("Caught: " + ex.getMessage()); // "key out of range"
}`,
    options: [
      { id: 'A', text: 'Adds `50` to `treeMap` only, not `slice`' },
      { id: 'B', text: 'Silently ignores the insert and returns `null`' },
      { id: 'C', text: 'Throws `IllegalArgumentException: key out of range`' },
      { id: 'D', text: 'Expands `slice` automatically to `[50, 200]`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows subMap view enforces key bounds with IllegalArgumentException'],
    tags: ['TreeMap', 'NavigableMap', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-TMH-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which `java.util.concurrent` class is the **direct thread-safe, sorted replacement** for `TreeMap`?',
    hint: 'Think **lock-free sorted skip list** implementing `ConcurrentNavigableMap`!',
    mentalModel:
      '`ConcurrentHashMap` is unsorted; `Hashtable` is legacy unsorted. **`ConcurrentSkipListMap`** is Java’s exact thread-safe, sorted `ConcurrentNavigableMap` — delivering `O(log n)` sorted lookups and range views without global locking!',
    answerMarkdown: '**`ConcurrentSkipListMap`** uses a lock-free skip list to provide `O(log n)` concurrent sorted operations and `NavigableMap` range queries.',
    codeSnippet: `ConcurrentNavigableMap<String, Integer> sortedConcurrent = new ConcurrentSkipListMap<>();`,
    options: [
      { id: 'A', text: '`ConcurrentHashMap`' },
      { id: 'B', text: '`ConcurrentTreeMap`' },
      { id: 'C', text: '`ConcurrentSkipListMap`' },
      { id: 'D', text: '`CopyOnWriteTreeMap`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Identifies ConcurrentSkipListMap'],
    tags: ['TreeMap', 'Concurrency', 'MCQ'],
  }),
  q({
    questionId: 'CJ-TMH-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does `treeMap.floorKey(25)` return for a `TreeMap` containing keys `{10, 20, 30, 40}`?',
    hint: '**`floor`** = greatest key **≤** `25` · **`ceiling`** = least key **≥** `25` · **`lower`** = strictly **`<`** `25` · **`higher`** = strictly **`>`** `25`!',
    mentalModel:
      'Think of a room: **floor** is directly *below* (or equal to) you (`≤ 25` → **`20`**), and **ceiling** is directly *above* (or equal to) you (`≥ 25` → **`30`**)! (`lowerKey(20)` would return `10`, strictly less than `20`; `floorKey(20)` returns `20`!)',
    answerMarkdown: '`floorKey(25)` returns **`20`** (the greatest key `<= 25`). `ceilingKey(25)` returns `30`.',
    codeSnippet: `TreeMap<Integer, String> map = new TreeMap<>(Map.of(10, "A", 20, "B", 30, "C", 40, "D"));

// Remember the 4 NavigableMap boundary methods:
System.out.println("floorKey(25):   " + map.floorKey(25));   // 20 (greatest key <= 25)
System.out.println("lowerKey(20):   " + map.lowerKey(20));   // 10 (strictly < 20)
System.out.println("ceilingKey(25): " + map.ceilingKey(25)); // 30 (least key >= 25)
System.out.println("higherKey(20):  " + map.higherKey(20));  // 30 (strictly > 20)`,
    options: [
      { id: 'A', text: '`10`' },
      { id: 'B', text: '`20`' },
      { id: 'C', text: '`30`' },
      { id: 'D', text: '`null`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes floor/ceiling/lower/higher NavigableMap methods'],
    tags: ['TreeMap', 'NavigableMap', 'MCQ'],
  }),
  q({
    questionId: 'CJ-TMH-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the time complexity of `map.containsValue(target)` in **`HashMap`** vs **`TreeMap`**?',
    hint: 'Neither map indexes or sorts **values** — only **keys**!',
    mentalModel:
      'Both maps organize entries strictly by **key** (hashed in `HashMap`, sorted in `TreeMap`). Neither indexes **values**, so checking whether a value exists requires scanning *every entry* — **`O(n)` in both!**',
    answerMarkdown: '**`O(n)` in both** `HashMap` and `TreeMap`, because neither structure hashes or sorts values.',
    codeSnippet: `// Both scan every entry linearly:
hashMap.containsValue("Alice"); // O(n)
treeMap.containsValue("Alice"); // O(n)`,
    options: [
      { id: 'A', text: '`O(1)` in `HashMap`, `O(log n)` in `TreeMap`' },
      { id: 'B', text: '`O(log n)` in both' },
      { id: 'C', text: '`O(n)` in both' },
      { id: 'D', text: '`O(1)` in both' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows containsValue is O(n) in both maps'],
    tags: ['TreeMap', 'HashMap', 'Complexity', 'MCQ', 'Trap'],
  }),
];
