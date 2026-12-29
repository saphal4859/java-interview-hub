import type { Question } from '../types.js';

const TS = '2026-12-29T10:30:00.000Z';
const BATCH = 'CJ-FRC-24';
const CONCEPT = 'core-java.java-8-features.filter-reduce-and-collect';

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
    tags: ['Java8', 'Streams', 'Collectors'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const FILTER_REDUCE_COLLECT_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-FRC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `filter()` in Java Stream API, and how does it work?',
    hint: '**Stateless, lazy intermediate operation** taking **`Predicate<? super T>`** — keeps elements matching `true`, discards `false`, preserves type & order!',
    mentalModel:
      '**`filter()`** is a **stateless, lazy intermediate operation** that acts like a gatekeeper on your stream. You pass it a **`Predicate<T>`** (`T → boolean`). Whenever a terminal operation pulls elements through, `filter()` evaluates each item independently — forwarding it downstream if the predicate returns **`true`** and silently dropping it if **`false`**. It **never changes the element type (`Stream<T> → Stream<T>`)**, **never mutates the source collection**, and runs best when placed **early** in the pipeline so expensive `map()`/`sorted()` stages only touch matching elements!',
    answerMarkdown: [
      '- **Signature:** `Stream<T> filter(Predicate<? super T> predicate)`',
      '- **Traits:** Intermediate, **lazy**, **stateless**, preserves encounter order.',
      '- **Tip:** Place **`filter()` before `map()` and `sorted()`** to avoid transforming/sorting discarded rows!',
    ].join('\n'),
    codeSnippet: `List<String> emails = Arrays.asList("a@x.com", null, "invalid", "b@y.com", "");

List<String> valid = emails.stream()
    .filter(Objects::nonNull)       // Guard 1: drop null safely
    .filter(e -> e.contains("@"))   // Guard 2: Predicate<String> gatekeeper
    .toList();

System.out.println(valid);          // [a@x.com, b@y.com]`,
    rubric: ['States Predicate<T>, lazy stateless intermediate op, preserves type & order'],
    tags: ['Streams', 'filter'],
  }),
  q({
    questionId: 'CJ-FRC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `reduce()` in Java Stream API, and why is it used?',
    hint: '**Terminal immutable fold operation** combining stream elements pairwise into **ONE single result** (sum, product, max, min, merged immutable value)!',
    mentalModel:
      '**`reduce()`** is a **terminal operation** that collapses (folds) a stream of `N` elements into **a single immutable summary value** by repeatedly applying an associative combining function! Classic examples are summing numbers, multiplying for factorial, picking the longest string, or finding the max/min. Unlike `collect()` (which *mutates* an accumulator container like `ArrayList` or `StringBuilder`), `reduce()` works best with **immutable values** — creating a new combined result at every step.',
    answerMarkdown: [
      '- **Role:** **Immutable reduction** (`N` elements → **`1` result**).',
      '- **Type:** **Terminal operation** (triggers pipeline & closes stream).',
      '- **Parallel requirement:** Accumulator **must be associative** (`(a op b) op c == a op (b op c)`), and identity must satisfy `id op x == x`.',
      '- **Performance tip:** For numeric sums/averages, prefer **`mapToInt().sum()`** over boxed `reduce(0, Integer::sum)`.',
    ].join('\n'),
    codeSnippet: `List<Integer> prices = List.of(120, 80, 200);

// 2-arg reduce with neutral identity 0:
//   step 1: 0   + 120 = 120
//   step 2: 120 + 80  = 200
//   step 3: 200 + 200 = 400
int total = prices.stream().reduce(0, Integer::sum);
System.out.println("Total: " + total); // 400

// 1-arg reduce (no identity -> returns Optional<T>, safe on empty streams!):
Optional<Integer> maxPrice = prices.stream().reduce(Integer::max);
System.out.println("Max: " + maxPrice.orElse(0)); // 200`,
    rubric: ['Explains immutable fold N -> 1, terminal op, associativity'],
    tags: ['Streams', 'reduce'],
  }),
  q({
    questionId: 'CJ-FRC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `collect()` in Java Stream API, and what is its purpose?',
    hint: '**Terminal mutable reduction operation** packing stream elements into a **mutable container** (`List`, `Set`, `Map`, `StringBuilder`, grouping summaries) via a **`Collector`**!',
    mentalModel:
      '**`collect()`** is Java’s **terminal mutable-reduction operation** — the workhorse you use whenever you want to **materialize a Stream into a data structure or complex summary** (`List`, `Set`, `Map`, joined `String`, grouped departments, stats). You pass it a **`Collector`** (almost always from the **`Collectors`** utility class — `toList()`, `toSet()`, `toMap()`, `groupingBy()`, `partitioningBy()`, `joining()`). Under the hood, it creates a mutable container **per thread** (making it completely **thread-safe in parallel streams!**), accumulates elements into it, and merges containers together at the end.',
    answerMarkdown: [
      '- **Signature (common):** `<R, A> R collect(Collector<? super T, A, R> collector)`',
      '- **3-arg raw form:** `<R> R collect(Supplier<R> supplier, BiConsumer<R, ? super T> accumulator, BiConsumer<R, R> combiner)`',
      '- **Why mutable reduction?** Mutates a `StringBuilder` / `ArrayList` / `HashMap` **in place** — `O(n)` instead of `O(n²)` copying!',
      '- **Common `Collectors`:** `toList`, `toSet`, `toMap`, `joining`, `groupingBy`, `partitioningBy`, `summarizingDouble`.',
    ].join('\n'),
    codeSnippet: `List<String> names = List.of("Asha", "Ravi", "Meera", "Om");

// 1. Mutable reduction into String via StringBuilder under the hood -> O(n)!
String csv = names.stream().collect(Collectors.joining(", "));
System.out.println("CSV: " + csv); // Asha, Ravi, Meera, Om

// 2. Mutable reduction into Map<Length, List<String>>:
Map<Integer, List<String>> byLen = names.stream()
    .collect(Collectors.groupingBy(String::length));
System.out.println("Grouped: " + byLen); // {2=[Om], 4=[Asha, Ravi], 5=[Meera]}`,
    rubric: ['Explains mutable reduction via Collector', 'Lists key Collectors helpers & parallel safety'],
    tags: ['Streams', 'collect', 'Collectors'],
  }),
  q({
    questionId: 'CJ-FRC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the differences between `filter()`, `reduce()`, and `collect()`?',
    hint: 'Compare **phase (intermediate vs terminal), input interface, output, mutability, and typical real-world job**.',
    mentalModel:
      'Think of a **pipeline assembly line**: **`filter()`** sits in the **middle** (lazy gatekeeper discarding unwanted items), **`reduce()`** sits at the **end** (fusing all remaining items into **one single immutable value** like a sum or max), and **`collect()`** sits at the **end** (packing all remaining items into a **mutable container** like a `List`, `Map`, or joined `String`)!',
    answerMarkdown: [
      '| Aspect | `filter()` | `reduce()` | `collect()` |',
      '| :--- | :--- | :--- | :--- |',
      '| **Phase** | **Intermediate** (lazy) | **Terminal** (eager) | **Terminal** (eager) |',
      '| **Return type** | `Stream<T>` | `T` or `Optional<T>` (single value) | `R` (`List`, `Set`, `Map`, `String`, stats) |',
      '| **Core interface** | `Predicate<T>` | `BinaryOperator<T>` | `Collector<T, A, R>` |',
      '| **Reduction style** | N/A (selection) | **Immutable** reduction | **Mutable** reduction (in-place container) |',
      '| **Best for** | Keeping matching items | Sum, product, min/max | Lists, Sets, Maps, `groupingBy`, `joining` |',
    ].join('\n'),
    codeSnippet: `// All three working together in one real pipeline:
// 1. filter()  -> keep active orders
// 2. collect() -> group totals per region (mutable Map)
// 3. reduce()  -> fold all values into one grand total (immutable BigDecimal)
BigDecimal grandTotal = orders.stream()
    .filter(Order::paid)
    .map(Order::amount)
    .reduce(BigDecimal.ZERO, BigDecimal::add);`,
    rubric: ['Compares phase, return type, functional interface, and reduction style for all 3'],
    tags: ['Streams', 'Comparison'],
  }),
  q({
    questionId: 'CJ-FRC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is `filter()` an intermediate or terminal operation?',
    hint: '**Intermediate!** Lazy, returns **`Stream<T>`**, can be chained zero or more times, executes **only** when a terminal op arrives.',
    mentalModel:
      '**`filter()` is a stateless, lazy intermediate operation.** It returns another **`Stream<T>`**, lets you chain more intermediate operations (`map`, `sorted`, `distinct`, another `filter`), and **does ZERO work** until a terminal operation triggers the pipeline!',
    answerMarkdown: [
      '- **Classification:** **Intermediate** (lazy, stateless).',
      '- **Return type:** `Stream<T>`.',
      '- **Consequence:** Calling `list.stream().filter(...)` *without* a terminal operation executes nothing at all.',
    ].join('\n'),
    codeSnippet: `// Trace lazy intermediate vs eager terminal:
Stream<Integer> filtered = List.of(1, 2, 3, 4).stream()
    .filter(n -> {
        System.out.println("Checking: " + n);
        return n > 2;
    }); // Intermediate — NOTHING printed yet!

System.out.println("About to trigger terminal op...");
List<Integer> result = filtered.toList(); // Terminal — NOW filter runs!
System.out.println("Result: " + result);  // [3, 4]`,
    rubric: ['States intermediate + lazy + returns Stream<T>'],
    tags: ['Streams', 'filter'],
  }),
  q({
    questionId: 'CJ-FRC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Are `reduce()` and `collect()` intermediate or terminal operations?',
    hint: '**Both are TERMINAL operations** — they trigger lazy execution, produce a final non-`Stream` result, and **close the stream permanently**!',
    mentalModel:
      '**Both `reduce()` and `collect()` are terminal operations.** Calling either one kicks off every preceding lazy stage (`filter`, `map`, `flatMap`), produces a concrete result (a scalar/`Optional` for `reduce()`, a container/summary for `collect()`), and **closes the stream** so it cannot be reused.',
    answerMarkdown: [
      '- **Both are terminal** (eager triggers).',
      '- Calling another operation on the same `Stream` reference afterward throws **`IllegalStateException: stream has already been operated upon or closed`**.',
    ].join('\n'),
    codeSnippet: `Stream<Integer> s = List.of(1, 2, 3).stream();
int sum = s.reduce(0, Integer::sum); // Terminal op — consumes & closes 's'!
System.out.println("Sum: " + sum);   // 6

// Trying to attach another terminal op throws IllegalStateException!
try {
    s.collect(Collectors.toList());
} catch (IllegalStateException e) {
    System.out.println("Stream already closed: " + e.getMessage());
}`,
    rubric: ['States both are terminal and close the stream'],
    tags: ['Streams', 'reduce', 'collect'],
  }),
  q({
    questionId: 'CJ-FRC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `reduce()` and `collect()`?',
    hint: '**Immutable folding** (creates a **new value** per step — **`O(n²)`** if misused for `String` concat or `ArrayList`!) vs **mutable accumulation** (modifies container **in place** — **`O(n)`** & safe in parallel!).',
    mentalModel:
      'Both collapse a stream into one result, **but they differ fundamentally in *mutability and performance***! **`reduce()`** performs **immutable reduction**: each step combines two values and returns a **new** value — ideal for `int`/`BigDecimal` sums, max/min, or tiny combinations. Using `reduce()` to concatenate 10,000 strings (`reduce("", (a, b) -> a + b)`) copies characters over and over in **`O(n²)` time**! **`collect()`** performs **mutable reduction**: it allocates a mutable container (`StringBuilder`, `ArrayList`, `HashMap`) **per worker thread**, mutates it **in place** in **`O(n)` time**, and merges containers once at the end — fast *and* parallel-safe!',
    answerMarkdown: [
      '| Aspect | `reduce()` | `collect()` |',
      '| :--- | :--- | :--- |',
      '| **Reduction type** | **Immutable** (returns new value each step) | **Mutable** (updates container in place) |',
      '| **String concat / List build** | **`O(n²)`** (copies repeatedly!) or broken in parallel! | **`O(n)`** (`StringBuilder` / `ArrayList`!) |',
      '| **Parallel safety** | Safe **only** for pure associative functions | Safe natively (1 container per thread + combiner) |',
      '| **Typical output** | `int`, `BigDecimal`, `Optional<T>` | `List`, `Set`, `Map`, joined `String`, grouped summaries |',
    ].join('\n'),
    codeSnippet: `List<String> words = List.of("a", "b", "c", "d");

// WITHOUT collect(): immutable String concat copies characters every step -> O(n²)!
String slow = words.stream().reduce("", (a, b) -> a + b);

// WITH collect(): mutable StringBuilder inside Collectors.joining() -> O(n)!
String fast = words.stream().collect(Collectors.joining());

System.out.println(slow + " == " + fast); // abcd == abcd`,
    rubric: ['Contrasts immutable vs mutable reduction', 'Shows O(n²) String/List pitfall with reduce() vs O(n) collect()'],
    tags: ['Streams', 'reduce', 'collect', 'Comparison'],
  }),
  q({
    questionId: 'CJ-FRC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the different overloaded versions of `reduce()`?',
    hint: 'Name all **3 overloads**: **1-arg (`Optional<T>`)**, **2-arg (`identity` → `T`)**, and **3-arg (`identity + accumulator + combiner` → `U`, type-changing + parallel!)**.',
    mentalModel:
      '`Stream.reduce()` has **exactly three overloads** — each stepping up in power: **(1) 1-arg:** `Optional<T> reduce(BinaryOperator<T> accumulator)` — used when there’s no natural identity (like finding `max`/`min`), safely returning `Optional.empty()` on empty streams. **(2) 2-arg:** `T reduce(T identity, BinaryOperator<T> accumulator)` — returns `T` directly (returns `identity` when empty, e.g., `0` for sum). **(3) 3-arg:** `<U> U reduce(U identity, BiFunction<U, ? super T, U> accumulator, BinaryOperator<U> combiner)` — lets you **change types** (`Stream<Employee>` → `Integer` total salary!) and supplies a **`combiner`** to merge partial results when running in **parallel**!',
    answerMarkdown: [
      '1. **`Optional<T> reduce(BinaryOperator<T> accumulator)`** — no identity; empty stream → `Optional.empty()`.',
      '2. **`T reduce(T identity, BinaryOperator<T> accumulator)`** — same input/output type `T`; empty stream → `identity`.',
      '3. **`<U> U reduce(U identity, BiFunction<U, ? super T, U> accumulator, BinaryOperator<U> combiner)`** — supports **different result type `U`** and **parallel merging** via `combiner`.',
    ].join('\n'),
    codeSnippet: `List<String> words = List.of("java", "spring", "boot");

// Overload 1 (no identity -> Optional<String>):
Optional<String> longest = words.stream()
    .reduce((a, b) -> a.length() >= b.length() ? a : b); // Optional["spring"]

// Overload 2 (with identity -> String):
String joined = words.stream()
    .reduce("", (a, b) -> a.isEmpty() ? b : a + "-" + b); // "java-spring-boot"

// Overload 3 (type-changing Stream<String> -> Integer + parallel combiner!):
int totalChars = words.parallelStream().reduce(
    0,
    (acc, word) -> acc + word.length(), // Accumulator: (Integer, String) -> Integer
    Integer::sum                        // Combiner:    (Integer, Integer) -> Integer
); // 14`,
    rubric: ['Names all 3 overloads with return types & parallel combiner role'],
    tags: ['Streams', 'reduce'],
  }),
  q({
    questionId: 'CJ-FRC-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the identity value in the `reduce()` operation?',
    hint: 'A **neutral starting value** satisfying **`op(identity, x) == x`** (e.g., **`0`** for addition, **`1`** for multiplication, **`""`** for concatenation, **`BigDecimal.ZERO`** for money)!',
    mentalModel:
      'The **identity value** plays two roles: it’s the **neutral starting value** for the reduction *and* the **default return value** if the stream is empty! Mathematically, it **must satisfy `accumulator.apply(identity, x) == x`** for every element `x`. Why is that rule so strict? Because in **parallel streams**, the JVM applies `identity` once **to *every* worker thread’s chunk**! So if you mistakenly pass `10` as the identity to `parallelStream().reduce(10, Integer::sum)` on `[1, 2, 3, 4]`, every thread adds an extra `10` — completely corrupting the sum!',
    answerMarkdown: [
      '- **Mathematical rule:** `accumulator(identity, x) == x` for all `x`.',
      '- **Examples:**',
      '  - Addition → **`0`** (`BigDecimal.ZERO`)',
      '  - Multiplication → **`1`**',
      '  - String concat → **`""`**',
      '- **Empty stream behavior:** Returns `identity` directly.',
      '- **Parallel bug:** Passing a *non-neutral* seed (like `100` for sum) adds `100` **per worker thread**!',
    ].join('\n'),
    codeSnippet: `// Valid neutral identities:
int sum  = List.of(1, 2, 3).stream().reduce(0, Integer::sum);       // 6
int prod = List.of(2, 3, 4).stream().reduce(1, (a, b) -> a * b);    // 24

// BUGGY non-identity in parallelStream():
int wrong = List.of(1, 2, 3, 4).parallelStream().reduce(100, Integer::sum); // e.g., 410 (NOT 110!)
// FIX: keep identity = 0, add offset AFTER reduce():
int right = 100 + List.of(1, 2, 3, 4).parallelStream().reduce(0, Integer::sum); // 110!`,
    rubric: ['States neutral rule op(id, x) == x', 'Gives examples + parallel non-identity bug'],
    tags: ['Streams', 'reduce', 'Trap'],
  }),
  q({
    questionId: 'CJ-FRC-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `reduce()` with an identity value and without one?',
    hint: 'Compare **return type (`T` vs `Optional<T>`)**, **empty-stream handling**, and **when each fits** (`sum` → identity `0`; `max`/`min` → no identity `Optional<T>`)!',
    mentalModel:
      'With an **identity value**, `reduce(identity, op)` **always returns a plain `T`** (returning `identity` on an empty stream — great for `sum` = `0` or `product` = `1`). **Without an identity value**, `reduce(op)` **returns `Optional<T>`**, because if the stream is empty there is no sensible default (for instance, what’s the “maximum” of an empty list? There isn’t one — so `Optional.empty()` forces the caller to handle absence cleanly!).',
    answerMarkdown: [
      '| Aspect | `reduce(identity, op)` | `reduce(op)` |',
      '| :--- | :--- | :--- |',
      '| **Return type** | **`T`** | **`Optional<T>`** |',
      '| **Empty stream result** | Returns `identity` | Returns `Optional.empty()` |',
      '| **Ideal for** | `sum` (`0`), `product` (`1`), `BigDecimal.ZERO` | `min`, `max`, “pick longest” (no neutral default!) |',
    ].join('\n'),
    codeSnippet: `List<Integer> empty = List.of();

// With identity (0): ALWAYS returns plain int -> 0 on empty stream!
int sum = empty.stream().reduce(0, Integer::sum);
System.out.println("sum on empty: " + sum); // 0

// Without identity: returns Optional<Integer> -> Optional.empty on empty stream!
Optional<Integer> max = empty.stream().reduce(Integer::max);
System.out.println("max on empty: " + max); // Optional.empty`,
    rubric: ['Contrasts T vs Optional<T> and empty-stream behavior'],
    tags: ['Streams', 'reduce', 'Comparison'],
  }),
  q({
    questionId: 'CJ-FRC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `Collector` interface?',
    hint: 'Encapsulates **4 functions (+ `Characteristics`)** telling `Stream.collect()` how to **create (`supplier`), add (`accumulator`), merge (`combiner`), and finish (`finisher`)** a mutable reduction!',
    mentalModel:
      'The **`Collector<T, A, R>`** interface (`java.util.stream`) is the **blueprint** passed to `stream.collect(...)` that teaches Java how to perform a mutable reduction cleanly — **even in parallel**! It defines **4 building-block functions** plus optional optimization flags: **(1) `supplier()`** creates a fresh empty container (`ArrayList::new`); **(2) `accumulator()`** folds one element into the container (`List::add`); **(3) `combiner()`** merges two partial containers in parallel streams; **(4) `finisher()`** optionally converts the intermediate container `A` to final type `R` (e.g., `StringBuilder → String` or wrapping in `Collections.unmodifiableList`); and **(5) `characteristics()`** advertises flags like `IDENTITY_FINISH`, `UNORDERED`, and `CONCURRENT`.',
    answerMarkdown: [
      '| Method | Signature | Role |',
      '| :--- | :--- | :--- |',
      '| **`supplier()`** | `Supplier<A>` | Creates a new mutable container per thread |',
      '| **`accumulator()`** | `BiConsumer<A, T>` | Adds one element into the container |',
      '| **`combiner()`** | `BinaryOperator<A>` | Merges two partial containers (parallel streams) |',
      '| **`finisher()`** | `Function<A, R>` | Final transform (`A → R`, skipped if `IDENTITY_FINISH`) |',
      '| **`characteristics()`** | `Set<Characteristics>` | `IDENTITY_FINISH`, `UNORDERED`, `CONCURRENT` |',
    ].join('\n'),
    codeSnippet: `// Building a custom Collector using Collector.of():
Collector<String, StringJoiner, String> bracketJoiner = Collector.of(
    () -> new StringJoiner(", ", "[", "]"), // supplier
    StringJoiner::add,                      // accumulator
    StringJoiner::merge,                    // combiner (parallel-safe!)
    StringJoiner::toString                  // finisher
);

String out = List.of("Java", "Spring", "Kafka").stream().collect(bracketJoiner);
// Output: "[Java, Spring, Kafka]"`,
    rubric: ['Names supplier, accumulator, combiner, finisher, and characteristics'],
    tags: ['Streams', 'Collector', 'Internals'],
  }),
  q({
    questionId: 'CJ-FRC-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Collectors.toList()` and `Collectors.toSet()`?',
    hint: 'Compare **duplicates, ordering, backing type (`ArrayList` vs `HashSet`), `equals`/`hashCode`, and `toUnmodifiableList()` / `stream.toList()`**.',
    mentalModel:
      '**`Collectors.toList()`** preserves **insertion order and duplicates** (backed by `ArrayList` in OpenJDK — though note Javadoc doesn’t strictly *guarantee* mutability/exact class; use `Collectors.toCollection(ArrayList::new)` if required!). **`Collectors.toSet()`** **removes duplicates** using `equals()`/`hashCode()` (backed by `HashSet` in OpenJDK) and makes **no ordering guarantee** — use `Collectors.toCollection(LinkedHashSet::new)` if you want unique items *in order*!',
    answerMarkdown: [
      '| Aspect | `Collectors.toList()` | `Collectors.toSet()` |',
      '| :--- | :--- | :--- |',
      '| **Duplicates** | **Kept** | **Removed** (`equals`/`hashCode`) |',
      '| **Order** | **Insertion / encounter order** | **Unordered** (typically `HashSet`) |',
      '| **Typical backing class** | `ArrayList` *(not guaranteed by spec)* | `HashSet` *(not guaranteed by spec)* |',
      '| **Need exact type?** | `Collectors.toCollection(ArrayList::new)` | `Collectors.toCollection(LinkedHashSet::new)` |',
    ].join('\n'),
    codeSnippet: `List<String> input = List.of("B", "A", "B", "C");

List<String> list = input.stream().collect(Collectors.toList()); // [B, A, B, C] (ordered, dupes kept)
Set<String>  set  = input.stream().collect(Collectors.toSet());  // e.g. [A, B, C] (unique, unordered)

// Unique AND insertion-ordered:
Set<String> orderedUnique = input.stream()
    .collect(Collectors.toCollection(LinkedHashSet::new));       // [B, A, C]`,
    rubric: ['Contrasts duplicates, ordering, backing type, and toCollection()'],
    tags: ['Streams', 'Collectors', 'Comparison'],
  }),
  q({
    questionId: 'CJ-FRC-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of `Collectors.groupingBy()`?',
    hint: '**SQL `GROUP BY` in Java!** Produces **`Map<K, List<T>>`** by default — and composes with **downstream collectors** (`counting`, `averagingDouble`, `mapping`, nested `groupingBy`)!',
    mentalModel:
      '**`Collectors.groupingBy()`** is the Java equivalent of **SQL `GROUP BY`**! It classifies every stream element using a key function `T → K` and returns a **`Map<K, List<T>>`**. Its real superpower is its **2-arg and 3-arg overloads**: you can supply any **downstream `Collector`** (`counting()`, `summingDouble()`, `averagingDouble()`, `mapping()`, `maxBy()`, or even a nested `groupingBy()`!) *and* a custom **`Map` factory** (like `TreeMap::new` or `LinkedHashMap::new`)! Watch one gotcha: **returning `null` from the classifier throws `NullPointerException`**.',
    answerMarkdown: [
      '- **1-arg:** `groupingBy(classifier)` → `Map<K, List<T>>`.',
      '- **2-arg:** `groupingBy(classifier, downstream)` → `Map<K, D>` (e.g., `counting()`, `mapping()`, `averagingDouble()`).',
      '- **3-arg:** `groupingBy(classifier, mapFactory, downstream)` → control map type (`TreeMap::new`, `LinkedHashMap::new`).',
      '- **Null-key trap:** Classifier returning `null` throws **`NullPointerException`** (`element cannot be mapped to a null key`).',
    ].join('\n'),
    codeSnippet: `record Employee(String name, String dept) {}
List<Employee> employees = List.of(
    new Employee("Asha", "Platform"),
    new Employee("Ravi", "Billing"),
    new Employee("Meera", "Platform")
);

// 3-arg groupingBy: classifier + custom Map factory (TreeMap sorted!) + downstream Collector
Map<String, Long> headcount = employees.stream()
    .collect(Collectors.groupingBy(
        Employee::dept,
        TreeMap::new,             // Sorted department keys: Billing, Platform
        Collectors.counting()     // Downstream count per group
    ));

System.out.println(headcount);    // {Billing=1, Platform=2}`,
    rubric: ['Explains SQL GROUP BY analogy + all 3 overloads + null-key NPE'],
    tags: ['Streams', 'Collectors', 'groupingBy'],
  }),
  q({
    questionId: 'CJ-FRC-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of `Collectors.partitioningBy()`?',
    hint: 'Special case of `groupingBy()` taking a **`Predicate<T>`** — **ALWAYS returns a `Map<Boolean, List<T>>` containing BOTH `true` AND `false` keys** (even when empty!)!',
    mentalModel:
      '**`Collectors.partitioningBy()`** splits a stream into **exactly TWO groups** (`true` vs `false`) based on a **`Predicate<T>`**, returning a **`Map<Boolean, List<T>>`** (or `Map<Boolean, D>` with a downstream collector like `counting()`!). Here’s the killer detail vs `groupingBy()`: **`partitioningBy()` ALWAYS includes BOTH `Boolean.TRUE` and `Boolean.FALSE` keys in the resulting map** (mapped to empty lists if no items matched!), whereas `groupingBy()` *omits* any key that had zero elements — so `map.get(true)` is never `null` with `partitioningBy()`!',
    answerMarkdown: [
      '- **Input:** `Predicate<T>` (strictly boolean split).',
      '- **Return type:** **`Map<Boolean, List<T>>`** (or `Map<Boolean, D>` with downstream collector).',
      '- **Key advantage over `groupingBy()`:** **Always contains BOTH `true` and `false` keys** (empty list if none match — never `null`!), plus handles **`null` elements** safely as long as your predicate tolerates them!',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(2, 4, 6); // NO odd numbers!

Map<Boolean, List<Integer>> byPart = nums.stream()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0));
// {false=[], true=[2, 4, 6]}  <-- BOTH keys guaranteed present!

Map<Boolean, List<Integer>> byGroup = nums.stream()
    .collect(Collectors.groupingBy(n -> n % 2 == 0));
// {true=[2, 4, 6]}             <-- 'false' key is MISSING (get(false) == null)!`,
    rubric: ['Explains boolean split + both true/false keys always present vs groupingBy'],
    tags: ['Streams', 'Collectors', 'partitioningBy'],
  }),
  q({
    questionId: 'CJ-FRC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can `reduce()` be used to modify a mutable object? Why is `collect()` generally preferred for mutable reduction?',
    hint: '**NEVER mutate inside `reduce()`!** Under **`parallelStream()`**, multiple threads mutate the **same shared `identity` container simultaneously** → **data corruption / `ConcurrentModificationException` / lost items!**',
    mentalModel:
      'Technically you *can* make a mutating `reduce()` compile — **but it is a serious bug!** The Javadoc for `Stream.reduce()` explicitly requires pure, non-interfering, immutable reductions. If you pass `new ArrayList<>()` as the `identity` to `parallelStream().reduce(list, (acc, x) -> { acc.add(x); return acc; }, ...)`, **every worker thread receives the *exact same single `ArrayList`* and mutates it concurrently without locking** — causing `ArrayIndexOutOfBoundsException`, `null` slots, and lost elements! **`collect()`** was designed *specifically* for mutable reduction: it invokes `supplier()` separately to give **each thread its own private container**, mutates in **`O(n)`** time, and merges safely with `combiner()`!',
    answerMarkdown: [
      '- **Should you mutate inside `reduce()`?** **No — broken in parallel streams!**',
      '- **Why `reduce()` breaks:** All parallel threads share **one single `identity` instance** → race conditions, corrupted `ArrayList`, lost elements!',
      '- **Why `collect()` wins:** `supplier()` creates an **isolated container per thread** → lock-free `O(n)` accumulation → merged safely via `combiner()`!',
    ].join('\n'),
    codeSnippet: `// WITHOUT collect() — BUGGY & CORRUPTS DATA on parallelStream()!
// List<String> broken = words.parallelStream().reduce(
//     new ArrayList<>(),
//     (list, w) -> { list.add(w); return list; }, // Shared mutable list race!
//     (l1, l2) -> { l1.addAll(l2); return l1; }
// );

// WITH collect() — 100% thread-safe, O(n), each thread gets its own ArrayList!
List<String> safe = words.parallelStream()
    .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);`,
    rubric: ['Explains shared identity race under parallelStream()', 'Contrasts collect() per-thread supplier() isolation'],
    tags: ['Streams', 'reduce', 'collect', 'Concurrency', 'Trap'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-FRC-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of integers, how would you filter only even numbers using `filter()`?',
    hint: '**`nums.stream().filter(Objects::nonNull).filter(n -> n % 2 == 0).toList()`**.',
    mentalModel:
      'Use **`filter(n -> n % 2 == 0)`** (adding `Objects::nonNull` first if the list can hold `null`s!) and collect via `.toList()` (Java 16+ unmodifiable) or `Collectors.toCollection(ArrayList::new)` if you need a mutable list.',
    answerMarkdown: [
      '- Works cleanly for negative numbers too (`-4 % 2 == 0` is `true`).',
      '- Use `Objects::nonNull` guard if input may contain `null` elements.',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(-4, -3, 0, 1, 2, 3, 4, 5, 6);

List<Integer> evens = nums.stream()
    .filter(Objects::nonNull)
    .filter(n -> n % 2 == 0)
    .toList(); // [-4, 0, 2, 4, 6]`,
    rubric: ['Uses filter(n -> n % 2 == 0).toList() with null safety'],
    tags: ['Streams', 'filter', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FRC-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of integers, how would you calculate the sum of all numbers using `reduce()`?',
    hint: '**`nums.stream().reduce(0, Integer::sum)`** — and mention **`mapToInt().sum()`** avoids boxing overhead for huge lists!',
    mentalModel:
      'Call **`nums.stream().reduce(0, Integer::sum)`** (returns `0` safely for an empty list, and `Integer::sum` is associative so it even works cleanly with `.parallelStream()`!). Then mention the small performance bonus: for millions of integers, **`mapToInt(Integer::intValue).sum()`** avoids repeatedly boxing intermediate sums back into `Integer` objects!',
    answerMarkdown: [
      '- **Using `reduce()`:** `nums.stream().reduce(0, Integer::sum)` (safe on empty lists & parallel streams!).',
      '- **Zero-boxing bonus:** `nums.stream().mapToInt(Integer::intValue).sum()`.',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(10, 20, 30, 40);

int sum = nums.stream()
    .filter(Objects::nonNull)
    .reduce(0, Integer::sum); // 100 (returns 0 if empty!)

// Faster primitive alternative (no re-boxing):
int fastSum = nums.stream().mapToInt(Integer::intValue).sum(); // 100`,
    rubric: ['Uses reduce(0, Integer::sum)', 'Notes mapToInt().sum() performance bonus'],
    tags: ['Streams', 'reduce', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FRC-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of strings, how would you concatenate all strings into a single string using `reduce()`?',
    hint: 'Show **`reduce("", (a, b) -> a.isEmpty() ? b : a + ", " + b)`** — AND immediately flag **`Collectors.joining()` (`O(n)` via `StringBuilder` vs `O(n²)` copying!)**.',
    mentalModel:
      'To answer directly with `reduce()`, pass `""` as identity and `(a, b) -> a + b` (or with a delimiter check: `a.isEmpty() ? b : a + ", " + b`). Then *immediately* earn senior-level bonus points by adding: **in production code, never use `reduce()` to concatenate a large list of strings** — because Strings are immutable, it copies characters repeatedly in **`O(n²)`** time! Use **`Collectors.joining(", ")`** instead, which uses `StringJoiner` / `StringBuilder` in **`O(n)`**!',
    answerMarkdown: [
      '- **With `reduce()`:** `words.stream().reduce("", String::concat)`.',
      '- **Production warning:** `reduce()` on `String` is **`O(n²)`** (repeated immutable string copies!).',
      '- **Preferred production fix:** **`words.stream().collect(Collectors.joining(", "))`** (**`O(n)`**!).',
    ].join('\n'),
    codeSnippet: `List<String> words = List.of("Java", "Spring", "Kafka");

// Direct reduce() solution (fine for tiny lists, O(n²) for huge lists!):
String viaReduce = words.stream()
    .reduce("", (a, b) -> a.isEmpty() ? b : a + " " + b); // "Java Spring Kafka"

// Preferred O(n) production solution:
String viaCollect = words.stream().collect(Collectors.joining(" ")); // "Java Spring Kafka"`,
    rubric: ['Shows reduce() cleanly', 'Flags O(n²) String copying & recommends Collectors.joining()'],
    tags: ['Streams', 'reduce', 'collect', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FRC-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of employees, how would you collect employees with salaries greater than ₹50,000 into a new list?',
    hint: '**`filter()` + `.collect(Collectors.toList())`** (mutable) vs **`.toList()`** (Java 16+ unmodifiable)!',
    mentalModel:
      'Chain `employees.stream().filter(e -> e.salary() != null && e.salary().compareTo(new BigDecimal("50000")) > 0)` and finish with either **`.toList()`** (Java 16+ — concise & unmodifiable, great for read-only service return values) or **`.collect(Collectors.toCollection(ArrayList::new))`** if callers need to add/remove items later!',
    answerMarkdown: [
      '- **Read-only list (Java 16+):** `.toList()`.',
      '- **Mutable `ArrayList`:** `.collect(Collectors.toCollection(ArrayList::new))` (or `Collectors.toList()`).',
      '- **Money precision:** Use `BigDecimal.compareTo()` instead of `double`.',
    ].join('\n'),
    codeSnippet: `BigDecimal threshold = new BigDecimal("50000");

// Mutable ArrayList:
List<Employee> highEarners = employees.stream()
    .filter(e -> e.salary() != null && e.salary().compareTo(threshold) > 0)
    .collect(Collectors.toList());

// Unmodifiable List (Java 16+):
List<Employee> readOnlyHighEarners = employees.stream()
    .filter(e -> e.salary() != null && e.salary().compareTo(threshold) > 0)
    .toList();`,
    rubric: ['Uses filter + collect(toList) / toList()', 'Distinguishes mutable vs unmodifiable'],
    tags: ['Streams', 'filter', 'collect', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FRC-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of employees, how would you group employees by department and calculate the average salary using `collect()` and `Collectors.groupingBy()`?',
    hint: 'Use **`Collectors.groupingBy(Employee::dept, Collectors.averagingDouble(...))`** — *plus* show exact **`BigDecimal` rounding** (`groupingBy` + **`collectingAndThen`**) for finance apps!',
    mentalModel:
      'The classic one-liner uses `groupingBy` paired with the **`Collectors.averagingDouble()`** downstream collector: `employees.stream().collect(Collectors.groupingBy(Employee::dept, Collectors.averagingDouble(e -> e.salary().doubleValue())))`. Then drop a great production bonus: **for real payroll/financial systems**, `double` loses cents — so I use **`Collectors.collectingAndThen()`** (or Java 12’s `Collectors.teeing()`) to compute an exact **`BigDecimal` average** rounded with **`RoundingMode.HALF_UP`**, and guard against `null` department names so `groupingBy` never throws `NPE`!',
    answerMarkdown: [
      '- **Standard JDK:** `Collectors.groupingBy(Employee::dept, Collectors.averagingDouble(Employee::salary))` → `Map<String, Double>`.',
      '- **Exact money bonus:** Compute `BigDecimal` sum ÷ count with `RoundingMode.HALF_UP` via `Collectors.collectingAndThen()`.',
      '- **Null-dept guard:** `e -> Objects.requireNonNullElse(e.dept(), "UNASSIGNED")`.',
    ].join('\n'),
    codeSnippet: `// Standard concise solution -> Map<Department, Double>
Map<String, Double> avgByDept = employees.stream()
    .filter(e -> e.salary() != null)
    .collect(Collectors.groupingBy(
        e -> Objects.requireNonNullElse(e.dept(), "UNASSIGNED"),
        Collectors.averagingDouble(e -> e.salary().doubleValue())
    ));

// Exact BigDecimal average per department (no floating-point rounding drift!):
Map<String, BigDecimal> exactAvgByDept = employees.stream()
    .collect(Collectors.groupingBy(
        Employee::dept,
        Collectors.collectingAndThen(
            Collectors.toList(),
            list -> {
                BigDecimal sum = list.stream()
                    .map(Employee::salary)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
                return sum.divide(BigDecimal.valueOf(list.size()), 2, RoundingMode.HALF_UP);
            }
        )
    ));`,
    rubric: ['Uses groupingBy + averagingDouble', 'Notes null-dept guard or exact BigDecimal alternative'],
    tags: ['Streams', 'Collectors', 'groupingBy', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-FRC-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the output of:\n`List.of(1, 2, 3, 4).parallelStream().reduce(10, Integer::sum);`?',
    hint: 'Is **`10`** a true additive identity (`10 + x == x`)?',
    mentalModel:
      'In a **sequential** stream, `reduce(10, Integer::sum)` gives `20`. In a **parallel** stream, **every split chunk starts with `10`**, so `10` gets added **once per worker task** (e.g., `10+1=11`, `10+2=12`, `10+3=13`, `10+4=14` → **`50`**, *not* `20`!) — non-deterministic wrong output!',
    answerMarkdown: '`10` is **not** a true identity for addition (`10 + x != x`). A parallel stream applies it per chunk, producing an **incorrect result larger than `20`** (e.g., `50` with 4 chunks).',
    codeSnippet: `// WRONG on parallelStream(): 10 is NOT a true additive identity (10 + x != x)!
// Each worker chunk starts with 10, so 10 gets added MULTIPLE times (e.g., 50 instead of 20!)
int wrong = List.of(1, 2, 3, 4).parallelStream().reduce(10, Integer::sum);

// RIGHT: always use true identity 0 inside reduce(), then add offset 10 OUTSIDE!
int correct = 10 + List.of(1, 2, 3, 4).parallelStream().reduce(0, Integer::sum);
System.out.println("Correct: " + correct); // Always 20!`,
    options: [
      { id: 'A', text: 'Always `20`' },
      { id: 'B', text: 'Incorrect value greater than `20` (e.g. `50`), because `10` is applied to every parallel chunk' },
      { id: 'C', text: 'Always `10`' },
      { id: 'D', text: 'Throws `IllegalArgumentException`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands parallel identity violation'],
    tags: ['Streams', 'reduce', 'Parallel', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-FRC-022',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'For a stream of `[2, 4, 6]` with **no odd numbers**, what does `stream.collect(Collectors.partitioningBy(n -> n % 2 == 0))` return?',
    hint: 'Compare **`partitioningBy()`** vs **`groupingBy()`** for empty buckets!',
    mentalModel:
      '`Collectors.partitioningBy()` **always guarantees BOTH `true` and `false` keys** exist in the returned `Map<Boolean, List<T>>` — so even with zero odd numbers, it returns **`{false=[], true=[2, 4, 6]}`** (unlike `groupingBy()`, which omits `false`!).',
    answerMarkdown: '`{false=[], true=[2, 4, 6]}` — `partitioningBy()` **always includes both `true` and `false` keys**.',
    codeSnippet: `List<Integer> onlyEvens = List.of(2, 4, 6);

// partitioningBy() ALWAYS creates BOTH false AND true keys!
Map<Boolean, List<Integer>> res = onlyEvens.stream()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0));

System.out.println(res);                     // {false=[], true=[2, 4, 6]}
System.out.println(res.containsKey(false));  // true!
System.out.println(res.get(false));          // [] (never null!)`,
    options: [
      { id: 'A', text: '`{true=[2, 4, 6]}` (`false` key omitted)' },
      { id: 'B', text: '`{false=[], true=[2, 4, 6]}` (both keys present)' },
      { id: 'C', text: '`{false=null, true=[2, 4, 6]}`' },
      { id: 'D', text: 'Throws `NoSuchElementException`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows partitioningBy always includes both boolean keys'],
    tags: ['Streams', 'Collectors', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-FRC-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which **Java 12+** `Collector` lets you run **two independent collectors in a single pass** and merge their results (e.g., computing both `min` and `max`, or `sum` and `count`)?',
    hint: 'Think of a **golf tee / Y-splitter** sending each element to two downstream collectors!',
    mentalModel:
      '**`Collectors.teeing(collector1, collector2, merger)`** (Java 12+) feeds every element into *both* downstream collectors simultaneously in **one single pass** and merges their finished results — perfect when you need e.g. `sum` + `count` or `min` + `max` without creating two separate streams!',
    answerMarkdown: '**`Collectors.teeing(c1, c2, merger)`** (Java 12+) combines two downstream collectors in a single stream traversal.',
    codeSnippet: `record MinMax(Integer min, Integer max) {}
MinMax mm = Stream.of(5, 1, 9, 3).collect(Collectors.teeing(
    Collectors.minBy(Integer::compareTo),
    Collectors.maxBy(Integer::compareTo),
    (min, max) -> new MinMax(min.orElse(null), max.orElse(null))
)); // MinMax[min=1, max=9]`,
    options: [
      { id: 'A', text: '`Collectors.splitting()`' },
      { id: 'B', text: '`Collectors.teeing()`' },
      { id: 'C', text: '`Collectors.combining()`' },
      { id: 'D', text: '`Collectors.forking()`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Java 12+ Collectors.teeing()'],
    tags: ['Streams', 'Collectors', 'Java12', 'MCQ'],
  }),
  q({
    questionId: 'CJ-FRC-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if the classifier function inside **`Collectors.groupingBy(Employee::dept)`** returns **`null`** for an employee?',
    hint: '`Collectors.groupingBy` uses a `HashMap`, yet still explicitly guards keys with **`Objects.requireNonNull`**!',
    mentalModel:
      'Sneaky trap! Even though `HashMap` allows one `null` key, OpenJDK’s **`Collectors.groupingBy()` explicitly rejects `null` keys** with `Objects.requireNonNull(key, "element cannot be mapped to a null key")` — throwing **`NullPointerException`**! Always normalize null keys first.',
    answerMarkdown: 'Throws **`NullPointerException: element cannot be mapped to a null key`** — map `null` to a fallback label like `"UNASSIGNED"` first.',
    codeSnippet: `// Throws NullPointerException if any Employee.dept() is null!
// Safe:
employees.stream().collect(Collectors.groupingBy(
    e -> Objects.requireNonNullElse(e.dept(), "UNASSIGNED")
));`,
    options: [
      { id: 'A', text: 'Groups them cleanly under the `null` key in `HashMap`' },
      { id: 'B', text: 'Skips employees with `null` departments silently' },
      { id: 'C', text: 'Throws `NullPointerException: element cannot be mapped to a null key`' },
      { id: 'D', text: 'Groups them under the string `"null"`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows groupingBy forbids null keys with NPE'],
    tags: ['Streams', 'Collectors', 'groupingBy', 'MCQ', 'Trap'],
  }),
];
