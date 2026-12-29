import type { Question } from '../types.js';

const TS = '2026-12-29T10:00:00.000Z';
const BATCH = 'CJ-STM-24';
const CONCEPT = 'core-java.java-8-features.stream-api';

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
    groupName: 'Java 8+ features',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Java8', 'Streams'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const STREAM_API_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-STM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Stream API in Java 8, and why was it introduced?',
    hint: 'A **declarative, lazy, single-use data-processing pipeline** (`source → intermediate ops → terminal op`) — does **NOT** store data or mutate the source!',
    mentalModel:
      'Think of the **Stream API** (`java.util.stream`) as an **assembly line / pipeline for processing sequences of elements** — *not* a data structure! It doesn’t store data and never mutates the underlying collection. Java 8 introduced it for three big wins: **(1) Declarative readability** — you describe *what* you want (`filter → map → sorted → collect`) instead of writing nested loops, temp lists, and `if` counters. **(2) Lazy evaluation & short-circuiting** — elements flow through the pipeline one by one and stop the instant a result is found (like `findFirst()`). **(3) Easy multi-core parallelism** — switching `.stream()` to `.parallelStream()` distributes work across the `ForkJoinPool.commonPool()` *(when the workload is truly CPU-bound and large enough!)*.',
    answerMarkdown: [
      '- **Pipeline anatomy:** `Source` → `0+ Intermediate Ops (lazy)` → `1 Terminal Op (eager trigger)`.',
      '- **Why Java 8 added it:**',
      '  1. Replace verbose imperative loops with readable, **SQL-like declarative chains**.',
      '  2. **Never mutates** the source collection (reduces accidental side effects).',
      '  3. **Lazy + short-circuiting** execution avoids wasted work.',
      '  4. Simple **parallelization** via `parallelStream()`.',
    ].join('\n'),
    codeSnippet: `// WITHOUT Stream API (imperative boilerplate: temp list + loop + if + sort):
List<String> oldResult = new ArrayList<>();
for (Employee e : employees) {
    if (e.salary() > 50_000) oldResult.add(e.name().toUpperCase());
}
Collections.sort(oldResult);

// WITH Stream API (declarative, crisp, reads like English!):
List<String> result = employees.stream()
    .filter(e -> e.salary() > 50_000)
    .map(e -> e.name().toUpperCase(Locale.ROOT))
    .sorted()
    .toList();`,
    rubric: ['Clarifies Stream is a pipeline (not storage)', 'Covers declarative style, immutability, laziness, parallelism'],
    tags: ['Streams', 'Java8', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-STM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a `Collection` and a `Stream`?',
    hint: 'Compare **storage vs computation**, **mutability**, **reusability (many vs once)**, **evaluation (eager vs lazy)**, and **iteration (external vs internal)**.',
    mentalModel:
      'I use the **DVD vs Streaming** analogy: a **`Collection`** is like a **DVD** holding *every* frame eagerly in memory — you can add/remove items and replay it as many times as you want using external loops. A **`Stream`** is like **Netflix streaming** — it computes elements **lazily on demand**, never stores data itself, leaves the original source untouched, handles **even infinite sequences** (`Stream.iterate`), uses **internal iteration**, and can be **consumed ONLY ONCE**!',
    answerMarkdown: [
      '| Aspect | `Collection` | `Stream` |',
      '| :--- | :--- | :--- |',
      '| **Purpose** | **Stores** & manages data in memory | **Computes / transforms** a sequence of data |',
      '| **Modifies data?** | Yes (`add`, `remove`, `set`) | **No** (never mutates source!) |',
      '| **Evaluation** | **Eager** (all elements exist upfront) | **Lazy** (runs only on terminal op) |',
      '| **Reusable?** | **Yes** (iterate unlimited times) | **No — single-use only** |',
      '| **Iteration style** | **External** (`for-each`, `Iterator`) | **Internal** (API drives traversal) |',
      '| **Infinite data?** | Impossible | **Yes** (`Stream.generate().limit(5)`) |',
    ].join('\n'),
    codeSnippet: `// Collection: eagerly stores data in memory & can be iterated unlimited times
List<String> list = List.of("a", "b", "c");
System.out.println("Pass 1 size: " + list.size());
System.out.println("Pass 2 size: " + list.size());

// Stream: lazy computation pipeline — SINGLE-USE only!
Stream<String> stream = list.stream();
stream.forEach(System.out::println); // Consumes & closes 'stream'

// Trying to reuse it throws IllegalStateException!
try {
    stream.count();
} catch (IllegalStateException e) {
    System.out.println("Cannot reuse stream: " + e.getMessage());
}`,
    rubric: ['Compares storage vs pipeline, eager vs lazy, reusable vs single-use, external vs internal iteration'],
    tags: ['Streams', 'Collections', 'Comparison'],
  }),
  q({
    questionId: 'CJ-STM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different ways to create a Stream in Java?',
    hint: 'Cover **Collections, Arrays, `Stream.of()` / `ofNullable()`**, **primitive ranges (`IntStream.range`)**, **infinite generators (`iterate`/`generate`)**, **`Stream.builder()`**, and **I/O (`Files.lines`, `Pattern.splitAsStream`)**!',
    mentalModel:
      'In Java, you can spin up a Stream from almost any source: **(1) Collections:** `list.stream()` / `list.parallelStream()`. **(2) Arrays:** `Arrays.stream(arr)` (and `Arrays.stream(arr, start, end)` for a slice!). **(3) Static factories:** `Stream.of("a", "b")`, `Stream.empty()`, and **`Stream.ofNullable(x)`** (Java 9+ — returns empty stream if `null` instead of throwing `NPE`!). **(4) Infinite streams:** `Stream.generate(Supplier)` and `Stream.iterate(seed, fn)` (always pair with `.limit()` or Java 9’s 3-arg `iterate(seed, hasNext, next)`!). **(5) Primitive streams:** `IntStream.range(1, 10)` / `rangeClosed(1, 10)`. **(6) I/O & Strings:** `Files.lines(path)` *(remember `try-with-resources`!)* and `"a,b,c".lines()` (Java 11+).',
    answerMarkdown: [
      '1. **From Collection:** `collection.stream()` / `collection.parallelStream()`',
      '2. **From Array:** `Arrays.stream(array)` (also primitive `IntStream` for `int[]`!)',
      '3. **From Values:** `Stream.of(a, b, c)`, `Stream.empty()`, `Stream.ofNullable(val)` (Java 9+)',
      '4. **Infinite Factories:** `Stream.generate(supplier)`, `Stream.iterate(seed, fn)`',
      '5. **Primitive Ranges:** `IntStream.range(0, 5)` (`0..4`), `IntStream.rangeClosed(1, 5)` (`1..5`)',
      '6. **Builder:** `Stream.<String>builder().add("a").add("b").build()`',
      '7. **Files / Strings:** `Files.lines(path)` *(close with `try-with-resources`!)*, `text.lines()` (Java 11+)',
    ].join('\n'),
    codeSnippet: `Stream<String> fromList   = List.of("a", "b").stream();
IntStream      fromArr    = Arrays.stream(new int[]{1, 2, 3});
Stream<String> fromVals   = Stream.of("Java", "Spring");
Stream<String> safeNull   = Stream.ofNullable(maybeNull);       // Empty if null!
IntStream      range      = IntStream.rangeClosed(1, 5);        // 1, 2, 3, 4, 5
Stream<Integer> evens     = Stream.iterate(0, n -> n < 10, n -> n + 2); // Java 9+: 0,2,4,6,8
Stream<Double> randoms    = Stream.generate(Math::random).limit(3);

// ALWAYS close File streams to prevent OS file-handle leaks!
try (Stream<String> lines = Files.lines(Path.of("app.log"))) {
    long errors = lines.filter(l -> l.contains("ERROR")).count();
}`,
    rubric: ['Lists collections, arrays, Stream.of/ofNullable, iterate/generate, IntStream.range, and Files.lines'],
    tags: ['Streams', 'Creation'],
  }),
  q({
    questionId: 'CJ-STM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are intermediate and terminal operations in Stream API?',
    hint: '**Intermediate = lazy, returns a `Stream`** (`filter`, `map`, `flatMap`, `sorted`, `distinct`, `peek`). **Terminal = eager trigger, returns a non-`Stream` result or `void`** (`collect`, `toList`, `count`, `reduce`, `forEach`, `findFirst`).',
    mentalModel:
      '**Intermediate operations** transform or filter the pipeline and **always return another `Stream`** so you can keep chaining (`filter`, `map`, `flatMap`, `distinct`, `sorted`, `limit`, `skip`, `peek`). They are **100% lazy** — writing `.filter(...).map(...)` does *zero* work until a terminal operation arrives! (Even better: distinguish **stateless** ops like `filter`/`map` from **stateful** ops like `sorted`/`distinct`, which must buffer elements!) **Terminal operations** **trigger execution** of the whole pipeline, **consume the Stream**, and return a final concrete value (`List`, `Optional`, `long`, `boolean`) or `void` (`forEach`).',
    answerMarkdown: [
      '| Aspect | Intermediate Operations | Terminal Operations |',
      '| :--- | :--- | :--- |',
      '| **Return type** | Another **`Stream<T>`** | Concrete value (`List`, `Optional`, `long`) or `void` |',
      '| **Execution** | **Lazy** (deferred until terminal op) | **Eager** (triggers entire pipeline!) |',
      '| **Count per pipeline** | `0` or more (chainable) | **Exactly `1`** (closes the stream) |',
      '| **Examples** | `filter`, `map`, `flatMap`, `distinct`, `sorted`, `limit`, `skip`, `peek` | `toList`, `collect`, `reduce`, `count`, `forEach`, `findFirst`, `anyMatch`, `min`/`max` |',
      '',
      '*(Bonus: **Stateless** intermediate ops = `filter`, `map`, `flatMap`; **Stateful** = `sorted`, `distinct`, `limit`.)*',
    ].join('\n'),
    codeSnippet: `// Nothing executes until .toList() is reached!
List<String> out = List.of("a", "bb", "ccc").stream()
    .filter(s -> s.length() > 1)  // Intermediate (lazy, stateless)
    .map(String::toUpperCase)     // Intermediate (lazy, stateless)
    .sorted()                     // Intermediate (lazy, stateful — buffers!)
    .toList();                    // Terminal (triggers pipeline & closes stream!)`,
    rubric: ['Distinguishes lazy/Stream-returning vs eager/closing', 'Bonus: mentions stateless vs stateful intermediate ops'],
    tags: ['Streams', 'Operations'],
  }),
  q({
    questionId: 'CJ-STM-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `map()` and `flatMap()`?',
    hint: '**`map()` = 1-to-1 transformation** (`Stream<T> → Stream<R>`). **`flatMap()` = 1-to-many + flatten** (`Stream<T> → Stream<R>` from `Function<T, Stream<R>>`)!',
    mentalModel:
      '**`map()`** is a **1-to-1 transformation**: 3 input elements produce **3 output elements** (`Order → OrderDto`). If your mapper returns a `List` or `Stream`, `map()` leaves you stuck with a nested **`Stream<List<Item>>`**! **`flatMap()`** solves that by doing **transform + flatten in one step** (1-to-0, 1-to-1, or 1-to-many): it takes a function returning a `Stream<R>` and **flattens all inner streams into a single flat `Stream<R>`** — perfect for pulling all `OrderItem`s across a list of `Order`s or turning `List<Optional<T>>` into `List<T>` (`flatMap(Optional::stream)`)!',
    answerMarkdown: [
      '| Aspect | `map()` | `flatMap()` |',
      '| :--- | :--- | :--- |',
      '| **Mapping cardinality** | **1 → 1** | **1 → 0..N** (transforms **and flattens**!) |',
      '| **Mapper function** | `T → R` | `T → Stream<R>` |',
      '| **Nested result?** | `Stream<List<Item>>` (nested!) | **`Stream<Item>`** (flat!) |',
      '| **Classic example** | `user → user.getEmail()` | `order → order.getItems().stream()` |',
    ].join('\n'),
    codeSnippet: `List<List<String>> groups = List.of(List.of("A", "B"), List.of("C", "D"));

// map(): keeps 2D nesting -> List<List<String>>
List<List<String>> nested = groups.stream()
    .map(group -> group)
    .toList();
System.out.println("map():     " + nested); // [[A, B], [C, D]]

// flatMap(): unwraps 1 level -> flat List<String>
List<String> flat = groups.stream()
    .flatMap(Collection::stream)
    .toList();
System.out.println("flatMap(): " + flat);   // [A, B, C, D]`,
    rubric: ['Contrasts 1-to-1 vs 1-to-many + flatten', 'Shows nested vs flat type signature'],
    tags: ['Streams', 'map', 'flatMap'],
  }),
  q({
    questionId: 'CJ-STM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `filter()` and `map()`?',
    hint: '**`filter()` changes the *count* (takes `Predicate<T>`, keeps type `T`)**. **`map()` changes the *type/value* (takes `Function<T, R>`, keeps the exact same count!)**.',
    mentalModel:
      'Think of a **bouncer** vs a **translator**: **`filter()`** is a **bouncer** — it takes a **`Predicate<T>`**, keeps the **exact same type `T`**, and may **shrink the number of elements** (0 to N). **`map()`** is a **translator** — it takes a **`Function<T, R>`**, **preserves the exact count** of elements, and can **change each element’s value or type** (`Employee → String` name).',
    answerMarkdown: [
      '| Aspect | `filter()` | `map()` |',
      '| :--- | :--- | :--- |',
      '| **Functional Interface** | **`Predicate<T>`** (`T → boolean`) | **`Function<T, R>`** (`T → R`) |',
      '| **Changes element count?** | **Yes** (`0..N`) | **No** (always `1:1`) |',
      '| **Changes element type?** | **No** (`Stream<T> → Stream<T>`) | **Yes** (`Stream<T> → Stream<R>`) |',
      '| **Best order** | Put **`filter()` BEFORE `map()`** to skip transforming discarded elements! | Runs only on survivors |',
    ].join('\n'),
    codeSnippet: `// Best performance order: filter() FIRST so map() skips rejected elements!
record Employee(String name, int salary) {}
List<Employee> employees = List.of(
    new Employee("Asha", 80_000),
    new Employee("Ravi", 40_000),
    new Employee("Meera", 95_000)
);

List<String> highEarners = employees.stream()
    .filter(e -> e.salary() > 50_000) // Shrinks count (3 -> 2), keeps type Employee
    .map(Employee::name)              // Changes type Employee -> String, keeps count (2 -> 2)
    .toList();

System.out.println(highEarners); // [Asha, Meera]`,
    rubric: ['Distinguishes Predicate vs Function, count vs type', 'Notes filter-before-map optimization'],
    tags: ['Streams', 'filter', 'map'],
  }),
  q({
    questionId: 'CJ-STM-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is lazy evaluation in Stream API?',
    hint: 'Intermediate ops run **ONLY when a terminal op is invoked** — and Java uses **loop fusion (element-by-element vertical processing)** + **short-circuiting** (`findFirst()`)!',
    mentalModel:
      '**Lazy evaluation** means **intermediate operations (`filter`, `map`, `peek`) execute ZERO code when called** — they simply record a stage in the pipeline blueprint! Work starts **only when a terminal operation** (like `toList()`, `findFirst()`, `count()`) pulls from the end. Even better, Java performs **vertical loop fusion**: instead of filtering the *entire* list into a temp list and then mapping the *entire* temp list, **each element flows vertically** through `filter → map` one by one! Combined with **short-circuiting** ops like `findFirst()` or `anyMatch()`, finding the first matching item out of 1,000,000 might inspect **only 2 elements** instead of all million!',
    answerMarkdown: [
      '- **No terminal op = zero execution:** `peek()` / `filter()` / `map()` never fire until a terminal op triggers the pipeline.',
      '- **Vertical processing (loop fusion):** Element 1 passes `filter → map`, *then* Element 2 passes `filter → map` (no giant intermediate lists!).',
      '- **Short-circuiting:** `findFirst()`, `findAny()`, `anyMatch()`, `allMatch()`, `noneMatch()`, `limit()` stop immediately once the answer is known.',
    ].join('\n'),
    codeSnippet: `// Trace vertical fusion + short-circuiting:
Optional<String> first = List.of("a", "bb", "ccc", "dddd").stream()
    .filter(s -> {
        System.out.println("filter: " + s);
        return s.length() > 2;
    })
    .map(s -> {
        System.out.println("map: " + s);
        return s.toUpperCase();
    })
    .findFirst(); // Stops IMMEDIATELY at "ccc"! "dddd" is NEVER even touched!

// Output:
// filter: a
// filter: bb
// filter: ccc
// map: ccc`,
    rubric: ['Explains deferred execution until terminal op', 'Shows vertical fusion + short-circuiting example'],
    tags: ['Streams', 'LazyEvaluation', 'Performance'],
  }),
  q({
    questionId: 'CJ-STM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `findFirst()` and `findAny()`?',
    hint: '**Deterministic encounter order** vs **any match (faster on parallel streams!)** — both are **short-circuiting** and return **`Optional<T>`**!',
    mentalModel:
      'Both are **short-circuiting terminal operations** returning **`Optional<T>`** (empty if no element exists or matches). On a **sequential stream**, they usually behave identically. On a **parallel stream**, **`findFirst()` must preserve encounter order** — forcing extra coordination across threads to guarantee you get the *earliest* matching element — whereas **`findAny()` is free to return whichever thread finds a match first**, making it noticeably faster in parallel pipelines when you don’t care *which* match you get!',
    answerMarkdown: [
      '| Aspect | `findFirst()` | `findAny()` |',
      '| :--- | :--- | :--- |',
      '| **Return type** | `Optional<T>` | `Optional<T>` |',
      '| **Short-circuiting?** | Yes | Yes |',
      '| **Encounter order guaranteed?** | **Always** (1st matching element) | **No** (arbitrary element) |',
      '| **Parallel stream performance** | Slower (thread coordination cost) | **Faster** (first thread to match wins!) |',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(10, 20, 30, 40, 50);

// On a parallel stream:
// findFirst() ALWAYS respects encounter order (slower due to thread coordination)
Optional<Integer> first = nums.parallelStream()
    .filter(n -> n > 15)
    .findFirst(); // Guaranteed Optional[20]

// findAny() returns whichever thread matches FIRST (faster on parallel streams!)
Optional<Integer> any = nums.parallelStream()
    .filter(n -> n > 15)
    .findAny();   // Could be Optional[20], Optional[30], Optional[40], or Optional[50]

System.out.println("first=" + first.orElse(-1) + ", any=" + any.orElse(-1));`,
    rubric: ['Deterministic vs non-deterministic in parallel streams', 'Both return Optional<T> and short-circuit'],
    tags: ['Streams', 'Comparison'],
  }),
  q({
    questionId: 'CJ-STM-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `limit()` and `skip()`?',
    hint: '**`limit(n)`** keeps at most the **first `n`** elements (short-circuiting!); **`skip(n)`** discards the **first `n`** elements — **combine them for pagination (`skip(page * size).limit(size)`)!**',
    mentalModel:
      'Think of **SQL `OFFSET` and `LIMIT`**! **`skip(n)`** discards the first `n` elements (if the stream has fewer than `n`, you cleanly get an empty stream — no exception!). **`limit(n)`** truncates the stream to at most `n` elements (and **short-circuits**, letting you slice infinite streams like `Stream.generate(...).limit(5)`!). Together, **`stream.skip(page * size).limit(size)`** implements classic in-memory pagination!',
    answerMarkdown: [
      '- **`limit(long maxSize)`:** Keeps **at most the first `maxSize`** elements (**short-circuiting**; works on infinite streams!).',
      '- **`skip(long n)`:** Discards the **first `n`** elements (returns empty stream if `n >= size`).',
      '- **Order matters!** `skip(2).limit(3)` skips 2 then takes 3 (`[3, 4, 5]`); `limit(3).skip(2)` takes 3 then skips 2 (`[3]`!).',
      '- **Negative `n`:** Both throw **`IllegalArgumentException`** if `n < 0`.',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(1, 2, 3, 4, 5, 6, 7, 8);

// Page 2 (0-indexed page=1, size=3): skip 3, take 3 -> [4, 5, 6]
int page = 1, size = 3;
List<Integer> pageItems = nums.stream()
    .skip((long) page * size)
    .limit(size)
    .toList(); // [4, 5, 6]

// Notice order matters:
nums.stream().limit(3).skip(2).toList(); // [3] (NOT [3, 4, 5]!)`,
    rubric: ['Explains limit vs skip + order sensitivity + pagination formula'],
    tags: ['Streams', 'Operations'],
  }),
  q({
    questionId: 'CJ-STM-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `distinct()` operation?',
    hint: '**Stateful intermediate op** removing duplicates using **`equals()` and `hashCode()`** (backed by a `HashSet` / `LinkedHashSet` internally!), preserving encounter order on ordered streams!',
    mentalModel:
      '**`distinct()`** is a **stateful intermediate operation** that strips duplicate elements from a stream, keeping only the **first occurrence** (preserving encounter order on ordered streams like `List`). Under the hood it relies on **`Object.equals()` and `hashCode()`** (using a `LinkedHashSet` internally!) — so for custom classes like `Employee`, **`distinct()` will silently fail to deduplicate unless you override BOTH `equals()` and `hashCode()`** (or use a Java `record`!). *(Tip: to deduplicate by a **single field** like `email`, use a `ConcurrentHashMap.newKeySet()` filter or `Collectors.toMap()`!)*',
    answerMarkdown: [
      '- **Type:** **Stateful** intermediate operation (tracks seen elements in memory!).',
      '- **Equality check:** Uses **`equals()` and `hashCode()`** (just like `HashSet`).',
      '- **Order:** Preserves first-occurrence order on ordered streams.',
      '- **Custom-object trap:** Forgetting to override `equals()`/`hashCode()` causes `distinct()` to compare memory references!',
    ].join('\n'),
    codeSnippet: `List<String> tags = List.of("java", "spring", "java", "kafka", "spring");
List<String> unique = tags.stream().distinct().toList(); // ["java", "spring", "kafka"]

// Deduplicate custom objects by a specific property (e.g., email):
Set<String> seenEmails = new HashSet<>();
List<User> uniqueByEmail = users.stream()
    .filter(u -> seenEmails.add(u.email().toLowerCase(Locale.ROOT)))
    .toList();`,
    rubric: ['Explains equals/hashCode dependency & stateful tracking', 'Shows property-based dedup bonus'],
    tags: ['Streams', 'Operations'],
  }),
  q({
    questionId: 'CJ-STM-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `sorted()` and `collect()`?',
    hint: '**`sorted()`** is a **stateful intermediate op** (returns a `Stream<T>`); **`collect()`** is a **terminal op** (triggers the pipeline and materializes a `List`, `Set`, `Map`, `String`, etc.!).',
    mentalModel:
      'They sit in completely different phases of a Stream pipeline! **`sorted()`** is a **stateful intermediate operation**: it buffers all elements, sorts them using natural order (`Comparable`) or a supplied `Comparator`, and returns a **new sorted `Stream<T>`** (remember: it doesn’t even run until a terminal op arrives, and it never mutates the source list!). **`collect()`** is a **terminal operation**: it **triggers execution**, closes the stream, and **reduces elements into a mutable result container** using a `Collector` (`Collectors.toList()`, `toSet()`, `toMap()`, `groupingBy()`, `joining()`).',
    answerMarkdown: [
      '| Aspect | `sorted()` | `collect()` |',
      '| :--- | :--- | :--- |',
      '| **Operation type** | **Intermediate** (stateful) | **Terminal** (closes stream!) |',
      '| **Return type** | `Stream<T>` | `R` (`List`, `Set`, `Map`, `String`, custom) |',
      '| **Execution** | Lazy (buffers when triggered) | **Eager** (triggers entire pipeline) |',
      '| **Purpose** | Order elements (`Comparable` / `Comparator`) | Materialize / group / aggregate results |',
    ].join('\n'),
    codeSnippet: `List<String> sortedNames = employees.stream()
    .map(Employee::name)               // Intermediate (stateless, lazy)
    .sorted(Comparator.naturalOrder()) // Intermediate (stateful — buffers, returns Stream<String>)
    .collect(Collectors.toList());     // Terminal — triggers pipeline & materializes List<String>!

System.out.println(sortedNames);`,
    rubric: ['Contrasts stateful intermediate sorted() vs terminal collect()'],
    tags: ['Streams', 'Comparison'],
  }),
  q({
    questionId: 'CJ-STM-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `reduce()` operation?',
    hint: '**Terminal fold operation** collapsing a stream of `N` elements into **1 single value** (sum, max, concat, merged object) — show **both 1-arg (`Optional<T>`) and 2-arg (`identity`) overloads**, plus the **associativity rule for parallel streams**!',
    mentalModel:
      '**`reduce()`** is a **terminal operation that repeatedly combines elements to fold the entire stream into a single result** — like summing numbers, finding the longest word, or computing a factorial! It has **three overloads**: **(1) 1-arg `reduce(accumulator)`** → returns **`Optional<T>`** (empty if the stream is empty). **(2) 2-arg `reduce(identity, accumulator)`** → returns **`T`** directly (e.g., `0` for sum, `1` for product). **(3) 3-arg `reduce(identity, accumulator, combiner)`** → used when transforming types or merging partial results in **parallel streams**! Always make sure the identity is a true identity (`0 + x = x`) and the accumulator is **associative** so parallel streams return the exact right answer!',
    answerMarkdown: [
      '- **1-arg:** `Optional<T> reduce(BinaryOperator<T> accumulator)` (safe for empty streams).',
      '- **2-arg:** `T reduce(T identity, BinaryOperator<T> accumulator)` (returns `identity` if stream is empty).',
      '- **3-arg:** `<U> U reduce(U identity, BiFunction<U, ? super T, U> acc, BinaryOperator<U> combiner)` (parallel merge).',
      '- **Tip:** For numeric sums/averages, prefer **`mapToInt().sum()`** or **`mapToDouble().average()`** (zero boxing!).',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(2, 3, 4);

// 2-arg reduce with true identity (0 for sum, 1 for multiply!):
int sum     = nums.stream().reduce(0, Integer::sum);   // 9
int product = nums.stream().reduce(1, (a, b) -> a * b);// 24

// 1-arg reduce -> returns Optional<T> (handles empty stream cleanly!):
Optional<Integer> max = nums.stream().reduce(Integer::max); // Optional[4]

// Parallel-stream trap: identity MUST be true identity (0, NOT 100!)
// List.of(1, 2).parallelStream().reduce(100, Integer::sum) -> 203 (WRONG! Applied per thread!)`,
    rubric: ['Explains folding N -> 1 value + 1-arg Optional vs 2-arg identity', 'Mentions associative/identity rule for parallel streams'],
    tags: ['Streams', 'reduce'],
  }),
  q({
    questionId: 'CJ-STM-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `forEach()` and `forEachOrdered()`?',
    hint: 'Identical on sequential streams; on **parallel streams**, `forEach()` prints in **arbitrary thread order** (faster), while `forEachOrdered()` enforces **encounter order** (slower)!',
    mentalModel:
      'On a **sequential stream**, both behave identically. On a **parallel stream**, **`forEach()`** lets every worker thread execute the `Consumer` the instant it finishes an element — **maximum speed, completely scrambled output order**! **`forEachOrdered()`** forces threads to hand off results in the stream’s original **encounter order** (e.g., `1, 2, 3, 4, 5`), guaranteeing deterministic ordering — at the cost of extra synchronization overhead that can cancel out parallel speedup!',
    answerMarkdown: [
      '| Aspect | `forEach()` | `forEachOrdered()` |',
      '| :--- | :--- | :--- |',
      '| **Sequential stream** | Encounter order | Encounter order |',
      '| **Parallel stream order** | **Non-deterministic** (thread race order) | **Strictly encounter order** |',
      '| **Parallel speed** | **Faster** (no ordering barrier) | Slower (coordination overhead) |',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(1, 2, 3, 4, 5);

// Parallel forEach(): maximum speed, SCRAMBLED order!
System.out.print("forEach:        ");
nums.parallelStream().forEach(System.out::print);        // e.g., 35142

// Parallel forEachOrdered(): preserves encounter order (extra sync cost!)
System.out.print("\\nforEachOrdered: ");
nums.parallelStream().forEachOrdered(System.out::print); // Always: 12345`,
    rubric: ['Distinguishes parallel encounter order vs speed trade-off'],
    tags: ['Streams', 'Parallel', 'Comparison'],
  }),
  q({
    questionId: 'CJ-STM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between sequential and parallel streams?',
    hint: '**Single thread** vs **`ForkJoinPool.commonPool()`** — AND always list the **3 traps** where `parallelStream()` actually **hurts** in Spring Boot backends!',
    mentalModel:
      'A **sequential stream** processes elements one-by-one on the **calling thread** (deterministic, zero splitting/locking overhead). A **parallel stream** splits the data source via a **`Spliterator`** across **`ForkJoinPool.commonPool()`** (sized to `CPU cores - 1` by default) to crunch chunks in parallel. **The senior Spring Boot warning I always add:** do **NOT** blindly slap `.parallelStream()` on everything! **(1)** For **small lists** (< ~10,000 items), thread-coordination overhead makes it **slower** than sequential. **(2)** **Never do blocking I/O** (DB queries, HTTP calls) inside `parallelStream()` — it **starves the shared JVM-wide `commonPool()`**, freezing unrelated tasks across your whole service! **(3)** Never mutate shared non-thread-safe state (like `ArrayList.add()`) inside parallel lambdas — use thread-safe **`collect()`**!',
    answerMarkdown: [
      '| Aspect | Sequential Stream | Parallel Stream |',
      '| :--- | :--- | :--- |',
      '| **Threads** | Single calling thread | **`ForkJoinPool.commonPool()`** |',
      '| **Order** | Deterministic | Non-deterministic (unless `forEachOrdered`/collect) |',
      '| **Best for** | Small data, **I/O**, ordered tasks, default choice | **Large, CPU-bound, stateless, splittable** data (e.g., `ArrayList`, arrays) |',
      '| **Poor splitters** | N/A | `LinkedList`, `Stream.iterate` (slow splitting!) |',
    ].join('\n'),
    codeSnippet: `// GOOD parallel stream: large, CPU-bound, stateless, array-backed!
long primes = LongStream.rangeClosed(1, 5_000_000)
    .parallel()
    .filter(MathUtils::isPrime)
    .count();

// BAD parallel stream: blocking HTTP/DB I/O starves ForkJoinPool.commonPool()!
// userIds.parallelStream().map(id -> httpClient.fetch(id)).toList(); // DON'T DO THIS!`,
    rubric: ['Explains ForkJoinPool.commonPool()', 'Warns about small-data overhead, blocking I/O starvation, and shared mutable state'],
    tags: ['Streams', 'Parallel', 'Performance', 'Spring'],
  }),
  q({
    questionId: 'CJ-STM-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a Stream be reused after a terminal operation? Why?',
    hint: '**NO — throws `IllegalStateException: stream has already been operated upon or closed`!** Fix: use a **`Supplier<Stream<T>>`** (or call `collection.stream()` again)!',
    mentalModel:
      '**No — a `Stream` is strictly single-use!** The instant you call a terminal operation (`count()`, `toList()`, `forEach()`, etc.), the pipeline executes and **marks the stream as consumed/closed**. Trying to invoke a second operation on that same `Stream` reference immediately throws **`IllegalStateException: stream has already been operated upon or closed`**. Why? Because streams don’t buffer source data — they may be wrapping one-shot sources like network sockets, `Files.lines()`, or infinite generators that literally *cannot* rewind! Whenever you need multiple passes, just call **`list.stream()` again** or wrap creation in a **`Supplier<Stream<T>>`**.',
    answerMarkdown: [
      '- **Reusable?** **No** — throws **`IllegalStateException: stream has already been operated upon or closed`**.',
      '- **Why:** Streams are one-pass computation pipelines (may sit over non-replayable I/O like `Files.lines()` or infinite generators).',
      '- **Clean fix:** Call `collection.stream()` again or store a **`Supplier<Stream<T>>`**.',
    ].join('\n'),
    codeSnippet: `// WITHOUT Supplier -> IllegalStateException on 2nd use!
Stream<String> s = List.of("A", "B", "C").stream();
long count = s.count(); // Consumes & closes 's'!
// s.forEach(System.out::println); // Throws IllegalStateException!

// WITH Supplier<Stream<T>> -> creates a fresh stream every time!
Supplier<Stream<String>> fresh = () -> List.of("A", "B", "C").stream();
System.out.println(fresh.get().count());               // 3
fresh.get().forEach(System.out::println);              // A, B, C`,
    rubric: ['Predicts IllegalStateException', 'Explains non-replayable pipeline reason', 'Shows Supplier<Stream<T>> fix'],
    tags: ['Streams', 'Trap'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-STM-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of integers, how would you filter even numbers and calculate their sum using Stream API?',
    hint: '**Prefer `mapToInt(Integer::intValue).sum()`** (primitive `IntStream` — **zero boxing**!) over `reduce(0, Integer::sum)`!',
    mentalModel:
      'Filter evens with `n -> n % 2 == 0` (guarding `Objects::nonNull` if the list might hold `null`!), then unbox to **`IntStream`** using **`mapToInt(Integer::intValue).sum()`**! Using `IntStream.sum()` is cleaner *and* faster than `reduce(0, Integer::sum)` because it avoids repeatedly boxing partial sums back into heap `Integer` objects (and safely returns `0` for an empty stream!).',
    answerMarkdown: [
      '- **Recommended:** `filter(n -> n % 2 == 0).mapToInt(Integer::intValue).sum()` (zero boxing!).',
      '- **Alternative:** `filter(n -> n % 2 == 0).reduce(0, Integer::sum)`.',
      '- **Null-safety:** Add `.filter(Objects::nonNull)` if input can contain `null`.',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(1, 2, 3, 4, 5, 6, 7, 8);

int evenSum = nums.stream()
    .filter(Objects::nonNull)     // Safe against null elements
    .filter(n -> n % 2 == 0)      // Keeps 2, 4, 6, 8
    .mapToInt(Integer::intValue)  // Primitive IntStream (no boxing overhead!)
    .sum();                       // 20 (returns 0 if no evens match)`,
    rubric: ['Uses filter + mapToInt().sum() (or reduce)', 'Handles empty/null case cleanly'],
    tags: ['Streams', 'Scenario'],
  }),
  q({
    questionId: 'CJ-STM-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of `Employee` objects, how would you find employees whose salary is greater than ₹50,000?',
    hint: 'Use **`filter()`** + **`BigDecimal.compareTo(new BigDecimal("50000")) > 0`** + **`.toList()`**!',
    mentalModel:
      'Filter using `e.salary() != null && e.salary().compareTo(threshold) > 0` (using **`BigDecimal`** for exact money math — never `double`!) and collect via **`.toList()`** (Java 16+ unmodifiable list, or `.collect(Collectors.toList())` if callers need to mutate it afterward).',
    answerMarkdown: [
      '- Define `BigDecimal threshold = new BigDecimal("50000");`.',
      '- Guard against `null` salaries.',
      '- Collect with `.toList()` (unmodifiable) or `.collect(Collectors.toCollection(ArrayList::new))` (mutable).',
    ].join('\n'),
    codeSnippet: `record Employee(int id, String name, String dept, BigDecimal salary) {}
BigDecimal threshold = new BigDecimal("50000");

List<Employee> highEarners = employees.stream()
    .filter(e -> e.salary() != null && e.salary().compareTo(threshold) > 0)
    .toList();`,
    rubric: ['Uses filter() + compareTo > 0 + toList()'],
    tags: ['Streams', 'Scenario'],
  }),
  q({
    questionId: 'CJ-STM-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of employee names, how would you convert all names to uppercase and sort them alphabetically?',
    hint: '**`map(s -> s.toUpperCase(Locale.ROOT)).sorted().toList()`** — add `Objects::nonNull` guard if dirty input is possible!',
    mentalModel:
      'Chain **`filter(Objects::nonNull)` → `map(s -> s.toUpperCase(Locale.ROOT))` → `sorted()` → `.toList()`**! Using `Locale.ROOT` prevents subtle locale-dependent casing bugs, and uppercasing *before* `sorted()` also ensures `"asha"` and `"Zara"` sort consistently (`"ASHA"` before `"ZARA"`)!',
    answerMarkdown: [
      '- Uppercase **before** `sorted()` so mixed-case input sorts accurately (`"asha"` vs `"Zara"`!).',
      '- Use **`Locale.ROOT`** for predictable cross-environment casing.',
    ].join('\n'),
    codeSnippet: `List<String> names = List.of("zara", "Asha", "meera", "ravi");

List<String> result = names.stream()
    .filter(Objects::nonNull)
    .map(name -> name.trim().toUpperCase(Locale.ROOT)) // Normalize BEFORE sorting!
    .sorted()
    .toList(); // ["ASHA", "MEERA", "RAVI", "ZARA"]`,
    rubric: ['Maps uppercase (Locale.ROOT) before sorted()'],
    tags: ['Streams', 'Scenario'],
  }),
  q({
    questionId: 'CJ-STM-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of employees, how would you find the employee with the highest salary using Stream API?',
    hint: '**`employees.stream().max(Comparator.comparing(Employee::salary))`** — returns **`Optional<Employee>`**! *(Bonus: handle **ties** for multiple top earners!)*',
    mentalModel:
      'Use **`max(Comparator.comparing(Employee::salary))`**, which runs in a single **`O(n)`** pass (faster than sorting in `O(n log n)`!) and returns **`Optional<Employee>`** safely if the list is empty! I also mention the subtle follow-up interviewers love: **what if two employees are *tied* for the highest salary?** `max()` returns only one; if you need *all* tied top earners, group by salary into a `TreeMap` and take `lastEntry().getValue()`!',
    answerMarkdown: [
      '- **Single top earner (`O(n)`):** `employees.stream().max(Comparator.comparing(Employee::salary))` → returns **`Optional<Employee>`**.',
      '- **Why better than `sorted().findFirst()`?** `max()` is **`O(n)`** with zero sorting overhead (vs `O(n log n)`!).',
      '- **Bonus (all ties for max):** Group into `TreeMap` by salary and read `lastEntry().getValue()`.',
    ].join('\n'),
    codeSnippet: `// O(n) single pass — returns Optional.empty() safely if list is empty!
Optional<Employee> topEarner = employees.stream()
    .filter(e -> e.salary() != null)
    .max(Comparator.comparing(Employee::salary));

topEarner.ifPresent(e -> System.out.println("Highest paid: " + e.name()));

// Bonus: get ALL employees tied for the highest salary:
List<Employee> allTopEarners = employees.stream()
    .collect(Collectors.groupingBy(Employee::salary, TreeMap::new, Collectors.toList()))
    .lastEntry()
    .getValue();`,
    rubric: ['Uses stream().max(Comparator.comparing(...)) returning Optional', 'Notes O(n) vs O(n log n) sort'],
    tags: ['Streams', 'Scenario'],
  }),
  q({
    questionId: 'CJ-STM-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of employees, how would you group employees by department using `Collectors.groupingBy()`?',
    hint: 'Show **basic `groupingBy(Employee::dept)`** *plus* **downstream collectors** (`counting()`, `summingDouble()` / `mapping()`, `maxBy()`) — interviewers *always* ask the follow-up!',
    mentalModel:
      'Start with the crisp one-liner: **`Map<String, List<Employee>> byDept = employees.stream().collect(Collectors.groupingBy(Employee::dept));`**. Then show mastery by mentioning **downstream collectors** — because 90% of interviewers immediately ask “now count per department” or “now get highest salary per department” or “just the names per department”! And remember one sharp gotcha: **`groupingBy()` throws `NullPointerException` if the classifier returns `null`** — so normalize missing departments (e.g., `e -> Objects.requireNonNullElse(e.dept(), "UNASSIGNED")`)!',
    answerMarkdown: [
      '- **Basic:** `Collectors.groupingBy(Employee::dept)` → `Map<String, List<Employee>>`.',
      '- **Count per dept:** `groupingBy(Employee::dept, Collectors.counting())` → `Map<String, Long>`.',
      '- **Names only per dept:** `groupingBy(Employee::dept, Collectors.mapping(Employee::name, Collectors.toList()))`.',
      '- **Top earner per dept:** `groupingBy(Employee::dept, Collectors.maxBy(Comparator.comparing(Employee::salary)))`.',
      '- **Null-key trap:** Classifier returning `null` throws **`NullPointerException`**!',
    ].join('\n'),
    codeSnippet: `// 1. Basic grouping -> Map<Dept, List<Employee>>
Map<String, List<Employee>> byDept = employees.stream()
    .collect(Collectors.groupingBy(
        e -> Objects.requireNonNullElse(e.dept(), "UNASSIGNED") // Null-safe!
    ));

// 2. Count per department -> Map<Dept, Long>
Map<String, Long> countByDept = employees.stream()
    .collect(Collectors.groupingBy(Employee::dept, Collectors.counting()));

// 3. Employee names per department -> Map<Dept, List<String>>
Map<String, List<String>> namesByDept = employees.stream()
    .collect(Collectors.groupingBy(
        Employee::dept,
        Collectors.mapping(Employee::name, Collectors.toList())
    ));`,
    rubric: ['Uses Collectors.groupingBy correctly', 'Shows at least 1 downstream collector & null-key caveat'],
    tags: ['Streams', 'Collectors', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-STM-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does this code print?\n`List.of(1, 2, 3).stream().filter(n -> { System.out.print(n); return n > 1; });`',
    hint: 'Count the **terminal operations** on that line!',
    mentalModel:
      'Classic lazy-evaluation trap! There is **NO terminal operation** (`toList()`, `count()`, `forEach()`, etc.) at the end of the pipeline. So the `filter()` lambda **never executes even once** — **nothing is printed!**',
    answerMarkdown: 'Prints **nothing at all**! Intermediate operations like `filter()` and `peek()` are lazy and execute **only when a terminal operation is attached**.',
    codeSnippet: `// WITHOUT a terminal operation -> pipeline NEVER runs -> prints NOTHING!
List.of(1, 2, 3).stream()
    .filter(n -> {
        System.out.print(n); // Never executes!
        return n > 1;
    });

// WITH a terminal operation (.count()) -> pipeline executes!
long c = List.of(1, 2, 3).stream()
    .filter(n -> {
        System.out.print(n); // Prints: 123
        return n > 1;
    })
    .count();                // Returns 2`,
    options: [
      { id: 'A', text: '`123`' },
      { id: 'B', text: '`23`' },
      { id: 'C', text: 'Prints nothing (no terminal operation!)' },
      { id: 'D', text: 'Throws `IllegalStateException`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Catches missing terminal operation (lazy evaluation)'],
    tags: ['Streams', 'LazyEvaluation', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-STM-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if `Collectors.toMap(User::id, User::name)` encounters **two `User` objects with the same `id`** (no merge function provided)?',
    hint: 'Unlike `HashMap.put()`, `Collectors.toMap()` does **NOT** silently overwrite by default!',
    mentalModel:
      'Huge real-world Spring Boot bug! Without a 3rd merge-function argument, `Collectors.toMap()` refuses to guess which value to keep and throws **`IllegalStateException: Duplicate key ...`**! Always pass a merge function like **`(existing, replacement) -> existing`** (or `replacement`) when keys might collide!',
    answerMarkdown: 'Throws **`IllegalStateException: Duplicate key ...`**. Pass a 3rd merge function argument `(a, b) -> b` to resolve duplicates cleanly.',
    codeSnippet: `record User(int id, String name) {}
List<User> users = List.of(new User(1, "Asha"), new User(1, "Asha Updated"));

// WITHOUT merge function -> throws IllegalStateException: Duplicate key 1!
// Map<Integer, String> bad = users.stream()
//     .collect(Collectors.toMap(User::id, User::name));

// WITH merge function (oldVal, newVal) -> newVal -> handles duplicates cleanly!
Map<Integer, String> map = users.stream()
    .collect(Collectors.toMap(User::id, User::name, (oldVal, newVal) -> newVal));
System.out.println(map); // {1=Asha Updated}`,
    options: [
      { id: 'A', text: 'Silently overwrites the first value with the second' },
      { id: 'B', text: 'Silently keeps the first value and drops the second' },
      { id: 'C', text: 'Throws `IllegalStateException: Duplicate key`' },
      { id: 'D', text: 'Creates a `Map<Integer, List<String>>`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Collectors.toMap throws IllegalStateException on duplicate keys without merge fn'],
    tags: ['Streams', 'Collectors', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-STM-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the difference between **Java 16’s `stream.toList()`** and **`stream.collect(Collectors.toList())`**?',
    hint: 'Think about **mutability** (`add()`/`sort()`) and **`null` elements** (`List.of()` rejects nulls, does `stream.toList()`?)!',
    mentalModel:
      'Awesome modern Java interview question! **`stream.toList()`** (Java 16+) returns an **unmodifiable list** (calling `.add()` throws `UnsupportedOperationException`!) — **AND unlike `List.of()`, it *DOES* allow `null` elements!** Meanwhile, **`Collectors.toList()`** returns a **mutable `ArrayList`** today (though the Javadoc makes no strict mutability guarantee — use `Collectors.toCollection(ArrayList::new)` if you must guarantee mutability!).',
    answerMarkdown: '`stream.toList()` returns an **unmodifiable list that allows `null`s**; `Collectors.toList()` typically returns a **mutable `ArrayList`**.',
    codeSnippet: `// Java 16+ stream.toList(): UNMODIFIABLE, and DOES allow null!
List<String> imm = Stream.of("A", null).toList();
System.out.println("toList(): " + imm); // [A, null]
// imm.add("B");                        // Throws UnsupportedOperationException!

// Collectors.toList(): typically mutable ArrayList (use toCollection to guarantee mutability)
List<String> mut = Stream.of("A", null).collect(Collectors.toList());
mut.add("B");
System.out.println("Collectors.toList(): " + mut); // [A, null, B]`,
    options: [
      { id: 'A', text: '`stream.toList()` returns an unmodifiable list (and allows `null`s), while `Collectors.toList()` returns a mutable list' },
      { id: 'B', text: '`stream.toList()` rejects `null` elements with `NullPointerException`' },
      { id: 'C', text: 'They are 100% identical aliases' },
      { id: 'D', text: '`stream.toList()` automatically sorts and deduplicates elements' },
    ],
    correctAnswers: ['A'],
    rubric: ['Distinguishes unmodifiable+nullable stream.toList() vs mutable Collectors.toList()'],
    tags: ['Streams', 'Java16', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-STM-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does **`Stream.peek()`** NOT execute if you end a pipeline with **`stream.count()`** in Java 9+?',
    hint: 'Java 9+ optimizes `count()` when the stream’s size is **already known from the source**!',
    mentalModel:
      'One of the sneakiest Java 9+ Stream traps! If a pipeline only has size-preserving ops (like `map()` or `peek()`, with no `filter()`!), **Java 9+ computes `count()` directly from the `Spliterator`’s `SIZED` metadata in `O(1)`** — **skipping `peek()` and `map()` completely!** That’s why the Javadoc strictly warns: *never rely on `peek()` for production side effects* — use `forEach()` instead (and use `peek()` strictly for debugging!).',
    answerMarkdown: 'In Java 9+, `count()` **skips element traversal** when stream size is already known (`SIZED`), so **`peek()` never fires**! Use `peek()` for debugging only.',
    codeSnippet: `// In Java 9+, prints NOTHING and returns 3 in O(1)!
long c = List.of("a", "b", "c").stream()
    .peek(System.out::println) // SKIPPED by Java 9+ count() optimization!
    .count();`,
    options: [
      { id: 'A', text: '`peek()` only works on parallel streams' },
      { id: 'B', text: 'Java 9+ optimizes `count()` using known source size, skipping `peek()` entirely' },
      { id: 'C', text: '`count()` automatically calls `peek()` twice per element' },
      { id: 'D', text: '`peek()` throws `UnsupportedOperationException` before `count()`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Java 9+ SIZED count() optimization skips peek()'],
    tags: ['Streams', 'Java9', 'MCQ', 'Trap'],
  }),
];
