import type { Question } from '../types.js';

const TS = '2026-12-29T06:30:00.000Z';
const BATCH = 'CJ-WRP-14';
const CONCEPT = 'core-java.java-fundamentals.wrapper-classes-and-autoboxing';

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
    tags: ['Wrappers', 'Autoboxing'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const WRAPPER_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-WRP-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are Wrapper classes in Java? Why do we need them?',
    hint: 'Name all 8 pairs and list the 4 core reasons (Collections/Generics, `null` support, utility methods, reflection/APIs).',
    mentalModel:
      'If an interviewer asks me this, I’d explain that Java’s 8 primitive types (`int`, `double`, `boolean`, etc.) are super fast raw values, **not objects** — which means they don’t inherit from `Object` and can’t work with Generics or Collections like `List<T>` and `Map<K, V>`. Wrapper classes (`Integer`, `Double`, `Boolean`, etc. in `java.lang`) wrap each primitive inside an immutable object so it can behave like a real Java object. In backend apps we need them for four main reasons: storing numbers in Collections/Generics, representing **missing/`null` values** (like nullable DB columns or optional JSON fields in DTOs), parsing/converting via utility methods (`Integer.parseInt`, `Double.compare`), and working with APIs that expect `Object` (reflection, serialization, Spring `@RequestParam`).',
    answerMarkdown: [
      '**All 8 primitive → Wrapper pairs (`java.lang`):**',
      '- `byte` → `Byte` · `short` → `Short` · `int` → `Integer` · `long` → `Long`',
      '- `float` → `Float` · `double` → `Double` · `char` → `Character` · `boolean` → `Boolean`',
      '',
      '**Why we need them:**',
      '1. **Collections & Generics:** Java generics work only on reference types (`List<Integer>`, never `List<int>`).',
      '2. **Representing absence (`null`):** A DTO field `Integer discountPercent` can distinguish *not provided (`null`)* from *explicitly `0`*!',
      '3. **Utility helpers:** Parsing (`Integer.parseInt`), formatting (`Integer.toHexString`), min/max constants (`Integer.MAX_VALUE`).',
      '4. **Object-based APIs:** Synchronization, reflection, Jackson/JPA entity mappings.',
    ].join('\n'),
    codeSnippet: `// WITHOUT Wrapper classes (Java rejects both lines at compile time!):
// List<int> scores = new ArrayList<>(); // Error: Generics only accept reference types (objects)!
// int age = null;                       // Error: Primitives can never hold null!

// WITH Wrapper classes:
List<Integer> scores = new ArrayList<>();
scores.add(95);                          // Compiler writes: scores.add(Integer.valueOf(95));
scores.add(88);
int topScore = scores.get(0);            // Compiler writes: scores.get(0).intValue() -> 95

// Real backend DTO use case — distinguishing "not provided" vs "explicitly zero":
record UpdateProfileDto(Integer age) {}
UpdateProfileDto keepOld = new UpdateProfileDto(null); // Client omitted 'age' -> keep DB value
UpdateProfileDto setZero = new UpdateProfileDto(0);    // Client explicitly sent 0 -> update DB!

// Built-in parsing helpers (impossible on raw int):
int parsed = Integer.parseInt("42");     // String -> primitive int (42)
String hex = Integer.toHexString(255);   // "ff"`,
    rubric: ['Names Wrapper pairs', 'Covers Collections/Generics, nullability, utilities, and Object APIs'],
    tags: ['Wrappers', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-WRP-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between primitive data types and Wrapper classes?',
    hint: 'Compare memory (Stack vs Heap), nullability, default values, generics, and speed.',
    mentalModel:
      'The core trade-off between primitives and wrappers is **raw speed & minimal memory** versus **object features & nullability**. Primitives store their value directly (e.g., 4 bytes for an `int`), can never be `null`, default to `0`/`false`, and are blazing fast inside tight loops. Wrapper classes allocate an immutable object on the Heap (~16 bytes for an `Integer` including object header and alignment), can be `null`, default to `null` as fields, work inside Collections/Generics, and give you helper methods — at the cost of extra memory and potential `NullPointerException` during unboxing.',
    answerMarkdown: [
      '| Aspect | Primitive (`int`) | Wrapper Class (`Integer`) |',
      '| :--- | :--- | :--- |',
      '| Is an Object? | No | Yes (extends `Number` → `Object`) |',
      '| Memory size (typical 64-bit JVM) | **4 bytes** | **~16 bytes** (12B header + 4B int) |',
      '| Can be `null`? | **No** | **Yes** |',
      '| Field default value | `0` / `0.0` / `false` / `\\u0000` | `null` |',
      '| Works in Generics / Collections? | No (`List<int>` fails) | **Yes** (`List<Integer>`) |',
      '| Comparison | `==` compares value | `.equals()` compares value (`==` checks reference!) |',
      '| Speed in loops | **Fastest** (no heap alloc / GC) | Slower (boxing/unboxing overhead) |',
    ].join('\n'),
    codeSnippet: `class PrimitiveVsWrapper {
    int count;          // Defaults to 0   (cannot be null)
    Integer retryCount; // Defaults to null (can be null — watch for unboxing NPE!)

    void compare() {
        int p1 = 500, p2 = 500;
        Integer w1 = 500, w2 = 500;
        System.out.println(p1 == p2);      // true  (value compare)
        System.out.println(w1 == w2);      // false (reference compare outside cache!)
        System.out.println(w1.equals(w2)); // true  (value compare)
    }
}`,
    rubric: ['Compares memory, nullability, defaults, Generics, and == vs equals()'],
    tags: ['Wrappers', 'Comparison'],
  }),
  q({
    questionId: 'CJ-WRP-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is autoboxing and unboxing in Java? Explain with an example.',
    hint: 'Show what the compiler actually writes behind the scenes (`Integer.valueOf()` and `.intValue()`).',
    mentalModel:
      'Introduced in Java 5, **autoboxing** is when the compiler automatically converts a primitive into its corresponding Wrapper object (like `int` → `Integer`), and **unboxing** is the reverse — automatically converting a Wrapper object back into a primitive (`Integer` → `int`). It’s pure syntactic sugar added by `javac`: under the hood, autoboxing inserts **`Integer.valueOf(x)`** (which takes advantage of caching!), and unboxing inserts **`wrapper.intValue()`**. It makes working with Collections super readable, as long as you remember two hidden dangers: unboxing a `null` throws a `NullPointerException`, and accidental boxing inside tight loops creates unnecessary Heap garbage.',
    answerMarkdown: [
      '- **Autoboxing:** `int` → `Integer` via `Integer.valueOf(int)`.',
      '- **Unboxing:** `Integer` → `int` via `Integer.intValue()`.',
      '- **Same pattern for all 8:** `Boolean.valueOf` / `booleanValue`, `Long.valueOf` / `longValue`, `Double.valueOf` / `doubleValue`, etc.',
    ].join('\n'),
    codeSnippet: `// WITHOUT autoboxing (verbose pre-Java 5 style):
List<Integer> oldList = new ArrayList<>();
oldList.add(Integer.valueOf(42));              // manual boxing
int oldVal = oldList.get(0).intValue();        // manual unboxing

// WITH autoboxing & unboxing (what javac generates for you):
List<Integer> list = new ArrayList<>();
list.add(42);            // javac compiles to: list.add(Integer.valueOf(42));
int val = list.get(0);   // javac compiles to: int val = list.get(0).intValue();

// Hidden danger: unboxing a null reference!
Integer maybeNull = null;
// int boom = maybeNull; // Compiles to maybeNull.intValue() -> NullPointerException!`,
    rubric: ['Explains both directions clearly', 'Names valueOf() and intValue() compiler calls', 'Warns about null unboxing NPE'],
    tags: ['Autoboxing', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-WRP-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Integer.valueOf()` and `Integer.parseInt()`?',
    hint: 'Return type (`Integer` vs `int`) + caching on `valueOf()` + `NumberFormatException` on invalid strings.',
    mentalModel:
      'Both convert text like `"42"` into a number (and both throw `NumberFormatException` on invalid text like `"abc"`), so the key difference is **what they return**: **`Integer.parseInt(String)`** returns a **primitive `int`**, whereas **`Integer.valueOf(String)`** (and `valueOf(int)`) returns a **Wrapper `Integer` object** — and actually calls `Integer.parseInt()` internally and then boxes it with **`IntegerCache`** (`-128..127`)! So if I just need a primitive `int` for math, I always call `parseInt()` to avoid unnecessary boxing; if I need an `Integer` object for a `List<Integer>` or nullable field, I call `valueOf()`.',
    answerMarkdown: [
      '| Aspect | `Integer.parseInt(s)` | `Integer.valueOf(s)` |',
      '| :--- | :--- | :--- |',
      '| Return type | Primitive **`int`** | Wrapper **`Integer`** |',
      '| Overloads | `String` (optional radix) | `String` (optional radix) **AND** `int` |',
      '| Uses `IntegerCache`? | No (no object created) | **Yes** (`-128..127`) |',
      '| Invalid input | Throws `NumberFormatException` | Throws `NumberFormatException` |',
      '| Best when | You need raw `int` for arithmetic | You need an `Integer` object |',
    ].join('\n'),
    codeSnippet: `// WITHOUT matching return type (wasteful extra boxing/unboxing!):
int badInt = Integer.valueOf("42");        // Returns Integer, then immediately unboxes!
Integer badWrap = Integer.parseInt("42");  // Returns int, then immediately autoboxes!

// WITH matching helper (zero wasted conversion):
int count = Integer.parseInt("42");        // Primitive int directly
Integer cached = Integer.valueOf("42");    // Cached Integer object (for Collections/DTOs)
Integer same = Integer.valueOf(42);        // Reuses IntegerCache entry!
System.out.println(cached == same);        // true (both in -128..127)`,
    rubric: ['Distinguishes int vs Integer return type', 'Notes valueOf() uses IntegerCache'],
    tags: ['Wrappers', 'API'],
  }),
  q({
    questionId: 'CJ-WRP-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Integer` and `int`?',
    hint: 'Hit nullability (DTOs/JPA), equality (`==` vs `.equals`), memory/performance, and Generics.',
    mentalModel:
      '`int` is a 32-bit primitive value representing a raw number, while `Integer` is the immutable object wrapper around an `int`. In real Spring Boot applications, I use **`int`** whenever a value is guaranteed present and performance matters (loop counters, array indices, internal math). I reach for **`Integer`** when I need **`null` to represent "missing/optional"** (like a nullable PostgreSQL column in a JPA entity or an optional JSON query param in a REST controller), or when storing numbers inside Collections like `List<Integer>` or `Map<String, Integer>`.',
    answerMarkdown: [
      '- **`int`:** Always holds a number (defaults to `0`), fastest, 4 bytes, safe with `==`.',
      '- **`Integer`:** Can be `null` (defaults to `null`), ~16 bytes on Heap, works in Generics, compare with **`.equals()`**!',
    ].join('\n'),
    codeSnippet: `// Real Spring Boot REST & JPA decision:
class ProductFilter {
    private Integer minPrice;  // Optional query param: null means "no minimum filter"!
    private int pageSize = 20; // Always required: defaults safely to 20 (never null)
}

// Equality trap — ALWAYS use .equals() or Objects.equals() for Integer!
Integer x = 200; // Outside default cache (-128..127) -> new Heap object
Integer y = 200; // Another new Heap object!

System.out.println("x == y:            " + (x == y));            // false! (compares memory address!)
System.out.println("x.equals(y):       " + x.equals(y));         // true!  (compares numeric value)
System.out.println("Objects.equals():  " + Objects.equals(x, y)); // true!  (ALSO null-safe!)`,
    rubric: ['Covers memory, nullability, equality, and Spring/JPA use cases'],
    tags: ['Wrappers', 'Comparison', 'Spring'],
  }),
  q({
    questionId: 'CJ-WRP-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Are Wrapper classes immutable in Java? Why?',
    hint: 'Yes — `final` class + `private final` primitive field; explain caching, thread safety, HashMap keys, and pass-by-value safety.',
    mentalModel:
      'Yes, all 8 Wrapper classes in Java are declared **`final` and completely immutable** — each wraps a single `private final` primitive field with zero setter methods. Java made them immutable for the exact same engineering reasons as `String`: first, so commonly used values can be safely cached and shared across the entire JVM (like `IntegerCache` for `-128..127` and `Boolean.TRUE`/`Boolean.FALSE`); second, so they are **automatically thread-safe** without synchronization; and third, so they make **rock-solid `HashMap` / `HashSet` keys** whose `hashCode()` can never drift after insertion. Whenever you write `count++` on an `Integer`, Java isn’t mutating the object — it’s unboxing, adding 1, and pointing the variable at a brand-new `Integer`.',
    answerMarkdown: [
      '- **Safe JVM caching:** `Integer.valueOf(10)`, `Boolean.TRUE`, `Character` `0..127` can be reused everywhere without fear of mutation.',
      '- **Thread safety:** Multiple threads can share wrapper instances freely.',
      '- **Safe `HashMap` keys:** Hash code never changes after insertion.',
      '- **Need a mutable integer across threads?** Use **`AtomicInteger`**.',
    ].join('\n'),
    codeSnippet: `// PROOF wrappers are immutable:
Integer a = 100;
Integer b = a;          // Both point to Integer(100)
a = a + 1;              // Compiles to: a = Integer.valueOf(a.intValue() + 1)
System.out.println(a);  // 101 (new Integer object)
System.out.println(b);  // 100 (original Integer(100) NEVER changed!)

// WITH mutable wrapper when you genuinely need in-place updates:
AtomicInteger counter = new AtomicInteger(100);
counter.incrementAndGet(); // Safely mutates to 101 across threads`,
    rubric: ['Confirms all wrappers are final & immutable', 'Gives caching, thread safety, and HashMap key reasons'],
    tags: ['Wrappers', 'Immutability'],
  }),
  q({
    questionId: 'CJ-WRP-007',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question:
      'NullPointerException scenario: You have `Integer count = null;` and assign `int value = count;`. What happens and why?',
    hint: 'Remember what `javac` inserts during unboxing!',
    mentalModel:
      'It compiles cleanly without any warning — and then throws a **`NullPointerException` at runtime**! That’s because assigning an `Integer` to a primitive `int` triggers **automatic unboxing**, so `javac` silently rewrites `int value = count;` into `int value = count.intValue();`. Calling `.intValue()` on `null` crashes immediately. This is one of the most frequent production bugs in Java when reading nullable database columns or optional JSON fields — always check for `null` (or use `Optional.ofNullable(count).orElse(0)`) before unboxing!',
    answerMarkdown:
      'Watch out for sneaky places unboxing hides too: `if (boolWrapper)` calls `.booleanValue()`, `map.get("missing") + 1` calls `.intValue()`, and `intArr[0] = wrapper` calls `.intValue()`!',
    codeSnippet: `// 1. WITHOUT null guard (compiles cleanly, CRASHES at runtime!):
Integer count = null;          // Imagine this came from a nullable DB column
// int value = count;          // javac silently writes: count.intValue() -> NullPointerException!

// 2. WITH null-safe defaults BEFORE unboxing:
int safe1 = (count != null) ? count : 0;            // Classic null check -> 0
int safe2 = Objects.requireNonNullElse(count, 0);   // Java 9+ built-in   -> 0
int safe3 = Optional.ofNullable(count).orElse(0);   // Optional style     -> 0

System.out.println("safe1=" + safe1 + ", safe2=" + safe2 + ", safe3=" + safe3); // 0, 0, 0

// 3. Sneaky places where null unboxing ALSO crashes:
// Boolean isActive = null;
// if (isActive) { ... }       // Compiles to isActive.booleanValue() -> NPE!
// Integer prev = map.get("missing");
// int next = prev + 1;        // Compiles to prev.intValue() + 1 -> NPE!`,
    options: [
      { id: 'A', text: 'Assigns default value 0 to value' },
      { id: 'B', text: 'Fails to compile' },
      { id: 'C', text: 'Compiles, then throws NullPointerException at runtime during unboxing (.intValue())' },
      { id: 'D', text: 'Assigns -1 silently' },
    ],
    correctAnswers: ['C'],
    rubric: ['Explains silent javac .intValue() call causing runtime NPE', 'Shows null-safe fix'],
    tags: ['Autoboxing', 'Scenario', 'NullSafety', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-WRP-008',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question:
      'Integer caching scenario:\n`Integer a = 127; Integer b = 127; Integer c = 128; Integer d = 128;`\nWhat do `a == b` and `c == d` print, and why does Integer caching happen?',
    hint: 'JVM caches `Integer.valueOf()` instances in `-128..127` by default.',
    mentalModel:
      'It prints **`true`** then **`false`**! When you assign a literal like `127` to an `Integer`, autoboxing calls `Integer.valueOf(127)`. Per the Java Language Specification, `Integer.valueOf()` **caches all `Integer` instances from `-128` to `127`** (a static `IntegerCache` array) because small integers (loop indices, status codes, counters, small IDs) appear constantly in real programs. Caching them saves memory and avoids allocating millions of identical objects! At `128` (just outside the default cache), `Integer.valueOf(128)` allocates a brand-new `Integer` object on the Heap each time — so `c` and `d` have different references, making `c == d` **`false`**. Always compare `Integer` objects with **`.equals()`**!',
    answerMarkdown: [
      '- **Default cache range:** `-128` to `127` (also cached: `Byte`, `Short`, `Long` for `-128..127`; `Character` for `0..127`; `Boolean` for `TRUE`/`FALSE`).',
      '- **Not cached:** `Float` and `Double` (too many fractional values!).',
      '- **Tuning note:** The upper bound of `IntegerCache` can actually be raised via JVM flag `-XX:AutoBoxCacheMax=<size>`, though you should **never** rely on caching for equality — always use `.equals()`!',
    ].join('\n'),
    codeSnippet: `// What javac generates for autoboxing: Integer.valueOf(n)
// Inside Integer.valueOf(int i):
//   if (i >= IntegerCache.low (-128) && i <= IntegerCache.high (127))
//       return IntegerCache.cache[i + 128]; // Reuses shared object!
//   return new Integer(i);                  // Allocates brand-new Heap object!

Integer a = 127; // Hits IntegerCache[-128..127] -> object #1
Integer b = 127; // Hits IntegerCache[-128..127] -> SAME object #1!
Integer c = 128; // Outside cache -> new Integer(128) object #2
Integer d = 128; // Outside cache -> new Integer(128) object #3

System.out.println("a == b:      " + (a == b));       // true  (same cached reference!)
System.out.println("c == d:      " + (c == d));       // false (different Heap objects!)
System.out.println("c.equals(d): " + c.equals(d));    // true  (ALWAYS use .equals()!)`,
    options: [
      { id: 'A', text: 'true, true' },
      { id: 'B', text: 'false, false' },
      { id: 'C', text: 'true, false (cached for -128..127)' },
      { id: 'D', text: 'false, true' },
    ],
    correctAnswers: ['C'],
    rubric: ['Outputs true then false', 'Explains IntegerCache -128..127 & why caching exists'],
    tags: ['Wrappers', 'Scenario', 'Caching', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-WRP-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Collection scenario: Why can’t you store `int` directly inside `ArrayList<int>`, and how does autoboxing help?',
    hint: 'Explain Java generics type erasure (`Object` bounds at bytecode level) + clean autoboxing ergonomics.',
    mentalModel:
      'Java generics are implemented using **type erasure** — at runtime, `ArrayList<T>` actually stores everything in an `Object[]` array (its type parameter `T` erases to `Object`). Because primitives like `int` don’t extend `Object`, they physically can’t live in an `Object[]`, so the compiler rejects `ArrayList<int>`. Using **`ArrayList<Integer>`** solves this cleanly, and **autoboxing/unboxing** hides the boilerplate so you can still write `list.add(10)` and `int x = list.get(0)` as if it held primitives!',
    answerMarkdown: [
      '- **Note on high-volume numerical lists:** If you’re holding *millions* of ints in memory, `ArrayList<Integer>` wastes ~4x more RAM than a plain `int[]` (or `IntStream` / primitive collections like Eclipse Collections `IntArrayList` / fastutil).',
    ].join('\n'),
    codeSnippet: `// WITHOUT autoboxing (cannot use primitives inside Generics because of type erasure!):
// ArrayList<int> nums = new ArrayList<>(); // Compile error! Internally ArrayList uses Object[]

// WITH Wrapper + autoboxing (clean everyday Java):
List<Integer> nums = new ArrayList<>();
nums.add(10);                // javac writes: nums.add(Integer.valueOf(10));
nums.add(20);                // javac writes: nums.add(Integer.valueOf(20));
int first = nums.get(0);     // javac writes: nums.get(0).intValue(); -> 10
int sum = first + nums.get(1); // Both unboxed automatically -> 30

// Memory tip for MILLIONS of numbers (avoid ~4x Wrapper object overhead):
int[] rawNums = new int[1_000_000]; // ~4 MB contiguous RAM (vs ~16-20 MB for ArrayList<Integer>!)`,
    rubric: ['Explains type erasure -> Object[] cannot hold primitives', 'Shows autoboxing ergonomics + int[] perf note'],
    tags: ['Autoboxing', 'Scenario', 'Generics'],
  }),
  q({
    questionId: 'CJ-WRP-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Performance scenario: Processing millions of numbers in a loop — would you choose `int` or `Integer`? Explain performance & memory impact.',
    hint: 'Compare **4 bytes on stack/register** vs **16 bytes Heap allocation + boxing/unboxing + GC pauses** (the famous `Long sum = 0L;` bug!).',
    mentalModel:
      'I’d unconditionally choose primitive **`int`** (or `long` for large sums)! Using a boxed **`Integer` / `Long`** accumulator inside a loop that runs millions of times is one of the classic silent performance bugs in Java: on every single iteration `sum += i;` **unboxes `sum`, adds `i`, and allocates a brand-new `Long` object on the Heap**! For 10 million iterations that allocates 10 million throwaway objects (~160–240 MB of garbage!), hammers the Garbage Collector, destroys CPU cache locality, and runs **5–10× slower** than a primitive loop that lives purely inside a single CPU register with zero Heap allocation.',
    answerMarkdown: [
      '- **Memory:** `int` = `4 bytes` inline; `Integer` = `~16 bytes` object + `4/8 byte` reference.',
      '- **CPU cache locality:** `int[]` is contiguous in RAM (CPU prefetch-friendly); `Integer[]` is scattered pointers across the Heap (cache misses!).',
      '- **GC churn:** Boxing inside tight loops allocates millions of short-lived objects.',
      '- **Streams tip:** Use **`IntStream` / `LongStream`** (`mapToInt`, `.sum()`) instead of `Stream<Integer>.reduce(0, Integer::sum)` to avoid boxing!',
    ].join('\n'),
    codeSnippet: `// WITHOUT primitive (slow! Creates ~10,000,000 throwaway Long objects on Heap!):
Long boxedSum = 0L;
for (long i = 0; i < 10_000_000L; i++) {
    boxedSum += i; // unbox -> add -> NEW Long object EVERY iteration!
}

// WITH primitive (blazing fast! 0 Heap allocations, stays in CPU register):
long primitiveSum = 0L;
for (long i = 0; i < 10_000_000L; i++) {
    primitiveSum += i;
}

// Same rule for Streams: use mapToInt() instead of boxing Stream<Integer>
int total = orders.stream().mapToInt(Order::itemCount).sum();`,
    rubric: ['Chooses primitive int/long', 'Explains repeated unboxing/boxing Heap allocation, GC churn, and cache locality', 'Mentions IntStream/mapToInt'],
    tags: ['Wrappers', 'Scenario', 'Performance'],
  }),
  // 4 Bonus high-signal MCQs
  q({
    questionId: 'CJ-WRP-011',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: What happens when this runs?\n`boolean flag = true; Integer a = null; Integer result = flag ? Integer.valueOf(1) : a;` vs `Integer result = flag ? 1 : a;`?',
    hint: 'Watch Java’s **ternary operator type promotion rule** when one branch is primitive `1` and the other is `Integer a`!',
    mentalModel:
      'Wait — this one surprises even senior Java devs! When you write `flag ? 1 : a` (one branch primitive `int`, the other branch `Integer`), Java’s ternary rule decides the expression type is **primitive `int`**, so it tries to unbox **`a`**! Wait: if `flag` is `true`, `a` isn’t evaluated so it returns `1`; **if `flag` is `false`, evaluating `a` unboxes `null` and throws `NullPointerException`** — even though you’re assigning the result right back to an `Integer`! Always match both branches to `Integer` (`flag ? Integer.valueOf(1) : a`) or use a plain `if/else`!',
    answerMarkdown: 'A real-world production NPE that passes code review constantly because `Integer result = ...` *looks* completely null-safe.',
    codeSnippet: `boolean flag = false;
Integer a = null;

// WITHOUT matching branch types:
// When one branch is primitive (1) and the other is Integer (a), Java promotes the WHOLE
// ternary expression to primitive 'int' — so when flag is false, it calls a.intValue()!
// Integer bad = flag ? 1 : a; // Compiles cleanly -> CRASHES with NullPointerException!

// WITH matching Integer branches (no primitive promotion, NO unboxing!):
Integer good = flag ? Integer.valueOf(1) : a; // Returns null safely!
System.out.println("good = " + good); // null

// Even clearer & impossible to misread:
Integer clearest = flag ? 1 : null; //Wait: use if/else when either side can be null!
if (flag) {
    clearest = 1;
} else {
    clearest = a; // null, zero unboxing!
}`,
    options: [
      { id: 'A', text: 'Both return null safely when flag is false' },
      { id: 'B', text: 'flag ? 1 : a throws NullPointerException when flag is false due to unboxing promotion to int' },
      { id: 'C', text: 'flag ? Integer.valueOf(1) : a throws NullPointerException' },
      { id: 'D', text: 'flag ? 1 : a fails to compile' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains ternary primitive promotion unboxes null Integer branch'],
    tags: ['Autoboxing', 'Gotcha', 'NullSafety'],
  }),
  q({
    questionId: 'CJ-WRP-012',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'List overload gotcha: Given `List<Integer> list = new ArrayList<>(List.of(10, 20, 30));`, what does `list.remove(1);` do?',
    hint: '`List<E>` has **two** overloaded `remove` methods: `remove(int index)` and `remove(Object o)`!',
    mentalModel:
      'It removes **`20` (at index `1`)**, leaving **`[10, 30]`**! Because Java prefers the **exact primitive match** `remove(int index)` over autoboxing to `remove(Object o)`, passing `1` removes by index, *not* by value. If you actually want to remove the *value* `10`, you must explicitly pass `list.remove(Integer.valueOf(10))`!',
    answerMarkdown: 'Classic Java interview trick testing overload resolution vs autoboxing.',
    codeSnippet: `List<Integer> list = new ArrayList<>(List.of(10, 20, 30));

// List<E> has TWO overloaded methods:
//   1. remove(int index)   -> exact primitive match (NO autoboxing needed!)
//   2. remove(Object o)    -> requires autoboxing int -> Integer

// Java ALWAYS prefers an exact match over autoboxing:
list.remove(1);                    // Calls remove(int index=1) -> removes 20!
System.out.println(list);          // [10, 30]

// To remove the VALUE 10 instead of index 10, pass an Integer explicitly:
list.remove(Integer.valueOf(10));  // Calls remove(Object o=10) -> removes value 10!
System.out.println(list);          // [30]`,
    options: [
      { id: 'A', text: 'Tries to remove value 1 (list unchanged)' },
      { id: 'B', text: 'Removes element at index 1 (20), leaving [10, 30]' },
      { id: 'C', text: 'Throws AmbiguousMethodException' },
      { id: 'D', text: 'Removes both 1 and 20' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows exact match remove(int) beats autoboxed remove(Object)'],
    tags: ['Wrappers', 'Collections', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-WRP-013',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of these Wrapper types does **NOT** cache values in `valueOf()`?',
    hint: 'Floating-point types have infinite tiny decimals, so caching small integers makes no sense.',
    mentalModel:
      '**`Double` and `Float` do NOT cache values** — every call to `Double.valueOf(1.0)` creates a new Heap object! By contrast, `Integer`, `Byte`, `Short`, and `Long` cache `-128..127`, `Character` caches `0..127`, and `Boolean` caches `TRUE` and `FALSE`.',
    answerMarkdown: 'Quick memory trick: **integral/char/boolean wrappers cache; floating-point wrappers don’t.**',
    codeSnippet: `// Integral, Character (0..127), and Boolean wrappers ALL cache common values:
Boolean b1 = true, b2 = true;
System.out.println("Boolean cache: " + (b1 == b2));   // true (Boolean.TRUE singleton)

Integer i1 = 100, i2 = 100;
System.out.println("Integer cache: " + (i1 == i2));   // true (inside -128..127)

// Floating-point wrappers (Float & Double) NEVER cache — too many fractional values!
Double d1 = 1.0, d2 = 1.0;
Float f1 = 1.0f, f2 = 1.0f;
System.out.println("Double cache:  " + (d1 == d2));   // false (always new Heap object!)
System.out.println("Float cache:   " + (f1 == f2));   // false (always new Heap object!)
System.out.println("Double equals: " + d1.equals(d2)); // true (always use .equals()!)`,
    options: [
      { id: 'A', text: 'Boolean' },
      { id: 'B', text: 'Long' },
      { id: 'C', text: 'Character' },
      { id: 'D', text: 'Double (and Float)' },
    ],
    correctAnswers: ['D'],
    rubric: ['Knows Double/Float do not cache values'],
    tags: ['Wrappers', 'Caching'],
  }),
  q({
    questionId: 'CJ-WRP-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does `Double.valueOf(Double.NaN).equals(Double.valueOf(Double.NaN))` return vs `Double.NaN == Double.NaN`?',
    hint: 'IEEE-754 says `NaN == NaN` is `false`, *but* `HashMap` needs `equals()` to be reflexive!',
    mentalModel:
      '`Double.NaN == Double.NaN` is **`false`** (per IEEE-754 floating-point rules), whereas **`Double.valueOf(NaN).equals(Double.valueOf(NaN))` returns `true`**! Why did Java make that intentional exception? Because the **`Object.equals()` reflexive contract** requires `x.equals(x)` to always be `true` — otherwise a `Double.NaN` key inserted into a `HashMap` could never be retrieved again!',
    answerMarkdown: 'Bonus: `Double.valueOf(-0.0).equals(Double.valueOf(+0.0))` is `false` for the same consistent-hashing reason (while `-0.0 == +0.0` is `true`).',
    codeSnippet: `// 1. Primitive IEEE-754 floating-point rule: NaN is NEVER equal to anything, even itself!
System.out.println("NaN == NaN: " + (Double.NaN == Double.NaN)); // false

// 2. Wrapper Double.equals() breaks IEEE-754 intentionally to obey Object.equals() contract:
//    (reflexive: x.equals(x) MUST be true so HashMap/HashSet lookups actually work!)
Double nan1 = Double.valueOf(Double.NaN);
Double nan2 = Double.valueOf(Double.NaN);
System.out.println("nan1.equals(nan2): " + nan1.equals(nan2)); // true!

// 3. Opposite surprise for -0.0 vs +0.0:
System.out.println("-0.0 == +0.0: " + (-0.0 == +0.0));                             // true
System.out.println("Double(-0.0).equals(+0.0): " + Double.valueOf(-0.0).equals(+0.0)); // false!`,
    options: [
      { id: 'A', text: 'Both return false' },
      { id: 'B', text: 'equals() returns true; == returns false' },
      { id: 'C', text: 'Both return true' },
      { id: 'D', text: 'equals() throws ArithmeticException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains IEEE-754 == false vs reflexive Double.equals() true'],
    tags: ['Wrappers', 'Contract', 'Gotcha'],
  }),
];
