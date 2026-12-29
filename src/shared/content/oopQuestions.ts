import type { Question } from '../types.js';

const TS = '2026-12-29T05:30:00.000Z';
const BATCH = 'CJ-OOP-30-V2';
const CONCEPT =
  'core-java.java-fundamentals.oop-principles-encapsulation-inheritance-polymorphism-abstraction';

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
    tags: ['OOP'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const OOP_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-OOP-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Object-Oriented Programming (OOP)? What are its four main principles?',
    hint: 'Lead with why OOP exists (bundling data + rules together), then give a one-liner for each pillar.',
    mentalModel:
      'I’d explain it like this: OOP is a way of designing software around real-world objects that hold both their own data and the rules that operate on that data. It rests on four pillars — encapsulation protects state, abstraction hides complexity, inheritance reuses shared structure, and polymorphism lets one interface work with many implementations.',
    answerMarkdown: [
      'When code grows large, keeping data in one place and functions that modify it somewhere else quickly becomes fragile. OOP solves this by grouping **state (fields)** and **behavior (methods)** together into objects that collaborate.',
      '',
      'Here are the four pillars and how they help in real Java backends:',
      '- **Encapsulation** — Keep fields `private` and let only validated methods change them. *Example:* `BankAccount.withdraw()` refuses to let balance go negative.',
      '- **Abstraction** — Expose *what* a component can do while hiding *how* it does it. *Example:* calling `paymentGateway.charge()` without caring about Stripe HTTP payloads.',
      '- **Inheritance** — Share common code in a parent class when there is a genuine *is-a* relationship. *Example:* `AdminUser extends User`.',
      '- **Polymorphism** — Write code against a common parent type or interface and let Java run the right implementation automatically.',
    ].join('\n'),
    codeSnippet: `// Encapsulation: fields stay private; ONLY validated methods can change balance!
class BankAccount {
    private BigDecimal balance = BigDecimal.ZERO; // Hidden internal state

    public void deposit(BigDecimal amount) {
        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Deposit must be positive");
        }
        this.balance = this.balance.add(amount); // Validated transition
    }

    public void withdraw(BigDecimal amount) {
        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Withdrawal must be positive");
        }
        if (this.balance.compareTo(amount) < 0) {
            throw new IllegalStateException("Insufficient funds");
        }
        this.balance = this.balance.subtract(amount);
    }

    public BigDecimal getBalance() { return balance; }
}`,
    followUps: [
      {
        q: 'Which of the four pillars do you rely on most in Spring Boot apps?',
        a: 'Mostly **abstraction** (coding services against interfaces) and **encapsulation** (keeping domain rules inside entities/services instead of leaking them into controllers).',
      },
    ],
    rubric: ['Explains bundling state + behavior', 'Gives a clear one-liner for all 4 pillars'],
    tags: ['OOP', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-OOP-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a class and an object in Java?',
    hint: 'Use a quick blueprint vs house analogy, then mention where each lives in JVM memory.',
    mentalModel:
      'Simply put, a class is the blueprint and an object is a real instance created from that blueprint using `new`. You write the class once, it gets loaded into JVM Metaspace, and every object you create from it gets its own separate space on the Heap.',
    answerMarkdown: [
      'A **class** describes *what* an object will have (fields) and *what* it can do (methods), without taking up instance memory on its own. An **object** is a live thing created at runtime with actual values inside its fields.',
      '',
      '| Aspect | Class | Object |',
      '| :--- | :--- | :--- |',
      '| What it is | Template / blueprint | Concrete runtime instance |',
      '| JVM memory | Loaded once in **Metaspace** | Each `new` allocates on the **Heap** |',
      '| State | Defines field names & types | Holds its own actual values |',
      '| Example | `class Order` | `new Order("ORD-1")`, `new Order("ORD-2")` |',
    ].join('\n'),
    codeSnippet: `class User {
    String name; // Instance field (each object gets its own copy)
    User(String name) { this.name = name; }
}

// Class 'User' is loaded ONCE in Metaspace.
// Each 'new' allocates a SEPARATE object on the Heap:
User u1 = new User("Asha"); // Heap object #1 (name = "Asha")
User u2 = new User("Ravi"); // Heap object #2 (name = "Ravi")

u1.name = "Asha K";         // Changes ONLY u1; u2 stays "Ravi"!
System.out.println(u1.name + " | " + u2.name); // Asha K | Ravi
System.out.println(u1 == u2);                  // false (different Heap objects)`,
    rubric: ['Blueprint vs instance', 'Metaspace vs Heap distinction'],
    tags: ['OOP', 'Class', 'Object'],
  }),
  q({
    questionId: 'CJ-OOP-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the differences between procedural programming and object-oriented programming?',
    hint: 'Contrast step-by-step functions over shared data vs objects owning their own data and rules.',
    mentalModel:
      'In procedural programming, you think in terms of a sequence of functions operating on shared data — great for small scripts or data pipelines. In OOP, you model the domain as objects that own their data and enforce their own rules, which scales much better when a backend grows across teams.',
    answerMarkdown: [
      'Both styles work — the difference is **how you organize change**:',
      '',
      '| Aspect | Procedural (e.g., C) | OOP (e.g., Java) |',
      '| :--- | :--- | :--- |',
      '| Building block | Functions / procedures | Objects (data + methods) |',
      '| Data safety | Data is often global or widely exposed | Data stays `private` behind methods |',
      '| Adding a new variant | Often means editing `if/else` or `switch` | Add a new class implementing an interface |',
      '| Best suited for | Scripts, utilities, batch transforms | Large business systems with evolving rules |',
    ].join('\n'),
    rubric: ['Contrasts functions over shared data vs objects owning state', 'Explains when each fits well'],
    tags: ['OOP', 'Paradigms'],
  }),
  q({
    questionId: 'CJ-OOP-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a constructor in Java? What are its types?',
    hint: 'Explain why constructors exist, name the 4 types, and mention the default-constructor gotcha.',
    mentalModel:
      'A constructor is the initialization block Java runs automatically every time you call `new` — it makes sure an object starts life in a valid state. There are four types people talk about: default (compiler-generated when you write none), explicit no-arg, parameterized, and copy constructors.',
    answerMarkdown: [
      'A constructor shares the **exact same name as the class** and has **no return type** (not even `void`). Its job is to populate required fields and validate invariants before anyone else uses the object.',
      '',
      '- **Default constructor:** Automatically added by `javac` *only* if you write **zero** constructors yourself. The moment you add a parameterized constructor, Java stops generating the default one (a common JPA/Jackson surprise!).',
      '- **No-arg constructor:** An explicit empty-parameter constructor — often required by frameworks like Hibernate or Jackson to instantiate objects via reflection.',
      '- **Parameterized constructor:** Takes required values up front so you never have half-built objects (also how Spring Boot does constructor injection).',
      '- **Copy constructor:** Takes another instance of the same class to duplicate its values safely (`new Account(existing)`).',
      '',
      'You can chain constructors with `this(...)` (same class) or `super(...)` (parent class), and it must be the **first line** inside the constructor.',
    ].join('\n'),
    codeSnippet: `class Account {
    private final String id;
    private final BigDecimal balance;

    // 1. Parameterized constructor #1 -> chains to constructor #2 using this(...)
    Account(String id) {
        this(id, BigDecimal.ZERO); // Must be the FIRST statement!
    }

    // 2. Main parameterized constructor (validates invariants once!)
    Account(String id, BigDecimal balance) {
        this.id = Objects.requireNonNull(id, "id is required");
        this.balance = Objects.requireNonNull(balance, "balance is required");
    }

    // 3. Copy constructor (duplicates an existing Account safely)
    Account(Account other) {
        this(other.id, other.balance);
    }
}

Account a1 = new Account("ACC-1");                 // balance = 0
Account a2 = new Account("ACC-2", new BigDecimal("500"));
Account a3 = new Account(a2);                      // copy of ACC-2 with balance 500`,
    followUps: [
      {
        q: 'Can you call both `this()` and `super()` in the same constructor?',
        a: 'No — both must be the very first statement, so you can use only one. If you call `this()`, that target constructor will call `super()`.',
      },
    ],
    rubric: ['Names all 4 constructor types', 'Explains why default constructor disappears', 'Mentions this()/super() chaining'],
    tags: ['OOP', 'Constructor'],
  }),
  q({
    questionId: 'CJ-OOP-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a constructor and a method?',
    hint: 'Hit purpose, return type, naming, inheritance, and modifiers.',
    mentalModel:
      'A constructor runs once to build and initialize the object, while methods define what that object can do over and over again. The quickest technical differences: constructors must match the class name, have no return type at all, and are not inherited.',
    answerMarkdown: [
      '| Aspect | Constructor | Method |',
      '| :--- | :--- | :--- |',
      '| Purpose | Initialize a brand-new object | Perform behavior / return data |',
      '| Name | Must match the class name | Any valid camelCase name |',
      '| Return type | **None** (not even `void`) | Mandatory (`void` or a type) |',
      '| How it’s called | Automatically with `new` (or `this()`/`super()`) | Called explicitly on an object or class |',
      '| Inherited? | **No** | Yes (unless `private`) |',
      '| Disallowed modifiers | Cannot be `static`, `final`, `abstract`, `synchronized` | Allowed as appropriate |',
      '',
      '**Watch out:** If you accidentally write `public void User()`, Java compiles it as a normal *method* — not a constructor!',
    ].join('\n'),
    codeSnippet: `class User {
    final String name;

    // CONSTRUCTOR: exact class name, NO return type (not even void!)
    User(String name) {
        this.name = name;
    }

    // TRAP: adding 'void' turns it into a REGULAR METHOD, NOT a constructor!
    void User(String name) {
        System.out.println("I am just a normal method, NOT a constructor!");
    }
}

User u = new User("Asha"); // Calls the constructor
u.User("Ravi");            // Calls the regular void method!`,
    rubric: ['Return type, name, invocation, inheritance', 'Notes illegal modifiers on constructors'],
    tags: ['OOP', 'Constructor', 'Methods'],
  }),
  q({
    questionId: 'CJ-OOP-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is encapsulation in Java? Why do we need it?',
    hint: 'Explain it in terms of protecting rules/invariants, not just "making fields private".',
    mentalModel:
      'Encapsulation is about protecting an object’s internal data so outside code can’t put it into an impossible state. Instead of letting anyone do `account.balance = -500`, I hide the field and force all changes through methods that enforce the business rules.',
    answerMarkdown: [
      'Think of encapsulation as putting a gatekeeper around an object’s state. You need it for four practical reasons:',
      '- **Protect invariants:** Validate every state change in one place (no negative prices, no shipping a cancelled order).',
      '- **Freedom to refactor:** Change internal data types later (e.g., `double` → `BigDecimal`) without breaking any callers.',
      '- **Control read vs write access:** Expose a getter with no setter for read-only fields, or a `changePassword()` method with no getter for sensitive fields.',
      '- **Easier debugging:** Every mutation goes through known methods, so you can log, audit, or synchronize access cleanly.',
    ].join('\n'),
    rubric: ['Goes beyond "private + getter/setter"', 'Explains invariants and refactoring freedom'],
    tags: ['OOP', 'Encapsulation'],
  }),
  q({
    questionId: 'CJ-OOP-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you achieve encapsulation in Java? Explain with an example.',
    hint: 'Don’t forget defensive copying for mutable collections — that’s what separates a strong answer from a textbook one.',
    mentalModel:
      'In Java I achieve real encapsulation in three steps: make fields `private`, expose domain methods that validate inputs rather than blind setters, and return defensive or unmodifiable copies whenever a field is a mutable object like a `List`.',
    answerMarkdown: [
      'Many beginners stop at "make fields `private` and generate getters/setters for everything." If a setter blindly accepts any value, or a getter returns the internal `ArrayList`, outside code can still corrupt your state.',
      '',
      'Here is how you do it properly:',
      '1. Declare fields **`private`**.',
      '2. Expose meaningful methods like `addItem(sku)` instead of `setItems(list)`.',
      '3. Return **`List.copyOf(items)`** (or an unmodifiable view) so callers can’t run `cart.getItems().clear()` behind your back.',
    ].join('\n'),
    codeSnippet: `class ShoppingCart {
    private final List<String> items = new ArrayList<>(); // Hidden internal list

    public void addItem(String sku) {
        if (sku == null || sku.isBlank()) {
            throw new IllegalArgumentException("SKU is required");
        }
        items.add(sku);
    }

    public List<String> getItems() {
        // Returns an unmodifiable snapshot copy — callers CANNOT mutate internal list!
        return List.copyOf(items);
    }
}

ShoppingCart cart = new ShoppingCart();
cart.addItem("SKU-101");
List<String> snapshot = cart.getItems();
// snapshot.clear(); // Throws UnsupportedOperationException! Cart stays safe!`,
    followUps: [
      {
        q: 'Why is blindly adding getters and setters for every field criticized?',
        a: 'Because it exposes the class’s internals and lets callers scatter validation rules across the whole codebase instead of keeping them inside the class.',
      },
    ],
    rubric: ['Private fields + validated methods', 'Mentions defensive / unmodifiable copy for collections'],
    tags: ['OOP', 'Encapsulation'],
  }),
  q({
    questionId: 'CJ-OOP-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between encapsulation and abstraction?',
    hint: 'Use the car dashboard (abstraction) vs locked engine hood (encapsulation) analogy.',
    mentalModel:
      'I always compare it to driving a car: **abstraction** is the steering wheel and pedals — it simplifies *what* you interact with by hiding complexity. **Encapsulation** is the locked hood around the engine — it protects internal state from being tampered with directly.',
    answerMarkdown: [
      'People often mix these up because both "hide" things, just for **different reasons**:',
      '',
      '| Aspect | Encapsulation | Abstraction |',
      '| :--- | :--- | :--- |',
      '| Goal | **Protect data** & enforce valid state | **Hide complexity** behind a simple contract |',
      '| Level | Implementation level (inside a class) | Design level (between modules) |',
      '| Java tools | `private` fields + controlled methods | `interface` and `abstract class` |',
      '| Backend example | `Order.cancel()` checking status first | `PaymentGateway.charge()` hiding HTTP/SDK details |',
    ].join('\n'),
    rubric: ['Separates data protection vs complexity hiding', 'Gives Java mechanisms for each'],
    tags: ['OOP', 'Encapsulation', 'Abstraction'],
  }),
  q({
    questionId: 'CJ-OOP-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is inheritance in Java? What are its different types?',
    hint: 'Name all 5 types and clearly separate class inheritance from interface inheritance.',
    mentalModel:
      'Inheritance lets a subclass reuse fields and behavior from a parent class when there’s a genuine *is-a* relationship. Java supports single, multilevel, and hierarchical inheritance with classes — and handles multiple and hybrid inheritance strictly through interfaces.',
    answerMarkdown: [
      'When two classes share a clear **is-a** relationship (a `Manager` *is an* `Employee`), inheritance puts the shared code in one parent class instead of duplicating it.',
      '',
      '- **Single** (`Developer extends Employee`) — ✅ supported with classes.',
      '- **Multilevel** (`SeniorDeveloper extends Developer extends Employee`) — ✅ supported with classes.',
      '- **Hierarchical** (`Developer` and `Tester` both extend `Employee`) — ✅ supported with classes.',
      '- **Multiple** (`class C extends A, B`) — ❌ **not** allowed for classes; ✅ allowed with `implements A, B`.',
      '- **Hybrid** (mix of the above) — ❌ not for classes; ✅ via interfaces.',
      '',
      '**Good engineering rule:** Don’t reach for inheritance just to reuse a helper method — prefer **composition** (*has-a*) when the hierarchy gets deeper than 2 levels.',
    ].join('\n'),
    codeSnippet: `// Single inheritance: Developer IS-A Employee
class Employee {
    String name;
    Employee(String name) { this.name = name; }
}

class Developer extends Employee {
    String language;
    Developer(String name, String language) {
        super(name); // Initializes parent Employee fields first
        this.language = language;
    }
}

// Multilevel inheritance: TechLead IS-A Developer IS-A Employee
class TechLead extends Developer {
    int teamSize;
    TechLead(String name, String language, int teamSize) {
        super(name, language);
        this.teamSize = teamSize;
    }
}

TechLead lead = new TechLead("Asha", "Java", 6);
System.out.println(lead.name + " leads " + lead.teamSize + " (" + lead.language + ")");`,
    rubric: ['Names all 5 types', 'States multiple/hybrid are interfaces-only'],
    tags: ['OOP', 'Inheritance'],
  }),
  q({
    questionId: 'CJ-OOP-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `extends` and `implements`?',
    hint: 'Don’t miss the classic trick: one interface `extends` (not `implements`) another interface!',
    mentalModel:
      '`extends` connects the same kind of thing — a class extending one parent class, or an interface extending one or more parent interfaces. `implements` is used when a class agrees to fulfill one or more interface contracts.',
    answerMarkdown: [
      '- **Class → Class:** `class Dog extends Animal` (only **one** parent class allowed).',
      '- **Interface → Interface:** `interface SmartCamera extends Camera, WifiEnabled` (can extend **multiple** interfaces!).',
      '- **Class → Interface:** `class Phone implements Camera, MusicPlayer` (can implement **multiple** interfaces).',
      '- **Using both together:** `extends` **must always come before** `implements`.',
    ].join('\n'),
    codeSnippet: `// Class -> Class uses 'extends' (ONE parent class only)
class BaseReport {
    void header() { System.out.println("=== Report ==="); }
}

// Interface -> Interface ALSO uses 'extends' (can extend MULTIPLE interfaces!)
interface Printable { void print(); }
interface Exportable extends Printable { void export(); }

// Class -> Interface uses 'implements' ('extends' MUST come before 'implements'!)
class PdfReport extends BaseReport implements Exportable {
    public void print()  { System.out.println("Printing PDF"); }
    public void export() { System.out.println("Exporting PDF bytes"); }
}`,
    rubric: ['Notes interface-extends-interface', 'Notes extends comes before implements'],
    tags: ['OOP', 'Keywords'],
  }),
  q({
    questionId: 'CJ-OOP-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does Java support multiple inheritance? Why or why not?',
    hint: 'Explain the Diamond Problem and Java 8+ `default` method conflict rule.',
    mentalModel:
      'Java doesn’t allow a class to extend multiple classes because of ambiguity like the Diamond Problem — if two parent classes both define a field or method, Java wouldn’t know which one to inherit. However, Java *does* support multiple inheritance of **behavior contracts** via interfaces.',
    answerMarkdown: [
      '**Why Java forbids multiple class inheritance (Diamond Problem):** Imagine `B` and `C` both extend `A` and override `start()`, and then `D` tries to extend both `B` and `C`. Calling `d.start()` — or initializing `A`’s fields — becomes ambiguous.',
      '',
      '**How interfaces handle it cleanly (including Java 8+ `default` methods):**',
      '- Interfaces have no instance state or constructors, so implementing `interface A, B` is safe.',
      '- If both `A` and `B` happen to define the **same `default` method signature**, the compiler forces your class to **override it explicitly** so there is never any silent ambiguity.',
    ].join('\n'),
    codeSnippet: `// Diamond conflict with Java 8+ interface default methods:
interface A {
    default void log() { System.out.println("Log from A"); }
}
interface B {
    default void log() { System.out.println("Log from B"); }
}

// Implementing BOTH forces you to resolve the conflict explicitly!
class Service implements A, B {
    @Override
    public void log() {
        A.super.log(); // Explicitly choose A's default (or B.super.log(), or custom!)
    }
}

new Service().log(); // Output: Log from A`,
    rubric: ['Explains Diamond Problem', 'Distinguishes classes vs interfaces', 'Mentions default method conflict resolution'],
    tags: ['OOP', 'Inheritance', 'Java8'],
  }),
  q({
    questionId: 'CJ-OOP-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between method overriding and method overloading?',
    hint: 'Frame it as same-class convenience (overloading) vs subclass specialization (overriding).',
    mentalModel:
      'Overloading gives callers convenient versions of the same method name with different parameter lists — Java picks the right one at compile time. Overriding lets a child class replace how a parent’s method works using the exact same signature — Java picks the right one at runtime based on the actual object.',
    answerMarkdown: [
      '| Aspect | Overloading | Overriding |',
      '| :--- | :--- | :--- |',
      '| When it’s decided | **Compile time** | **Runtime** (dynamic dispatch) |',
      '| Parameter list | **Must differ** (count, types, or order) | **Must match** exactly |',
      '| Return type | Can differ (only when params differ) | Same or **covariant** subtype |',
      '| Access modifier | Any | Cannot be *more restrictive* |',
      '| Checked exceptions | Any | Same, narrower, or none |',
      '',
      '**Interview trap:** Changing *only* the return type is **not** valid overloading — `javac` wouldn’t know which method to pick when the caller ignores the return value.',
    ].join('\n'),
    codeSnippet: `// 1. OVERLOADING (same class, DIFFERENT parameter list, decided at COMPILE TIME)
class Discount {
    int apply(int price) { return price - 10; }
    int apply(int price, int percent) { return price - (price * percent / 100); }
}

// 2. OVERRIDING (parent/child, SAME signature, decided at RUNTIME!)
class VipDiscount extends Discount {
    @Override
    int apply(int price) { return price - 25; } // Replaces parent behavior!
}

Discount d = new VipDiscount();
System.out.println(d.apply(100));     // 75 (runtime dispatch -> VipDiscount!)
System.out.println(d.apply(100, 20)); // 80 (compile-time overload -> 2-arg Discount!)`,
    followUps: [
      {
        q: 'Why can’t an overriding method throw a broader checked exception?',
        a: 'Because callers coding against the parent type only catch the parent’s declared exceptions — throwing something broader would violate **Liskov Substitution**.',
      },
    ],
    rubric: ['Covers binding time, parameters, return types, visibility/exceptions'],
    tags: ['OOP', 'Polymorphism'],
  }),
  q({
    questionId: 'CJ-OOP-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is polymorphism in Java? Explain its types.',
    hint: 'Give the real meaning ("one contract, many behaviors") and split compile-time vs runtime.',
    mentalModel:
      'Polymorphism literally means "many forms" — it lets one method name or interface reference behave differently depending on the inputs or the actual object behind it. Java has two types: compile-time (method overloading) and runtime (method overriding).',
    answerMarkdown: [
      '- **Compile-time (Static) polymorphism — Overloading:** Same method name, different parameter lists. The compiler decides which one runs before the program even starts (e.g., `String.valueOf(int)` vs `String.valueOf(boolean)`).',
      '- **Runtime (Dynamic) polymorphism — Overriding:** Same method signature implemented differently in subclasses or interface implementations. The JVM checks the actual object sitting on the Heap and runs its version.',
      '',
      '**Why interviewers care:** Runtime polymorphism is how Spring Boot lets you inject a `PaymentGateway` interface and swap Stripe for Razorpay without touching your checkout logic.',
    ].join('\n'),
    codeSnippet: `// Polymorphism lets CheckoutService work with ANY gateway without if/else!
interface PaymentGateway {
    void charge(BigDecimal amount);
}

class UpiPayment implements PaymentGateway {
    public void charge(BigDecimal amount) {
        System.out.println("Charging " + amount + " via UPI");
    }
}

class CardPayment implements PaymentGateway {
    public void charge(BigDecimal amount) {
        System.out.println("Charging " + amount + " via Card");
    }
}

// Reference type = interface; actual Heap object picks the implementation at runtime!
PaymentGateway gw = new UpiPayment();
gw.charge(new BigDecimal("499")); // Output: Charging 499 via UPI`,
    rubric: ['Defines both compile-time and runtime polymorphism with examples'],
    tags: ['OOP', 'Polymorphism'],
  }),
  q({
    questionId: 'CJ-OOP-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between compile-time and runtime polymorphism?',
    hint: 'Contrast who resolves it (`javac` vs JVM), what it looks at (reference vs Heap object), and which methods are excluded.',
    mentalModel:
      'With compile-time polymorphism, `javac` locks in the exact method call based on the declared types. With runtime polymorphism, the JVM waits until execution and checks the real object on the Heap.',
    answerMarkdown: [
      '| Aspect | Compile-Time | Runtime |',
      '| :--- | :--- | :--- |',
      '| Achieved by | Method overloading | Method overriding |',
      '| Resolved by | `javac` (early binding) | JVM (late binding / dynamic dispatch) |',
      '| Decided using | Reference & argument types | Actual object type on the Heap |',
      '| Cannot apply to | — | `static`, `private`, `final` methods (and fields!) |',
      '| Flexibility | Convenience APIs | Swappable architecture / plugins / DI |',
    ].join('\n'),
    followUps: [
      {
        q: 'Does runtime polymorphism apply to instance fields?',
        a: 'No! Fields are resolved at compile time by the **reference** type, never the runtime object.',
      },
    ],
    rubric: ['Contrasts early vs late binding', 'Mentions static/private/final cannot be overridden'],
    tags: ['OOP', 'Polymorphism'],
  }),
  q({
    questionId: 'CJ-OOP-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Can we override `static` methods in Java? If a subclass defines the same `static` method signature as its parent, what happens?',
    hint: 'Static methods belong to the class itself, not to an instance on the Heap.',
    mentalModel:
      'No — static methods belong to the class, not an object, so there’s no dynamic dispatch. Defining the same static method in a subclass is called **method hiding**, and Java picks which one to run using the **reference type** at compile time.',
    answerMarkdown:
      'When you run `Parent p = new Child(); p.info();`, **`Parent.info()` executes**. Because static methods don’t participate in overriding, the compiler binds the call directly to `Parent`. Putting `@Override` on a static method causes a compile error.',
    codeSnippet: `class Parent {
    static void info() { System.out.println("Parent static"); }
    void greet()       { System.out.println("Parent instance"); }
}

class Child extends Parent {
    // METHOD HIDING (static): bound at compile time to REFERENCE type!
    static void info() { System.out.println("Child static"); }

    // OVERRIDING (instance): bound at runtime to actual OBJECT type!
    @Override
    void greet()       { System.out.println("Child instance"); }
}

Parent p = new Child();
p.info();  // Output: Parent static   (reference type is Parent!)
p.greet(); // Output: Child instance  (runtime object is Child!)`,
    options: [
      { id: 'A', text: 'Yes — Child.info() runs at runtime' },
      { id: 'B', text: 'No — it is method hiding, so Parent.info() runs based on reference type' },
      { id: 'C', text: 'Compilation error even without @Override' },
      { id: 'D', text: 'Throws NoSuchMethodError at runtime' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers No (method hiding)', 'Explains compile-time binding by reference type'],
    tags: ['OOP', 'Static', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-OOP-016',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Can we overload the `main()` method in Java?',
    hint: 'Separate Java overloading rules from which exact signature the JVM looks for at startup.',
    mentalModel:
      'Yes, `main` is just a normal method name, so you can overload it with different parameters like any other method. The only catch is that the JVM always starts your program at `public static void main(String[] args)` — your extra overloads only run if you call them yourself.',
    answerMarkdown:
      'The JVM specifically searches for the standard entry point signature (`public static void main(String[] args)`). Any other overload such as `main(int count)` compiles cleanly and behaves like a regular helper method.',
    codeSnippet: `class Demo {
    // JVM ALWAYS enters here:
    public static void main(String[] args) {
        System.out.println("Standard JVM entry point");
        main(10); // Overloaded version ONLY runs if called explicitly!
    }

    // Valid overload — behaves like any normal static method:
    public static void main(int n) {
        System.out.println("Overloaded main: " + n);
    }
}`,
    options: [
      { id: 'A', text: 'No — main() cannot be overloaded' },
      { id: 'B', text: 'Yes, and the JVM invokes every overload automatically' },
      { id: 'C', text: 'Yes, but the JVM only enters via public static void main(String[] args)' },
      { id: 'D', text: 'Only inside abstract classes' },
    ],
    correctAnswers: ['C'],
    rubric: ['Answers Yes', 'Notes JVM enters only through standard String[] signature'],
    tags: ['OOP', 'Overloading', 'JVM'],
  }),
  q({
    questionId: 'CJ-OOP-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is abstraction in Java? How can you achieve it?',
    hint: 'Explain *why* abstraction makes code easier to change, then contrast abstract classes vs interfaces.',
    mentalModel:
      'Abstraction means exposing only the essential contract to callers while hiding the messy implementation details. In Java, we achieve it with **interfaces** (pure contracts/capabilities) and **abstract classes** (shared base templates with partial implementation).',
    answerMarkdown: [
      'When your `OrderService` calls `paymentGateway.charge()`, it shouldn’t need to know about HTTP retries, HMAC signatures, or Stripe JSON schemas. That clean boundary is abstraction.',
      '',
      '- **Interfaces (`interface`):** Define contracts unrelated classes can implement (e.g., `JpaRepository`, `PaymentGateway`).',
      '- **Abstract classes (`abstract class`):** Share partial logic + instance state across closely related subclasses (Template Method pattern, e.g., `AbstractList`).',
    ].join('\n'),
    codeSnippet: `// Abstract class template method: hides the workflow, delegates steps to subclasses
abstract class ReportGenerator {
    public final byte[] generate() {
        List<String> rows = loadRows(); // Step 1: subclass supplies data
        return render(rows);            // Step 2: subclass formats output
    }

    protected abstract List<String> loadRows();
    protected abstract byte[] render(List<String> rows);
}

class CsvReportGenerator extends ReportGenerator {
    protected List<String> loadRows() { return List.of("id,name", "1,Asha"); }
    protected byte[] render(List<String> rows) { return String.join("\\n", rows).getBytes(); }
}`,
    rubric: ['Explains hiding complexity behind contracts', 'Names both interface and abstract class'],
    tags: ['OOP', 'Abstraction'],
  }),
  q({
    questionId: 'CJ-OOP-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between an abstract class and an interface?',
    hint: 'Give a crisp modern Java 8+/9+ comparison — and finish with the rule of thumb for picking one.',
    mentalModel:
      'My rule of thumb is simple: use an **abstract class** when subclasses share **state and a common identity** (*is-a*). Use an **interface** when different classes just share a **capability or contract** (*can-do*) — and remember a class can implement many interfaces, but extend only one abstract class.',
    answerMarkdown: [
      '| Aspect | Abstract Class | Interface (Java 8+/9+) |',
      '| :--- | :--- | :--- |',
      '| Multiple inheritance | Only **1** (`extends`) | **Many** (`implements`) |',
      '| Fields | Any (mutable, `private`, `static`) | Only `public static final` constants |',
      '| Constructors | Yes (invoked via `super()`) | **No** |',
      '| Methods | Concrete & abstract, any modifier | Abstract, `default`, `static`, `private` |',
      '| Best fit | Shared state + base template | Clean contracts, callbacks, Spring DI |',
    ].join('\n'),
    followUps: [
      {
        q: 'Why can’t an abstract class be marked `final`?',
        a: 'Because `abstract` requires another class to extend it, while `final` forbids extension — they directly contradict each other.',
      },
    ],
    rubric: ['Covers state, constructors, multiple inheritance, Java 8+ methods', 'States clear rule of thumb'],
    tags: ['OOP', 'Interface', 'AbstractClass'],
  }),
  q({
    questionId: 'CJ-OOP-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we create an object of an abstract class? Why?',
    hint: 'Address direct instantiation, why constructors still exist on abstract classes, and anonymous subclasses.',
    mentalModel:
      'No, you can’t do `new MyAbstractClass()` directly because it represents an incomplete blueprint that may have methods with no body. It still has a constructor, though — concrete subclasses call it through `super()` to initialize the shared fields.',
    answerMarkdown: [
      'Because an abstract class is meant to be a base template rather than a finished type, Java prevents instantiating it directly.',
      '',
      '**Two things interviewers love hearing here:**',
      '1. **Why it still has a constructor:** When you do `new OrderEntity()`, Java automatically invokes `BaseEntity`’s constructor via `super()` to set up inherited fields like `createdAt`.',
      '2. **Anonymous class trick:** Writing `new MyAbstract() { /* implement methods */ };` *looks* like instantiating the abstract class, but actually creates and instantiates a hidden **concrete subclass**.',
    ].join('\n'),
    codeSnippet: `// Abstract class CAN have a constructor even though you cannot call 'new BaseEntity()'
abstract class BaseEntity {
    private final Instant createdAt;

    protected BaseEntity() {
        this.createdAt = Instant.now(); // Runs when ANY subclass is created!
    }
    Instant getCreatedAt() { return createdAt; }
}

class OrderEntity extends BaseEntity {
    OrderEntity() {
        super(); // Invokes BaseEntity constructor to initialize createdAt
    }
}

// BaseEntity b = new BaseEntity(); // COMPILE ERROR: abstract cannot be instantiated
OrderEntity o = new OrderEntity();  // Valid! createdAt is initialized`,
    rubric: ['Explains direct instantiation is blocked', 'Explains constructor is for subclasses via super()'],
    tags: ['OOP', 'AbstractClass', 'Constructor'],
  }),
  q({
    questionId: 'CJ-OOP-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can an interface have constructors, variables, and methods? Explain.',
    hint: 'Hit all three cleanly — including implicit modifiers and Java 8/9 method additions.',
    mentalModel:
      'An interface cannot have **constructors** because it holds no instance state. It can have **variables**, but every field is implicitly a `public static final` constant. And it can have **abstract, `default`, `static`, and (since Java 9) `private` helper methods**.',
    answerMarkdown: [
      '- **Constructors:** ❌ **No** — you can’t instantiate an interface and it has no per-object fields to initialize.',
      '- **Variables:** ✅ **Constants only** — even if you write `int LIMIT = 100;`, Java treats it as `public static final int LIMIT = 100;` and forces you to initialize it.',
      '- **Methods:**',
      '  - Abstract methods (implicitly `public abstract`).',
      '  - `default` methods (Java 8+) — let you add new methods without breaking existing implementers.',
      '  - `static` methods (Java 8+) — utility helpers called via `InterfaceName.helper()`.',
      '  - `private` / `private static` methods (Java 9+) — avoid duplicating code across `default`/`static` methods.',
    ].join('\n'),
    codeSnippet: `// Modern Java 9+ interface showing all 4 allowed method kinds + constant field:
interface RateLimiter {
    int DEFAULT_LIMIT = 100; // Implicitly: public static final int DEFAULT_LIMIT = 100;

    // 1. Abstract method (implicitly public abstract)
    boolean allow(String key);

    // 2. Default method (Java 8+): reusable implementation without breaking implementers
    default boolean isBlocked(String key) {
        return !allow(normalize(key));
    }

    // 3. Static method (Java 8+): called as RateLimiter.allowAll()
    static RateLimiter allowAll() {
        return key -> true;
    }

    // 4. Private helper method (Java 9+): avoids duplicating logic inside default methods
    private String normalize(String key) {
        return key.trim().toLowerCase();
    }
}`,
    rubric: ['No constructors', 'Fields implicitly public static final', 'Covers abstract/default/static/private methods'],
    tags: ['OOP', 'Interface', 'Java9'],
  }),
  q({
    questionId: 'CJ-OOP-021',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Banking application: How would you prevent users from directly modifying their bank account balance?',
    hint: 'Combine Java encapsulation + `BigDecimal` + real backend concurrency/DB safety.',
    mentalModel:
      'I’d make `balance` `private` using `BigDecimal` and completely omit a `setBalance()` method. Callers can only interact through `deposit()` and `withdraw()`, which validate the amount and available funds — and in a real backend I’d also guard those updates with DB locking inside a transaction.',
    answerMarkdown: [
      'A classic beginner mistake is keeping `setBalance(balance)` — which lets anyone jump straight to any number.',
      '',
      'Here’s the production-ready design:',
      '1. Store `private BigDecimal balance` (never `double`, which has rounding bugs for money!).',
      '2. Expose only read-only `getBalance()` plus domain methods `deposit(amount)` and `withdraw(amount)` that enforce positive amounts and sufficient funds.',
      '3. For concurrent requests in Spring Boot/PostgreSQL, wrap updates in `@Transactional` with **optimistic locking (`@Version`)** or `SELECT ... FOR UPDATE`, and record every change in an append-only **ledger table**.',
    ].join('\n'),
    codeSnippet: `public class BankAccount {
    private BigDecimal balance;

    public synchronized void withdraw(BigDecimal amount) {
        if (amount.signum() <= 0) throw new IllegalArgumentException("Amount must be > 0");
        if (balance.compareTo(amount) < 0) throw new IllegalStateException("Insufficient funds");
        balance = balance.subtract(amount);
    }
    public synchronized BigDecimal getBalance() { return balance; }
}`,
    rubric: ['Private balance with no setter', 'Uses BigDecimal + validation', 'Mentions locking/transactions for concurrency'],
    tags: ['OOP', 'Scenario', 'Encapsulation'],
  }),
  q({
    questionId: 'CJ-OOP-022',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Employee management: How would you use inheritance to create Manager, Developer, and Tester classes with common employee properties?',
    hint: 'Use an abstract `Employee` superclass for shared data and polymorphic `calculateBonus()`.',
    mentalModel:
      'I’d create an `abstract class Employee` holding everything every employee shares — like `id`, `name`, and `baseSalary` — and define an abstract `calculateBonus()`. Then `Manager`, `Developer`, and `Tester` each extend `Employee`, call `super()`, add their own role-specific fields, and override the bonus rule.',
    answerMarkdown: [
      'This avoids duplicating common fields and getters in three places while still letting payroll code treat everyone uniformly as `List<Employee>` — no messy `if (emp instanceof Manager)` checks needed.',
    ].join('\n'),
    codeSnippet: `public abstract class Employee {
    private final String id, name;
    private final BigDecimal baseSalary;

    protected Employee(String id, String name, BigDecimal baseSalary) {
        this.id = id; this.name = name; this.baseSalary = baseSalary;
    }
    public BigDecimal getBaseSalary() { return baseSalary; }
    public abstract BigDecimal calculateBonus();
}

public class Developer extends Employee {
    private final String primaryLanguage;
    public Developer(String id, String name, BigDecimal base, String lang) {
        super(id, name, base);
        this.primaryLanguage = lang;
    }
    @Override public BigDecimal calculateBonus() {
        return getBaseSalary().multiply(new BigDecimal("0.15"));
    }
}`,
    rubric: ['Abstract Employee base class', 'Subclasses use super() + override bonus polymorphically'],
    tags: ['OOP', 'Scenario', 'Inheritance'],
  }),
  q({
    questionId: 'CJ-OOP-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Payment gateway: How would you implement polymorphism for Credit Card, UPI, and PayPal payment methods?',
    hint: 'Strategy pattern + Spring injecting `List<PaymentProcessor>` into a lookup map.',
    mentalModel:
      'I’d define a single `PaymentProcessor` interface and create separate classes for Credit Card, UPI, and PayPal. In Spring Boot, I’d inject `List<PaymentProcessor>`, index them into a `Map<PaymentMethod, PaymentProcessor>`, and dispatch at runtime — so adding a new method later requires zero changes to `CheckoutService`.',
    answerMarkdown: [
      'Instead of a fragile `if (method.equals("UPI")) ... else if ("CARD") ...`, polymorphism lets each payment provider own its own logic cleanly and satisfy the **Open/Closed Principle**.',
    ].join('\n'),
    codeSnippet: `public interface PaymentProcessor {
    PaymentMethod method();
    PaymentResult charge(PaymentRequest req);
}

@Service
public class CheckoutService {
    private final Map<PaymentMethod, PaymentProcessor> processors = new EnumMap<>(PaymentMethod.class);

    public CheckoutService(List<PaymentProcessor> all) {
        all.forEach(p -> processors.put(p.method(), p));
    }
    public PaymentResult pay(PaymentRequest req) {
        return processors.get(req.method()).charge(req);
    }
}`,
    rubric: ['Interface + separate provider classes', 'Zero if/else runtime dispatch (Strategy / Spring DI)'],
    tags: ['OOP', 'Scenario', 'Polymorphism', 'Spring'],
  }),
  q({
    questionId: 'CJ-OOP-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Vehicle management: Would you use an abstract class or interface for Car, Bike, and Truck? Why?',
    hint: 'The strongest answer combines BOTH: abstract class for shared state + interfaces for optional capabilities.',
    mentalModel:
      'I’d actually use **both together**: an `abstract class Vehicle` for the state and lifecycle every vehicle shares (like `vin`, `speed`, `start()`), and small **interfaces** for optional capabilities like `Electric` or `CargoCarrier` so a `Bike` isn’t forced to implement truck features.',
    answerMarkdown: [
      'Choosing "only interface" forces you to duplicate shared fields (`vin`, `fuelLevel`) across every vehicle class. Choosing "only abstract class" bloats `Vehicle` with methods like `getCargoWeight()` that don’t apply to bikes.',
      '',
      '**Clean hybrid design:**',
      '- `abstract class Vehicle` → shared identity/state + `calculateToll()`.',
      '- `interface Electric` → `chargeBattery()` (implemented by ElectricCar, ElectricBike).',
      '- `interface CargoCarrier` → `loadCargo(weight)` (implemented by Truck).',
    ].join('\n'),
    codeSnippet: `abstract class Vehicle {
    private final String vin;
    protected Vehicle(String vin) { this.vin = vin; }
    abstract BigDecimal calculateToll();
}

// Optional capability interfaces (avoid bloating Vehicle!)
interface Electric { void charge(int kwh); }
interface CargoCarrier { void loadCargo(double kg); }

class ElectricCar extends Vehicle implements Electric {
    ElectricCar(String vin) { super(vin); }
    BigDecimal calculateToll() { return new BigDecimal("2.50"); }
    public void charge(int kwh) { System.out.println("Charged " + kwh + " kWh"); }
}

class Bike extends Vehicle {
    Bike(String vin) { super(vin); }
    BigDecimal calculateToll() { return BigDecimal.ONE; } // No irrelevant truck/charge methods!
}`,
    rubric: ['Justifies abstract class for shared state', 'Uses interfaces for optional capabilities'],
    tags: ['OOP', 'Scenario', 'Abstraction'],
  }),
  q({
    questionId: 'CJ-OOP-025',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Multiple inheritance: How can a Smartphone implement both Camera and MusicPlayer functionalities using Java?',
    hint: 'Use multiple interfaces — and mention delegating stateful work via composition.',
    mentalModel:
      'Since a Java class can’t extend two parent classes, I’d make `Camera` and `MusicPlayer` interfaces and have `Smartphone implement Camera, MusicPlayer`. If each feature has heavy internal state, I’d compose private `CameraModule` and `AudioEngine` objects inside `Smartphone` and delegate to them.',
    answerMarkdown: [
      'This gives you the flexibility of multiple inheritance without the Diamond Problem. And if both interfaces happen to declare a conflicting `default` method name (like `reset()`), Java forces `Smartphone` to override it explicitly so behavior stays clear.',
    ].join('\n'),
    codeSnippet: `interface Camera { void takePhoto(); }
interface MusicPlayer { void play(String track); }

public class Smartphone implements Camera, MusicPlayer {
    private final Camera camera;
    private final MusicPlayer audio;
    public Smartphone(Camera camera, MusicPlayer audio) {
        this.camera = camera;
        this.audio = audio;
    }
    @Override public void takePhoto() { camera.takePhoto(); }
    @Override public void play(String track) { audio.play(track); }
}`,
    rubric: ['Multiple interfaces', 'Bonus: mentions composition/delegation or default method conflict'],
    tags: ['OOP', 'Scenario', 'MultipleInheritance'],
  }),
  q({
    questionId: 'CJ-OOP-026',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Runtime polymorphism: If an `Animal` reference points to a `Dog` object, and both override `sound()`, which method executes and why?',
    hint: 'Walk through compile-time check (`Animal`) vs runtime dispatch (`Dog`).',
    mentalModel:
      '`Dog.sound()` executes. At compile time, Java only checks the `Animal` reference to make sure a `sound()` method exists — then at runtime, the JVM inspects the actual `Dog` object on the Heap and dispatches to `Dog`’s overridden version.',
    answerMarkdown: [
      'This is **dynamic method dispatch**:',
      '- **Compile time:** `javac` validates the call against the **reference type (`Animal`)**.',
      '- **Runtime:** The JVM follows the pointer to the **real object (`Dog`)** and invokes its overridden method.',
      '',
      '**Watch out:** You *can’t* call a `Dog`-only method like `fetch()` through the `Animal` reference without safely pattern-matching first (`if (a instanceof Dog d) d.fetch();`). And if `sound()` were `static`, `Animal.sound()` would run instead!',
    ].join('\n'),
    codeSnippet: `class Animal {
    void sound() { System.out.println("Some animal sound"); }
}

class Dog extends Animal {
    @Override
    void sound() { System.out.println("Bark!"); }
    void fetch() { System.out.println("Fetching ball!"); }
}

Animal a = new Dog(); // Reference = Animal, actual Heap object = Dog
a.sound();            // Output: Bark! (runtime dynamic dispatch -> Dog.sound())
// a.fetch();         // COMPILE ERROR: Animal reference doesn't declare fetch()!

// Safe Java 16+ pattern match to access Dog-only behavior:
if (a instanceof Dog d) {
    d.fetch();        // Output: Fetching ball!
}`,
    rubric: ['Answers Dog.sound()', 'Explains compile-time reference check vs runtime object dispatch'],
    tags: ['OOP', 'Scenario', 'Polymorphism'],
  }),
  q({
    questionId: 'CJ-OOP-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Data security: How would you protect a user’s password from being directly accessed outside the `User` class?',
    hint: 'Layer OOP encapsulation with real production security (BCrypt hash, no getter, exclude from logs & API DTOs).',
    mentalModel:
      'First, I never store plain-text passwords — only a salted BCrypt or Argon2 hash inside a `private` field with no public getter. Callers can only call `verifyPassword(raw)` or `changePassword()`. On top of that, I exclude it from `toString()` and return dedicated API response DTOs so it can never leak into logs or JSON responses.',
    answerMarkdown: [
      'Good backend security layers OOP encapsulation with defense-in-depth:',
      '- **Private hashed field only:** `private String passwordHash` (BCrypt/Argon2).',
      '- **No `getPassword()`:** Expose behavior (`matchesPassword(raw, encoder)`), not raw state.',
      '- **Keep out of logs & APIs:** Omit from `toString()`, add `@JsonIgnore`, and always map to a `UserResponse` DTO in controllers.',
    ].join('\n'),
    codeSnippet: `public class User {
    private final String email;
    private String passwordHash; // BCrypt hash, never plain text

    public boolean verifyPassword(String raw, PasswordEncoder encoder) {
        return encoder.matches(raw, this.passwordHash);
    }
    @Override public String toString() {
        return "User{email='" + email + "'}";
    }
}`,
    rubric: ['Private field with no getter', 'Salted hashing (BCrypt/Argon2)', 'Excluded from toString and API DTOs'],
    tags: ['OOP', 'Scenario', 'Security'],
  }),
  q({
    questionId: 'CJ-OOP-028',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Code reusability: How would you use inheritance to create Car, Bike, and Bus classes without rewriting common Vehicle functionality?',
    hint: 'Lift shared state & behavior into `Vehicle` and only add specialized behavior in subclasses.',
    mentalModel:
      'I’d move everything common — like registration number, speed, `start()`, `accelerate()`, and `brake()` — into a base `Vehicle` class, then let `Car`, `Bike`, and `Bus` extend it and only define what makes each one unique (like `seatCapacity` on `Bus`).',
    answerMarkdown: [
      'Pulling shared code up into `Vehicle` ensures bug fixes (like clamping speed at `0` when braking) happen in **one** place. Just keep in mind: if a behavior isn’t truly shared by every vehicle (like air conditioning or GPS tracking), attach it via **composition** instead of stuffing it into `Vehicle`.',
    ].join('\n'),
    codeSnippet: `abstract class Vehicle {
    private int speed;
    public void accelerate(int delta) { this.speed += delta; }
    public void brake() { this.speed = Math.max(0, speed - 10); }
}

class Bus extends Vehicle {
    private final int seatCapacity;
    public Bus(int seatCapacity) { this.seatCapacity = seatCapacity; }
}`,
    rubric: ['Centralizes common fields/methods in Vehicle', 'Mentions composition caveat for non-universal features'],
    tags: ['OOP', 'Scenario', 'Inheritance'],
  }),
  q({
    questionId: 'CJ-OOP-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Notification system: How would you design Email, SMS, Push, and WhatsApp notifications so new notification types can be added easily?',
    hint: 'Channel interface + Spring DI registry + mention async Kafka consumer for production resilience.',
    mentalModel:
      'I’d define a `NotificationChannel` interface with `type()` and `send()`, implement a separate class for each channel, and let Spring inject all of them into a dispatcher map. That way adding Telegram tomorrow is literally one new class — zero edits to existing orchestration code. In production, I’d also publish notification events to Kafka so slow providers never block checkout.',
    answerMarkdown: [
      'Each channel encapsulates its own third-party SDK (SendGrid, Twilio, FCM), templates, and retry rules behind one uniform contract.',
    ].join('\n'),
    codeSnippet: `public interface NotificationChannel {
    ChannelType type();
    void send(NotificationMessage msg);
}

@Service
public class NotificationDispatcher {
    private final Map<ChannelType, NotificationChannel> registry = new EnumMap<>(ChannelType.class);

    public NotificationDispatcher(List<NotificationChannel> channels) {
        channels.forEach(c -> registry.put(c.type(), c));
    }
    public void send(NotificationMessage msg) {
        registry.get(msg.channel()).send(msg);
    }
}`,
    rubric: ['Interface + separate channel classes', 'Zero modifications to dispatcher when adding a new channel'],
    tags: ['OOP', 'Scenario', 'SOLID', 'Design'],
  }),
  q({
    questionId: 'CJ-OOP-030',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Online shopping application: How would you apply all four OOP principles in designing Product, Customer, Order, and Payment classes?',
    hint: 'Map each pillar cleanly to concrete domain responsibilities and call out composition for `OrderItem`.',
    mentalModel:
      'In an interview, I’d map each pillar directly to a real part of the store: **encapsulation** protects stock counts, prices, and order state transitions; **abstraction** hides DB and payment provider details behind interfaces; **inheritance** separates `PhysicalProduct` from `DigitalProduct`; and **polymorphism** lets checkout calculate shipping and charge Card/UPI/Wallet through one unified flow.',
    answerMarkdown: [
      '- **Encapsulation:** `Product.reserve(qty)` prevents negative inventory; `Order` enforces valid transitions (`CREATED → PAID → SHIPPED → DELIVERED`); `Customer` hides `passwordHash` and exposes unmodifiable addresses.',
      '- **Abstraction:** `OrderService` depends only on `PaymentMethod`, `PricingStrategy`, and `OrderRepository` interfaces — never vendor SDKs.',
      '- **Inheritance:** `PhysicalProduct` (has weight & shipping) and `DigitalProduct` (has download link) extend `abstract class Product`. *(Note: `Order` **contains** `List<OrderItem>` using **composition** — it does NOT extend `Product`!)*',
      '- **Polymorphism:** Calculating total shipping calls `item.shippingFee()` uniformly (returns `0` for digital items), and charging calls `paymentMethod.pay(total)` regardless of UPI, Card, or Wallet.',
    ].join('\n'),
    codeSnippet: `abstract class Product {
    private final String id;
    private int stock;
    public void reserve(int qty) {
        if (qty > stock) throw new IllegalStateException("Out of stock: " + id);
        this.stock -= qty;
    }
    public abstract BigDecimal shippingFee(int qty);
}

class DigitalProduct extends Product {
    @Override public BigDecimal shippingFee(int qty) { return BigDecimal.ZERO; }
}`,
    followUps: [
      {
        q: 'Why use an `OrderItem` class instead of storing `List<Product>` directly on `Order`?',
        a: 'Because `OrderItem` captures quantity and **snapshots the unit price at purchase time** — otherwise changing a product’s price later would rewrite past receipts!',
      },
    ],
    rubric: ['Maps all 4 pillars to domain classes', 'Uses composition for Order -> OrderItem', 'Mentions price snapshot nuance'],
    tags: ['OOP', 'Scenario', 'SystemDesign'],
  }),
];
