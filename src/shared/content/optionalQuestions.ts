import type { Question } from '../types.js';

const TS = '2026-12-29T10:45:00.000Z';
const BATCH = 'CJ-OPT-19';
const CONCEPT = 'core-java.java-8-features.optional';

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
    tags: ['Java8', 'Optional'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const OPTIONAL_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-OPT-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `Optional` in Java 8, and why was it introduced?',
    hint: 'An **immutable `final` container (`java.util.Optional<T>`)** holding **0 or 1 non-null value** — explicitly signaling **“this method may return no result”** in its return type!',
    mentalModel:
      '**`Optional<T>`** is an immutable, `final` container class in `java.util` that holds **either a single non-null value or nothing (`Optional.empty()`)**. Java 8 introduced it specifically as a **clear return-type contract** so callers *immediately* see that a lookup might return no result — just like Spring Data JPA’s **`findById()` returning `Optional<User>`** instead of raw `null`! That encourages fluent handling (`map`, `flatMap`, `filter`, `orElse`, `orElseGet`, `orElseThrow`) and cuts down surprise **`NullPointerException`** crashes in production.',
    answerMarkdown: [
      '- **What it is:** `public final class Optional<T>` representing **0 or 1 non-null value**.',
      '- **Why introduced:**',
      '  1. Make **absence explicit** in method return types (`Optional<User>` vs ambiguous `User`).',
      '  2. Replace deeply nested `if (x != null)` checks with **composable pipelines**.',
      '  3. Reduce unexpected **`NullPointerException`** bugs.',
      '- **Key note:** `Optional` does **not** eliminate `null` from Java — passing `null` as an `Optional` reference itself defeats the whole point!',
    ].join('\n'),
    codeSnippet: `// Spring Data JPA pattern: explicit absence in the method signature!
Optional<User> findByEmail(String email);

String displayName = userRepo.findByEmail("a@x.com")
    .map(User::name)
    .orElse("Guest"); // Never crashes with NPE if user is missing!`,
    rubric: ['Defines final immutable container (0 or 1 value)', 'Explains explicit return-type contract'],
    tags: ['Optional', 'Java8', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-OPT-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What problems does `Optional` solve compared to traditional `null` checks?',
    hint: 'Compare **self-documenting APIs, flat chaining (no pyramid of doom), explicit fallback/exception handling, and compiler visibility**.',
    mentalModel:
      'Traditional `null` has two big flaws: **(1) It’s invisible** — a method returning `User` never tells you whether `null` is a legal return value, so callers forget to check and crash with `NPE` in prod. **(2) It creates “pyramid-of-doom” nesting** (`if (order != null && order.getUser() != null && ...)`). `Optional` solves both by forcing absence into the **return type itself**, turning 10 lines of nested `if`s into a **linear chain** (`.map().map().orElse()`), and giving expressive terminals like `orElseThrow()` and `ifPresentOrElse()`!',
    answerMarkdown: [
      '- **Explicit contract:** Return type advertises *“might be empty”* — callers can’t accidentally forget.',
      '- **Flat readability:** Eliminates deeply nested `if (a != null && a.getB() != null && ...)` pyramids.',
      '- **Intentional defaults / errors:** Forces choosing a fallback (`orElse`/`orElseGet`) or domain exception (`orElseThrow`).',
      '- **Cleaner integration:** Pairs seamlessly with Streams (`flatMap(Optional::stream)` in Java 9+).',
    ].join('\n'),
    codeSnippet: `// WITHOUT Optional: nested null-check pyramid!
String zipOld = "N/A";
if (user != null && user.getAddress() != null && user.getAddress().getZip() != null) {
    zipOld = user.getAddress().getZip();
}

// WITH Optional: flat, readable, intentional!
String zipNew = Optional.ofNullable(user)
    .map(User::getAddress)
    .map(Address::getZip)
    .orElse("N/A");`,
    rubric: ['Compares invisible null + nested ifs vs explicit Optional API + fluent chain'],
    tags: ['Optional', 'BestPractices'],
  }),
  q({
    questionId: 'CJ-OPT-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Optional.of()`, `Optional.ofNullable()`, and `Optional.empty()`?',
    hint: '**`of(val)`:** guaranteed non-null (throws `NPE` on `null`). **`ofNullable(val)`:** accepts `null` (becomes `empty()`). **`empty()`:** always returns the singleton empty `Optional`!',
    mentalModel:
      'All three are the **static factory methods** for creating an `Optional`: **`Optional.of(value)`** when you are **100% certain `value` is non-null** (and want to fail fast with `NPE` right away if a bug violates that invariant!). **`Optional.ofNullable(value)`** when `value` **might legitimately be `null`** (e.g., from a legacy API or `Map.get()`) — returns `Optional.of(value)` if non-null, or `Optional.empty()` if `null`. **`Optional.empty()`** explicitly returns an empty `Optional` (reusing a single cached JVM-wide `EMPTY` constant!).',
    answerMarkdown: [
      '| Factory Method | Non-Null Input | `null` Input | When to Use |',
      '| :--- | :--- | :--- | :--- |',
      '| **`Optional.of(v)`** | `Optional[v]` | **Throws `NullPointerException`** | When `null` is a **bug** (fail fast!) |',
      '| **`Optional.ofNullable(v)`** | `Optional[v]` | **`Optional.empty()`** | When `v` may legitimately be `null` |',
      '| **`Optional.empty()`** | N/A | N/A | Explicitly return “no value” (singleton) |',
    ].join('\n'),
    codeSnippet: `Optional<String> a = Optional.of("Java");        // Optional["Java"]
// Optional<String> bad = Optional.of(null);     // Throws NullPointerException immediately!

Optional<String> b = Optional.ofNullable(null);  // Optional.empty() (safe!)
Optional<String> c = Optional.ofNullable("Hi");  // Optional["Hi"]

Optional<String> d = Optional.empty();           // Singleton empty instance`,
    rubric: ['Distinguishes all 3 factories on non-null, null, and intended use'],
    tags: ['Optional', 'API'],
  }),
  q({
    questionId: 'CJ-OPT-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you pass `null` to `Optional.of()`?',
    hint: 'Immediately throws **`NullPointerException`** — **fail-fast by design** (uses `Objects.requireNonNull(value)` in its constructor!).',
    mentalModel:
      'Passing `null` to **`Optional.of(null)`** immediately throws a **`NullPointerException` right at creation time** (inside `Objects.requireNonNull(value)`). That’s **intentional**: if you expect a value to never be `null`, `Optional.of()` fails loudly at the exact bug origin instead of hiding `null` deeper in your call stack. Whenever `null` is legally possible, use **`Optional.ofNullable(value)`** instead.',
    answerMarkdown: [
      '- **Result:** Throws **`NullPointerException`** immediately.',
      '- **Reason:** Private `Optional(T value)` constructor calls `Objects.requireNonNull(value)`.',
      '- **Fix:** Use **`Optional.ofNullable(value)`** if `null` is expected.',
    ].join('\n'),
    codeSnippet: `String maybeNull = null;

// Optional.of(maybeNull);              // Throws NullPointerException right here!
Optional<String> safe = Optional.ofNullable(maybeNull); // Optional.empty()`,
    rubric: ['Predicts immediate NPE + cites Objects.requireNonNull + ofNullable fix'],
    tags: ['Optional', 'Trap'],
  }),
  q({
    questionId: 'CJ-OPT-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `isPresent()` and `isEmpty()`?',
    hint: 'Exact logical opposites! **`isPresent()`** (Java 8) = `value != null`; **`isEmpty()`** (Java 11!) = `value == null` — cleaner than `!opt.isPresent()`!',
    mentalModel:
      '**`isPresent()`** (Java 8) returns **`true` if a value exists** (`false` when empty). **`isEmpty()`** (added in **Java 11**) is simply its readable opposite — returning **`true` when empty** (`value == null`), saving you from writing `!opt.isPresent()`. Even better: in most code, prefer fluent **`ifPresent()`**, **`ifPresentOrElse()`** (Java 9+), or **`orElseThrow()`** instead of `if (opt.isPresent()) { opt.get(); }`!',
    answerMarkdown: [
      '| Method | Added In | Value Present | Empty |',
      '| :--- | :--- | :--- | :--- |',
      '| **`isPresent()`** | Java 8 | **`true`** | `false` |',
      '| **`isEmpty()`** | **Java 11** | `false` | **`true`** |',
    ].join('\n'),
    codeSnippet: `Optional<User> opt = userRepo.findById(id);

if (opt.isEmpty()) {                   // Java 11+: cleaner than !opt.isPresent()!
    return ResponseEntity.notFound().build();
}

// Even cleaner (avoids calling .get() manually):
opt.ifPresentOrElse(
    user -> System.out.println("Found: " + user.name()),
    ()   -> System.out.println("User missing")
);`,
    rubric: ['States logical opposites + Java 8 vs Java 11 + recommends fluent alternatives'],
    tags: ['Optional', 'Java11', 'API'],
  }),
  q({
    questionId: 'CJ-OPT-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `get()` and `orElse()`?',
    hint: '**`get()`** throws **`NoSuchElementException`** if empty (generally **avoid raw `get()`**!); **`orElse(defaultVal)`** safely returns the **fallback value**!',
    mentalModel:
      '**`get()`** unwraps the value blindly — if the `Optional` is empty, it crashes with **`NoSuchElementException`** (which is barely better than `NullPointerException` — modern Java recommends using **`orElseThrow()`** instead so intent is explicit!). **`orElse(defaultValue)`** safely unwraps the value when present **or returns `defaultValue` when empty** — guaranteeing no exception!',
    answerMarkdown: [
      '| Method | Value Present | Empty | Recommended? |',
      '| :--- | :--- | :--- | :--- |',
      '| **`get()`** | Returns value | Throws **`NoSuchElementException`** | **Avoid** (use `orElseThrow()`!) |',
      '| **`orElse(T other)`** | Returns value | Returns **`other`** (note: `other` is evaluated **eagerly**!) | Yes (for **constants/cheap** defaults) |',
    ].join('\n'),
    codeSnippet: `Optional<String> empty = Optional.empty();

// empty.get();                 // Throws NoSuchElementException!
String name = empty.orElse("Anonymous"); // "Anonymous" (safe default!)`,
    rubric: ['Contrasts NoSuchElementException vs fallback default + notes eager evaluation'],
    tags: ['Optional', 'API'],
  }),
  q({
    questionId: 'CJ-OPT-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `orElse()` and `orElseGet()`?',
    hint: '**#1 MOST-ASKED `Optional` INTERVIEW QUESTION!** **`orElse(T)`** evaluates **EAGERLY** (ALWAYS runs even when present!); **`orElseGet(Supplier<T>)`** evaluates **LAZILY** (runs **ONLY when empty**)!',
    mentalModel:
      'Hands down the **most famous `Optional` interview question**! **`orElse(T other)`** takes a **plain value** — so Java **MUST evaluate its argument expression BEFORE even calling `orElse()`**, meaning if you write `opt.orElse(saveDefaultToDb())`, **`saveDefaultToDb()` executes EVERY SINGLE TIME**, even when `opt` already has a value! That causes wasted CPU, wasted DB queries, and scary side-effect bugs! **`orElseGet(Supplier<? extends T>)`** takes a **lambda/supplier** — so it runs **LAZILY, *strictly* when `opt` is empty**! Rule of thumb: **`orElse()` for cheap constants** (`"Guest"`, `0`, `List.of()`); **`orElseGet()` for method calls, object creation, DB/API calls**!',
    answerMarkdown: [
      '| Aspect | `orElse(T other)` | `orElseGet(Supplier<T> fn)` |',
      '| :--- | :--- | :--- |',
      '| **Evaluation** | **Eager** (ALWAYS runs!) | **Lazy** (runs **ONLY if empty**!) |',
      '| **Parameter** | Value `T` | `Supplier<? extends T>` |',
      '| **When to use** | Constants / already-computed variables (`"N/A"`, `0`) | Method calls, DB/HTTP lookups, `new` expensive objects |',
      '| **Side-effect bug risk** | **HIGH** if passing a mutating/DB method! | **Safe** (never called when present!) |',
    ].join('\n'),
    codeSnippet: `Optional<String> present = Optional.of("CachedValue");

// WITHOUT orElseGet -> EXPENSIVE method STILL RUNS even though Optional IS PRESENT!
String a = present.orElse(loadFromDatabase());       // Calls loadFromDatabase() anyway!

// WITH orElseGet -> Supplier NEVER runs when Optional is present!
String b = present.orElseGet(() -> loadFromDatabase()); // Instant — zero DB hit!`,
    rubric: ['Clearly explains eager vs lazy execution', 'Gives concrete rule of thumb (constants vs method calls/side effects)'],
    tags: ['Optional', 'Trap', 'Performance'],
  }),
  q({
    questionId: 'CJ-OPT-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `orElseThrow()` and `orElse()`?',
    hint: '**`orElse(T)` returns a fallback value** when empty; **`orElseThrow(...)` throws an exception** (`NoSuchElementException` in Java 10+ no-arg, or custom exception via `Supplier`)!',
    mentalModel:
      'Pick between them based on whether a missing value is **recoverable with a default** or **an error**: **`orElse(defaultVal)`** recovers silently with a fallback (e.g., `"Guest"`). **`orElseThrow()`** fails cleanly when absence **cannot continue** — like throwing **`UserNotFoundException`** in a Spring Boot service so `@RestControllerAdvice` returns HTTP **`404 Not Found`**! *(Since Java 10, no-arg `opt.orElseThrow()` also exists as a clearer replacement for `opt.get()`!)*',
    answerMarkdown: [
      '| Method | Empty Behavior | Typical Use Case |',
      '| :--- | :--- | :--- |',
      '| **`orElse(T other)`** | Returns fallback `other` | Optional UI label, default config |',
      '| **`orElseThrow()`** *(Java 10+)* | Throws `NoSuchElementException` | Clearer alternative to `.get()` |',
      '| **`orElseThrow(Supplier<X>)`** | Throws custom exception `X` | REST API `404` (`UserNotFoundException`) |',
    ].join('\n'),
    codeSnippet: `// Recover with default:
String theme = settingsOpt.map(Settings::theme).orElse("light");

// Fail with domain exception (Spring Boot REST 404 pattern!):
User user = userRepo.findById(id)
    .orElseThrow(() -> new UserNotFoundException("User not found: " + id));`,
    rubric: ['Contrasts fallback return vs throwing exception', 'Mentions Java 10 no-arg orElseThrow()'],
    tags: ['Optional', 'API', 'Spring'],
  }),
  q({
    questionId: 'CJ-OPT-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `map()` and `flatMap()` in `Optional`?',
    hint: '**`map()` wraps `R` → `Optional<R>`** (auto-turns `null` into `empty()`). **`flatMap()` expects `Optional<R>` directly** (prevents `Optional<Optional<R>>` — and **throws `NPE` if mapper returns `null`**!).',
    mentalModel:
      'Use **`Optional.map()`** when your mapper returns a **plain value `R`** (like `Employee::getName` → `String`) — `map()` wraps the result in `Optional.ofNullable()`. Use **`Optional.flatMap()`** when your mapper **already returns an `Optional<R>`** (like `Employee::findDepartment` → `Optional<Department>`) — if you mistakenly called `map()`, you’d get ugly double-wrapped **`Optional<Optional<Department>>`**! One extra trap: returning `null` from `Optional.map()` safely yields `Optional.empty()`, whereas returning `null` from **`Optional.flatMap()` throws `NullPointerException`**!',
    answerMarkdown: [
      '| Aspect | `Optional.map()` | `Optional.flatMap()` |',
      '| :--- | :--- | :--- |',
      '| **Mapper return type** | Plain value **`R`** | **`Optional<R>`** |',
      '| **Avoids double-wrapping?** | No (would create `Optional<Optional<R>>`!) | **Yes** (stays `Optional<R>`!) |',
      '| **If mapper returns `null`** | Safely returns `Optional.empty()` | **Throws `NullPointerException`**! |',
    ].join('\n'),
    codeSnippet: `record Dept(Optional<String> name) {}
record Emp(Optional<Dept> dept) {}

Optional<Emp> empOpt = Optional.of(new Emp(Optional.of(new Dept(Optional.of("Platform")))));

// WITHOUT flatMap -> ugly nested Optional<Optional<Dept>>!
// Optional<Optional<Dept>> bad = empOpt.map(Emp::dept);

// WITH flatMap -> flat clean Optional<String>!
String deptName = empOpt
    .flatMap(Emp::dept)     // Optional<Dept>
    .flatMap(Dept::name)    // Optional<String>
    .orElse("Unassigned");  // "Platform"`,
    rubric: ['Prevents Optional<Optional<T>>', 'Highlights null-return difference (NPE in flatMap)'],
    tags: ['Optional', 'map', 'flatMap', 'Trap'],
  }),
  q({
    questionId: 'CJ-OPT-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can `Optional` be used as a method parameter, instance variable, or return type? What are the recommended practices?',
    hint: '**Return type: YES! Method parameter: NO! Instance field / DTO / Entity: NO!** (`Optional` is **NOT `Serializable`**, adds heap wrapper overhead, and forces ugly `Optional.of(...)` at call sites!)',
    mentalModel:
      'I give the exact Java architect rule (from Brian Goetz, who led Java 8!): **`Optional` was designed primarily as a *method return type*** to signal *“might return no value.”* **Avoid it as an instance field** — **`Optional` does NOT implement `Serializable`** (breaking Java serialization, Hibernate/JPA entity fields, and adding extra 16B wrapper objects per row!). **Avoid it as a method parameter** — callers end up writing noisy `method(Optional.of(x))` and can still pass `null` anyway! Prefer **method overloading** or `@Nullable` annotations for parameters instead. *(Note: Jackson can serialize `Optional` with `Jdk8Module`, though plain nullable fields in DTOs are still cleaner and faster.)*',
    answerMarkdown: [
      '| Usage | Recommended? | Why |',
      '| :--- | :--- | :--- |',
      '| **Method return type** | **YES ✅** | Exact intended design (e.g., Spring `findById()`) |',
      '| **Method parameter** | **NO ❌** | Awkward call sites (`foo(Optional.of(x))`), caller can still pass `null`! Use **overloading** instead |',
      '| **Instance field / JPA entity** | **NO ❌** | **`Optional` is NOT `Serializable`**, wastes heap memory (extra wrapper object) |',
      '| **Collection element (`List<Optional<T>>`)** | **NO ❌** | Don’t wrap absent values — simply omit them or return empty collection |',
      '| **Empty collection return** | Return **`List.of()`**, NOT `Optional<List<T>>`! | Double-wrapping emptiness adds zero value |',
    ].join('\n'),
    codeSnippet: `// GOOD: Optional as a return type (Spring Data JPA style)
public Optional<Order> findActiveOrder(String userId) { ... }

// BAD: Optional as a field (NOT Serializable!) or parameter (awkward callers!):
// class UserEntity implements Serializable { private Optional<String> phone; } // AVOID!
// void search(Optional<String> name, Optional<Integer> age) {}                 // AVOID!

// GOOD: Overloaded methods or plain nullable parameter object instead:
public List<User> search(String name) { return search(name, null); }
public List<User> search(String name, Integer age) { ... }`,
    rubric: ['Return type YES, field/param/collection NO', 'Explains NotSerializable + wrapper overhead + return List.of()'],
    tags: ['Optional', 'BestPractices', 'Design'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-OPT-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you handle a method that may return `null` using `Optional`?',
    hint: 'Wrap immediately with **`Optional.ofNullable(legacyMethod())`** at the boundary, then handle fluently (`map` / `filter` / `orElseGet` / `orElseThrow`)!',
    mentalModel:
      'Whenever I call a legacy API or `Map.get()` that might return `null`, I immediately wrap the result in **`Optional.ofNullable(...)` right at the boundary**. From there, downstream code works cleanly with `map()`, `filter()`, `orElse()`, `orElseGet()`, or `orElseThrow()` — completely eliminating scattered `if (x != null)` checks across the service!',
    answerMarkdown: [
      '- Wrap the nullable return with **`Optional.ofNullable(result)`**.',
      '- Handle explicitly with `map` / `orElse` / `orElseGet` / `orElseThrow`.',
      '- Never call `.get()` blindly without checking or defaulting.',
    ].join('\n'),
    codeSnippet: `// Legacy method that returns null when key is missing:
String rawToken = headers.get("Authorization");

String token = Optional.ofNullable(rawToken)
    .map(String::trim)
    .filter(s -> s.startsWith("Bearer "))
    .map(s -> s.substring(7))
    .orElseThrow(() -> new UnauthorizedException("Missing Bearer token"));`,
    rubric: ['Uses Optional.ofNullable() and fluent terminal handling'],
    tags: ['Optional', 'Scenario'],
  }),
  q({
    questionId: 'CJ-OPT-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given an `Employee` object that may be `null`, how would you safely retrieve the employee’s name using `Optional`?',
    hint: '**`Optional.ofNullable(emp).map(Employee::getName).orElse("Unknown")`** — safely handles *both* `emp == null` AND `emp.getName() == null`!',
    mentalModel:
      'Use **`Optional.ofNullable(emp).map(Employee::getName).orElse("Unknown")`**! That single crisp expression protects against **both** failure points: if **`emp` is `null`**, `ofNullable()` creates `Optional.empty()` and skips `map()`; if **`emp` is non-null *but* `getName()` returns `null`**, `Optional.map()` automatically turns that `null` into `Optional.empty()` — returning **`"Unknown"`** cleanly with zero `NullPointerException`!',
    answerMarkdown: [
      '- Handles **`emp == null`** safely (via `ofNullable`).',
      '- Handles **`emp.getName() == null`** safely (via `Optional.map()`).',
      '- Handles blank names too if you add `.filter(s -> !s.isBlank())`!',
    ].join('\n'),
    codeSnippet: `String name = Optional.ofNullable(employee)
    .map(Employee::getName)
    .filter(s -> !s.isBlank()) // Extra polish: treats "   " as missing too!
    .orElse("Unknown");`,
    rubric: ['Uses ofNullable + map + orElse', 'Notes it guards BOTH null employee and null name'],
    tags: ['Optional', 'Scenario'],
  }),
  q({
    questionId: 'CJ-OPT-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if you use `orElse()` with a method call that performs an expensive operation? How would `orElseGet()` help?',
    hint: '**`orElse(expensive())` ALWAYS invokes `expensive()` even when the `Optional` IS present!** Switching to **`orElseGet(this::expensive)`** skips it 100% of the time on cache hits!',
    mentalModel:
      'Because Java evaluates method arguments **before** calling the method, `cacheHit.orElse(queryDatabase())` **hits the database on *every single request* — even on a 99% cache hit rate!** That wastes DB connections, latency, and money (and causes real bugs if the fallback *writes* data like `createUser()`!). Switching to **`cacheHit.orElseGet(() -> queryDatabase())`** wraps the call inside a lazy `Supplier`, so the database is touched **ONLY when the `Optional` is empty**!',
    answerMarkdown: [
      '- **`orElse(expensiveCall())`:** Evaluates `expensiveCall()` **unconditionally** (even when `Optional` is non-empty!).',
      '- **`orElseGet(() -> expensiveCall())`:** Defers execution inside a `Supplier`; invokes **only when empty**.',
    ].join('\n'),
    codeSnippet: `Optional<User> cached = Optional.of(existingUser); // Cache HIT!

// WITHOUT orElseGet -> DB STILL queried on every cache hit!
User u1 = cached.orElse(fetchUserFromDb(id));          // Runs fetchUserFromDb()!

// WITH orElseGet -> ZERO DB call on cache hit!
User u2 = cached.orElseGet(() -> fetchUserFromDb(id)); // Skips fetchUserFromDb()!`,
    rubric: ['Explains eager argument evaluation in Java', 'Shows orElseGet Supplier fix'],
    tags: ['Optional', 'Performance', 'Trap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-OPT-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you chain multiple `Optional` operations to retrieve an employee’s department name without nested null checks?',
    hint: 'Show **`.map().map()`** for nullable getters AND **`.flatMap().flatMap()`** for getters returning `Optional<T>`!',
    mentalModel:
      'If `getDepartment()` and `getName()` return plain nullable objects, chain **`.map(Employee::getDepartment).map(Department::getName).orElse("N/A")`**. If they return **`Optional<Department>` / `Optional<String>`**, switch to **`.flatMap()`** so you never end up with `Optional<Optional<Department>>`! Either way, the chain short-circuits cleanly the instant *any* step is empty or `null` — zero nested `if` blocks!',
    answerMarkdown: [
      '- **Plain nullable getters:** `Optional.ofNullable(emp).map(Employee::getDept).map(Dept::getName).orElse("N/A")`',
      '- **`Optional`-returning getters:** `Optional.ofNullable(emp).flatMap(Employee::findDept).flatMap(Dept::findName).orElse("N/A")`',
    ].join('\n'),
    codeSnippet: `// Plain nullable getters:
String deptName = Optional.ofNullable(employee)
    .map(Employee::getDepartment)    // Short-circuits if null
    .map(Department::getName)        // Short-circuits if null
    .orElse("UNASSIGNED");

// Optional-returning getters (avoids Optional<Optional<...>>):
String deptNameOpt = Optional.ofNullable(employee)
    .flatMap(Employee::findDepartment)
    .flatMap(Department::findName)
    .orElse("UNASSIGNED");`,
    rubric: ['Chains cleanly without nested ifs', 'Distinguishes map() vs flatMap() based on getter return type'],
    tags: ['Optional', 'Scenario'],
  }),
  q({
    questionId: 'CJ-OPT-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If an `Optional` is empty, how would you throw a custom exception using `orElseThrow()`?',
    hint: '**`orElseThrow(() -> new EmployeeNotFoundException("..."))`** — note the exception object is created **lazily** (only if empty, saving stack-trace capture cost!).',
    mentalModel:
      'Pass a **`Supplier`** to **`orElseThrow(() -> new EmployeeNotFoundException("Employee not found: " + id))`**! Because `orElseThrow` takes a `Supplier`, Java **does NOT allocate the exception or capture its expensive stack trace** when the employee *is* found — making it super fast on the happy path and cleanly mapping to HTTP **`404 Not Found`** via Spring’s `@RestControllerAdvice`!',
    answerMarkdown: [
      '- **Syntax:** `opt.orElseThrow(() -> new CustomException("message"))` (or `CustomException::new` for no-arg constructors).',
      '- **Lazy advantage:** Exception + stack trace are constructed **only when empty**.',
    ].join('\n'),
    codeSnippet: `public class EmployeeNotFoundException extends RuntimeException {
    public EmployeeNotFoundException(String message) { super(message); }
}

// Spring Boot service layer (triggers 404 via @RestControllerAdvice when missing!):
public Employee getEmployeeById(Long id) {
    return employeeRepo.findById(id)
        .orElseThrow(() -> new EmployeeNotFoundException("Employee not found: " + id));
}`,
    rubric: ['Uses orElseThrow with lazy Supplier lambda', 'Notes lazy stack-trace advantage'],
    tags: ['Optional', 'Exceptions', 'Spring', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-OPT-016',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does this code print?\n`Optional<String> opt = Optional.of("OK"); System.out.println(opt.orElse(helper()));`\n(where `helper()` prints `"CALLED"` and returns `"FALLBACK"`).',
    hint: 'Does **`orElse()`** run eagerly or lazily?',
    mentalModel:
      '`orElse()` is **eager**: Java evaluates `helper()` *before* passing its return value into `orElse()`, so `"CALLED"` **prints even though `opt` contains `"OK"`**, and then `"OK"` prints!',
    answerMarkdown: 'Prints **`CALLED`** then **`OK`**! Use **`opt.orElseGet(() -> helper())`** so `helper()` is skipped when present.',
    codeSnippet: `static String helper() {
    System.out.println("CALLED");
    return "FALLBACK";
}
// opt.orElse(helper()) -> prints "CALLED", then "OK"!
// opt.orElseGet(() -> helper()) -> prints ONLY "OK"!`,
    options: [
      { id: 'A', text: 'Prints only `OK`' },
      { id: 'B', text: 'Prints `CALLED` then `OK`' },
      { id: 'C', text: 'Prints `CALLED` then `FALLBACK`' },
      { id: 'D', text: 'Throws `NullPointerException`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Catches eager evaluation of orElse()'],
    tags: ['Optional', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-OPT-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why should you **NOT** use `Optional<T>` as a field in a JPA `@Entity` or a Java class implementing `Serializable`?',
    hint: 'Check `public final class Optional<T>` — what interface does it **NOT** implement?',
    mentalModel:
      '`Optional<T>` explicitly does **NOT implement `java.io.Serializable`**! Putting it as a field throws **`NotSerializableException`** during Java serialization (and breaks many caching/session frameworks), plus adds an extra wrapper object per instance on the heap.',
    answerMarkdown: '`Optional` is **not `Serializable`** and introduces extra object-wrapper overhead — use plain fields internally and return `Optional<T>` from getters if appropriate.',
    codeSnippet: `// public final class Optional<T>  <-- does NOT implement Serializable!`,
    options: [
      { id: 'A', text: '`Optional` is mutable and not thread-safe' },
      { id: 'B', text: '`Optional` does not implement `Serializable` and adds wrapper memory overhead' },
      { id: 'C', text: '`Optional` cannot hold `String` values' },
      { id: 'D', text: '`Optional` is deprecated in Java 17' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Optional is not Serializable'],
    tags: ['Optional', 'MCQ', 'BestPractices'],
  }),
  q({
    questionId: 'CJ-OPT-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Java **9+** method returns the original `Optional` if present, **or lazily evaluates a fallback `Supplier<Optional<T>>`** if empty (chaining fallback lookups)?',
    hint: 'Unlike `orElseGet()` (which returns `T`), this method returns **`Optional<T>`**!',
    mentalModel:
      '**`Optional.or(Supplier<Optional<T>>)`** (added in Java 9!) lets you chain fallback `Optional` lookups cleanly: `findInCache(id).or(() -> findInDb(id)).or(() -> findInArchive(id))` — stopping at the very first hit without nesting!',
    answerMarkdown: '**`Optional.or(Supplier<? extends Optional<? extends T>>)`** (Java 9+) returns another `Optional<T>` lazily for clean fallback chaining.',
    codeSnippet: `Optional<User> user = findInRedis(id)
    .or(() -> findInPostgres(id))  // Only called if Redis missed!
    .or(() -> findInArchive(id));  // Only called if BOTH missed!`,
    options: [
      { id: 'A', text: '`orElse()`' },
      { id: 'B', text: '`orElseGet()`' },
      { id: 'C', text: '`or()`' },
      { id: 'D', text: '`fallback()`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Java 9+ Optional.or()'],
    tags: ['Optional', 'Java9', 'MCQ'],
  }),
  q({
    questionId: 'CJ-OPT-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the output of:\n`Optional.of(10).filter(n -> n > 20).map(n -> n * 2).orElse(-1);`?',
    hint: 'Trace `filter()` when the predicate returns **`false`**!',
    mentalModel:
      '`Optional.of(10)` passes `10` to `filter(n -> n > 20)` → **`false`** → turns into **`Optional.empty()`**! Because it’s now empty, `map(n -> n * 2)` is **skipped completely**, and `orElse(-1)` returns **`-1`**!',
    answerMarkdown: '**`-1`** — failing `filter()` converts `Optional[10]` to `Optional.empty()`, skipping `map()` and triggering `orElse(-1)`.',
    codeSnippet: `int res = Optional.of(10)
    .filter(n -> n > 20) // false -> Optional.empty()
    .map(n -> n * 2)     // skipped!
    .orElse(-1);         // -1`,
    options: [
      { id: 'A', text: '`20`' },
      { id: 'B', text: '`10`' },
      { id: 'C', text: '`-1`' },
      { id: 'D', text: 'Throws `NoSuchElementException`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Traces Optional.filter() returning empty'],
    tags: ['Optional', 'MCQ'],
  }),
];
