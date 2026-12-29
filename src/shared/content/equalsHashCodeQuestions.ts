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
    codeSnippet: `// WITHOUT overriding equals() (inherits ==):
User u1 = new User("U1");
User u2 = new User("U1");
System.out.println(u1 == u2);      // false (2 distinct Heap objects)
System.out.println(u1.equals(u2)); // false until User overrides equals()!

// WITH overridden equals() & null-safe comparison:
System.out.println(Objects.equals(u1, u2)); // true (same logical ID)`,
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
    codeSnippet: `// hashCode() picks the bucket -> equals() confirms exact match inside the bucket
int bucket = (table.length - 1) & spread(key.hashCode());
// Then inside that bucket, HashMap checks: entry.hash == hash && (entry.key == key || key.equals(entry.key))`,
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
    codeSnippet: `// Contract in one glance:
// a.equals(b) == true  ==>  a.hashCode() == b.hashCode()   (MANDATORY)
// a.hashCode() == b.hashCode()  ==>  a.equals(b)           (NOT required!)`,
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
    codeSnippet: `// WITHOUT overriding hashCode() (broken HashSet!):
Set<Employee> set = new HashSet<>();
set.add(new Employee("E1"));
set.add(new Employee("E1")); // Different default hashCode -> different bucket!
System.out.println(set.size()); // 2 (BUG! Duplicate slipped in!)

// WITH both overridden on "id":
System.out.println(set.size()); // 1 (CORRECT!)`,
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
    codeSnippet: `// a.equals(b) == true, BUT a.hashCode() != b.hashCode()
map.put(a, "Alice");
System.out.println(map.get(b)); // null! (Looked in the wrong bucket!)`,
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
    codeSnippet: `System.out.println("FB".hashCode()); // 2236
System.out.println("Ea".hashCode()); // 2236 (collision!)
System.out.println("FB".equals("Ea")); // false

// Both coexist cleanly inside HashMap / HashSet in the SAME bucket!
Map<String, String> m = new HashMap<>();
m.put("FB", "first");
m.put("Ea", "second");
System.out.println(m.size()); // 2`,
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
    codeSnippet: `// hashCode() overridden, equals() NOT overridden:
Employee e1 = new Employee("E1");
Employee e2 = new Employee("E1"); // same hashCode, different Heap address
map.put(e1, "Alice");
System.out.println(map.get(e2)); // null! (Object.equals checks e1 == e2 -> false)`,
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
    codeSnippet: `// WITHOUT overriding hashCode():
// ArrayList.contains(e2) -> true (scans linearly with equals())
// HashSet.contains(e2)   -> FALSE (jumped to wrong bucket!)

// WITH matching hashCode():
// HashSet.contains(e2)   -> TRUE (same bucket + equals() == true)`,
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
    codeSnippet: `// Simplified lookup flow inside Java's HashMap.getNode():
int hash = spread(key == null ? 0 : key.hashCode());
int idx = (table.length - 1) & hash;
for (Node<K,V> e = table[idx]; e != null; e = e.next) {
    if (e.hash == hash && (e.key == key || (key != null && key.equals(e.key)))) {
        return e.value;
    }
}
return null;`,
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
    codeSnippet: `// Inside java.util.HashSet (JDK):
private transient HashMap<E, Object> map;
private static final Object PRESENT = new Object();

public boolean add(E e) {
    return map.put(e, PRESENT) == null; // null means key was NOT already present
}`,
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
    codeSnippet: `// In java.lang.Object:
public boolean equals(Object obj) {
    return (this == obj);
}
public native int hashCode();`,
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
public boolean equals(Object o) { // MUST take Object, NOT Foo!
    if (this == o) return true;               // fast path + reflexive
    if (o == null || getClass() != o.getClass()) return false; // non-null + symmetric
    Employee other = (Employee) o;
    return Objects.equals(this.id, other.id); // null-safe field compare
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
    codeSnippet: `// WITHOUT equals/hashCode:
Set<Student> students = new HashSet<>();
students.add(new Student(101, "Asha"));
students.add(new Student(101, "Asha"));
System.out.println(students.size()); // 2 (duplicate allowed!)`,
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
    codeSnippet: `// WITH both equals() and hashCode() implemented on id:
map.put(new Employee(1, "Asha"), "Backend Lead");
System.out.println(map.get(new Employee(1, "Asha"))); // "Backend Lead"`,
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
    codeSnippet: `// WITHOUT immutable keys (entry permanently "lost"!):
Employee emp = new Employee(10);
map.put(emp, "Salary");
emp.setId(99);                  // Hash code just changed!
System.out.println(map.get(emp)); // null! (Even with the SAME reference!)
System.out.println(map.size());   // 1 (leaked inside old bucket!)`,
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
    codeSnippet: `// Both e1 and e2 have hashCode() == 42, but e1.equals(e2) == false:
map.put(e1, "Dev");
map.put(e2, "QA");
System.out.println(map.size());    // 2
System.out.println(map.get(e1));   // "Dev"
System.out.println(map.get(e2));   // "QA"`,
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
Set<Employee> set = new HashSet<>();
list.add(new Employee(1)); list.add(new Employee(1)); // size = 2
set.add(new Employee(1));  set.add(new Employee(1));  // size = 1 (with equals+hashCode)`,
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
    codeSnippet: `// WITHOUT fix (instanceof breaks symmetry!):
// person.equals(emp)  -> true   (emp instanceof Person)
// emp.equals(person)  -> false  (person NOT instanceof Employee)

// WITH strict class check (or better yet, composition):
if (this == o) return true;
if (o == null || getClass() != o.getClass()) return false;`,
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
    codeSnippet: `@Override public int hashCode() { return 42; } // Contract-legal, O(n)/O(log n) disaster!`,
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
    codeSnippet: `// WITHOUT @Override (BUG — overloads, does NOT override!):
public boolean equals(Employee other) { return this.id == other.id; }

// WITH @Override (safe — compiler enforces exact Object parameter):
@Override
public boolean equals(Object o) { /* ... */ }`,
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
    codeSnippet: `// Standard JPA-safe equals/hashCode using immutable class hash:
@Override public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof OrderItem other)) return false;
    return id != null && id.equals(other.id);
}
@Override public int hashCode() { return getClass().hashCode(); }`,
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
    codeSnippet: `// JDK implementation:
public static boolean equals(Object a, Object b) {
    return (a == b) || (a != null && a.equals(b));
}
Objects.equals(null, null); // true!`,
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
