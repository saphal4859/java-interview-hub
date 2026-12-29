import type { Question } from '../types.js';

const TS = '2026-12-29T11:15:00.000Z';
const BATCH = 'CJ-DSI-24';
const CONCEPT = 'core-java.java-8-features.default-and-static-interface-methods';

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
    tags: ['Java8', 'Interfaces', 'DefaultMethods'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const DEFAULT_STATIC_INTERFACE_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-DSI-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why were `default` and `static` methods introduced in Java 8?',
    hint: '**Backward-compatible interface evolution!** Java 8 had to add **`stream()`**, **`forEach()`**, and **`sort()`** to **`Collection`/`List`** *without breaking millions of existing custom implementations*!',
    mentalModel:
      'Think about the huge problem Java 8 faced: they needed to add **`.stream()`**, **`.forEach()`**, **`.removeIf()`**, and **`.sort()`** straight onto `Collection`, `Iterable`, and `List`. If they had added them as *abstract* methods, **every single custom `List` or `Collection` class on Earth would have instantly failed to compile!** **`default` methods** solved that cleanly — letting interfaces evolve **backward-compatibly** with a concrete fallback body! Meanwhile, **`static` methods** let interfaces host **their own helper & factory methods** right on the interface (like `Comparator.comparing()` and `List.of()`) instead of scattering them across separate plural utility classes (`Collections`, `Comparators`, etc.).',
    answerMarkdown: [
      '1. **`default` methods → Interface evolution without breaking existing classes:** Enabled adding `Collection.stream()`, `Iterable.forEach()`, `List.sort()`, `Map.computeIfAbsent()` in Java 8 seamlessly.',
      '2. **`static` methods → Co-located utility/factory methods:** Eliminates the need for separate helper classes (e.g., `Comparator.comparing()`, `Predicate.not()`, `Stream.of()`).',
      '3. **Bonus (Java 9+):** Added **`private` and `private static`** interface methods to share logic cleanly inside interfaces without exposing it publicly!',
    ].join('\n'),
    codeSnippet: `// WITHOUT default methods: adding stream() to Collection in Java 8 would have
// broken millions of existing custom List/Set classes across the world!
interface Collection<E> extends Iterable<E> {
    default Stream<E> stream() {
        return StreamSupport.stream(spliterator(), false);
    }
}

// Static factory co-located right on Comparator (no separate Comparators class needed!):
Comparator<String> byLength = Comparator.comparingInt(String::length);
List<String> words = new ArrayList<>(List.of("spring", "ai", "java"));
words.sort(byLength);
System.out.println(words); // [ai, java, spring]`,
    rubric: ['Explains backward-compatible interface evolution (stream/forEach/sort)', 'Explains co-located static utility/factory methods'],
    tags: ['Interfaces', 'Java8', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-DSI-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a `default` method in an interface?',
    hint: 'A **public, concrete instance method** declared with the **`default`** keyword inside an interface — **inherited** by implementing classes and **optionally overridden**!',
    mentalModel:
      'A **`default` method** (also called a *defender method*) is a **concrete instance method with a body inside an interface**, marked with the **`default`** keyword. It’s implicitly **`public`**, gets **automatically inherited** by every class that implements the interface, and **can optionally be overridden** by any subclass that wants custom behavior! (Note: you can only use the `default` keyword inside an *interface*, never in a normal class — except of course `switch`’s `default:` label!)',
    answerMarkdown: [
      '- Declared with **`default`** keyword (implicitly **`public`**).',
      '- Has a **method body** `{ ... }`.',
      '- **Inherited** by implementing classes (no forced override!).',
      '- **Overridable** by implementing classes (with `public` visibility!).',
      '- Can call other abstract, `default`, `static`, and `private` (Java 9+) methods on the interface.',
    ].join('\n'),
    codeSnippet: `interface PaymentGateway {
    void charge(BigDecimal amount); // Abstract (every implementer MUST define)

    // Default method: inherited automatically & optionally overridden!
    default void refund(BigDecimal amount) {
        System.out.println("Standard refund initiated: ₹" + amount);
    }
}

class UpiGateway implements PaymentGateway {
    public void charge(BigDecimal amount) { System.out.println("UPI charge: ₹" + amount); }
    // Inherits refund() automatically without writing a single line!
}

PaymentGateway gw = new UpiGateway();
gw.charge(new BigDecimal("500")); // UPI charge: ₹500
gw.refund(new BigDecimal("200")); // Standard refund initiated: ₹200`,
    rubric: ['Explains public concrete method inside interface, inherited and optionally overridden'],
    tags: ['Interfaces', 'DefaultMethods'],
  }),
  q({
    questionId: 'CJ-DSI-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a `static` method in an interface?',
    hint: 'A **public concrete helper method belonging ONLY to the interface itself** — **NOT inherited**, **cannot be overridden**, invoked strictly as **`InterfaceName.method()`**!',
    mentalModel:
      'A **`static` method in an interface** is a concrete helper/factory method that belongs **strictly to the interface type itself** — NOT to implementing classes or instances! That gives two ironclad rules interviewers love testing: **(1) Call it ONLY via `InterfaceName.method()`** (calling it on an implementing class name or object reference won’t even compile!). **(2) It is NOT inherited and cannot be overridden** (defining a method with the same signature in an implementing class is just an unrelated method!).',
    answerMarkdown: [
      '- Implicitly **`public`** (or explicitly `private static` in Java 9+).',
      '- **NOT inherited** by implementing classes or sub-interfaces.',
      '- **Cannot be overridden** (`@Override` fails to compile).',
      '- **Must be called using `InterfaceName.methodName()`**.',
    ].join('\n'),
    codeSnippet: `public interface PriceUtils {
    static BigDecimal applyTax(BigDecimal amount) {
        return amount.multiply(new BigDecimal("1.18"));
    }
}

// CORRECT:
BigDecimal total = PriceUtils.applyTax(new BigDecimal("100")); // 118.00

// COMPILE ERROR if called through implementing class or instance!
// myImpl.applyTax(...);       // Illegal!
// ImplClass.applyTax(...);    // Illegal!`,
    rubric: ['Belongs only to interface, not inherited, not overridable, InterfaceName.method() only'],
    tags: ['Interfaces', 'StaticMethods'],
  }),
  q({
    questionId: 'CJ-DSI-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the differences between `default` and `static` methods in interfaces?',
    hint: 'Compare **inheritance, overriding, invocation syntax, access to `this`/abstract methods, and design purpose**.',
    mentalModel:
      'I contrast them across five crystal-clear points: **`default`** belongs to **implementing instances** — it’s inherited, overridable, called on an object (`obj.foo()`), and can invoke the interface’s abstract methods (`this.bar()`). **`static`** belongs **strictly to the interface** — it’s *not* inherited, *cannot* be overridden, must be called as `InterfaceName.foo()`, and has no `this` reference so it cannot call abstract or `default` methods directly!',
    answerMarkdown: [
      '| Aspect | `default` Method | `static` Method |',
      '| :--- | :--- | :--- |',
      '| **Keyword** | `default` | `static` |',
      '| **Inherited by implementing class?** | **Yes** | **No** |',
      '| **Overridable?** | **Yes** | **No** |',
      '| **How to invoke** | `object.method()` / `Interface.super.method()` | **`InterfaceName.method()` only** |',
      '| **Can call abstract / `default` methods?** | **Yes** (has `this`) | **No** (no `this` instance) |',
      '| **Main purpose** | Backward-compatible behavior evolution | Utility & factory helpers |',
    ].join('\n'),
    codeSnippet: `interface Validator {
    boolean isValid(String input);             // Abstract

    default boolean isInvalid(String input) {  // Calls abstract method via 'this'!
        return !isValid(input);
    }
    static Validator nonBlank() {              // Factory helper on interface itself!
        return s -> s != null && !s.isBlank();
    }
}`,
    rubric: ['Contrasts inheritance, overriding, invocation, this/abstract access, and purpose'],
    tags: ['Interfaces', 'Comparison'],
  }),
  q({
    questionId: 'CJ-DSI-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you declare and implement a `default` method in an interface?',
    hint: 'Inside the interface use **`default ReturnType name(...) { ... }`**; in the class either **inherit it directly** (do nothing!) or **override it as `public`** (without the `default` keyword!).',
    mentalModel:
      'Declaring it is easy: add **`default`** before the return type inside the interface and provide a `{ ... }` body. In an implementing class, you have two choices: **(1)** write **nothing** and inherit the interface’s default behavior directly, or **(2)** **override it** as a regular **`public`** method — **dropping the `default` keyword** (leaving `default` in a class fails to compile!). And if your override wants to reuse the original behavior, call **`InterfaceName.super.method()`**!',
    answerMarkdown: [
      '- **In interface:** `default void greet() { ... }` (implicitly `public`).',
      '- **In implementing class (option A):** Do nothing — inherits automatically.',
      '- **In implementing class (option B):** Override with **`public`** (do **NOT** write `default` in the class!).',
    ].join('\n'),
    codeSnippet: `interface Logger {
    void log(String msg);

    default void logError(String msg) {       // Declared with 'default' in interface
        log("[ERROR] " + msg);
    }
}

class ConsoleLogger implements Logger {
    @Override public void log(String msg) { System.out.println(msg); }

    @Override public void logError(String msg) { // NO 'default' keyword, MUST be public!
        System.err.println("CRITICAL: " + msg);
    }
}`,
    rubric: ['Shows interface declaration + class inheritance/override without default keyword'],
    tags: ['Interfaces', 'DefaultMethods'],
  }),
  q({
    questionId: 'CJ-DSI-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can an interface have multiple `default` methods?',
    hint: '**Yes — unlimited!** Even inside a **`@FunctionalInterface`**, as long as there is still exactly **1 abstract method**!',
    mentalModel:
      '**Yes — an interface can declare as many `default` methods (and `static` / Java 9+ `private` methods) as needed!** Look at **`java.util.Comparator<T>`** or **`java.util.List<E>`** in the JDK — each has *dozens* of `default` methods (`thenComparing`, `reversed`, `sort`, `replaceAll`, `spliterator`)!',
    answerMarkdown: [
      '- **Answer:** **Yes** — zero limit on `default` methods.',
      '- **Functional Interface compatibility:** Adding multiple `default` methods does **NOT** break `@FunctionalInterface`!',
      '- **JDK proof:** `Comparator<T>` has 1 abstract method and 10+ `default` methods!',
    ].join('\n'),
    codeSnippet: `interface Auditable {
    String id(); // The ONE abstract method (still a valid @FunctionalInterface!)

    default String createdTag() { return "CREATED:" + id(); }
    default String updatedTag() { return "UPDATED:" + id(); }
    default String deletedTag() { return "DELETED:" + id(); }
}

Auditable order = () -> "ORD-42";
System.out.println(order.createdTag()); // CREATED:ORD-42
System.out.println(order.updatedTag()); // UPDATED:ORD-42`,
    rubric: ['Answers Yes + notes FunctionalInterface compatibility / JDK example'],
    tags: ['Interfaces', 'DefaultMethods'],
  }),
  q({
    questionId: 'CJ-DSI-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a class override a `default` method provided by an interface?',
    hint: '**Yes!** Must use **`public`** visibility (interface methods are `public` — weakening to package-private/`protected` fails to compile!), and **can still call `InterfaceName.super.method()`**.',
    mentalModel:
      '**Yes — overriding a `default` method works just like normal runtime polymorphism!** Two rules to mention: **(1)** the overriding method in the class **must be `public`** (you cannot narrow visibility from `public` to default/protected!), and **(2)** **never** include the `default` keyword in the class. You can even **extend** the original default behavior by invoking `InterfaceName.super.myMethod()` inside your override!',
    answerMarkdown: [
      '- **Overridable?** **Yes** (normal runtime dynamic dispatch).',
      '- **Visibility rule:** Must remain **`public`** (narrowing causes compile error!).',
      '- **Reuse parent default:** Call **`InterfaceName.super.methodName()`** inside the override.',
    ].join('\n'),
    codeSnippet: `interface Notifier {
    default void send(String msg) { System.out.println("Base send: " + msg); }
}

class AuditNotifier implements Notifier {
    @Override
    public void send(String msg) {       // Must be public!
        System.out.println("Auditing...");
        Notifier.super.send(msg);        // Reuses interface's default method!
    }
}`,
    rubric: ['Answers Yes + public visibility rule + InterfaceName.super reuse'],
    tags: ['Interfaces', 'DefaultMethods'],
  }),
  q({
    questionId: 'CJ-DSI-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a `static` interface method be overridden by an implementing class?',
    hint: '**NO!** `static` interface methods are **NOT inherited** — writing the same method in a class creates an **unrelated method**, and **`@Override` fails to compile**!',
    mentalModel:
      '**No — `static` interface methods cannot be overridden!** Because they aren’t inherited by implementing classes at all, adding a method with the same signature in the class is *not* overriding (and isn’t even classic method hiding in the inheritance sense — it’s simply a **completely separate method** belonging to the class!). Putting `@Override` on it causes a **compile error**.',
    answerMarkdown: [
      '- **Answer:** **No** — static interface methods are not inherited and never participate in polymorphism.',
      '- **Adding `@Override`:** Compile error (`method does not override or implement a method from a supertype`).',
    ].join('\n'),
    codeSnippet: `interface Greeting {
    static void sayHi() { System.out.println("Interface Hi"); }
}

class Person implements Greeting {
    // @Override // COMPILE ERROR if uncommented!
    static void sayHi() { System.out.println("Class Hi (unrelated method!)"); }
}

// Greeting.sayHi() -> "Interface Hi"
// Person.sayHi()   -> "Class Hi (unrelated method!)"`,
    rubric: ['Answers No + explains not inherited + @Override compile error'],
    tags: ['Interfaces', 'StaticMethods', 'Trap'],
  }),
  q({
    questionId: 'CJ-DSI-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we call a `static` interface method using an implementing class object?',
    hint: '**NO — COMPILE ERROR!** Unlike static methods on a *superclass*, interface static methods can be called **ONLY via `InterfaceName.method()`**!',
    mentalModel:
      '**No — it won’t even compile!** That’s a **favorite Java trap** because people remember that static methods on a *superclass* *can* (unfortunately) be called via a subclass name or object reference (`obj.staticHelper()`). Java 8 **intentionally fixed that mistake** for interfaces: a `static` interface method can **ONLY** be called using **`InterfaceName.methodName()`** — never `implObj.method()` and never `ImplClass.method()`!',
    answerMarkdown: [
      '- **Answer:** **No — compile-time error** (`This static method of interface X can only be accessed as X.method()`).',
      '- **Contrast:** Superclass `static` methods *do* allow `subObj.staticMethod()` (discouraged); **interface `static` methods strictly forbid it**.',
    ].join('\n'),
    codeSnippet: `interface MathHelper {
    static int square(int n) { return n * n; }
}
class Calc implements MathHelper {}

Calc c = new Calc();
int ok = MathHelper.square(5); // 25 — ONLY legal syntax!
// c.square(5);                // COMPILE ERROR!
// Calc.square(5);             // COMPILE ERROR!`,
    rubric: ['Answers No (compile error) + contrasts with superclass static methods'],
    tags: ['Interfaces', 'StaticMethods', 'Trap'],
  }),
  q({
    questionId: 'CJ-DSI-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when two interfaces provide `default` methods with the same signature?',
    hint: '**Diamond Problem!** **Compile error** (*“inherits unrelated defaults”*) — unless the implementing class **explicitly overrides the method** (optionally calling **`A.super.m()`** or **`B.super.m()`**)! *(Wait: also mention **Rule 2: more-specific sub-interface wins!**)*',
    mentalModel:
      'This is Java’s **classic multiple-inheritance conflict rule** — Java refuses to guess! If two *unrelated* interfaces `A` and `B` both declare `default void run()`, a class `C implements A, B` **fails to compile** with `inherits unrelated defaults for run()`. You **must explicitly override `run()` inside `C`**, choosing your own logic, `A.super.run()`, `B.super.run()`, or both! *(Smart bonus rule: if `B extends A` — meaning `B` is **more specific** than `A` — Java automatically picks **`B`’s default** with NO conflict!)*',
    answerMarkdown: [
      '- **Unrelated interfaces (`A` and `B` both define `default m()`):** **Compile error!** Implementing class **must override `m()`** to resolve ambiguity.',
      '- **Sub-interface exception (`B extends A`):** **`B` wins automatically** (most-specific interface rule — no conflict!).',
      '- **Abstract + default conflict:** Even if `A` has `default m()` and `B` has `abstract m()`, the class **must still override `m()`**!',
    ].join('\n'),
    codeSnippet: `interface A { default void log() { System.out.println("From A"); } }
interface B { default void log() { System.out.println("From B"); } }

class Service implements A, B {
    // WITHOUT override -> COMPILE ERROR: inherits unrelated defaults for log()!
    @Override
    public void log() {
        A.super.log(); // Explicitly select A (or B.super.log(), or both!)
    }
}`,
    rubric: ['Explains compile error on unrelated defaults + override fix + more-specific sub-interface rule'],
    tags: ['Interfaces', 'DefaultMethods', 'DiamondProblem', 'Trap'],
  }),
  q({
    questionId: 'CJ-DSI-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a class inherits a `default` method from an interface and a method with the same signature from its superclass?',
    hint: '**Rule #1: “Classes ALWAYS win!”** The superclass method takes **automatic priority** over *any* interface `default` method — zero conflict, no override needed!',
    mentalModel:
      'Remember Java’s **3 resolution rules** in exact priority order: **(1) Classes always win** — a concrete method declared in a class or superclass *always* beats any interface `default` method, with **zero conflict and zero compile error**! **(2) More-specific sub-interface wins** (`B extends A` beats `A`). **(3) Unrelated defaults collide** → implementing class **must override** explicitly!',
    answerMarkdown: [
      '- **Winner:** **The superclass method ALWAYS wins** (“Class wins over Interface” rule).',
      '- **Compile error?** **No** — resolved automatically, even if the superclass method is inherited from a grandparent class!',
      '- **Why?** Preserves 100% backward compatibility with pre-Java-8 class hierarchies.',
    ].join('\n'),
    codeSnippet: `class Base {
    public void greet() { System.out.println("Hello from Base class"); }
}
interface Greeter {
    default void greet() { System.out.println("Hello from Interface"); }
}

class Child extends Base implements Greeter {
    // No conflict! Base.greet() wins automatically!
}

new Child().greet(); // Prints: "Hello from Base class"!`,
    rubric: ['States Class-wins rule clearly + mentions all 3 resolution priorities'],
    tags: ['Interfaces', 'DefaultMethods', 'Inheritance'],
  }),
  q({
    questionId: 'CJ-DSI-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a `default` method access instance variables of an implementing class?',
    hint: '**Not directly!** Interfaces have **no instance state** (all interface fields are `public static final` constants!) — it can only interact with state through **abstract getter/setter methods** on the interface!',
    mentalModel:
      '**No — not directly**, because an interface has no knowledge of any implementing class’s private instance fields and **cannot hold instance fields itself** (every field declared in an interface is implicitly `public static final`). The clean workaround is **calling an abstract method declared on the interface** (like `getBalance()` or `id()`) — at runtime, dynamic dispatch invokes the implementing class’s getter to read its instance state!',
    answerMarkdown: [
      '- **Direct field access:** **No** (interface cannot see subclass fields; interface fields are always `public static final` constants).',
      '- **Indirect access (standard pattern):** Call an abstract getter method on the interface (e.g., `default boolean isActive() { return getStatus() == Status.ACTIVE; }`).',
    ].join('\n'),
    codeSnippet: `interface Account {
    BigDecimal getBalance(); // Abstract getter exposes implementing class's private field

    default boolean isOverdrawn() {
        // Interface cannot touch 'this.balance' directly -> delegates to abstract getter!
        return getBalance().compareTo(BigDecimal.ZERO) < 0;
    }
}

class CheckingAccount implements Account {
    private BigDecimal balance = new BigDecimal("-50.00");
    public BigDecimal getBalance() { return balance; }
}

System.out.println(new CheckingAccount().isOverdrawn()); // true`,
    rubric: ['No direct access (no instance state in interfaces)', 'Shows abstract getter workaround'],
    tags: ['Interfaces', 'DefaultMethods'],
  }),
  q({
    questionId: 'CJ-DSI-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can a `static` method in an interface call a `default` method directly?',
    hint: '**NO — compile error!** A `static` method has **no `this` instance**! It *can* call it only **indirectly through an object instance passed as a parameter** (or created inside)!',
    mentalModel:
      '**No — not directly!** Just like in a regular class, a `static` method belongs to the type, not an object — so it has **no `this` reference** to call an instance (`default` or `abstract`) method. Trying to call `myDefault()` directly inside a `static` interface method fails to compile with **`non-static method cannot be referenced from a static context`**. To call it, you must pass an instance (`static void helper(MyInterface obj) { obj.myDefault(); }`).',
    answerMarkdown: [
      '- **Direct call:** **No** (compile error: no `this` context in `static` method).',
      '- **Indirect call:** **Yes**, if you hold a reference to an implementing instance (`obj.defaultMethod()`).',
      '- **Reverse direction:** A `default` method **CAN** freely call a `static` interface method directly!',
    ].join('\n'),
    codeSnippet: `interface Printer {
    default void print(String s) { System.out.println(s); }

    static void printTwice(Printer p, String s) {
        // print(s);  // COMPILE ERROR: non-static method in static context!
        p.print(s);   // LEGAL: called on explicit instance parameter!
        p.print(s);
    }
}`,
    rubric: ['No direct call (no this) + allowed via explicit instance param'],
    tags: ['Interfaces', 'StaticMethods', 'DefaultMethods'],
  }),
  q({
    questionId: 'CJ-DSI-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can an interface’s `default` method be declared as `final`, `synchronized`, or `native`?',
    hint: '**NO to all three (`final`, `synchronized`, `native`)!** Explain **WHY** for each — especially **`synchronized`**, where you can still use a **`synchronized (this) { ... }`** block *inside* the body!',
    mentalModel:
      '**No — Java forbids `final`, `synchronized`, and `native` on interface `default` methods!** Here’s the crisp *why* behind each: **`final`** contradicts the purpose of `default` methods (implementing classes must always be allowed to override them — and `interface` methods can’t be locked down). **`synchronized`** is disallowed on the method header because locking is an *implementation detail* that shouldn’t leak into a public interface contract (though you *can* still write `synchronized (this) { ... }` inside the body if genuinely needed!). **`native`** is forbidden because interfaces have no concrete instance state or JVM native bindings tied to them.',
    answerMarkdown: [
      '| Modifier | Allowed on `default`? | Why Not? |',
      '| :--- | :--- | :--- |',
      '| **`final`** | **No ❌** | Compile error — `default` methods must stay overridable |',
      '| **`synchronized`** | **No ❌** | Compile error — locking is an implementation detail *(workaround: `synchronized (this) {}` block inside body!)* |',
      '| **`native`** | **No ❌** | Compile error — illegal modifier in interface |',
      '| **`private`** *(Java 9+)* | Separate (not with `default`) | Helper methods inside interface only |',
    ].join('\n'),
    codeSnippet: `interface SafeOps {
    // default final void a() {}        // COMPILE ERROR!
    // default synchronized void b() {} // COMPILE ERROR!
    // default native void c();         // COMPILE ERROR!

    // Legal workaround if synchronization is needed:
    default void updateSafely() {
        synchronized (this) {
            System.out.println("Thread-safe body inside default method");
        }
    }
}`,
    rubric: ['No to all 3 with rationale + mentions synchronized(this) block workaround'],
    tags: ['Interfaces', 'DefaultMethods', 'Trap'],
  }),
  q({
    questionId: 'CJ-DSI-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can one interface’s `default` method invoke another interface’s `default` method using `InterfaceName.super`?',
    hint: '**Yes — ONLY if it is a *direct* super-interface!** Calling a **grandparent** interface’s default method (`GrandParent.super.m()`) **fails to compile** (prevents bypassing the immediate parent’s override!).',
    mentalModel:
      '**Yes — with one crucial rule!** An interface `Child extends Parent` can call **`Parent.super.myMethod()`** inside its own `default` method (or resolve a conflict between two direct parents `ParentA` and `ParentB`!). **HOWEVER**, you can **NOT** skip a level to call a **grandparent** (`GrandParent.super.myMethod()`) — Java strictly forbids bypassing your immediate super-interface to protect encapsulation!',
    answerMarkdown: [
      '- **Direct super-interface:** **Yes ✅** (`DirectParent.super.methodName()`).',
      '- **Grandparent (indirect) interface:** **No ❌** (compile error: `not an enclosing interface` — cannot bypass immediate parent!).',
      '- **Unrelated interface:** **No ❌** (must extend/implement it directly).',
    ].join('\n'),
    codeSnippet: `interface Base { default void info() { System.out.println("Base"); } }
interface Mid extends Base {
    @Override
    default void info() {
        Base.super.info(); // VALID: Base is a DIRECT super-interface of Mid!
        System.out.println("Mid");
    }
}
interface Leaf extends Mid {
    @Override
    default void info() {
        Mid.super.info();  // VALID: Mid is direct parent of Leaf
        // Base.super.info(); // COMPILE ERROR: cannot skip Mid to reach grandparent Base!
    }
}`,
    rubric: ['Yes for direct super-interface', 'No for grandparent/indirect super-interface'],
    tags: ['Interfaces', 'DefaultMethods', 'Trap'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-DSI-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if a class implements two interfaces that contain `default` methods with the same name and signature? How would you resolve the conflict?',
    hint: '**Compile-time error!** Resolve by **overriding the method** inside the class and picking **`A.super.m()`**, **`B.super.m()`**, both, or brand-new behavior.',
    mentalModel:
      'The code **fails to compile** with `class X inherits unrelated defaults for m() from types A and B`! You **must** resolve the diamond conflict explicitly by **overriding `m()` inside the implementing class** — inside that override you can delegate to **`A.super.m()`**, delegate to **`B.super.m()`**, call **both**, or write completely custom logic.',
    answerMarkdown: [
      '- **Without override:** **Compile error** (ambiguous unrelated defaults).',
      '- **Resolution:** Override the method as `public` inside the implementing class and choose **`InterfaceA.super.method()`**, **`InterfaceB.super.method()`**, both, or custom logic.',
    ].join('\n'),
    codeSnippet: `interface EmailChannel { default void send(String msg) { System.out.println("Email: " + msg); } }
interface SmsChannel   { default void send(String msg) { System.out.println("SMS: " + msg); } }

class AlertService implements EmailChannel, SmsChannel {
    @Override
    public void send(String msg) {
        EmailChannel.super.send(msg); // Resolves conflict explicitly!
    }
}`,
    rubric: ['Predicts compile error + resolves via override and InterfaceName.super'],
    tags: ['Interfaces', 'DiamondProblem', 'Scenario'],
  }),
  q({
    questionId: 'CJ-DSI-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If a superclass and an interface both provide a method with the same signature, which implementation gets executed?',
    hint: '**The superclass implementation ALWAYS executes** (“Class wins over Interface” — zero conflict, no override required!).',
    mentalModel:
      '**The superclass method executes every single time** — no compile error, no ambiguity! Under Java’s resolution rules, **class declarations always outrank interface `default` methods** (protecting legacy hierarchies from sudden behavior changes when an interface later adds a `default` method).',
    answerMarkdown: [
      '- **Executed:** **Superclass implementation** (“Class always wins”).',
      '- **No conflict error** even if the class implements multiple interfaces with that same default method!',
    ].join('\n'),
    codeSnippet: `class BaseWorker { public void start() { System.out.println("BaseWorker"); } }
interface RunnableTask { default void start() { System.out.println("RunnableTask"); } }

class MyWorker extends BaseWorker implements RunnableTask {}

new MyWorker().start(); // Prints: "BaseWorker" (class wins!)`,
    rubric: ['States superclass wins unconditionally without conflict'],
    tags: ['Interfaces', 'DefaultMethods', 'Scenario'],
  }),
  q({
    questionId: 'CJ-DSI-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Suppose an interface has a `default` method and an implementing class overrides it. Which implementation will execute when the method is called?',
    hint: '**Always the implementing class’s overridden version** — even when held behind an **interface reference (`MyInterface ref = new Impl()`)** thanks to **runtime polymorphism**!',
    mentalModel:
      '**The implementing class’s overridden version always executes** — whether you hold the object via the class type (`Impl ref = new Impl()`) *or* the interface reference (`MyInterface ref = new Impl()`)! Just like any normal overridden method, Java performs **runtime dynamic dispatch** on the actual object type on the heap.',
    answerMarkdown: [
      '- **Executed:** **The overriding class’s implementation** (standard runtime polymorphism).',
      '- Holds true even when called through an **interface-typed reference** (`Interface ref = new Impl(); ref.method();`).',
    ].join('\n'),
    codeSnippet: `interface Discount { default int percent() { return 5; } }
class VipDiscount implements Discount {
    @Override public int percent() { return 20; }
}

Discount ref = new VipDiscount(); // Interface reference!
System.out.println(ref.percent()); // 20 (runtime object's override executes!)`,
    rubric: ['States class override executes via runtime polymorphism even on interface ref'],
    tags: ['Interfaces', 'Polymorphism', 'Scenario'],
  }),
  q({
    questionId: 'CJ-DSI-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If you add a new `default` method to an existing interface, how does it affect classes that already implement that interface?',
    hint: '**Source- and binary-compatible!** Existing classes **keep compiling and running untouched** — *except* for **two edge cases**: diamond conflict or accidental signature clash!',
    mentalModel:
      'In **99% of cases, existing implementing classes continue compiling and running with zero changes** — they simply inherit the new `default` method automatically! **Bonus senior nuance:** mention the **two rare breaking edge cases**! **(1)** If an implementing class *also* implements another interface with the exact same `default` method signature, that class hits a **diamond compile error** on recompile. **(2)** If an existing class already defined a method with the same name/params but a **different return type** or **`private`/package visibility**, recompiling fails with a signature conflict!',
    answerMarkdown: [
      '- **Normal impact:** **Zero breaking change** — existing classes automatically inherit the new `default` method without recompiling or editing.',
      '- **2 rare edge cases to watch in library evolution:**',
      '  1. **Diamond collision:** Another interface implemented by the same class already has a `default` method with that signature.',
      '  2. **Signature/return clash:** An existing class already has a `private`/`protected` method or incompatible return type with the same name/params.',
    ].join('\n'),
    codeSnippet: `interface ReportService {
    void generate();

    // Safely added in v2 — ALL existing v1 classes keep compiling & running!
    default String format() {
        return "PDF";
    }
}

class SalesReport implements ReportService {
    public void generate() { System.out.println("Generating sales report..."); }
    // Didn't need to edit SalesReport at all to support format()!
}

ReportService svc = new SalesReport();
System.out.println("Default format: " + svc.format()); // Default format: PDF`,
    rubric: ['Explains backward compatibility + notes rare diamond/signature clash edge case'],
    tags: ['Interfaces', 'DefaultMethods', 'Scenario'],
  }),
  q({
    questionId: 'CJ-DSI-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If two interfaces provide conflicting `default` methods, how can the implementing class explicitly invoke **both** implementations?',
    hint: 'Override the method and call **`InterfaceA.super.method();`** followed by **`InterfaceB.super.method();`**!',
    mentalModel:
      'Override the conflicting method inside the implementing class, then call **both `InterfaceA.super.method()` and `InterfaceB.super.method()`** in the exact order you want them executed! That lets you compose both behaviors cleanly with zero duplication.',
    answerMarkdown: [
      '- Override the method as `public` in the implementing class.',
      '- Invoke **`InterfaceA.super.method()`** and **`InterfaceB.super.method()`** in desired sequence.',
    ].join('\n'),
    codeSnippet: `interface AuditLog { default void record(String e) { System.out.println("AUDIT: " + e); } }
interface Metrics  { default void record(String e) { System.out.println("METRIC: " + e); } }

class OrderTracker implements AuditLog, Metrics {
    @Override
    public void record(String event) {
        AuditLog.super.record(event); // Runs AuditLog's default
        Metrics.super.record(event);  // Runs Metrics's default
    }
}`,
    rubric: ['Shows overriding and invoking both A.super.m() and B.super.m()'],
    tags: ['Interfaces', 'DiamondProblem', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-DSI-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Can an interface declare a `default` method that overrides **`toString()`**, **`equals(Object)`**, or **`hashCode()`** from `java.lang.Object`?',
    hint: 'Remember **Rule #1: “Class always wins!”** — and every class already inherits from `Object`!',
    mentalModel:
      'Classic Java 8 interview gotcha! **NO — it fails to compile** with **`A default method cannot override a method from java.lang.Object`!** Why? Because every implementing class already extends `Object`, so under the “Class wins over Interface” rule, `Object`’s version would *always* beat the interface’s `default` method — making it completely unreachable dead code!',
    answerMarkdown: '**Compile error** — a `default` method **cannot** override `Object`’s `equals`, `hashCode`, or `toString` (because every class inherits from `Object`, so the default would never win).',
    codeSnippet: `interface Broken {
    // COMPILE ERROR: A default method cannot override a method from java.lang.Object!
    // default String toString() { return "x"; }
    // default boolean equals(Object o) { return false; }
    // default int hashCode() { return 1; }
}
// Why? Because every class extends Object, so Object's method would ALWAYS win!`,
    options: [
      { id: 'A', text: 'Yes — it overrides `Object.toString()` for all implementing classes' },
      { id: 'B', text: 'No — compile error: a `default` method cannot override a method from `java.lang.Object`' },
      { id: 'C', text: 'Yes, but only inside `@FunctionalInterface`' },
      { id: 'D', text: 'Compiles with a warning and is ignored at runtime' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows default methods cannot override Object methods'],
    tags: ['Interfaces', 'DefaultMethods', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-DSI-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Given `interface A { default void hi() { ... } }`, `interface B extends A { default void hi() { ... } }`, and `class C implements A, B {}` — what happens?',
    hint: 'Check **Rule #2: most-specific sub-interface**!',
    mentalModel:
      'No conflict! Because **`B extends A`**, `B` is strictly **more specific** than `A` — so Java automatically selects **`B.hi()`** without forcing `C` to override it!',
    answerMarkdown: 'Compiles cleanly and runs **`B.hi()`** — the most-specific sub-interface wins automatically.',
    codeSnippet: `interface A {
    default String hi() { return "A"; }
}
interface B extends A {
    @Override
    default String hi() { return "B"; } // More specific sub-interface!
}
class C implements A, B {} // NO conflict! B extends A -> B wins automatically!

System.out.println(new C().hi()); // Output: B`,
    options: [
      { id: 'A', text: 'Compile error: unrelated defaults for `hi()`' },
      { id: 'B', text: 'Compiles and executes `B.hi()` (most-specific interface wins)' },
      { id: 'C', text: 'Compiles and executes `A.hi()`' },
      { id: 'D', text: 'Throws `AbstractMethodError` at runtime' },
    ],
    correctAnswers: ['B'],
    rubric: ['Applies most-specific sub-interface resolution rule'],
    tags: ['Interfaces', 'DefaultMethods', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-DSI-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which feature was added to **Java interfaces in Java 9** specifically to eliminate duplicated code across multiple `default` and `static` methods?',
    hint: 'Helper methods visible **only inside the interface itself**!',
    mentalModel:
      'In Java 8, if two `default` methods shared 10 lines of validation logic, you had to make the helper `public` (polluting your API!). **Java 9** added **`private` and `private static` methods** inside interfaces so `default` and `static` methods can share private helpers cleanly!',
    answerMarkdown: '**`private` and `private static` interface methods** (Java 9+) let `default`/`static` methods reuse logic without exposing it publicly.',
    codeSnippet: `interface Logger {
    default void info(String m)  { log("INFO", m); }
    default void error(String m) { log("ERROR", m); }

    // Java 9+ private helper avoids duplicating formatting logic WITHOUT exposing it publicly!
    private void log(String level, String msg) {
        System.out.println("[" + level + "] " + msg);
    }
}`,
    options: [
      { id: 'A', text: '`protected` interface methods' },
      { id: 'B', text: '`private` and `private static` interface methods' },
      { id: 'C', text: 'Interface constructors' },
      { id: 'D', text: 'Mutable instance fields inside interfaces' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Java 9 private/private static interface methods'],
    tags: ['Interfaces', 'Java9', 'MCQ'],
  }),
  q({
    questionId: 'CJ-DSI-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'If `interface A` defines `default void go()` and `interface B` (unrelated) defines `abstract void go()`, what happens for `class C implements A, B {}`?',
    hint: 'Does `A`’s `default` automatically satisfy `B`’s `abstract` method?',
    mentalModel:
      '**Sneaky trap!** Java refuses to assume `A`’s default implementation fits `B`’s unrelated contract — so `class C implements A, B {}` **FAILS to compile**! `C` must explicitly override `go()` (and may call `A.super.go()` if desired).',
    answerMarkdown: '**Compile error** — `C` must explicitly override `go()` (it cannot silently satisfy unrelated abstract `B.go()` with `A.go()`).',
    codeSnippet: `interface A { default void go() { System.out.println("A"); } }
interface B { void go(); } // Abstract!

// class C implements A, B {} // COMPILE ERROR: must override go()!
class C implements A, B {
    @Override public void go() { A.super.go(); } // Fixed!
}`,
    options: [
      { id: 'A', text: 'Compiles cleanly and automatically uses `A.go()`' },
      { id: 'B', text: 'Compile error — `C` must explicitly override `go()`' },
      { id: 'C', text: 'Throws `IllegalStateException` at runtime' },
      { id: 'D', text: 'Makes `go()` static in `C`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows abstract + unrelated default still forces explicit override'],
    tags: ['Interfaces', 'DefaultMethods', 'MCQ', 'Trap'],
  }),
];
