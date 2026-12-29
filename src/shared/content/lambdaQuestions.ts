import type { Question } from '../types.js';

const TS = '2026-12-29T09:30:00.000Z';
const BATCH = 'CJ-LAM-24';
const CONCEPT = 'core-java.java-8-features.lambda-expressions';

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
    tags: ['Java8', 'Lambda', 'FunctionalProgramming'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const LAMBDA_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-LAM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Lambda Expression in Java, and why was it introduced in Java 8?',
    hint: '**Anonymous function** (no name, no explicit return type, no class wrapper) enabling **concise behavior-passing, Streams, parallel processing, and cleaner APIs**!',
    mentalModel:
      'If an interviewer asks me this, I define a **lambda expression** as a concise **anonymous function** — a block of behavior you can pass directly to a method or store in a variable without wrapping it in a verbose anonymous inner class! Java 8 introduced lambdas for three big reasons: **(1) Cut boilerplate:** turning 6-line anonymous inner classes (like `Runnable` or `Comparator`) into 1 crystal-clear line. **(2) Enable the Stream API & functional pipelines:** passing behavior (`filter`, `map`, `reduce`) cleanly lets Java embrace declarative collection processing and easy parallelism. **(3) JVM efficiency under the hood:** instead of generating extra `.class` files on disk for every anonymous class, lambdas compile via **`invokedynamic`**, letting the JVM optimize allocations at runtime!',
    answerMarkdown: [
      '- **What it is:** An **anonymous function** implementing a **Functional Interface** (`(params) -> body`).',
      '- **Why Java 8 added it:**',
      '  1. Eliminate verbose **anonymous inner class** boilerplate.',
      '  2. Enable **passing behavior as data** (powering `Stream`, `Optional`, `CompletableFuture`, `List.sort`).',
      '  3. Cleaner declarative code that composes and parallelizes easily.',
      '  4. Smarter bytecode via **`invokedynamic`** (no extra `.class` files generated per lambda!).',
    ].join('\n'),
    codeSnippet: `// WITHOUT Lambda (pre-Java 8 anonymous inner class — noisy boilerplate!):
Comparator<String> oldCmp = new Comparator<String>() {
    @Override
    public int compare(String a, String b) {
        return Integer.compare(a.length(), b.length());
    }
};

// WITH Lambda (Java 8+ — crisp, readable, compiles via invokedynamic!):
Comparator<String> newCmp = (a, b) -> Integer.compare(a.length(), b.length());

List<String> words = new ArrayList<>(List.of("spring", "ai", "java"));
words.sort(newCmp);
System.out.println(words); // [ai, java, spring]`,
    rubric: ['Defines anonymous function', 'Lists boilerplate reduction, Streams/behavior passing, and invokedynamic'],
    tags: ['Lambda', 'Java8', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-LAM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the syntax of a Lambda Expression?',
    hint: '**`(parameters) -> expression`** or **`(parameters) -> { statements; return ...; }`** — cover all shorthand rules (0, 1, multiple params; type inference; single expression vs block)!',
    mentalModel:
      'Every lambda has **three parts**: `(parameters)` + the **arrow token `->`** + the **body**. From there, it’s just four quick simplification rules: **(1)** empty `()` for zero params; **(2)** omit parentheses when there’s **one untyped parameter** (`x -> x * 2`); **(3)** omit parameter types — the compiler infers them from the target functional interface (or add `var` in Java 11+ if you need annotations like `@NonNull`!); and **(4)** omit `{}` and **`return`** when the body is a **single expression** (if you *do* write `{}`, you must add `;` and an explicit `return` for non-`void` targets!).',
    answerMarkdown: [
      '| Form | Example | Rule |',
      '| :--- | :--- | :--- |',
      '| Zero params | `() -> System.out.println("Hi")` | Empty `()` required |',
      '| One param (inferred) | `s -> s.toUpperCase()` | `()` optional |',
      '| Multiple params | `(a, b) -> a + b` | `()` required |',
      '| Explicit types / `var` | `(@NonNull var x, var y) -> x + y` | All-or-nothing (cannot mix typed & untyped!) |',
      '| Multi-statement block | `(a, b) -> { int s = a + b; return s; }` | `{}` + `;` + explicit `return` required |',
    ].join('\n'),
    codeSnippet: `Runnable r = () -> System.out.println("Running");          // 0 params
Predicate<String> nonEmpty = s -> !s.isBlank();              // 1 param, no parens
BinaryOperator<Integer> add = (a, b) -> a + b;               // 2 params, implicit return

BinaryOperator<Integer> safeAdd = (a, b) -> {                // Block body needs {} and return!
    if (a == null || b == null) return 0;
    return a + b;
};

// INVALID: cannot mix typed and untyped params!
// (int a, b) -> a + b; // Compile error!`,
    rubric: ['Shows 3 parts (params, ->, body)', 'Covers (), type inference, and {} + return rules'],
    tags: ['Lambda', 'Syntax'],
  }),
  q({
    questionId: 'CJ-LAM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Functional Interface in Java?',
    hint: 'An interface with **EXACTLY ONE abstract method (SAM)** — may have **any number** of `default`, `static`, `private` (Java 9+), and redeclared `Object` methods!',
    mentalModel:
      'A **Functional Interface** is any interface with **exactly ONE abstract method** (also called a **SAM — Single Abstract Method** interface). It can freely include **any number of `default` methods**, **`static` helper methods**, Java 9 **`private` methods**, and even redeclared **`java.lang.Object` methods** (like `Comparator` redeclaring `boolean equals(Object)`!) — because none of those add an extra unimplemented abstract method. Classic built-in examples in `java.util.function` are **`Predicate<T>`**, **`Function<T, R>`**, **`Consumer<T>`**, and **`Supplier<T>`**, plus older ones like `Runnable`, `Callable<V>`, and `Comparator<T>`.',
    answerMarkdown: [
      '- **Rule:** **Exactly 1 abstract method** (SAM).',
      '- **Allowed extras:** Unlimited `default`, `static`, `private` (Java 9+), and `Object` method overrides (`equals`, `toString`, `hashCode`).',
      '- **Big 4 in `java.util.function`:**',
      '  - `Predicate<T>`: `T -> boolean` (`test`)',
      '  - `Function<T, R>`: `T -> R` (`apply`)',
      '  - `Consumer<T>`: `T -> void` (`accept`)',
      '  - `Supplier<T>`: `() -> T` (`get`)',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
public interface DiscountPolicy {
    double apply(double amount);                    // EXACTLY 1 abstract method!

    default double applyTwice(double amount) {      // default method OK
        return apply(apply(amount));
    }
    static DiscountPolicy none() {                  // static method OK
        return amount -> amount;
    }
}`,
    rubric: ['Defines SAM (exactly 1 abstract method)', 'Mentions default/static/Object methods & core java.util.function types'],
    tags: ['Lambda', 'FunctionalInterface'],
  }),
  q({
    questionId: 'CJ-LAM-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the relationship between Lambda Expressions and Functional Interfaces?',
    hint: '**Lambdas have NO standalone type in Java!** Their type is **inferred from the target Functional Interface** (whose single abstract method supplies the signature!).',
    mentalModel:
      'Think of a **Functional Interface as the *socket*** and a **Lambda Expression as the *plug***! In Java, a lambda expression **does NOT have a type by itself** — you can’t write `var f = x -> x + 1;`. The compiler uses **target typing**: it looks at the Functional Interface expected by the variable, parameter, or return type, checks that there is **exactly one abstract method**, and verifies that the lambda’s parameter count, types, and return type match that method! That’s why a **single** lambda like `() -> "hi"` can represent *any* compatible Functional Interface (`Supplier<String>`, `Callable<String>`, or your own custom `MessageProvider`).',
    answerMarkdown: [
      '- **Target typing:** A lambda’s type comes strictly from the **Functional Interface** expected at its assignment/call site.',
      '- **Why `var` fails:** `var f = () -> 42;` won’t compile — there’s no target Functional Interface!',
      '- **1-to-many flexibility:** The exact same lambda syntax `x -> x * 2` can satisfy `Function<Integer, Integer>`, `IntUnaryOperator`, or a custom `Transformer`.',
      '- **Cannot implement abstract classes:** Lambdas work **only** with Functional *Interfaces*, never abstract classes (even with 1 abstract method!).',
    ].join('\n'),
    codeSnippet: `// Same lambda satisfies DIFFERENT Functional Interfaces via target typing:
Supplier<String> sup = () -> "Hello";
Callable<String> cal = () -> "Hello";

System.out.println(sup.get());  // "Hello"
// cal.call() returns "Hello" (declares throws Exception!)

// COMPILE ERROR: no target Functional Interface for 'var'!
// var fn = () -> "Hello";

// Explicit cast resolves overload ambiguity if needed:
// executor.submit((Callable<String>) () -> "Hello");`,
    rubric: ['Explains target typing', 'Notes var failure & abstract class limitation'],
    tags: ['Lambda', 'FunctionalInterface'],
  }),
  q({
    questionId: 'CJ-LAM-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the `@FunctionalInterface` annotation, and why is it used?',
    hint: '**Optional compile-time safety net** (like `@Override`) — ensures the interface keeps **exactly 1 abstract method** and documents intent for future devs!',
    mentalModel:
      '**`@FunctionalInterface`** is an **optional** compiler-checked annotation (just like `@Override`!). You don’t *need* it for an interface to work with lambdas — any interface with 1 abstract method already qualifies. We add it for **two critical reasons**: **(1) Compile-time guardrail:** if a teammate later accidentally adds a *second* abstract method (breaking every lambda caller across the codebase!), the compiler **immediately fails on the interface itself**. **(2) Self-documenting API contract:** it clearly signals to users (and generates a Javadoc badge) that this interface is designed to be implemented via lambdas.',
    answerMarkdown: [
      '- **Required for lambdas?** **No** (optional, just like `@Override`).',
      '- **What it enforces:** Causes a **compile error** if the interface has **`0` abstract methods** or **`2+` abstract methods**.',
      '- **Bonus benefit:** Protects public APIs from accidental breaking changes + clarifies design intent in Javadoc.',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
interface Validator<T> {
    boolean isValid(T value); // The ONE abstract method

    // Uncommenting a 2nd abstract method triggers an immediate COMPILE ERROR!
    // String errorMessage();
}

Validator<String> nonBlank = s -> s != null && !s.isBlank();
System.out.println(nonBlank.isValid("Java")); // true
System.out.println(nonBlank.isValid("   "));  // false`,
    rubric: ['Clarifies annotation is optional', 'Explains compile-time guardrail (0 or 2+ abstract methods) + intent'],
    tags: ['Lambda', 'FunctionalInterface', 'Annotations'],
  }),
  q({
    questionId: 'CJ-LAM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a Functional Interface have multiple abstract methods?',
    hint: '**No** — by definition, **only 1 abstract method**! *(Subtle nuance: redeclaring `java.lang.Object` methods like `equals()`/`toString()` doesn’t count toward the limit!)*',
    mentalModel:
      '**No.** A Functional Interface must have **exactly one** abstract method — because if it had two, the compiler wouldn’t know *which* method your lambda expression was implementing! *(Smart nuance to drop: redeclaring methods from `java.lang.Object` — like `boolean equals(Object obj)` in `Comparator<T>` — does **NOT** count as a second abstract method, because every object already inherits an implementation from `Object`!)*',
    answerMarkdown: [
      '- **Answer:** **No** (adding a 2nd abstract method makes it a regular interface and breaks all lambdas!).',
      '- **With `@FunctionalInterface`:** Compile error (`Multiple non-overriding abstract methods found`).',
      '- **Exception that doesn’t count:** Public methods matching `java.lang.Object` (`equals`, `hashCode`, `toString`) — e.g., `Comparator<T>` redeclares `equals(Object)` and stays a `@FunctionalInterface`!',
      '- **Inheritance case:** A child interface extending a functional interface *stays* functional only if it adds **no new** abstract methods (or overrides the parent’s method identically).',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
public interface MyComparator<T> {
    int compare(T a, T b);          // The ONE abstract method

    @Override
    boolean equals(Object obj);     // From java.lang.Object — does NOT count as #2!
}`,
    rubric: ['Answers No cleanly', 'Mentions Object method exception (Comparator.equals)'],
    tags: ['Lambda', 'FunctionalInterface', 'Trap'],
  }),
  q({
    questionId: 'CJ-LAM-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a Functional Interface have `default` and `static` methods?',
    hint: '**Yes — as many as you want!** They already have method bodies, so they don’t violate the Single Abstract Method rule (and `java.util.function` uses them heavily: `and()`, `andThen()`, `compose()`!).',
    mentalModel:
      '**Yes — unlimited `default` and `static` methods (plus Java 9+ `private` helper methods)!** Only *abstract* methods count toward the single-abstract-method rule. In fact, `default` and `static` methods are what make Java’s Functional Interfaces so composable: `Predicate` gives you **`and()`, `or()`, `negate()`**, `Function` gives you **`andThen()` and `compose()`**, and `Comparator` gives you **`comparing()`, `thenComparing()`, and `reversed()`** — all without breaking lambda compatibility!',
    answerMarkdown: [
      '- **`default` methods:** **Yes** — inherited/overridable instance behavior (e.g., `Predicate.and()`, `Function.andThen()`).',
      '- **`static` methods:** **Yes** — factory/helper utilities (e.g., `Predicate.not()`, `Function.identity()`).',
      '- **`private` methods (Java 9+):** **Yes** — reuse shared logic across `default`/`static` methods.',
    ].join('\n'),
    codeSnippet: `// default and static methods do NOT violate the Single Abstract Method rule!
Predicate<String> notNull  = Objects::nonNull;
Predicate<String> notBlank = s -> !s.isBlank();

// 'and()' is a default method on Predicate:
Predicate<String> valid = notNull.and(notBlank);
System.out.println(valid.test("Java")); // true
System.out.println(valid.test("   "));  // false

// 'not()' is a static method on Predicate (Java 11+):
Predicate<String> isBlank = Predicate.not(notBlank);
System.out.println(isBlank.test("  ")); // true`,
    rubric: ['Answers Yes with examples from java.util.function (and/andThen/not/identity)'],
    tags: ['Lambda', 'FunctionalInterface', 'Java8'],
  }),
  q({
    questionId: 'CJ-LAM-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Lambda Expressions and Anonymous Inner Classes?',
    hint: 'Hit all **5 killer differences**: **`this` binding**, **compiled bytecode (`invokedynamic` vs `.class` file)**, **scope/shadowing**, **state (fields)**, and **abstract classes / multi-method interfaces**!',
    mentalModel:
      'Interviewers *love* this question because it reveals whether you really understand how lambdas work under the hood! **(1) Meaning of `this`:** Inside an anonymous inner class, **`this` refers to the inner class instance itself**. Inside a lambda, **`this` refers to the *enclosing* class instance**! **(2) Compilation & memory:** An anonymous class generates a separate **`Outer$1.class` file** on disk and allocates a fresh object every time. A lambda compiles via **`invokedynamic`** (`LambdaMetafactory`) — **no extra `.class` file**, and non-capturing lambdas are reused as a **singleton**! **(3) Variable shadowing:** Anonymous classes create a new scope (can shadow enclosing local variables); lambdas share the enclosing scope (cannot redeclare a local variable with the same name). **(4) Capabilities:** Anonymous classes can hold mutable instance fields, extend **abstract classes**, and implement interfaces with **multiple abstract methods**; lambdas work *strictly* for **Functional Interfaces**!',
    answerMarkdown: [
      '| Aspect | Lambda Expression | Anonymous Inner Class |',
      '| :--- | :--- | :--- |',
      '| **What it can implement** | **Functional Interface only** (1 abstract method) | Any interface (1+ methods) **or abstract/concrete class** |',
      '| **What `this` refers to** | **Enclosing outer class** instance | The **anonymous inner class** instance itself |',
      '| **Bytecode / `.class` files** | **`invokedynamic`** (0 extra `.class` files!) | Generates **`Outer$1.class`** file on disk |',
      '| **Instance allocation** | Non-capturing lambda often cached as **singleton** | Allocates a **new object** every execution |',
      '| **Variable shadowing** | **Not allowed** (shares enclosing scope) | Allowed (introduces its own scope) |',
      '| **Can have instance fields?** | **No** (stateless or captures effectively final vars) | **Yes** |',
    ].join('\n'),
    codeSnippet: `public class ThisDemo {
    String name = "OuterClass";

    void test() {
        Runnable anon = new Runnable() {
            String name = "InnerClass";
            @Override public void run() {
                System.out.println(this.name); // "InnerClass" (this = anonymous object!)
            }
        };

        Runnable lambda = () -> {
            System.out.println(this.name);     // "OuterClass" (this = ThisDemo instance!)
        };

        anon.run();
        lambda.run();
    }
}`,
    rubric: ['Covers this keyword difference', 'Covers invokedynamic vs Outer$1.class', 'Covers scope/shadowing & abstract classes'],
    tags: ['Lambda', 'AnonymousClass', 'Internals', 'Comparison'],
  }),
  q({
    questionId: 'CJ-LAM-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are method references, and how are they related to Lambda Expressions?',
    hint: '**Shorthand (`::`)** when a lambda does **nothing except forward its arguments straight to an existing method**!',
    mentalModel:
      'A **method reference** (written with the double-colon **`::`** operator) is simply **syntactic shorthand for a lambda expression** that does *nothing* except call an existing method with the exact same arguments! Instead of writing `s -> System.out.println(s)` or `u -> u.getEmail()`, you write **`System.out::println`** or **`User::getEmail`**. It compiles to the **exact same Functional Interface target**, gives cleaner, more readable pipelines, and lets you reuse existing well-named methods instead of repeating plumbing lambdas.',
    answerMarkdown: [
      '- **Syntax:** `Target::methodName` (no parentheses `()`!).',
      '- **When to use:** Only when the lambda simply **delegates straight to one existing method** (no extra transformation/conditions).',
      '- **Relationship:** Compiles identically to a lambda implementing a Functional Interface via target typing.',
    ].join('\n'),
    codeSnippet: `List<String> names = List.of("Asha", "Ravi", "Meera");

// Lambda form:
names.forEach(name -> System.out.println(name));

// Method reference equivalent (shorter & clearer!):
names.forEach(System.out::println);

// Note: Cannot use :: if you add extra logic like transformation:
names.forEach(name -> System.out.println("User: " + name)); // Must stay a lambda!`,
    rubric: ['Explains :: shorthand for pass-through lambdas', 'Notes target typing equivalence & when lambdas are still needed'],
    tags: ['Lambda', 'MethodReferences'],
  }),
  q({
    questionId: 'CJ-LAM-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different types of method references in Java?',
    hint: 'Always list all **4 exact types**: **static**, **bound instance**, **unbound arbitrary-object instance**, and **constructor (`Class::new`)**!',
    mentalModel:
      'There are **exactly 4 types** of method references in Java, and showing their matching lambda right next to each makes it unforgettable: **(1) Static method:** `Integer::parseInt` → `s -> Integer.parseInt(s)`. **(2) Bound instance method** (on a *specific* object you already hold): `System.out::println` or `service::validate` → `x -> service.validate(x)`. **(3) Unbound instance method** (on an *arbitrary* object passed as the **first parameter**!): `String::toUpperCase` or `String::compareToIgnoreCase` → `(a, b) -> a.compareToIgnoreCase(b)`. **(4) Constructor reference:** `ArrayList::new` → `() -> new ArrayList<>()`.',
    answerMarkdown: [
      '| # | Type | Syntax | Lambda Equivalent |',
      '| :--- | :--- | :--- | :--- |',
      '| 1 | **Static method** | `ClassName::staticMethod` | `s -> Integer.parseInt(s)` |',
      '| 2 | **Bound instance method** (specific object) | `instance::method` | `s -> System.out.println(s)` |',
      '| 3 | **Unbound instance method** (arbitrary object of type) | `ClassName::instanceMethod` | `s -> s.toUpperCase()` / `(a, b) -> a.compareTo(b)` |',
      '| 4 | **Constructor reference** | `ClassName::new` | `() -> new ArrayList<>()` / `n -> new String[n]` |',
    ].join('\n'),
    codeSnippet: `// 1. Static method
Function<String, Integer> parse = Integer::parseInt;

// 2. Bound instance method (captures specific 'printer' instance)
PrintStream printer = System.out;
Consumer<String> log = printer::println;

// 3. Unbound instance method (1st lambda arg becomes the receiver 'this'!)
Function<String, String> upper = String::toUpperCase;
BiPredicate<String, String> starts = String::startsWith; // (a, b) -> a.startsWith(b)

// 4. Constructor reference
Supplier<List<String>> listFactory = ArrayList::new;
IntFunction<String[]> arrayFactory = String[]::new;      // n -> new String[n]`,
    rubric: ['Names all 4 types accurately with syntax + lambda equivalents'],
    tags: ['Lambda', 'MethodReferences'],
  }),
  q({
    questionId: 'CJ-LAM-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a constructor reference in Java?',
    hint: '**`ClassName::new`** (or **`Type[]::new`** for arrays!) — **overload resolution** automatically picks the constructor matching the target Functional Interface’s arguments!',
    mentalModel:
      'A **constructor reference** uses **`ClassName::new`** as shorthand for a lambda that instantiates an object (`() -> new Employee()`, `name -> new Employee(name)`, or even `size -> new String[size]` via `String[]::new`!). The cool part is **constructor overload resolution**: if `Employee` has a 0-arg, 1-arg, and 2-arg constructor, assigning `Employee::new` to `Supplier<Employee>` picks the **0-arg constructor**, assigning it to `Function<String, Employee>` picks the **1-arg constructor**, and assigning it to `BiFunction<String, Double, Employee>` picks the **2-arg constructor**!',
    answerMarkdown: [
      '- **Syntax:** `ClassName::new` (and `Type[]::new` for arrays, e.g., `stream.toArray(String[]::new)`).',
      '- **Automatic overload selection:** Target Functional Interface parameter list determines *which* constructor is called.',
      '- **Common real-world uses:** `Collectors.toCollection(LinkedHashSet::new)`, `stream.map(UserDto::new).toList()`, `stream.toArray(Order[]::new)`.',
    ].join('\n'),
    codeSnippet: `record User(String name, int age) {
    User() { this("Guest", 0); }
    User(String name) { this(name, 0); }
}

Supplier<User>            noArg  = User::new; // Picks User()
Function<String, User>    oneArg = User::new; // Picks User(String)
BiFunction<String, Integer, User> twoArg = User::new; // Picks User(String, int)

// Array constructor reference with Streams:
String[] arr = Stream.of("A", "B").toArray(String[]::new);`,
    rubric: ['Explains ClassName::new + overload resolution + array constructor reference'],
    tags: ['Lambda', 'MethodReferences', 'Constructors'],
  }),
  q({
    questionId: 'CJ-LAM-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are effectively final variables in Lambda Expressions?',
    hint: 'A local variable whose value is **never reassigned after initialization** — explain **WHY Java enforces it** (**stack frame lifetime vs heap lambda object**, *avoiding hidden race conditions!*)',
    mentalModel:
      'An **effectively final** variable is a local variable that isn’t explicitly marked `final`, **yet its value is never changed after it’s initialized** — so adding `final` wouldn’t change a thing! Java 8 allows lambdas to capture effectively final locals without forcing you to type `final` everywhere. **And always explain the *WHY***: local variables live on the **method’s thread stack** and vanish as soon as the method returns — whereas the lambda object can outlive the method on the **heap** (e.g., running later on a worker thread!). So Java **copies the variable’s *value*** into the lambda; forbidding reassignment guarantees the copy can never silently go out of sync with the original variable and prevents hidden multi-threaded race conditions!',
    answerMarkdown: [
      '- **Definition:** A local variable assigned **once** and never mutated afterward (behaves like `final` without the keyword).',
      '- **Why Java requires it:**',
      '  1. Locals live on the **Stack** (destroyed when method returns); lambdas can run later on the **Heap** in another thread.',
      '  2. Java **captures a copy of the value** (not a pointer to the stack slot).',
      '  3. Disallowing mutation prevents confusing stale-copy bugs and unsynchronized race conditions.',
      '- **Nuance:** Instance fields & `static` fields live on the **Heap**, so lambdas *can* freely read and modify them! Also, an effectively final object *reference* (like a `List`) can still have its **contents** mutated (`list.add(...)`), just not be reassigned (`list = new ...`).',
    ].join('\n'),
    codeSnippet: `int taxRate = 18; // Effectively final — never reassigned!
Function<Double, Double> withTax = price -> price * (1 + taxRate / 100.0); // OK!

// If you add this line anywhere in the method, lambda FAILS TO COMPILE:
// taxRate = 20; // Compile error: local variables referenced from lambda must be final/effectively final!

// Note: Reference can't be reassigned, though mutating an object's state compiles:
List<String> log = new ArrayList<>(); // Reference is effectively final!
List.of("A", "B").forEach(log::add);  // Compiles! (Be careful with parallel streams!)`,
    rubric: ['Defines effectively final', 'Explains stack-vs-heap value copy rationale', 'Distinguishes local vs instance/static fields'],
    tags: ['Lambda', 'Scope', 'Internals'],
  }),
  q({
    questionId: 'CJ-LAM-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can Lambda Expressions access local variables from the enclosing method?',
    hint: '**Yes — read-only**, as long as they are **`final` or effectively final**! (Plus note: **no shadowing** allowed, and **instance/static fields** have *no* final restriction.)',
    mentalModel:
      '**Yes — a lambda can read local variables and parameters from its enclosing method**, *provided* they are **`final` or effectively final** (never reassigned). It **cannot** modify those local variables, and it **cannot declare a parameter or local variable with the same name** (no variable shadowing!). By contrast, **instance fields and `static` variables** live on the heap, so lambdas can both **read AND mutate** them freely (just watch out for thread-safety if the lambda executes concurrently!).',
    answerMarkdown: [
      '- **Local variables & method params:** **Readable** only if `final` or **effectively final** (cannot reassign).',
      '- **Shadowing:** **Forbidden** (compile error if lambda param shares a local variable’s name).',
      '- **Instance & `static` fields:** Both **readable and writable** (no `final` requirement — watch thread-safety!).',
    ].join('\n'),
    codeSnippet: `class CartService {
    private int processedCount = 0; // Instance field (on heap) -> writable in lambda!

    void process(List<String> items, String currency) {
        // 'currency' is an effectively final parameter -> readable!
        items.forEach(item -> {
            processedCount++; // Legal (heap field — synchronize if parallel!)
            System.out.println(currency + " " + item);
        });
    }
}`,
    rubric: ['Read-only for final/effectively final locals', 'Mentions no shadowing + writable heap fields'],
    tags: ['Lambda', 'Scope'],
  }),
  q({
    questionId: 'CJ-LAM-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a Lambda Expression and a method reference?',
    hint: 'Compare **syntax, flexibility (extra logic/args), readability, and bytecode** — plus note the **subtle eager-evaluation difference** on `instance::method`!',
    mentalModel:
      'In day-to-day code, a **method reference (`::`)** is just a **cleaner, shorter form of a lambda** when you’re forwarding parameters straight to one existing method. Use a **lambda** whenever you need **extra logic, null guards, conditionals, multiple statements, or reordered/modified arguments**. Bonus senior nuance: **bound instance method references evaluate the receiver object *eagerly* right when created** — so `getHelper()::process` calls `getHelper()` immediately (throwing `NPE` if `null`!), whereas `x -> getHelper().process(x)` delays calling `getHelper()` until the lambda actually runs!',
    answerMarkdown: [
      '| Aspect | Lambda Expression | Method Reference (`::`) |',
      '| :--- | :--- | :--- |',
      '| **Syntax** | `(x) -> obj.doWork(x)` | `obj::doWork` |',
      '| **Extra logic / conditionals?** | **Yes** (multi-statement, transforms, try/catch) | **No** (direct call only) |',
      '| **Readability** | Best when logic is inline/custom | Best for simple pass-through calls |',
      '| **Receiver evaluation** | **Lazy** (inside body when invoked) | **Eager** (`expr::method` evaluates `expr` *at creation*!) |',
    ].join('\n'),
    codeSnippet: `// Bound method ref evaluates receiver EAGERLY; Lambda evaluates it LAZILY!
String prefix = null;

// Lambda: does NOT touch 'prefix' until test() is actually invoked!
Predicate<String> lazy = s -> prefix.startsWith(s);
System.out.println("Lambda created safely!");

// Bound method reference: calls Objects.requireNonNull(prefix) RIGHT NOW!
try {
    Predicate<String> eager = prefix::startsWith; // Throws NPE immediately!
} catch (NullPointerException e) {
    System.out.println("Bound method ref threw NPE at creation time!");
}`,
    rubric: ['Compares syntax & flexibility', 'Includes eager-vs-lazy receiver evaluation bonus'],
    tags: ['Lambda', 'MethodReferences', 'Comparison', 'Trap'],
  }),
  q({
    questionId: 'CJ-LAM-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages of using Lambda Expressions in Java?',
    hint: 'Cover **conciseness, readability, Stream/functional APIs, behavior parameterization, lazy evaluation, and `invokedynamic` efficiency**.',
    mentalModel:
      'Beyond “less boilerplate,” I highlight **five concrete engineering wins**: **(1) Concise, intent-focused code** — you read *what* the code does (`orders.filter(paid).sum()`) instead of anonymous-class plumbing. **(2) Behavior parameterization** — swap strategies cleanly without creating dozens of single-method classes (Strategy Pattern in 1 line!). **(3) Lazy evaluation** — pass `Supplier<String>` into logging (`log.debug(() -> expensiveDump())`) so expensive string building runs *only* if debug logging is actually enabled! **(4) Powers Streams, `Optional`, & `CompletableFuture`** including clean parallel pipelines. **(5) Lower bytecode & allocation overhead** via `invokedynamic` (no `Outer$1.class` files, singleton reuse for non-capturing lambdas!).',
    answerMarkdown: [
      '1. **Less boilerplate** — replaces verbose anonymous inner classes with crisp expressions.',
      '2. **Declarative pipelines** — unlocks **Stream API**, `Optional`, `CompletableFuture`, `Comparator` chaining.',
      '3. **Easy Strategy Pattern** — pass behavior as parameters directly.',
      '4. **Lazy evaluation** — `Supplier<T>` avoids expensive work unless actually needed (e.g., logging, `orElseGet`).',
      '5. **Better JVM efficiency** — **`invokedynamic`** avoids generating extra `.class` files and reuses non-capturing instances.',
    ].join('\n'),
    codeSnippet: `// Advantage: Lazy evaluation avoids expensive work unless actually needed!
Optional<String> cached = Optional.of("Asha");

// WITHOUT Lambda (eager): ALWAYS runs slowDbLookup(), even though value IS present!
String a = cached.orElse(slowDbLookup());

// WITH Lambda (lazy Supplier): slowDbLookup() is SKIPPED completely!
String b = cached.orElseGet(() -> slowDbLookup());

System.out.println("Result: " + b); // Asha (DB never called!)`,
    rubric: ['Covers readability, Streams/functional APIs, lazy evaluation, and invokedynamic'],
    tags: ['Lambda', 'Java8', 'BestPractices'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-LAM-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you sort a list of employees by salary using a Lambda Expression?',
    hint: 'Show **direct lambda `(a, b) -> Double.compare(...)`**, **descending**, **and** the idiomatic **`Comparator.comparing(Employee::salary)`**!',
    mentalModel:
      'I show the explicit lambda first so it directly answers the prompt — **`employees.sort((e1, e2) -> e1.salary().compareTo(e2.salary()))`** (using `BigDecimal` or `Double.compare` — never subtraction!) — and then immediately show the cleaner production version **`Comparator.comparing(Employee::salary)`** with `.reversed()` for descending and `.thenComparing(Employee::name)` for ties!',
    answerMarkdown: [
      '- **Direct lambda (ascending):** `employees.sort((a, b) -> a.salary().compareTo(b.salary()));`',
      '- **Direct lambda (descending):** `employees.sort((a, b) -> b.salary().compareTo(a.salary()));`',
      '- **Idiomatic method reference:** `employees.sort(Comparator.comparing(Employee::salary).reversed());`',
    ].join('\n'),
    codeSnippet: `record Employee(int id, String name, BigDecimal salary) {}

List<Employee> employees = new ArrayList<>(List.of(
    new Employee(1, "Asha", new BigDecimal("95000")),
    new Employee(2, "Ravi", new BigDecimal("60000")),
    new Employee(3, "Meera", new BigDecimal("120000"))
));

// Explicit Lambda Expression (ascending by salary):
employees.sort((e1, e2) -> e1.salary().compareTo(e2.salary()));

// Cleanest descending equivalent with tie-breaker:
employees.sort(Comparator.comparing(Employee::salary)
                         .reversed()
                         .thenComparing(Employee::name));`,
    rubric: ['Uses safe compareTo/Double.compare lambda', 'Also shows Comparator.comparing alternative'],
    tags: ['Lambda', 'Sorting', 'Scenario'],
  }),
  q({
    questionId: 'CJ-LAM-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you filter a list of numbers to get only even numbers using Lambda Expressions?',
    hint: '**`nums.stream().filter(n -> n % 2 == 0).toList()`** (Java 16+) — plus show **`removeIf()`** if mutating in place!',
    mentalModel:
      'If I want a **new list** (leaving the original untouched), I use **`nums.stream().filter(n -> n % 2 == 0).toList()`** (Java 16+; note it returns an **unmodifiable** list — use `.collect(Collectors.toList())` if you need a mutable `ArrayList`!). Also mention **`n -> (n & 1) == 0`** works identically for negative numbers too (note: watch out for `-3 % 2 == -1` when checking *odd* numbers — always write `n % 2 != 0`, never `n % 2 == 1`!).',
    answerMarkdown: [
      '- **Non-mutating (recommended):** `List<Integer> evens = nums.stream().filter(n -> n % 2 == 0).toList();`',
      '- **Mutable result list:** Use `.collect(Collectors.toCollection(ArrayList::new))`.',
      '- **In-place removal:** `nums.removeIf(n -> n % 2 != 0);` (watch negative odd trap: use `!= 0`, NOT `== 1`!).',
    ].join('\n'),
    codeSnippet: `List<Integer> numbers = List.of(-4, -3, 1, 2, 3, 4, 5, 6);

// Non-mutating Stream + Lambda filter (returns unmodifiable List in Java 16+):
List<Integer> evens = numbers.stream()
    .filter(n -> n % 2 == 0)     // Handles negative evens (-4) properly too!
    .toList();                   // [-4, 2, 4, 6]

// Safe even check if list might contain nulls:
List<Integer> safeEvens = numbers.stream()
    .filter(Objects::nonNull)
    .filter(n -> n % 2 == 0)
    .toList();`,
    rubric: ['Uses stream().filter(n -> n % 2 == 0).toList()', 'Notes unmodifiable toList() / null safety'],
    tags: ['Lambda', 'Streams', 'Scenario'],
  }),
  q({
    questionId: 'CJ-LAM-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you use a Lambda Expression to implement a custom Functional Interface?',
    hint: 'Define an **`@FunctionalInterface`** with **1 abstract method**, then assign/pass a matching lambda — zero boilerplate class needed!',
    mentalModel:
      'Step 1: Declare an interface annotated with **`@FunctionalInterface`** containing **one abstract method** (e.g., `double calculate(double price)`). Step 2: Implement it inline with a **lambda expression** matching the parameter list and return type — and you can even define **multiple interchangeable strategies** (festival discount, premium discount, flat discount) in 1 line each and pass them directly into a checkout service method!',
    answerMarkdown: [
      '1. Annotate interface with **`@FunctionalInterface`** and declare **1 abstract method**.',
      '2. Implement inline using `(params) -> body`.',
      '3. Invoke the interface’s abstract method (or pass the lambda directly as a method parameter).',
    ].join('\n'),
    codeSnippet: `@FunctionalInterface
interface DiscountCalculator {
    BigDecimal apply(BigDecimal price);
}

public class CheckoutDemo {
    static BigDecimal finalPrice(BigDecimal price, DiscountCalculator policy) {
        return policy.apply(price);
    }

    public static void main(String[] args) {
        DiscountCalculator festival = price -> price.multiply(new BigDecimal("0.80"));
        DiscountCalculator flat500  = price -> price.subtract(new BigDecimal("500")).max(BigDecimal.ZERO);

        System.out.println(finalPrice(new BigDecimal("2000"), festival)); // 1600.00
        System.out.println(finalPrice(new BigDecimal("2000"), flat500));  // 1500
    }
}`,
    rubric: ['Creates valid @FunctionalInterface + implements/passes via lambda'],
    tags: ['Lambda', 'FunctionalInterface', 'Scenario'],
  }),
  q({
    questionId: 'CJ-LAM-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if you try to modify a local variable inside a Lambda Expression?',
    hint: '**COMPILE ERROR** (`local variables referenced from a lambda expression must be final or effectively final`)! Show **3 clean fixes**: **`stream().count()` / `sum()`**, **`AtomicInteger`**, or a **local result reduction**!',
    mentalModel:
      'It **fails to compile** with: **`error: local variables referenced from a lambda expression must be final or effectively final`**. Because local variables live on the **stack** and lambdas can escape onto the **heap** / run in other threads, Java captures a *copy* of the variable’s value and blocks mutation to prevent silent divergence and race conditions. **Don’t just drop a hacky `int[] count = {0}`!** Give the **right** production fixes: **(1) Best:** replace mutation with a **Stream reduction** (`filter(...).count()`, `mapToInt(...).sum()`). **(2) If truly concurrent:** use **`AtomicInteger`** (`count.incrementAndGet()`). *(Mention the `int[1]` wrapper only as a trick to avoid in parallel streams because it isn’t thread-safe!)*',
    answerMarkdown: [
      '- **Result:** **Compile-time error** (`must be final or effectively final`).',
      '- **Why:** Lambda captures a value copy from the method’s stack frame.',
      '- **Clean fixes:**',
      '  1. **Best (functional & thread-safe):** Use **`Stream` reduction** (`.count()`, `.sum()`, `.reduce()`).',
      '  2. **Concurrent counter:** Use **`AtomicInteger`** (`incrementAndGet()`).',
      '  3. **Avoid in parallel streams:** Mutable `int[] box = {0}` compiles (reference is final) **but causes data races** under `.parallelStream()`!',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(1, 2, 3, 4);

// WITHOUT fix -> COMPILE ERROR!
// int sum = 0;
// nums.forEach(n -> sum += n); // ERROR: sum must be final or effectively final!

// FIX 1 (BEST — clean, immutable, safe for parallel streams!):
int total = nums.stream().mapToInt(Integer::intValue).sum(); // 10

// FIX 2 (when side-effect counting is genuinely required across threads):
AtomicInteger count = new AtomicInteger();
nums.forEach(n -> count.incrementAndGet()); // Reference is final; internal state is atomic!`,
    rubric: ['Predicts compile error + explains why', 'Shows Stream reduction & AtomicInteger (warns against int[] hack)'],
    tags: ['Lambda', 'Scope', 'Trap', 'Scenario'],
  }),
  q({
    questionId: 'CJ-LAM-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of employees, how would you use Lambda Expressions to print only employees whose salary is greater than ₹50,000?',
    hint: '**`employees.stream().filter(e -> e.salary().compareTo(new BigDecimal("50000")) > 0).forEach(System.out::println)`** (or clean `forEach` with `if`!).',
    mentalModel:
      'The cleanest Java 8+ way is a **declarative Stream pipeline**: `filter()` keeps only employees earning strictly more than ₹50,000 (using `compareTo` for `BigDecimal`, never `equals`/`double` precision issues!), and `forEach(System.out::println)` prints each match. I also mention checking **`e.salary() != null`** if data comes from a nullable DB column or DTO!',
    answerMarkdown: [
      '- **Declarative Stream pipeline:** `filter(salary > 50_000)` → `forEach(System.out::println)`.',
      '- **Money best practice:** Use **`BigDecimal.compareTo(...) > 0`** instead of `double` for exact salary comparisons.',
      '- **Null-safety bonus:** Guard `e != null && e.salary() != null` for external data.',
    ].join('\n'),
    codeSnippet: `record Employee(int id, String name, BigDecimal salary) {}
BigDecimal threshold = new BigDecimal("50000");

// Clean Stream + Lambda + Method Reference pipeline:
employees.stream()
    .filter(e -> e.salary() != null && e.salary().compareTo(threshold) > 0)
    .forEach(e -> System.out.println(e.name() + " — ₹" + e.salary()));`,
    rubric: ['Uses filter() + forEach() cleanly', 'Uses BigDecimal.compareTo > 0 (or handles null)'],
    tags: ['Lambda', 'Streams', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-LAM-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement about the **`this`** keyword inside a **Lambda Expression** is **true**?',
    hint: 'Compare with an **anonymous inner class** — does a lambda create its own object scope?',
    mentalModel:
      'Inside a lambda, **`this` always refers to the *enclosing* class instance** (the class where the lambda is written!) — *unlike* an anonymous inner class, where `this` refers to the inner class instance itself! (Inside a `static` method, you can’t use `this` in a lambda at all.)',
    answerMarkdown: 'Inside a lambda, **`this` refers to the enclosing class instance** (it does *not* introduce a new `this` scope).',
    codeSnippet: `// Inside a Lambda, 'this' refers to the ENCLOSING class instance (NOT the lambda!)
class Demo {
    String label = "OuterDemo";

    void run() {
        Runnable r = () -> System.out.println("this.label = " + this.label);
        r.run(); // Output: this.label = OuterDemo
    }
}`,
    options: [
      { id: 'A', text: '`this` refers to the lambda object implementing the Functional Interface' },
      { id: 'B', text: '`this` refers to the enclosing class instance' },
      { id: 'C', text: '`this` is always `null` inside lambdas' },
      { id: 'D', text: '`this` refers to the `FunctionalInterface` class definition' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes lambda enclosing this vs anonymous class this'],
    tags: ['Lambda', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-LAM-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of these lines will **FAIL to compile**?',
    hint: 'Check **type-inference rules** and **`var` parameter rules** in Java 11+!',
    mentalModel:
      'In Java lambdas, parameter types are **all-or-nothing**: you can write `(a, b) -> a + b`, `(int a, int b) -> a + b`, or `(var a, var b) -> a + b` — **never mix** typed and untyped parameters like `(int a, b) -> a + b`!',
    answerMarkdown: '`(int a, b) -> a + b` fails to compile — you **cannot mix** explicitly typed and inferred parameters in a lambda parameter list.',
    codeSnippet: `// Parameter types are ALL-OR-NOTHING in Java lambdas:
BinaryOperator<Integer> ok1 = (a, b) -> a + b;                 // All inferred
BinaryOperator<Integer> ok2 = (Integer a, Integer b) -> a + b; // All explicit
BinaryOperator<Integer> ok3 = (var a, var b) -> a + b;         // All var (Java 11+)

// INVALID: cannot mix explicit type and inferred parameter!
// BinaryOperator<Integer> bad = (int a, b) -> a + b; // COMPILE ERROR!`,
    options: [
      { id: 'A', text: '`BinaryOperator<Integer> f = (a, b) -> a + b;`' },
      { id: 'B', text: '`BinaryOperator<Integer> f = (Integer a, Integer b) -> a + b;`' },
      { id: 'C', text: '`BinaryOperator<Integer> f = (var a, var b) -> a + b;` (Java 11+)' },
      { id: 'D', text: '`BinaryOperator<Integer> f = (Integer a, b) -> a + b;`' },
    ],
    correctAnswers: ['D'],
    rubric: ['Knows all-or-nothing lambda parameter typing rule'],
    tags: ['Lambda', 'Syntax', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-LAM-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'How does the Java compiler compile a Lambda Expression into bytecode (unlike an anonymous inner class)?',
    hint: 'Introduced in Java 7 and leveraged heavily by Java 8 lambdas — **NO extra `Outer$1.class` files!**',
    mentalModel:
      'Anonymous inner classes generate a separate `Outer$1.class` file for every class body. Java 8 compiles lambdas using the **`invokedynamic`** bytecode instruction pointing to **`LambdaMetafactory.metafactory()`** — allowing the JVM to generate the implementation dynamically at runtime and reuse **singleton instances** for non-capturing lambdas!',
    answerMarkdown: 'Via **`invokedynamic`** + `LambdaMetafactory` — generating zero extra `.class` files on disk and enabling runtime optimizations.',
    codeSnippet: `// javap -c output shows:
// invokedynamic #2, 0 // InvokeDynamic #0:run:()Ljava/lang/Runnable;`,
    options: [
      { id: 'A', text: 'Generates a separate `Outer$Lambda1.class` file on disk for every lambda' },
      { id: 'B', text: 'Uses the `invokedynamic` bytecode instruction with `LambdaMetafactory`' },
      { id: 'C', text: 'Interprets lambda source code via reflection at every call' },
      { id: 'D', text: 'Wraps every lambda inside a `Thread` subclass' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows invokedynamic + LambdaMetafactory'],
    tags: ['Lambda', 'JVM', 'MCQ', 'Internals'],
  }),
  q({
    questionId: 'CJ-LAM-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement about **abstract classes** and **Lambda Expressions** is **true**?',
    hint: 'Does a lambda work with `abstract class Worker { abstract void run(); }`?',
    mentalModel:
      'Even if an abstract class has **only one abstract method**, **you CANNOT implement it with a lambda expression!** Lambdas work *exclusively* with **Functional Interfaces** (interfaces with 1 abstract method). For an abstract class, you must still use a subclass or anonymous inner class.',
    answerMarkdown: '**Lambdas can ONLY implement Functional Interfaces** — never abstract classes (use an anonymous inner class or subclass instead).',
    codeSnippet: `abstract class Task { abstract void execute(); }
// Task t = () -> System.out.println("Hi"); // COMPILE ERROR: Task is not a functional interface!`,
    options: [
      { id: 'A', text: 'Lambdas can implement an abstract class if it has exactly one abstract method' },
      { id: 'B', text: 'Lambdas can implement only Functional Interfaces — never abstract classes' },
      { id: 'C', text: 'Lambdas can implement abstract classes annotated with `@FunctionalInterface`' },
      { id: 'D', text: 'Lambdas can implement concrete classes with no constructors' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows lambdas target interfaces only, never abstract classes'],
    tags: ['Lambda', 'FunctionalInterface', 'MCQ', 'Trap'],
  }),
];
