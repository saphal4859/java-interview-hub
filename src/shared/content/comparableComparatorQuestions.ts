import type { Question } from '../types.js';

const TS = '2026-12-29T08:30:00.000Z';
const BATCH = 'CJ-CVC-19';
const CONCEPT = 'core-java.collections.comparable-vs-comparator';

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
    tags: ['Comparable', 'Comparator', 'Sorting', 'Collections'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const COMPARABLE_COMPARATOR_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-CVC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `Comparable` in Java, and why do we use it?',
    hint: 'Interface in **`java.lang`** implemented **inside** a class to define its **single natural ordering** via `compareTo(T o)`.',
    mentalModel:
      '**`Comparable<T>`** (in `java.lang`) is the interface a class implements **on itself** to declare its **one default, natural ordering** — just like `Integer` orders numerically, `String` orders lexicographically, and `LocalDate` orders chronologically. We use it so standard sorting methods (`Collections.sort(list)`, `list.sort(null)`, `Arrays.sort(arr)`) and sorted collections (`TreeSet`, `TreeMap`) know how to arrange instances automatically without requiring the caller to supply sorting logic every time.',
    answerMarkdown: [
      '- **Package:** `java.lang.Comparable<T>`',
      '- **Method:** `int compareTo(T o)`',
      '- **Purpose:** Defines a class’s **single natural ordering** internally.',
      '- **Built-in examples:** `String`, `Integer`, `BigDecimal`, `LocalDate`, `UUID`.',
      '- **Works with:** `Collections.sort(list)`, `Arrays.sort(arr)`, `new TreeSet<>()`, `new TreeMap<>()`, `stream().sorted()`.',
    ].join('\n'),
    codeSnippet: `// Domain class defines its single natural order (by employee ID):
public record Employee(int id, String name, double salary) implements Comparable<Employee> {
    @Override
    public int compareTo(Employee other) {
        return Integer.compare(this.id, other.id); // Safe! Never subtract (overflow risk)
    }
}

List<Employee> list = new ArrayList<>(List.of(
    new Employee(103, "Zara", 90_000),
    new Employee(101, "Asha", 80_000)
));
Collections.sort(list); // Uses Employee.compareTo() automatically -> [101 Asha, 103 Zara]`,
    rubric: ['States java.lang package & compareTo(T)', 'Explains single natural ordering & auto-compatibility with sort/TreeSet'],
    tags: ['Comparable', 'Sorting'],
  }),
  q({
    questionId: 'CJ-CVC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `Comparator` in Java, and why do we use it?',
    hint: 'Functional interface in **`java.util`** defined **outside** the target class to create **unlimited custom / multi-field sorting strategies**.',
    mentalModel:
      '**`Comparator<T>`** (a `@FunctionalInterface` in `java.util`) lets you define **external, pluggable sorting strategies** without modifying the target class at all! Think of it like the **Strategy Pattern** (and following **Open/Closed Principle**): your `Employee` class stays clean and untouched, while callers can sort the same list by salary, by name, by joining date, or by department-then-salary-descending using crisp Java 8+ factory methods like `Comparator.comparing(...)`, `.thenComparing(...)`, and `.reversed()`.',
    answerMarkdown: [
      '- **Package:** `java.util.Comparator<T>` (`@FunctionalInterface`).',
      '- **Abstract method:** `int compare(T o1, T o2)`.',
      '- **Why we use it:**',
      '  1. Define **multiple** sorting orders for the same class.',
      '  2. Sort **third-party / JDK classes** you cannot modify.',
      '  3. Chain multi-field & null-safe rules (`thenComparing`, `reversed`, `nullsFirst`, `nullsLast`).',
      '  4. Keeps domain classes decoupled from UI/report-specific sorting.',
    ].join('\n'),
    codeSnippet: `// Multiple external sorting strategies — Employee class itself is NEVER modified!
Comparator<Employee> byName = Comparator.comparing(
    Employee::name,
    String.CASE_INSENSITIVE_ORDER
);
Comparator<Employee> bySalaryDesc = Comparator
    .comparingDouble(Employee::salary)
    .reversed();

// Sort the exact same list different ways on demand:
employees.sort(byName);
System.out.println("By name:     " + employees);

employees.sort(bySalaryDesc);
System.out.println("By salary v: " + employees);

// Or return a sorted copy without mutating the original list:
List<Employee> snapshot = employees.stream().sorted(byName).toList();`,
    rubric: ['States java.util functional interface & compare(T, T)', 'Lists multiple orders + unmodifiable classes + chaining'],
    tags: ['Comparator', 'Sorting'],
  }),
  q({
    questionId: 'CJ-CVC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the key differences between `Comparable` and `Comparator`?',
    hint: 'Compare **package, method name, where defined, number of orders, class modification, and Java 8+ chaining helpers**.',
    mentalModel:
      'I always hit the six sharpest differences in 20 seconds: **package** (`java.lang` vs `java.util`), **method** (`compareTo(T)` vs `compare(T, T)`), **location** (inside the class vs external), **number of sort orders** (one natural order vs unlimited strategies), **modification required** (must edit the class vs leaves the class untouched — perfect for third-party classes!), and **ergonomics** (`Comparator` has rich Java 8+ default methods like `thenComparing()`, `reversed()`, and `nullsLast()`).',
    answerMarkdown: [
      '| Feature | `Comparable<T>` | `Comparator<T>` |',
      '| :--- | :--- | :--- |',
      '| **Package** | `java.lang` | `java.util` |',
      '| **Method** | `compareTo(T o)` | `compare(T o1, T o2)` |',
      '| **Implemented where?** | **Inside** the target class | **Outside** (separate class / lambda) |',
      '| **Ordering count** | **Single** natural order | **Multiple** custom orders |',
      '| **Modifies original class?** | **Yes** | **No** (Open/Closed Principle!) |',
      '| **Null / chaining helpers** | Manual inside `compareTo` | Built-in `nullsFirst()`, `nullsLast()`, `thenComparing()`, `reversed()` |',
      '| **Typical call** | `Collections.sort(list)` | `list.sort(comparator)` |',
    ].join('\n'),
    codeSnippet: `// Comparable: ONE single natural order baked inside Employee class
Collections.sort(employees);    // Uses Employee.compareTo(other)

// Comparator: UNLIMITED external strategies defined outside Employee
employees.sort(Comparator.comparing(Employee::name));
employees.sort(Comparator.comparingDouble(Employee::salary).reversed());

// Key mental rule:
//   - "What is the ONE default order of this object?" -> Comparable
//   - "How do callers want to sort it in different UI/reports?" -> Comparator`,
    rubric: ['Covers package, method, location, single vs multiple, modification'],
    tags: ['Comparable', 'Comparator', 'Comparison'],
  }),
  q({
    questionId: 'CJ-CVC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which method must be implemented in the `Comparable` interface?',
    hint: '**`public int compareTo(T o)`** — and explain why it takes **only 1 argument** (`this` vs `o`).',
    mentalModel:
      'You must implement **`public int compareTo(T o)`**. It takes **only one parameter** because it compares **`this`** (the current object) against **`o`** (the other object) — returning negative if `this < o`, `0` if equal in order, and positive if `this > o`. Note that `compareTo` is also expected to throw `NullPointerException` if `o` is `null`!',
    answerMarkdown: [
      '- **Signature:** `public int compareTo(T o)`',
      '- **1 parameter** because it compares **`this`** against **`o`**.',
      '- **Null contract:** Should throw **`NullPointerException`** if `o == null`.',
      '- **Best practice:** Delegate to safe helpers like `Integer.compare()`, `Double.compare()`, `Long.compare()`, or `String::compareTo` — never raw subtraction (`a - b`)!',
    ].join('\n'),
    codeSnippet: `class Order implements Comparable<Order> {
    private final long orderId;

    Order(long orderId) {
        this.orderId = orderId;
    }

    // Only 1 parameter because it compares 'this' against 'other':
    //   return < 0  -> this comes BEFORE other
    //   return == 0 -> this and other have equal sort rank
    //   return > 0  -> this comes AFTER other
    @Override
    public int compareTo(Order other) {
        return Long.compare(this.orderId, other.orderId); // Overflow-safe!
    }
}`,
    rubric: ['Exact signature compareTo(T o)', 'Explains this vs o + safe Integer/Long.compare'],
    tags: ['Comparable'],
  }),
  q({
    questionId: 'CJ-CVC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which method must be implemented in the `Comparator` interface?',
    hint: '**`public int compare(T o1, T o2)`** — the **only** abstract method required (even though `Comparator` also declares `equals(Object)`!).',
    mentalModel:
      'You must implement **`public int compare(T o1, T o2)`**, which compares two external objects **`o1` and `o2`**. A neat interview bonus: `Comparator` also declares `boolean equals(Object obj)` in its interface body, **yet it is still a `@FunctionalInterface`!** Why? Because every class in Java already inherits `equals(Object)` from `java.lang.Object`, so redeclaring an `Object` method doesn’t count as an extra abstract method — letting you write `Comparator` as a crisp lambda!',
    answerMarkdown: [
      '- **Signature:** `int compare(T o1, T o2)`',
      '- **2 parameters** because it lives *outside* both objects.',
      '- **Why still a `@FunctionalInterface`?** Because `equals(Object)` is inherited from `java.lang.Object`, leaving `compare` as the single abstract method!',
      '- **Bonus Java 8+ static/default helpers:** `comparing()`, `comparingInt()`, `thenComparing()`, `reversed()`, `naturalOrder()`, `nullsFirst()`, `nullsLast()`.',
    ].join('\n'),
    codeSnippet: `// 1. Explicit lambda implementing Comparator's single abstract method compare(o1, o2):
Comparator<String> byLength = (s1, s2) -> Integer.compare(s1.length(), s2.length());

// 2. Cleaner Java 8+ factory method equivalent:
Comparator<String> byLengthClean = Comparator.comparingInt(String::length);

List<String> words = new ArrayList<>(List.of("Spring", "Go", "Java", "Kubernetes"));
words.sort(byLengthClean);
System.out.println(words); // [Go, Java, Spring, Kubernetes]

// Note: Comparator also declares boolean equals(Object),
// yet stays a @FunctionalInterface because equals() is inherited from Object!`,
    rubric: ['Exact signature compare(T o1, T o2)', 'Explains @FunctionalInterface despite equals(Object)'],
    tags: ['Comparator'],
  }),
  q({
    questionId: 'CJ-CVC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is natural ordering in Java?',
    hint: 'The **single default, intuitive sort order** defined by a class’s **`Comparable.compareTo()`** implementation.',
    mentalModel:
      '**Natural ordering** is the one intuitive, default order that a class itself defines by implementing **`Comparable<T>`**. For numbers (`Integer`, `BigDecimal`), it’s ascending numeric value (`1, 2, 10`). For `String`, it’s **lexicographical (UTF-16 code-unit order)** — where uppercase `"Z"` comes *before* lowercase `"a"` (`65..90 < 97..122`)! For `LocalDate`, it’s earliest to latest. Anytime you call `Collections.sort(list)`, `stream().sorted()`, or create a `new TreeSet<>()` *without* passing a `Comparator`, Java uses natural ordering.',
    answerMarkdown: [
      '- **Definition:** The default order established by a class’s `compareTo()` implementation.',
      '- **Examples:** `Integer` (ascending numeric), `LocalDate` (chronological), `String` (**lexicographical UTF-16** — note `"B" < "a"`!).',
      '- **Used automatically by:** `Collections.sort(list)`, `Arrays.sort(arr)`, `stream().sorted()`, `TreeSet()`, `TreeMap()`, `PriorityQueue()`.',
      '- **Non-`Comparable` trap:** Calling `new TreeSet<>().add(obj)` on a class without `Comparable` throws **`ClassCastException`** at runtime!',
    ].join('\n'),
    codeSnippet: `// Default natural ordering for String is UTF-16 code-unit order:
//   'A'..'Z' (65..90) ALL come BEFORE 'a'..'z' (97..122)!
List<String> words = new ArrayList<>(List.of("banana", "Apple", "cherry", "apricot"));
Collections.sort(words);
System.out.println("Natural order:     " + words); // [Apple, apricot, banana, cherry]

// Override natural order when you want human-friendly alphabetical sorting:
words.sort(String.CASE_INSENSITIVE_ORDER);
System.out.println("Case-insensitive:  " + words); // [Apple, apricot, banana, cherry]`,
    rubric: ['Defines natural order via Comparable', 'Mentions String UTF-16 quirk or TreeSet ClassCastException'],
    tags: ['Comparable', 'Sorting'],
  }),
  q({
    questionId: 'CJ-CVC-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we define multiple sorting strategies using `Comparable`?',
    hint: '**No — a class can implement `compareTo()` only ONCE.** Use **`Comparator`** for multiple sorting strategies!',
    mentalModel:
      '**No.** A Java class can implement `Comparable<T>` with **only one `compareTo(T)` method**, so it can express **only a single natural ordering**. Trying to cram `if (sortBy.equals("salary")) ...` using static/global flags inside `compareTo()` breaks thread-safety, consistency, and `TreeSet`/`TreeMap` invariants! Whenever you need more than one sort order (by name, by salary, by date, ascending or descending), define separate **`Comparator<T>`** instances instead.',
    answerMarkdown: [
      '- **Answer:** **No** — a class has only one `compareTo()` implementation.',
      '- **Anti-pattern warning:** Never toggle `compareTo()` behavior using a mutable static flag (breaks thread safety & corrupts sorted sets/maps!).',
      '- **Right solution:** Keep one sensible natural order in `Comparable` (e.g., `id`) and create **`Comparator`** instances for every other sort strategy.',
    ].join('\n'),
    codeSnippet: `// WITHOUT Comparator: trying to switch sort mode using a static flag inside compareTo()
// breaks thread safety and silently corrupts any TreeSet/TreeMap using Employee!
//   static String SORT_MODE = "SALARY"; // ANTI-PATTERN — never do this!

// WITH Comparator: stateless, reusable, thread-safe strategy constants!
class EmployeeSort {
    static final Comparator<Employee> BY_ID     = Comparator.comparingInt(Employee::id);
    static final Comparator<Employee> BY_NAME   = Comparator.comparing(Employee::name);
    static final Comparator<Employee> BY_SALARY = Comparator.comparingDouble(Employee::salary);
}

// Callers pick whichever strategy they need without touching Employee:
employees.sort(EmployeeSort.BY_SALARY);
employees.sort(EmployeeSort.BY_NAME);`,
    rubric: ['Clearly answers No', 'Warns against mutable flag hack & recommends Comparator'],
    tags: ['Comparable', 'Comparator', 'Design'],
  }),
  q({
    questionId: 'CJ-CVC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do `compareTo()` and `compare()` work? What do their return values indicate?',
    hint: 'Only the **SIGN** matters (**`< 0`**, **`0`**, **`> 0`**) — *never* check `== -1` or `== 1`! Plus mention the **integer subtraction overflow bug**!',
    mentalModel:
      'Both methods return an `int`, and **only the sign matters** — never test for exact `-1` or `1` (for example, `"a".compareTo("d")` returns `-3`!). **Negative (`< 0`)** means the first object comes *before* the second (`a < b`). **Zero (`0`)** means both objects are *equal in sort order* (`a == b`). **Positive (`> 0`)** means the first object comes *after* the second (`a > b`). And I *always* mention the classic bug: **never write `return a.id - b.id;`** — if `a.id` is `-2_000_000_000` and `b.id` is `1_000_000_000`, integer overflow flips the sign! Always use **`Integer.compare(a.id, b.id)`**.',
    answerMarkdown: [
      '| Return Value | Meaning in `a.compareTo(b)` / `compare(a, b)` | Ascending Sort Placement |',
      '| :--- | :--- | :--- |',
      '| **`< 0`** (negative) | `a` is **less than** `b` | `a` comes **before** `b` |',
      '| **`== 0`** (zero) | `a` and `b` are **equal in order** | Same rank (TimSort preserves relative order) |',
      '| **`> 0`** (positive) | `a` is **greater than** `b` | `a` comes **after** `b` |',
      '',
      '**3 mandatory mathematical rules (violating breaks TimSort with `IllegalArgumentException`!):**',
      '1. **Antisymmetric:** `sgn(compare(a, b)) == -sgn(compare(b, a))`',
      '2. **Transitive:** `a > b` and `b > c` ⇒ `a > c`',
      '3. **Consistent on zeros:** `compare(a, b) == 0` ⇒ `sgn(compare(a, c)) == sgn(compare(b, c))`',
    ].join('\n'),
    codeSnippet: `// 1. NEVER use subtraction (a - b) — signed 32-bit integer overflow flips the sign!
int min = Integer.MIN_VALUE; // -2,147,483,648
System.out.println("Buggy (min - 1):       " + (min - 1));              // +2147483647 (WRONG!)
System.out.println("Safe Integer.compare:  " + Integer.compare(min, 1)); // -1 (CORRECT!)

// 2. NEVER check '== -1' or '== 1' — only the SIGN matters!
//    String.compareTo() returns the char difference, NOT always -1 or +1:
int diff = "a".compareTo("d");
System.out.println("a.compareTo(d) = " + diff); // -3 (NOT -1!)

if (diff < 0) {
    System.out.println("'a' comes before 'd'"); // Always test < 0, == 0, > 0!
}`,
    rubric: ['Explains <0, ==0, >0 sign semantics', 'Warns against subtraction overflow & checking == -1/1'],
    tags: ['Comparable', 'Comparator', 'Trap'],
  }),
  // Part 2: 7 Scenario-Based Questions
  q({
    questionId: 'CJ-CVC-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have an `Employee` class. How would you sort employees by ID using `Comparable`?',
    hint: 'Implement `Comparable<Employee>` and override `compareTo(Employee other)` using **`Integer.compare(this.id, other.id)`**.',
    mentalModel:
      'Have `Employee` implement **`Comparable<Employee>`** and override `compareTo(Employee other)` returning **`Integer.compare(this.id, other.id)`** (never `this.id - other.id`, which can overflow on extreme integers!). Then `Collections.sort(employees)`, `employees.sort(null)`, and `new TreeSet<>(employees)` all sort by `id` ascending automatically.',
    answerMarkdown: [
      '- Implement `Comparable<Employee>` on the `Employee` class.',
      '- Override `compareTo(Employee other)` using **`Integer.compare(this.id, other.id)`**.',
      '- Call `Collections.sort(employees)` (or `employees.sort(null)`).',
    ].join('\n'),
    codeSnippet: `public class Employee implements Comparable<Employee> {
    private final int id;
    private final String name;
    private final BigDecimal salary;

    public Employee(int id, String name, BigDecimal salary) {
        this.id = id;
        this.name = name;
        this.salary = salary;
    }

    @Override
    public int compareTo(Employee other) {
        return Integer.compare(this.id, other.id); // Overflow-safe natural order by ID!
    }
}

// Usage:
Collections.sort(employees); // Automatically sorted ascending by id!`,
    rubric: ['Implements Comparable<Employee> cleanly', 'Uses Integer.compare (no subtraction overflow)'],
    tags: ['Comparable', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CVC-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you sort the same `Employee` list by name and by salary using different `Comparator` implementations?',
    hint: 'Use **`Comparator.comparing(Employee::name)`** and **`Comparator.comparing(Employee::salary)`** (with `String.CASE_INSENSITIVE_ORDER` if names vary in case!).',
    mentalModel:
      'Leave `Employee` untouched and define separate reusable `Comparator<Employee>` constants — one using `Comparator.comparing(Employee::name, String.CASE_INSENSITIVE_ORDER)` (so `"asha"` and `"Zara"` sort naturally instead of uppercase-before-lowercase!) and one using `Comparator.comparing(Employee::salary)` (using `BigDecimal` for money, or `comparingDouble` if `double`). Then just pass whichever strategy you need to `employees.sort(...)` or `stream().sorted(...)`!',
    answerMarkdown: [
      '- **By name:** `Comparator.comparing(Employee::name, String.CASE_INSENSITIVE_ORDER)`',
      '- **By salary:** `Comparator.comparing(Employee::salary)` *(or `comparingDouble` for primitive `double`)*',
      '- Both are **stateless, reusable, and thread-safe**.',
    ].join('\n'),
    codeSnippet: `// Reusable external Comparators (Java 8+):
Comparator<Employee> byName = Comparator.comparing(
    Employee::name,
    String.CASE_INSENSITIVE_ORDER // Handles "asha" vs "Zara" naturally!
);
Comparator<Employee> bySalary = Comparator.comparing(Employee::salary);

employees.sort(byName);   // Alphabetical by name
employees.sort(bySalary); // Ascending by salary

// Or non-mutating via Streams (keeps original list order unchanged):
List<Employee> sortedCopy = employees.stream().sorted(bySalary).toList();`,
    rubric: ['Defines separate name & salary Comparators cleanly', 'Mentions case-insensitive or non-mutating stream option'],
    tags: ['Comparator', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CVC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if `compareTo()` returns `0` for two objects that are NOT equal according to `equals()`?',
    hint: '**CRITICAL `TreeSet` / `TreeMap` BUG!** Sorted collections treat `compareTo() == 0` as **DUPLICATES** and **silently drop (or overwrite) the second object!**',
    mentalModel:
      'This is one of the **most dangerous real-world bugs** with `Comparable`/`Comparator`! In `List.sort()`, returning `0` just leaves both items side-by-side (TimSort is stable). **HOWEVER, in `TreeSet` and `TreeMap`**, sorted collections ignore `equals()` completely and use **`compareTo() == 0` (or `compare() == 0`) to decide equality!** So if `Employee.compareTo()` compares *only* `salary`, and Asha (ID 101) and Ravi (ID 102) both earn ₹80,000, adding Ravi to a `TreeSet<Employee>` **silently discards Ravi** (`size == 1` instead of `2`)! And in a `TreeMap`, putting Ravi **overwrites Asha’s value**! Always add a unique **tie-breaker** (like `.thenComparingInt(Employee::id)`) so `compareTo() == 0` stays **consistent with `equals()`**.',
    answerMarkdown: [
      '- **In `List.sort()`:** Both stay in the list (TimSort preserves relative order — harmless).',
      '- **In `TreeSet`:** The second object is **silently dropped** as a “duplicate” (`set.size()` shrinks!).',
      '- **In `TreeMap`:** The second key **overwrites** the first key’s value!',
      '- **In `HashSet` / `HashMap`:** Unaffected (uses `hashCode()` + `equals()`, not `compareTo()`).',
      '- **Fix:** Keep `compareTo()` **consistent with `equals()`** by adding a unique tie-breaker field (e.g., `id`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT unique tie-breaker -> TreeSet SILENTLY DROPS Ravi!
Set<Employee> buggy = new TreeSet<>(Comparator.comparing(Employee::salary));
buggy.add(new Employee(101, "Asha", 80_000));
buggy.add(new Employee(102, "Ravi", 80_000)); // compare() == 0 -> DROPPED!
System.out.println(buggy.size());             // 1 (DATA LOSS!)

// WITH unique ID tie-breaker -> BOTH kept safely!
Set<Employee> safe = new TreeSet<>(
    Comparator.comparing(Employee::salary)
              .thenComparingInt(Employee::id) // Consistent with identity!
);
safe.add(new Employee(101, "Asha", 80_000));
safe.add(new Employee(102, "Ravi", 80_000));
System.out.println(safe.size());              // 2!`,
    rubric: ['Explains TreeSet drops / TreeMap overwrites on 0', 'Contrasts with List.sort & HashSet', 'Shows tie-breaker fix'],
    tags: ['Comparable', 'Comparator', 'TreeSet', 'Trap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CVC-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you sort employees by salary in descending order using `Comparator`?',
    hint: 'Use **`Comparator.comparing(Employee::salary).reversed()`** (and note the subtle **`.reversed()` trap** with chained `thenComparing`!).',
    mentalModel:
      'Use **`Comparator.comparing(Employee::salary).reversed()`** — super readable, zero subtraction bugs, and works cleanly with `BigDecimal`, `double`, or `int`. Bonus pro-tip to mention: if you also chain `.thenComparing(Employee::name)`, remember **`.reversed()` reverses *everything before it*** — so call `Comparator.comparing(Employee::salary).reversed().thenComparing(Employee::name)` if you want *salary descending* and *name ascending*!',
    answerMarkdown: [
      '- **Cleanest (Java 8+):** `Comparator.comparing(Employee::salary).reversed()`',
      '- **With primitive `double`:** `Comparator.comparingDouble(Employee::salary).reversed()` (avoids boxing!).',
      '- **Lambda form:** `(a, b) -> b.salary().compareTo(a.salary())` (note `b` before `a`).',
      '- **Chaining nuance:** Place `.reversed()` *immediately* after the field you want reversed!',
    ].join('\n'),
    codeSnippet: `// Descending salary only:
Comparator<Employee> salaryDesc = Comparator.comparing(Employee::salary).reversed();
employees.sort(salaryDesc);

// WATCH OUT for .reversed() placement when chaining multiple fields:
//   WRONG:  comparing(salary).thenComparing(name).reversed() -> reverses BOTH!
//   RIGHT:  comparing(salary).reversed().thenComparing(name) -> salary DESC, name ASC!
Comparator<Employee> salaryDescThenNameAsc = Comparator
    .comparing(Employee::salary).reversed()
    .thenComparing(Employee::name); // Stays ASCENDING!

employees.sort(salaryDescThenNameAsc);`,
    rubric: ['Uses .reversed() cleanly', 'Highlights chaining placement of .reversed()'],
    tags: ['Comparator', 'Sorting', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CVC-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you sort employees first by department and then by salary using `Comparator`?',
    hint: 'Chain **`Comparator.comparing(Employee::department).thenComparing(Employee::salary)`** — add a 3rd tie-breaker like `name` or `id` if helpful!',
    mentalModel:
      'Java 8’s **`thenComparing()`** makes multi-field sorting read just like SQL `ORDER BY department ASC, salary DESC`! Start with `Comparator.comparing(Employee::department)`, then chain `.thenComparing(Employee::salary)` — and you can even pass a secondary direction like `Comparator.reverseOrder()` just for salary while keeping department ascending!',
    answerMarkdown: [
      '- **Dept ASC, Salary ASC:** `Comparator.comparing(Employee::department).thenComparing(Employee::salary)`',
      '- **Dept ASC, Salary DESC:** `Comparator.comparing(Employee::department).thenComparing(Employee::salary, Comparator.reverseOrder())`',
      '- **SQL analogy:** Reads directly like `ORDER BY department ASC, salary DESC`.',
    ].join('\n'),
    codeSnippet: `// Primary: department ASC, Secondary: salary ASC
Comparator<Employee> byDeptThenSalary = Comparator
    .comparing(Employee::department)
    .thenComparing(Employee::salary);

// Primary: department ASC, Secondary: salary DESC, Tertiary: name ASC
Comparator<Employee> byDeptThenHighSalary = Comparator
    .comparing(Employee::department)
    .thenComparing(Employee::salary, Comparator.reverseOrder())
    .thenComparing(Employee::name);

employees.sort(byDeptThenSalary);`,
    rubric: ['Uses Comparator.comparing().thenComparing()', 'Shows per-field reverseOrder() cleanly'],
    tags: ['Comparator', 'Sorting', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CVC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you handle `null` values while sorting objects using `Comparator`?',
    hint: 'Use **`Comparator.nullsLast(...)`** or **`Comparator.nullsFirst(...)`** — BOTH for **null objects in the list** AND **null fields inside an object**!',
    mentalModel:
      'I show **both** null cases because real production APIs hit both! **(1) `null` elements inside the list itself** (`[emp1, null, emp2]`): wrap the whole comparator in **`Comparator.nullsLast(byName)`** or **`Comparator.nullsFirst(byName)`**. **(2) Non-null `Employee` objects that have a `null` field** (e.g., `emp.getName() == null`): pass `Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)` as the **2nd argument** inside **`Comparator.comparing(Employee::getName, ...)`**! Combine both, and your sort will *never* crash with a `NullPointerException`.',
    answerMarkdown: [
      '- **Case 1 — `null` list elements:** `Comparator.nullsLast(comparator)` or `Comparator.nullsFirst(comparator)`.',
      '- **Case 2 — `null` field inside object:** `Comparator.comparing(Employee::getName, Comparator.nullsLast(String::compareTo))`.',
      '- **Two nulls:** `nullsFirst` / `nullsLast` treat `(null, null)` as `0` (equal) — no exception thrown!',
    ].join('\n'),
    codeSnippet: `// WITHOUT null guards -> throws NullPointerException on null element OR null field!
// employees.sort(Comparator.comparing(Employee::getName));

// WITH BOTH null element & null field protection:
Comparator<Employee> nullSafe = Comparator.nullsLast(
    Comparator.comparing(
        Employee::getName,
        Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)
    )
);
employees.sort(nullSafe); // Puts null names last, AND null Employee objects very last!`,
    rubric: ['Uses nullsFirst/nullsLast', 'Handles BOTH null elements and null extracted fields'],
    tags: ['Comparator', 'NullHandling', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CVC-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you need to sort a class from an external library that you cannot modify, would you use `Comparable` or `Comparator`, and why?',
    hint: '**`Comparator`**! `Comparable` requires editing the source class itself (`implements Comparable<T>`), which isn’t possible for compiled third-party JARs or `final` classes.',
    mentalModel:
      '**Definitely `Comparator`!** Implementing `Comparable<T>` requires opening the class’s source code and adding `implements Comparable<T>` + `compareTo(T)` — impossible for a third-party library class (or a `final` JDK class like `URL` or a generated protobuf/OpenAPI DTO you shouldn’t edit). `Comparator` works **completely externally** using only the class’s public getters, keeping your code decoupled and clean.',
    answerMarkdown: [
      '- **Choice:** **`Comparator`** (the *only* viable option without wrapping the type!).',
      '- **Why not `Comparable`?** Requires modifying the class definition directly (impossible for third-party JARs, compiled DTOs, or `final` classes).',
      '- **Alternative (rare):** Wrap the library object in your own `record` that implements `Comparable` — only if you control all call sites.',
    ].join('\n'),
    codeSnippet: `// ThirdPartyOrder comes from a compiled external JAR (cannot edit its source code!)
//   -> Comparable is IMPOSSIBLE here; Comparator works purely from public getters!

List<ThirdPartyOrder> externalOrders = fetchFromLibrary();

Comparator<ThirdPartyOrder> byTotalDesc = Comparator
    .comparing(ThirdPartyOrder::getTotalAmount)
    .reversed();

Comparator<ThirdPartyOrder> byDateThenTotal = Comparator
    .comparing(ThirdPartyOrder::getCreatedAt)
    .thenComparing(byTotalDesc);

externalOrders.sort(byDateThenTotal); // Zero changes to third-party class!`,
    rubric: ['Chooses Comparator and explains why Comparable requires source modification'],
    tags: ['Comparator', 'Scenario', 'Design'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-CVC-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you sort a `List<Integer>` containing `[Integer.MIN_VALUE, 10, -5]` using `(a, b) -> a - b`?',
    hint: 'Evaluate **`Integer.MIN_VALUE - 10`** in 32-bit signed two’s-complement arithmetic!',
    mentalModel:
      'Classic integer overflow trap! `Integer.MIN_VALUE` is `-2,147,483,648`. Subtracting `10` **underflows/wraps around** to **`+2,147,483,638` (POSITIVE!)** — so the comparator falsely claims `Integer.MIN_VALUE > 10` and sorts the list **completely wrong**! Always use **`Integer.compare(a, b)`**.',
    answerMarkdown: '`(a, b) -> a - b` **overflows** on `Integer.MIN_VALUE - 10` (wraps positive!), breaking sort order. Use **`Integer.compare(a, b)`** instead.',
    codeSnippet: `List<Integer> nums = new ArrayList<>(List.of(Integer.MIN_VALUE, 10, -5));

// BUG: subtraction overflows signed 32-bit int!
//   Integer.MIN_VALUE - 10 = -2147483648 - 10 = +2147483638 (POSITIVE -> WRONG!)
nums.sort((a, b) -> a - b);
System.out.println("Buggy sort: " + nums); // Wrong order!

// FIX: ALWAYS use Integer.compare(a, b) (never overflows!):
nums.sort(Integer::compare);
System.out.println("Fixed sort: " + nums); // [-2147483648, -5, 10]`,
    options: [
      { id: 'A', text: 'Produces the exact sorted list `[MIN_VALUE, -5, 10]`' },
      { id: 'B', text: 'Throws `ArithmeticException: integer overflow`' },
      { id: 'C', text: 'Silently overflows `MIN_VALUE - 10` to a positive int, corrupting sort order' },
      { id: 'D', text: 'Fails to compile' },
    ],
    correctAnswers: ['C'],
    rubric: ['Identifies silent signed-int overflow in subtraction comparator'],
    tags: ['Comparator', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-CVC-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when you add a custom object `new Item("A")` (which does **NOT** implement `Comparable`) to a default `new TreeSet<>()`?',
    hint: '`TreeSet` compares every inserted key to keep Red-Black Tree order — even on the **very first insert** in Java 7+!',
    mentalModel:
      'Without a `Comparator` passed to `new TreeSet<>(cmp)`, `TreeSet` casts your element to `Comparable` inside `TreeMap.put()` (`compare(key, key)`). Since `Item` doesn’t implement `Comparable`, it throws **`ClassCastException` immediately on the first `add()`**!',
    answerMarkdown: 'Throws **`ClassCastException: class Item cannot be cast to class java.lang.Comparable`** on the first `add()`.',
    codeSnippet: `// Item does NOT implement Comparable<Item>
class Item {
    final String name;
    Item(String name) { this.name = name; }
}

Set<Item> set = new TreeSet<>(); // No Comparator provided!
try {
    set.add(new Item("Book"));   // TreeMap tries (Comparable) key -> CRASH!
} catch (ClassCastException ex) {
    System.out.println("Caught ClassCastException: Item is not Comparable!");
}

// FIX: pass an external Comparator to TreeSet!
Set<Item> fixed = new TreeSet<>(Comparator.comparing(i -> i.name));
fixed.add(new Item("Book")); // Works cleanly!`,
    options: [
      { id: 'A', text: 'Uses `hashCode()` as a fallback sort order' },
      { id: 'B', text: 'Throws `ClassCastException` at runtime' },
      { id: 'C', text: 'Fails to compile at `new TreeSet<>()`' },
      { id: 'D', text: 'Stores items in insertion order' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows TreeSet throws ClassCastException for non-Comparable elements'],
    tags: ['Comparable', 'TreeSet', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-CVC-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the output order of:\n`Comparator<Emp> cmp = Comparator.comparing(Emp::dept).thenComparing(Emp::salary).reversed();`\nfor `[(HR, 100), (IT, 50), (HR, 80)]`?',
    hint: 'Watch what **`.reversed()` at the very end** applies to!',
    mentalModel:
      '`.reversed()` flips the **ENTIRE comparator chain built before it** — NOT just `thenComparing(Emp::salary)`! So **both** `dept` AND `salary` flip to descending: `(IT, 50)`, `(HR, 100)`, `(HR, 80)`. To keep `dept` ascending and reverse *only* `salary`, write `.thenComparing(Emp::salary, Comparator.reverseOrder())`!',
    answerMarkdown: 'Trailing `.reversed()` flips **both** `dept` and `salary` → **`[(IT, 50), (HR, 100), (HR, 80)]`**!',
    codeSnippet: `record Emp(String dept, int salary) {}
List<Emp> emps = new ArrayList<>(List.of(
    new Emp("HR", 100), new Emp("IT", 50), new Emp("HR", 80)
));

// TRAP: trailing .reversed() flips the ENTIRE comparator chain (dept AND salary)!
emps.sort(Comparator.comparing(Emp::dept).thenComparingInt(Emp::salary).reversed());
System.out.println("Both reversed:     " + emps); // [(IT, 50), (HR, 100), (HR, 80)]

// FIX: keep dept ASC, reverse ONLY salary!
emps.sort(Comparator.comparing(Emp::dept)
    .thenComparing(Emp::salary, Comparator.reverseOrder()));
System.out.println("Dept ASC, Sal DESC:" + emps); // [(HR, 100), (HR, 80), (IT, 50)]`,
    options: [
      { id: 'A', text: '`[(HR, 100), (HR, 80), (IT, 50)]` (dept ASC, salary DESC)' },
      { id: 'B', text: '`[(IT, 50), (HR, 100), (HR, 80)]` (dept DESC, salary DESC)' },
      { id: 'C', text: '`[(HR, 80), (HR, 100), (IT, 50)]` (dept ASC, salary ASC)' },
      { id: 'D', text: 'Throws `IllegalStateException`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Catches trailing .reversed() flipping the entire chain'],
    tags: ['Comparator', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-CVC-019',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In `Comparator`, why is `BigDecimal.compareTo()` recommended over `BigDecimal.equals()` inside sorted sets/maps or numeric comparisons?',
    hint: 'Compare **`new BigDecimal("10.0").equals(new BigDecimal("10.00"))`** vs **`compareTo()`**!',
    mentalModel:
      'One of Java’s most famous financial-app traps! **`BigDecimal.equals()` checks BOTH value AND scale** — so `10.0.equals(10.00)` is **`false`**! Meanwhile **`BigDecimal.compareTo()` compares numeric value only** — returning **`0`**! That means `HashSet<BigDecimal>` treats `10.0` and `10.00` as **2 different elements**, whereas **`TreeSet<BigDecimal>`** treats them as **1 element** (a classic example of natural ordering being *inconsistent with `equals()`*!).',
    answerMarkdown: '`BigDecimal.compareTo()` compares **numeric value only** (`10.0` == `10.00` → `0`), whereas `BigDecimal.equals()` also checks **scale** (`false`).',
    codeSnippet: `BigDecimal a = new BigDecimal("10.0");  // scale = 1
BigDecimal b = new BigDecimal("10.00"); // scale = 2

System.out.println("equals():    " + a.equals(b));    // false (different scale!)
System.out.println("compareTo(): " + a.compareTo(b)); // 0     (same numeric value!)

// Consequence in Java Collections:
Set<BigDecimal> hashSet = new HashSet<>(List.of(a, b));
Set<BigDecimal> treeSet = new TreeSet<>(List.of(a, b));
System.out.println("HashSet size: " + hashSet.size()); // 2 (uses equals!)
System.out.println("TreeSet size: " + treeSet.size()); // 1 (uses compareTo() == 0!)`,
    options: [
      { id: 'A', text: '`equals()` is slower; both return the exact same result' },
      { id: 'B', text: '`equals()` compares both value and scale (`10.0 != 10.00`), while `compareTo()` compares value only' },
      { id: 'C', text: '`compareTo()` rounds values to the nearest integer' },
      { id: 'D', text: '`BigDecimal` does not override `equals()`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes BigDecimal scale-sensitive equals() vs value-only compareTo()'],
    tags: ['Comparable', 'BigDecimal', 'MCQ', 'Trap'],
  }),
];
