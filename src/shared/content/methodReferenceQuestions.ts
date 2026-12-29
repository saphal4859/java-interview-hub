import type { Question } from '../types.js';

const TS = '2026-12-29T11:00:00.000Z';
const BATCH = 'CJ-MRF-19';
const CONCEPT = 'core-java.java-8-features.method-references';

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
    tags: ['Java8', 'MethodReferences'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const METHOD_REFERENCE_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-MRF-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are method references in Java 8, and why were they introduced?',
    hint: 'Compact **`::` operator shorthand** for lambdas that simply **forward arguments straight to an existing method or constructor**!',
    mentalModel:
      'A **method reference** (using the double-colon **`::`** operator) is simply a **cleaner, ultra-concise shorthand for a lambda expression** that does nothing except call an *existing* method or constructor with the exact same arguments! Java 8 introduced them to **boost readability and encourage reuse**: instead of cluttering Stream pipelines with repetitive glue lambdas like `s -> s.toUpperCase()` or `e -> System.out.println(e)`, you write **`String::toUpperCase`** and **`System.out::println`** — reading straight like plain English!',
    answerMarkdown: [
      '- **Syntax:** `Target::methodName` (no parentheses `()`!).',
      '- **Why introduced:**',
      '  1. Eliminate trivial pass-through lambda boilerplate.',
      '  2. Make **Stream / Optional / Comparator** pipelines crisp and self-documenting.',
      '  3. Encourage reusing existing named helper methods.',
    ].join('\n'),
    codeSnippet: `List<String> names = List.of("Asha", "Ravi", "Meera");

// WITHOUT method reference (noisy pass-through lambdas):
List<String> a = names.stream().map(s -> s.toUpperCase()).toList();
a.forEach(s -> System.out.println(s));

// WITH method reference (reads like English!):
List<String> b = names.stream().map(String::toUpperCase).toList();
b.forEach(System.out::println);`,
    rubric: ['Defines :: shorthand for forwarding lambdas', 'Notes readability & reuse benefits'],
    tags: ['MethodReferences', 'Java8', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-MRF-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the relationship between Lambda Expressions and Method References?',
    hint: '**Every method reference can be rewritten as a lambda**, *not* every lambda can be rewritten as a method reference! Both target **Functional Interfaces** via **`invokedynamic`**.',
    mentalModel:
      'Method references are a **strict subset** of lambdas in expressiveness: **every method reference has an exact lambda equivalent**, whereas lambdas that contain *extra logic* (`x -> x * 2 + 1`, `if` checks, `try-catch`, or combining multiple calls) **cannot** become method references! Under the hood, both require a **target Functional Interface** and compile through **`invokedynamic`** (`LambdaMetafactory`) with zero extra `.class` files.',
    answerMarkdown: [
      '- **Equivalence:** `Class::method` ≈ `(args) -> Class.method(args)`.',
      '- **Direction:** Method Reference ⇒ always convertible to Lambda; Lambda ⇒ convertible to Method Reference **only if it performs a single direct call**.',
      '- **Bytecode:** Both target Functional Interfaces via **`invokedynamic`**.',
    ].join('\n'),
    codeSnippet: `// Directly interchangeable:
Function<String, Integer> f1 = s -> Integer.parseInt(s);
Function<String, Integer> f2 = Integer::parseInt;

// Lambda with extra logic -> CANNOT be simplified to a single method reference:
Function<String, Integer> f3 = s -> Integer.parseInt(s.trim()) * 2;`,
    rubric: ['Explains subset relationship + shared target typing / invokedynamic'],
    tags: ['MethodReferences', 'Lambda'],
  }),
  q({
    questionId: 'CJ-MRF-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different types of Method References in Java?',
    hint: 'List all **4 exact categories**: **(1) Static**, **(2) Bound instance (particular object)**, **(3) Unbound instance (arbitrary object of type)**, and **(4) Constructor (`Class::new` / `Type[]::new`)**!',
    mentalModel:
      'Java defines **exactly 4 types** of method references (memorizing the table makes this question effortless!): **(1) Static method:** `ClassName::staticMethod`. **(2) Instance method of a *particular* (bound) object:** `existingObj::instanceMethod` — receiver is already captured. **(3) Instance method of an *arbitrary* (unbound) object of a type:** `ClassName::instanceMethod` — the **1st lambda parameter becomes the receiver (`this`)**! **(4) Constructor reference:** `ClassName::new` (and `Type[]::new` for arrays!).',
    answerMarkdown: [
      '| # | Type | Syntax | Lambda Equivalent |',
      '| :--- | :--- | :--- | :--- |',
      '| 1 | **Static method** | `Integer::parseInt` | `s -> Integer.parseInt(s)` |',
      '| 2 | **Bound instance method** | `printer::println` | `s -> printer.println(s)` |',
      '| 3 | **Unbound instance method** | `String::compareToIgnoreCase` | `(a, b) -> a.compareToIgnoreCase(b)` |',
      '| 4 | **Constructor reference** | `ArrayList::new` / `String[]::new` | `() -> new ArrayList<>()` / `n -> new String[n]` |',
    ].join('\n'),
    codeSnippet: `Function<String, Integer>          sRef = Integer::parseInt;            // 1. Static
Consumer<String>                   bRef = System.out::println;          // 2. Bound instance
BiPredicate<String, String>        uRef = String::startsWith;           // 3. Unbound instance
Supplier<List<String>>             cRef = ArrayList::new;               // 4. Constructor`,
    rubric: ['Names all 4 types with syntax and lambda equivalents'],
    tags: ['MethodReferences', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-MRF-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the syntax for referencing a static method?',
    hint: '**`ClassName::staticMethodName`** — all lambda parameters are passed straight in order as arguments to the static method!',
    mentalModel:
      'Write **`ClassName::staticMethodName`** with **no parentheses**. Every parameter of the Functional Interface’s abstract method is forwarded directly in the exact same order to the static method — for example, `Integer::sum` matches `BinaryOperator<Integer>` (`(a, b) -> Integer.sum(a, b)`), and `Objects::nonNull` matches `Predicate<Object>` (`o -> Objects.nonNull(o)`).',
    answerMarkdown: [
      '- **Syntax:** `ClassName::staticMethodName`.',
      '- **Parameter forwarding:** `(a, b, ...) -> ClassName.staticMethodName(a, b, ...)`.',
      '- **Popular JDK examples:** `Integer::parseInt`, `Integer::sum`, `Objects::nonNull`, `String::valueOf`, `Math::max`.',
    ].join('\n'),
    codeSnippet: `List<String> raw = List.of("10", "20", "30");

int total = raw.stream()
    .filter(Objects::nonNull)     // o -> Objects.nonNull(o)
    .map(Integer::parseInt)       // s -> Integer.parseInt(s)
    .reduce(0, Integer::sum);     // (a, b) -> Integer.sum(a, b) -> 60`,
    rubric: ['Shows ClassName::staticMethodName syntax + examples'],
    tags: ['MethodReferences', 'Syntax'],
  }),
  q({
    questionId: 'CJ-MRF-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the syntax for referencing an instance method of a particular object?',
    hint: '**`objectReference::instanceMethodName`** — captures the receiver **eagerly** at creation time (and supports `this::method` and `super::method`!).',
    mentalModel:
      'Write **`objectReference::instanceMethodName`** (including **`this::helper`** or **`super::validate`** inside a class!). The lambda captures that *specific* object instance as its receiver and forwards all lambda parameters to the method. **Subtle bonus trap:** Java evaluates `objectReference` **eagerly right when the method reference expression executes** — so if `getLogger()` returns `null`, `getLogger()::info` throws **`NullPointerException` immediately**, even if the consumer is never called!',
    answerMarkdown: [
      '- **Syntax:** `instance::methodName` (also `this::method`, `super::method`).',
      '- **Parameter forwarding:** `(a, b) -> instance.methodName(a, b)`.',
      '- **Eager receiver note:** `instance` is evaluated **immediately** when created (can throw `NPE` early if `null`!).',
    ].join('\n'),
    codeSnippet: `class DiscountService {
    private final BigDecimal rate = new BigDecimal("0.10");

    BigDecimal applyDiscount(BigDecimal price) {
        return price.multiply(BigDecimal.ONE.subtract(rate));
    }

    List<BigDecimal> discountAll(List<BigDecimal> prices) {
        return prices.stream()
            .map(this::applyDiscount) // Bound instance ref capturing 'this'!
            .toList();
    }
}`,
    rubric: ['Shows instance::methodName (+ this/super) and notes eager receiver evaluation'],
    tags: ['MethodReferences', 'Syntax', 'Trap'],
  }),
  q({
    questionId: 'CJ-MRF-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between referencing an instance method of a **particular object** and an **arbitrary object of a particular type**?',
    hint: '**Bound (`obj::method`)**: receiver is **fixed upfront**; **`n` args → `method(arg1..argN)`**. **Unbound (`Type::method`)**: receiver is **passed dynamically as the 1st arg**; **`n` args → `arg1.method(arg2..argN)`**!',
    mentalModel:
      'This is the **single best technical distinction** in Method References! **Bound (`particularObject::method`)** already *knows* which object to call the method on — e.g., `myService::format` takes **1** arg `s` and runs `myService.format(s)`. **Unbound (`ClassName::method`)** does *NOT* have an instance yet — so the **first parameter passed to the Functional Interface becomes the receiver (`this`)**! That’s why **`String::compareTo`** takes **2** arguments (`(a, b) -> a.compareTo(b)`) even though `compareTo()` is a 1-arg instance method — `a` becomes the receiver and `b` becomes the argument!',
    answerMarkdown: [
      '| Aspect | Particular (Bound) Object | Arbitrary (Unbound) Object |',
      '| :--- | :--- | :--- |',
      '| **Syntax** | **`instance::instanceMethod`** | **`ClassName::instanceMethod`** |',
      '| **Where receiver comes from** | **Captured upfront** (fixed object) | **1st argument** of Functional Interface |',
      '| **Lambda mapping (1-arg method)** | `(a, b) -> obj.m(a, b)` *(same arity!)* | `(target, a) -> target.m(a)` *(+1 arg!)* |',
      '| **Null receiver risk** | Fails **eagerly** at creation if `obj == null` | Fails **lazily** when invoked with `null` |',
      '| **Classic example** | `System.out::println`, `repo::save` | `String::toUpperCase`, `String::compareTo` |',
    ].join('\n'),
    codeSnippet: `// 1. BOUND: specific 'prefix' String is captured upfront (receiver fixed!)
String prefix = "ORD-";
Predicate<String> startsWithOrd = prefix::startsWith; // s -> prefix.startsWith(s) (1 arg)

// 2. UNBOUND: NO object captured — 1st arg becomes receiver 'this'!
BiPredicate<String, String> startsWith = String::startsWith; // (a, b) -> a.startsWith(b) (2 args!)

System.out.println(startsWithOrd.test("O"));         // Wait: prefix.startsWith("O") -> true!
System.out.println(startsWith.test("Spring", "Sp")); // "Spring".startsWith("Sp") -> true!`,
    rubric: ['Distinguishes fixed receiver vs 1st-arg receiver + arity shift'],
    tags: ['MethodReferences', 'Comparison', 'Trap'],
  }),
  q({
    questionId: 'CJ-MRF-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a constructor reference in Java, and how is it used?',
    hint: '**`ClassName::new`** (or **`Type[]::new`** for typed arrays!) — automatically selects the matching constructor overload from the target Functional Interface!',
    mentalModel:
      'Write **`ClassName::new`** (zero parentheses!) wherever a Functional Interface creates a new object — e.g., `Supplier<List<String>> f = ArrayList::new` for a 0-arg constructor, or `Function<String, Employee> f = Employee::new` for a 1-arg constructor. It also works for **arrays** via **`String[]::new`** (`n -> new String[n]`), which is the cleanest way to call `stream.toArray(String[]::new)` instead of getting back a raw `Object[]`!',
    answerMarkdown: [
      '- **Object constructor:** `ClassName::new` (picks 0-arg, 1-arg, 2-arg, ... matching target Functional Interface!).',
      '- **Array constructor:** `Type[]::new` (matches `IntFunction<Type[]>` — e.g., `stream.toArray(Employee[]::new)`).',
      '- **Great JDK uses:** `Collectors.toCollection(LinkedHashSet::new)`, `stream.map(UserDto::new).toList()`.',
    ].join('\n'),
    codeSnippet: `// Object constructor reference (1-arg Employee(String name)):
List<Employee> staff = List.of("Asha", "Ravi").stream()
    .map(Employee::new)            // name -> new Employee(name)
    .toList();

// Collection factory reference:
Set<String> ordered = staff.stream()
    .map(Employee::name)
    .collect(Collectors.toCollection(LinkedHashSet::new));

// Typed array constructor reference (avoids raw Object[]!):
String[] nameArray = staff.stream().map(Employee::name).toArray(String[]::new);`,
    rubric: ['Explains ClassName::new + overload selection + Type[]::new array form'],
    tags: ['MethodReferences', 'Constructors'],
  }),
  q({
    questionId: 'CJ-MRF-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a Method Reference and a Lambda Expression?',
    hint: 'Compare **syntax, flexibility (logic/multiple calls/arg reordering), readability, and eager vs lazy receiver evaluation**.',
    mentalModel:
      'Think of **method references** as **express-lane lambdas**: shorter and super readable when you’re calling *one* existing method with *unchanged* arguments. Reach for a **lambda expression** whenever you need **conditional logic, extra transformations, exception handling, multiple statements, or reordered arguments** — and remember the subtle runtime difference that a **bound method reference evaluates its receiver eagerly** at creation time!',
    answerMarkdown: [
      '| Aspect | Method Reference (`::`) | Lambda Expression (`->`) |',
      '| :--- | :--- | :--- |',
      '| **Readability** | **Cleanest** for single pass-through call | Best for inline custom logic |',
      '| **Extra logic / `if` / `try-catch`?** | **No** | **Yes** |',
      '| **Reorder/modify arguments?** | **No** | **Yes** |',
      '| **Bound receiver evaluation** | **Eager** (at creation) | **Lazy** (at invocation) |',
    ].join('\n'),
    codeSnippet: `// Use Method Reference (simple pass-through):
names.stream().map(String::trim).forEach(System.out::println);

// Use Lambda (needs transformation + conditional logic):
names.stream().map(s -> s.isBlank() ? "UNKNOWN" : s.trim()).forEach(System.out::println);`,
    rubric: ['Contrasts conciseness vs flexibility + eager receiver caveat'],
    tags: ['MethodReferences', 'Lambda', 'Comparison'],
  }),
  q({
    questionId: 'CJ-MRF-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can Method References be used without Functional Interfaces?',
    hint: '**NO — same target-typing rule as Lambdas!** A method reference has **no standalone type** (cannot assign to `Object` or `var` without a cast!).',
    mentalModel:
      '**No.** Just like lambdas, a method reference is **not a first-class standalone object** — it has **zero meaning without a target Functional Interface** to supply the parameter types and return type! Writing **`var p = System.out::println;`** or **`Object o = String::length;`** **fails to compile** because Java cannot infer which Functional Interface (`Consumer<String>` vs `Consumer<Integer>` vs custom `Printer`) you meant.',
    answerMarkdown: [
      '- **Answer:** **No** — always requires a **target Functional Interface**.',
      '- **Invalid:** `var f = String::length;` or `Object f = Integer::parseInt;` (compile error: no target type!).',
      '- **Valid with cast:** `Function<String, Integer> f = String::length;`.',
    ].join('\n'),
    codeSnippet: `// COMPILE ERROR — no target Functional Interface!
// var ref = System.out::println;

// VALID — target Functional Interface supplies exact type!
Consumer<String> ref = System.out::println;
ref.accept("Hello");`,
    rubric: ['Answers No + explains target typing + var failure'],
    tags: ['MethodReferences', 'FunctionalInterface'],
  }),
  q({
    questionId: 'CJ-MRF-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does the compiler determine which overloaded method to invoke when using a Method Reference?',
    hint: 'Uses the **target Functional Interface’s abstract method signature** (param count, param types, boxing/widening, return compatibility) — and **fails with an ambiguity error** if two overloads match equally!',
    mentalModel:
      'Because a method reference has no parentheses or argument list, the compiler runs **target-typed overload resolution**: it inspects the **single abstract method of the target Functional Interface** (exact parameter count, parameter types, return type, and whether the method is static vs instance) and picks the single **most specific compatible overload** (just like resolving a normal method call!). If **two** overloads match equally — for instance, `Integer::toString` can mean **static** `Integer.toString(int)` *OR* **unbound instance** `intObj.toString()`! — the compiler immediately flags an **ambiguity compile error** (you fix it with a lambda like `n -> n.toString()` or `n -> Integer.toString(n)`!).',
    answerMarkdown: [
      '1. Reads target Functional Interface’s **SAM signature** `(paramTypes) -> returnType`.',
      '2. Filters candidate overloads (static, bound, or unbound) matching **arity, parameter types, and return type**.',
      '3. Selects the **most specific** match (Java Language Specification §15.13.1).',
      '4. **Ambiguity error:** If two overloads tie (e.g., `static Integer.toString(int)` vs instance `Integer.toString()`), compilation fails — disambiguate with a lambda!',
    ].join('\n'),
    codeSnippet: `// Works cleanly — target Functional Interface disambiguates constructor/method overload!
Supplier<StringBuilder>            sb0 = StringBuilder::new; // Picks StringBuilder()
Function<String, StringBuilder>    sb1 = StringBuilder::new; // Picks StringBuilder(String)
IntFunction<StringBuilder>         sb2 = StringBuilder::new; // Picks StringBuilder(int)

// Ambiguity trap — BOTH static Integer.toString(int) & instance Integer.toString() match!
// Function<Integer, String> ambig = Integer::toString; // COMPILE ERROR: reference is ambiguous!
Function<Integer, String> clear = n -> n.toString();    // Fixed with explicit lambda!`,
    rubric: ['Explains target-type arity/type matching', 'Gives classic ambiguous Integer::toString trap'],
    tags: ['MethodReferences', 'Overloading', 'Trap'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-MRF-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of names, how would you print each name using a Method Reference instead of a Lambda Expression?',
    hint: '**`names.forEach(System.out::println);`** (bound instance method reference!).',
    mentalModel:
      'Replace `name -> System.out.println(name)` with **`names.forEach(System.out::println)`**! That’s a **bound instance method reference** targeting `Consumer<String>`, capturing the `System.out` `PrintStream` object and forwarding each list element straight to `println(String)`.',
    answerMarkdown: [
      '- Type: **Bound instance method reference** (`System.out` is the fixed `PrintStream` instance).',
      '- Target Functional Interface: `Consumer<String>`.',
    ].join('\n'),
    codeSnippet: `List<String> names = List.of("Asha", "Ravi", "Meera");

// Lambda form:
names.forEach(name -> System.out.println(name));

// Method reference form (bound instance):
names.forEach(System.out::println);`,
    rubric: ['Uses names.forEach(System.out::println)'],
    tags: ['MethodReferences', 'Scenario'],
  }),
  q({
    questionId: 'CJ-MRF-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you convert a list of strings to uppercase using Method References?',
    hint: '**`strings.stream().filter(Objects::nonNull).map(String::toUpperCase).toList()`** (unbound instance method reference!).',
    mentalModel:
      'Use **`String::toUpperCase`** inside `.map(...)` — an **unbound instance method reference** where each element in the stream becomes the receiver (`s -> s.toUpperCase()`). Add `.filter(Objects::nonNull)` first to keep it safe against `null` entries! *(Tiny bonus note: if your app handles Turkish/international locales where `"i".toUpperCase()` behaves differently, stick to `s -> s.toUpperCase(Locale.ROOT)`!)*',
    answerMarkdown: [
      '- **`String::toUpperCase`** = unbound instance method reference (`s -> s.toUpperCase()`).',
      '- Add **`Objects::nonNull`** (static method reference!) before `map()` for null safety.',
    ].join('\n'),
    codeSnippet: `List<String> words = List.of("java", "spring", "kafka");

List<String> upper = words.stream()
    .filter(Objects::nonNull)     // Static method reference
    .map(String::toUpperCase)     // Unbound instance method reference
    .toList();                    // ["JAVA", "SPRING", "KAFKA"]`,
    rubric: ['Uses map(String::toUpperCase) + optional Objects::nonNull'],
    tags: ['MethodReferences', 'Scenario'],
  }),
  q({
    questionId: 'CJ-MRF-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of employees, how would you sort employees by name using a Method Reference?',
    hint: '**`employees.sort(Comparator.comparing(Employee::name, String.CASE_INSENSITIVE_ORDER));`**',
    mentalModel:
      'Use **`Comparator.comparing(Employee::name)`** — passing an unbound instance method reference as the key extractor! Adding **`Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)`** makes it both case-insensitive *and* null-safe for real production data!',
    answerMarkdown: [
      '- Basic: `employees.sort(Comparator.comparing(Employee::name));`',
      '- Production-ready (null-safe + case-insensitive): `Comparator.comparing(Employee::name, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER))`.',
    ].join('\n'),
    codeSnippet: `record Employee(int id, String name, BigDecimal salary) {}

// Ascending by name (case-insensitive & null-safe):
employees.sort(Comparator.comparing(
    Employee::name,                                     // Unbound method reference!
    Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)
));

// Non-mutating Stream version:
List<Employee> sorted = employees.stream()
    .sorted(Comparator.comparing(Employee::name))
    .toList();`,
    rubric: ['Uses Comparator.comparing(Employee::name)'],
    tags: ['MethodReferences', 'Sorting', 'Scenario'],
  }),
  q({
    questionId: 'CJ-MRF-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you create new `Employee` objects using a constructor reference?',
    hint: 'Show **`Employee::new`** with **`Supplier<Employee>` (0-arg)**, **`Function<String, Employee>` (1-arg in `stream().map()`)**, and **`BiFunction` (2-arg)**!',
    mentalModel:
      'Pass **`Employee::new`** directly to whichever Functional Interface matches the constructor you want — Java picks the exact overload automatically! For example, transforming a `List<String>` of names into `List<Employee>` is literally **`names.stream().map(Employee::new).toList()`**.',
    answerMarkdown: [
      '- 0-arg: `Supplier<Employee> factory = Employee::new;`',
      '- 1-arg (e.g., from names list): `names.stream().map(Employee::new).toList();`',
      '- 2-arg: `BiFunction<String, BigDecimal, Employee> twoArg = Employee::new;`',
    ].join('\n'),
    codeSnippet: `class Employee {
    final String name;
    final BigDecimal salary;
    Employee() { this("New Hire", BigDecimal.ZERO); }
    Employee(String name) { this(name, BigDecimal.ZERO); }
    Employee(String name, BigDecimal salary) { this.name = name; this.salary = salary; }
}

Supplier<Employee> defaultEmp = Employee::new;                  // Picks 0-arg
List<Employee> batch = List.of("Asha", "Ravi").stream()
    .map(Employee::new)                                         // Picks 1-arg(String)
    .toList();
BiFunction<String, BigDecimal, Employee> full = Employee::new;  // Picks 2-arg`,
    rubric: ['Demonstrates Employee::new across Supplier/Function/BiFunction'],
    tags: ['MethodReferences', 'Constructors', 'Scenario'],
  }),
  q({
    questionId: 'CJ-MRF-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a list of integers, how would you convert each integer to a string using a Method Reference?',
    hint: '**`String::valueOf`** (null-safe static ref!) vs **`Object::toString`** (throws `NPE` on `null`!).',
    mentalModel:
      'Use **`nums.stream().map(String::valueOf).toList()`**! Compare that subtle difference against **`Object::toString`** (or `Integer::toString`, which is *ambiguous*!): if a `null` sneaks into the `List<Integer>`, **`String.valueOf(null)`** returns `"null"` without crashing (though filtering `Objects::nonNull` first is even cleaner!), whereas **`Object::toString`** throws **`NullPointerException`**!',
    answerMarkdown: [
      '- **Recommended:** `nums.stream().filter(Objects::nonNull).map(String::valueOf).toList()`.',
      '- **Watch out:** **`Integer::toString`** causes a **compile-time ambiguity error** (static `toString(int)` vs instance `toString()`)!',
    ].join('\n'),
    codeSnippet: `List<Integer> nums = List.of(10, 20, 30);

// Clean & unambiguous (static method reference):
List<String> asStrings = nums.stream()
    .filter(Objects::nonNull)
    .map(String::valueOf)     // ["10", "20", "30"]
    .toList();

// COMPILE ERROR if you try Integer::toString:
// nums.stream().map(Integer::toString).toList(); // Ambiguous! static vs instance!`,
    rubric: ['Uses String::valueOf (and notes Integer::toString ambiguity trap!)'],
    tags: ['MethodReferences', 'Scenario', 'Trap'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-MRF-016',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when you try to compile:\n`Function<Integer, String> f = Integer::toString;`?',
    hint: 'Count how many `toString` methods on `Integer` match **`Integer → String`**!',
    mentalModel:
      'One of Java’s nastiest method-reference puzzlers! **`Integer` has BOTH** `public static String toString(int i)` **AND** inherited `public String toString()` (unbound instance method taking `Integer` as receiver!). Both match `Function<Integer, String>` equally, so javac fails with **`error: reference to toString is ambiguous`**! Use `String::valueOf` or `Object::toString` instead.',
    answerMarkdown: '**Compile error (`reference to toString is ambiguous`)** — matches both static `Integer.toString(int)` and instance `Integer.toString()`.',
    codeSnippet: `// Function<Integer, String> f = Integer::toString; // COMPILE ERROR!
Function<Integer, String> safe = String::valueOf;   // Compiles cleanly!`,
    options: [
      { id: 'A', text: 'Compiles and calls the static `Integer.toString(int)`' },
      { id: 'B', text: 'Compiles and calls the instance `Integer.toString()`' },
      { id: 'C', text: 'Compile error: `reference to toString is ambiguous`' },
      { id: 'D', text: 'Throws `ClassCastException` at runtime' },
    ],
    correctAnswers: ['C'],
    rubric: ['Catches Integer::toString static-vs-instance ambiguity'],
    tags: ['MethodReferences', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-MRF-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens on this line **without ever calling `c.accept("hi")`**?\n`PrintStream out = null; Consumer<String> c = out::println;`',
    hint: 'When is the **receiver object `out`** evaluated for a bound method reference?',
    mentalModel:
      'In Java, a **bound instance method reference** (`out::println`) calls `Objects.requireNonNull(out)` **eagerly RIGHT AT CREATION TIME** — throwing **`NullPointerException`** even though `c.accept(...)` is never invoked! (By contrast, the lambda `s -> out.println(s)` only throws if `c.accept(...)` runs!)',
    answerMarkdown: 'Throws **`NullPointerException` immediately** at `out::println`, because bound method references evaluate and null-check their receiver **eagerly**.',
    codeSnippet: `PrintStream out = null;
Consumer<String> lazy  = s -> out.println(s); // Does NOT throw yet!
Consumer<String> eager = out::println;        // Throws NullPointerException RIGHT HERE!`,
    options: [
      { id: 'A', text: 'Compiles and does nothing since `accept()` is never called' },
      { id: 'B', text: 'Throws `NullPointerException` immediately when `out::println` is evaluated' },
      { id: 'C', text: 'Fails to compile because `out` is `null`' },
      { id: 'D', text: 'Falls back to `System.out.println` automatically' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows bound method ref evaluates & null-checks receiver eagerly'],
    tags: ['MethodReferences', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-MRF-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which category of Method Reference is **`String::compareToIgnoreCase`** when passed to **`list.sort(String::compareToIgnoreCase)`**?',
    hint: 'Is `compareToIgnoreCase` static or instance? Is a specific `String` object captured?',
    mentalModel:
      '`compareToIgnoreCase` is an **instance method** (not static), and no specific `String` instance is captured before `::`. So the **first parameter becomes the receiver** (`(a, b) -> a.compareToIgnoreCase(b)`) — making it an **instance method of an arbitrary object of a particular type (unbound)**!',
    answerMarkdown: '**Instance method of an arbitrary object of a particular type** (`(a, b) -> a.compareToIgnoreCase(b)`).',
    codeSnippet: `List<String> names = new ArrayList<>(List.of("zara", "Asha"));
names.sort(String::compareToIgnoreCase); // (a, b) -> a.compareToIgnoreCase(b)`,
    options: [
      { id: 'A', text: 'Reference to a static method' },
      { id: 'B', text: 'Reference to an instance method of a particular object' },
      { id: 'C', text: 'Reference to an instance method of an arbitrary object of a particular type' },
      { id: 'D', text: 'Reference to a constructor' },
    ],
    correctAnswers: ['C'],
    rubric: ['Correctly classifies unbound instance method reference'],
    tags: ['MethodReferences', 'MCQ'],
  }),
  q({
    questionId: 'CJ-MRF-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What does `Stream.of("a", "b", "c").toArray(String[]::new)` return (compared to no-arg `.toArray()`)?',
    hint: 'No-arg `toArray()` returns **`Object[]`**!',
    mentalModel:
      'Passing the **array constructor reference `String[]::new`** (`IntFunction<String[]>`) tells `Stream` to allocate a properly typed **`String[]`**, avoiding ugly `ClassCastException` casts from no-arg `toArray()` (which returns `Object[]`)!',
    answerMarkdown: 'Returns a strongly typed **`String[]`** (whereas no-arg `toArray()` returns `Object[]`).',
    codeSnippet: `Object[] raw   = Stream.of("a", "b").toArray();               // Object[]
String[] typed = Stream.of("a", "b").toArray(String[]::new);  // String[]`,
    options: [
      { id: 'A', text: '`Object[]`' },
      { id: 'B', text: '`String[]`' },
      { id: 'C', text: '`List<String>`' },
      { id: 'D', text: 'Fails to compile because arrays have no constructors' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Type[]::new produces typed array'],
    tags: ['MethodReferences', 'Constructors', 'MCQ'],
  }),
];
