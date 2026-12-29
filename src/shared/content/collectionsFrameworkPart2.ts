import type { Question } from '../types.js';

const TS = '2026-12-29T07:00:00.000Z';
const BATCH = 'CJ-JCF-54';
const CONCEPT = 'core-java.java-fundamentals.java-collections-framework';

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
    tags: ['Collections', 'JCF'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const COLLECTIONS_FRAMEWORK_PART2: Question[] = [
  q({
    questionId: 'CJ-JCF-028',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Comparable` and `Comparator` in Java?',
    hint: '**Single natural order inside the class** (`compareTo`) vs **multiple custom orders outside the class** (`compare`).',
    mentalModel:
      '**`Comparable<T>`** defines a class’s **single natural ordering** *inside* the class itself via `compareTo(T other)` (e.g., `String` alphabetically, `Employee` by ID). **`Comparator<T>`** defines **custom, external sorting strategies** via `compare(T a, T b)` — letting you sort the same `Employee` list by salary, name, joining date, or multi-field chains without modifying the `Employee` class at all! In Java 8+, `Comparator.comparing(...)` + `.thenComparing(...)` + `.reversed()` makes it effortless.',
    answerMarkdown: [
      '| Aspect | `Comparable<T>` | `Comparator<T>` |',
      '| :--- | :--- | :--- |',
      '| **Package** | `java.lang` | `java.util` |',
      '| **Method** | `compareTo(T other)` | `compare(T o1, T o2)` |',
      '| **Where defined?** | **Inside** the domain class | **Outside** (separate class / lambda) |',
      '| **How many orderings?** | **One** (natural order) | **Unlimited** custom orders |',
      '| **Usage** | `Collections.sort(list)` | `list.sort(comparator)` / `new TreeSet<>(cmp)` |',
    ].join('\n'),
    codeSnippet: `// Comparable: ONE natural ordering inside the class
record Product(int id, String name, double price) implements Comparable<Product> {
    @Override
    public int compareTo(Product other) {
        return Integer.compare(this.id, other.id); // Avoid (this.id - other.id) overflow!
    }
}

// Comparator: MULTIPLE external orderings without touching Product
Comparator<Product> byPriceAsc = Comparator.comparingDouble(Product::price);
Comparator<Product> byPriceDescThenName = Comparator.comparingDouble(Product::price)
    .reversed()
    .thenComparing(Product::name);`,
    rubric: ['Package, method, location, single vs multiple orderings', 'Uses Integer.compare (avoids subtraction overflow)'],
    tags: ['Collections', 'Sorting'],
  }),
  q({
    questionId: 'CJ-JCF-029',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Collections.sort()` and `List.sort()`?',
    hint: '`Collections.sort()` literally **delegates to `list.sort()`** since Java 8! Prefer `list.sort()` directly.',
    mentalModel:
      'Since Java 8, **`Collections.sort(list, cmp)` literally just calls `list.sort(cmp)`** internally! Both use TimSort (`O(n log n)` worst, `O(n)` nearly sorted, stable). The subtle difference is that **`list.sort(cmp)`** is a default instance method on `List`, so specialized lists (like `CopyOnWriteArrayList` or `ArrayList`) can **override it to sort in place** more efficiently without copying to a temporary array and back! That’s why modern Java prefers `list.sort(comparator)`.',
    answerMarkdown: [
      '- **`Collections.sort(list)` / `Collections.sort(list, cmp)`:** Static utility method (Java 1.2+). Since Java 8, simply delegates to `list.sort(cmp)`.',
      '- **`list.sort(cmp)`:** Instance default method on `List` (Java 8+). Implementations like `ArrayList` override it to sort their internal `elementData[]` directly (fewer copies!).',
      '- **Note:** Passing `null` to `list.sort(null)` sorts by natural `Comparable` order.',
      '- **Algorithm:** Both use **TimSort** (stable, `O(n log n)` worst case).',
    ].join('\n'),
    codeSnippet: `List<String> names = new ArrayList<>(List.of("Zara", "Asha", "Ravi"));

// Older static helper (since Java 8, literally calls names.sort(...) internally!)
Collections.sort(names);
System.out.println("Ascending:  " + names); // [Asha, Ravi, Zara]

// Modern idiomatic style (ArrayList overrides sort() to sort its array directly!):
names.sort(Comparator.reverseOrder());
System.out.println("Descending: " + names); // [Zara, Ravi, Asha]`,
    rubric: ['Knows Collections.sort delegates to list.sort since Java 8', 'Mentions ArrayList in-place optimization & TimSort'],
    tags: ['Collections', 'Sorting'],
  }),
  q({
    questionId: 'CJ-JCF-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between synchronized collections and concurrent collections in Java?',
    hint: '**Whole-collection coarse lock** (low throughput + manual sync on iterate) vs **fine-grained / lock-free concurrency** (`CHM`, `COWArrayList`).',
    mentalModel:
      '**Synchronized collections** (`Vector`, `Hashtable`, `Collections.synchronizedList/Map`) wrap every method in a **single coarse-grained mutex lock** on the whole collection — so only **one thread** can read or write at a time, crushing throughput under load. Worse, their iterators are still **fail-fast**, so you must wrap loops in a manual `synchronized (list) { ... }` block! **Concurrent collections** (`ConcurrentHashMap`, `CopyOnWriteArrayList`, `ConcurrentLinkedQueue`) are designed from the ground up for multi-core scalability using **lock-free reads, CAS, per-bucket locks, or copy-on-write snapshots**, never throw `ConcurrentModificationException`, and give atomic compound operations like `computeIfAbsent()` and `merge()`.',
    answerMarkdown: [
      '| Aspect | Synchronized (`synchronizedMap`, `Vector`) | Concurrent (`ConcurrentHashMap`, `CopyOnWriteArrayList`) |',
      '| :--- | :--- | :--- |',
      '| **Lock granularity** | **Single lock** for entire collection | Lock-free reads, CAS, per-bucket locks, or COW |',
      '| **Throughput** | Low under contention (threads queue up) | **High** (parallel reads + striped writes) |',
      '| **Iteration safety** | Needs **manual `synchronized` block** (else CME) | **Safe without external locking** (never throws CME) |',
      '| **Compound ops** | Not atomic without external lock | Built-in atomic `putIfAbsent`, `compute`, `merge` |',
      '| **Nulls** | `synchronizedMap` allows nulls (if backing map does) | `ConcurrentHashMap` **forbids nulls** |',
    ].join('\n'),
    codeSnippet: `// Synchronized wrapper: ONE coarse lock + manual lock required while iterating!
Map<String, Integer> sync = Collections.synchronizedMap(new HashMap<>());
sync.put("orders", 1);
synchronized (sync) {
    for (Map.Entry<String, Integer> entry : sync.entrySet()) {
        System.out.println(entry.getKey() + "=" + entry.getValue());
    }
}

// Concurrent collection: lock-free reads, per-bucket locks, NO manual lock to iterate!
ConcurrentHashMap<String, Integer> conc = new ConcurrentHashMap<>();
conc.computeIfAbsent("orders", k -> 0);
conc.merge("orders", 1, Integer::sum); // Atomic increment!
conc.forEach((k, v) -> System.out.println(k + "=" + v));`,
    rubric: ['Coarse lock vs fine-grained/lock-free', 'Notes manual lock needed to iterate synchronized collections'],
    tags: ['Collections', 'Concurrency'],
  }),
  // Part 2: 20 Scenario-Based Interview Questions
  q({
    questionId: 'CJ-JCF-031',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Frequent insertion scenario: Elements are frequently inserted and deleted at the beginning and middle of a collection. Would you choose `ArrayList` or `LinkedList`? Explain based on performance.',
    hint: 'Head-only → `LinkedList`/`ArrayDeque` (`O(1)`). **Middle by index** → `ArrayList` often still wins because `LinkedList` must traverse `O(n)` with poor CPU cache locality!',
    mentalModel:
      'Here’s the answer that distinguishes a textbook reply from a seasoned Java engineer! If you’re inserting/removing **strictly at the beginning or end**, **`LinkedList` (or even better, `ArrayDeque`)** wins cleanly in **`O(1)`** because `ArrayList` has to shift the whole array (`O(n)`). If you’re inserting/removing in the **middle by index** (`list.add(mid, x)`), *both* are **`O(n)`** — `LinkedList` spends `O(n)` chasing pointers in heap memory just to reach the index, whereas `ArrayList` uses ultra-fast native `System.arraycopy()` on contiguous CPU-cache-friendly memory! Only when you already hold a **`ListIterator`** positioned at the deletion/insertion point does `LinkedList` genuinely hit `O(1)` relinking.',
    answerMarkdown: [
      '- **Beginning / End only:** `LinkedList` (or **`ArrayDeque`**, which is faster!) → **`O(1)`** vs `ArrayList` `O(n)` shift.',
      '- **Middle by index (`add(i, e)`):** **Benchmark `ArrayList` first!** Both are `O(n)`, and `ArrayList`’s contiguous memory + `System.arraycopy` frequently crushes `LinkedList`’s cache-hostile node chasing.',
      '- **Middle via existing `ListIterator`:** `LinkedList` wins (**`O(1)`** pointer relink).',
    ].join('\n'),
    codeSnippet: `// Strictly head/tail inserts -> ArrayDeque (or LinkedList) beats ArrayList:
Deque<String> queue = new ArrayDeque<>();
queue.addFirst("URGENT"); // Amortized O(1) — zero array shifting!

// Middle edit when you already hold a ListIterator -> LinkedList relinks in O(1):
ListIterator<String> it = linkedList.listIterator();
while (it.hasNext()) {
    if (it.next().equals("marker")) {
        it.add("inserted-next"); // O(1) relink once positioned!
    }
}`,
    rubric: ['Distinguishes head/tail vs middle-by-index vs ListIterator', 'Mentions CPU cache locality / System.arraycopy'],
    tags: ['Collections', 'Scenario', 'Performance'],
  }),
  q({
    questionId: 'CJ-JCF-032',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Random access scenario: You have 1 million employee records and frequently access employees by index. Which collection would you choose and why?',
    hint: '**`ArrayList`** (implements `RandomAccess` → `O(1)` index jump + much lower memory footprint than `LinkedList`!).',
    mentalModel:
      'Hands down **`ArrayList`**, pre-sized to `new ArrayList<>(1_000_000)`. Because it stores references in a contiguous array, `list.get(i)` is a single **`O(1)`** memory offset calculation (`base + i * refSize`), and it implements the **`RandomAccess`** marker interface. On 1 million records, a `LinkedList` would be disastrous: `list.get(500_000)` traverses half a million heap nodes (**`O(n)`**) *every single time*, plus wastes ~24–32 MB of extra `Node` wrapper memory!',
    answerMarkdown: [
      '- **Choice:** **`ArrayList<>(1_000_000)`** (pre-sized to avoid ~30 resizing copies!).',
      '- **Why:** `O(1)` random access (`RandomAccess`), minimal memory overhead (~4 MB references vs ~28–32 MB `Node` wrappers for `LinkedList`), and excellent CPU cache locality.',
    ].join('\n'),
    codeSnippet: `// Pre-size for 1M records: avoids intermediate resize copies!
List<Employee> employees = new ArrayList<>(1_000_000);
// ... populate records ...

Employee emp = employees.get(750_000); // O(1) instant array offset jump!
// LinkedList.get(750_000) would walk 250,000 nodes from tail — thousands of times slower!`,
    rubric: ['Chooses ArrayList + pre-sizing', 'Contrasts O(1) vs O(n) + memory savings'],
    tags: ['Collections', 'Scenario', 'ArrayList'],
  }),
  q({
    questionId: 'CJ-JCF-033',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Duplicate elements scenario: You are developing a shopping cart where the same product can be added multiple times. Would you use `ArrayList` or `HashSet`? How would you handle duplicate products?',
    hint: '`ArrayList` keeps duplicates; **even better in real e-commerce:** `LinkedHashMap<ProductId, CartItem>` so adding the same product increments **`quantity`**!',
    mentalModel:
      'Between the two choices, **`ArrayList`** allows duplicates while `HashSet` silently drops them — so **`ArrayList` wins** if you literally want repeated product rows (e.g., showing every scan in order). In a *real-world shopping cart*, however, I immediately offer the production upgrade: use a **`LinkedHashMap<String, CartItem>`** keyed by `productId`! That preserves the order the shopper added items, prevents duplicate visual lines, and lets adding the same product increment `quantity` in **`O(1)`** time instead of scanning the entire cart list.',
    answerMarkdown: [
      '- **Direct answer (`ArrayList` vs `HashSet`):** Choose **`ArrayList`** (since `HashSet` rejects duplicate entries).',
      '- **Production e-commerce design:** Use **`Map<String, CartItem>` (`LinkedHashMap`)** keyed by `productId`, storing `{ product, quantity }` — gives `O(1)` quantity increments and clean checkout lines!',
    ].join('\n'),
    codeSnippet: `// Option A: ArrayList allows duplicate entries (simple)
List<Product> rawCart = new ArrayList<>();
rawCart.add(iphone);
rawCart.add(iphone); // Size = 2

// Option B (Production cart): LinkedHashMap merges duplicates into quantity in O(1)!
record CartItem(Product product, int quantity) {}
Map<String, CartItem> cart = new LinkedHashMap<>();

void addToCart(Product p, int qty) {
    cart.merge(p.id(), new CartItem(p, qty),
        (old, added) -> new CartItem(old.product(), old.quantity() + added.quantity()));
}`,
    rubric: ['Chooses ArrayList over HashSet for duplicates', 'Suggests Map<ProductId, CartItem> quantity-merging upgrade'],
    tags: ['Collections', 'Scenario', 'Design'],
  }),
  q({
    questionId: 'CJ-JCF-034',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Removal scenario: You are iterating through an `ArrayList` and want to remove all employees whose salary is below ₹20,000. How would you safely remove elements while iterating? What happens if you call `list.remove()` inside an enhanced `for` loop?',
    hint: 'Direct `list.remove()` throws **`ConcurrentModificationException`**. Use **`removeIf()`** (best, `O(n)`!) or **`Iterator.remove()`**.',
    mentalModel:
      'Calling `list.remove(emp)` inside an enhanced `for-each` loop immediately throws **`ConcurrentModificationException`** because the hidden fail-fast `Iterator` sees `modCount != expectedModCount`. There are two clean fixes: **(1) Best in Java 8+:** **`employees.removeIf(e -> e.salary() < 20_000)`** — it’s one readable line *and* runs in **`O(n)`** total time (compacting the array in a single pass instead of shifting on every delete!). **(2) Classic:** use an explicit **`Iterator`** and call **`it.remove()`**.',
    answerMarkdown: [
      '- **Enhanced `for` + `list.remove()`:** Throws **`ConcurrentModificationException`** (fail-fast `modCount` mismatch).',
      '- **Best fix (Java 8+):** **`list.removeIf(predicate)`** — single-pass **`O(n)`** compaction on `ArrayList` (much faster than repeated shifts!).',
      '- **Classic fix:** Explicit `Iterator.remove()` (safe, though `O(n²)` if removing many items from a large `ArrayList`).',
      '- **Note:** `stream().filter(...).toList()` works too when returning a *new* list without mutating the original.',
    ].join('\n'),
    codeSnippet: `// WITHOUT safe removal — throws ConcurrentModificationException!
// for (Employee e : employees) {
//     if (e.salary() < 20_000) employees.remove(e);
// }

// WITH Java 8+ removeIf() — BEST! Concise AND single-pass O(n) on ArrayList!
employees.removeIf(e -> e.salary() < 20_000);

// WITH explicit Iterator.remove() — safe classic alternative:
Iterator<Employee> it = employees.iterator();
while (it.hasNext()) {
    if (it.next().salary() < 20_000) {
        it.remove(); // Updates expectedModCount properly
    }
}`,
    rubric: ['Identifies ConcurrentModificationException', 'Shows removeIf() (O(n) note) and Iterator.remove()'],
    tags: ['Collections', 'Scenario', 'Iterator'],
  }),
  q({
    questionId: 'CJ-JCF-035',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Employee lookup scenario: You have 10 lakh (1 million) employee records and frequently search by employee ID. Which collection would you choose? Why is `HashMap` suitable?',
    hint: '**`HashMap<String, Employee>`** (or `ConcurrentHashMap` if multi-threaded) — **`O(1)`** avg lookup vs `O(n)` scanning an `ArrayList`!',
    mentalModel:
      'For 10 lakh (1 million) records looked up by ID, **`HashMap<String, Employee>`** (pre-sized to `~1_350_000` to avoid resizing at load factor `0.75`!) is the clear winner. Scanning an `ArrayList` takes up to 1,000,000 comparisons per lookup (`O(n)`), whereas `HashMap` hashes the ID directly to its bucket for **`O(1)`** constant-time lookup. And if multiple threads mutate the map concurrently, swap it to **`ConcurrentHashMap`**.',
    answerMarkdown: [
      '- **Choice:** **`HashMap<String, Employee>`** (pre-sized: `(int)(1_000_000 / 0.75) + 1 ≈ 1_333_334` to avoid rehashing!).',
      '- **Why:** Average **`O(1)`** lookup vs `ArrayList`’s `O(n)` linear scan (or `TreeMap`’s `O(log n)` ≈ 20 tree comparisons).',
      '- **Concurrency note:** Use `ConcurrentHashMap` if multiple threads update it.',
    ].join('\n'),
    codeSnippet: `// Pre-size using (expectedCount / 0.75) + 1 to prevent costly 2x rehashes!
int expected = 1_000_000;
int initialCapacity = (int) (expected / 0.75) + 1; // ~1,333,334
Map<String, Employee> byId = new HashMap<>(initialCapacity);

byId.put("EMP-900123", emp);
Employee found = byId.get("EMP-900123"); // O(1) instant bucket lookup even with 1M rows!`,
    rubric: ['Chooses HashMap with O(1) vs O(n) comparison', 'Mentions pre-sizing for 0.75 load factor'],
    tags: ['Collections', 'Scenario', 'HashMap'],
  }),
  q({
    questionId: 'CJ-JCF-036',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Duplicate key scenario: You insert an `Employee` object into a `HashMap` using employee ID as the key. Later, you insert another `Employee` object with the same employee ID. What happens to the previous value? How does `HashMap` identify duplicate keys?',
    hint: 'Previous `Employee` is **overwritten and returned** by `put()`. Matched via **`hashCode()` → bucket → `equals()`**.',
    mentalModel:
      'Because keys in a `HashMap` are unique, inserting a second `Employee` under the same `empId` **replaces the old `Employee` value** with the new one and **returns the previous `Employee`**. `HashMap` detects the duplicate in two steps: first it calls **`key.hashCode()`** to jump to the bucket, and then it compares **`key.equals(existingKey)`** (plus fast `==` / `hash` checks). When both match, it updates `node.value = newValue` in place — size stays unchanged.',
    answerMarkdown: [
      '- **Previous value:** **Overwritten** by the new `Employee` and **returned** from `map.put()`.',
      '- **Duplicate detection:** `hashCode()` locates bucket → `node.hash == hash && (key == node.key || key.equals(node.key))`.',
      '- **To prevent overwrite:** Call `map.putIfAbsent(empId, emp)` instead.',
    ].join('\n'),
    codeSnippet: `Map<String, Employee> empMap = new HashMap<>();
empMap.put("E101", new Employee("E101", "Asha", 80_000));

// Same key "E101": replaces old value & returns it!
Employee replaced = empMap.put("E101", new Employee("E101", "Asha", 95_000));
System.out.println(replaced.salary());       // 80000 (old object returned)
System.out.println(empMap.get("E101").salary()); // 95000 (new object stored)
System.out.println(empMap.size());           // 1`,
    rubric: ['Old value replaced & returned', 'Explains hashCode + equals matching'],
    tags: ['Collections', 'Scenario', 'HashMap'],
  }),
  q({
    questionId: 'CJ-JCF-037',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Hash collision scenario: Two different `Employee` objects generate the same hash code but are not equal according to `equals()`. Can both objects be stored in a `HashMap`? How does `HashMap` handle this?',
    hint: '**Yes!** Both coexist in the **same bucket** (linked list → Red-Black Tree at ≥ 8 nodes & capacity ≥ 64), separated by `equals()`.',
    mentalModel:
      '**Yes, both `Employee` objects are stored safely!** Sharing a hash code just puts them into the **same bucket** (a hash collision). Inside that bucket, `HashMap` compares each existing node using **`equals()`**; since they aren’t equal, it chains the new entry alongside the old one — using a **linked list** initially, and automatically upgrading to a **Red-Black Tree** (Java 8+) if the bucket reaches **8 nodes** (with table capacity ≥ 64) to guarantee **`O(log n)`** worst-case lookup.',
    answerMarkdown: [
      '- **Both stored?** **Yes** (`map.size()` increments to `2`).',
      '- **How distinguished?** Inside the shared bucket, `HashMap` checks **`equals()`** on each entry to return the exact match.',
      '- **Java 8+ safety:** Heavy collisions upgrade the bucket’s linked list to a **Red-Black Tree** (`O(log n)` worst case).',
    ].join('\n'),
    codeSnippet: `// Even with a terrible hashCode() returning a constant 42:
class CollidingEmployee {
    final int id;
    CollidingEmployee(int id) { this.id = id; }
    @Override public int hashCode() { return 42; } // Forces collision!
    @Override public boolean equals(Object o) {
        return (o instanceof CollidingEmployee e) && this.id == e.id;
    }
}

Map<CollidingEmployee, String> map = new HashMap<>();
map.put(new CollidingEmployee(1), "Dev");
map.put(new CollidingEmployee(2), "QA");
System.out.println(map.size()); // 2 — BOTH stored safely in bucket for hash 42!`,
    rubric: ['Confirms both coexist', 'Explains chaining -> Red-Black Tree + equals() lookup'],
    tags: ['Collections', 'Scenario', 'HashMap', 'Collisions'],
  }),
  q({
    questionId: 'CJ-JCF-038',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Mutable key scenario: You insert a `Student` object into a `HashMap`. Its roll number is used in `hashCode()` and `equals()`. Later, you modify the roll number. What happens when you try to retrieve the value using the same `Student` object? Why?',
    hint: '**`map.get(student)` returns `null`!** The entry sits stranded in the *old* bucket — a classic **memory leak**! Fix: use **immutable keys**.',
    mentalModel:
      'Calling **`map.get(student)` returns `null`** — even though you passed the *exact same object reference*! When you inserted `student`, `HashMap` hashed the **old roll number** and placed the entry into bucket `X`. When you mutated `student.rollNo`, its `hashCode()` changed, so `map.get(student)` now looks in bucket **`Y`** — finds nothing — and returns `null`! Worse, `map.remove(student)` also fails, leaving the entry **permanently orphaned** (a silent memory leak). This is the exact reason `HashMap` keys should always be **immutable** (`String`, `Integer`, Java `record`s).',
    answerMarkdown: [
      '- **Result:** `map.get(student)` returns **`null`** (and `containsKey()` returns `false`, `remove()` fails).',
      '- **Why:** Entry was stored in the bucket for the **old hash**; lookup hashes the **new roll number** and checks a different bucket.',
      '- **Consequence:** Silent **memory leak** (orphaned entry stays in the map until GC collects the whole map).',
      '- **Fix:** Always use **immutable keys** (e.g., `record StudentKey(int rollNo) {}` or `Integer`/`String`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT immutable key — silent bug & orphaned entry!
Student s = new Student(101);
Map<Student, String> grades = new HashMap<>();
grades.put(s, "A");              // Stored in bucket for hash(101)
s.setRollNo(999);                // MUTATED! hashCode() now changes!
System.out.println(grades.get(s)); // null! Looks in bucket for hash(999)!
System.out.println(grades.size()); // 1    (Still stuck inside — memory leak!)

// WITH immutable key (record): impossible to mutate after insertion
record StudentKey(int rollNo) {}`,
    rubric: ['Predicts null return + memory leak', 'Explains old vs new bucket mismatch', 'Recommends immutable keys / records'],
    tags: ['Collections', 'Scenario', 'HashMap', 'Immutability'],
  }),
  q({
    questionId: 'CJ-JCF-039',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Maintaining insertion order scenario: You store recently visited pages and need to maintain the order in which pages were visited. Would you use `HashMap`, `LinkedHashMap`, or `TreeMap`? Why?',
    hint: '**`LinkedHashMap`** — `O(1)` lookup **plus** doubly-linked insertion (or access!) order.',
    mentalModel:
      '**`LinkedHashMap`**! `HashMap` scrambles order based on hashes, and `TreeMap` sorts alphabetically by key (losing visit chronology). `LinkedHashMap` preserves exact **insertion order** by default — and even better, passing **`accessOrder = true`** to its constructor automatically moves a *re-visited* page to the end of the order in **`O(1)`** time!',
    answerMarkdown: [
      '- **Choice:** **`LinkedHashMap`** (`O(1)` operations + predictable order).',
      '- **Why not `HashMap`?** No order guarantee.',
      '- **Why not `TreeMap`?** Sorts by key (`O(log n)`), destroying visit history order.',
      '- **Bonus:** `new LinkedHashMap<>(16, 0.75f, true)` tracks **most-recently-accessed** order (ideal for “recently viewed” lists & LRU caches!).',
    ].join('\n'),
    codeSnippet: `// LinkedHashMap preserves exact insertion order at O(1) speed!
Map<String, String> visited = new LinkedHashMap<>();
visited.put("/home", "10:00");
visited.put("/products", "10:02");
visited.put("/cart", "10:05");
System.out.println("Visited order: " + visited.keySet()); // [/home, /products, /cart]

// Bonus: 3rd param true = ACCESS order (re-visited page moves to the end!)
Map<String, String> recent = new LinkedHashMap<>(16, 0.75f, true);
recent.put("/a", "1");
recent.put("/b", "2");
recent.get("/a");                                         // Moves /a to end!
System.out.println("Recent order: " + recent.keySet());   // [/b, /a]`,
    rubric: ['Chooses LinkedHashMap', 'Explains why HashMap and TreeMap don’t fit', 'Mentions accessOrder bonus'],
    tags: ['Collections', 'Scenario', 'LinkedHashMap'],
  }),
  q({
    questionId: 'CJ-JCF-040',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Sorting scenario: You have a `HashMap` containing employee IDs and names. You need to display the entries in ascending order of employee IDs. Which collection would you use? How would you sort the map entries?',
    hint: 'Two great options: wrap in **`new TreeMap<>(hashMap)`** (continuously sorted) or sort `entrySet().stream().sorted(Map.Entry.comparingByKey())` (one-off display)!',
    mentalModel:
      'I give both clean options depending on whether sorting is **continuous** or a **one-off display**. If I always need the map maintained in sorted key order, I pass it to **`new TreeMap<>(map)`** (`O(n log n)`). If I only need to *print or return* entries sorted once while keeping `HashMap`’s `O(1)` lookup, I stream `entrySet()` with **`Map.Entry.comparingByKey()`** (and collect into a **`LinkedHashMap`** if I want a sorted `Map` snapshot back!).',
    answerMarkdown: [
      '- **Option 1 (always sorted):** `Map<Integer, String> sorted = new TreeMap<>(empMap);`',
      '- **Option 2 (one-off display):** `empMap.entrySet().stream().sorted(Map.Entry.comparingByKey()).forEach(...)`',
      '- **Option 3 (sort by VALUE instead):** Stream `entrySet()` with `Map.Entry.comparingByValue()` into a `LinkedHashMap`.',
    ].join('\n'),
    codeSnippet: `Map<Integer, String> empMap = Map.of(105, "Zara", 101, "Asha", 103, "Ravi");

// Approach 1: TreeMap keeps keys sorted automatically
Map<Integer, String> sortedByKey = new TreeMap<>(empMap); // {101=Asha, 103=Ravi, 105=Zara}

// Approach 2: Stream + comparingByKey() into LinkedHashMap (great for one-off sorting)
Map<Integer, String> ordered = empMap.entrySet().stream()
    .sorted(Map.Entry.comparingByKey())
    .collect(Collectors.toMap(
        Map.Entry::getKey,
        Map.Entry::getValue,
        (a, b) -> a,
        LinkedHashMap::new // Preserves sorted order!
    ));`,
    rubric: ['Shows TreeMap conversion', 'Shows Stream comparingByKey() with LinkedHashMap'],
    tags: ['Collections', 'Scenario', 'Sorting'],
  }),
  q({
    questionId: 'CJ-JCF-041',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Unique email scenario: You are developing a registration system where every email address must be unique. Which collection would you use to prevent duplicate email addresses? Why?',
    hint: '**`HashSet<String>`** (normalize `.trim().toLowerCase()`!) — and add the **database `UNIQUE` constraint** caveat!',
    mentalModel:
      'In Java memory, **`HashSet<String>`** is the ideal fit: `set.add(email)` checks and inserts in **`O(1)`** average time, returning `false` automatically if the email already exists. Two senior-level caveats I *always* mention: **(1)** normalize emails first (`.trim().toLowerCase(Locale.ROOT)`) because `"User@Mail.com"` and `"user@mail.com"` are different Strings in `HashSet`, and **(2)** in a real multi-instance backend, an in-memory `HashSet` isn’t enough — enforce uniqueness with a **`UNIQUE` index in PostgreSQL** to survive restarts and race conditions!',
    answerMarkdown: [
      '- **In-memory collection:** **`HashSet<String>`** (`O(1)` `add()`/`contains()`).',
      '- **Normalization trap:** Lowercase & trim before adding so `A@B.com` and `a@b.com` match.',
      '- **Production truth:** Always enforce **`UNIQUE`** constraint in the **database** (Java `HashSet` only covers one JVM instance and is lost on restart).',
    ].join('\n'),
    codeSnippet: `// In-memory HashSet: O(1) duplicate prevention
Set<String> registeredEmails = new HashSet<>();

boolean register(String rawEmail) {
    // Normalize FIRST — otherwise "User@Mail.com" and "user@mail.com" look different!
    String normalized = rawEmail.trim().toLowerCase(Locale.ROOT);
    return registeredEmails.add(normalized); // true if new, false if duplicate!
}

System.out.println(register("Asha@Example.com"));   // true
System.out.println(register(" asha@example.com ")); // false (caught as duplicate!)`,
    rubric: ['Chooses HashSet (O(1))', 'Mentions case normalization & DB UNIQUE constraint'],
    tags: ['Collections', 'Scenario', 'HashSet'],
  }),
  q({
    questionId: 'CJ-JCF-042',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Priority processing scenario: You are developing a hospital management system where emergency patients must be treated before normal patients. Which collection would you use to process patients based on priority?',
    hint: '**`PriorityQueue<Patient>`** with a tie-breaking **FIFO sequence number** so two equal-priority emergencies are treated in arrival order!',
    mentalModel:
      '**`PriorityQueue<Patient>`** backed by a custom `Comparator`! Lower severity number (say, `1 = CRITICAL`, `2 = URGENT`, `3 = NORMAL`) comes off the heap first in **`O(log n)`**. And here’s a great real-world detail interviewers love: `PriorityQueue` is **not FIFO on ties** — so I include a monotonic **`arrivalSeq`** field as a tie-breaker (`Comparator.comparingInt(Patient::severity).thenComparingLong(Patient::arrivalSeq)`). That guarantees critical patients always jump the line *and* earlier critical patients are treated before later ones!',
    answerMarkdown: [
      '- **Choice:** **`PriorityQueue<Patient>`** (`O(log n)` `offer`/`poll`, `O(1)` `peek`).',
      '- **Tie-breaker:** Add `arrivalSeq` (`AtomicLong`) because `PriorityQueue` does **not** guarantee FIFO order among equal priorities!',
      '- **Thread-safe alternative:** `PriorityBlockingQueue<Patient>` when multiple triage desks/doctors share the queue.',
    ].join('\n'),
    codeSnippet: `record Patient(String name, int severity, long arrivalSeq) {} // 1 = Emergency, 3 = Normal

Comparator<Patient> triageOrder = Comparator
    .comparingInt(Patient::severity)         // Emergencies first (1 < 3)
    .thenComparingLong(Patient::arrivalSeq); // Fair FIFO order within same severity!

Queue<Patient> triage = new PriorityQueue<>(triageOrder);
triage.offer(new Patient("Normal A", 3, 1));
triage.offer(new Patient("Emergency B", 1, 2));
triage.offer(new Patient("Emergency C", 1, 3));

System.out.println(triage.poll().name()); // "Emergency B" (lowest severity, earliest arrival!)
System.out.println(triage.poll().name()); // "Emergency C"`,
    rubric: ['Chooses PriorityQueue with Comparator', 'Adds FIFO tie-breaker (and/or PriorityBlockingQueue)'],
    tags: ['Collections', 'Scenario', 'PriorityQueue'],
  }),
  q({
    questionId: 'CJ-JCF-043',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Task scheduling scenario: You have multiple tasks with different priorities. The highest-priority task should always be processed first. How would you implement this using `PriorityQueue`?',
    hint: 'Default `PriorityQueue` is a **min-heap**! Reverse the comparator (`Comparator.comparingInt(Task::priority).reversed()`) when higher number = higher priority.',
    mentalModel:
      'I clarify what “highest priority” means first: Java’s `PriorityQueue` is a **min-heap** by default, so if priority `10` beats priority `1`, you must pass a **max-heap `Comparator`** (`.reversed()`). Then enqueue tasks with `offer()`, drain them with `while (!pq.isEmpty()) pq.poll()` — **never** with a `for-each` loop, which reads raw heap-array order rather than priority order!',
    answerMarkdown: [
      '- **Min-heap default:** Smallest value dequeues first.',
      '- **Max-heap for higher number = higher priority:** `Comparator.comparingInt(Task::priority).reversed()`.',
      '- **Always drain via `poll()`** (not `for-each` iteration).',
    ].join('\n'),
    codeSnippet: `record Task(String name, int priority) {} // Higher number = higher priority

PriorityQueue<Task> scheduler = new PriorityQueue<>(
    Comparator.comparingInt(Task::priority).reversed() // Max-heap!
);
scheduler.offer(new Task("Cleanup logs", 1));
scheduler.offer(new Task("Fix outage", 10));
scheduler.offer(new Task("Deploy feature", 5));

while (!scheduler.isEmpty()) {
    Task next = scheduler.poll(); // Fix outage(10) -> Deploy feature(5) -> Cleanup logs(1)
    System.out.println("Running: " + next.name());
}`,
    rubric: ['Uses reversed comparator for max-heap', 'Drains with poll() rather than for-each'],
    tags: ['Collections', 'Scenario', 'PriorityQueue'],
  }),
  q({
    questionId: 'CJ-JCF-044',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Employee sorting scenario: You have a list of employees and need to sort them by salary. Sometimes ascending order and sometimes descending order. Would you use `Comparable` or `Comparator`? Explain your implementation.',
    hint: '**`Comparator`** — clean, reusable `bySalaryAsc` and `bySalaryAsc.reversed()`, without hard-coding salary into `Employee`!',
    mentalModel:
      'I’d use **`Comparator`**! `Employee` shouldn’t be locked into salary as its single “natural” identity (most teams prefer `id` for `Comparable`, or no `Comparable` at all). With `Comparator.comparingDouble(Employee::salary)` (or `comparing(Employee::salary)` for `BigDecimal` money!), switching between ascending and descending is literally calling **`.reversed()`**, and you can chain `.thenComparing(Employee::name)` for deterministic tie-breaking.',
    answerMarkdown: [
      '- **Choice:** **`Comparator`** (supports multiple dynamic orderings without touching `Employee`).',
      '- **Bonus tip:** Use **`BigDecimal`** instead of `double` for real money/salary fields!',
    ].join('\n'),
    codeSnippet: `record Employee(int id, String name, BigDecimal salary) {}

Comparator<Employee> bySalaryAsc = Comparator
    .comparing(Employee::salary)
    .thenComparing(Employee::name); // Stable tie-breaker!

Comparator<Employee> bySalaryDesc = Comparator
    .comparing(Employee::salary)
    .reversed()
    .thenComparing(Employee::name);

List<Employee> list = new ArrayList<>(List.of(
    new Employee(1, "Ravi", new BigDecimal("80000")),
    new Employee(2, "Asha", new BigDecimal("95000"))
));

list.sort(bySalaryAsc);  // Ravi (80000), Asha (95000)
list.sort(bySalaryDesc); // Asha (95000), Ravi (80000)`,
    rubric: ['Chooses Comparator', 'Uses .reversed() and avoids floating-point Pitfalls (BigDecimal)'],
    tags: ['Collections', 'Scenario', 'Sorting'],
  }),
  q({
    questionId: 'CJ-JCF-045',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Concurrent modification scenario: You have an `ArrayList`, and two threads access it simultaneously. One thread adds elements while another iterates through it. What problems can occur? How would you solve them?',
    hint: '`ConcurrentModificationException`, **lost updates / `ArrayIndexOutOfBoundsException`**, or stale reads! Fix: `CopyOnWriteArrayList`, `synchronizedList` (with lock around iteration), or `ConcurrentLinkedQueue`.',
    mentalModel:
      'Because `ArrayList` isn’t thread-safe, you can hit **three bugs**: **(1)** **`ConcurrentModificationException`** from the fail-fast iterator’s `modCount` check; **(2)** **data corruption, `null` slots, lost writes, or `ArrayIndexOutOfBoundsException`** if one thread resizes `elementData[]` while another reads it; and **(3)** **memory visibility issues** (the reader thread seeing stale cached data). I choose the fix based on the read/write ratio: **`CopyOnWriteArrayList`** when reads dominate and writes are rare; **`Collections.synchronizedList`** wrapped in a `synchronized (list)` block around the *entire* iteration when writes are frequent; or **`ConcurrentLinkedQueue`** if order/FIFO matters without indexed access.',
    answerMarkdown: [
      '- **Problems:** `ConcurrentModificationException`, lost updates, `ArrayIndexOutOfBoundsException` during resize, stale CPU-cached reads.',
      '- **Fixes by workload:**',
      '  1. **Read-heavy, rare writes:** **`CopyOnWriteArrayList`** (lock-free snapshot iteration).',
      '  2. **Frequent writes:** `Collections.synchronizedList(new ArrayList<>())` + **external `synchronized (list)` block around the entire loop**.',
      '  3. **Queue/producer-consumer:** `ConcurrentLinkedQueue` / `LinkedBlockingQueue`.',
    ].join('\n'),
    codeSnippet: `// Fix 1 (Read-heavy): CopyOnWriteArrayList — no lock needed when iterating!
List<String> listeners = new CopyOnWriteArrayList<>();
// Thread A adds safely; Thread B iterates an immutable snapshot with ZERO CME.

// Fix 2 (Write-heavy): synchronizedList + manual lock around iteration!
List<String> shared = Collections.synchronizedList(new ArrayList<>());
synchronized (shared) {
    for (String item : shared) {
        System.out.println(item); // Entire iteration protected by mutex
    }
}`,
    rubric: ['Lists CME + visibility + corruption risks', 'Matches CopyOnWriteArrayList vs synchronizedList+block to workload'],
    tags: ['Collections', 'Scenario', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-JCF-046',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Thread-safe collection scenario: Multiple threads are reading and writing data into a shared `HashMap`. Why is `HashMap` not suitable? Would you choose `Hashtable`, `Collections.synchronizedMap()`, or `ConcurrentHashMap`?',
    hint: '**`ConcurrentHashMap`**! Explain why `HashMap` corrupts data and why `Hashtable`/`synchronizedMap` become single-lock bottlenecks.',
    mentalModel:
      '`HashMap` isn’t thread-safe: concurrent writes cause **lost updates, corrupted buckets, wrong `size()`, stale visibility, and `ConcurrentModificationException`** (and even infinite CPU loops during concurrent resize in Java 7!). Between the three thread-safe options, **`ConcurrentHashMap`** wins almost every time: **`Hashtable`** is legacy and locks the entire table on every call; **`Collections.synchronizedMap()`** also uses a single coarse mutex *and* still demands manual `synchronized (map)` blocks during iteration. **`ConcurrentHashMap`** delivers **lock-free reads**, **CAS + per-bucket locking** for parallel writes, safe weakly consistent iteration, and atomic methods like `compute()` and `merge()`.',
    answerMarkdown: [
      '- **Why `HashMap` fails:** Race conditions, lost updates, corrupted internal links, stale reads, CME.',
      '- **Choice:** **`ConcurrentHashMap`** (unless you *explicitly* need `null` keys/values — then `synchronizedMap` with disciplined locking).',
      '- **Why it beats `Hashtable` & `synchronizedMap`:** Parallel lock-free reads, fine-grained per-bucket locking, no manual lock for iteration, atomic `computeIfAbsent()`/`merge()`.',
    ].join('\n'),
    codeSnippet: `// Preferred for concurrent read/write maps:
ConcurrentHashMap<String, UserSession> sessions = new ConcurrentHashMap<>();

// Atomic lazy initialization — prevents duplicate creation under race!
UserSession session = sessions.computeIfAbsent(token, t -> createSession(t));

// Safe iteration with ZERO external locking:
sessions.forEach((k, v) -> evictIfExpired(k, v));`,
    rubric: ['Explains HashMap concurrency bugs', 'Picks ConcurrentHashMap and justifies over Hashtable/synchronizedMap'],
    tags: ['Collections', 'Scenario', 'Concurrency', 'HashMap'],
  }),
  q({
    questionId: 'CJ-JCF-047',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'CopyOnWriteArrayList scenario: Your application has 100 threads frequently reading a list, but modifications happen very rarely. Would `CopyOnWriteArrayList` be a good choice? What are its advantages and disadvantages?',
    hint: '**Ideal textbook fit!** Lock-free `O(1)` reads + zero CME; downside = every single write **copies the entire array** (`O(n)`).',
    mentalModel:
      'Yes — that is the **exact textbook sweet spot** for `CopyOnWriteArrayList`! Real examples include **event listeners, feature-flag allowlists, or routing rules** read by 100 threads/sec and updated once an hour. On every write (`add`/`remove`), it acquires a lock, **copies the entire backing array** with the change, and swaps the `volatile` reference atomically. That means all 100 reader threads read **100% lock-free with zero contention and zero `ConcurrentModificationException`**. The flip side: if the list is *huge* or written *frequently*, copying the entire array on every write spikes CPU and GC allocations — and active iterators read a **snapshot**, so they won’t see brand-new writes until the next loop.',
    answerMarkdown: [
      '- **Verdict:** **Yes — ideal fit!**',
      '- **Advantages:** 100% **lock-free reads**, zero contention under 100+ threads, **never throws `ConcurrentModificationException`**, safe immutable snapshots.',
      '- **Disadvantages:** Every write copies the **entire array** (`O(n)` time + GC churn), high memory spikes if list is large, **eventual visibility** (in-flight iterators see stale snapshot).',
    ].join('\n'),
    codeSnippet: `// Ideal use case: listener registry (millions of reads, rare register/unregister)
private final List<OrderListener> listeners = new CopyOnWriteArrayList<>();

public void register(OrderListener listener) {
    listeners.add(listener);          // Rare write: copies small array once under lock
}

public void publishOrder(Order order) {
    for (OrderListener l : listeners) {
        l.onOrder(order);             // 100 threads read simultaneously — ZERO locking!
    }
}`,
    rubric: ['Confirms ideal fit', 'Balances lock-free reads/no CME vs O(n) write copy/GC/stale snapshot'],
    tags: ['Collections', 'Scenario', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-JCF-048',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'LRU Cache scenario: You need to maintain the 5 most recently used items. When a new item is added beyond the limit, the least recently used item should be removed. How would you implement an LRU cache using `LinkedHashMap`?',
    hint: 'Pass **`accessOrder = true`** to `super(cap, 0.75f, true)` AND override **`removeEldestEntry()`** returning `size() > capacity`!',
    mentalModel:
      'One of the **best 10-line implementations in Core Java**! Extend `LinkedHashMap<K, V>`, pass **`accessOrder = true`** as the 3rd constructor argument so every `get()` or `put()` moves the touched key to the **most-recently-used tail**, and override **`removeEldestEntry(Map.Entry<K, V> eldest)`** to return **`size() > capacity`**. The moment a 6th entry is inserted, `LinkedHashMap` automatically evicts the head (least-recently-used item) in **`O(1)`** time! (Production caveat: `LinkedHashMap` isn’t thread-safe, so wrap access or use **Caffeine** in production Spring services.)',
    answerMarkdown: [
      '1. Set **`accessOrder = true`** in `super(capacity, 0.75f, true)` (moves accessed entries to tail on `get` & `put`).',
      '2. Override **`removeEldestEntry()`** → `return size() > maxEntries;`.',
      '3. **Complexity:** **`O(1)`** `get` and `put`!',
      '4. **Production caveat:** Wrap with `Collections.synchronizedMap()` (or prefer **Caffeine** for TTL, metrics, and lock-free concurrency).',
    ].join('\n'),
    codeSnippet: `public class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int maxEntries;

    public LruCache(int maxEntries) {
        // 3rd param 'true' = ACCESS order (moves key to tail on get() & put()!)
        super(maxEntries, 0.75f, true);
        this.maxEntries = maxEntries;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > maxEntries; // Auto-evicts least-recently-used head at size 6!
    }
}

// Trace with capacity = 5:
// Put 1..5 -> [1, 2, 3, 4, 5]
// get(1)   -> [2, 3, 4, 5, 1] (1 moves to MRU tail!)
// put(6)   -> [3, 4, 5, 1, 6] (2 evicted as LRU head!)`,
    rubric: ['Sets accessOrder=true', 'Overrides removeEldestEntry with size() > capacity', 'Notes thread-safety / Caffeine caveat'],
    tags: ['Collections', 'Scenario', 'LinkedHashMap', 'Caching'],
  }),
  q({
    questionId: 'CJ-JCF-049',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'E-commerce product filtering scenario: You have thousands of products. Users want to filter products by category, remove duplicates, and sort them by price. Which collections would you choose for storing, filtering, and sorting the products? Explain your design.',
    hint: 'Index by category with **`Map<String, List<Product>>`**, deduplicate with **`HashSet<Product>`** (on `productId`), and sort via **`Comparator.comparing(Product::price)`** (or `TreeSet` if pre-sorted!).',
    mentalModel:
      'I break this cleanly into **three responsibilities** so each collection does what it’s fastest at: **(1) Storage & category lookup:** index products in a **`Map<String, List<Product>>`** (category → products) so filtering by category is **`O(1)`** instead of scanning thousands of items on every request. **(2) Deduplication:** store or pass candidates through a **`HashSet<Product>`** (with `equals`/`hashCode` based strictly on `productId`) — or **`LinkedHashSet`** if preserving order matters. **(3) Sorting by price:** sort the filtered result list using **`list.sort(Comparator.comparing(Product::price))`** (`O(k log k)` on only the matching category!). Note that in a production e-commerce backend with millions of products, push filtering/deduplication/sorting into **PostgreSQL indexes** or **Elasticsearch/OpenSearch** instead of RAM.',
    answerMarkdown: [
      '- **Store / category index:** `Map<String, List<Product>>` (`O(1)` category lookup).',
      '- **Remove duplicates:** `HashSet<Product>` (`equals`/`hashCode` by `productId`; or `Collectors.toMap` keyed by `productId`).',
      '- **Sort by price:** `Comparator.comparing(Product::price)` (avoid `TreeSet` keyed *only* on price — **trap:** two different products with the same price would look “equal” and one would be silently dropped!).',
      '- **Production note:** Push large-catalog search/filtering to **PostgreSQL** (`INDEX`) or **OpenSearch/Elasticsearch**.',
    ].join('\n'),
    codeSnippet: `// Filter by category (O(1) lookup) -> deduplicate by productId -> sort by price
List<Product> query(Map<String, List<Product>> byCategory, String category) {
    Set<Product> unique = new HashSet<>(byCategory.getOrDefault(category, List.of()));
    List<Product> result = new ArrayList<>(unique);
    result.sort(Comparator.comparing(Product::price)
                          .thenComparing(Product::id)); // Stable tie-break!
    return result;
}`,
    rubric: ['Matches Map/Set/Comparator to each requirement', 'Warns against TreeSet dropping same-price products'],
    tags: ['Collections', 'Scenario', 'SystemDesign'],
  }),
  q({
    questionId: 'CJ-JCF-050',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Student management system scenario: You need to (1) store all student records, (2) search by roll number, (3) prevent duplicate emails, (4) display students alphabetically, and (5) process students by priority. Which Java collections would you use for each requirement? Explain why.',
    hint: 'Map **each of the 5 access patterns** to its exact optimal JCF structure — `ArrayList`, `HashMap`, `HashSet`, `TreeSet`/`Comparator`, `PriorityQueue`!',
    mentalModel:
      'I walk through all five requirements one-by-one and tie every single choice directly to its **Big-O complexity** and **contract**: **(1) Store all records:** `ArrayList<Student>` — compact memory, fast full iteration, `O(1)` append. **(2) Search by roll number:** `HashMap<String, Student>` — `O(1)` instant lookup by key. **(3) Prevent duplicate emails:** `HashSet<String>` (with normalized lowercase emails) — `O(1)` uniqueness check. **(4) Display alphabetically:** `TreeSet<Student>` with `Comparator.comparing(Student::name).thenComparing(Student::rollNo)` — **notice the `rollNo` tie-breaker** so two students both named “Rahul” aren’t silently collapsed into one! (Or sort a copy of the `ArrayList` on demand.) **(5) Process by priority:** `PriorityQueue<Student>` with priority `Comparator` — `O(log n)` enqueue/dequeue so the highest-priority student is always served next.',
    answerMarkdown: [
      '| Requirement | Best Collection | Complexity | Key Reason / Gotcha |',
      '| :--- | :--- | :--- | :--- |',
      '| 1. Store all student records | **`ArrayList<Student>`** | `O(1)` append | Compact, cache-friendly iteration |',
      '| 2. Search by roll number | **`HashMap<String, Student>`** | **`O(1)`** lookup | Keyed directly by unique `rollNo` |',
      '| 3. Prevent duplicate emails | **`HashSet<String>`** | **`O(1)`** check | Normalize `.toLowerCase()` first! |',
      '| 4. Display alphabetically | **`TreeSet<Student>`** *(or `list.sort`)* | `O(log n)` / `O(n log n)` | Include **`rollNo` tie-breaker** so same-name students aren’t dropped! |',
      '| 5. Process by priority | **`PriorityQueue<Student>`** | `O(log n)` offer/poll | Drain via `poll()`, not `for-each` |',
    ].join('\n'),
    codeSnippet: `class StudentRegistry {
    private final List<Student> allRecords = new ArrayList<>();
    private final Map<String, Student> byRollNo = new HashMap<>();
    private final Set<String> usedEmails = new HashSet<>();
    private final Set<Student> alphabetical = new TreeSet<>(
        Comparator.comparing(Student::name).thenComparing(Student::rollNo) // Tie-breaker!
    );
    private final Queue<Student> priorityQueue = new PriorityQueue<>(
        Comparator.comparingInt(Student::priority).reversed()
    );

    public boolean register(Student s) {
        String email = s.email().trim().toLowerCase(Locale.ROOT);
        if (!usedEmails.add(email)) return false; // Duplicate email rejected in O(1)
        allRecords.add(s);
        byRollNo.put(s.rollNo(), s);
        alphabetical.add(s);
        priorityQueue.offer(s);
        return true;
    }
}`,
    rubric: ['Maps all 5 requirements accurately with reasons', 'Adds tie-breaker for alphabetical TreeSet & lowercase email check'],
    tags: ['Collections', 'Scenario', 'SystemDesign'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-JCF-051',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In Java 8+, a `HashMap` bucket reaches **9 colliding keys**, while the table capacity is still **16**. What happens to that bucket?',
    hint: 'There are **TWO** conditions required for `HashMap` to treeify a bucket!',
    mentalModel:
      'One of the **most frequently missed `HashMap` interview questions**! Most candidates remember `TREEIFY_THRESHOLD = 8`, but forget **`MIN_TREEIFY_CAPACITY = 64`**. When capacity is only `16` (or `32`), `HashMap` **resizes (doubles) the table** instead of converting the bucket to a Red-Black Tree — because spreading entries across more buckets is cheaper and faster than managing tree nodes on a tiny table!',
    answerMarkdown: 'Both conditions must hold: **bucket size ≥ 8 AND table capacity ≥ 64**. At capacity `16`, `HashMap` calls `resize()` to double capacity to `32` instead of treeifying.',
    codeSnippet: `// OpenJDK HashMap.treeifyBin():
// BOTH conditions must hold before linked list converts to Red-Black Tree:
//   1. Bucket chain length >= TREEIFY_THRESHOLD (8)
//   2. Table capacity      >= MIN_TREEIFY_CAPACITY (64)
if (tab == null || (n = tab.length) < MIN_TREEIFY_CAPACITY) {
    resize(); // Capacity is only 16 (< 64) -> DOUBLES table to 32 instead of treeifying!
} else {
    // Convert linked-list bucket into a Red-Black Tree (O(log n) worst-case!)
}`,
    options: [
      { id: 'A', text: 'It immediately converts the bucket into a Red-Black Tree' },
      { id: 'B', text: 'It resizes (doubles) the table instead of treeifying, because capacity < 64' },
      { id: 'C', text: 'It throws a `HashCollisionException`' },
      { id: 'D', text: 'It overwrites the oldest colliding key' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows both TREEIFY_THRESHOLD=8 and MIN_TREEIFY_CAPACITY=64'],
    tags: ['Collections', 'MCQ', 'HashMap', 'Trap'],
  }),
  q({
    questionId: 'CJ-JCF-052',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the output of:\n`List<Integer> list = new ArrayList<>(List.of(10, 20, 30)); list.remove(1); System.out.println(list);`?',
    hint: 'Watch overload resolution: `int` primitive vs `Object`!',
    mentalModel:
      'Because `1` is a primitive `int`, Java binds directly to **`List.remove(int index)`** — removing the element at index **`1`** (`20`), leaving **`[10, 30]`**. To remove the numeric *value* `1`, you must call `list.remove(Integer.valueOf(1))`.',
    answerMarkdown: '`remove(1)` invokes `remove(int index)`, which deletes `20` at index 1 and leaves `[10, 30]`.',
    codeSnippet: `List<Integer> list = new ArrayList<>(List.of(10, 20, 30));

// Primitive int '1' binds to remove(int INDEX), NOT remove(Object)!
list.remove(1);                  // Removes 20 at index 1!
System.out.println(list);        // Output: [10, 30]

// To search & remove the numeric VALUE 1 instead:
boolean found = list.remove(Integer.valueOf(1)); // false (1 not in list)`,
    options: [
      { id: 'A', text: '`[10, 20, 30]`' },
      { id: 'B', text: '`[10, 30]`' },
      { id: 'C', text: '`[20, 30]`' },
      { id: 'D', text: 'Throws `IndexOutOfBoundsException`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Resolves remove(int) overload correctly'],
    tags: ['Collections', 'MCQ', 'ArrayList', 'Trap'],
  }),
  q({
    questionId: 'CJ-JCF-053',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you add `null` as the **very first** element to a default `new TreeSet<>()` in Java 17?',
    hint: 'Even with 1 element, `TreeMap.put()` calls `compare(key, key)` in Java 7+!',
    mentalModel:
      'In Java 6, the very first `null` used to sneak in and fail only on the 2nd insert — **since Java 7**, `TreeMap` calls `Objects.requireNonNull` via comparing `key` with itself (`compare(key, key)`), so adding `null` to a natural-order `TreeSet` throws **`NullPointerException` immediately on the very first `add()`**!',
    answerMarkdown: '`TreeSet` (backed by `TreeMap`) rejects `null` immediately with `NullPointerException`, even when empty.',
    codeSnippet: `TreeSet<String> ts = new TreeSet<>();
try {
    ts.add(null); // Java 7+ compares key with itself -> throws NPE immediately!
} catch (NullPointerException e) {
    System.out.println("TreeSet rejected first null immediately!");
}

// HashSet allows one null (stored in bucket 0 of its backing HashMap):
Set<String> hs = new HashSet<>();
System.out.println("HashSet add(null): " + hs.add(null)); // true`,
    options: [
      { id: 'A', text: 'Succeeds; only fails when a second element is added' },
      { id: 'B', text: 'Throws `NullPointerException` immediately' },
      { id: 'C', text: 'Silently ignores `null` and returns `false`' },
      { id: 'D', text: 'Stores `null` permanently at the end of the set' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows TreeSet rejects null immediately in Java 7+'],
    tags: ['Collections', 'MCQ', 'TreeSet', 'Trap'],
  }),
  q({
    questionId: 'CJ-JCF-054',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does `ConcurrentHashMap` forbid `null` values (unlike `HashMap`)?',
    hint: 'Think about calling `map.get(k)` and then `map.containsKey(k)` from a thread while other threads are writing!',
    mentalModel:
      'In single-threaded `HashMap`, if `map.get(key)` returns `null`, you can safely call `map.containsKey(key)` to check whether the key is absent or mapped to `null`. In **`ConcurrentHashMap`**, another thread could modify the key *between* `get()` and `containsKey()`, making a `null` return **fundamentally ambiguous**. So Doug Lea banned both `null` keys and `null` values outright.',
    answerMarkdown: 'In a concurrent map, `get(k) == null` must unambiguously mean **“key is not present”** because a follow-up `containsKey(k)` check can race with another thread.',
    codeSnippet: `ConcurrentHashMap<String, String> chm = new ConcurrentHashMap<>();

// Because null values are FORBIDDEN, get(k) == null UNAMBIGUOUSLY means "absent"!
String val = chm.get("session-42");
if (val == null) {
    System.out.println("Guaranteed absent at the moment of get() — no race!");
}`,
    options: [
      { id: 'A', text: 'Because `null` cannot be hashed by 64-bit JVMs' },
      { id: 'B', text: 'Because `get(k) == null` would be ambiguous between “absent” and “mapped to null” under concurrent edits' },
      { id: 'C', text: 'Because `synchronized` blocks cannot lock on null objects' },
      { id: 'D', text: 'Because `ConcurrentHashMap` stores entries sorted in a tree' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains concurrency ambiguity between absent vs null value'],
    tags: ['Collections', 'MCQ', 'Concurrency', 'Trap'],
  }),
];
