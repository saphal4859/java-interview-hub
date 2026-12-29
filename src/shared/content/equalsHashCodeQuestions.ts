import type { Question } from '../types.js';

const TS = '2026-12-29T06:05:00.000Z';
const BATCH = 'CJ-EHC-24';
const CONCEPT = 'core-java.java-fundamentals.equals-and-hashcode';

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
    groupName: 'Java fundamentals',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['EqualsHashCode'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const EQUALS_HASHCODE_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-EHC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `==` and `equals()` in Java?',
    hint: 'Compare primitive values & object references (`==`) vs logical/business content equality (`equals()`).',
    mentalModel:
      'If an interviewer asks me this, I’d explain that **`==`** is an operator that checks whether two variables hold the exact same value — so for primitives like `int` it compares numbers, while for objects it compares **memory references** (do both variables point to the exact same object on the Heap?). **`equals()`** is a method inherited from `Object` whose purpose is to compare **logical content** — two separate `Employee` objects with the same `id` can return `false` with `==` and `true` with `equals()`, *as long as you override `equals()`*. By default, `Object.equals()` literally just runs `return this == obj;` until a class overrides it (like `String`, `Integer`, or your own domain classes).',
    answerMarkdown: [
      '| Aspect | `==` Operator | `equals()` Method |',
      '| :--- | :--- | :--- |',
      '| Type | Language operator | Method on `java.lang.Object` |',
      '| Primitives | Compares actual values (`5 == 5`) | Not allowed on primitives |',
      '| Objects | Compares **reference identity** (same Heap address?) | Compares **logical content** (if overridden) |',
      '| Null safety | Safe (`null == x` is fine) | `a.equals(b)` throws NPE if `a` is `null` (use `Objects.equals(a, b)`) |',
      '| Can be overridden? | No | Yes |',
    ].join('\n'),
    codeSnippet: `// WITHOUT overriding equals() (inherits Object.equals -> just runs 'this == obj'):
User u1 = new User("U1");
User u2 = new User("U1"); // Different 'new' -> different Heap memory address!

System.out.println("u1 == u2:          " + (u1 == u2));          // false (different addresses!)
System.out.println("u1.equals(u2):     " + u1.equals(u2));       // false (still using '=='!)

// WITH equals() overridden to compare the 'id' field:
System.out.println("u1.equals(u2):     " + u1.equals(u2));       // true (same logical ID!)
System.out.println("u1 == u2:          " + (u1 == u2));          // STILL false (2 Heap objects)

// Null-safe comparison (prevents NullPointerException if u1 is null):
User maybeNull = null;
// maybeNull.equals(u2);                                         // CRASH: NullPointerException!
System.out.println("Objects.equals():  " + Objects.equals(maybeNull, u2)); // false (SAFE!)`,
    rubric: ['Separates reference identity (==) vs logical equality (equals())', 'Mentions default Object.equals() uses == and null-safe Objects.equals()'],
    tags: ['EqualsHashCode', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-EHC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `equals()` and `hashCode()` methods?',
    hint: 'Frame `hashCode()` as the fast bucket selector and `equals()` as the exact equality verifier.',
    mentalModel:
      'Think of a library or a `HashMap` as rows of numbered shelves. **`hashCode()`** returns an `int` that tells Java *which shelf (bucket)* to look on immediately in `O(1)` time without scanning the entire collection. **`equals()`** returns a `boolean` that confirms *whether two objects are truly logically equal* once you’re looking at the candidate entries on that shelf. You need both because `hashCode()` is fast but can collide (different objects landing in the same bucket), whereas `equals()` is exact but slow if you had to compare every object in the whole map.',
    answerMarkdown: [
      '- **`hashCode()`:** Returns `int`. Used by hash-based collections (`HashMap`, `HashSet`, `LinkedHashMap`, `ConcurrentHashMap`) to pick the bucket index fast.',
      '- **`equals(Object)`:** Returns `boolean`. Verifies exact logical equality between two objects.',
      '- **Why not only `equals()`?** Finding a key among 1,000,000 entries would require scanning all 1,000,000 (`O(n)`) instead of jumping straight to 1 bucket (`O(1)`).',
    ].join('\n'),
    codeSnippet: `// Step 1: hashCode() picks WHICH shelf (bucket) to check in O(1) time!
int rawHash = key.hashCode();
int spreadHash = rawHash ^ (rawHash >>> 16);             // Mix upper & lower bits
int bucketIndex = (table.length - 1) & spreadHash;       // Jump straight to 1 bucket!

// Step 2: equals() confirms an EXACT match among the few items inside that bucket:
for (Node<K, V> entry = table[bucketIndex]; entry != null; entry = entry.next) {
    // Cheap int compare (hash) and reference compare (==) run BEFORE calling equals()!
    if (entry.hash == spreadHash &&
       (entry.key == key || key.equals(entry.key))) {
        return entry.value; // Found exact logical match!
    }
}
return null; // Not found in that bucket`,
    rubric: ['Explains return types (boolean vs int)', 'Explains fast bucket lookup vs exact equality check'],
    tags: ['EqualsHashCode', 'HashMap'],
  }),
  q({
    questionId: 'CJ-EHC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the contract between `equals()` and `hashCode()` in Java?',
    hint: 'State the 3 exact contract clauses — and emphasize that the reverse direction is NOT required!',
    mentalModel:
      'The `equals()`–`hashCode()` contract has three rules, and the first one is the big one every interviewer checks: **if `a.equals(b)` is `true`, then `a.hashCode()` MUST equal `b.hashCode()`**. Second, calling `hashCode()` multiple times on the same unchanged object must consistently return the same integer during a single execution. Third — and this is the reverse direction people sometimes get wrong — if two objects have the **same** `hashCode()`, they do **not** have to be equal! That’s simply a hash collision, which Java handles gracefully inside the bucket.',
    answerMarkdown: [
      '1. **Consistency:** Multiple calls to `obj.hashCode()` return the same value as long as fields used in `equals()` haven’t changed.',
      '2. **Equal ⇒ Same hash:** `a.equals(b) == true` **implies** `a.hashCode() == b.hashCode()`.',
      '3. **Same hash ⇏ Equal:** Two unequal objects *may* share the same hash code (a collision) — though spreading hash codes well keeps collections `O(1)`.',
    ].join('\n'),
    codeSnippet: `// RULE 1 (Consistency): Calling hashCode() twice on an unchanged object MUST match
Employee e = new Employee("E1");
int h1 = e.hashCode();
int h2 = e.hashCode();
System.out.println("Consistent? " + (h1 == h2)); // true

// RULE 2 (Equal -> Same hashCode): MANDATORY for HashMap/HashSet to work!
Employee a = new Employee("E1");
Employee b = new Employee("E1");
if (a.equals(b)) {
    // If this were false, HashMap.get(b) would look in the wrong bucket!
    System.out.println("Same hash? " + (a.hashCode() == b.hashCode())); // MUST be true!
}

// RULE 3 (Same hashCode -> Equal?): NOT required! Collisions are totally legal:
String s1 = "FB";
String s2 = "Ea";
System.out.println("FB.hash == Ea.hash: " + (s1.hashCode() == s2.hashCode())); // true (2236)
System.out.println("FB.equals(Ea):      " + s1.equals(s2));                    // false!`,
    rubric: ['States equal => same hashCode', 'States same hashCode does NOT imply equal', 'Mentions consistency'],
    tags: ['EqualsHashCode', 'Contract'],
  }),
  q({
    questionId: 'CJ-EHC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should we override both `equals()` and `hashCode()` together?',
    hint: 'Connect directly to how `HashMap`/`HashSet` silently break if they disagree on logical equality.',
    mentalModel:
      'Because hash-based collections like `HashMap`, `HashSet`, and `LinkedHashSet` rely on *both* methods agreeing with each other. If you override `equals()` to say two `Employee` objects with the same `id` are equal, but forget to override `hashCode()`, they inherit different default hash codes from `Object` — so `HashMap` puts them in different buckets and fails to find them, and `HashSet` happily accepts duplicates! Always override them together using the **exact same set of fields** (or use a Java `record`, which generates both accurately).',
    answerMarkdown: [
      '- **Golden rule:** Every field used in `equals()` should participate in `hashCode()` (and never include a field in `hashCode()` that isn’t in `equals()` if it can differ between equal objects).',
      '- **Modern shortcut:** Java 16+ **`record`** generates matching `equals()`, `hashCode()`, and `toString()` automatically.',
    ].join('\n'),
    codeSnippet: `// WITHOUT overriding hashCode() (only equals() overridden -> BROKEN!):
class BadEmployee {
    final String id;
    BadEmployee(String id) { this.id = id; }
    @Override public boolean equals(Object o) {
        return o instanceof BadEmployee e && Objects.equals(id, e.id);
    }
    // Forgot hashCode() -> inherits different default numbers from Object!
}
Set<BadEmployee> brokenSet = new HashSet<>();
brokenSet.add(new BadEmployee("E1")); // hash #1 -> bucket 4
brokenSet.add(new BadEmployee("E1")); // hash #2 -> bucket 9 (never compared to bucket 4!)
System.out.println("Broken HashSet size: " + brokenSet.size()); // 2 (DUPLICATE BUG!)

// WITH BOTH overridden (or simply use a Java 16+ record!):
record GoodEmployee(String id) {} // Auto-generates matching equals() & hashCode()!
Set<GoodEmployee> fixedSet = new HashSet<>();
fixedSet.add(new GoodEmployee("E1"));
fixedSet.add(new GoodEmployee("E1")); // Same hash -> same bucket -> equals() is true -> ignored!
System.out.println("Fixed HashSet size:  " + fixedSet.size());  // 1 (CORRECT!)`,
    rubric: ['Explains HashMap/HashSet rely on both agreeing', 'Notes using the exact same fields (or Java record)'],
    tags: ['EqualsHashCode', 'HashSet', 'HashMap'],
  }),
  q({
    questionId: 'CJ-EHC-005',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if two objects are equal according to `equals()` but have different hash codes?',
    hint: 'Trace `map.put(a, val)` followed by `map.get(b)` when `a.equals(b)` is `true` but `a.hashCode() != b.hashCode()`.',
    mentalModel:
      'The `equals()`–`hashCode()` contract is broken, and hash-based collections stop working reliably — usually failing silently with **no exception**! When you put `a` into a `HashMap`, it lands in bucket `hash(a)`. When you call `map.get(b)` (where `a.equals(b)` is `true`), `HashMap` hashes `b`, jumps to a *different* bucket, never even calls `equals()` against `a`, and returns **`null`**! And in a `HashSet`, adding both `a` and `b` stores **both duplicates** even though they’re logically equal.',
    answerMarkdown: 'That’s why this bug is so nasty in production: **it compiles cleanly and throws zero exceptions** — it just silently misses cache lookups and allows duplicate entries.',
    codeSnippet: `// Imagine a broken Employee class where:
//   a.equals(b) == true,  BUT  a.hashCode() != b.hashCode()
Map<Employee, String> map = new HashMap<>();

Employee a = new Employee("E1"); // hash = 111 -> stored in bucket 15
Employee b = new Employee("E1"); // hash = 222 -> looks in bucket 6!

map.put(a, "Alice");
// HashMap hashes b (222), jumps to bucket 6 (EMPTY!), never checks bucket 15!
System.out.println("map.get(b): " + map.get(b)); // null! (Silent lookup failure!)

// And HashSet happily stores BOTH duplicates:
Set<Employee> set = new HashSet<>();
set.add(a); // bucket 15
set.add(b); // bucket 6
System.out.println("set.size(): " + set.size()); // 2! (Silent duplicate!)`,
    options: [
      { id: 'A', text: 'Java throws a HashContractViolationException at runtime' },
      { id: 'B', text: 'HashMap.get(b) can return null and HashSet can store duplicates silently' },
      { id: 'C', text: 'HashMap automatically scans all buckets so everything still works' },
      { id: 'D', text: 'Compilation error in javac' },
    ],
    correctAnswers: ['B'],
    rubric: ['States silent wrong-bucket lookup (returns null) & HashSet duplicates'],
    tags: ['EqualsHashCode', 'Contract', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EHC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can two different objects have the same hash code? Explain hash collisions.',
    hint: 'Pigeonhole principle (32-bit `int` vs infinite objects) + Java 8 linked list → Red-Black Tree.',
    mentalModel:
      'Yes, absolutely — that’s called a **hash collision**, and it’s mathematically guaranteed to happen! Why? Because `hashCode()` returns a 32-bit `int` (~4.2 billion possible values), while you can create way more distinct objects than that (like strings of arbitrary length). And even for small maps, `bucket = (n - 1) & hash` maps all 4.2 billion hash codes onto just 16 or 32 buckets. In Java 8+, `HashMap` handles collisions cleanly by chaining colliding entries in a **linked list** inside that bucket — and once a bucket reaches **8 entries AND table capacity ≥ 64**, converting that list into a **Red-Black Tree** so lookups stay `O(log n)` instead of degrading to `O(n)`.',
    answerMarkdown: [
      '- **Why collisions happen:** Mapping an infinite key space into a 32-bit `int` (and then into `table.length` buckets).',
      '- **How Java 8 `HashMap` resolves collisions:** Separate chaining inside each bucket — linked list initially, upgraded to a **balanced Red-Black Tree** at `TREEIFY_THRESHOLD = 8` & `MIN_TREEIFY_CAPACITY = 64` (untreeifies back at `6`).',
      '- **Classic example:** `"FB"` and `"Ea"` have the **exact same `String.hashCode()`** (`2236`)!',
    ].join('\n'),
    codeSnippet: `// Famous real Java collision pair: "FB" and "Ea" produce the EXACT same hash!
System.out.println("FB hashCode: " + "FB".hashCode()); // 2236
System.out.println("Ea hashCode: " + "Ea".hashCode()); // 2236 (same!)
System.out.println("Are equal?:  " + "FB".equals("Ea")); // false

// HashMap handles this safely by chaining both inside the SAME bucket:
Map<String, String> map = new HashMap<>();
map.put("FB", "first value");  // Placed in bucket for hash 2236
map.put("Ea", "second value"); // Same bucket -> equals("FB") is false -> chained next to "FB"!

System.out.println("size: " + map.size());        // 2 (NO overwrite, NO data loss!)
System.out.println("FB -> " + map.get("FB"));     // first value
System.out.println("Ea -> " + map.get("Ea"));     // second value

// At >= 8 colliding entries (and table capacity >= 64), Java 8 converts
// that bucket's linked list into a Red-Black Tree for O(log n) lookup!`,
    rubric: ['Confirms Yes (pigeonhole principle)', 'Explains Java 8 linked list -> Red-Black tree (8 & 64)'],
    tags: ['EqualsHashCode', 'HashMap', 'Collisions'],
  }),
  q({
    questionId: 'CJ-EHC-007',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if we override `hashCode()` but do NOT override `equals()`?',
    hint: 'Same bucket, then `Object.equals()` runs `==`!',
    mentalModel:
      'Both logically equal objects will land in the **exact same bucket** because their `hashCode()` matches — but once inside that bucket, `HashMap` calls `equals()` to confirm the match. Since you didn’t override `equals()`, it falls back to `Object.equals()` (which is just `==`, comparing memory addresses), returns `false` for two different instances, and treats them as completely distinct keys! So `map.get(new Employee("E1"))` still returns `null` and `HashSet` still inserts duplicates.',
    answerMarkdown: 'Overriding `hashCode()` alone fixes *which bucket* Java checks — without `equals()`, it still can’t recognize two separate instances as the same logical key.',
    codeSnippet: `// hashCode() IS overridden, BUT equals() is NOT overridden:
class HalfBroken {
    final String id;
    HalfBroken(String id) { this.id = id; }
    @Override public int hashCode() { return Objects.hash(id); } // Same bucket!
    // Forgot equals() -> inherits Object.equals (just 'this == obj')!
}

HalfBroken e1 = new HalfBroken("E1"); // Heap address 0x100
HalfBroken e2 = new HalfBroken("E1"); // Heap address 0x200

Map<HalfBroken, String> map = new HashMap<>();
map.put(e1, "Alice"); // Bucket 5 -> stores e1

// Step 1: e2 hashes to Bucket 5 (MATCH!).
// Step 2: HashMap checks Object.equals -> e1 == e2 -> 0x100 == 0x200 -> FALSE!
System.out.println("map.get(e2): " + map.get(e2)); // null! (Silent miss!)
System.out.println("map.get(e1): " + map.get(e1)); // "Alice" (only works for exact same ref!)`,
    options: [
      { id: 'A', text: 'map.get(e2) returns "Alice" normally' },
      { id: 'B', text: 'Both hit the same bucket, then Object.equals() (==) returns false — so lookup returns null & Set stores duplicates' },
      { id: 'C', text: 'The second entry overwrites the first' },
      { id: 'D', text: 'Compilation error' },
    ],
    correctAnswers: ['B'],
    rubric: ['Traces same bucket -> fallback Object.equals (==) -> false'],
    tags: ['EqualsHashCode', 'HashMap', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EHC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if we override `equals()` but do NOT override `hashCode()`?',
    hint: 'Different default hash codes → different buckets → `equals()` is never even reached!',
    mentalModel:
      'Two logically equal objects inherit `Object.hashCode()`, which typically returns different integers for distinct objects. So when you insert `e1` into a `HashSet` or `HashMap` and then check `contains(e2)` or `get(e2)`, Java hashes `e2`, jumps straight to a **completely different bucket**, and **never even calls your overridden `equals()` method**! The result: `HashSet` silently allows duplicates, and `HashMap.get(e2)` returns `null`.',
    answerMarkdown: [
      '- Notice `e1.equals(e2)` works fine when called *directly* (or inside `ArrayList.contains()`), because `ArrayList` doesn’t use `hashCode()`.',
      '- The moment you move to `HashMap` / `HashSet`, **lookup and deduplication break silently**.',
    ].join('\n'),
    codeSnippet: `// equals() IS overridden, BUT hashCode() is NOT overridden:
class EqualsOnly {
    final String id;
    EqualsOnly(String id) { this.id = id; }
    @Override public boolean equals(Object o) {
        return o instanceof EqualsOnly e && Objects.equals(id, e.id);
    }
    // Forgot hashCode() -> e1 and e2 get DIFFERENT default hashes!
}

EqualsOnly e1 = new EqualsOnly("E1");
EqualsOnly e2 = new EqualsOnly("E1");

// ArrayList does NOT use hashCode() -> scans linearly with equals() -> WORKS!
List<EqualsOnly> list = List.of(e1);
System.out.println("ArrayList.contains(e2): " + list.contains(e2)); // true!

// HashSet DOES use hashCode() -> jumps to WRONG bucket -> equals() NEVER called!
Set<EqualsOnly> set = new HashSet<>();
set.add(e1);
System.out.println("HashSet.contains(e2):   " + set.contains(e2));  // FALSE! (BUG!)`,
    rubric: ['Explains different buckets mean equals() is never called', 'Contrasts ArrayList vs HashSet behavior'],
    tags: ['EqualsHashCode', 'HashSet', 'HashMap'],
  }),
  q({
    questionId: 'CJ-EHC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does a `HashMap` use `hashCode()` and `equals()` internally during `put()` and `get()`?',
    hint: 'Trace all 5 steps: hash spread → bucket index → `null` key shortcut → `==`/`.equals()` check → insert/overwrite or treeify.',
    mentalModel:
      'Let me walk through `map.put(key, value)` step by step. First, `HashMap` computes `hash = (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16)` to spread upper bits into lower bits and reduce collisions. Second, it picks the bucket index with `(table.length - 1) & hash`. Third, if the bucket is empty, it inserts a new node right away. Fourth, if entries already exist in that bucket, it walks the linked list (or Red-Black Tree) comparing `node.hash == hash && (node.key == key || key.equals(node.key))`: notice how it checks the cheap integer `hash` and `==` **before** calling `.equals()`! If it finds a match, it overwrites the value; otherwise it appends a new node and treeifies if the bucket hits `8` (and table capacity is `≥ 64`). `get(key)` runs the exact same hash → index → walk → `equals()` flow.',
    answerMarkdown: [
      '- **`null` key shortcut:** Always hashes to `0` and lives in bucket `0` (maximum 1 `null` key).',
      '- **Short-circuit optimization:** Checks `node.hash == hash && (node.key == key || key.equals(node.key))` — skips expensive `.equals()` calls whenever hashes differ or references match!',
      '- **Resize:** When `size > capacity * 0.75`, table capacity doubles and entries re-distribute into new buckets.',
    ].join('\n'),
    codeSnippet: `// Step-by-step lookup flow inside HashMap.get(key):
// 1. Compute spread hash (null key ALWAYS returns 0 -> bucket 0):
int hash = (key == null) ? 0 : (key.hashCode() ^ (key.hashCode() >>> 16));

// 2. Map 32-bit hash into a valid array index [0 .. table.length - 1]:
int idx = (table.length - 1) & hash;

// 3. Walk the linked list (or Red-Black Tree) at table[idx]:
for (Node<K, V> e = table[idx]; e != null; e = e.next) {
    // 4. Short-circuit optimization:
    //    - Check cached int hash FIRST (super fast)
    //    - Check '==' reference identity SECOND (avoids calling equals() on same object!)
    //    - Call equals() ONLY as the final confirmation!
    if (e.hash == hash && (e.key == key || (key != null && key.equals(e.key)))) {
        return e.value; // Match found!
    }
}
return null; // Key not present in map`,
    rubric: ['Traces hash spreading + (n-1)&hash', 'Explains short-circuit == before equals()', 'Mentions overwrite vs append/treeify'],
    tags: ['EqualsHashCode', 'HashMap', 'Internals'],
  }),
  q({
    questionId: 'CJ-EHC-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does a `HashSet` identify duplicate objects?',
    hint: 'Reveal the secret: `HashSet` is literally a thin wrapper around a `HashMap`!',
    mentalModel:
      'Under the hood, a **`HashSet` is literally backed by a `HashMap<E, Object>`**! When you call `set.add(element)`, `HashSet` actually runs `map.put(element, PRESENT)` where `PRESENT` is a shared dummy `Object` constant. So duplicate detection works identically to `HashMap` keys: it computes `element.hashCode()` to find the bucket, checks existing keys in that bucket with `==` and `equals()`, and if a match already exists, `map.put()` returns the old `PRESENT` value and `set.add()` returns **`false`** without inserting a duplicate.',
    answerMarkdown: [
      '- `HashSet` stores every element as a **key** inside its internal `HashMap`.',
      '- `set.add(x)` returns `true` if `x` was newly inserted, `false` if a duplicate already existed (note: the **original** equal object stays in the set; it isn’t replaced!).',
    ].join('\n'),
    codeSnippet: `// How JDK's HashSet actually works under the hood (simplified):
public class HashSet<E> {
    private transient HashMap<E, Object> map = new HashMap<>();
    // Every element maps to this SINGLE shared dummy constant (saves memory!):
    private static final Object PRESENT = new Object();

    public boolean add(E e) {
        // map.put() returns null if key is NEW, or old value (PRESENT) if DUPLICATE!
        return map.put(e, PRESENT) == null;
    }

    public boolean remove(Object o) {
        return map.remove(o) == PRESENT;
    }

    public boolean contains(Object o) {
        return map.containsKey(o);
    }
}
// Usage trace:
// set.add("Java") -> map.put("Java", PRESENT) returns null    -> add() returns true
// set.add("Java") -> map.put("Java", PRESENT) returns PRESENT -> add() returns false (ignored!)`,
    rubric: ['States HashSet is backed by HashMap + dummy PRESENT value', 'Explains hashCode + equals duplicate check'],
    tags: ['EqualsHashCode', 'HashSet', 'Internals'],
  }),
  q({
    questionId: 'CJ-EHC-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the default implementation of `equals()` and `hashCode()` in the `Object` class?',
    hint: 'Address `this == obj` and JVM-generated native `hashCode()`.',
    mentalModel:
      'In `java.lang.Object`, the default **`equals(Object obj)`** simply compares memory references: `return (this == obj);` — so two separate instances are never considered equal unless you override it. The default **`hashCode()`** is a `native` method implemented by the JVM (HotSpot uses a fast pseudo-random value or identity hash stored inside the object header on first call — **not** strictly the raw memory address, because Garbage Collection moves objects around the Heap!).',
    answerMarkdown: [
      '- **`Object.equals(Object obj)`:** `return (this == obj);`',
      '- **`Object.hashCode()`:** `public native int hashCode();` — generated once per object and cached in the **object header mark word** so it stays consistent even when GC relocates the object in memory.',
      '- **Bonus fact:** You can still read an object’s original identity hash code even after overriding `hashCode()` via `System.identityHashCode(obj)`.',
    ].join('\n'),
    codeSnippet: `// Inside java.lang.Object:
public boolean equals(Object obj) {
    return (this == obj); // Default: ONLY true if exact same object in memory!
}
public native int hashCode(); // Implemented in C++ inside JVM; cached in object header!

// Even if a class overrides hashCode() to return a constant:
String s1 = new String("hello");
String s2 = new String("hello");
System.out.println("s1.hashCode() == s2.hashCode(): " + (s1.hashCode() == s2.hashCode())); // true

// You can still inspect each object's original JVM identity hash:
System.out.println("s1 identityHash: " + System.identityHashCode(s1)); // e.g. 1595428806
System.out.println("s2 identityHash: " + System.identityHashCode(s2)); // e.g. 1072408673 (different!)`,
    rubric: ['States equals uses ==', 'Explains hashCode is native & NOT raw moving memory address'],
    tags: ['EqualsHashCode', 'Object', 'JVM'],
  }),
  q({
    questionId: 'CJ-EHC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the 5 contract rules that must be followed while overriding `equals()`?',
    hint: 'Reflexive, Symmetric, Transitive, Consistent, and Non-nullity!',
    mentalModel:
      'Java’s `Object.equals()` Javadoc specifies five strict mathematical rules so collections and sorting never behave unpredictably: **reflexive** (`x.equals(x)` is always `true`), **symmetric** (`x.equals(y)` matches `y.equals(x)`), **transitive** (if `x == y` and `y == z`, then `x == z`), **consistent** (repeated calls return the same answer if nothing changed), and **non-nullity** (`x.equals(null)` must return `false`, never throw `NullPointerException`). Plus, always use the exact parameter type `Object` so you **override** rather than accidentally **overload**!',
    answerMarkdown: [
      '1. **Reflexive:** `x.equals(x)` is always `true`.',
      '2. **Symmetric:** `x.equals(y)` ⇔ `y.equals(x)`.',
      '3. **Transitive:** `x.equals(y)` and `y.equals(z)` ⇒ `x.equals(z)`.',
      '4. **Consistent:** Repeated calls return the same result while fields don’t change.',
      '5. **Non-nullity:** `x.equals(null)` must return `false` (handled cleanly by `if (!(o instanceof Foo other)) return false;`).',
    ].join('\n'),
    codeSnippet: `@Override
public boolean equals(Object o) { // MUST accept Object, NOT Employee!
    // 1. Fast path & Reflexive: comparing an object to itself is ALWAYS true
    if (this == o) return true;

    // 2. Non-nullity & exact-class symmetry: x.equals(null) MUST return false
    if (o == null || getClass() != o.getClass()) return false;

    // 3. Cast & compare logical identity fields null-safely
    Employee other = (Employee) o;
    return Objects.equals(this.id, other.id)
        && Objects.equals(this.email, other.email);
}
// Notice: always pair with hashCode() using the EXACT same fields (id, email):
@Override
public int hashCode() {
    return Objects.hash(id, email);
}`,
    rubric: ['Names all 5 rules accurately', 'Notes parameter must be Object (with @Override)'],
    tags: ['EqualsHashCode', 'Contract'],
  }),
  q({
    questionId: 'CJ-EHC-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Employee comparison scenario: Two `Employee` objects have the same `id` and `name` but different memory references. How do you make Java consider them equal?',
    hint: 'Override BOTH `equals(Object)` and `hashCode()` using the exact same fields (or use a Java `record`).',
    mentalModel:
      'I’d override **both `equals(Object)` and `hashCode()`** in `Employee` using the exact same business identity fields (`id` and `name`, via `Objects.equals()` and `Objects.hash()`). That way, not only does `e1.equals(e2)` return `true`, but `HashSet`, `HashMap`, and `List.contains()` all treat them as the same employee consistently. And if `Employee` is an immutable data carrier on Java 16+, declaring it as a `record` handles both methods cleanly with zero boilerplate.',
    answerMarkdown: ['Always annotate with `@Override` so the compiler immediately catches typos like writing `equals(Employee e)` instead of `equals(Object o)`.'].join('\n'),
    codeSnippet: `public class Employee {
    private final String id;
    private final String name;

    public Employee(String id, String name) { this.id = id; this.name = name; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Employee other)) return false;
        return Objects.equals(id, other.id) && Objects.equals(name, other.name);
    }

    @Override
    public int hashCode() { return Objects.hash(id, name); }
}`,
    rubric: ['Overrides both equals(Object) and hashCode()', 'Uses Objects.equals and Objects.hash on same fields'],
    tags: ['EqualsHashCode', 'Scenario'],
  }),
  q({
    questionId: 'CJ-EHC-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'HashSet duplicate scenario: You add two `Student` objects with the same `rollNo` to a `HashSet`, without overriding `equals()` or `hashCode()`. Will `HashSet` allow both?',
    hint: 'Remember `Object.equals()` checks `==` and `Object.hashCode()` differs per instance.',
    mentalModel:
      'Yes, `HashSet` will allow **both** objects, so `set.size()` becomes **`2`**! Because `Student` didn’t override `equals()` and `hashCode()`, `HashSet` falls back to `Object`’s defaults — which treat every `new Student(...)` as a unique object based on reference identity rather than `rollNo`.',
    answerMarkdown: 'Even though *you* know both students represent roll number `101`, Java has zero way to know unless you tell it via `equals()` + `hashCode()`!',
    codeSnippet: `// WITHOUT equals/hashCode: Object defaults treat every 'new Student()' as unique!
Set<Student> brokenSet = new HashSet<>();
brokenSet.add(new Student(101, "Asha")); // Default hash #1 -> bucket A
brokenSet.add(new Student(101, "Asha")); // Default hash #2 -> bucket B
System.out.println("Without override, size = " + brokenSet.size()); // 2 (DUPLICATE!)

// WITH equals/hashCode overridden on rollNo (and name):
// Both compute same hashCode -> land in SAME bucket -> equals() returns true!
Set<Student> fixedSet = new HashSet<>();
fixedSet.add(new Student(101, "Asha"));
fixedSet.add(new Student(101, "Asha"));
System.out.println("With override, size    = " + fixedSet.size());  // 1 (DEDUPLICATED!)`,
    options: [
      { id: 'A', text: 'No — HashSet automatically compares fields with reflection' },
      { id: 'B', text: 'Yes — set.size() is 2 because Object defaults compare reference identity' },
      { id: 'C', text: 'Throws DuplicateElementException' },
      { id: 'D', text: 'Second Student overwrites the first' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers Yes (size 2) and cites Object default implementations'],
    tags: ['EqualsHashCode', 'Scenario', 'HashSet'],
  }),
  q({
    questionId: 'CJ-EHC-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'HashMap lookup scenario: You insert `new Employee(1, "Asha")` as a key in a `HashMap`, then call `map.get(new Employee(1, "Asha"))`. Will it return the value? What must be implemented?',
    hint: 'Both `equals()` AND `hashCode()` must be overridden consistently on `id`!',
    mentalModel:
      'It will return the value **only if `Employee` overrides BOTH `equals()` and `hashCode()`** consistently using `id` (or `id` + `name`). Without both, `get()` returns **`null`** — either because it looked in the wrong bucket (missing `hashCode()`) or because `Object.equals()` checked `==` on two distinct objects (missing `equals()`).',
    answerMarkdown: [
      '- **Both overridden properly:** `hashCode()` lands on the same bucket → `equals()` returns `true` → **returns stored value!**',
      '- **Missing either one (or both):** Returns **`null`** silently.',
    ].join('\n'),
    codeSnippet: `Map<Employee, String> map = new HashMap<>();

// 1. Insert with one Employee instance:
map.put(new Employee(1, "Asha"), "Backend Lead");

// 2. Look up with a BRAND-NEW Employee instance having the same id & name:
//    - WITH both equals() + hashCode(): hashes to SAME bucket -> equals() is true -> FOUND!
System.out.println("Found: " + map.get(new Employee(1, "Asha"))); // "Backend Lead"

//    - WITHOUT hashCode(): hashes to DIFFERENT bucket -> returns null!
//    - WITHOUT equals():   same bucket, but Object '==' is false -> returns null!`,
    rubric: ['States BOTH equals() and hashCode() are required', 'Explains why missing either returns null'],
    tags: ['EqualsHashCode', 'Scenario', 'HashMap'],
  }),
  q({
    questionId: 'CJ-EHC-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Mutable key scenario: You insert `emp` into a `HashMap` (with `hashCode()` based on `emp.id`), then mutate `emp.setId(99)`. What happens when you call `map.get(emp)`?',
    hint: 'The entry is still sitting in the bucket computed from the **old** `id`, while `get(emp)` hashes the **new** `id`!',
    mentalModel:
      '`map.get(emp)` returns **`null`** — even though you passed the **exact same object reference**! Here’s why: when `map.put(emp, val)` ran, `HashMap` filed that entry into the bucket for the *old* ID (say, bucket 3). When you later changed `emp.id = 99` and called `map.get(emp)`, `HashMap` computed the hash for `99`, jumped to a completely different bucket (say, bucket 11), found nothing, and returned `null`! That entry is now essentially leaked/orphaned inside the map (can’t be retrieved or removed cleanly by key). That’s why **`HashMap` keys should always be immutable**!',
    answerMarkdown: 'Even worse: `map.containsKey(emp)` returns `false`, yet `map.size()` is still `1` and iterating `map.entrySet()` still shows the entry stuck in the old bucket!',
    codeSnippet: `// WITHOUT immutable keys (entry gets permanently LOST — silent memory leak!):
Employee emp = new Employee(10); // hashCode(10) -> say bucket 3
Map<Employee, String> map = new HashMap<>();
map.put(emp, "Salary");          // Entry stored inside bucket 3 with cached hash(10)

emp.setId(99);                   // MUTATED key! Now emp.hashCode() -> say bucket 11!

// Even passing the EXACT SAME object reference fails!
System.out.println("map.get(emp):         " + map.get(emp));         // null! (Searched bucket 11!)
System.out.println("map.containsKey(emp): " + map.containsKey(emp)); // false!
System.out.println("map.size():           " + map.size());           // 1! (Still stuck in bucket 3!)

// Fix: NEVER mutate fields used in hashCode()/equals() after inserting into HashMap/HashSet!`,
    options: [
      { id: 'A', text: 'Returns "Salary" because it is the same object reference' },
      { id: 'B', text: 'Returns null — HashMap hashes the new id and searches the wrong bucket (memory leak!)' },
      { id: 'C', text: 'HashMap automatically re-hashes the entry into its new bucket' },
      { id: 'D', text: 'Throws ConcurrentModificationException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers null', 'Explains old bucket vs new hash mismatch & immutable key rule'],
    tags: ['EqualsHashCode', 'Scenario', 'HashMap', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EHC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Hash collision scenario: Two unequal `Employee` objects produce the same `hashCode()`. Can both coexist as keys in a `HashMap`? How does `HashMap` tell them apart?',
    hint: 'YES — both sit in the same bucket, distinguished by `equals()` (linked list or Red-Black Tree).',
    mentalModel:
      'Yes, both coexist cleanly with zero data loss! They land in the **same bucket** because their hash code matches, and `HashMap` stores both entries in that bucket’s linked list (or Red-Black Tree if the bucket reaches 8 entries and table capacity ≥ 64). On `get()` or `put()`, `HashMap` walks that bucket and calls **`equals()`** on each entry — since `e1.equals(e2)` is `false`, it stores and retrieves each one separately without overwriting the other.',
    answerMarkdown: ['Only when `e1.equals(e2)` is `true` does `HashMap` overwrite the existing key’s value!'].join('\n'),
    codeSnippet: `// e1 and e2 have hashCode() == 42 (COLLISION!), BUT e1.equals(e2) == false:
Employee e1 = new Employee(1); // hashCode() -> 42
Employee e2 = new Employee(2); // hashCode() -> 42

Map<Employee, String> map = new HashMap<>();
map.put(e1, "Dev"); // Bucket for 42: [e1 -> "Dev"]
map.put(e2, "QA");  // Same bucket! e2.equals(e1) is false -> chained: [e1 -> "Dev"] -> [e2 -> "QA"]

System.out.println("map.size():  " + map.size());  // 2 (both coexist cleanly!)
System.out.println("map.get(e1): " + map.get(e1)); // "Dev"
System.out.println("map.get(e2): " + map.get(e2)); // "QA"

// Overwrite happens ONLY if equals() returns true!`,
    rubric: ['Answers Yes', 'Explains bucket chaining / tree + equals() disambiguation'],
    tags: ['EqualsHashCode', 'Scenario', 'Collisions'],
  }),
  q({
    questionId: 'CJ-EHC-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'ArrayList vs HashSet scenario: You add two logically identical `Employee` objects to an `ArrayList` and a `HashSet`. Will both behave the same regarding duplicates?',
    hint: 'List allows duplicates; Set forbids duplicates (*only if* `equals()` + `hashCode()` are properly overridden!).',
    mentalModel:
      'No — **`ArrayList` keeps both (size = 2)** because `List` preserves insertion order and explicitly allows duplicates (it doesn’t even check `equals()` or `hashCode()` on `add()`). **`HashSet` keeps only one (size = 1)** because `Set` enforces uniqueness — *provided* `Employee` properly overrides both `equals()` and `hashCode()`. (Good follow-up catch: if you *didn’t* override `equals()`/`hashCode()`, then `HashSet` would unexpectedly also have size `2`!)',
    answerMarkdown: [
      '| Collection | Size (with proper `equals`/`hashCode`) | Size (without overriding) | Uses `hashCode()` on `add`? |',
      '| :--- | :--- | :--- | :--- |',
      '| `ArrayList` | **2** | **2** | No |',
      '| `HashSet` | **1** | **2** (bug!) | Yes |',
    ].join('\n'),
    codeSnippet: `List<Employee> list = new ArrayList<>();
Set<Employee>  set  = new HashSet<>();

Employee e1 = new Employee(1, "Asha");
Employee e2 = new Employee(1, "Asha"); // Logically identical

// ArrayList allows duplicates — doesn't even call hashCode() or equals() on add():
list.add(e1);
list.add(e2);
System.out.println("ArrayList size: " + list.size()); // 2 (always 2!)

// HashSet rejects duplicates — ONLY if equals() & hashCode() are overridden!
set.add(e1);
set.add(e2);
System.out.println("HashSet size:   " + set.size());  // 1 (or 2 if equals/hashCode missing!)`,
    rubric: ['Contrasts ArrayList (size 2) vs HashSet (size 1)', 'Adds caveat when equals/hashCode are NOT overridden'],
    tags: ['EqualsHashCode', 'Scenario', 'Collections'],
  }),
  q({
    questionId: 'CJ-EHC-019',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Inheritance scenario: `Employee extends Person`, and both override `equals()` (adding `employeeId` on `Employee`). What symmetry/transitivity bug happens, and how do you fix it?',
    hint: 'Using `instanceof` breaks symmetry (`person.equals(emp)` is `true`, `emp.equals(person)` is `false`)! Fix with `getClass()` OR **composition**!',
    mentalModel:
      'When a subclass adds a significant field (like `employeeId`) and overrides `equals()`, using **`instanceof`** breaks **symmetry**: `person.equals(employee)` returns `true` (because `Employee` *is a* `Person` with matching `name`), whereas `employee.equals(person)` returns `false` (because `Person` isn’t an `Employee`!). Trying to "fix" symmetry by ignoring `employeeId` when comparing to a `Person` then breaks **transitivity** (`emp1 == person == emp2`, yet `emp1 != emp2`!). You have two clean fixes: use **`getClass() != o.getClass()`** (strict exact-class equality — preserves symmetry, though breaks LSP slightly if subtypes expect equality with parents) OR, even better in Effective Java, **prefer composition** (`Employee` *has-a* `Person` field instead of extending `Person`).',
    answerMarkdown: [
      '- **`instanceof` trap:** Violates symmetry (`person.equals(emp) == true`, `emp.equals(person) == false`).',
      '- **Fix 1 — `getClass()` check:** Exact type match guarantees symmetry & transitivity (note: breaks Hibernate proxy equality!).',
      '- **Fix 2 — Composition (Recommended):** `Employee` holds `private final Person person;` — eliminates mixed-type `equals()` completely.',
      '- **Fix 3 — `final` `equals()`:** Make `Person.equals()` `final` so subclasses only add helper data without changing identity.',
    ].join('\n'),
    codeSnippet: `// WITHOUT fix (instanceof breaks SYMMETRY contract!):
// Person p = new Person("Asha");
// Employee e = new Employee("Asha", "EMP-1");
//   p.equals(e) -> true   (e IS instanceof Person, and name matches!)
//   e.equals(p) -> false  (p is NOT instanceof Employee!)  <-- SYMMETRY BROKEN!

// FIX 1: Exact class comparison (symmetry preserved, but watch Hibernate proxies!)
@Override
public boolean equals(Object o) {
    if (this == o) return true;
    if (o == null || getClass() != o.getClass()) return false;
    Employee other = (Employee) o;
    return Objects.equals(employeeId, other.employeeId) && super.equals(o);
}

// FIX 2 (Recommended in Effective Java): Prefer COMPOSITION over inheritance!
class StaffMember {
    private final Person person;      // has-a Person instead of extends Person
    private final String employeeId;  // No mixed-type equals() problem at all!
}`,
    rubric: ['Demonstrates symmetry violation (and transitivity trap)', 'Explains getClass() trade-off AND composition fix'],
    tags: ['EqualsHashCode', 'Scenario', 'Inheritance', 'Advanced'],
  }),
  q({
    questionId: 'CJ-EHC-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'E-commerce scenario: `Product` objects are stored in `HashSet` and used as `HashMap` keys, where two products with the same `productId` must be equal. How do you implement `equals()` and `hashCode()`?',
    hint: 'Use **immutable business key `productId` only** — NOT mutable fields like `price` or `stockCount`!',
    mentalModel:
      'I’d base `equals()` and `hashCode()` **strictly on `productId`** — making sure `productId` is `private final` and non-null so the key never mutates after being inserted into a `HashSet` or `HashMap`. I’d deliberately **exclude** mutable attributes like `price`, `stockCount`, or `description`! Think about why: if a product goes on sale and `price` drops from `₹999` to `₹799`, including `price` in `hashCode()` would make that product vanish inside every `HashMap` and `HashSet` that already holds it.',
    answerMarkdown: [
      '- Key on the **immutable natural/business identifier (`productId`)**.',
      '- Exclude mutable catalog fields (`price`, `stock`, `updatedAt`).',
      '- Use `Objects.equals` and `Objects.hash` (or `productId.hashCode()` directly for zero-varargs-array allocation in hot paths!).',
    ].join('\n'),
    codeSnippet: `public class Product {
    private final String productId; // immutable business key!
    private BigDecimal price;       // mutable -> EXCLUDED from equals/hashCode
    private int stock;              // mutable -> EXCLUDED from equals/hashCode

    public Product(String productId, BigDecimal price) {
        this.productId = Objects.requireNonNull(productId);
        this.price = price;
    }
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Product other)) return false;
        return productId.equals(other.productId);
    }
    @Override
    public int hashCode() { return productId.hashCode(); }
}`,
    rubric: ['Bases equals & hashCode on immutable productId only', 'Explicitly excludes mutable fields like price/stock'],
    tags: ['EqualsHashCode', 'Scenario', 'Ecommerce'],
  }),
  // 4 Bonus tricky MCQs
  q({
    questionId: 'CJ-EHC-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: Is always returning `return 42;` from `hashCode()` technically legal according to the Java contract?',
    hint: 'Check the rule: equal objects must share the same hash — does it forbid unequal objects from sharing one?',
    mentalModel:
      '**Yes — it is 100% legal, just terrible for performance!** Every pair of equal objects satisfies `a.hashCode() == b.hashCode()` (`42 == 42`). However, *every single key* lands in the exact same bucket, turning `HashMap` from `O(1)` into a single linked list (`O(n)`) — or a Red-Black Tree (`O(log n)`) in Java 8+ once the bucket hits 8 entries (if keys implement `Comparable` / capacity ≥ 64).',
    answerMarkdown: 'Always great to answer "Legal? Yes! Good idea? Never!"',
    codeSnippet: `// Contract-LEGAL? Yes!  Production-SAFE? NO — performance disaster!
class ConstantHashKey {
    final int id;
    ConstantHashKey(int id) { this.id = id; }

    @Override
    public int hashCode() {
        return 42; // Equal objects STILL share same hash (42 == 42) -> legally valid!
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof ConstantHashKey k && this.id == k.id;
    }
}

// Every single insert collides into the SAME bucket!
// Lookup degrades from O(1) to O(n) linked list (or O(log n) Red-Black Tree in Java 8+)!`,
    options: [
      { id: 'A', text: 'Illegal — violates the equals/hashCode contract' },
      { id: 'B', text: 'Legal, but collapses every key into 1 bucket (degrading O(1) to O(n)/O(log n))' },
      { id: 'C', text: 'Throws IllegalStateException inside HashMap' },
      { id: 'D', text: 'Automatically causes HashMap to ignore equals()' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes contract legality vs O(1) performance collapse'],
    tags: ['EqualsHashCode', 'Gotcha', 'HashMap'],
  }),
  q({
    questionId: 'CJ-EHC-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: What is wrong with writing `public boolean equals(Employee other)` (without `@Override`)?',
    hint: 'That **overloads** `equals` instead of **overriding** `Object.equals(Object)`!',
    mentalModel:
      'It **overloads** `equals()` instead of overriding `Object.equals(Object)`! When `HashMap`, `HashSet`, or `List.contains()` call `equals(Object)`, they run `Object`’s default `==` method instead of your `equals(Employee)` method — causing maddening silent bugs. **Always add `@Override`** so `javac` catches that signature mistake immediately!',
    answerMarkdown: 'This is literally why `@Override` exists in Java.',
    codeSnippet: `// WITHOUT @Override (SUBTLE BUG — this OVERLOADS instead of overriding!):
class BuggyEmployee {
    final int id;
    BuggyEmployee(int id) { this.id = id; }

    // Parameter is Employee, NOT Object! Collections NEVER call this method!
    public boolean equals(BuggyEmployee other) {
        return other != null && this.id == other.id;
    }
}
Set<BuggyEmployee> s = new HashSet<>();
s.add(new BuggyEmployee(1));
s.add(new BuggyEmployee(1)); // Calls Object.equals(Object) -> false!

// WITH @Override (javac immediately catches the wrong parameter type!):
@Override
public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof BuggyEmployee other)) return false;
    return this.id == other.id;
}`,
    options: [
      { id: 'A', text: 'Nothing — HashMap finds the more specific Employee overload automatically' },
      { id: 'B', text: 'It overloads instead of overriding Object.equals(Object), so collections ignore it' },
      { id: 'C', text: 'Fails to compile even without @Override' },
      { id: 'D', text: 'Causes a StackOverflowError at runtime' },
    ],
    correctAnswers: ['B'],
    rubric: ['Spots overloading vs overriding bug', 'Recommends @Override'],
    tags: ['EqualsHashCode', 'Gotcha', 'Overloading'],
  }),
  q({
    questionId: 'CJ-EHC-023',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'JPA / Hibernate gotcha: Why is using a database-generated `@Id` (`@GeneratedValue`) inside `hashCode()` risky?',
    hint: 'What is `entity.id` before `repo.save()` vs after `repo.save()`?',
    mentalModel:
      'Before saving a new entity, its `@Id` is **`null`**; after Hibernate inserts it into PostgreSQL, `@Id` becomes (say) `42`. If that entity was placed into a `HashSet` (such as a parent entity’s `@OneToMany Set<OrderItem>`) **before** saving, its `hashCode()` changes the instant the DB assigns an ID — making it disappear inside the `Set`! A standard Hibernate pattern is returning a constant `getClass().hashCode()` for entity `hashCode()` (or using a pre-assigned immutable UUID business key) and checking `id != null && id.equals(other.id)` in `equals()`.',
    answerMarkdown: 'Senior Java + Spring Boot interviewers *love* asking this one because it ties Core Java directly into real JPA bugs!',
    codeSnippet: `// Hibernate / JPA Entity hazard:
// Before repo.save(item):  item.id == null  -> hashCode() = 0
// After  repo.save(item):  item.id == 42L   -> hashCode() = 42  (CHANGED INSIDE HashSet!)

// Standard JPA-safe pattern (keeps hashCode constant across transient -> managed states):
@Override
public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof OrderItem other)) return false;
    // Two unsaved entities (id == null) are NOT equal to each other!
    return id != null && id.equals(other.id);
}

@Override
public int hashCode() {
    // Stable across persist() — never changes after DB assigns @GeneratedValue!
    return getClass().hashCode();
}`,
    options: [
      { id: 'A', text: 'Hibernate forbids overriding hashCode() on @Entity classes' },
      { id: 'B', text: 'The @Id changes from null to a generated value on persist(), breaking hash bucket lookup in Sets' },
      { id: 'C', text: 'Generated IDs are always identical across all rows' },
      { id: 'D', text: 'Long cannot be hashed safely in Java' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains transient null @Id -> generated @Id changes hashCode inside Set'],
    tags: ['EqualsHashCode', 'JPA', 'Spring', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EHC-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does `Objects.equals(null, null)` return in Java?',
    hint: 'Check how `java.util.Objects.equals(a, b)` starts: `return (a == b) || (a != null && a.equals(b));`.',
    mentalModel:
      'It returns **`true`** — without throwing a `NullPointerException`! Inside the JDK, `Objects.equals(a, b)` checks `(a == b)` first, which evaluates `null == null` → `true` immediately. That makes it the cleanest null-safe helper inside custom `equals()` implementations.',
    answerMarkdown: 'And `Objects.hash(a, b)` also safely hashes `null` elements as `0` without throwing NPE.',
    codeSnippet: `// Exact JDK implementation of java.util.Objects.equals(Object a, Object b):
public static boolean equals(Object a, Object b) {
    return (a == b) || (a != null && a.equals(b));
}

// Trace every case safely (ZERO NullPointerException ever!):
System.out.println(Objects.equals(null, null));     // true  (null == null short-circuits!)
System.out.println(Objects.equals(null, "Java"));   // false (a != null is false)
System.out.println(Objects.equals("Java", null));   // false ("Java".equals(null) is false)
System.out.println(Objects.equals("Java", "Java")); // true`,
    options: [
      { id: 'A', text: 'false' },
      { id: 'B', text: 'Throws NullPointerException' },
      { id: 'C', text: 'true' },
      { id: 'D', text: 'null' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Objects.equals(null, null) is true'],
    tags: ['EqualsHashCode', 'Objects', 'NullSafety'],
  }),
];
