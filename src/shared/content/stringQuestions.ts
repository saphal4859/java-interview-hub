import type { Question } from '../types.js';

const TS = '2026-12-29T05:45:00.000Z';
const BATCH = 'CJ-STR-24';
const CONCEPT = 'core-java.java-fundamentals.string-stringbuilder-and-stringbuffer';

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
    tags: ['String'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const STRING_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-STR-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a `String` in Java? Why is `String` immutable?',
    hint: 'Define `String` as a `final` immutable object backed by `byte[]` (Java 9+ compact strings), then give the 4 real engineering reasons for immutability.',
    mentalModel:
      'If an interviewer asks me this, I’d start by saying that a `String` in Java is not a primitive — it’s a `final` class representing an immutable sequence of characters, backed by a `private final byte[]` since Java 9’s compact strings optimization. Once a `String` object is created on the Heap, its contents can never be altered; any method like `toUpperCase()` or `concat()` simply returns a brand-new `String`. Java deliberately made `String` immutable for four big reasons: so literals can safely share memory in the String Pool, so `hashCode()` can be computed once and cached (making `String` fast and reliable as a `HashMap` key), so strings are automatically thread-safe without locks, and for security — things like file paths, JDBC URLs, and class names can’t be changed behind the JVM’s back after validation.',
    answerMarkdown: [
      '- **Under the hood:** `public final class String` stores its characters in a `private final byte[] value` (Java 9+ stores Latin-1 text using 1 byte per character instead of 2 bytes, cutting Heap memory roughly in half for typical English/JSON strings).',
      '- **Why `final` class?** So nobody can subclass `String` and override methods to fake mutability.',
      '- **4 core benefits of immutability:**',
      '  1. **String Constant Pool (memory savings):** Multiple variables pointing to `"ACTIVE"` share one object safely.',
      '  2. **Cached `hashCode()`:** `HashMap` looks up `String` keys constantly without recalculating the hash.',
      '  3. **Thread safety:** Two threads can read the same `String` concurrently with zero synchronization.',
      '  4. **Security:** Once you validate a DB URL, file path, or auth token, no caller can silently mutate those characters afterward.',
    ].join('\n'),
    codeSnippet: `// WITHOUT immutability (hypothetical risk with shared strings):
// If userA and userB both shared "READ_ONLY", userA mutating it would corrupt userB!

// WITH Java's immutable String:
String roleA = "READ_ONLY";
String roleB = roleA;
roleA = roleA.replace("READ_ONLY", "ADMIN"); // creates a NEW String object

System.out.println(roleA); // ADMIN
System.out.println(roleB); // READ_ONLY — completely safe & unaffected`,
    followUps: [
      {
        q: 'Can reflection break `String` immutability?',
        a: 'Historically you could poke into `value` via `setAccessible(true)`, though modern JDKs (Java 17+) strongly encapsulate `java.base` modules and block illegal reflective access by default (`InaccessibleObjectException`).',
      },
    ],
    rubric: ['Notes String is a final immutable class backed by byte[]', 'Explains String Pool, cached hashCode, thread safety, and security'],
    tags: ['String', 'Immutability', 'JVM'],
  }),
  q({
    questionId: 'CJ-STR-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `String`, `StringBuilder`, and `StringBuffer`?',
    hint: 'Compare mutability, thread safety, performance, and exact real-world use case for each.',
    mentalModel:
      'I explain these three by focusing on two questions: *does the text change repeatedly*, and *do multiple threads mutate the same instance*? If the text is fixed or just assigned/passed around, I always use `String` because it’s immutable, pooled, and safe to share. If I’m building or modifying text inside a single method or thread — like assembling a JSON payload, SQL filter, or invoice body in a loop — I use `StringBuilder` because it mutates an internal buffer in place with zero locking overhead. And `StringBuffer` is essentially the older, thread-safe twin of `StringBuilder` with `synchronized` on its methods — I’d only pick it when multiple threads genuinely share and mutate the exact same buffer object, which is actually rare in modern backend code.',
    answerMarkdown: [
      '| Aspect | `String` | `StringBuilder` | `StringBuffer` |',
      '| :--- | :--- | :--- | :--- |',
      '| Mutability | **Immutable** | **Mutable** | **Mutable** |',
      '| Thread-safe? | Yes (immutable) | **No** | **Yes** (`synchronized`) |',
      '| Memory / Pool | Uses **String Pool** | Heap only | Heap only |',
      '| Loop concat speed | Very slow (`O(n²)`) | **Fastest** (`O(n)`) | Slightly slower (lock overhead) |',
      '| Introduced | Java 1.0 | Java 1.5 | Java 1.0 |',
      '| Best use case | Constants, keys, DTO fields, API text | Building text in 1 thread/method | Shared buffer mutated by multiple threads |',
    ].join('\n'),
    codeSnippet: `// WITHOUT StringBuilder (bad: creates thousands of throwaway String copies):
String csv = "";
for (String item : items) {
    csv = csv + item + ",";
}

// WITH StringBuilder (good: appends into ONE resizable buffer):
StringBuilder sb = new StringBuilder(items.size() * 16);
for (String item : items) {
    sb.append(item).append(',');
}
String result = sb.toString();`,
    rubric: ['Compares mutability, thread safety, and performance', 'Gives a realistic use case for each class'],
    tags: ['String', 'StringBuilder', 'StringBuffer'],
  }),
  q({
    questionId: 'CJ-STR-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the String Constant Pool (SCP) in Java? Why is it used?',
    hint: 'Explain that SCP is a special deduplication area inside the Heap (since Java 7) enabled by immutability.',
    mentalModel:
      'The String Constant Pool is a special lookup area inside Heap memory where the JVM stores unique string literals so it doesn’t allocate duplicate copies of the same text over and over. Think about a Spring Boot app processing millions of JSON responses containing words like `"CREATED"`, `"SUCCESS"`, or `"USD"` — without the pool, every single occurrence would waste fresh Heap memory. With the pool, when the JVM sees `"SUCCESS"` again, it just returns the reference to the existing pooled object. And note a key JVM detail interviewers like checking: before Java 7 the pool lived in PermGen (which could overflow easily), whereas from Java 7 onward it lives directly on the **Heap**, so unused interned strings can actually be garbage-collected.',
    answerMarkdown: [
      '- **What it is:** An internal hash-table-like cache managed by the JVM inside **Heap memory** (moved out of PermGen in Java 7).',
      '- **How it works:** When a class loads or a literal like `"Java"` is used, the JVM checks the SCP first. If `"Java"` is already there, it reuses that exact reference; otherwise it creates it once in the pool.',
      '- **Why it’s safe:** Pooling *only* works because `String` is immutable — sharing a mutable object silently would be catastrophic.',
      '- **GC benefit:** Because it’s on the Heap, eligible unreferenced strings in the pool can be reclaimed during Garbage Collection.',
    ].join('\n'),
    codeSnippet: `// All three variables point to the ONE pooled "PENDING" object in SCP!
String s1 = "PENDING";
String s2 = "PENDING";
String s3 = "PEND" + "ING"; // Compile-time constant folding -> also points to SCP!

System.out.println(s1 == s2); // true (exact same object in String Pool)
System.out.println(s1 == s3); // true (javac folded literals before runtime!)

// Contrast with runtime concatenation (NOT folded -> new Heap object!):
String prefix = "PEND";
String s4 = prefix + "ING";
System.out.println(s1 == s4);      // false (different Heap object!)
System.out.println(s1.equals(s4)); // true  (same character content!)`,
    rubric: ['Explains deduplication & memory savings', 'States SCP lives in Heap since Java 7', 'Links pooling to immutability'],
    tags: ['String', 'SCP', 'JVM'],
  }),
  q({
    questionId: 'CJ-STR-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between creating a `String` using a string literal and using the `new` keyword?',
    hint: 'Trace Heap vs SCP object creation and why `new String("Java")` is almost always discouraged.',
    mentalModel:
      'When I write a literal like `String s1 = "Java";`, the JVM checks the String Constant Pool first: if `"Java"` already exists, zero new objects are created and `s1` reuses the existing reference; if not, it creates one object in the pool. When I write `String s2 = new String("Java");`, the `new` keyword *forces* the JVM to allocate a brand-new `String` object on the regular Heap **outside** the pool — even if `"Java"` is already in the pool! (And if `"Java"` wasn’t in the pool yet, a second object is also placed in the pool, so up to 2 objects get created.) In production Java I almost never use `new String("...")` unless I explicitly need a distinct copy of a small slice from a huge character array.',
    answerMarkdown: [
      '| Creation Style | Objects Created (first time) | Objects Created (if already pooled) | Reference Location |',
      '| :--- | :--- | :--- | :--- |',
      '| `String s = "Java";` | **1** (in SCP) | **0** (reuses SCP) | String Constant Pool |',
      '| `String s = new String("Java");` | **2** (1 in SCP + 1 on Heap) | **1** (new Heap copy) | Non-pooled Heap |',
    ].join('\n'),
    codeSnippet: `// 1. String literal: reuses the String Constant Pool (0 extra objects on repeat!)
String a = "Java";
String b = "Java";
System.out.println("a == b: " + (a == b)); // true (both point to SAME SCP object)

// 2. new String(...): FORCES a brand-new Heap object outside the pool!
String c = new String("Java");
System.out.println("a == c: " + (a == c));         // false (SCP vs regular Heap)
System.out.println("a.equals(c): " + a.equals(c)); // true  (same characters!)`,
    rubric: ['Explains 0/1 vs 1/2 object creation', 'Clearly prefers literals over new String()'],
    tags: ['String', 'SCP', 'Memory'],
  }),
  q({
    questionId: 'CJ-STR-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the difference between `==` and `.equals()` when comparing `String`s in Java?',
    hint: 'Reference equality (memory address) vs content equality (characters) — plus mention null-safety!',
    mentalModel:
      'I put it simply: `==` compares **references** — it asks "do these two variables point to the exact same object in memory?" `.equals()` compares **content** — `String` overrides `Object.equals()` to check whether the actual character sequences match. Two strings loaded from a database, HTTP request, or `new String()` will have identical text but different addresses, so using `==` causes silent production bugs. And in real code I always write `"PAID".equals(status)` instead of `status.equals("PAID")` so a `null` status returns `false` instead of throwing a `NullPointerException`.',
    answerMarkdown:
      'Always use **`.equals()`** (or `Objects.equals(a, b)`) for string value comparisons in Java. Reserve `==` only for `null` checks or intentional identity comparisons.',
    codeSnippet: `String status = new String("PAID"); // Simulates String from DB or HTTP request
String nullStatus = null;

// WITHOUT proper check (buggy + NPE risk):
System.out.println(status == "PAID");  // false! (different memory addresses)
// nullStatus.equals("PAID");          // Throws NullPointerException!

// WITH constant-first .equals() (accurate AND null-safe!):
System.out.println("PAID".equals(status));     // true
System.out.println("PAID".equals(nullStatus)); // false (no NPE!)`,
    options: [
      { id: 'A', text: '== compares characters; .equals() compares memory addresses' },
      { id: 'B', text: '== compares memory references; .equals() compares character content' },
      { id: 'C', text: 'They behave identically for all Strings in Java' },
      { id: 'D', text: '.equals() only works on Strings created with new' },
    ],
    correctAnswers: ['B'],
    rubric: ['Reference vs content comparison', 'Mentions constant-first null-safe pattern'],
    tags: ['String', 'Comparison', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-STR-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `equals()` and `equalsIgnoreCase()`?',
    hint: 'Mention case sensitivity AND the locale edge case for internationalization (e.g., Turkish `i`/`I`).',
    mentalModel:
      'Both compare the character content of two strings rather than their memory addresses. `equals()` is **case-sensitive**, so `"Java".equals("java")` returns `false` — which is what you want for passwords, tokens, or exact IDs. `equalsIgnoreCase()` ignores upper/lower case differences, so `"Java".equalsIgnoreCase("java")` returns `true` — handy for user-entered emails, coupon codes, or HTTP header names. One subtle production caveat I like mentioning: for strict locale-independent case folding across all languages (like Turkish dotted/dotless `I`), normalizing with `toLowerCase(Locale.ROOT)` is even safer.',
    answerMarkdown: [
      '- **`equals(Object)`:** Exact character match, case-sensitive; accepts any `Object` safely (returns `false` for `null` or non-String).',
      '- **`equalsIgnoreCase(String)`:** Ignores case differences; returns `false` if argument is `null`.',
      '- **Real backend examples:**',
      '  - `equals()` → API keys, hashed secrets, exact SKU codes.',
      '  - `equalsIgnoreCase()` → `"bearer".equalsIgnoreCase(prefix)`, email checks, enum/CSV header matching.',
    ].join('\n'),
    codeSnippet: `String header = "BEARER";

System.out.println("Bearer".equals(header));           // false (case differs)
System.out.println("Bearer".equalsIgnoreCase(header)); // true  (case ignored)
System.out.println("Bearer".equalsIgnoreCase(null));   // false (null-safe!)

// Locale-independent check for tricky characters (e.g., Turkish 'i' / 'I'):
boolean matches = header.toLowerCase(Locale.ROOT).equals("bearer");
System.out.println("Locale.ROOT match: " + matches);   // true`,
    rubric: ['Case-sensitive vs case-insensitive', 'Gives real backend examples & optional Locale.ROOT nuance'],
    tags: ['String', 'Comparison'],
  }),
  q({
    questionId: 'CJ-STR-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you concatenate two `String`s using the `+` operator? Does it create a new object?',
    hint: 'Distinguish **compile-time constants** vs **runtime variables**, and mention Java 8 (`StringBuilder`) vs Java 9+ (`StringConcatFactory`).',
    mentalModel:
      'It depends on whether the values are known at compile time or only at runtime. If both sides are compile-time constants — like `"Hello " + "World"` — `javac` folds them directly into a single pooled literal `"Hello World"` before the program even runs, so no extra object is created at runtime. If at least one side is a runtime variable — like `greeting + userName` — Java creates a **new `String` object** on the Heap at runtime. Under the hood, Java 8 rewrote that expression into `new StringBuilder().append(...).toString()`, while Java 9+ uses `invokedynamic` with `StringConcatFactory`, which is even faster for single-expression concatenations. Either way, putting `+` inside a **loop** still allocates a new `String` on every iteration and turns into `O(n²)` work — that’s when you must use `StringBuilder`.',
    answerMarkdown: [
      '- **Case 1 — Compile-time constants (`"a" + "b"`):** Folded by `javac` into `"ab"` inside SCP. Zero runtime overhead.',
      '- **Case 2 — Runtime variables (`a + b`):** Creates a **new Heap `String` object**.',
      '  - Java 8: `new StringBuilder().append(a).append(b).toString()`.',
      '  - Java 9+: `invokedynamic` → `StringConcatFactory.makeConcatWithConstants(...)` (allocates exact final byte[] without intermediate `StringBuilder`).',
      '- **Loop trap:** Inside a `for` loop, each iteration copies everything accumulated so far into a bigger new `String` (`1 + 2 + 3 + ... + n = O(n²)`).',
    ].join('\n'),
    codeSnippet: `// 1. Compile-time constant folding -> 1 object in String Constant Pool
String s1 = "Spring" + "Boot";
String s2 = "SpringBoot";
System.out.println("s1 == s2: " + (s1 == s2)); // true

// 2. Runtime concatenation -> creates a NEW Heap String!
//    Java 8: uses StringBuilder under the hood
//    Java 9+: uses invokedynamic StringConcatFactory (faster!)
String part = "Spring";
String s3 = part + "Boot";
System.out.println("s2 == s3: " + (s2 == s3)); // false (new Heap object!)

// 3. final variable IS a compile-time constant -> folded again!
final String finalPart = "Spring";
String s4 = finalPart + "Boot";
System.out.println("s2 == s4: " + (s2 == s4)); // true!`,
    rubric: ['Distinguishes compile-time constant folding vs runtime concat', 'Mentions Java 8 StringBuilder vs Java 9+ StringConcatFactory', 'Explains loop O(n²) trap'],
    tags: ['String', 'Compiler', 'Performance'],
  }),
  q({
    questionId: 'CJ-STR-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is `String` immutable in Java? What are its advantages?',
    hint: 'Tie every advantage to a concrete Java feature (SCP, HashMap, concurrency, security, classloading).',
    mentalModel:
      'Whenever I’m asked to explain the *advantages* of `String` immutability, I walk through five concrete problems it solves in Java: first, **memory efficiency** via the String Constant Pool — sharing literals is only safe if nobody can alter them; second, **fast `HashMap` performance**, because `String` caches its `hashCode()` lazily on first call and never has to recompute it or worry about a key jumping buckets; third, **built-in thread safety**, so strings can pass freely across threads without locks; fourth, **security**, protecting validated file paths, DB URLs, and network hosts from tampering; and fifth, **reliable classloading**, since JVM class names are strings.',
    answerMarkdown: [
      '- **Memory savings (String Pool):** Safe deduplication of repeated literals.',
      '- **HashMap speed & safety:** Cached `hashCode()` + keys can never mutate into the wrong bucket.',
      '- **Zero-cost thread safety:** Immutable state needs no `synchronized` or `volatile`.',
      '- **Security:** Validated paths, URLs, and SQL table names cannot change after checks pass.',
      '- **ClassLoader safety:** Ensures `java.lang.String` stays the class you think it is when loading classes by name.',
      '',
      '**Only trade-off:** Repeated edits in loops allocate garbage — which is exactly why Java gives us `StringBuilder`.',
    ].join('\n'),
    codeSnippet: `// WITH immutable String as HashMap key (safe & fast with cached hashCode!):
Map<String, Integer> counts = new HashMap<>();
String key = "order_paid";
counts.put(key, 1);

// Calling toUpperCase() creates a NEW String — original key stays untouched!
String upper = key.toUpperCase();
System.out.println("original key: " + key);                  // order_paid
System.out.println("new string:   " + upper);                // ORDER_PAID
System.out.println("lookup works: " + counts.get("order_paid")); // 1 (never lost!)`,
    rubric: ['Lists SCP, cached hashCode/HashMap, thread safety, security', 'Mentions repeated-mutation trade-off'],
    tags: ['String', 'Immutability'],
  }),
  q({
    questionId: 'CJ-STR-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `StringBuilder` and `StringBuffer`? Which one is thread-safe?',
    hint: 'Both share `AbstractStringBuilder`; the difference is `synchronized` on `StringBuffer`.',
    mentalModel:
      'Both `StringBuilder` and `StringBuffer` actually extend the same internal base class (`AbstractStringBuilder`) and provide the exact same API (`append`, `insert`, `delete`, `reverse`). The only real difference is that **`StringBuffer` is thread-safe** because every public mutating method is marked `synchronized` — whereas `StringBuilder` skips locking for maximum single-threaded speed. Since 99% of string building happens inside a local method variable (which only one thread can see anyway), `StringBuilder` is the default choice in modern Java.',
    answerMarkdown: [
      '| Aspect | `StringBuilder` | `StringBuffer` |',
      '| :--- | :--- | :--- |',
      '| Thread-safe? | **No** | **Yes** (`synchronized` methods) |',
      '| Performance | **Faster** (no lock acquire/release) | Slightly slower (lock overhead) |',
      '| API | Identical (`append`, `insert`, `replace`, `reverse`) | Identical |',
      '| Since | Java 1.5 | Java 1.0 |',
      '',
      '**Important subtlety:** Even with `StringBuffer`, two separate calls like `if (sb.length() < 10) sb.append(x);` are **not** atomic together — you’d still need external synchronization for compound check-then-act logic!',
    ].join('\n'),
    codeSnippet: `// WITHOUT unnecessary locking (typical local method variable — 1 thread only):
// StringBuffer acquires/releases monitor lock on EVERY append!

// WITH StringBuilder (clean, fast default inside methods):
StringBuilder log = new StringBuilder(64);
log.append("user=").append(42)
   .append(" action=").append("LOGIN")
   .append(" ok=").append(true);
System.out.println(log.toString()); // user=42 action=LOGIN ok=true

// Subtlety: even with StringBuffer, compound check-then-act is NOT atomic!
// if (buf.length() < 10) buf.append("x"); // Needs external synchronized(buf)!`,
    rubric: ['Identifies StringBuffer as thread-safe (synchronized)', 'Explains why StringBuilder is faster and default'],
    tags: ['StringBuilder', 'StringBuffer', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-STR-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `StringBuilder` and `String` when modifying or concatenating text repeatedly?',
    hint: 'Contrast `O(n²)` copying + GC churn vs `O(n)` amortized in-place buffer appends.',
    mentalModel:
      'Because `String` is immutable, every time you append to it in a loop Java has to allocate a brand-new, slightly larger array and copy *all* previous characters over again — turning `N` appends into roughly `N² / 2` character copies and flooding the Garbage Collector with dead objects. `StringBuilder` avoids all of that by keeping a single mutable buffer with extra headroom and appending straight into the end, only doubling the array occasionally when it fills up. That turns `O(n²)` total work into amortized `O(n)` — which for 10,000+ iterations can easily be tens or hundreds of times faster.',
    answerMarkdown: [
      '- **`String` loop (`s += x`):** Copies `1 + 2 + 3 + ... + n` characters → **`O(n²)` time**, huge temporary Heap allocations & GC pauses.',
      '- **`StringBuilder` loop (`sb.append(x)`):** Writes straight into one resizable array → **amortized `O(n)` time**, minimal GC pressure.',
      '- **Pro tip:** If you roughly know the final length, pass it upfront (`new StringBuilder(1024)`) to avoid even the occasional resize copies!',
    ].join('\n'),
    codeSnippet: `// WITHOUT StringBuilder: ~50,000+ intermediate copies for 10,000 appends
String s = "";
for (int i = 0; i < 10_000; i++) s += i + ",";

// WITH StringBuilder: amortized O(n), single buffer (~60KB pre-sized)
StringBuilder sb = new StringBuilder(60_000);
for (int i = 0; i < 10_000; i++) sb.append(i).append(',');
String out = sb.toString();`,
    rubric: ['Explains O(n²) vs amortized O(n)', 'Mentions GC pressure & pre-sizing optimization'],
    tags: ['String', 'StringBuilder', 'Performance'],
  }),
  q({
    questionId: 'CJ-STR-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `intern()` method in Java `String`s?',
    hint: 'Explain lookup-or-insert in the SCP, reference equality benefit, and when NOT to abuse it.',
    mentalModel:
      '`intern()` asks the JVM to look up a string’s exact text inside the String Constant Pool: if an equal string is already there, it returns the canonical pooled reference; if not, it adds the string to the pool and returns that reference. It’s useful when you read massive volumes of repetitive dynamic strings from JSON, CSVs, or databases (like country codes or status values) and want to deduplicate Heap memory — and once two strings are interned, `==` becomes `true` for equal content. Just don’t call `intern()` blindly on completely unique data like UUIDs or user comments, because that bloats the pool’s internal hash table and slows down lookups.',
    answerMarkdown: [
      '- **Behavior:** Returns the single canonical SCP reference for that character sequence.',
      '- **Java 7+ memory note:** When you intern a Heap string not yet in the pool, the JVM stores a **reference** to it in the SCP instead of copying the entire character array.',
      '- **Good fit:** High-repetition, low-cardinality dynamic values (currency codes, tenant IDs, status tags).',
      '- **Bad fit:** High-cardinality unique values (UUIDs, timestamps, request bodies) — causes SCP table pressure.',
    ].join('\n'),
    codeSnippet: `// WITHOUT intern(): 100,000 deserialized "US" Strings = 100,000 separate Heap objects!
String raw1 = new String("US");
String raw2 = new String("US");
System.out.println("raw1 == raw2: " + (raw1 == raw2)); // false (duplicate memory!)

// WITH intern(): collapses all equal Strings to ONE canonical SCP reference!
String p1 = raw1.intern();
String p2 = raw2.intern();
System.out.println("p1 == p2:   " + (p1 == p2));   // true (1 shared object!)
System.out.println("p1 == \\"US\\": " + (p1 == "US")); // true (exact literal match!)`,
    rubric: ['Explains return-existing-or-add to SCP', 'Mentions memory dedup use case AND high-cardinality caution'],
    tags: ['String', 'SCP', 'Memory'],
  }),
  q({
    questionId: 'CJ-STR-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `substring()`, `charAt()`, and `toCharArray()`?',
    hint: 'Compare return type, memory allocation, and bounds exceptions.',
    mentalModel:
      'All three inspect parts of a `String`, just at different granularities: `charAt(i)` gives you one single `char` right out of the string with zero extra allocation; `substring(start, end)` slices out a smaller `String` (start inclusive, end exclusive) as a **new `String` copy** since Java 7 update 6; and `toCharArray()` copies the entire text into a brand-new **mutable `char[]`**, which is great when you want to run two-pointer loops or modify characters without repeatedly calling `charAt()`.',
    answerMarkdown: [
      '| Method | Returns | Allocates? | Common use |',
      '| :--- | :--- | :--- | :--- |',
      '| `charAt(int i)` | Single `char` | No | Fast single-char check (`s.charAt(0)`) |',
      '| `substring(int start, int end)` | New `String` (`[start, end)`) | **Yes** (copies slice in Java 7u6+) | Extracting tokens, prefixes, IDs |',
      '| `toCharArray()` | New mutable `char[]` | **Yes** (copies full text) | Sorting/swapping chars in DSA problems |',
      '',
      '**Why Java changed `substring()` in Java 7u6:** Previously `substring()` shared the original `char[]`, which caused sneaky memory leaks when keeping a 5-char token pinned a 10MB JSON string in memory!',
    ].join('\n'),
    codeSnippet: `String s = "SpringBoot";

// 1. charAt(i): single char, ZERO allocation
char first = s.charAt(0);          // 'S'

// 2. substring(start, end): new String copy [start inclusive, end exclusive)
String part = s.substring(0, 6);   // "Spring" (indices 0,1,2,3,4,5)

// 3. toCharArray(): brand-new MUTABLE char[] copy
char[] chars = s.toCharArray();
chars[0] = 's';                    // Safe! Mutates copy, NOT original String!

System.out.println(first + " | " + part + " | " + new String(chars));
// Output: S | Spring | springBoot`,
    rubric: ['Covers return types and allocation', 'Notes substring end index is exclusive'],
    tags: ['String', 'API'],
  }),
  q({
    questionId: 'CJ-STR-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `StringBuilder` capacity work? What happens when its capacity is exceeded?',
    hint: 'Default capacity `16`, growth formula `(oldCapacity * 2) + 2` (or `newLength` if larger), and `ensureCapacity()`.',
    mentalModel:
      'A `new StringBuilder()` starts with an internal buffer capacity of **16 characters** (and `new StringBuilder("Hi")` starts with `16 + length`, so `18`). As you append, it just fills that buffer until it runs out of room. When an append would exceed the current capacity, `StringBuilder` automatically allocates a bigger array using the growth formula **`(oldCapacity * 2) + 2`**, copies the existing characters over, and keeps going (or jumps straight to the exact needed size if your single append is even larger). If you already know you’re building a 4KB response, passing `new StringBuilder(4096)` avoids all those intermediate resize copies.',
    answerMarkdown: [
      '- **`new StringBuilder()`:** capacity = `16`.',
      '- **`new StringBuilder("Hello")`:** capacity = `16 + 5 = 21`.',
      '- **Overflow formula:** `max((oldCapacity * 2) + 2, requiredMinimumLength)`.',
      '  - E.g., `16 → 34 → 70 → 142 → ...`',
      '- **Cost of resizing:** Allocates a new `byte[]` and copies existing characters via `Arrays.copyOf()`.',
      '- **`length()` vs `capacity()`:** `length()` is how many characters are currently stored; `capacity()` is how much room exists before the next resize.',
    ].join('\n'),
    codeSnippet: `// WITHOUT pre-sizing (resizes 16 -> 34 -> 70 -> 142 -> ...):
StringBuilder sb1 = new StringBuilder();
System.out.println(sb1.capacity()); // 16
sb1.append("12345678901234567");    // 17 chars -> triggers resize!
System.out.println(sb1.capacity()); // (16 * 2) + 2 = 34

// WITH pre-sizing (0 resizes!):
StringBuilder sb2 = new StringBuilder(1024);`,
    rubric: ['States default capacity 16', 'States growth formula (old * 2) + 2', 'Notes length vs capacity & pre-sizing'],
    tags: ['StringBuilder', 'Internals', 'Memory'],
  }),
  q({
    questionId: 'CJ-STR-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question:
      'String comparison scenario: `String a = "Java"; String b = "Java"; String c = new String("Java");` — what do `(a == b)`, `(a == c)`, and `(a.equals(c))` print?',
    hint: '`a` and `b` share the String Pool entry; `c` is forced onto the regular Heap; `.equals()` compares characters.',
    mentalModel:
      'It prints **`true false true`**. Both `a` and `b` are literals, so the JVM points them to the exact same `"Java"` object in the String Constant Pool — making `a == b` `true`. `c` used `new String("Java")`, which forces a separate Heap object outside the pool, so `a == c` is `false`. Finally, `a.equals(c)` compares the actual characters `"Java"` vs `"Java"`, so it returns `true`.',
    answerMarkdown: 'That’s the classic demonstration of why you always compare string content with **`.equals()`**, never `==`.',
    codeSnippet: `String a = "Java";
String b = "Java";
String c = new String("Java");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c)); // true false true`,
    options: [
      { id: 'A', text: 'true true true' },
      { id: 'B', text: 'true false true' },
      { id: 'C', text: 'false false true' },
      { id: 'D', text: 'true false false' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers true false true with SCP vs Heap explanation'],
    tags: ['String', 'Scenario', 'Comparison'],
  }),
  q({
    questionId: 'CJ-STR-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question:
      'Immutability scenario: `String name = "Java"; name.concat(" Programming");` — what is `name` afterward?',
    hint: '`concat()` creates and returns a new `String`; ignoring the return value discards it!',
    mentalModel:
      '`name` is still **`"Java"`**. Because `String` is immutable, `name.concat(" Programming")` does **not** alter the `"Java"` object — it allocates a brand-new `"Java Programming"` string and returns it. Since you didn’t assign that return value back to `name`, the new string is simply discarded and becomes eligible for GC, while `name` keeps pointing to `"Java"`.',
    answerMarkdown: 'To keep the result, you must capture it: `name = name.concat(" Programming");`.',
    codeSnippet: `// WITHOUT capturing return value (bug!):
String name = "Java";
name.concat(" Programming");
System.out.println(name); // Still: Java

// WITH capturing return value (fix):
name = name.concat(" Programming");
System.out.println(name); // Java Programming`,
    options: [
      { id: 'A', text: '"Java Programming"' },
      { id: 'B', text: '"Java"' },
      { id: 'C', text: '" Programming"' },
      { id: 'D', text: 'Compilation error' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers "Java"', 'Explains immutability + ignored return value'],
    tags: ['String', 'Scenario', 'Immutability'],
  }),
  q({
    questionId: 'CJ-STR-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Performance scenario: You concatenate 10,000 `String`s inside a loop. Which do you choose: `String`, `StringBuilder`, or `StringBuffer`?',
    hint: 'Pick `StringBuilder` (pre-sized if possible), and explain why both `String` and `StringBuffer` lose here.',
    mentalModel:
      'I’d immediately choose **`StringBuilder`** — and if I know roughly how big the final output will be, I’d pass an initial capacity to avoid resizes. I’d avoid `String` because concatenating inside a loop creates `O(n²)` copying and massive Garbage Collection churn. And I’d skip `StringBuffer` too because a loop buffer is almost always a local variable owned by one thread, so `synchronized` locks on every single append just waste CPU cycles.',
    answerMarkdown: [
      '- **`String`:** ❌ `O(n²)` copying + thousands of dead Heap strings.',
      '- **`StringBuffer`:** ⚠️ Works, but pays unnecessary lock acquire/release 10,000 times inside a local thread.',
      '- **`StringBuilder`:** ✅ Amortized `O(n)` with zero lock overhead. *(And if joining with a delimiter like `","`, `String.join()` or `Collectors.joining(",")` uses `StringBuilder`/`StringJoiner` under the hood cleanly!)*',
    ].join('\n'),
    codeSnippet: `// Best for delimiter-separated joins in Java 8+:
String joined = String.join(",", items);

// Best for custom formatting in a loop:
StringBuilder sb = new StringBuilder(items.size() * 12);
for (String s : items) sb.append(s).append('\n');`,
    rubric: ['Picks StringBuilder', 'Explains why String (O(n²)) and StringBuffer (unneeded locks) lose'],
    tags: ['String', 'Scenario', 'Performance'],
  }),
  q({
    questionId: 'CJ-STR-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Thread-safety scenario: Multiple threads update the same text object concurrently. Would you choose `StringBuilder` or `StringBuffer`? Why?',
    hint: 'Pick `StringBuffer` over `StringBuilder` — and bonus: note the compound-operation & architectural caveat!',
    mentalModel:
      'Between the two, I’d choose **`StringBuffer`** because its methods are `synchronized`, so individual appends won’t interleave and corrupt the internal buffer array or throw `ArrayIndexOutOfBoundsException` like `StringBuilder` can under concurrent writes. That said, as a senior engineering note, I’d also point out two things: first, *multiple consecutive calls* (like checking `length()` then calling `append()`) still need an explicit lock around both lines; and second, in most backend designs it’s even cleaner to let each thread build its own local `StringBuilder` and merge or log at the end to avoid contention altogether.',
    answerMarkdown: [
      '- **`StringBuilder` risk:** Two threads modifying the internal `byte[]` and `count` simultaneously cause **lost characters, garbled output, or `ArrayIndexOutOfBoundsException`** during resize.',
      '- **`StringBuffer` fix:** Every `append()` acquires the object’s monitor lock, keeping individual mutations safe.',
      '- **Real-world note:** Shared mutable buffers bottleneck under high concurrency — prefer thread-local `StringBuilder`s (or `ConcurrentLinkedQueue<String>` merged later) when throughput matters.',
    ].join('\n'),
    codeSnippet: `// WITHOUT sync (unsafe across threads — race on count & internal array!):
// StringBuilder shared = new StringBuilder();

// WITH StringBuffer (thread-safe per method call):
StringBuffer shared = new StringBuffer();
// Thread 1 & Thread 2 can safely call shared.append("line\n");`,
    rubric: ['Picks StringBuffer', 'Explains StringBuilder race condition', 'Notes compound ops / thread-local alternative'],
    tags: ['StringBuffer', 'Scenario', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-STR-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Password security scenario: For handling user passwords in a login flow, would you use `String` or `char[]`? Explain why.',
    hint: 'Talk about Heap lifetime, GC uncertainty, SCP persistence, and `Arrays.fill(pwd, \'\\0\')`.',
    mentalModel:
      'I’d prefer **`char[]`** over `String` for handling raw passwords in memory. Because `String` is immutable, once a password is stored in a `String` you have **no way to wipe it** — it sits in Heap memory (or even worse, the String Pool if ever interned) until Garbage Collection eventually overwrites it, meaning a memory dump or heap snapshot could expose plain-text passwords. With a mutable `char[]`, I can hash the password with BCrypt/Argon2 and immediately zero out the array with `Arrays.fill(password, \'\\0\')` in a `finally` block. Also, `String` accidentally gets logged much more easily if someone calls `toString()` on a DTO.',
    answerMarkdown: [
      '- **Why `String` is risky for raw passwords:**',
      '  1. Cannot be wiped explicitly — lingers in RAM until GC runs.',
      '  2. Risks landing in Heap dumps, logs, or stack traces.',
      '- **Why `char[]` is safer:**',
      '  1. Mutable → overwrite immediately via `Arrays.fill(password, \'\\0\')` after hashing.',
      '  2. Calling `toString()` prints `[C@1a2b3c`, not the actual password text.',
      '- **Honest Spring Boot caveat:** HTTP/JSON request bodies deserialize into `String` briefly by default in Jackson unless custom deserializers are used — so **never log DTOs**, hash immediately with BCrypt/Argon2, and use TLS + short lifetimes.',
    ].join('\n'),
    codeSnippet: `// WITHOUT wiping (password lingers in Heap until GC):
// String rawPwd = ...;

// WITH char[] (wiped immediately after verification/hashing):
char[] rawPwd = getPasswordChars();
try {
    return passwordEncoder.matches(CharBuffer.wrap(rawPwd), user.getPasswordHash());
} finally {
    Arrays.fill(rawPwd, '\\0'); // Immediately scrubbed from memory
}`,
    rubric: ['Prefers char[]', 'Explains String cannot be cleared before GC', 'Mentions Arrays.fill wiping + toString safety'],
    tags: ['String', 'Scenario', 'Security'],
  }),
  q({
    questionId: 'CJ-STR-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question:
      'String pool scenario:\n`String s1 = "Hello"; String s2 = "Hello"; String s3 = new String("Hello"); String s4 = s3.intern();`\nHow many `String` objects are created, and what are `s1 == s2`, `s1 == s3`, `s1 == s4`?',
    hint: 'Track SCP vs Heap carefully: `s1` creates the SCP entry, `s2` reuses it, `s3` forces a new Heap copy, `s4` returns the existing SCP entry.',
    mentalModel:
      'Only **2 objects** are created, and the comparisons print **`true, false, true`**. Step by step: `s1 = "Hello"` creates object #1 in the String Constant Pool. `s2 = "Hello"` finds it already in the pool and reuses it (so `s1 == s2` is `true`). `s3 = new String("Hello")` forces object #2 on the regular Heap outside the pool (so `s1 == s3` is `false`). Finally, `s4 = s3.intern()` looks up `"Hello"` in the pool, finds object #1 already there, and returns that exact reference — making `s1 == s4` `true`!',
    answerMarkdown: [
      '- `s1 = "Hello"` → creates **Object #1** in SCP.',
      '- `s2 = "Hello"` → reuses Object #1 (`s1 == s2` → **`true`**).',
      '- `s3 = new String("Hello")` → creates **Object #2** on regular Heap (`s1 == s3` → **`false`**).',
      '- `s4 = s3.intern()` → returns Object #1 from SCP (`s1 == s4` → **`true`**).',
    ].join('\n'),
    codeSnippet: `String s1 = "Hello";             // Creates Object #1 in String Constant Pool (SCP)
String s2 = "Hello";             // Reuses Object #1 from SCP (0 new objects!)
String s3 = new String("Hello"); // Forces Object #2 on regular Heap (outside SCP)
String s4 = s3.intern();         // Finds Object #1 in SCP and returns it!

System.out.println("s1 == s2: " + (s1 == s2)); // true  (both -> #1)
System.out.println("s1 == s3: " + (s1 == s3)); // false (#1 vs #2)
System.out.println("s1 == s4: " + (s1 == s4)); // true  (both -> #1)
// Total String objects created: 2`,
    options: [
      { id: 'A', text: '1 object; true, true, true' },
      { id: 'B', text: '2 objects; true, false, true' },
      { id: 'C', text: '3 objects; true, false, false' },
      { id: 'D', text: '4 objects; false, false, true' },
    ],
    correctAnswers: ['B'],
    rubric: ['Counts 2 objects correctly', 'Traces true, false, true step by step'],
    tags: ['String', 'Scenario', 'SCP', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-STR-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question:
      'Real-world scenario: Your invoice generator dynamically builds invoice descriptions by appending customer name, items, quantities, and prices. Which class do you choose and why? What if multiple threads shared the same object?',
    hint: 'Use a **local** `StringBuilder` per invoice call — and explain what breaks if stored as a singleton Spring bean field!',
    mentalModel:
      'I’d definitely create a **fresh local `StringBuilder` inside the method** for each invoice — it’s fast, allocates a single buffer with zero locking, and is automatically thread-safe because no other thread can access a method-local variable. The dangerous mistake in Spring Boot is putting `private StringBuilder sb = new StringBuilder();` as a **class field on a singleton `@Service` bean**: if two users generate invoices at the exact same moment, their threads would interleave customer names, items, and prices into each other’s invoices (a serious data leak!) or crash with `ArrayIndexOutOfBoundsException`. If you ever truly *had* to share one buffer across threads, you’d switch to `StringBuffer` plus external locking around the whole invoice build — though keeping it method-local is always the better architecture.',
    answerMarkdown: [
      '- **Choice:** Method-local **`StringBuilder`** (optionally pre-sized, e.g. `new StringBuilder(512)`).',
      '- **Why NOT a shared `StringBuilder` field on a `@Service`:** Spring services are **singletons by default** — two concurrent requests would corrupt each other’s invoices (cross-customer data leak!) and hit race conditions.',
      '- **Even with `StringBuffer`:** Separate `append()` calls for Customer A and Customer B would *still* interleave unless you wrapped the entire invoice generation in `synchronized` — which defeats concurrency! Method-local `StringBuilder` solves it cleanly with zero contention.',
    ].join('\n'),
    codeSnippet: `// WITHOUT thread isolation (DANGEROUS in Spring singleton @Service!):
// private final StringBuilder sb = new StringBuilder(); // leaks Customer A into B!

// WITH method-local StringBuilder (fast AND 100% thread-safe!):
public String buildDescription(Invoice inv) {
    StringBuilder sb = new StringBuilder(256);
    sb.append("Customer: ").append(inv.customerName()).append('\n');
    for (LineItem item : inv.items()) {
        sb.append("- ").append(item.name())
          .append(" x").append(item.qty())
          .append(" = ").append(item.total()).append('\n');
    }
    return sb.toString();
}`,
    rubric: ['Chooses method-local StringBuilder', 'Warns about Spring singleton shared-field data leak', 'Explains why even StringBuffer still interleaves multi-call sequences'],
    tags: ['StringBuilder', 'Scenario', 'Spring', 'Concurrency'],
  }),
  // 4 Bonus high-signal MCQs for sharp recall
  q({
    questionId: 'CJ-STR-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: What does `new StringBuilder("abc").equals(new StringBuilder("abc"))` return?',
    hint: 'Does `StringBuilder` override `Object.equals()`?',
    mentalModel:
      'It returns **`false`**, which catches tons of Java developers off guard! Unlike `String`, **`StringBuilder` and `StringBuffer` do NOT override `Object.equals()`** — so `.equals()` falls back to `==` (reference identity). To compare their text, convert both with `.toString().equals(...)` or use `CharSequence.compare(sb1, sb2) == 0` (Java 11+).',
    answerMarkdown: 'In interviews, remembering that `StringBuilder` inherits `Object.equals()` saves you from subtle bug questions.',
    codeSnippet: `StringBuilder sb1 = new StringBuilder("abc");
StringBuilder sb2 = new StringBuilder("abc");

// TRAP: StringBuilder does NOT override Object.equals() -> compares references!
System.out.println("sb1.equals(sb2): " + sb1.equals(sb2)); // false!

// FIX 1: compare their String text
System.out.println("toString equals: " + sb1.toString().equals(sb2.toString())); // true

// FIX 2 (Java 11+): zero-allocation CharSequence.compare()
System.out.println("CharSequence cmp: " + (CharSequence.compare(sb1, sb2) == 0)); // true`,
    options: [
      { id: 'A', text: 'true — compares characters' },
      { id: 'B', text: 'false — StringBuilder does not override Object.equals()' },
      { id: 'C', text: 'Throws UnsupportedOperationException' },
      { id: 'D', text: 'Compilation error' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows StringBuilder inherits Object.equals()'],
    tags: ['StringBuilder', 'MCQ', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-STR-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: What does this print?\n`String a = "Hello"; String b = "World"; String c = "HelloWorld"; String d = a + b; String e = "Hello" + "World"; System.out.println((c == d) + " " + (c == e));`',
    hint: 'Compare runtime variable `+` (`a + b`) vs compile-time constant folding (`"Hello" + "World"`).',
    mentalModel:
      'It prints **`false true`**. `a + b` combines two non-`final` variables at **runtime**, so the JVM allocates a brand-new `"HelloWorld"` object on the Heap — making `c == d` `false`. Meanwhile `"Hello" + "World"` uses two compile-time literals, so `javac` folds them straight into `"HelloWorld"` in the String Constant Pool — making `c == e` `true`! (Bonus: if `a` and `b` were declared `final String a = "Hello"; final String b = "World";`, `a + b` would also fold at compile time!)',
    answerMarkdown: 'Remember the rule: **compile-time constants fold into SCP; runtime expressions allocate on Heap.**',
    codeSnippet: `String a = "Hello";
String b = "World";
String c = "HelloWorld";       // Stored in SCP

String d = a + b;              // Runtime concat (non-final vars) -> NEW Heap String!
String e = "Hello" + "World";  // Compile-time constant folding -> SCP!

System.out.println("c == d: " + (c == d)); // false
System.out.println("c == e: " + (c == e)); // true
System.out.println("Output: " + (c == d) + " " + (c == e)); // false true`,
    options: [
      { id: 'A', text: 'true true' },
      { id: 'B', text: 'false false' },
      { id: 'C', text: 'false true' },
      { id: 'D', text: 'true false' },
    ],
    correctAnswers: ['C'],
    rubric: ['Distinguishes runtime + vs compile-time folding'],
    tags: ['String', 'SCP', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-STR-023',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'How does `StringBuilder` behave with `null` when you call `new StringBuilder().append((String) null)`?',
    hint: 'Does it throw `NullPointerException`, ignore it, or append the literal word `"null"`?',
    mentalModel:
      'It appends the 4-character text **`"null"`** without throwing any exception! This is a classic real-world bug when building formatted messages or SQL/log lines from nullable DTO fields — always null-check or use `Objects.toString(val, "")` before appending.',
    answerMarkdown: 'Same thing happens with `String` concatenation: `"User: " + null` produces `"User: null"`.',
    codeSnippet: `String city = null;
StringBuilder sb = new StringBuilder("City: ");
sb.append(city); // Does NOT throw NullPointerException — writes literal "null"!
System.out.println(sb.toString()); // City: null

// Clean null-safe fallback before appending:
StringBuilder clean = new StringBuilder("City: ");
clean.append(Objects.toString(city, "Unknown"));
System.out.println(clean.toString()); // City: Unknown`,
    options: [
      { id: 'A', text: 'Throws NullPointerException' },
      { id: 'B', text: 'Appends nothing (empty string)' },
      { id: 'C', text: 'Appends the literal 4-character text "null"' },
      { id: 'D', text: 'Compilation error' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows append(null) writes "null"'],
    tags: ['StringBuilder', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-STR-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Java 11+ check: What is the difference between `isEmpty()` and `isBlank()` on `"   "` (three spaces)?',
    hint: '`isEmpty()` checks `length() == 0`; `isBlank()` checks Unicode whitespace.',
    mentalModel:
      'On `"   "`, **`isEmpty()` returns `false`** (because length is `3`), while **`isBlank()` returns `true`** (because every character is whitespace). In Spring Boot validation and DTO checks, `isBlank()` is almost always what you actually want so users can’t submit `"   "` as a name or coupon code!',
    answerMarkdown: '`isBlank()` was introduced in Java 11 and handles Unicode whitespace better than older `trim().isEmpty()`.',
    codeSnippet: `String empty = "";
String spaces = "   ";

System.out.println("empty.isEmpty():  " + empty.isEmpty());  // true  (length == 0)
System.out.println("empty.isBlank():  " + empty.isBlank());  // true
System.out.println("spaces.isEmpty(): " + spaces.isEmpty()); // false (length == 3!)
System.out.println("spaces.isBlank(): " + spaces.isBlank()); // true  (whitespace only!)`,
    options: [
      { id: 'A', text: 'Both return true' },
      { id: 'B', text: 'Both return false' },
      { id: 'C', text: 'isEmpty() returns false; isBlank() returns true' },
      { id: 'D', text: 'isEmpty() returns true; isBlank() returns false' },
    ],
    correctAnswers: ['C'],
    rubric: ['Separates length==0 vs whitespace-only check'],
    tags: ['String', 'Java11', 'Validation'],
  }),
];
