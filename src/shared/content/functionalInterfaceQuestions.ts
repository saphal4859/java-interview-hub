import type { Question } from '../types.js';

const TS = '2026-12-29T09:45:00.000Z';
const BATCH = 'CJ-FIN-24';
const CONCEPT = 'core-java.java-8-features.functional-interfaces';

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
    tags: ['Java8', 'FunctionalInterface'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const FUNCTIONAL_INTERFACE_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-FIN-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Functional Interface in Java?',
    hint: '**SAM (Single Abstract Method)**: **exactly 1 abstract method**, unlimited `default`/`static`/`private` (Java 9+) methods, and redeclared `Object` methods don’t count!',
    mentalModel:
      'A **Functional Interface** is an interface with **exactly ONE abstract method** — also called a **SAM (Single Abstract Method)** interface. It can contain **any number** of `default`, `static`, and Java 9+ `private` methods (since they already have bodies!), and even redeclare methods from **`java.lang.Object`** (like `equals`, `hashCode`, `toString`). Because there’s only one unimplemented contract, a Functional Interface can be implemented concisely using a **lambda expression** or **method reference** — powering Streams, `Optional`, `CompletableFuture`, and callbacks throughout modern Java.',
    answerMarkdown: [
      '- **Core rule:** **Exactly 1 abstract method** (SAM).',
      '- **Allowed extras:** Unlimited `default`, `static`, `private` (Java 9+), and `Object` overrides (`equals`, `hashCode`, `toString`).',
      '- **Pre-Java 8 examples:** `Runnable`, `Callable<V>`, `Comparator<T>`, `Comparable<T>`.',
      '- **Java 8+ core package:** **`java.util.function`** (`Predicate`, `Function`, `Consumer`, `Supplier`, etc.).',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
public interface NotificationSender {
    void send(String recipient, String message); // The ONE abstract method

    default void sendWithLog(String to, String msg) { // default method OK
        System.out.println("Sending to " + to);
        send(to, msg);
    }
    static NotificationSender noop() {                // static method OK
        return (to, msg) -> {};
    }
}

// Implement cleanly with a lambda:
NotificationSender email = (to, msg) -> System.out.println("Email -> " + to + ": " + msg);`,
    rubric: ['Defines SAM rule', 'Notes default/static/private/Object methods allowed'],
    tags: ['FunctionalInterface', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-FIN-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why were Functional Interfaces introduced in Java 8?',
    hint: '**Backward compatibility + strong static typing!** Java didn’t invent standalone function types — it mapped lambdas onto **interfaces** so existing APIs (`Runnable`, `Comparator`) worked instantly!',
    mentalModel:
      'Think about the smart language-design choice Java 8 made: instead of introducing a brand-new standalone function-type system (which would have broken or fragmented decades of Java APIs), Java anchored **lambda expressions** directly onto **Single Abstract Method interfaces**! That delivered three huge wins overnight: **(1) Instant backward compatibility** — existing APIs like `Runnable`, `Callable`, and `Comparator` immediately accepted lambdas without rewriting a single caller! **(2) Strong compile-time type safety** via target typing. **(3) Standardized building blocks** (`java.util.function`) so you don’t invent 50 duplicate `Filter<T>` / `Matcher<T>` / `Check<T>` interfaces across every project — everyone shares `Predicate<T>`, `Function<T, R>`, `Consumer<T>`, and `Supplier<T>`!',
    answerMarkdown: [
      '1. **Enable Lambda Expressions & Method References** inside Java’s existing nominal type system.',
      '2. **100% backward compatibility** — pre-Java-8 SAM interfaces (`Runnable`, `Comparator`, `ActionListener`) became lambda-ready automatically!',
      '3. **Standardize functional building blocks** in `java.util.function` (powering `Stream`, `Optional`, `CompletableFuture`).',
      '4. **Reduce boilerplate** — replace anonymous inner classes with crisp composable behavior.',
    ].join('\n'),
    codeSnippet: `// Pre-Java 8 interface (Runnable) works seamlessly with Java 8+ lambdas!
ExecutorService pool = Executors.newSingleThreadExecutor();
pool.submit(() -> {
    System.out.println("Running on: " + Thread.currentThread().getName());
});
pool.shutdown();`,
    rubric: ['Explains mapping lambdas onto nominal SAM interfaces', 'Covers backward compatibility & standard java.util.function'],
    tags: ['FunctionalInterface', 'Java8'],
  }),
  q({
    questionId: 'CJ-FIN-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `@FunctionalInterface` annotation?',
    hint: '**Optional compile-time guardrail** (just like `@Override`) — fails compilation if the interface has **`0` or `2+` abstract methods** and communicates intent!',
    mentalModel:
      '`@FunctionalInterface` is an **optional** marker annotation in `java.lang` that tells the compiler: *“Verify this interface has **exactly one** abstract method — fail the build if it has zero or more than one!”* It’s just like `@Override`: your code works without it, **but adding it protects your public API** from accidental breakage if a future developer slips in a second abstract method, and clearly communicates to callers (via Javadoc) that the interface is meant for lambda expressions.',
    answerMarkdown: [
      '- **Mandatory?** **No** — any SAM interface works with lambdas even without it.',
      '- **Compile-time check:** Rejects interfaces with **`0`** or **`>= 2`** abstract methods.',
      '- **Design documentation:** Signals intent in code & Javadoc that callers should expect lambda/method-reference compatibility.',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
interface TaxRule {
    BigDecimal compute(BigDecimal subtotal); // Must remain EXACTLY 1 abstract method!

    // Uncommenting a 2nd abstract method triggers an immediate COMPILE ERROR!
    // String regionCode();
}

TaxRule gst = subtotal -> subtotal.multiply(new BigDecimal("0.18"));
System.out.println("Tax: " + gst.compute(new BigDecimal("1000"))); // Tax: 180.00`,
    rubric: ['States optional', 'Explains 0 or >=2 compile check + API documentation'],
    tags: ['FunctionalInterface', 'Annotations'],
  }),
  q({
    questionId: 'CJ-FIN-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a Functional Interface have more than one abstract method?',
    hint: '**No** — *except* redeclared public **`java.lang.Object` methods** (`equals`, `hashCode`, `toString`) don’t count as additional abstract methods!',
    mentalModel:
      '**No.** Having two or more unimplemented abstract methods makes lambda assignment ambiguous — the compiler wouldn’t know which method the lambda implements. The one classic exception interviewers love hearing: **redeclaring public methods of `java.lang.Object`** (like `boolean equals(Object obj)` in **`java.util.Comparator<T>`**!) does **NOT** count as a second abstract method because every concrete Java class already inherits them from `Object`!',
    answerMarkdown: [
      '- **Answer:** **No** — strictly **1** non-`Object` abstract method.',
      '- **`Object` method exception:** `equals(Object)`, `hashCode()`, and `toString()` do **NOT** count toward the limit (e.g., `Comparator<T>`!).',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
interface ValidSam {
    void execute();           // The ONE non-Object abstract method

    boolean equals(Object o); // Redeclared from java.lang.Object -> does NOT count as #2!
    int hashCode();           // Same -> still valid @FunctionalInterface!
    String toString();        // Same -> still valid @FunctionalInterface!
}

ValidSam task = () -> System.out.println("Executed!");
task.execute();`,
    rubric: ['Answers No cleanly', 'Cites java.lang.Object method exception'],
    tags: ['FunctionalInterface', 'Trap'],
  }),
  q({
    questionId: 'CJ-FIN-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a Functional Interface contain `default` and `static` methods?',
    hint: '**Yes — unlimited!** Show **`default`** (composition: `and`, `or`, `andThen`) + **`static`** (factories: `identity`, `not`) + **`private` (Java 9+)**!',
    mentalModel:
      '**Yes — as many `default`, `static`, and (since Java 9) `private` methods as you like!** None of them are abstract because they already provide an implementation body. In fact, `default` and `static` methods make Java’s functional APIs super expressive — think of chaining **`Predicate.and()` / `or()` / `negate()`**, **`Function.andThen()` / `compose()`**, and **`Predicate.not()`**!',
    answerMarkdown: [
      '- **`default` methods:** **Yes** — inherited instance behavior; enables chaining (`and`, `or`, `andThen`, `compose`, `negate`).',
      '- **`static` methods:** **Yes** — factory/utility helpers (`Function.identity()`, `Predicate.not()`, `Comparator.comparing()`).',
      '- **`private` methods (Java 9+):** **Yes** — avoids duplicated logic across `default`/`static` helpers.',
    ].join('\n'),
    codeSnippet: `// default & static methods make Functional Interfaces super composable!
Function<String, String> trim  = String::trim;
Function<String, String> upper = String::toUpperCase;

// 'andThen()' is a default method on Function -> chains left-to-right!
Function<String, String> clean = trim.andThen(upper);
System.out.println(clean.apply("  java 21  ")); // "JAVA 21"

// 'identity()' is a static method on Function -> returns input unchanged
Function<String, String> same = Function.identity();
System.out.println(same.apply("unchanged"));    // "unchanged"`,
    rubric: ['Answers Yes for default, static, and Java 9 private methods with JDK examples'],
    tags: ['FunctionalInterface', 'Java8'],
  }),
  q({
    questionId: 'CJ-FIN-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can a Functional Interface extend another interface?',
    hint: '**YES** — as long as the **combined total of abstract methods** across parent + child stays **EXACTLY `1`**! (Show **all 3 valid cases!**)',
    mentalModel:
      '**Yes!** A Functional Interface can extend another interface in **three valid ways**: **(1)** Extend a **marker/empty interface** (or one with only `default`/`static` methods) and declare **1** abstract method in the child. **(2)** Extend a **parent Functional Interface** and add **no new** abstract methods (only `default`/`static` helpers!). **(3)** Extend a parent Functional Interface and **redeclare the exact same abstract method** (total is still **1**!). Adding a *different* second abstract method breaks functional-interface status immediately.',
    answerMarkdown: [
      '- **Case 1:** Parent has **`0`** abstract methods → child adds **`1`** abstract method → **Valid!**',
      '- **Case 2:** Parent has **`1`** abstract method → child adds **`0`** new abstract methods (may add `default`/`static`) → **Valid!**',
      '- **Case 3:** Parent has **`1`** abstract method → child **overrides the exact same signature** → **Valid!**',
      '- **Invalid:** Parent has `1` abstract method + child adds a **new different** abstract method → total `2` (**NOT functional!**).',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
interface Parent {
    void process();
}

// VALID: still exactly 1 abstract method total!
@FunctionalInterface
interface Child extends Parent {
    default void logAndProcess() {
        System.out.println("Start");
        process();
    }
}

// INVALID: 2 abstract methods (process + validate)!
// @FunctionalInterface
// interface BadChild extends Parent { void validate(); } // COMPILE ERROR!`,
    rubric: ['Covers all 3 valid inheritance patterns', 'Checks combined abstract method count == 1'],
    tags: ['FunctionalInterface', 'Inheritance'],
  }),
  q({
    questionId: 'CJ-FIN-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can a Functional Interface extend an interface that has multiple abstract methods?',
    hint: '**SUBTLE INTERVIEW TRAP!** **Normally NO** — *EXCEPT* if the child converts **all but one** of the parent’s abstract methods into **`default` methods!**',
    mentalModel:
      'Most people reflexively say “No!” — and if you give the **classic twist**, interviewers immediately grin! Normally, extending an interface with 2+ abstract methods leaves the child with 2+ abstract methods, so it’s **not** a Functional Interface. **HOWEVER, technically YES if the child overrides the extra abstract methods as `default` implementations**, leaving **EXACTLY ONE** abstract method unimplemented! That’s a clever adapter trick (for instance, turning a 2-method listener into a lambda-friendly single-method interface).',
    answerMarkdown: [
      '- **Usually:** **No** (inherits all abstract methods → fails SAM rule).',
      '- **Clever valid exception:** **Yes**, *if* the child provides **`default` implementations** for all extra parent abstract methods, leaving **exactly `1` abstract method** unimplemented!',
    ].join('\n'),
    codeSnippet: `interface MultiMethod {
    void onSuccess(String data);
    void onError(Throwable ex);
}

// Normally NOT functional — BUT providing a default body leaves ONLY 1 abstract method!
@FunctionalInterface
interface SuccessOnlyHandler extends MultiMethod {
    @Override
    default void onError(Throwable ex) {
        ex.printStackTrace(); // Implemented as default!
    }
    // Only onSuccess(String) remains abstract -> VALID @FunctionalInterface!
}

SuccessOnlyHandler handler = data -> System.out.println("OK: " + data);`,
    rubric: ['States normally No', 'Shows overriding extra abstract methods as default to restore SAM'],
    tags: ['FunctionalInterface', 'Inheritance', 'Trap'],
  }),
  q({
    questionId: 'CJ-FIN-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a Functional Interface and a normal interface?',
    hint: 'Compare **abstract method count, `@FunctionalInterface` annotation, lambda/method-reference compatibility, and typical design role**.',
    mentalModel:
      'Every Functional Interface *is* a normal Java interface — it just obeys **one strict constraint: exactly one abstract method**. A normal interface can have `0` (marker like `Serializable`), `1`, or `10` abstract methods (like `List` or `UserRepository`), and when it has 2+ methods you must implement it with a class or anonymous inner class. A Functional Interface is designed to represent a **single unit of behavior / action** that can be passed around cleanly as a **lambda or method reference**.',
    answerMarkdown: [
      '| Aspect | Functional Interface | Normal Interface |',
      '| :--- | :--- | :--- |',
      '| **Abstract methods** | **Strictly `1`** | Any number (`0`, `1`, `2+`) |',
      '| **Lambda / `::` compatible?** | **Yes** | Only if it happens to have 1 abstract method |',
      '| **`@FunctionalInterface`?** | Optional guardrail | Fails to compile if `0` or `2+` abstract methods |',
      '| **`default` / `static` / `private`?** | Yes | Yes |',
      '| **Typical role** | Single action / strategy / callback (`Predicate`, `Comparator`) | Multi-operation contract (`List`, `Repository`, `Service`) |',
    ].join('\n'),
    codeSnippet: `// Functional Interface -> single unit of behavior (lambda-ready!)
@FunctionalInterface
interface PriceFilter {
    boolean test(BigDecimal price);
}

PriceFilter underThousand = price -> price.compareTo(new BigDecimal("1000")) < 0;
System.out.println(underThousand.test(new BigDecimal("499"))); // true

// Normal Interface -> multi-method contract (needs an implementing class)
interface OrderService {
    String create(String sku, int qty);
    String findById(String id);
    void cancel(String id);
}`,
    rubric: ['Contrasts SAM vs multi-method contract, lambdas, and design roles'],
    tags: ['FunctionalInterface', 'Comparison'],
  }),
  q({
    questionId: 'CJ-FIN-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the relationship between Functional Interfaces and Lambda Expressions?',
    hint: '**Target typing**: Functional Interface defines the **contract (type & signature)**; Lambda provides the **inline implementation**!',
    mentalModel:
      'A **Functional Interface** is the **type contract**, and a **Lambda Expression** is the **inline implementation** of that contract’s single abstract method. Lambdas cannot exist in a vacuum in Java — the compiler always infers parameter types and return types from the **target Functional Interface**. Think of `Predicate<User>` as the method signature slot and `u -> u.isActive()` as the concise code you plug into it.',
    answerMarkdown: [
      '- Functional Interface = **target type** (defines parameter types, return type, checked exceptions).',
      '- Lambda Expression = **concrete inline body** implementing that single abstract method.',
      '- **No target = compile error:** `var f = x -> x + 1;` fails because there is no Functional Interface to infer from.',
    ].join('\n'),
    codeSnippet: `// Target Functional Interface supplies param type (String) & return type (Integer)!
Function<String, Integer> lengthOf = s -> s.length();
System.out.println(lengthOf.apply("Spring")); // 6

// Same syntax with a different target Functional Interface:
ToIntFunction<String> primitiveLen = s -> s.length(); // Avoids boxing Integer!
System.out.println(primitiveLen.applyAsInt("Spring")); // 6`,
    rubric: ['Explains target typing contract vs inline implementation'],
    tags: ['FunctionalInterface', 'Lambda'],
  }),
  q({
    questionId: 'CJ-FIN-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the built-in Functional Interfaces provided by Java 8?',
    hint: 'Group **`java.util.function`** cleanly into: **Core 4**, **Bi-variants**, **Operators**, and **Primitive specializations** (avoiding boxing overhead!).',
    mentalModel:
      'Java 8 added **43 Functional Interfaces** in **`java.util.function`** — and organizing them into **4 families** makes them trivial to remember in an interview: **(1) Core 4:** `Predicate<T>`, `Function<T, R>`, `Consumer<T>`, `Supplier<T>`. **(2) Two-arg `Bi` variants:** `BiPredicate<T, U>`, `BiFunction<T, U, R>`, `BiConsumer<T, U>`. **(3) Same-type Operators:** `UnaryOperator<T>` (`T → T`), `BinaryOperator<T>` (`(T, T) → T`). **(4) Primitive specializations:** `IntPredicate`, `IntFunction`, `ToIntFunction`, `IntConsumer`, `IntSupplier`, `IntBinaryOperator` (plus `Long*` & `Double*` — eliminating autoboxing overhead in tight loops!). Plus pre-Java-8 classics: `Runnable`, `Callable<V>`, `Comparator<T>`.',
    answerMarkdown: [
      '| Category | Interfaces | Method |',
      '| :--- | :--- | :--- |',
      '| **Core 4** | `Predicate<T>`, `Function<T,R>`, `Consumer<T>`, `Supplier<T>` | `test`, `apply`, `accept`, `get` |',
      '| **Bi-variants (2 args)** | `BiPredicate<T,U>`, `BiFunction<T,U,R>`, `BiConsumer<T,U>` | `test`, `apply`, `accept` |',
      '| **Operators (same type)** | `UnaryOperator<T>`, `BinaryOperator<T>` | `apply` |',
      '| **Primitive (no boxing!)** | `IntPredicate`, `ToIntFunction<T>`, `IntConsumer`, `IntSupplier`, `IntBinaryOperator` *(+ `Long`/`Double`)* | `test`, `applyAsInt`, `accept`, `getAsInt`, `applyAsInt` |',
      '| **Pre-Java 8** | `Runnable`, `Callable<V>`, `Comparator<T>` | `run`, `call`, `compare` |',
    ].join('\n'),
    codeSnippet: `// Primitive specializations avoid boxing 1,000,000 ints into heap Integer objects!
IntPredicate isEven    = n -> (n & 1) == 0;
IntBinaryOperator add  = Integer::sum;
ToIntFunction<String> len = String::length;

System.out.println(isEven.test(42));      // true (zero boxing!)
System.out.println(add.applyAsInt(3, 7)); // 10   (zero boxing!)
System.out.println(len.applyAsInt("hi")); // 2    (zero boxing!)`,
    rubric: ['Covers Core 4, Bi-variants, Operators, and Primitive specializations'],
    tags: ['FunctionalInterface', 'Java8'],
  }),
  q({
    questionId: 'CJ-FIN-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Predicate`, `Function`, `Consumer`, and `Supplier`?',
    hint: 'Memorize the **input → output signature + method name + exact `Stream` / `Optional` home** for each of the Big 4!',
    mentalModel:
      'I map each one directly to a single verb and where you see it every day in Java Streams & `Optional`: **`Predicate<T>` (`T → boolean`, `test`)** *tests* a condition — used in **`filter()`** and `removeIf()`. **`Function<T, R>` (`T → R`, `apply`)** *transforms* one value into another — used in **`map()`** and `flatMap()`. **`Consumer<T>` (`T → void`, `accept`)** *consumes* a value for a side effect (print, log, save) — used in **`forEach()`** and `ifPresent()`. **`Supplier<T>` (`() → T`, `get`)** *supplies/creates* a value lazily with zero input — used in **`orElseGet()`** and `Stream.generate()`.',
    answerMarkdown: [
      '| Interface | Signature | Abstract Method | Where You Use It |',
      '| :--- | :--- | :--- | :--- |',
      '| **`Predicate<T>`** | `T → boolean` | `boolean test(T t)` | `stream.filter()`, `list.removeIf()` |',
      '| **`Function<T, R>`** | `T → R` | `R apply(T t)` | `stream.map()`, `map.computeIfAbsent()` |',
      '| **`Consumer<T>`** | `T → void` | `void accept(T t)` | `forEach()`, `Optional.ifPresent()` |',
      '| **`Supplier<T>`** | `() → T` | `T get()` | `Optional.orElseGet()`, `Stream.generate()` |',
    ].join('\n'),
    codeSnippet: `Predicate<Integer> isPositive = n -> n > 0;        // T -> boolean
Function<Integer, String> fmt = n -> "₹" + n;      // T -> R
Consumer<String> print        = System.out::println; // T -> void
Supplier<Integer> random      = () -> ThreadLocalRandom.current().nextInt(100); // () -> T

if (isPositive.test(random.get())) {
    print.accept(fmt.apply(500)); // "₹500"
}`,
    rubric: ['Exact input/output, abstract method name, and Stream/Optional use for all 4'],
    tags: ['FunctionalInterface', 'Comparison'],
  }),
  q({
    questionId: 'CJ-FIN-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Predicate<T>` and `BiPredicate<T, U>`?',
    hint: '**1 input (`T`)** vs **2 inputs (`T, U`)** — both return primitive **`boolean`** via `test(...)` and support `and()`, `or()`, `negate()`!',
    mentalModel:
      'Both test a condition and return a **`boolean`** via **`test()`** — the only difference is **arity** (number of inputs). **`Predicate<T>`** evaluates **one** argument (`test(T t)`), like checking if a single order is paid. **`BiPredicate<T, U>`** evaluates **two** arguments together (`test(T t, U u)`), like checking if a `(userRole, action)` pair is authorized or if `(price, limit)` is within budget! Both include `and()`, `or()`, and `negate()` default methods.',
    answerMarkdown: [
      '- **`Predicate<T>`:** `boolean test(T t)` — 1 input (e.g., `order -> order.isPaid()`).',
      '- **`BiPredicate<T, U>`:** `boolean test(T t, U u)` — 2 inputs of same or different types (e.g., `(user, minAge) -> user.age() >= minAge`).',
      '- **Shared helpers:** `and()`, `or()`, `negate()`.',
    ].join('\n'),
    codeSnippet: `// Predicate<T>: T -> boolean (test)
Predicate<String> isLong = s -> s.length() > 5;
System.out.println("isLong: " + isLong.test("Spring"));         // true

// BiPredicate<T, U>: (T, U) -> boolean (test)
BiPredicate<String, Integer> longerThan = (s, min) -> s.length() > min;
System.out.println("longerThan: " + longerThan.test("Spring", 4)); // true
System.out.println("longerThan: " + longerThan.test("Java", 4));   // false`,
    rubric: ['Contrasts 1-arg vs 2-arg test() returning boolean'],
    tags: ['FunctionalInterface', 'Predicate'],
  }),
  q({
    questionId: 'CJ-FIN-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Function<T, R>` and `BiFunction<T, U, R>`?',
    hint: '**1 input (`T → R`)** vs **2 inputs (`(T, U) → R`)** — plus mention **`compose()`** exists on `Function` only (not `BiFunction`!).',
    mentalModel:
      '**`Function<T, R>`** transforms **1 input** into a result (`R apply(T t)`), like `User → UserDto`. **`BiFunction<T, U, R>`** combines **2 inputs** into a result (`R apply(T t, U u)`), like `(price, taxRate) → finalPrice` — and it’s the exact type expected by **`Map.merge()`** and **`Map.compute()`**! *(Nice bonus detail: `Function` has both `andThen()` and `compose()`, whereas **`BiFunction` has `andThen()` only** — because a single-output function can’t feed two separate arguments into `compose()`!)*',
    answerMarkdown: [
      '| Aspect | `Function<T, R>` | `BiFunction<T, U, R>` |',
      '| :--- | :--- | :--- |',
      '| **Inputs** | **1** (`T`) | **2** (`T, U`) |',
      '| **Method** | `R apply(T t)` | `R apply(T t, U u)` |',
      '| **Chaining** | `andThen()` **and `compose()`** | `andThen()` **only** |',
      '| **JDK example** | `Stream.map()` | `Map.compute()`, `Map.merge()` |',
    ].join('\n'),
    codeSnippet: `// Function<T, R>: 1 input -> 1 output
Function<String, Integer> len = String::length;
System.out.println("length: " + len.apply("Java")); // 4

// BiFunction<T, U, R>: 2 inputs -> 1 output (used by Map.merge & Map.compute!)
BiFunction<BigDecimal, BigDecimal, BigDecimal> addTax =
    (price, rate) -> price.multiply(BigDecimal.ONE.add(rate));
System.out.println("with tax: " + addTax.apply(new BigDecimal("100"), new BigDecimal("0.18"))); // 118.00`,
    rubric: ['Compares 1-arg vs 2-arg apply()', 'Bonus: notes BiFunction lacks compose()'],
    tags: ['FunctionalInterface', 'Function'],
  }),
  q({
    questionId: 'CJ-FIN-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Consumer<T>` and `Supplier<T>`?',
    hint: '**Opposite data flow!** `Consumer`: **takes `T`, returns nothing** (`accept`) — side effect! `Supplier`: **takes nothing, returns `T`** (`get`) — lazy producer!',
    mentalModel:
      'They are exact **opposites**! **`Consumer<T>`** *takes* an input and returns **`void`** (`void accept(T t)`) — you use it for **side effects** like logging, printing, publishing an event, or saving to a DB (`forEach`, `Optional.ifPresent`). **`Supplier<T>`** takes **no input** and *returns* a value (`T get()`) — you use it as a **lazy factory/generator** (`Optional.orElseGet`, lazy log messages, generating IDs/timestamps)!',
    answerMarkdown: [
      '| Aspect | `Consumer<T>` | `Supplier<T>` |',
      '| :--- | :--- | :--- |',
      '| **Input** | **1 argument (`T`)** | **None (`()`)** |',
      '| **Output** | **`void`** (no return) | **`T`** (returns a value) |',
      '| **Method** | `void accept(T t)` | `T get()` |',
      '| **Chaining** | `andThen(Consumer)` | None |',
      '| **Typical use** | Print, log, persist, notify | Lazy default, factory, random/ID generator |',
    ].join('\n'),
    codeSnippet: `// Consumer<T>: takes 1 input, returns void (side effects: log/print/save)
Consumer<String> log = msg -> System.out.println("[LOG] " + msg);

// Supplier<T>: takes NO input, returns T (lazy factory/generator)
Supplier<String> idGen = () -> UUID.randomUUID().toString();

String orderId = idGen.get();
log.accept("Created order " + orderId);`,
    rubric: ['Contrasts input/output direction, accept() vs get(), and lazy vs side-effect uses'],
    tags: ['FunctionalInterface', 'Consumer', 'Supplier'],
  }),
  q({
    questionId: 'CJ-FIN-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the `UnaryOperator` and `BinaryOperator` Functional Interfaces?',
    hint: '**Same-type specializations!** `UnaryOperator<T>` extends **`Function<T, T>`**; `BinaryOperator<T>` extends **`BiFunction<T, T, T>`** (plus `minBy`/`maxBy`!).',
    mentalModel:
      'They are crisp shorthand specializations when **all inputs and the output share the exact same type `T`**: **`UnaryOperator<T>`** extends **`Function<T, T>`** (`T → T`), perfect for transformations like `String::trim` or `List.replaceAll(s -> s.toUpperCase())`. **`BinaryOperator<T>`** extends **`BiFunction<T, T, T>`** (`(T, T) → T`), perfect for folding/combining like `Stream.reduce(0, Integer::sum)` or `Map.merge()` — and it even comes with two handy static helpers: **`BinaryOperator.minBy(cmp)`** and **`BinaryOperator.maxBy(cmp)`**!',
    answerMarkdown: [
      '- **`UnaryOperator<T>` extends `Function<T, T>`:** `T apply(T t)` — e.g., `list.replaceAll(String::toUpperCase)`.',
      '- **`BinaryOperator<T>` extends `BiFunction<T, T, T>`:** `T apply(T t1, T t2)` — e.g., `stream.reduce(0, Integer::sum)`.',
      '- **Static helpers on `BinaryOperator`:** `minBy(Comparator)` and `maxBy(Comparator)`.',
      '- **Primitive cousins:** `IntUnaryOperator`, `IntBinaryOperator`, `LongBinaryOperator`, `DoubleUnaryOperator`.',
    ].join('\n'),
    codeSnippet: `// UnaryOperator<T>: same input & output type (used by List.replaceAll!)
UnaryOperator<String> normalize = s -> s.trim().toLowerCase(Locale.ROOT);
List<String> emails = new ArrayList<>(List.of("  A@X.COM "));
emails.replaceAll(normalize); // ["a@x.com"]

// BinaryOperator<T>: two T inputs -> one T output (used by Stream.reduce!)
BinaryOperator<Integer> sum = Integer::sum;
int total = List.of(10, 20, 30).stream().reduce(0, sum); // 60

// Built-in static helper:
BinaryOperator<Employee> higherPaid = BinaryOperator.maxBy(Comparator.comparing(Employee::salary));`,
    rubric: ['Links UnaryOperator -> Function<T,T> and BinaryOperator -> BiFunction<T,T,T>', 'Mentions replaceAll/reduce or minBy/maxBy'],
    tags: ['FunctionalInterface', 'Operators'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-FIN-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you create a custom Functional Interface to calculate the sum of two integers?',
    hint: 'Create `@FunctionalInterface interface IntAdder { int add(int a, int b); }` — and mention **`IntBinaryOperator`** already exists in the JDK so you avoid reinventing it in real apps!',
    mentalModel:
      'I create a clean **`@FunctionalInterface`** with one abstract method **`int add(int a, int b)`**, implement it inline as `(a, b) -> a + b` (or **`Integer::sum`**!), and then drop a quick senior note: in production code, I’d actually reuse the JDK’s built-in **`IntBinaryOperator`** (zero boxing!) unless a domain-specific name adds real business clarity.',
    answerMarkdown: [
      '- Define `@FunctionalInterface interface IntAdder { int add(int a, int b); }`.',
      '- Implement with `(a, b) -> a + b` or `Integer::sum`.',
      '- **JDK reuse tip:** `IntBinaryOperator` already has `int applyAsInt(int, int)` with zero autoboxing!',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
interface IntAdder {
    int add(int a, int b);
}

IntAdder adder = (a, b) -> a + b;            // Or method ref: Integer::sum
System.out.println(adder.add(15, 25));       // 40

// Built-in JDK equivalent (zero custom interface needed, zero boxing!):
IntBinaryOperator jdkAdder = Integer::sum;
System.out.println(jdkAdder.applyAsInt(15, 25)); // 40`,
    rubric: ['Valid @FunctionalInterface + lambda/Integer::sum', 'Mentions built-in IntBinaryOperator'],
    tags: ['FunctionalInterface', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FIN-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you use `Predicate` to filter employees whose salary is greater than ₹50,000?',
    hint: 'Show a **reusable `Predicate<Employee>`** composed with **`.and()`** (e.g., active + salary > 50,000!) inside `stream().filter(...)`.',
    mentalModel:
      'Define a clean, named **`Predicate<Employee> highEarner = e -> e.salary().compareTo(new BigDecimal("50000")) > 0;`**. Naming the `Predicate` pays off immediately because it makes `.filter(highEarner)` self-documenting AND lets you **compose** rules cleanly using **`.and()`**, **`.or()`**, and **`.negate()`** (for example, `highEarner.and(isActive)`)!',
    answerMarkdown: [
      '- Declare `Predicate<Employee> highEarner = e -> e.salary().compareTo(limit) > 0;`.',
      '- Pass straight into `employees.stream().filter(highEarner).toList()`.',
      '- **Composition bonus:** Combine with `Predicate.and()`, `or()`, or `Predicate.not()`.',
    ].join('\n'),
    codeSnippet: `record Employee(int id, String name, BigDecimal salary, boolean active) {}

BigDecimal limit = new BigDecimal("50000");
Predicate<Employee> highEarner = e -> e.salary() != null && e.salary().compareTo(limit) > 0;
Predicate<Employee> isActive   = Employee::active;

List<Employee> result = employees.stream()
    .filter(highEarner.and(isActive)) // Composable Predicate logic!
    .toList();`,
    rubric: ['Defines Predicate<Employee> and uses it inside filter()', 'Uses BigDecimal.compareTo or null check'],
    tags: ['FunctionalInterface', 'Predicate', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FIN-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you use `Function` to convert a list of employee names into uppercase?',
    hint: '**`Function<String, String> toUpper = String::toUpperCase;`** chained inside `stream().map(...)` (plus **`.andThen()`** to trim first, and `Locale.ROOT`!).',
    mentalModel:
      'Create **`Function<String, String> toUpper = s -> s.toUpperCase(Locale.ROOT)`** (using `Locale.ROOT` avoids subtle Turkish-locale bugs with `"i".toUpperCase()`!) and pass it into `names.stream().map(toUpper).toList()`! You can even chain `Function<String, String> normalize = trim.andThen(toUpper)` to trim whitespace before uppercasing in one clean pass.',
    answerMarkdown: [
      '- Define `Function<String, String> toUpper = s -> s.toUpperCase(Locale.ROOT);` (or `String::toUpperCase`).',
      '- Transform cleanly with `names.stream().map(toUpper).toList()`.',
      '- **Bonus:** Chain `trim.andThen(toUpper)` with `Function.andThen()`.',
    ].join('\n'),
    codeSnippet: `List<String> names = List.of("asha", " ravi ", "Meera");

Function<String, String> trim    = String::trim;
Function<String, String> toUpper = s -> s.toUpperCase(Locale.ROOT); // Locale-safe!

List<String> upperNames = names.stream()
    .filter(Objects::nonNull)
    .map(trim.andThen(toUpper)) // Chained Functions!
    .toList();                  // ["ASHA", "RAVI", "MEERA"]`,
    rubric: ['Uses Function inside stream().map()', 'Notes Locale.ROOT or andThen()'],
    tags: ['FunctionalInterface', 'Function', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FIN-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you use `Consumer` to print employee details without returning a value?',
    hint: '**`Consumer<Employee>`** takes `Employee`, returns `void` — show **`andThen()` chaining** (print + audit log!) inside **`forEach()`**!',
    mentalModel:
      'Define **`Consumer<Employee> printDetails = e -> System.out.println(...)`**, then pass it straight to **`employees.forEach(printDetails)`**. A super clean bonus trick is **`Consumer.andThen()`**: you can chain `printDetails.andThen(auditLog)` to run multiple side effects on each element cleanly without cluttering a loop!',
    answerMarkdown: [
      '- Define `Consumer<Employee> printer = e -> System.out.println(e.name() + ": ₹" + e.salary());`.',
      '- Invoke via `employees.forEach(printer)` (or directly `printer.accept(emp)`).',
      '- **Bonus:** Chain side effects with `printer.andThen(auditConsumer)`.',
    ].join('\n'),
    codeSnippet: `Consumer<Employee> printDetails = e ->
    System.out.println(e.id() + " | " + e.name() + " | ₹" + e.salary());

Consumer<Employee> auditLog = e ->
    System.out.println("  [audit] viewed employee " + e.id());

// Single consumer:
employees.forEach(printDetails);

// Chained consumers via default andThen():
employees.forEach(printDetails.andThen(auditLog));`,
    rubric: ['Uses Consumer<Employee> with forEach() or accept()', 'Shows void/side-effect semantics'],
    tags: ['FunctionalInterface', 'Consumer', 'Scenario'],
  }),
  q({
    questionId: 'CJ-FIN-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you use `Supplier` to generate a random number without accepting any input?',
    hint: '**`Supplier<Integer>`** (or primitive **`IntSupplier`**!) backed by **`ThreadLocalRandom.current()`** (better than `Math.random()` / shared `Random` in multithreaded apps!).',
    mentalModel:
      'Define **`Supplier<Integer> randomNum = () -> ThreadLocalRandom.current().nextInt(1, 101);`** and call **`randomNum.get()`** (or pass it to `Stream.generate(randomNum).limit(5)`!). I prefer **`ThreadLocalRandom.current()`** over `new Random()` because it has **zero lock/CAS contention** across threads! And for tight numeric loops, **`IntSupplier`** avoids boxing `int → Integer`.',
    answerMarkdown: [
      '- **`Supplier<Integer>`:** `() -> ThreadLocalRandom.current().nextInt(1, 101)` → call `.get()`.',
      '- **Zero-boxing variant:** **`IntSupplier`** → call `.getAsInt()`.',
      '- **Stream combo:** `Stream.generate(randomNum).limit(5).toList()`.',
    ].join('\n'),
    codeSnippet: `// Boxed Supplier<Integer> (zero contention across threads via ThreadLocalRandom!):
Supplier<Integer> random1to100 = () -> ThreadLocalRandom.current().nextInt(1, 101);
System.out.println(random1to100.get());

// Generate 5 random numbers lazily:
List<Integer> five = Stream.generate(random1to100).limit(5).toList();

// Primitive IntSupplier (avoids autoboxing overhead!):
IntSupplier fastRandom = () -> ThreadLocalRandom.current().nextInt(1, 101);
int n = fastRandom.getAsInt();`,
    rubric: ['Uses Supplier with zero args and get()', 'Uses ThreadLocalRandom or notes IntSupplier'],
    tags: ['FunctionalInterface', 'Supplier', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-FIN-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the output of:\n`Function<Integer, Integer> f = x -> x + 2; Function<Integer, Integer> g = x -> x * 3; System.out.println(f.compose(g).apply(4) + ", " + f.andThen(g).apply(4));`?',
    hint: '**`f.compose(g)`** runs **`g` FIRST**, then `f` (`f(g(4))`)! **`f.andThen(g)`** runs **`f` FIRST**, then `g` (`g(f(4))`)!',
    mentalModel:
      'Easy way to never confuse these two: **`andThen`** reads left-to-right (`f` **and then** `g`), so `g(f(4)) = (4 + 2) * 3 = 18`. **`compose`** reads mathematically (`f ∘ g`, i.e., `f(g(x))`), running `g` **first**, so `f(g(4)) = (4 * 3) + 2 = 14`! Output: **`14, 18`**.',
    answerMarkdown: '`f.compose(g).apply(4)` = `f(g(4))` = `(4 × 3) + 2` = **`14`**. `f.andThen(g).apply(4)` = `g(f(4))` = `(4 + 2) × 3` = **`18`**.',
    codeSnippet: `Function<Integer, Integer> f = x -> x + 2;
Function<Integer, Integer> g = x -> x * 3;

// f.compose(g): runs g FIRST, THEN f  ->  f(g(4)) = (4 * 3) + 2 = 14
int composed = f.compose(g).apply(4);

// f.andThen(g): runs f FIRST, THEN g  ->  g(f(4)) = (4 + 2) * 3 = 18
int chained  = f.andThen(g).apply(4);

System.out.println(composed + ", " + chained); // Output: 14, 18`,
    options: [
      { id: 'A', text: '`18, 14`' },
      { id: 'B', text: '`14, 18`' },
      { id: 'C', text: '`14, 14`' },
      { id: 'D', text: '`18, 18`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes Function.compose vs andThen execution order'],
    tags: ['FunctionalInterface', 'Function', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-FIN-022',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does `java.util.function` include **`IntPredicate`**, **`ToIntFunction`**, and **`IntBinaryOperator`** instead of using only generic interfaces?',
    hint: 'Think about processing 10 million `int` values in a Stream!',
    mentalModel:
      'Java generics work on **reference types only** (`Predicate<Integer>`), forcing every primitive `int` to be **boxed into a ~16B heap `Integer` and unboxed back**! Primitive functional interfaces (`IntPredicate`, `IntFunction`, `ToIntFunction`, `IntBinaryOperator`) operate directly on raw **`int` / `long` / `double`**, eliminating massive heap allocation and GC churn!',
    answerMarkdown: 'To **avoid autoboxing/unboxing overhead** and heap allocations when working with `int`, `long`, and `double` primitives.',
    codeSnippet: `// Avoids boxing 1,000,000 ints into heap Integer objects!
IntPredicate even = n -> (n & 1) == 0;
long count = IntStream.range(0, 1_000_000)
    .filter(even) // Stays primitive int the entire time!
    .count();
System.out.println("Even count: " + count); // 500000`,
    options: [
      { id: 'A', text: 'Because generics cannot be used inside `java.util.function`' },
      { id: 'B', text: 'To avoid autoboxing/unboxing overhead and extra heap allocations for primitives' },
      { id: 'C', text: 'To make lambdas thread-safe automatically' },
      { id: 'D', text: 'To support checked exceptions inside lambdas' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains avoiding autoboxing/GC overhead for primitives'],
    tags: ['FunctionalInterface', 'Performance', 'MCQ'],
  }),
  q({
    questionId: 'CJ-FIN-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement about **`BiFunction<T, U, R>`** is **true**?',
    hint: 'Compare its default chaining methods against **`Function<T, R>`**!',
    mentalModel:
      '`BiFunction` has **`andThen(Function<? super R, ? extends V>)`** — because once `BiFunction` produces its **single** output `R`, a regular `Function` can transform `R → V`. It does **NOT** have `compose()`, because a single function returns only 1 value, not the 2 separate inputs `(T, U)` a `BiFunction` needs!',
    answerMarkdown: '`BiFunction` provides **`andThen()`** (taking a `Function` on its single return value) and does **not** have `compose()`.',
    codeSnippet: `// BiFunction HAS andThen() (chains a Function onto its single return value R):
BiFunction<Integer, Integer, Integer> sum = Integer::sum;
BiFunction<Integer, Integer, String> sumText = sum.andThen(n -> "Sum=" + n);
System.out.println(sumText.apply(3, 4)); // "Sum=7"

// BiFunction does NOT have compose() (a single Function cannot supply 2 args!)`,
    options: [
      { id: 'A', text: '`BiFunction` has both `compose()` and `andThen()`' },
      { id: 'B', text: '`BiFunction` has `andThen()` only, not `compose()`' },
      { id: 'C', text: '`BiFunction` cannot return `void` or `String`' },
      { id: 'D', text: '`BinaryOperator` is a parent interface of `BiFunction`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows BiFunction has andThen() only'],
    tags: ['FunctionalInterface', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-FIN-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of these standard JDK Functional Interfaces declares a **`throws Exception`** checked exception on its abstract method?',
    hint: 'Compare **`Runnable.run()`** vs **`Callable.call()`** vs **`Supplier.get()`**!',
    mentalModel:
      'Huge real-world Streams & `ExecutorService` gotcha! `Runnable`, `Supplier`, `Function`, `Consumer`, and `Predicate` do **NOT** declare checked exceptions — so throwing `IOException` inside them fails to compile! **`Callable<V>`** declares **`V call() throws Exception;`**, making it the go-to interface for tasks submitted to `ExecutorService.submit()` that throw checked exceptions!',
    answerMarkdown: '**`Callable<V>`** (`V call() throws Exception;`) allows checked exceptions directly; `Runnable`, `Supplier`, and `Consumer` do **not**.',
    codeSnippet: `// Compiles cleanly — Callable.call() declares 'throws Exception'!
Callable<String> readTask = () -> Files.readString(Path.of("data.txt"));

// Does NOT compile — Supplier.get() has NO throws clause!
// Supplier<String> bad = () -> Files.readString(Path.of("data.txt"));

// Workaround inside Streams/Supplier: wrap checked IOException in UncheckedIOException
Supplier<String> wrapped = () -> {
    try {
        return Files.readString(Path.of("data.txt"));
    } catch (IOException e) {
        throw new UncheckedIOException(e);
    }
};`,
    options: [
      { id: 'A', text: '`Runnable`' },
      { id: 'B', text: '`Supplier<T>`' },
      { id: 'C', text: '`Callable<V>`' },
      { id: 'D', text: '`Consumer<T>`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Identifies Callable.call() throws Exception'],
    tags: ['FunctionalInterface', 'Exceptions', 'MCQ', 'Trap'],
  }),
];
