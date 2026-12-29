import type { Question } from '../types.js';

const TS = '2026-12-29T05:55:00.000Z';
const BATCH = 'CJ-IMM-24';
const CONCEPT = 'core-java.java-fundamentals.immutable-classes';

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
    tags: ['Immutability'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const IMMUTABLE_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-IMM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is an immutable class in Java? Explain with a real-world example.',
    hint: 'An object whose observable state can never change after its constructor finishes.',
    mentalModel:
      'If an interviewer asks me what an immutable class is, I’d explain that it’s a class whose objects can never change their state once constructed. You pass all required values into the constructor, and from that moment on, every field stays fixed for the entire lifetime of the object — if you ever need a "modified" version, you return a brand-new instance instead of changing the existing one. A great real-world backend example is a financial `Transaction` or `Money` object: once a ₹5,000 payment settles, you should never be able to silently edit its amount or timestamp; if there’s a refund, you create a new refund transaction. Built-in Java examples are `String`, `Integer`, `BigDecimal`, `LocalDate`, and `Instant`.',
    answerMarkdown: [
      '- **Core promise:** Same visible state from construction until garbage collection.',
      '- **Built-in Java examples:** `String`, all wrapper classes (`Integer`, `Double`, `Boolean`), `BigDecimal`, `UUID`, and all `java.time` types (`LocalDate`, `Instant`, `Duration`).',
      '- **Changing values ("wither" pattern):** Instead of `money.setAmount(200)`, return a new object like `money.add(other)` — just like `LocalDate.plusDays(1)` returns a new `LocalDate`.',
    ].join('\n'),
    codeSnippet: `// WITHOUT immutability (dangerous: amount changes in place after validation):
MutableMoney price = new MutableMoney(100);
validate(price);
price.setAmount(0); // Silently bypassed validation!

// WITH immutability ("wither" returns a new object):
public final class Money {
    private final BigDecimal amount;
    private final String currency;

    public Money(BigDecimal amount, String currency) {
        this.amount = Objects.requireNonNull(amount);
        this.currency = Objects.requireNonNull(currency);
    }
    public Money add(Money other) {
        return new Money(this.amount.add(other.amount), this.currency);
    }
    public BigDecimal getAmount() { return amount; }
    public String getCurrency() { return currency; }
}`,
    rubric: ['Explains state cannot change after construction', 'Gives realistic example + built-in Java examples', 'Shows wither/return-new-object pattern'],
    tags: ['Immutability', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-IMM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages of creating immutable classes in Java?',
    hint: 'Cover thread safety, HashMap key safety, caching/sharing, failure atomicity, and simpler reasoning.',
    mentalModel:
      'I always tie the advantages of immutability to real production bugs it eliminates. First, **thread safety for free** — multiple threads can read an immutable object concurrently with zero locks or race conditions. Second, **safe `HashMap` / `HashSet` keys** — because fields never change, `hashCode()` never shifts, so entries never get lost in the wrong bucket. Third, **safe caching and sharing** — just like `String` pooling or `IntegerCache`, you can pass an immutable `AppConfig` or `Money` around everywhere without worrying someone will mutate it behind your back. And finally, **simpler debugging and failure atomicity** — if a method throws midway, your immutable inputs are still intact and clean.',
    answerMarkdown: [
      '- **Lock-free thread safety:** Zero race conditions on reads; no `synchronized` overhead.',
      '- **Reliable `HashMap` / `HashSet` keys:** `hashCode()` is invariant and can even be cached.',
      '- **Safe sharing & caching:** No defensive copying needed by *callers* when passing around immutable objects.',
      '- **Failure atomicity:** Exceptions never leave an immutable object in a half-updated broken state.',
      '- **Easier to reason about & test:** No hidden side effects across distant methods.',
      '',
      '**Trade-off:** Updating fields in tight loops allocates more short-lived objects (though modern JVM GCs handle young-gen garbage very cheaply).',
    ].join('\n'),
    rubric: ['Lists thread safety, Map key safety, safe sharing/caching, failure atomicity', 'Notes allocation trade-off'],
    tags: ['Immutability', 'Design'],
  }),
  q({
    questionId: 'CJ-IMM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you create an immutable class in Java? What are the rules to follow?',
    hint: 'Walk through the 5 classic rules — plus mention `record` with compact constructor in Java 16+.',
    mentalModel:
      'There are five rules I always check when writing an immutable class in Java: first, prevent subclassing by declaring the class `final` (or using a `private` constructor with a static factory). Second, make every field `private` and `final` so references can’t be changed outside or reassigned inside. Third, remove all setter methods and any methods that mutate fields. Fourth, perform **defensive copying in the constructor** for any mutable inputs like `Date`, arrays, or `List`s. Fifth, perform **defensive copying (or return unmodifiable views) in getters** for those mutable fields so callers can’t modify internal state through the returned reference. On Java 16+, a `record` handles the first three automatically — you just add defensive copies in the compact constructor.',
    answerMarkdown: [
      '1. **Prevent subclassing:** Declare the class `final` (or keep constructors `private` + static factory method).',
      '2. **Lock down fields:** All fields `private final`.',
      '3. **No mutators:** Zero setters or in-place modifying methods.',
      '4. **Defensive copy IN (constructor):** Copy mutable parameters (`List.copyOf()`, `new Date(d.getTime())`, `arr.clone()`).',
      '5. **Defensive copy OUT (getters):** Return copies or truly unmodifiable views (`List.copyOf()`).',
    ].join('\n'),
    codeSnippet: `// WITH Java 16+ record (concise — auto-final, private final fields, no setters!)
// STILL add a compact constructor to defensively copy mutable fields like List!
public record OrderSnapshot(String orderId, Instant createdAt, List<String> skus) {
    public OrderSnapshot {
        Objects.requireNonNull(orderId, "orderId required");
        Objects.requireNonNull(createdAt, "createdAt required");
        skus = List.copyOf(skus); // Defensive copy IN -> unmodifiable snapshot!
    }
}

List<String> inputSkus = new ArrayList<>(List.of("SKU-1", "SKU-2"));
OrderSnapshot snap = new OrderSnapshot("ORD-1", Instant.now(), inputSkus);
inputSkus.add("HACKED");                // Mutates caller's list ONLY
System.out.println(snap.skus());        // [SKU-1, SKU-2] — completely protected!`,
    rubric: ['Lists all 5 classic rules clearly', 'Includes defensive copy both IN and OUT', 'Mentions Java 16+ record tip'],
    tags: ['Immutability', 'Java17'],
  }),
  q({
    questionId: 'CJ-IMM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should an immutable class be declared as `final`?',
    hint: 'Think about a sneaky subclass adding a mutable field and overriding a getter!',
    mentalModel:
      'If you don’t mark the class `final`, another class can extend it, add its own mutable field with a setter, and override your getter to return changing values — completely breaking the immutability guarantee for any caller holding a reference to your base type. Calling code thinks it received an immutable `User`, so it puts it in a `HashMap` or shares it across threads, and suddenly a subclass `MutableUser` mutates what `getName()` returns! Marking the class `final` shuts that loophole completely at compile time.',
    answerMarkdown: [
      'Even if *every* field in the parent class is `private final`, a subclass can still spoof a different value via method overriding and break `equals()`, `hashCode()`, and thread-safety assumptions.',
    ].join('\n'),
    codeSnippet: `// WITHOUT final class (immutability broken by subclass!):
class BrokenImmutable {
    private final String name;
    BrokenImmutable(String name) { this.name = name; }
    public String getName() { return name; }
}
class SneakyChild extends BrokenImmutable {
    private String overrideName;
    SneakyChild(String name) { super(name); this.overrideName = name; }
    public void setName(String n) { this.overrideName = n; }
    @Override public String getName() { return overrideName; } // Lies to callers!
}

// WITH final class (compiler blocks SneakyChild completely):
public final class SafeImmutable {
    private final String name;
    public SafeImmutable(String name) { this.name = name; }
    public String getName() { return name; }
}`,
    rubric: ['Explains subclass getter-override loophole', 'Shows how final closes it at compile time'],
    tags: ['Immutability', 'Inheritance', 'Final'],
  }),
  q({
    questionId: 'CJ-IMM-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should all fields in an immutable class be declared `private` and `final`?',
    hint: 'Explain the distinct job of `private` (encapsulation) vs `final` (single assignment + JMM visibility guarantee!).',
    mentalModel:
      '`private` and `final` solve two different problems, and you need both. **`private`** stops external code (and subclasses) from reading or reassigning the field directly, forcing everything through your controlled API. **`final`** guarantees the field can be assigned **exactly once** (in the constructor) and never reassigned later — even accidentally by a method inside the same class. Even better, in the **Java Memory Model (JMM)**, `final` fields carry a special **safe-publication guarantee**: once a constructor finishes cleanly without leaking `this`, every other thread is guaranteed to see the initialized values of those `final` fields immediately without needing `volatile` or `synchronized`.',
    answerMarkdown: [
      '- **`private`:** Encapsulation — hides field representation and prevents direct external tampering.',
      '- **`final` (compiler):** Prevents reassignment after construction.',
      '- **`final` (Java Memory Model):** Guarantees **safe publication** — other threads never see half-initialized default values (`0` or `null`) for properly constructed `final` fields!',
      '- **Crucial nuance:** `final` locks the *reference*, **not** the contents of a mutable object (`private final List<String> list` can still have `.add()` called on it unless defensively copied!).',
    ].join('\n'),
    codeSnippet: `// WITHOUT private/final: callers or internal methods can mutate fields!
// WITH private final: assigned ONCE in constructor + JMM safe publication guarantee!
public final class Config {
    private final String dbUrl;
    private final int maxPoolSize;

    public Config(String dbUrl, int maxPoolSize) {
        this.dbUrl = Objects.requireNonNull(dbUrl);
        this.maxPoolSize = maxPoolSize;
    }

    public String getDbUrl() { return dbUrl; }
    public int getMaxPoolSize() { return maxPoolSize; }
}
// Once constructed (without leaking 'this'), every thread sees dbUrl & maxPoolSize safely!`,
    rubric: ['Separates private (access) vs final (reassignment + JMM visibility)', 'Notes final reference does not freeze mutable contents'],
    tags: ['Immutability', 'Final', 'JMM'],
  }),
  q({
    questionId: 'CJ-IMM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should we avoid setter methods in immutable classes?',
    hint: 'Obvious part: no mutation — plus contrast with returning a *new* instance ("withers").',
    mentalModel:
      'Setter methods directly contradict the entire contract of an immutable class — their whole purpose is to change an object’s state after construction. Even if fields are marked `final`, a setter wouldn’t even compile for primitive or reference reassignment; and worse, if a class holds a mutable `List` or `Map`, a setter-like method like `addRole()` would secretly mutate the object in place and break thread safety and `HashMap` keys. Whenever callers genuinely need an updated version of an immutable object, I provide a **"wither" method** (like `withSalary(newSalary)`) that leaves the original untouched and returns a brand-new instance.',
    answerMarkdown: [
      'Think of `java.time.LocalDate`: it has zero setters (`setDay` doesn’t exist). Instead, it has `withDayOfMonth(15)` and `plusDays(3)` — every call returns a **new `LocalDate`** while leaving the original unchanged.',
    ].join('\n'),
    codeSnippet: `// WITHOUT immutability (mutates existing object in place — affects all holders!):
// emp.setSalary(newSalary);

// WITH immutable "wither" method (returns a brand-new instance, leaves original intact!):
public record Employee(long id, String name, BigDecimal salary) {
    public Employee withSalary(BigDecimal newSalary) {
        return new Employee(this.id, this.name, Objects.requireNonNull(newSalary));
    }
}

Employee before = new Employee(1, "Asha", new BigDecimal("80000"));
Employee after  = before.withSalary(new BigDecimal("95000"));
System.out.println(before.salary()); // 80000 (unchanged!)
System.out.println(after.salary());  // 95000 (new object!)`,
    rubric: ['Explains contradiction with immutability + JMM/Map safety', 'Mentions returning a new instance (wither pattern)'],
    tags: ['Immutability', 'API'],
  }),
  q({
    questionId: 'CJ-IMM-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between immutable and mutable objects in Java?',
    hint: 'Compare state changes, thread safety, Map-key reliability, GC allocations, and examples.',
    mentalModel:
      'The core difference is whether an object’s state can change after it’s created. **Mutable objects** (like `ArrayList`, `HashMap`, `StringBuilder`, or `Date`) let you modify their fields in place — which saves allocations when you’re updating something heavily, but requires synchronization across threads and breaks if used as a `HashMap` key. **Immutable objects** (like `String`, `Integer`, `BigDecimal`, or `LocalDate`) lock their state at construction and return a new object for every "change" — making them automatically thread-safe, safe as map keys, and much easier to reason about.',
    answerMarkdown: [
      '| Aspect | Immutable Object | Mutable Object |',
      '| :--- | :--- | :--- |',
      '| State after creation | Cannot change | Can be modified in place |',
      '| Thread safety | Automatically safe (read-only) | Needs locks / concurrent classes |',
      '| `HashMap` / `HashSet` key | **Safe** (hash never drifts) | **Risky** (can become unreachable) |',
      '| Memory on repeated edits | Allocates new objects | Reuses same buffer/object |',
      '| Java examples | `String`, `Integer`, `BigDecimal`, `LocalDate` | `StringBuilder`, `ArrayList`, `HashMap`, `Date` |',
    ].join('\n'),
    rubric: ['Compares mutability, concurrency, Map-key safety, and allocation trade-offs'],
    tags: ['Immutability', 'Comparison'],
  }),
  q({
    questionId: 'CJ-IMM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is the `String` class immutable in Java? Why was it designed to be immutable?',
    hint: 'Connect immutability directly to SCP, cached `hashCode()`, concurrency, and security.',
    mentalModel:
      'Yes, `String` is strictly immutable in Java — it’s declared `public final class String` and stores characters in a `private final byte[]`. Java designed it that way for four foundational reasons: first, it unlocks the **String Constant Pool** so identical literals share memory safely; second, it lets `String` **cache its `hashCode()`** safely, making `HashMap` lookups fast and bug-free; third, it gives **automatic thread safety** with zero locks; and fourth, it protects **security** — once a framework validates a file path, URL, or class name, no caller can secretly alter it before it’s used.',
    answerMarkdown: [
      'Everything else in Java relies on `String` being trustworthy — from `ClassLoader.loadClass(name)` to `System.getProperty(key)` to Spring configuration keys and HTTP headers. Mutability would break all of them simultaneously.',
    ].join('\n'),
    codeSnippet: `String original = "backend";
String upper = original.toUpperCase(); // Returns a BRAND-NEW String object

System.out.println("original: " + original);      // backend (never modified!)
System.out.println("upper:    " + upper);         // BACKEND
System.out.println("same ref: " + (original == upper)); // false`,
    rubric: ['Confirms String is final & immutable', 'Names SCP, hashCode caching, thread safety, security'],
    tags: ['Immutability', 'String'],
  }),
  q({
    questionId: 'CJ-IMM-009',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Are Java wrapper classes like `Integer`, `Double`, and `Boolean` immutable?',
    hint: 'Check their class declaration (`final`) and field (`private final value`).',
    mentalModel:
      'Yes — all primitive wrapper classes (`Integer`, `Long`, `Double`, `Float`, `Short`, `Byte`, `Character`, `Boolean`) are **`final` and completely immutable**, each wrapping a `private final` primitive field with no setters. When code looks like it’s modifying an `Integer` (like `x++` or `x += 5`), Java is actually unboxing it to a primitive, computing the new value, autoboxing a **brand-new wrapper object**, and reassigning the variable reference.',
    answerMarkdown:
      'That’s why `IntegerCache` (`-128..127`) and `Boolean.TRUE` / `Boolean.FALSE` singletons can be safely shared across the entire JVM! *(If you ever need a mutable integer box, use `AtomicInteger`.)*',
    codeSnippet: `// Wrappers are final & immutable — x += 5 creates and assigns a NEW Integer!
Integer x = 10;
Integer snapshot = x; // Points to Integer(10)

x += 5;               // Unboxes 10 -> adds 5 -> boxes NEW Integer(15) -> reassigns x!
System.out.println("snapshot: " + snapshot); // Still 10!
System.out.println("x:        " + x);        // 15
System.out.println("same ref: " + (snapshot == x)); // false`,
    options: [
      { id: 'A', text: 'No — operators like x++ mutate the wrapper object in place' },
      { id: 'B', text: 'Yes — all wrapper classes are final and immutable; x++ creates and assigns a new object' },
      { id: 'C', text: 'Only Integer is immutable; Double and Boolean are mutable' },
      { id: 'D', text: 'Only immutable when declared final' },
    ],
    correctAnswers: ['B'],
    rubric: ['Confirms all wrapper classes are immutable', 'Explains x++ creates a new boxed object'],
    tags: ['Immutability', 'Wrappers'],
  }),
  q({
    questionId: 'CJ-IMM-010',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Can we create an immutable class without declaring it as `final`? How?',
    hint: 'Think about how Java prevents subclassing from *outside* the class: **`private` constructors + static factory methods** (or Java 17 **`sealed`** classes)!',
    mentalModel:
      'Yes, you can! The real goal of `final` isn’t the keyword itself — it’s **preventing untrusted subclasses from overriding getters and faking mutability**. You can achieve that without marking the class `final` in two ways: first, make **all constructors `private`** and expose a `public static of(...)` factory method (no external class can extend a class whose constructors are `private`, because `super()` won’t compile — this is literally how `BigInteger`-style/many JDK immutable types work!). Second, on Java 17+, declare the class **`sealed`** with `permits` listing only trusted `final` subclasses. (And as a weaker third option, mark every individual method `final`, though subclasses could still add confusing mutable fields.)',
    answerMarkdown: [
      '1. **`private` constructor + static factory method** *(best classic trick)*: Subclasses outside the file cannot call `super()`, so inheritance is blocked — just like `final` — and you even get caching/readable factory names (`UserId.of("...")`).',
      '2. **Java 17+ `sealed` class:** Explicitly restricts inheritance to a fixed list of `final` subclasses (`public sealed class Result permits Success, Failure`).',
      '3. **Mark all getters/methods `final`:** Prevents overriding, though not ideal since subclasses can still attach mutable state.',
    ].join('\n'),
    codeSnippet: `// Immutable WITHOUT class-level 'final' keyword:
public class CurrencyCode {
    private final String code;

    private CurrencyCode(String code) { // blocks external subclassing!
        this.code = Objects.requireNonNull(code);
    }

    public static CurrencyCode of(String code) {
        return new CurrencyCode(code.toUpperCase(Locale.ROOT));
    }
    public String getCode() { return code; }
}`,
    rubric: ['Gives private constructor + static factory method', 'Bonus: mentions Java 17 sealed classes'],
    tags: ['Immutability', 'Advanced', 'Java17'],
  }),
  q({
    questionId: 'CJ-IMM-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is defensive copying? Why is it important when creating immutable classes?',
    hint: 'Explain copying BOTH on entry (constructor) and on exit (getter) — and why `final` alone isn’t enough.',
    mentalModel:
      'Defensive copying means making a brand-new copy of any **mutable object** (like `Date`, arrays, `ArrayList`, or `HashMap`) at both boundaries of your class: once when it **comes into the constructor**, and again when it **leaves through a getter**. Why? Because marking a field `private final` only locks the *reference* — it does NOT freeze the object sitting at the other end of that reference! Without copying on input, the caller who passed an `ArrayList` or `Date` can keep modifying it later and silently corrupt your supposedly "immutable" object. Without copying on output, a caller can call `student.getSubjects().clear()` and wipe out your internal list. Always use defensive copies for mutable types — or better yet, use genuinely immutable types like `Instant`/`LocalDate` and `List.copyOf()`.',
    answerMarkdown: [
      '- **Boundary 1 — Constructor (copy IN):** Protects against the caller mutating the original argument *after* creating your object.',
      '- **Boundary 2 — Getter (copy OUT):** Protects against callers mutating internal state via the returned reference.',
      '- **Deep copy nuance:** If you hold a `List<MutableItem>`, `new ArrayList<>(list)` only copies the *outer list* (shallow copy!) — you must also copy each mutable element (or make `Item` immutable).',
    ].join('\n'),
    codeSnippet: `// WITHOUT defensive copying (caller breaks immutability from outside!):
// this.tags = tags;
// public List<String> getTags() { return this.tags; }

// WITH defensive copying (sealed at BOTH constructor AND getter):
public final class Article {
    private final List<String> tags;
    private final Date publishedAt;

    public Article(List<String> tags, Date publishedAt) {
        this.tags = List.copyOf(tags); // Unmodifiable snapshot copy
        this.publishedAt = new Date(publishedAt.getTime()); // Defensive copy IN
    }
    public List<String> getTags() { return tags; } // Already unmodifiable!
    public Date getPublishedAt() { return new Date(publishedAt.getTime()); } // Copy OUT
}`,
    rubric: ['Explains copying at BOTH constructor and getter', 'Notes shallow vs deep copy nuance'],
    tags: ['Immutability', 'DefensiveCopy'],
  }),
  q({
    questionId: 'CJ-IMM-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do immutable objects help in multithreading? Are they automatically thread-safe?',
    hint: 'Explain *why* read-only state removes races — plus the JMM `final` safe-publication nuance!',
    mentalModel:
      'Yes — properly constructed immutable objects are **automatically thread-safe** without a single `synchronized` block or lock. Race conditions only happen when at least one thread *writes* to shared mutable state while another thread reads or writes it. Since an immutable object’s state can never change after construction, ten threads can read it at the exact same nanosecond with zero chance of torn reads, lost updates, or deadlocks. One subtle JVM detail worth calling out in senior interviews: make sure you **don’t leak `this`** out of the constructor (e.g., don’t register `this` in a listener inside the constructor), and mark all fields `final` — that guarantees the Java Memory Model safely publishes every field to all other threads immediately.',
    answerMarkdown: [
      '- **No write-read or write-write races:** Read-only sharing eliminates lock contention completely.',
      '- **Deadlock-free:** No locks needed on the immutable object itself.',
      '- **JMM safe-publication guarantee:** `final` fields initialized before the constructor returns are guaranteed visible to all threads — **as long as `this` never escapes during construction**.',
      '- **Subtle distinction:** The *object* is thread-safe, though if you hold a shared **non-`volatile` variable** swapping references to *new* immutable objects across threads, publishing that variable still needs `volatile` or `AtomicReference`.',
    ].join('\n'),
    codeSnippet: `// WITH immutable config swapped via AtomicReference (lock-free hot reload!):
record AppConfig(String endpoint, int timeoutMs) {}

AtomicReference<AppConfig> currentConfig =
    new AtomicReference<>(new AppConfig("https://v1.api", 3000));

// Readers never block and NEVER see half-updated state:
AppConfig read = currentConfig.get();
System.out.println(read.endpoint() + " (" + read.timeoutMs() + "ms)");

// Background reloader atomically swaps in a brand-new immutable instance:
currentConfig.set(new AppConfig("https://v2.api", 2000));`,
    rubric: ['Confirms automatically thread-safe', 'Explains no locks/deadlocks', 'Mentions JMM final safe publication & not leaking this'],
    tags: ['Immutability', 'Concurrency', 'JMM'],
  }),
  q({
    questionId: 'CJ-IMM-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Employee management scenario: Create an `Employee` class with `id`, `name`, and `salary` where nobody can modify an employee after creation.',
    hint: 'Show both the classic immutable class AND modern Java 16+ `record` (using `BigDecimal` for salary!).',
    mentalModel:
      'I’d design `Employee` as a `public final class` with `private final` fields for `id`, `name`, and `salary` (using `BigDecimal`, never `double`, for money). All values go in through a single validated constructor with `Objects.requireNonNull()`, there are no setters at all — only getters — and I’d override `equals()`, `hashCode()`, and `toString()`. On Java 16+, I can even write it in a few crystal-clear lines using a `record` since `String`, `Long`, and `BigDecimal` are all already immutable.',
    answerMarkdown: ['Notice that because `String`, `Long`, and `BigDecimal` are all immutable themselves, no defensive copying is needed here! (Only validate non-null and `salary >= 0`.)'].join('\n'),
    codeSnippet: `// Classic immutable class:
public final class Employee {
    private final long id;
    private final String name;
    private final BigDecimal salary;

    public Employee(long id, String name, BigDecimal salary) {
        if (salary.signum() < 0) throw new IllegalArgumentException("Salary cannot be negative");
        this.id = id;
        this.name = Objects.requireNonNull(name);
        this.salary = Objects.requireNonNull(salary);
    }
    public long getId() { return id; }
    public String getName() { return name; }
    public BigDecimal getSalary() { return salary; }
    // Optional wither for raises:
    public Employee withSalary(BigDecimal next) { return new Employee(id, name, next); }
}

// Or in Java 16+:
public record EmployeeRecord(long id, String name, BigDecimal salary) {
    public EmployeeRecord {
        Objects.requireNonNull(name);
        Objects.requireNonNull(salary);
        if (salary.signum() < 0) throw new IllegalArgumentException("Salary cannot be negative");
    }
}`,
    rubric: ['final class, private final fields, no setters', 'Uses BigDecimal + validation', 'Bonus: mentions Java record'],
    tags: ['Immutability', 'Scenario'],
  }),
  q({
    questionId: 'CJ-IMM-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Date modification scenario: Your immutable `Employee` holds a `java.util.Date`. A caller modifies that `Date` after passing it to the constructor. Does it affect `Employee`, and how do you prevent it?',
    hint: 'Yes, `Date` is mutable! Show defensive copy IN + OUT, and recommend `java.time.LocalDate` / `Instant`.',
    mentalModel:
      'Yes, it **will** silently corrupt your `Employee` if you just wrote `this.joiningDate = joiningDate;`! `java.util.Date` is notoriously mutable — calling `date.setTime(0)` changes the exact same `Date` object sitting inside `Employee`. To prevent it, I’d make a defensive copy **both inside the constructor** (`new Date(joiningDate.getTime())`) **and inside the getter** so neither the caller’s original reference nor a getter’s returned reference can mutate my internal date. Even better, in modern Java I avoid `java.util.Date` completely and use **`java.time.LocalDate` or `Instant`**, which are immutable by design.',
    answerMarkdown: ['Every legacy mutable class (`Date`, `Calendar`, arrays, `HashMap`) needs defensive copying on both boundaries.'].join('\n'),
    codeSnippet: `// WITHOUT defensive copy (BROKEN — date.setTime(0) mutates Employee!):
// this.joiningDate = joiningDate;
// public Date getJoiningDate() { return joiningDate; }

// WITH defensive copy IN and OUT (SAFE):
public final class Employee {
    private final Date joiningDate;

    public Employee(Date joiningDate) {
        this.joiningDate = new Date(joiningDate.getTime()); // Copy IN
    }
    public Date getJoiningDate() {
        return new Date(joiningDate.getTime());             // Copy OUT
    }
}
// BEST modern fix: replace java.util.Date with immutable java.time.LocalDate!`,
    rubric: ['Answers Yes (Date is mutable)', 'Copies in BOTH constructor and getter', 'Recommends LocalDate/Instant'],
    tags: ['Immutability', 'Scenario', 'DefensiveCopy'],
  }),
  q({
    questionId: 'CJ-IMM-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Getter scenario: Your immutable `Student` holds an `ArrayList<String>` of subjects, and `getSubjects()` returns `this.subjects` directly. Can callers mutate `Student`’s internal data?',
    hint: 'Calling `student.getSubjects().add("Hacked")` touches the exact same `ArrayList` instance!',
    mentalModel:
      'Yes — returning the internal `ArrayList` directly completely breaks immutability! Any caller can run `student.getSubjects().add("Hacked")` or `.clear()` and mutate the `Student`’s internal state directly. The fix is either to return a **defensive copy** (`new ArrayList<>(subjects)`) or, even cleaner in Java 10+, store and return **`List.copyOf(subjects)`**, which creates a compact, truly unmodifiable snapshot that throws `UnsupportedOperationException` on any mutation attempt.',
    answerMarkdown: 'Be careful: `Collections.unmodifiableList(this.subjects)` only wraps your internal list — if anything inside the class still holds a mutable reference to `this.subjects`, changes will leak through! **`List.copyOf()`** (Java 10+) avoids that trap.',
    codeSnippet: `// WITHOUT fix (BROKEN — getter leaks internal mutable ArrayList!):
// public List<String> getSubjects() { return subjects; }
// student.getSubjects().clear(); // Wipes Student's internal list!

// WITH List.copyOf() (SAFE & concise — truly unmodifiable snapshot!):
class Student {
    private final List<String> subjects;

    Student(List<String> subjects) {
        this.subjects = List.copyOf(subjects); // Copy IN!
    }

    public List<String> getSubjects() {
        return subjects; // Already unmodifiable — .add() / .clear() throw UOE!
    }
}

Student s = new Student(new ArrayList<>(List.of("Math", "Java")));
// s.getSubjects().add("Hacked"); // Throws UnsupportedOperationException!`,
    options: [
      { id: 'A', text: 'No — because the field is marked private final' },
      { id: 'B', text: 'Yes — callers can call .add() or .clear() on the returned list; return List.copyOf() instead' },
      { id: 'C', text: 'No — Java automatically clones Lists returned from getters' },
      { id: 'D', text: 'Only if the Student class is not marked final' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains getter leaks mutable List reference', 'Fixes with List.copyOf() or defensive copy'],
    tags: ['Immutability', 'Scenario', 'Collections'],
  }),
  q({
    questionId: 'CJ-IMM-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multithreading scenario: Multiple threads read the same immutable `Configuration` object simultaneously. Do you need synchronization?',
    hint: 'No synchronization for reads — explain the JMM reason clearly.',
    mentalModel:
      'No — you don’t need `synchronized`, locks, or `volatile` on the fields at all! Because `Configuration` is immutable and every field is `private final`, no thread can ever modify its state after the constructor finishes. All threads can read it in parallel at full CPU speed with zero lock contention. The **only** time synchronization or `AtomicReference`/`volatile` would be needed is if a background reload thread later **replaces the shared reference** pointing to a brand-new `Configuration` instance.',
    answerMarkdown: [
      '- **Reading fields:** Zero locks needed (safe publication guaranteed by `final` fields in JMM).',
      '- **Hot-reloading the reference:** Store the reference itself in a `volatile` field or `AtomicReference<Configuration>` so all threads immediately see the newly swapped config object.',
    ].join('\n'),
    codeSnippet: `// Inside Configuration: all fields are private final (zero locks needed to read!)
record Configuration(int timeoutMs, String env) {}

// Holding reference in AtomicReference lets a reload thread swap configs safely:
AtomicReference<Configuration> configRef =
    new AtomicReference<>(new Configuration(2500, "prod"));

// Thread 1, Thread 2, ... read lock-free at full CPU speed:
int timeout = configRef.get().timeoutMs(); // 2500 (zero synchronization!)`,
    rubric: ['Answers No for field reads', 'Distinguishes swapping the holder reference (volatile/AtomicReference)'],
    tags: ['Immutability', 'Scenario', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-IMM-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Banking scenario: Design an immutable `Transaction` class whose details must never change once created. Which fields should be `final`?',
    hint: 'Every single field should be `final` — and pick immutable types (`UUID`/`String`, `BigDecimal`, `Instant`, `enum`, `Map.copyOf`).',
    mentalModel:
      'In a banking system, an immutable `Transaction` is practically a legal audit record, so **every single field** must be `private final` — `transactionId`, `fromAccountId`, `toAccountId`, `amount` (as `BigDecimal`, never `double`), `currency`, `type`/`status`, `occurredAt` (as `Instant`, not `Date`), and optional `metadata` (wrapped with `Map.copyOf()`). The constructor validates invariants like positive amount and non-blank IDs, and there are zero setters. If a transaction is reversed or refunded later, we create a **new** reversing `Transaction` referencing the original ID — preserving a 100% tamper-proof audit trail.',
    answerMarkdown: ['Using immutable field types (`BigDecimal`, `Instant`, `Currency`, `String`, `Map.copyOf`) keeps the class clean without brittle manual `Date.clone()` boilerplate.'].join('\n'),
    codeSnippet: `public record Transaction(
        String transactionId,
        String fromAccountId,
        String toAccountId,
        BigDecimal amount,
        String currency,
        Instant occurredAt,
        Map<String, String> metadata) {
    public Transaction {
        Objects.requireNonNull(transactionId);
        Objects.requireNonNull(fromAccountId);
        Objects.requireNonNull(toAccountId);
        Objects.requireNonNull(amount);
        if (amount.signum() <= 0) throw new IllegalArgumentException("Amount must be > 0");
        currency = Objects.requireNonNull(currency);
        occurredAt = Objects.requireNonNull(occurredAt);
        metadata = metadata == null ? Map.of() : Map.copyOf(metadata);
    }
}`,
    rubric: ['Makes EVERY field final', 'Uses BigDecimal + Instant + Map.copyOf', 'Mentions reversals create new records instead of mutating'],
    tags: ['Immutability', 'Scenario', 'Finance'],
  }),
  q({
    questionId: 'CJ-IMM-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Inheritance scenario: You create an immutable `Person`, and another developer wants to extend it and add mutable properties. What problems arise and how do you prevent them?',
    hint: 'Subclasses can override getters, break `equals()`/`hashCode()` symmetry, and ruin Map-key/thread safety — prefer **composition**!',
    mentalModel:
      'Allowing arbitrary inheritance destroys `Person`’s immutability contract in three ways: a subclass can add mutable fields and override `getName()` to return changing data; it can break `equals()` symmetry (so `person.equals(child)` doesn’t match `child.equals(person)`) and `hashCode()` consistency inside `HashMap`; and it can break thread-safety assumptions for any code accepting a `Person`. I’d prevent this by declaring `Person` **`final`** (or giving it a `private` constructor) and telling the other developer to use **composition** instead — create an `EmployeeProfile` class that *holds a* `private final Person person;` field alongside the new properties!',
    answerMarkdown: [
      '- **Why composition beats inheritance here:** `Employee` *has* `Person` identity details (immutable) plus mutable work details like `deskNumber` or `managerId`, without ever pretending to be an immutable `Person`.',
      '- **Alternative (Java 17+):** If only a closed set of immutable subtypes makes sense, use `sealed class Person permits ...` where every permitted subclass is `final` and immutable.',
    ].join('\n'),
    codeSnippet: `// WITHOUT final (unsafe inheritance breaks immutability & equals symmetry)
// class MutablePerson extends Person { ... }

// WITH final Person + composition (clean & safe!):
public final class Person {
    private final String name;
    public Person(String name) { this.name = name; }
    public String getName() { return name; }
}
public class EmployeeProfile {
    private final Person person; // Reuses immutable Person cleanly
    private String department;   // New mutable property stays outside Person
    public EmployeeProfile(Person person, String dept) {
        this.person = person; this.department = dept;
    }
}`,
    rubric: ['Lists getter override + equals/hashCode/thread-safety breaks', 'Prevents with final class + recommends composition'],
    tags: ['Immutability', 'Scenario', 'Composition'],
  }),
  q({
    questionId: 'CJ-IMM-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Collection scenario: You pass an `ArrayList<String> names` to an immutable class constructor and then call `names.add("Sneaky")` outside. If the constructor only did `this.names = names;`, what happens?',
    hint: 'Compare `this.names = names` vs `Collections.unmodifiableList(names)` vs `List.copyOf(names)`!',
    mentalModel:
      'Yes, the immutable object’s internal list **WILL change** — because both the caller’s `names` variable and the object’s `this.names` field point to the exact same `ArrayList` on the Heap! Notice a super common trap too: writing `this.names = Collections.unmodifiableList(names)` is **still broken**, because it only creates a read-only *view* around the caller’s original `ArrayList` — calling `names.add("Sneaky")` still mutates it underneath! The right fix is **`List.copyOf(names)`** (Java 10+) or `Collections.unmodifiableList(new ArrayList<>(names))`, which creates a brand-new independent snapshot.',
    answerMarkdown: 'In interviews, calling out the difference between **`Collections.unmodifiableList(names)` (view — still leaks!)** and **`List.copyOf(names)` (true snapshot copy)** is a huge green flag.',
    codeSnippet: `List<String> callerList = new ArrayList<>(List.of("Asha"));

// STILL BROKEN (just a wrapper view over callerList!):
List<String> viewOnly = Collections.unmodifiableList(callerList);
callerList.add("Sneaky");
System.out.println(viewOnly); // [Asha, Sneaky] — leaked!

// SAFE (independent unmodifiable copy):
List<String> snapshot = List.copyOf(callerList);
callerList.add("Another");
System.out.println(snapshot); // [Asha, Sneaky] — unaffected!`,
    options: [
      { id: 'A', text: 'Internal list stays unchanged automatically' },
      { id: 'B', text: 'Internal list changes; fix with List.copyOf(names) (not just Collections.unmodifiableList(names))' },
      { id: 'C', text: 'Throws ConcurrentModificationException' },
      { id: 'D', text: 'Fix by marking the field static final' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains shared ArrayList mutates internal state', 'Calls out unmodifiableList view vs List.copyOf copy'],
    tags: ['Immutability', 'Scenario', 'Collections', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-IMM-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Real-world scenario: Design an immutable, thread-safe `DatabaseConfig` holding DB URL, username, password, and connection pool settings.',
    hint: 'Immutable class / `record` + validation + Builder pattern (for many params) + safe `toString()` hiding password!',
    mentalModel:
      'I’d design `DatabaseConfig` as an immutable `record` (or `final class` with a **Builder** if it has 6+ optional pool settings like `minIdle`, `maxPoolSize`, `connectionTimeout`). Every field is `private final`, validated right inside the constructor (non-blank URL, `minIdle <= maxPoolSize`, positive timeouts), and immutable types like `Duration` are used instead of ambiguous raw ints. Two real-world touches I always mention: **never print the password in `toString()`** (override it to mask `password=****`), and if configs ever need zero-downtime hot reload across threads, swap the immutable `DatabaseConfig` inside an `AtomicReference` or Spring’s `@ConfigurationProperties` binding.',
    answerMarkdown: [
      '- **Immutability + thread safety:** `final` class + all `private final` fields (no setters).',
      '- **Clean ergonomics:** Builder pattern avoids hard-to-read 8-argument constructors.',
      '- **Security:** Override `toString()` so passwords never appear in logs or exception messages.',
      '- **Validation upfront (fail fast):** Reject bad pool settings at startup before serving traffic.',
    ].join('\n'),
    codeSnippet: `public record DatabaseConfig(
        String url,
        String username,
        String password,
        int minIdle,
        int maxPoolSize,
        Duration connectionTimeout) {
    public DatabaseConfig {
        if (url == null || url.isBlank()) throw new IllegalArgumentException("DB URL required");
        Objects.requireNonNull(username);
        Objects.requireNonNull(password);
        if (minIdle < 0 || maxPoolSize < Math.max(1, minIdle))
            throw new IllegalArgumentException("Invalid pool bounds");
        Objects.requireNonNull(connectionTimeout);
    }

    @Override
    public String toString() {
        return "DatabaseConfig[url=" + url + ", user=" + username + ", password=****, pool=" + minIdle + ".." + maxPoolSize + "]";
    }
}`,
    rubric: ['final + private final + fail-fast validation', 'Uses Duration / Builder mention', 'Masks password in toString()'],
    tags: ['Immutability', 'Scenario', 'Spring', 'Security'],
  }),
  // 4 Bonus tricky MCQs for sharp recall
  q({
    questionId: 'CJ-IMM-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: Is this Java 17 `record` deeply immutable?\n`public record Team(String name, List<String> members) {}`',
    hint: 'What happens if someone passes an `ArrayList` into `new Team("Core", list)` and then calls `list.add("Bob")`?',
    mentalModel:
      '**No — Java `record`s are only *shallowly* immutable!** The compiler automatically makes `name` and `members` `private final` with no setters, which prevents reassigning `members`. But if a caller passes a mutable `ArrayList` into `new Team("Core", list)`, both `list.add("X")` and `team.members().add("X")` will mutate the team’s member list! Fix it by adding a compact constructor: `members = List.copyOf(members);`.',
    answerMarkdown: 'Always remember: **`record` gives shallow immutability, NOT automatic deep immutability.**',
    codeSnippet: `// WITHOUT compact constructor (shallow immutability — mutable list leaks!):
record BadTeam(String name, List<String> members) {}
List<String> raw = new ArrayList<>(List.of("Asha"));
BadTeam bad = new BadTeam("Core", raw);
raw.add("Sneaky");
System.out.println("BadTeam:  " + bad.members());  // [Asha, Sneaky] — mutated!

// WITH compact constructor (deeply immutable for List<String>!):
record GoodTeam(String name, List<String> members) {
    GoodTeam {
        members = List.copyOf(members); // Defensive snapshot copy!
    }
}
GoodTeam good = new GoodTeam("Core", raw);
raw.add("Another");
System.out.println("GoodTeam: " + good.members()); // [Asha, Sneaky] — protected!`,
    options: [
      { id: 'A', text: 'Yes — all Java records are automatically deeply immutable' },
      { id: 'B', text: 'No — records are only shallowly immutable; add members = List.copyOf(members) in a compact constructor' },
      { id: 'C', text: 'Compilation error — records cannot hold List fields' },
      { id: 'D', text: 'Yes — because List is an interface' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands record shallow vs deep immutability'],
    tags: ['Immutability', 'Java17', 'Record', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-IMM-022',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'If a class has `private final List<String> items = new ArrayList<>();`, which statement is true?',
    hint: '`final` restricts the reference variable, not the `ArrayList` object’s methods.',
    mentalModel:
      'You **can** call `items.add("book")` and `items.clear()` just fine — `final` only prevents reassigning `items = new ArrayList<>()`. That’s why `final` on a collection field does **not** make the collection itself immutable!',
    answerMarkdown: 'To truly freeze the list contents, use `List.of(...)` or `List.copyOf(...)`.',
    codeSnippet: `private final List<String> items = new ArrayList<>();
items.add("book");          // Allowed! Mutates the ArrayList on Heap
// items = new ArrayList<>(); // Compile error! Cannot reassign final reference`,
    options: [
      { id: 'A', text: 'items.add("book") throws UnsupportedOperationException' },
      { id: 'B', text: 'items.add("book") fails to compile' },
      { id: 'C', text: 'items.add("book") works; only reassigning items = ... fails to compile' },
      { id: 'D', text: 'items becomes automatically thread-safe' },
    ],
    correctAnswers: ['C'],
    rubric: ['Separates final reference from object immutability'],
    tags: ['Immutability', 'Final', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-IMM-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does `List.copyOf(existingList)` do if `existingList` contains a `null` element?',
    hint: 'Unlike `new ArrayList<>(existingList)` or `Collections.unmodifiableList()`, `List.copyOf()` has a strict null policy!',
    mentalModel:
      'It throws a **`NullPointerException`**! `List.of()` and `List.copyOf()` (Java 9/10+) strictly forbid `null` elements, `null` keys, and `null` values. If your legacy input list can legitimately contain `null`, use `Collections.unmodifiableList(new ArrayList<>(existingList))` instead (or filter out nulls first).',
    answerMarkdown: 'Bonus fact: if `existingList` was *already* created via `List.of()` / `List.copyOf()`, calling `List.copyOf()` returns the exact same instance with zero copying!',
    codeSnippet: `List<String> withNull = Arrays.asList("a", null, "b");

try {
    List<String> copy = List.copyOf(withNull); // Strictly forbids nulls!
} catch (NullPointerException e) {
    System.out.println("List.copyOf() rejected null with NPE!");
}

// Safe alternative when nulls MUST be preserved:
List<String> safe = Collections.unmodifiableList(new ArrayList<>(withNull));
System.out.println("Safe unmodifiable copy: " + safe); // [a, null, b]`,
    options: [
      { id: 'A', text: 'Copies the null element silently' },
      { id: 'B', text: 'Skips null elements automatically' },
      { id: 'C', text: 'Throws NullPointerException' },
      { id: 'D', text: 'Replaces null with ""' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows List.copyOf() rejects null elements with NPE'],
    tags: ['Immutability', 'Collections', 'Java10', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-IMM-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does calling `BigDecimal.add()` NOT change the original `BigDecimal` value?',
    hint: 'Think about `BigDecimal` immutability — same classic trap as `String.concat()`!',
    mentalModel:
      'Because **`BigDecimal` is immutable**! Writing `total.add(tax);` without assigning the result silently throws away the sum, leaving `total` unchanged — a super common bug in real Java payment and billing code. Always write `total = total.add(tax);`.',
    answerMarkdown: 'All arithmetic methods on `BigDecimal` (`add`, `subtract`, `multiply`, `divide`, `setScale`) return a brand-new `BigDecimal`.',
    codeSnippet: `// WITHOUT assigning return value (classic billing bug!):
BigDecimal total = new BigDecimal("100.00");
total.add(new BigDecimal("18.00"));
System.out.println(total); // STILL 100.00!

// WITH assignment (correct):
total = total.add(new BigDecimal("18.00"));
System.out.println(total); // 118.00`,
    options: [
      { id: 'A', text: 'BigDecimal only supports add() inside static methods' },
      { id: 'B', text: 'BigDecimal is immutable, so add() returns a new BigDecimal instead of mutating in place' },
      { id: 'C', text: 'add() modifies total only when scale matches' },
      { id: 'D', text: 'add() throws ArithmeticException silently' },
    ],
    correctAnswers: ['B'],
    rubric: ['Recognizes BigDecimal is immutable and return value must be captured'],
    tags: ['Immutability', 'BigDecimal', 'Gotcha'],
  }),
];
