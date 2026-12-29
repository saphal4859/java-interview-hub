import type { Question } from '../types.js';

const TS = '2026-12-29T10:15:00.000Z';
const BATCH = 'CJ-MFM-24';
const CONCEPT = 'core-java.java-8-features.map-vs-flatmap';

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
    tags: ['Java8', 'Streams', 'map', 'flatMap'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const MAP_FLATMAP_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-MFM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `map()` in Java Stream API, and how does it work?',
    hint: '**1-to-1, stateless, lazy intermediate operation** taking **`Function<? super T, ? extends R>`** — transforms every element independently while **preserving exact count**!',
    mentalModel:
      '**`map()`** is a **1-to-1, stateless, lazy intermediate operation** on `Stream<T>`. You hand it a **`Function<T, R>`**, and as elements flow through the pipeline (triggered by a terminal op), `map()` applies that function to **each element individually** and emits **one transformed result** downstream. It can change the **value** (`2 → 4`) or the **type** (`Employee → String`), it **always preserves the element count** (3 in → 3 out!), and it never mutates the source collection.',
    answerMarkdown: [
      '- **Signature:** `<R> Stream<R> map(Function<? super T, ? extends R> mapper)`',
      '- **Cardinality:** Strictly **1 input → 1 output**.',
      '- **Traits:** Stateless, lazy, intermediate, preserves encounter order.',
      '- **Primitive siblings:** `mapToInt()`, `mapToLong()`, `mapToDouble()` (zero boxing!).',
    ].join('\n'),
    codeSnippet: `List<String> words = List.of("java", "spring", "kafka");

// 1-to-1 transformation: String -> Integer (3 elements in -> 3 elements out!)
List<Integer> lengths = words.stream()
    .map(String::length)          // Stream<String> -> Stream<Integer>
    .toList();

System.out.println(lengths);      // [4, 6, 5]`,
    rubric: ['Explains 1-to-1 Function<T, R>, lazy, preserves count & order'],
    tags: ['Streams', 'map'],
  }),
  q({
    questionId: 'CJ-MFM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `flatMap()` in Java Stream API, and why is it used?',
    hint: '**1-to-many (0, 1, or N) + flatten in ONE step**! Takes **`Function<T, Stream<R>>`** and merges all inner streams into a single flat **`Stream<R>`**!',
    mentalModel:
      '**`flatMap()`** combines **two operations — `map()` + flattening — into a single step!** You give it a function that turns each input `T` into a **`Stream<R>`** (which can have `0`, `1`, or many elements). Instead of handing you back a messy nested **`Stream<Stream<R>>`**, `flatMap()` **opens every inner stream and concatenates their elements into one flat `Stream<R>`**! That’s why it’s indispensable whenever one object *owns multiple items* (orders → line items, employees → skills, sentences → words, or `Optional<T>` → present values only!).',
    answerMarkdown: [
      '- **Signature:** `<R> Stream<R> flatMap(Function<? super T, ? extends Stream<? extends R>> mapper)`',
      '- **Cardinality:** **1 input → 0, 1, or N outputs**.',
      '- **Why used:** Eliminates nested streams (`Stream<Stream<R>>`, `Stream<List<R>>`, `Stream<Optional<R>>`) cleanly into a flat `Stream<R>`.',
      '- **Java 16+ sibling:** `mapMulti()` (avoids creating tiny inner `Stream` objects per element in hot loops!).',
    ].join('\n'),
    codeSnippet: `record Order(String id, List<String> items) {}
List<Order> orders = List.of(
    new Order("O1", List.of("Phone", "Case")),
    new Order("O2", List.of("Laptop"))
);

// Extract ALL items across ALL orders into ONE flat list:
List<String> allItems = orders.stream()
    .flatMap(order -> order.items().stream()) // Flattens Stream<Stream<String>> -> Stream<String>
    .toList();                                // ["Phone", "Case", "Laptop"]`,
    rubric: ['Explains map + flatten, Function<T, Stream<R>>, 1-to-0..N cardinality'],
    tags: ['Streams', 'flatMap'],
  }),
  q({
    questionId: 'CJ-MFM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the key differences between `map()` and `flatMap()`?',
    hint: 'Compare **mapper return type (`R` vs `Stream<R>`), cardinality (`1:1` vs `1:0..N`), flattening, output count, and nested structure**.',
    mentalModel:
      'I nail this comparison in 15 seconds with four exact contrasts: **(1) Function return type:** `map()` expects a plain value **`R`**; `flatMap()` expects a **`Stream<R>`**. **(2) Cardinality:** `map()` is strictly **1-to-1** (output count *always* equals input count); `flatMap()` is **1-to-0..N** (output can shrink, stay same, or explode!). **(3) Flattening:** `map()` wraps and preserves nesting (`Stream<List<T>>`); `flatMap()` **unwraps and flattens one level** (`Stream<T>`). **(4) Empty result:** returning `null` from `map()` keeps `null` in the stream; returning **`Stream.empty()`** (or `null`!) from `flatMap()` simply **emits 0 elements**!',
    answerMarkdown: [
      '| Aspect | `map()` | `flatMap()` |',
      '| :--- | :--- | :--- |',
      '| **Mapper signature** | `Function<T, R>` | `Function<T, Stream<R>>` |',
      '| **Cardinality** | Strictly **1 → 1** | **1 → 0, 1, or N** |',
      '| **Output element count** | **Equal** to input count | Can be **smaller, equal, or larger** |',
      '| **Flattening?** | **No** (keeps nested structure!) | **Yes** (flattens **1 level**!) |',
      '| **Null / empty mapper output** | Keeps `null` in stream | `Stream.empty()` *(or `null`)* emits **0 elements** |',
      '| **Classic use** | `user → user.email()` | `order → order.items().stream()` |',
    ].join('\n'),
    codeSnippet: `List<String> words = List.of("hi", "ok");

// map(): 2 inputs -> 2 String[] arrays (nested!)
List<String[]> withMap = words.stream()
    .map(w -> w.split(""))          // Stream<String[]>
    .toList();                      // [["h","i"], ["o","k"]]

// flatMap(): 2 inputs -> 4 individual letters (flat!)
List<String> withFlatMap = words.stream()
    .flatMap(w -> Arrays.stream(w.split(""))) // Stream<String>
    .toList();                      // ["h", "i", "o", "k"]`,
    rubric: ['Contrasts mapper return type, cardinality, output count, and flattening'],
    tags: ['Streams', 'map', 'flatMap', 'Comparison'],
  }),
  q({
    questionId: 'CJ-MFM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What does `map()` return when applied to a `Stream`?',
    hint: 'Always returns a **`Stream<R>`** whose element type **`R`** is the **exact return type** of the mapper function (wrapping nested collections *without* unwrapping!).',
    mentalModel:
      '`map()` returns a **new lazy `Stream<R>`**, where `R` is literally whatever your mapper function returns! Pass `String::length` → you get **`Stream<Integer>`**. Pass `Order::items` (which returns `List<Item>`) → you get **`Stream<List<Item>>`** — `map()` **never** unwraps inner lists or `Optional`s for you.',
    answerMarkdown: [
      '- **Return type:** **`Stream<R>`** (same type `R` returned by `Function<T, R>`).',
      '- **If mapper returns `List<String>`:** `map()` returns **`Stream<List<String>>`**.',
      '- **If mapper returns `Optional<String>`:** `map()` returns **`Stream<Optional<String>>`**.',
      '- **If mapper returns `Stream<String>`:** `map()` returns **`Stream<Stream<String>>`**.',
    ].join('\n'),
    codeSnippet: `record Order(String id, List<String> items) {}

// map() NEVER unwraps nested Lists or Streams:
Stream<List<String>>   s1 = orders.stream().map(Order::items);              // Nested List!
Stream<Stream<String>> s2 = orders.stream().map(o -> o.items().stream());   // Nested Stream!

// To unwrap into a flat Stream<String>, switch to flatMap():
Stream<String> flat = orders.stream().flatMap(o -> o.items().stream());`,
    rubric: ['States Stream<R> matching exact mapper return type including nested cases'],
    tags: ['Streams', 'map'],
  }),
  q({
    questionId: 'CJ-MFM-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What does `flatMap()` return when applied to a `Stream`?',
    hint: 'Returns a **single flattened `Stream<R>`** containing all elements from every inner **`Stream<? extends R>`** concatenated together!',
    mentalModel:
      '`flatMap()` returns a **single flat `Stream<R>`** — **NOT** `Stream<Stream<R>>`! Even though your mapper returns a `Stream<R>` for each input element, `flatMap()` automatically flattens **one level of nesting** and merges every inner element seamlessly into the output stream (closing each inner stream as soon as it finishes consuming it!).',
    answerMarkdown: [
      '- **Return type:** **`Stream<R>`** (flat, 1 level unwrapped!).',
      '- **Resource safety:** `flatMap()` automatically **closes every inner `Stream`** it produces (great when flattening `Files.lines()` streams!).',
      '- **Empty output:** Returns an empty `Stream<R>` if the source is empty or every mapper returns `Stream.empty()` / `null`.',
    ].join('\n'),
    codeSnippet: `record Order(String id, List<String> items) {}
List<Order> orders = List.of(
    new Order("O1", List.of("Phone", "Case")),
    new Order("O2", List.of("Laptop"))
);

// Mapper returns Stream<String> per order, flatMap() returns ONE flat Stream<String>!
List<String> allSkus = orders.stream()
    .flatMap(order -> order.items().stream()) // Flattens 1 level!
    .toList();

System.out.println(allSkus); // [Phone, Case, Laptop]`,
    rubric: ['States flat Stream<R> + notes inner stream auto-closing bonus'],
    tags: ['Streams', 'flatMap'],
  }),
  q({
    questionId: 'CJ-MFM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is `flatMap()` called a flattening operation?',
    hint: 'Because it collapses **nested / multi-dimensional structures** (**2D → 1D**, `Stream<Stream<R>> → Stream<R>`) into a single continuous sequence!',
    mentalModel:
      'Think of stacking **three boxes of books** (`List<List<Book>>`). `map()` keeps the three boxes closed (you still have a stream of *boxes*). **`flatMap()` dumps every box out onto one single shelf** — collapsing a **2D structure (`Stream<Stream<T>>`) down into a 1D flat sequence (`Stream<T>`)**! Notice it flattens **exactly ONE level** per call (for 3D `List<List<List<T>>>`, you chain two `.flatMap(Collection::stream)` calls!).',
    answerMarkdown: [
      '- **Visual:** `[[1, 2], [3], [4, 5]]` → **`[1, 2, 3, 4, 5]`** (2D → 1D!).',
      '- **One level per call:** `Stream<List<List<T>>>` needs **two** `flatMap()` calls to become `Stream<T>`.',
    ].join('\n'),
    codeSnippet: `List<List<List<Integer>>> cube = List.of(
    List.of(List.of(1, 2), List.of(3)),
    List.of(List.of(4, 5))
);

// Each flatMap() peels off EXACTLY ONE level of nesting:
List<Integer> flat = cube.stream()
    .flatMap(Collection::stream) // List<List<Integer>> -> List<Integer>
    .flatMap(Collection::stream) // List<Integer>       -> Integer
    .toList();                   // [1, 2, 3, 4, 5]`,
    rubric: ['Explains 2D -> 1D collapse and one-level-per-call rule'],
    tags: ['Streams', 'flatMap'],
  }),
  q({
    questionId: 'CJ-MFM-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we use `map()` to convert a list of lists into a single list? What would the result look like?',
    hint: '**No** (not directly!) — `map()` keeps the nested `List<List<T>>` shape (`Stream<List<T>>`). You need **`flatMap(Collection::stream)`**!',
    mentalModel:
      '**No — `map()` alone cannot flatten a `List<List<T>>` into a `List<T>`!** Because `map()` is strictly 1-to-1, applying `listOfLists.stream().map(list -> list).toList()` just gives you back **`[[1, 2], [3, 4]]`** (still a `List<List<Integer>>`!). And if you try `map(Collection::stream)`, you get an even more awkward **`List<Stream<Integer>>`**! Always reach for **`flatMap(Collection::stream)`** (or `.forEach(result::addAll)` if doing it imperatively).',
    answerMarkdown: [
      '- **Can `map()` flatten?** **No** (strictly 1-to-1).',
      '- `nested.stream().map(l -> l).toList()` → **`List<List<Integer>>`** (`[[1, 2], [3, 4]]` — still nested!).',
      '- `nested.stream().map(Collection::stream).toList()` → **`List<Stream<Integer>>`** (even worse!).',
      '- **Right fix:** `nested.stream().flatMap(Collection::stream).toList()` → **`[1, 2, 3, 4]`**!',
    ].join('\n'),
    codeSnippet: `List<List<Integer>> nested = List.of(List.of(1, 2), List.of(3, 4));

// WITHOUT flatMap -> still nested!
List<List<Integer>> stillNested = nested.stream().map(Function.identity()).toList(); // [[1, 2], [3, 4]]

// WITH flatMap -> single flat List<Integer>!
List<Integer> singleList = nested.stream().flatMap(Collection::stream).toList();     // [1, 2, 3, 4]`,
    rubric: ['Answers No and shows exact nested output of map() vs flatMap()'],
    tags: ['Streams', 'map', 'flatMap'],
  }),
  q({
    questionId: 'CJ-MFM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Stream.map()` and `Optional.map()`?',
    hint: 'Same **functor idea** (transform inside the container without unwrapping!), **different container**: **`0..N` elements (`Stream`, lazy)** vs **`0..1` element (`Optional`, eager!)**.',
    mentalModel:
      'Both follow the exact same “transform what’s inside the box” mental model — just over different boxes! **`Stream.map()`** operates over **`0..N` elements**, is **lazy** (waits for a terminal op), and keeps the `Stream` wrapper. **`Optional.map()`** operates over **`0..1` value**, executes **immediately (eagerly!)**, skips running the lambda if the `Optional` is empty, and **automatically turns a `null` return value into `Optional.empty()`** (whereas `Stream.map()` keeps `null` in the stream!).',
    answerMarkdown: [
      '| Aspect | `Stream.map()` | `Optional.map()` |',
      '| :--- | :--- | :--- |',
      '| **Container size** | **`0..N`** elements | **`0` or `1`** value |',
      '| **Evaluation** | **Lazy** (intermediate op) | **Eager** (runs immediately!) |',
      '| **If mapper returns `null`** | Emits **`null`** downstream | Safely returns **`Optional.empty()`**! |',
      '| **If container is empty** | Returns empty `Stream` | Returns `Optional.empty()` (mapper skipped) |',
    ].join('\n'),
    codeSnippet: `// Optional.map() is eager and converts null return -> Optional.empty() safely!
Optional<String> opt = Optional.of("Asha");
Optional<String> nickname = opt.map(name -> null); // Optional.empty() (NO null inside!)

// Stream.map() is lazy and KEEPS null inside the stream!
List<String> list = Stream.of("Asha").map(name -> null).toList(); // [null]!`,
    rubric: ['Compares 0..N vs 0..1, lazy vs eager, and null-return handling'],
    tags: ['Optional', 'Streams', 'map', 'Comparison'],
  }),
  q({
    questionId: 'CJ-MFM-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Optional.map()` and `Optional.flatMap()`?',
    hint: '**Avoid `Optional<Optional<T>>`!** When your getter *already* returns `Optional<R>`, use **`flatMap()`** — not `map()`!',
    mentalModel:
      'Exact same anti-nesting rule as Streams! Use **`Optional.map()`** when your mapper returns a **plain value `R`** (e.g., `User::getName` → `String`). Use **`Optional.flatMap()`** when your mapper **already returns an `Optional<R>`** (e.g., `User::findMiddleName` → `Optional<String>`)! If you mistakenly use `map()` on a method returning `Optional<R>`, you get stuck with ugly double-wrapped **`Optional<Optional<String>>`**. `flatMap()` keeps it cleanly single-wrapped as **`Optional<String>`**!',
    answerMarkdown: [
      '- **`Optional.map(T → R)`:** Wraps the returned `R` in `Optional.ofNullable(r)` → **`Optional<R>`**.',
      '- **`Optional.flatMap(T → Optional<R>)`:** Expects mapper to return `Optional<R>` directly (does **NOT** double-wrap!) → **`Optional<R>`**.',
      '- **Real bug trap:** `userOpt.map(User::getNickname)` where `getNickname()` returns `Optional<String>` gives **`Optional<Optional<String>>`**!',
    ].join('\n'),
    codeSnippet: `record User(Optional<String> email) {}
Optional<User> userOpt = Optional.of(new User(Optional.of("a@x.com")));

// WITHOUT flatMap -> ugly double-wrapped Optional<Optional<String>>!
Optional<Optional<String>> nested = userOpt.map(User::email);

// WITH flatMap -> clean Optional<String>!
Optional<String> email = userOpt.flatMap(User::email); // Optional["a@x.com"]`,
    rubric: ['Prevents Optional<Optional<T>> using flatMap()', 'Notes null-return difference (flatMap throws NPE if mapper returns null!)'],
    tags: ['Optional', 'flatMap', 'map', 'Comparison'],
  }),
  q({
    questionId: 'CJ-MFM-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can `flatMap()` be used with nested collections such as `List<List<String>>`?',
    hint: '**Yes — its #1 most classic use case!** `listOfLists.stream().flatMap(Collection::stream).toList()` (add `.filter(Objects::nonNull)` if an inner list itself could be `null`!).',
    mentalModel:
      '**Yes — that’s literally `flatMap()`’s signature use case!** Call `nested.stream().flatMap(Collection::stream).toList()`. And I always drop a real-world defensive coding tip: if one of the inner lists inside `List<List<String>>` could be **`null`**, calling `Collection::stream` on it throws **`NullPointerException`** — so guard it with **`.filter(Objects::nonNull)`** (or `list -> list == null ? Stream.empty() : list.stream()` / `Stream.ofNullable(list).flatMap(Collection::stream)`!).',
    answerMarkdown: [
      '- **Standard form:** `nested.stream().flatMap(Collection::stream).toList()`.',
      '- **Works with any `Collection`:** `List<Set<T>>`, `Set<List<T>>`, `Collection<Queue<T>>` — all share `Collection::stream`!',
      '- **Null inner list guard:** Add `.filter(Objects::nonNull)` before `.flatMap(Collection::stream)`.',
    ].join('\n'),
    codeSnippet: `List<List<String>> teams = Arrays.asList(
    List.of("Asha", "Ravi"),
    null,                      // Dirty input: null inner list!
    List.of("Meera")
);

List<String> allMembers = teams.stream()
    .filter(Objects::nonNull)  // Prevents NPE on null inner list!
    .flatMap(Collection::stream)
    .toList();                 // ["Asha", "Ravi", "Meera"]`,
    rubric: ['Uses flatMap(Collection::stream)', 'Adds null inner-list protection'],
    tags: ['Streams', 'flatMap'],
  }),
  q({
    questionId: 'CJ-MFM-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `map()` and `flatMap()` when working with `Stream<Optional<T>>`?',
    hint: '**Java 9+ idiom: `flatMap(Optional::stream)`** unwraps every present value and **drops every `Optional.empty()`** in 1 line!',
    mentalModel:
      'Think of converting `List<Optional<String>>` into `List<String>` containing *only the present values*. **`map(Optional::get)`** is dangerous (throws `NoSuchElementException` on empty `Optional`s!), and `map(opt -> opt.orElse(null))` leaves ugly `null`s behind. **`flatMap(Optional::stream)`** (added in **Java 9**) is pure magic: for `Optional.of("x")`, `Optional::stream` returns a **1-element stream**; for `Optional.empty()`, it returns **`Stream.empty()`** (0 elements!) — automatically filtering out empties AND unwrapping present values in **one crystal-clear line**!',
    answerMarkdown: [
      '- **`map(Optional::get)`:** Crashes with `NoSuchElementException` on `Optional.empty()`.',
      '- **`map(opt -> opt.orElse(null))`:** Keeps `null` placeholders (same count!).',
      '- **`flatMap(Optional::stream)` *(Java 9+ BEST!)*:** Unwraps present values AND drops empties automatically → clean **`Stream<T>`**!',
    ].join('\n'),
    codeSnippet: `List<Optional<String>> maybeNames = List.of(
    Optional.of("Asha"),
    Optional.empty(),
    Optional.of("Ravi")
);

// Java 9+ cleanest idiom: filter + unwrap in ONE line!
List<String> presentNames = maybeNames.stream()
    .flatMap(Optional::stream) // Optional["Asha"] -> "Asha", empty -> 0 elements!
    .toList();                 // ["Asha", "Ravi"]`,
    rubric: ['Shows Java 9+ flatMap(Optional::stream)', 'Contrasts with map() keeping empties/nulls or crashing'],
    tags: ['Streams', 'Optional', 'flatMap', 'Java9'],
  }),
  q({
    questionId: 'CJ-MFM-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does `flatMap()` handle an empty `Stream` returned by the mapping function?',
    hint: '**Contributes `0` elements** downstream — silently skipped (acting just like a built-in **`filter()`**!), and **`null` return** is *also* treated as empty by Java’s `flatMap()`!',
    mentalModel:
      'When your mapping function returns **`Stream.empty()`**, `flatMap()` simply emits **zero elements** for that input and moves seamlessly on to the next input element — no `null`, no exception, no placeholder! In fact, that’s why `flatMap()` can replace *both* `filter()` and `map()` in one pass. *(Fun OpenJDK fact: even if your `flatMap()` mapper returns **`null`**, `Stream.flatMap()` treats `null` as an empty stream instead of throwing `NPE` — though explicitly returning `Stream.empty()` is way cleaner style!)*',
    answerMarkdown: [
      '- **`Stream.empty()` return:** Silently emits **0 elements** (skipped — no placeholder, no error).',
      '- **Bonus OpenJDK fact:** Returning `null` from `Stream.flatMap()`’s mapper is *also* treated as empty (no `NPE`) — unlike `Optional.flatMap()`, which **throws `NPE`** on `null` return!',
    ].join('\n'),
    codeSnippet: `List<String> inputs = List.of("a", "", "bc", "   ");

// Empty strings return Stream.empty() -> silently dropped!
List<String> chars = inputs.stream()
    .flatMap(s -> s.isBlank() ? Stream.empty() : Arrays.stream(s.split("")))
    .toList(); // ["a", "b", "c"]`,
    rubric: ['Explains 0 elements emitted cleanly', 'Bonus: contrasts Stream.flatMap vs Optional.flatMap on null return'],
    tags: ['Streams', 'flatMap', 'Trap'],
  }),
  q({
    questionId: 'CJ-MFM-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can `flatMap()` be used to process arrays or multiple values from a single element?',
    hint: '**Yes!** Wrap each array in **`Arrays.stream(arr)`** (and use **`flatMapToInt()`** for primitive **`int[]`** to avoid boxing!).',
    mentalModel:
      '**Yes!** Just turn the array into a `Stream` via **`Arrays.stream(arr)`** (or `Stream.of(a, b, c)` for emitting multiple computed values per element — like producing both a primary and backup email!). And when flattening **primitive arrays** like `List<int[]>`, always mention **`flatMapToInt(Arrays::stream)`** to skip boxing millions of `int`s into `Integer`s!',
    answerMarkdown: [
      '- **Object arrays (`String[]`):** `.flatMap(Arrays::stream)`',
      '- **Primitive arrays (`int[]`, `long[]`, `double[]`):** `.flatMapToInt(Arrays::stream)` (zero boxing!)',
      '- **Multiple derived values:** `.flatMap(x -> Stream.of(x, x * 10))`',
    ].join('\n'),
    codeSnippet: `// 1. Flattening List<String[]>
List<String[]> pairs = List.of(new String[]{"A", "B"}, new String[]{"C"});
List<String> all = pairs.stream().flatMap(Arrays::stream).toList(); // [A, B, C]

// 2. Flattening List<int[]> WITHOUT boxing overhead:
List<int[]> rows = List.of(new int[]{1, 2}, new int[]{3, 4, 5});
int total = rows.stream().flatMapToInt(Arrays::stream).sum(); // 15`,
    rubric: ['Uses Arrays::stream + mentions flatMapToInt for primitive arrays'],
    tags: ['Streams', 'flatMap', 'Arrays'],
  }),
  q({
    questionId: 'CJ-MFM-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `map()` and `flatMap()` in terms of the resulting Stream structure?',
    hint: '**`map()` preserves/adds nesting (`Stream<List<T>>`, `Stream<T[]>`, `Stream<Optional<T>>`)**; **`flatMap()` collapses 1 level into a flat 1D `Stream<T>`**!',
    mentalModel:
      'Visualize the shape: **`map()` keeps a 1-to-1 tree shape** — if you had 3 outer buckets, you still have 3 outer buckets (`Stream<List<T>>`, 2D!). **`flatMap()` flattens all buckets into one linear stream** (`Stream<T>`, 1D!) — stripping away **one layer of wrapping** per `flatMap()` call.',
    answerMarkdown: [
      '- **`map()` structure:** `[A, B, C]` → `[f(A), f(B), f(C)]` *(adds nesting if `f` returns a container!)*',
      '- **`flatMap()` structure:** `[A, B, C]` → `[...f(A), ...f(B), ...f(C)]` *(always 1D flat stream of unwrapped `R`!)*',
    ].join('\n'),
    codeSnippet: `// Compare the output shapes visually:
List<List<String>> input = List.of(List.of("x", "y"), List.of("z"));

// map(): keeps 2D nesting (each element stays wrapped in its own Stream/List)
List<List<String>> as2D = input.stream()
    .map(inner -> inner)
    .toList();
System.out.println("map() 2D:     " + as2D); // [[x, y], [z]]

// flatMap(): collapses 1 level into a 1D flat stream!
List<String> as1D = input.stream()
    .flatMap(Collection::stream)
    .toList();
System.out.println("flatMap() 1D: " + as1D); // [x, y, z]`,
    rubric: ['Clearly visualizes 2D nested vs 1D flat stream output'],
    tags: ['Streams', 'map', 'flatMap'],
  }),
  q({
    questionId: 'CJ-MFM-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When should you prefer `flatMap()` over `map()`?',
    hint: 'Rule of thumb: **Use `flatMap()` whenever your mapper returns a `Collection`, `Array`, `Stream`, or `Optional` — and you don’t want nested wrappers!**',
    mentalModel:
      'My dead-simple rule: **if the transformation returns 1 single value (`User → String`), use `map()`.** The moment the transformation returns **0, 1, or *multiple* values wrapped inside a `List`, `Set`, `Array`, `Stream`, or `Optional`** — and you want one flat result stream — **switch to `flatMap()`!** *(Bonus: for high-throughput Java 16+ loops emitting many values without allocating inner `Stream` objects, **`mapMulti()`** is even faster!)*',
    answerMarkdown: [
      '**Prefer `flatMap()` when:**',
      '1. Flattening **one-to-many** relations (`Order → Items`, `Dept → Employees`, `Employee → Skills`).',
      '2. Splitting Strings/lines into tokens (`sentence → words`).',
      '3. Unwrapping **`Stream<Optional<T>>`** (`flatMap(Optional::stream)`).',
      '4. Combining `filter + map` cleanly by returning `Stream.empty()` for skipped items.',
      '',
      '**Keep `map()` when:** Every input produces **exactly 1 output** (`dto → entity`, `name → name.toUpperCase()`).',
    ].join('\n'),
    codeSnippet: `record Order(String id, List<String> items) {}
List<Order> orders = List.of(
    new Order("O1", List.of("Book", "Pen")),
    new Order("O2", List.of("Bag"))
);

// 1-to-1 (each Order -> 1 String id): use map()
List<String> ids = orders.stream()
    .map(Order::id)
    .toList(); // [O1, O2]

// 1-to-many (each Order -> 0..N item Strings): use flatMap()
List<String> items = orders.stream()
    .flatMap(o -> o.items().stream())
    .toList(); // [Book, Pen, Bag]`,
    rubric: ['Gives crisp 1-to-1 vs 1-to-many/Optional decision rule'],
    tags: ['Streams', 'BestPractices', 'map', 'flatMap'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-MFM-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a `List<List<Integer>>`, how would you convert it into a single `List<Integer>` using `flatMap()`?',
    hint: '**`nested.stream().filter(Objects::nonNull).flatMap(Collection::stream).toList()`**.',
    mentalModel:
      'One clean line: **`nested.stream().flatMap(Collection::stream).toList()`** — and adding `.filter(Objects::nonNull)` right before `flatMap` makes it bulletproof if any inner list happens to be `null`!',
    answerMarkdown: [
      '- Uses `Collection::stream` method reference to turn each inner `List<Integer>` into a `Stream<Integer>`.',
      '- `flatMap()` merges them into one flat `List<Integer>`.',
      '- Add `.filter(Objects::nonNull)` to protect against `null` inner lists.',
    ].join('\n'),
    codeSnippet: `List<List<Integer>> matrix = List.of(
    List.of(1, 2, 3),
    List.of(4, 5),
    List.of(6, 7, 8)
);

List<Integer> flat = matrix.stream()
    .filter(Objects::nonNull)
    .flatMap(Collection::stream)
    .toList(); // [1, 2, 3, 4, 5, 6, 7, 8]`,
    rubric: ['Uses flatMap(Collection::stream).toList() with optional null guard'],
    tags: ['Streams', 'flatMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-MFM-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of sentences, how would you extract all individual words into a single `Stream` using `flatMap()`?',
    hint: 'Split with **`"\\s+"`** (NOT `" "` — handles multiple spaces & tabs!), trim blank tokens, and use **`Arrays.stream(...)`** (or **`Pattern.compile("\\s+")::splitAsStream`** — zero temp array!)!',
    mentalModel:
      'Split each sentence using **`"\\s+"`** (regex for one-or-more whitespace characters, way safer than `" "`!) and flatten via **`Arrays.stream(...)`**. **Bonus performance flex:** compile **`Pattern.compile("\\s+")`** once and pass **`WHITESPACE::splitAsStream`** directly to `flatMap()` — it avoids creating an intermediate `String[]` array for every sentence!',
    answerMarkdown: [
      '- **Standard:** `.flatMap(s -> Arrays.stream(s.trim().split("\\s+")))` (filter out blanks first!).',
      '- **Faster regex variant:** `Pattern SPACE = Pattern.compile("\\s+");` → `.flatMap(SPACE::splitAsStream)` (no temp array!).',
    ].join('\n'),
    codeSnippet: `List<String> sentences = List.of(
    "Java 8 introduced streams",
    "  flatMap   flattens nested data  ",
    ""
);

Pattern WHITESPACE = Pattern.compile("\\\\s+");
List<String> words = sentences.stream()
    .filter(Objects::nonNull)
    .map(String::trim)
    .filter(s -> !s.isEmpty())
    .flatMap(WHITESPACE::splitAsStream) // Cleaner & faster than split()!
    .toList(); // ["Java", "8", "introduced", "streams", "flatMap", "flattens", "nested", "data"]`,
    rubric: ['Uses \\s+ split + Arrays.stream or Pattern.splitAsStream', 'Filters empty/blank sentences'],
    tags: ['Streams', 'flatMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-MFM-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of employees where each employee has multiple skills, how would you get a list of all unique skills using `flatMap()`?',
    hint: '**`flatMap(e -> e.skills().stream())` → normalize case → `distinct()` → `sorted()` → `.toList()`**!',
    mentalModel:
      'Flatten every employee’s skill list with `flatMap(e -> e.skills().stream())`, normalize whitespace/case (so `"Java"` and `"java"` don’t show up as two separate skills!), call **`distinct()`** to remove duplicates (or collect into a `Set` / `TreeSet`), and optionally `.sorted()` for deterministic display!',
    answerMarkdown: [
      '- Flatten: `.flatMap(e -> e.skills().stream())`.',
      '- Normalize case/whitespace so `"Java"` and `"java"` deduplicate cleanly.',
      '- Deduplicate: `.distinct()` (or `.collect(Collectors.toSet())`).',
    ].join('\n'),
    codeSnippet: `record Employee(String name, List<String> skills) {}

List<String> uniqueSkills = employees.stream()
    .filter(e -> e.skills() != null)
    .flatMap(e -> e.skills().stream())
    .filter(Objects::nonNull)
    .map(s -> s.trim().toLowerCase(Locale.ROOT))
    .distinct()
    .sorted()
    .toList(); // e.g., ["docker", "java", "kafka", "spring"]`,
    rubric: ['Uses flatMap() + distinct() (or toSet()) with normalization'],
    tags: ['Streams', 'flatMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-MFM-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of departments where each department contains multiple employees, how would you retrieve all employees earning more than ₹50,000 using `flatMap()`?',
    hint: '**`departments.stream().flatMap(d -> d.employees().stream()).filter(e -> e.salary() > 50_000).toList()`**!',
    mentalModel:
      'First flatten the nested hierarchy with **`flatMap(d -> d.employees().stream())`** to get one flat `Stream<Employee>` across all departments, then **`filter()`** for salaries strictly greater than ₹50,000 (using `BigDecimal.compareTo()` for exact money math!). Add null guards for empty/null department rosters.',
    answerMarkdown: [
      '1. `flatMap(d -> d.employees().stream())` → `Stream<Employee>`.',
      '2. `filter(e -> e.salary().compareTo(limit) > 0)`.',
      '3. `.toList()`.',
    ].join('\n'),
    codeSnippet: `record Employee(String name, BigDecimal salary) {}
record Department(String name, List<Employee> employees) {}

BigDecimal threshold = new BigDecimal("50000");
List<Employee> highEarners = departments.stream()
    .filter(d -> d.employees() != null)
    .flatMap(d -> d.employees().stream())
    .filter(e -> e.salary() != null && e.salary().compareTo(threshold) > 0)
    .toList();`,
    rubric: ['Flattens departments -> employees with flatMap, then filters salary > 50,000'],
    tags: ['Streams', 'flatMap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-MFM-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a `List<Optional<String>>`, how would you extract only the present values into a `List<String>` using `flatMap()`?',
    hint: '**Java 9+ one-liner: `list.stream().flatMap(Optional::stream).toList()`** *(plus show the Java 8 fallback `filter(Optional::isPresent).map(Optional::get)`!)*',
    mentalModel:
      'On Java 9+ (which is practically everywhere — Java 17/21!), **`flatMap(Optional::stream)`** is the gold-standard idiom: present `Optional`s turn into 1-element streams, empty `Optional`s turn into `Stream.empty()` and disappear cleanly! If someone asks *“what about Java 8?”*, mention `.filter(Optional::isPresent).map(Optional::get)` (or `.flatMap(o -> o.map(Stream::of).orElseGet(Stream::empty))`).',
    answerMarkdown: [
      '- **Java 9+ (Best):** `optionals.stream().flatMap(Optional::stream).toList()`',
      '- **Java 8 fallback:** `optionals.stream().filter(Optional::isPresent).map(Optional::get).toList()`',
    ].join('\n'),
    codeSnippet: `List<Optional<String>> input = List.of(
    Optional.of("Spring"),
    Optional.empty(),
    Optional.of("Kafka")
);

// Java 9+ idiomatic flatMap(Optional::stream):
List<String> present = input.stream()
    .filter(Objects::nonNull)      // Extra guard if list itself can contain null!
    .flatMap(Optional::stream)
    .toList();                     // ["Spring", "Kafka"]`,
    rubric: ['Uses flatMap(Optional::stream) + notes Java 8 fallback'],
    tags: ['Streams', 'Optional', 'flatMap', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-MFM-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if the mapper passed to **`Optional.flatMap()`** returns **`null`** (instead of `Optional.empty()`)?',
    hint: 'Compare **`Optional.map()`** vs **`Optional.flatMap()`** in OpenJDK!',
    mentalModel:
      'Subtle trap! `Optional.map()` wraps your return value using `Optional.ofNullable(result)` (so returning `null` safely gives `Optional.empty()`). **`Optional.flatMap()`** explicitly calls **`Objects.requireNonNull(mapper.apply(value))`** — so returning `null` throws **`NullPointerException`**!',
    answerMarkdown: '`Optional.flatMap()` calls `Objects.requireNonNull(...)` on the mapper’s return value and throws **`NullPointerException`** — always return `Optional.empty()`, never `null`!',
    codeSnippet: `Optional<String> opt = Optional.of("hi");

// Optional.map() wraps null return safely into Optional.empty()!
Optional<String> r1 = opt.map(s -> null);
System.out.println("map returned: " + r1); // Optional.empty

// Optional.flatMap() calls Objects.requireNonNull() -> throws NPE on null return!
try {
    opt.flatMap(s -> null);
} catch (NullPointerException e) {
    System.out.println("flatMap threw NPE! Always return Optional.empty(), not null!");
}`,
    options: [
      { id: 'A', text: 'Returns `Optional.empty()` safely' },
      { id: 'B', text: 'Throws `NullPointerException`' },
      { id: 'C', text: 'Returns `null`' },
      { id: 'D', text: 'Returns `Optional.of("")`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Optional.flatMap rejects null return with NPE'],
    tags: ['Optional', 'flatMap', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-MFM-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the **exact type** of `orders.stream().map(o -> o.items().stream())` where `items()` returns `List<Item>`?',
    hint: 'Remember: **`map()` NEVER unwraps nested `Stream`s!**',
    mentalModel:
      'Because `map()` wraps each returned value directly without flattening, returning `Stream<Item>` from the mapper produces **`Stream<Stream<Item>>`**! Switch `map` → `flatMap` to get **`Stream<Item>`**.',
    answerMarkdown: '**`Stream<Stream<Item>>`** — use **`flatMap()`** instead of `map()` to flatten it to `Stream<Item>`.',
    codeSnippet: `record Order(String id, List<String> items) {}
List<Order> orders = List.of(new Order("O1", List.of("Pen", "Pad")));

// map() does NOT unwrap the inner Stream -> Stream<Stream<String>>!
Stream<Stream<String>> nested = orders.stream().map(o -> o.items().stream());

// flatMap() unwraps 1 level -> flat Stream<String>!
Stream<String> flat = orders.stream().flatMap(o -> o.items().stream());`,
    options: [
      { id: 'A', text: '`Stream<Item>`' },
      { id: 'B', text: '`Stream<List<Item>>`' },
      { id: 'C', text: '`Stream<Stream<Item>>`' },
      { id: 'D', text: '`List<Item>`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Correctly infers Stream<Stream<Item>>'],
    tags: ['Streams', 'map', 'MCQ'],
  }),
  q({
    questionId: 'CJ-MFM-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens in Java 17 when **`Stream.flatMap()`**’s mapper returns **`null`** for an element?',
    hint: 'Check `java.util.stream.ReferencePipeline.flatMap` — it checks `if (result != null)`!',
    mentalModel:
      'Unlike `Optional.flatMap()` (which throws `NPE`!), **`Stream.flatMap()`** safely checks `if (result != null)` — treating a `null` returned `Stream` as **empty (0 elements emitted)** with no exception! Still, always return `Stream.empty()` for clarity.',
    answerMarkdown: '`Stream.flatMap()` treats a `null` stream return as **empty (emits 0 elements)** with no exception.',
    codeSnippet: `// Unlike Optional.flatMap(), Stream.flatMap() treats a null Stream return as EMPTY!
List<String> out = Stream.of("a", "b", "c")
    .flatMap(s -> s.equals("a") ? null : Stream.of(s.toUpperCase()))
    .toList();

System.out.println(out); // [B, C] (no NPE — though returning Stream.empty() is cleaner!)`,
    options: [
      { id: 'A', text: 'Throws `NullPointerException`' },
      { id: 'B', text: 'Inserts `null` into the resulting stream' },
      { id: 'C', text: 'Treats it as an empty stream (emits 0 elements)' },
      { id: 'D', text: 'Aborts the entire stream immediately' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Stream.flatMap treats null stream as empty'],
    tags: ['Streams', 'flatMap', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-MFM-024',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Which **Java 16+** Stream method is a faster, **zero-inner-`Stream`-allocation** alternative to `flatMap()` when each element emits `0`, `1`, or a few values?',
    hint: 'Takes a **`BiConsumer<T, Consumer<R>>`** and pushes values straight downstream!',
    mentalModel:
      'When flattening millions of small 1-to-2 items in a hot loop, `flatMap()` allocates a tiny `Stream` object *for every input element*! Java 16 introduced **`mapMulti((element, consumer) -> { consumer.accept(...); })`** (plus `mapMultiToInt`/`Long`/`Double`), pushing elements directly downstream with **zero temporary `Stream` allocations**!',
    answerMarkdown: '**`mapMulti()`** (Java 16+) pushes `0..N` values directly via a `Consumer` without allocating an inner `Stream` object per element.',
    codeSnippet: `// Zero intermediate Stream allocations in Java 16+:
List<Integer> expanded = List.of(1, 2, 3).stream()
    .<Integer>mapMulti((n, consumer) -> {
        consumer.accept(n);
        consumer.accept(n * 10);
    })
    .toList(); // [1, 10, 2, 20, 3, 30]`,
    options: [
      { id: 'A', text: '`flatMapMany()`' },
      { id: 'B', text: '`mapMulti()`' },
      { id: 'C', text: '`flatten()`' },
      { id: 'D', text: '`mergeMap()`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Java 16+ mapMulti()'],
    tags: ['Streams', 'Java16', 'Performance', 'MCQ'],
  }),
];
