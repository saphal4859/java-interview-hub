import type { Question } from '../types.js';

const TS = '2026-12-29T07:30:00.000Z';
const BATCH = 'CJ-HMI-14';
const CONCEPT = 'core-java.collections.hashmap-internal-implementation';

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
    tags: ['HashMap', 'Internals', 'Collections'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const HASHMAP_INTERNAL_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-HMI-001',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashMap` work internally in Java? Explain the role of hashing, buckets, and key-value pairs.',
    hint: 'Walk through the full **`put(k, v)` → `get(k)`** lifecycle: `Node<K,V>[] table`, default capacity **`16`**, load factor **`0.75`**, hashing, bucket chain, and Java 8+ treeification.',
    mentalModel:
      'If an interviewer asks me how `HashMap` works internally, I trace one `put(key, value)` call step-by-step so they see the entire engine clearly. Internally, `HashMap` stores a power-of-2 array of **buckets**: `transient Node<K, V>[] table` (default capacity **`16`**, lazily allocated on the first `put()`, load factor **`0.75`**). Each **`Node<K, V>`** holds four fields: `final int hash`, `final K key`, `V value`, and `Node<K, V> next`. When you call `put(key, value)`: **(1) Hashing** turns `key.hashCode()` into a better-mixed 32-bit `hash`; **(2) Bucket mapping** calculates `index = (table.length - 1) & hash`; **(3) Empty bucket** → drop a new `Node` right there in `O(1)`; **(4) Occupied bucket (collision)** → walk the linked list (or Red-Black Tree in Java 8+) checking `hash` and `equals()`. If the key already exists, **overwrite its value** and return the old value; otherwise **append** the new `Node`. When total entries exceed `capacity × loadFactor` (`12` at default), `HashMap` **doubles capacity** and rehashes!',
    answerMarkdown: [
      '- **Backing array:** `transient Node<K, V>[] table` (capacity **`16`**, load factor **`0.75`**, threshold **`12`**).',
      '- **Entry (`Node<K, V>`):** Stores `{ final int hash, final K key, V value, Node<K, V> next }`.',
      '- **Hashing:** Spreads upper bits down to minimize bucket collisions.',
      '- **Bucket:** Each array slot holds either `null`, a single `Node`, a **linked list**, or a **Red-Black Tree** (`TreeNode`, Java 8+).',
      '- **Key-Value lookup (`get(k)`):** Same hash → same bucket → compare `hash` + `==` / `equals()` → return `value` (avg **`O(1)`**, worst **`O(log n)`** in Java 8+).',
    ].join('\n'),
    codeSnippet: `// Core Node structure inside OpenJDK HashMap:
static class Node<K, V> implements Map.Entry<K, V> {
    final int hash;   // Cached spread hash (avoids recomputing during resize/lookup!)
    final K key;      // Final so the key reference inside the Node never changes
    V value;          // Updated in place when put() gets an existing equal key
    Node<K, V> next;  // Points to the next colliding entry in the same bucket
}

// Visual memory sketch of table[] (default initial capacity = 16):
//   table[0]  -> [hash=0, key=null, val="default"]  <-- null key ALWAYS lands in bucket 0
//   table[3]  -> [hash, "FB", 1] -> [hash, "Ea", 2] <-- collision chained via linked list
//   table[7]  -> TreeNode (Red-Black Tree)          <-- >= 8 nodes AND table.length >= 64
//   table[15] -> null                               <-- empty bucket

// Trace put("Java", 100):
//   1. hash   = spread("Java".hashCode())
//   2. index  = (table.length - 1) & hash
//   3. If table[index] is null -> place new Node directly (O(1))
//   4. Else -> walk list/tree checking hash + == / equals():
//      - match found -> replace value & return old value
//      - no match    -> append Node; treeify if >= 8 & capacity >= 64; resize if size > 12`,
    followUps: [
      {
        q: 'Why must `HashMap` table capacity always be a power of 2?',
        a: 'Because `(n - 1) & hash` acts as a fast bitwise modulo with uniform bit distribution — AND resizing can split each bucket using a single bit test (`hash & oldCap`).',
      },
    ],
    rubric: ['Names Node<K,V>[] table, hash, key, value, next', 'Explains put() and get() flow including collision & resize'],
    tags: ['HashMap', 'Internals'],
  }),
  q({
    questionId: 'CJ-HMI-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashMap` calculate the hash value and determine the bucket index for a given key?',
    hint: 'Quote the **exact OpenJDK 8+ perturbation formula**: `(h = key.hashCode()) ^ (h >>> 16)` and **`(n - 1) & hash`** (explain *why* both matter!).',
    mentalModel:
      'There are two exact one-liners every Java developer should know cold! First, **hash perturbation:** `hash = (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16)`. Why XOR the top 16 bits with the bottom 16 bits? Because when the table is small (say, `n = 16`, so `n - 1 = 0b1111`), **only the lowest 4 bits** select the bucket! Without spreading upper bits downward, keys whose `hashCode()` differs *only* in the upper bits (like certain `Double` or timestamp patterns) would all pile into the **exact same bucket**. Second, **bucket index:** `index = (n - 1) & hash`. Because `n` is always a **power of 2**, `(n - 1)` is a mask of all `1`s — giving the exact same result as `hash % n` (and always non-negative, avoiding negative array indices!), **much faster** than integer division!',
    answerMarkdown: [
      '1. **Hash calculation (`HashMap.hash(Object key)`):**',
      '   - If `key == null` → returns **`0`** (so `null` key always lands in bucket `0`).',
      '   - Otherwise → **`(h = key.hashCode()) ^ (h >>> 16)`** (mixes upper 16 bits into lower 16 bits using unsigned right shift `>>>`).',
      '2. **Bucket index:** **`index = (table.length - 1) & hash`**.',
      '   - Works *only* because `table.length` is always a **power of 2** (`16, 32, 64...`).',
      '   - Handles negative `hashCode()` safely (masking clears the sign bit!).',
      '   - If user requests `new HashMap<>(10)`, OpenJDK rounds it up via `tableSizeFor()` to **`16`**!',
    ].join('\n'),
    codeSnippet: `// Exact OpenJDK 8+ methods:
static final int hash(Object key) {
    int h;
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}

int n = 16; // Power of 2 -> (n - 1) = 15 = 0b0000_0000_0000_1111
int h = hash("SpringBoot");
int bucketIndex = (n - 1) & h; // Guaranteed in range [0, 15], even if h is negative!

// Compare WITH vs WITHOUT bit spreading:
// Key A = 0x1000_0001, Key B = 0x2000_0001
// WITHOUT spreading: both end in 0x1 -> BOTH hit bucket 1 (COLLISION!)
// WITH    spreading: A -> 0x1000_1001 (bucket 9), B -> 0x2000_2001 (bucket 1) -> SPREAD!`,
    rubric: ['Exact (h = key.hashCode()) ^ (h >>> 16) formula', 'Explains (n-1) & hash + power-of-2 requirement + negative hash safety'],
    tags: ['HashMap', 'Hashing', 'Internals'],
  }),
  q({
    questionId: 'CJ-HMI-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when two different keys generate the same hash code? How does `HashMap` handle hash collisions?',
    hint: '**Separate chaining** inside the bucket: **linked list (tail-append in Java 8+)** → **Red-Black Tree** when **bucket size ≥ 8 AND capacity ≥ 64**.',
    mentalModel:
      'When two *different* keys produce the same hash code (or map to the same bucket index after masking), it’s a **hash collision** — and `HashMap` handles it with **separate chaining**. In Java 7, colliding nodes were inserted at the **head** of a linked list (which famously caused **infinite CPU loops** during concurrent resizes!). Java 8 made two huge upgrades: **(1)** it **appends new nodes at the tail** of the linked list, keeping traversal order predictable during resize; and **(2)** if a single bucket accumulates **8 or more nodes** *and* the table capacity is at least **64**, it converts that linked list into a **self-balancing Red-Black Tree (`TreeNode`)** — slashing worst-case lookup from **`O(n)`** down to **`O(log n)`**! If deletions later shrink the bucket to **6 nodes**, it converts back to a simpler linked list (`UNTREEIFY_THRESHOLD = 6`, preventing thrashing at 7↔8!).',
    answerMarkdown: [
      '- **No data loss:** Both entries coexist inside the same bucket; `equals()` tells them apart.',
      '- **Java 7:** Singly-linked list (head insertion) → worst-case **`O(n)`**; infinite-loop hazard on concurrent resize.',
      '- **Java 8+:** Tail insertion + **Red-Black Tree (`TreeNode`)** when:',
      '  - **`TREEIFY_THRESHOLD = 8`** (bucket count ≥ 8), **AND**',
      '  - **`MIN_TREEIFY_CAPACITY = 64`** (otherwise `HashMap` **resizes** instead of treeifying!).',
      '- **Hysteresis:** Untreeifies back to linked list at **`UNTREEIFY_THRESHOLD = 6`** (avoids flip-flop overhead).',
      '- **Tie-breaker inside tree:** Compares `Comparable` if keys implement it, else uses `System.identityHashCode()` + class name.',
    ].join('\n'),
    codeSnippet: `// OpenJDK HashMap collision constants:
static final int TREEIFY_THRESHOLD    = 8;  // Linked list -> Red-Black Tree
static final int UNTREEIFY_THRESHOLD  = 6;  // Red-Black Tree -> Linked list (hysteresis gap!)
static final int MIN_TREEIFY_CAPACITY = 64; // If table < 64, RESIZE instead of treeifying!

// Step-by-step collision evolution in bucket 5:
//   1st-8th colliding key -> appended to tail of singly linked list (Java 8+):
//       [k1] -> [k2] -> [k3] -> ... -> [k8]
//
//   9th colliding key arrives:
//       - If table.length < 64  -> resize() (doubles table to spread keys out!)
//       - If table.length >= 64 -> treeifyBin() converts bucket 5 into Red-Black Tree!
//
//   Lookup worst-case drops from O(n) -> O(log n)!
//   If removals later drop bucket 5 back to 6 nodes -> untreeifies to plain linked list!`,
    rubric: ['Explains separate chaining', 'States both 8 & 64 thresholds + 6 untreeify threshold', 'Notes Java 7 head vs Java 8 tail insert'],
    tags: ['HashMap', 'Collisions', 'Internals'],
  }),
  q({
    questionId: 'CJ-HMI-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of `equals()` and `hashCode()` methods in `HashMap`? Why should we override both when using custom objects as keys?',
    hint: 'Recall the **2-step lookup** + what breaks in *both* half-override scenarios (only `equals` vs only `hashCode`).',
    mentalModel:
      'In `HashMap`, **`hashCode()` picks the bucket** (fast `O(1)` jump), and **`equals()` verifies exact key equality** inside that bucket. You **must** override both together because of Java’s contract: *if `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` MUST be `true`.* If you override **only `equals()`**, two logically identical keys (`new Employee(101)`) inherit different memory-based `Object.hashCode()` values, land in **different buckets**, and `map.get(new Employee(101))` mysteriously returns **`null`** (and `HashMap` stores duplicates!). If you override **only `hashCode()`**, both land in the **same bucket**, but `Object.equals()` checks `==` (memory address), returns **`false`**, and `map.get()` **still returns `null`**!',
    answerMarkdown: [
      '- **`hashCode()`:** Narrows lookup to a single bucket index in `O(1)`.',
      '- **`equals()`:** Confirms logical identity when comparing against nodes inside that bucket.',
      '- **What breaks if you override only ONE:**',
      '  - *Only `equals()`:* Different buckets → `get()` returns **`null`**, duplicate keys sneak in!',
      '  - *Only `hashCode()`:* Same bucket, `==` fails → `get()` returns **`null`**, duplicate keys sneak in!',
      '- **Java 16+ shortcut:** Use **`record`** — auto-generates immutable fields + consistent `equals()` & `hashCode()`!',
    ].join('\n'),
    codeSnippet: `// WITHOUT overriding both -> lookup with equivalent key returns null!
class BadKey {
    final int id;
    BadKey(int id) { this.id = id; }
    // Inherits Object.hashCode() & Object.equals() (reference identity only!)
}
Map<BadKey, String> bad = new HashMap<>();
bad.put(new BadKey(1), "Asha");
System.out.println(bad.get(new BadKey(1))); // null! (Different hash & ref!)

// WITH both overridden (or a Java record!):
record GoodKey(int id) {} // Automatically immutable + matching equals() & hashCode()
Map<GoodKey, String> good = new HashMap<>();
good.put(new GoodKey(1), "Asha");
System.out.println(good.get(new GoodKey(1))); // "Asha"!`,
    rubric: ['Explains bucket + equality roles', 'Covers both half-override failures', 'Shows equals/hashCode contract'],
    tags: ['HashMap', 'Contract', 'equalsHashCode'],
  }),
  q({
    questionId: 'CJ-HMI-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when the number of elements in a `HashMap` exceeds its load factor threshold? Explain resizing, capacity, and rehashing.',
    hint: '**`threshold = capacity × loadFactor` (`16 × 0.75 = 12`)**. Doubles capacity (`2×`) and uses the **single high-bit split trick (`e.hash & oldCap`)** in Java 8+!',
    mentalModel:
      'To keep buckets short and lookups `O(1)`, `HashMap` tracks a **`threshold = capacity × loadFactor`** (default `16 × 0.75 = 12`). The moment `size` exceeds `threshold` (on the **13th unique entry**), `resize()` runs: **(1)** It allocates a new `Node[]` table of **`2×` capacity** (`16 → 32 → 64...`) and updates `threshold` (`12 → 24 → 48...`). **(2)** It redistributes (**rehashes**) every existing node into the new table. Here’s the awesome Java 8+ optimization interviewers *love*: because capacity doubled (one extra bit enters `(newCap - 1)`), `HashMap` does **NOT** recompute `key.hashCode()`! It checks a single bit — **`(e.hash & oldCap) == 0`**: if `0`, the entry stays at the **exact same index `i`**; if non-zero, it moves straight to **`i + oldCap`**! Lower load factor (e.g., `0.5`) = fewer collisions, more RAM; higher (e.g., `0.9`) = less RAM, more collisions. **`0.75`** is the classic sweet spot.',
    answerMarkdown: [
      '- **Formula:** `threshold = capacity × loadFactor` (default: `16 × 0.75 = 12`).',
      '- **When triggered:** Inserting the **13th entry** (`++size > threshold`).',
      '- **Resizing:** Doubles table (`16 → 32 → 64...`) — an **`O(n)`** operation!',
      '- **Java 8+ smart rehashing (no `hashCode()` recompute!):**',
      '  - If `(e.hash & oldCap) == 0` → stays at bucket **`index`**.',
      '  - Else → moves to bucket **`index + oldCap`**.',
      '- **Tuning tip:** When inserting `N` known items, pre-size with **`new HashMap<>((int)(N / 0.75f) + 1)`** (or `HashMap.newHashMap(N)` in **Java 19+!**) to eliminate resizing entirely.',
    ].join('\n'),
    codeSnippet: `// Java 8+ smart resize: oldCap = 16 (0b10000), newCap = 32 (0b100000)
// Notice ONLY 1 extra bit matters when capacity doubles!
// So HashMap does NOT recompute key.hashCode() — it checks one single bit:
//
//   if ((node.hash & oldCap) == 0)  -> stays at bucket [index]
//   else                            -> moves to bucket [index + oldCap]
//
// Example for bucket 5 (mask was 0b01111 = 15):
//   - Entry A with (hash & 16) == 0 -> stays in bucket 5!
//   - Entry B with (hash & 16) != 0 -> moves to bucket 5 + 16 = 21!
//
// Pre-sizing tip when you know you'll store 100,000 entries (avoids ALL resizes!):
Map<String, Order> sized1 = new HashMap<>((int)(100_000 / 0.75f) + 1); // Classic formula
Map<String, Order> sized2 = HashMap.newHashMap(100_000);               // Java 19+ built-in!`,
    rubric: ['Gives threshold formula (16 * 0.75 = 12)', 'Explains 2x resize + O(n) cost', 'Mentions (hash & oldCap) bit split & pre-sizing'],
    tags: ['HashMap', 'Resizing', 'Internals'],
  }),
  // Part 2: 5 Scenario-Based Interview Questions
  q({
    questionId: 'CJ-HMI-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Hash collision scenario: You insert two different `Employee` objects into a `HashMap`. Both generate the same hash code but return `false` when compared using `equals()`. Will `HashMap` store both entries? How does it identify the correct value when retrieving them?',
    hint: '**Yes — both are stored!** Inside the shared bucket, `HashMap` uses `equals()` (after fast `==` & `hash` checks) to return the exact right value.',
    mentalModel:
      '**Yes, `HashMap` stores both `Employee` entries!** Having the same `hashCode()` only sends both keys to the **same bucket**. During `put()` for the second `Employee`, `HashMap` compares it with the first using `equals()` — gets **`false`** — so it chains the second node onto the bucket’s linked list (or Red-Black Tree if the bucket hits ≥ 8 nodes and capacity ≥ 64). On `get(emp2)`, `HashMap` jumps straight to that bucket, walks the chain calling `equals()` on each node’s key, skips `emp1` (`false`), matches `emp2` (`true`), and returns **`emp2`’s exact value**!',
    answerMarkdown: [
      '- **Both stored?** **Yes** (`map.size()` is **`2`**).',
      '- **How distinguished on `get(key)`?**',
      '  1. Compute `hash` → jump to shared bucket.',
      '  2. Walk linked list / Red-Black Tree inside bucket.',
      '  3. Match condition: `node.hash == hash && (node.key == key || key.equals(node.key))`.',
      '  4. Return the matching node’s `value`.',
    ].join('\n'),
    codeSnippet: `class Employee {
    final int id;
    Employee(int id) { this.id = id; }
    @Override public int hashCode() { return 100; } // Deliberate collision!
    @Override public boolean equals(Object o) {
        return (o instanceof Employee e) && this.id == e.id;
    }
}

Map<Employee, String> map = new HashMap<>();
Employee e1 = new Employee(1);
Employee e2 = new Employee(2);
map.put(e1, "Backend Lead");
map.put(e2, "Platform Engineer");

System.out.println(map.size());   // 2 — BOTH stored safely!
System.out.println(map.get(e1));  // "Backend Lead" (matched by equals!)
System.out.println(map.get(e2));  // "Platform Engineer"`,
    rubric: ['Confirms both stored (size 2)', 'Traces exact bucket walk + equals() check'],
    tags: ['HashMap', 'Collisions', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HMI-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Duplicate key scenario: You execute `map.put("Java", 100); map.put("Python", 200); map.put("Java", 300);`. What will be the final size of the `HashMap`? What happens to the previous value associated with `"Java"`?',
    hint: 'Final size = **`2`**! Value `100` is **overwritten by `300`**, and the 3rd `put()` **returns `100`**!',
    mentalModel:
      'Final size is **`2`** (`{"Java": 300, "Python": 200}`). When the third line calls `map.put("Java", 300)`, `HashMap` locates the existing `"Java"` entry (`hash` matches and `"Java".equals("Java")` is `true`), **replaces `100` with `300` in place** (keeping the original key reference!), and **returns the previous value `100`** — size never increases. If you want to *keep* `100` when `"Java"` already exists, use `map.putIfAbsent("Java", 300)` instead.',
    answerMarkdown: [
      '- **Final `size()`:** **`2`** (`"Java" → 300`, `"Python" → 200`).',
      '- **Previous value (`100`):** **Overwritten** by `300` and **returned** by the third `put()` call.',
      '- **Key reference:** The *original* `"Java"` key instance stays in the `Node` (only `node.value` is mutated).',
      '- **Keep-existing alternative:** `map.putIfAbsent("Java", 300)` leaves `100` untouched.',
    ].join('\n'),
    codeSnippet: `Map<String, Integer> map = new HashMap<>();

// 1st insert: "Java" is new -> stores 100, returns null (no previous value)
Integer prev1 = map.put("Java", 100);
System.out.println("put(Java, 100) returned:   " + prev1); // null

// 2nd insert: "Python" is new -> stores 200, returns null
Integer prev2 = map.put("Python", 200);
System.out.println("put(Python, 200) returned: " + prev2); // null

// 3rd insert: "Java" ALREADY EXISTS -> overwrites 100 with 300, returns 100!
Integer prev3 = map.put("Java", 300);
System.out.println("put(Java, 300) returned:   " + prev3); // 100

System.out.println("Final size: " + map.size());           // 2
System.out.println("Java value: " + map.get("Java"));      // 300

// Want to KEEP 100 instead of overwriting? Use putIfAbsent():
map.putIfAbsent("Java", 999);
System.out.println("After putIfAbsent: " + map.get("Java")); // Still 300!`,
    rubric: ['States final size 2', 'States 100 is overwritten and returned by put()'],
    tags: ['HashMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HMI-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Mutable key scenario: You use an `Employee` object as a `HashMap` key (employee ID is used in `hashCode()` and `equals()`). Later, you modify the employee ID. What happens when you try to retrieve the value using the same `Employee` object? Why?',
    hint: 'Even passing the **exact same reference**, `map.get(emp)` returns **`null`** (unless the new hash accidentally hits the exact same bucket — and even then, `node.hash == hash` **still fails**!).',
    mentalModel:
      'Passing that exact same `Employee` reference to **`map.get(emp)` returns `null`**! Here’s the extra-sharp OpenJDK detail interviewers love: when `emp` was inserted, `HashMap` **cached `final int hash`** inside the `Node`. When you mutated `emp.id`, its `hashCode()` changed — so `get(emp)` either **(a)** lands in a **completely different bucket** and returns `null`, OR **(b)** even if it magically landed in the *same* bucket, the stored **`node.hash`** no longer equals the freshly computed **`hash`**, so it **still returns `null`**! Calling `remove(emp)` fails too, leaving an **orphaned entry (memory leak)** stuck inside the map. That’s why keys should always be **immutable** (`String`, `Integer`, Java `record`s).',
    answerMarkdown: [
      '- **Result:** `map.get(emp)` returns **`null`**, `containsKey(emp)` returns **`false`**, `remove(emp)` fails!',
      '- **Why (2 checks fail!):**',
      '  1. Fresh `hashCode()` maps to a **different bucket**.',
      '  2. Even on a coincidental same-bucket collision, `Node.hash` is **`final`** (cached at insert time), so `node.hash == newHash` is **`false`**!',
      '- **Impact:** Silent **memory leak** (entry stays reachable in `table[]` yet unreachable via `get()`/`remove()`).',
      '- **Fix:** Make keys **immutable** (`private final` fields, no setters, or use a Java `record`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT immutability: silent lost lookup + orphaned memory leak!
Employee emp = new Employee(101);
Map<Employee, String> map = new HashMap<>();
map.put(emp, "Senior Engineer");     // Node stores cached 'final int hash = hash(101)'

emp.setId(999);                      // MUTATED key after inserting!
// Now two things fail during lookup:
//   1. hash(999) likely jumps to a DIFFERENT bucket!
//   2. Even if it hit the same bucket, node.hash (101) != hash(999)!
System.out.println("get(emp):    " + map.get(emp));    // null!
System.out.println("remove(emp): " + map.remove(emp)); // null! (Can't even delete it!)
System.out.println("size():      " + map.size());      // 1 (Permanently leaked entry!)

// WITH immutable Java record key: impossible to mutate after insertion!
record EmployeeKey(int id) {}
Map<EmployeeKey, String> safe = new HashMap<>();
safe.put(new EmployeeKey(101), "Senior Engineer");
System.out.println("safe get:    " + safe.get(new EmployeeKey(101))); // "Senior Engineer"!`,
    rubric: ['Predicts null + memory leak', 'Explains bucket mismatch AND cached Node.hash', 'Recommends immutable keys'],
    tags: ['HashMap', 'Scenario', 'Immutability', 'Trap'],
  }),
  q({
    questionId: 'CJ-HMI-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Null key scenario: You insert a `null` key and multiple `null` values into a `HashMap`. Does `HashMap` allow this? How does it handle a `null` key internally?',
    hint: '**1 `null` key** (stored in **bucket `0`** because `hash(null)` returns `0`) + **unlimited `null` values**! Mention `containsKey()` vs `get()` ambiguity.',
    mentalModel:
      '**Yes — `HashMap` allows exactly one `null` key and any number of `null` values.** Inside `HashMap.hash(Object key)`, the very first check is `return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16)`. That skips calling `hashCode()` (preventing `NullPointerException`) and sends the `null` key straight to **bucket index `0`** every time. Adding a second `null` key simply overwrites the first `null` key’s value! Note: bucket `0` can *also* hold non-null keys whose masked hash happens to be `0`, so `HashMap` still checks `k == key` (reference equality `null == null`). And to distinguish a missing key from a key mapped to `null`, call **`map.containsKey(key)`**!',
    answerMarkdown: [
      '- **`null` keys:** Allowed — **at most ONE** (second `put(null, v2)` overwrites `v1`).',
      '- **`null` values:** Allowed — **unlimited** keys may map to `null`.',
      '- **Internal handling:** `hash(null)` returns **`0`** → always stored in **`table[0]`** (bucket `0`). Bucket `0` may also contain non-null keys whose `(n - 1) & hash == 0`.',
      '- **Lookup nuance:** `map.get(k) == null` is ambiguous → use **`map.containsKey(k)`** to check presence.',
      '- **Contrast:** `Hashtable`, `ConcurrentHashMap`, and `TreeMap` (key) all throw **`NullPointerException`** on `null` keys.',
    ].join('\n'),
    codeSnippet: `Map<String, String> map = new HashMap<>();
map.put(null, "first-null-val");   // hash(null) == 0 -> table[0]
map.put(null, "updated-null-val"); // Overwrites previous null-key value!
map.put("a", null);                // Multiple null VALUES allowed
map.put("b", null);

System.out.println(map.get(null));         // "updated-null-val"
System.out.println(map.size());            // 3
System.out.println(map.containsKey("a"));  // true  (present with null value)
System.out.println(map.containsKey("z"));  // false (absent)`,
    rubric: ['1 null key in bucket 0 + unlimited null values', 'Explains hash(null)==0 + containsKey() check'],
    tags: ['HashMap', 'NullHandling', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HMI-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Performance scenario: Your application stores millions of records in a `HashMap`, and many keys generate the same hash code. How does this affect performance? How does Java 8 improve collision handling using linked lists and balanced trees?',
    hint: 'Java 7 degraded to **`O(n)`** (HashDoS vulnerability!); Java 8 upgrades colliding buckets (≥ 8 nodes & capacity ≥ 64) to a **Red-Black Tree (`O(log n)`)** — *plus* explain why you must still fix a broken `hashCode()`!',
    mentalModel:
      'If millions of keys collide into just a handful of buckets, `HashMap` loses its `O(1)` superpower! In **Java 7**, a colliding bucket stayed a singly-linked list forever, degrading `get()`/`put()` to **`O(n)`** — scanning 1,000,000 nodes per lookup (this was even exploited as a **HashDoS attack** against web servers!). **Java 8** solved the worst-case cliff by converting any bucket with **≥ 8 nodes AND table capacity ≥ 64** into a **balanced Red-Black Tree (`TreeNode`)**, slashing worst-case lookup from `O(n)` (1,000,000 steps) down to **`O(log₂ n)`** (**~20 steps** for 1M colliding keys!). Even better, if removals shrink the bucket back to **6 nodes**, it untreeifies back to a lightweight list. Still, **`O(log n)` + tree-node memory is much slower than `O(1)`** — so the *real* fix is always a **well-distributed `hashCode()`** (and pre-sizing capacity!).',
    answerMarkdown: [
      '- **Impact on Java 7:** Degraded to **`O(n)`** linear scan per lookup (vulnerable to **HashDoS**).',
      '- **Java 8+ fix (Linked List → Red-Black Tree):**',
      '  - Starts as a **linked list** (low overhead for small buckets — Poisson probability of ≥ 8 collisions with good hash is `< 1 in 10⁷`!).',
      '  - Converts to a **Red-Black Tree** when **bucket size ≥ 8 AND capacity ≥ 64** → **`O(log n)`** (~20 comparisons for 1M keys instead of 1M!).',
      '  - Untreeifies back to linked list at **6** nodes.',
      '- **Real engineering fix:** Fix the key’s `hashCode()` distribution (e.g., `Objects.hash(...)` / `record`), and pre-size via `HashMap.newHashMap(expected)`!',
    ].join('\n'),
    codeSnippet: `// Comparing lookup cost for 1,000,000 colliding keys in a SINGLE bucket:
//   - Java 7 (linked list):      up to 1,000,000 steps per get() -> O(n) (HashDoS risk!)
//   - Java 8+ (Red-Black Tree):  at most ~20 steps per get()     -> O(log n) (log2(1M) ≈ 20)
//   - Well-distributed hashCode: ~1 step per get()               -> O(1) (FASTEST!)

// Why the tree is only built at >= 8 colliding nodes (and capacity >= 64):
//   - With a healthy hashCode(), 8+ collisions in one bucket happens < 1 in 10,000,000!
//   - TreeNode uses ~2x more memory than Node, so small buckets stay lightweight linked lists.

// Best real-world defense: well-mixed immutable key + pre-sized HashMap:
record OrderKey(String tenantId, long orderId) {} // Good hash distribution automatically!
Map<OrderKey, Order> cache = HashMap.newHashMap(1_000_000);`,
    rubric: ['Contrasts Java 7 O(n)/HashDoS vs Java 8 O(log n) Red-Black Tree', 'Cites 8, 64, 6 constants + fix hashCode()'],
    tags: ['HashMap', 'Performance', 'Collisions', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-HMI-011',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'If you construct `new HashMap<>(10)` (initial capacity `10`), what actual bucket array length does `HashMap` allocate on the first `put()`?',
    hint: 'OpenJDK rounds any requested capacity **up to the next power of 2** via `tableSizeFor()`!',
    mentalModel:
      'Because `(n - 1) & hash` *requires* a power-of-2 table size, `HashMap` passes your `10` through `tableSizeFor(10)` — rounding **up to the next power of 2**, which is **`16`**! (And note: `new HashMap<>(10)` doesn’t even allocate the array until the first `put()` — storing `16` temporarily in `this.threshold`!)',
    answerMarkdown: '`tableSizeFor(10)` rounds up to **`16`** (smallest power of 2 ≥ 10). Similarly, `new HashMap<>(17)` allocates **`32`**, and `new HashMap<>(16)` allocates **`16`**.',
    codeSnippet: `// HashMap ALWAYS rounds initialCapacity UP to the next power of 2 via tableSizeFor(cap):
//   new HashMap<>(10) -> allocates table[16], threshold = 12 (16 * 0.75)
//   new HashMap<>(16) -> allocates table[16], threshold = 12
//   new HashMap<>(17) -> allocates table[32], threshold = 24
//   new HashMap<>(32) -> allocates table[32], threshold = 24
//
// Why? Because (table.length - 1) & hash ONLY works as a uniform modulo
// when table.length is a power of 2 (all lower bits are 1s: 15=0b1111, 31=0b11111)!
//
// Lazy allocation note:
//   The array isn't even created inside new HashMap<>(10) — it's allocated
//   on the VERY FIRST put() call (saves RAM if the map stays empty)!`,
    options: [
      { id: 'A', text: '`10`' },
      { id: 'B', text: '`12`' },
      { id: 'C', text: '`16`' },
      { id: 'D', text: '`32`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows tableSizeFor() rounds up to power of 2'],
    tags: ['HashMap', 'MCQ', 'Internals', 'Trap'],
  }),
  q({
    questionId: 'CJ-HMI-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'With default capacity `16` and load factor `0.75`, inserting which **distinct** entry count triggers the **first `HashMap` resize** (16 → 32)?',
    hint: '`threshold = 16 × 0.75 = 12` — OpenJDK checks `if (++size > threshold) resize();` (strictly greater than `>`)!',
    mentalModel:
      'Watch the strict **`>`** check! `threshold = 16 × 0.75 = 12`. The 12th entry leaves `size == 12`, and `12 > 12` is **`false`** — so **no resize** happens yet. Inserting the **13th unique entry** makes `size == 13 > 12`, which triggers `resize()` (`16 → 32`, new `threshold = 24`)!',
    answerMarkdown: 'The **13th unique entry** triggers resizing because `threshold = 16 × 0.75 = 12` and OpenJDK checks `if (++size > threshold)`.',
    codeSnippet: `// Default capacity = 16, loadFactor = 0.75
// threshold = (int)(16 * 0.75f) = 12
//
// Trace insertions 1 through 13:
//   put #1  .. #11 -> size = 1..11 -> no resize
//   put #12        -> size = 12    -> (12 > 12) is FALSE -> STILL capacity 16!
//   put #13        -> size = 13    -> (13 > 12) is TRUE  -> resize() fires!
//                                     New capacity = 32, new threshold = 24!
//
// Note: Updating an EXISTING key does NOT increment size and does NOT trigger resize!`,
    options: [
      { id: 'A', text: '11th entry' },
      { id: 'B', text: '12th entry' },
      { id: 'C', text: '13th entry' },
      { id: 'D', text: '16th entry' },
    ],
    correctAnswers: ['C'],
    rubric: ['Applies ++size > threshold (13th triggers resize)'],
    tags: ['HashMap', 'MCQ', 'Resizing', 'Trap'],
  }),
  q({
    questionId: 'CJ-HMI-013',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'When a bucket in a Java 8+ `HashMap` is **treeified** (Red-Black Tree) and deletions reduce its node count, at what count does it convert **back to a linked list**?',
    hint: 'It does **NOT** untreeify at `7` — OpenJDK leaves a gap to prevent thrashing on insert/remove at the boundary!',
    mentalModel:
      'Think of **hysteresis** (like a thermostat)! If `HashMap` converted to a tree at `8` and back to a list at `7`, alternating `put()` / `remove()` right at the boundary would rebuild the tree over and over! So OpenJDK sets **`TREEIFY_THRESHOLD = 8`** and **`UNTREEIFY_THRESHOLD = 6`**.',
    answerMarkdown: '`UNTREEIFY_THRESHOLD = 6`. The gap between `8` and `6` prevents repeated tree↔list conversion thrashing.',
    codeSnippet: `// Inside OpenJDK HashMap:
static final int TREEIFY_THRESHOLD    = 8;  // Bucket grows to 8+  -> Red-Black Tree
static final int UNTREEIFY_THRESHOLD  = 6;  // Bucket shrinks to 6 -> Linked List
static final int MIN_TREEIFY_CAPACITY = 64; // Resize table instead if length < 64

// Why NOT untreeify at 7?
//   Suppose a bucket sits right at the boundary:
//     add 8th -> treeify -> remove 8th -> untreeify -> add 8th -> treeify!
//   That rapid flip-flopping (thrashing) wastes CPU rebuilding the tree repeatedly.
//   The gap between 8 and 6 (hysteresis) keeps the structure stable!`,
    options: [
      { id: 'A', text: '`8`' },
      { id: 'B', text: '`7`' },
      { id: 'C', text: '`6`' },
      { id: 'D', text: '`4`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows UNTREEIFY_THRESHOLD = 6 and hysteresis purpose'],
    tags: ['HashMap', 'MCQ', 'Internals', 'Trap'],
  }),
  q({
    questionId: 'CJ-HMI-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why did Java 8 replace Java 7’s **head-insertion** with **tail-insertion** for colliding linked lists in `HashMap`?',
    hint: 'Think about what happened to `a.next -> b.next -> a` when two threads resized a Java 7 `HashMap` simultaneously!',
    mentalModel:
      'In Java 7, resizing reversed every colliding bucket list because of head insertion. Under concurrent writes (unsynchronized `HashMap`), two threads reversing the same list created a **circular linked list (`A → B → A`)**, sending future `get()` calls into an **infinite loop at 100% CPU**! Java 8 switched to **tail insertion** (preserving node order with `loHead`/`loTail` and `hiHead`/`hiTail` pointers) — eliminating the resize cycle bug (*though `HashMap` is still NOT thread-safe — always use `ConcurrentHashMap` for concurrency!*).',
    answerMarkdown: 'Tail insertion preserves list order during resize and prevents Java 7’s notorious **circular linked list / infinite loop** bug (note: `HashMap` is still *not* thread-safe for concurrent writes).',
    codeSnippet: `// Java 7 BUG (head insertion reversed list order during resize):
//   Before resize: A -> B -> null
//   2 threads resize concurrently on unsynchronized HashMap:
//   Thread 1 & 2 rewire pointers -> A -> B -> A  (CIRCULAR LOOP!)
//   Next get("missing") spins at 100% CPU FOREVER!
//
// Java 8+ FIX (tail insertion preserves exact order using 2 split lists):
//   loHead -> loTail  (entries where (e.hash & oldCap) == 0 -> stay at index j)
//   hiHead -> hiTail  (entries where (e.hash & oldCap) != 0 -> move to index j + oldCap)
//   Zero reversal -> circular loop eliminated!
//   (Still NOT thread-safe though — always use ConcurrentHashMap for concurrent writes!)`,
    options: [
      { id: 'A', text: 'To make `HashMap` fully thread-safe without locks' },
      { id: 'B', text: 'To preserve order during resize and avoid Java 7’s circular-list infinite loop' },
      { id: 'C', text: 'To allow multiple `null` keys' },
      { id: 'D', text: 'To eliminate the need for `equals()`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands Java 7 head-insert reversal & infinite loop vs Java 8 tail-insert'],
    tags: ['HashMap', 'MCQ', 'Internals', 'Concurrency'],
  }),
];
