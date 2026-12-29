import type { Question } from '../types.js';

const TS = '2026-12-29T06:20:00.000Z';
const BATCH = 'CJ-OBJ-24';
const CONCEPT = 'core-java.java-fundamentals.object-class-methods';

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
    tags: ['Object'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const OBJECT_CLASS_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-OBJ-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the `Object` class in Java? Why is it called the root class of Java?',
    hint: 'Every class implicitly extends `java.lang.Object` (even arrays!), giving a universal baseline contract.',
    mentalModel:
      'If an interviewer asks me about `Object`, I’d explain that `java.lang.Object` is the single root superclass at the very top of Java’s class hierarchy. Whether you explicitly write `extends` or not, every class — including `String`, your custom entities, and even arrays — implicitly inherits from `Object`. That gives Java two huge benefits: first, every object automatically comes with a baseline toolkit (`toString`, `equals`, `hashCode`, `getClass`, `wait`/`notify`, etc.); second, polymorphism lets generic containers or utility methods accept `Object` when they need to work with *any* reference type (primitives are automatically autoboxed if passed where `Object` is expected).',
    answerMarkdown: [
      '- **Package:** `java.lang.Object` (auto-imported in every Java file).',
      '- **Single inheritance root:** `class Foo {}` compiles as `class Foo extends Object {}`.',
      '- **Interfaces nuance:** Interfaces do *not* extend `Object`, though every interface reference still exposes `Object`’s public methods because any concrete class implementing the interface inherits from `Object`.',
      '- **What about `Object` itself?** `Object` is the **only** class in Java with no superclass (`Object.class.getSuperclass()` returns `null`).',
    ].join('\n'),
    codeSnippet: `// All classes (even arrays!) automatically inherit from java.lang.Object
class Customer {}
class Order extends Customer {}

Object any1 = "hello";         // String IS-A Object
Object any2 = new Customer();  // Customer IS-A Object
Object any3 = new int[]{1, 2}; // Even arrays extend Object!

System.out.println(Order.class.getSuperclass());    // class Customer
System.out.println(Customer.class.getSuperclass()); // class java.lang.Object
System.out.println(Object.class.getSuperclass());   // null (top root — no parent!)`,
    rubric: ['Explains implicit inheritance from java.lang.Object', 'Notes Object.class.getSuperclass() is null', 'Mentions universal methods & polymorphism'],
    tags: ['Object', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-OBJ-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the important methods provided by the `Object` class?',
    hint: 'Group them into 3 buckets so they’re effortless to recall in an interview: Identity/Debug, Locking/Threads, Copy/Cleanup.',
    mentalModel:
      'Instead of trying to recite a random list of 11 method names, I group `Object`’s methods into three clean buckets so I never miss one. First, **identity and debugging**: `toString()`, `equals(Object)`, `hashCode()`, and `final getClass()`. Second, **thread monitor coordination**: `wait()` (3 overloads), `notify()`, and `notifyAll()` (all `final`). Third, **copying and legacy cleanup**: `protected clone()` and the deprecated `protected finalize()`. Knowing *why* each bucket lives on `Object` (especially monitor locks for `wait`/`notify`) shows deeper JVM understanding than just memorizing names.',
    answerMarkdown: [
      '| Group | Methods | Overridable? | Primary Purpose |',
      '| :--- | :--- | :--- | :--- |',
      '| Identity & Debug | `toString()`, `equals(Object)`, `hashCode()` | Yes | Logging, logical comparison, hash collections |',
      '| Runtime Type | `getClass()` | **No (`final`)** | Exact runtime `Class<?>` metadata |',
      '| Monitor Sync | `wait()` (×3), `notify()`, `notifyAll()` | **No (`final`)** | Inter-thread coordination via intrinsic lock |',
      '| Copy & Legacy | `clone()`, `finalize()` *(deprecated)* | Yes (`protected`) | Shallow clone / legacy GC hook (avoid!) |',
    ].join('\n'),
    codeSnippet: `// Common Object methods you OVERRIDE vs ones marked FINAL
class Product {
    private final String id;
    Product(String id) { this.id = id; }

    @Override
    public String toString() {
        return "Product{id='" + id + "'}"; // Human-readable for logs
    }

    @Override
    public boolean equals(Object o) {
        return (this == o) || (o instanceof Product p && id.equals(p.id));
    }

    @Override
    public int hashCode() {
        return id.hashCode(); // Matches equals() contract!
    }

    // Inherited as FINAL (cannot override): getClass(), wait(), notify(), notifyAll()
}`,
    rubric: ['Groups all 11 methods (counting 3 wait overloads)', 'Distinguishes final vs overridable methods'],
    tags: ['Object', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-OBJ-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `toString()` and `equals()` methods?',
    hint: 'Human-readable representation (`String`) vs logical equality check (`boolean`).',
    mentalModel:
      'Both live on `Object`, but they solve completely different problems: **`toString()`** returns a human-readable `String` describing the object (used in logging, debugging, and string concatenation), while **`equals(Object)`** returns a `boolean` telling Java whether two objects represent the same logical entity (used in `if` checks, `List.contains()`, `HashMap`, and `HashSet`). One nice rule in production code: override `toString()` cleanly for observability, **never** include secrets like passwords in it, and **never** use `a.toString().equals(b.toString())` as a lazy substitute for properly overriding `equals()` and `hashCode()`.',
    answerMarkdown: [
      '| Aspect | `toString()` | `equals(Object)` |',
      '| :--- | :--- | :--- |',
      '| Return type | `String` | `boolean` |',
      '| Purpose | Human-readable representation | Logical equality comparison |',
      '| Default behavior | `ClassName@hexHash` | `this == obj` (reference identity) |',
      '| Paired with | Logs, debuggers, `println` | **`hashCode()`** (mandatory contract!) |',
    ].join('\n'),
    codeSnippet: `// WITHOUT proper equals (anti-pattern: comparing toString() text!):
// boolean same = user1.toString().equals(user2.toString()); // fragile & slow!

// WITH distinct roles — toString() for logs, equals() + hashCode() for identity:
class User {
    private final String id;
    private final String name;
    User(String id, String name) { this.id = id; this.name = name; }

    @Override public String toString() {
        // Safe for logs — describes object clearly (NO password/PII!)
        return "User{id='" + id + "', name='" + name + "'}";
    }

    @Override public boolean equals(Object o) {
        // Exact business-identity comparison
        return (this == o) || (o instanceof User u && id.equals(u.id));
    }

    @Override public int hashCode() { return id.hashCode(); }
}

User u1 = new User("U1", "Asha");
User u2 = new User("U1", "Asha K");
System.out.println(u1.toString());    // User{id='U1', name='Asha'}
System.out.println(u1.equals(u2));    // true (same business id "U1"!)`,
    rubric: ['Separates String representation vs boolean equality', 'Notes equals() must pair with hashCode()'],
    tags: ['Object', 'Comparison'],
  }),
  q({
    questionId: 'CJ-OBJ-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `toString()` method? What is its default implementation?',
    hint: 'Recall the exact JDK formula: `getClass().getName() + "@" + Integer.toHexString(hashCode())`.',
    mentalModel:
      '`toString()` gives any object a readable text representation — Java calls it automatically whenever you pass an object to `System.out.println()`, log it with SLF4J, or concatenate it with a `String` (`"Order: " + order`). If you don’t override it, `Object.toString()` returns `getClass().getName() + "@" + Integer.toHexString(hashCode())` — something unhelpful like `com.app.Order@4e50df2e`. Overriding it (or using a Java `record` / Lombok `@ToString`) makes production logs and debugger views immediately useful — just remember to exclude sensitive fields like passwords or tokens, and beware lazy-loaded JPA collections inside `toString()`!',
    answerMarkdown: [
      '- **Default JDK code:** `return getClass().getName() + "@" + Integer.toHexString(hashCode());`',
      '- **Two production traps:**',
      '  1. **Security:** Never print passwords, API keys, or PII in `toString()`.',
      '  2. **JPA/Hibernate:** Including a lazy `@OneToMany` collection in `toString()` can trigger unexpected N+1 queries or `LazyInitializationException` / `StackOverflowError` on bidirectional links!',
    ].join('\n'),
    codeSnippet: `// WITHOUT overriding toString():
// Object.toString() returns getClass().getName() + "@" + Integer.toHexString(hashCode())
// Example output: Order@372f7a8d  <-- useless in production logs!

// WITH clean, safe toString():
class Order {
    private final String id;
    private final String status;
    Order(String id, String status) { this.id = id; this.status = status; }

    @Override
    public String toString() {
        // Helpful for logs; avoids lazy collections & sensitive fields
        return "Order{id='" + id + "', status='" + status + "'}";
    }
}

Order order = new Order("ORD-42", "PAID");
System.out.println(order); // Output: Order{id='ORD-42', status='PAID'}`,
    rubric: ['Gives exact default ClassName@hexHash formula', 'Mentions security/PII or JPA lazy-collection trap'],
    tags: ['Object', 'toString', 'Logging'],
  }),
  q({
    questionId: 'CJ-OBJ-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `equals()` method in the `Object` class?',
    hint: 'Define logical equality vs default `==` reference equality, plus the 5 contract properties.',
    mentalModel:
      'In `Object`, `equals(Object obj)` provides the standard hook for **logical equality** — letting a class define what makes two separate instances mean the same thing (for example, two `Order` objects with the same `orderId`). Out of the box, `Object.equals()` simply returns `this == obj`, meaning it only returns `true` if both references point to the exact same object in memory. Because Java’s entire Collections Framework (`List.contains`, `List.remove`, `HashMap`, `HashSet`) calls `equals()`, overriding it cleanly (together with `hashCode()`) is essential for domain models and DTOs.',
    answerMarkdown: [
      '- **Default implementation:** `public boolean equals(Object obj) { return (this == obj); }`',
      '- **Override checklist:** Use `@Override`, take `Object`, check `this == o`, reject `null`/wrong type, compare fields with `Objects.equals()`, and **always override `hashCode()` too**.',
    ].join('\n'),
    codeSnippet: `// WITHOUT overriding equals() (uses ==):
// new Currency("USD").equals(new Currency("USD")) -> false!

// WITH overriding equals() + hashCode():
public final class Currency {
    private final String code;
    public Currency(String code) { this.code = Objects.requireNonNull(code); }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;               // 1. Same reference fast path
        if (!(o instanceof Currency c)) return false; // 2. Handles null & wrong type
        return code.equals(c.code);               // 3. Logical field equality
    }
    @Override
    public int hashCode() { return code.hashCode(); }
}`,
    rubric: ['States default is this == obj', 'Explains logical equality for Collections', 'Reminds to override hashCode() too'],
    tags: ['Object', 'equals'],
  }),
  q({
    questionId: 'CJ-OBJ-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `hashCode()` method? What is its default implementation?',
    hint: 'Bucket index for hash collections + native JVM implementation (NOT a raw moving memory address).',
    mentalModel:
      '`hashCode()` returns a 32-bit `int` summary of an object so hash-based collections like `HashMap` and `HashSet` can jump directly to a bucket in `O(1)` time instead of scanning every single entry. The default `Object.hashCode()` is a **`native` method** implemented by the JVM — a super common misconception is that it’s the object’s raw memory address. In reality, HotSpot can’t just return the raw address because Garbage Collection **moves objects around** on the Heap! Instead, the JVM generates an identity hash code once (using a fast algorithm) and caches it inside the object’s header mark word so it stays consistent for the object’s lifetime.',
    answerMarkdown: [
      '- **Signature:** `public native int hashCode();`',
      '- **Why not raw memory address?** GC relocates objects during compaction; caching the hash inside the object header keeps it stable.',
      '- **Bonus helper:** `System.identityHashCode(obj)` returns the original JVM identity hash even if the class overrode `hashCode()`.',
    ].join('\n'),
    codeSnippet: `// Custom hashCode() matching equals() on tenantId + userId
public class UserKey {
    private final String tenantId;
    private final long userId;
    public UserKey(String tenantId, long userId) {
        this.tenantId = tenantId;
        this.userId = userId;
    }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof UserKey k)) return false;
        return userId == k.userId && Objects.equals(tenantId, k.tenantId);
    }
    @Override public int hashCode() {
        // Computes deterministic hash from exact same fields used in equals()
        return Objects.hash(tenantId, userId);
    }
}`,
    rubric: ['Explains O(1) bucket selection', 'Corrects myth that default hashCode is raw memory address'],
    tags: ['Object', 'hashCode', 'JVM'],
  }),
  q({
    questionId: 'CJ-OBJ-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `getClass()` and `instanceof`?',
    hint: 'Exact runtime class match vs subtype/interface match — plus null safety and compile-time checks!',
    mentalModel:
      'Both inspect an object’s type at runtime, but they answer slightly different questions. **`instanceof`** is an operator that asks *"is this object an instance of `T` OR any subtype/implementation of `T`?"* — and it returns `false` safely if the variable is `null` (plus Java 16+ pattern matching lets you cast cleanly in one step!). **`getClass()`** is a `final` method on `Object` that returns the **exact concrete runtime `Class<?>`** — so `dog.getClass() == Animal.class` is `false`, whereas `dog instanceof Animal` is `true`! And remember: calling `obj.getClass()` when `obj` is `null` throws a `NullPointerException`, and in Hibernate/Spring proxies `getClass()` can return a generated subclass proxy instead of your real entity class!',
    answerMarkdown: [
      '| Aspect | `instanceof` Operator | `getClass()` Method |',
      '| :--- | :--- | :--- |',
      '| Matches subtypes/interfaces? | **Yes** (*is-a* hierarchy) | **No** (exact class only) |',
      '| On `null` reference | Safely returns **`false`** | Throws **`NullPointerException`** |',
      '| Pattern matching (Java 16+) | `if (o instanceof Dog d)` | Not supported |',
      '| Hibernate proxy safe? | **Yes** | ⚠️ Proxy subclass breaks `==` |',
      '| Best for | Checking capability/base type | Strict exact-type checks / logging |',
    ].join('\n'),
    codeSnippet: `Object ref = new Dog(); // Dog extends Animal

// instanceof checks the ENTIRE hierarchy (and is null-safe):
System.out.println(ref instanceof Dog);    // true
System.out.println(ref instanceof Animal); // true (Dog IS-A Animal)
System.out.println(null instanceof Dog);   // false (no NPE!)

// getClass() checks ONLY the exact concrete runtime class:
System.out.println(ref.getClass() == Dog.class);    // true
System.out.println(ref.getClass() == Animal.class); // false (exact match only!)

// Java 16+ pattern matching with instanceof (no manual cast!):
if (ref instanceof Dog d) {
    d.fetch();
}`,
    rubric: ['Contrasts exact class vs subtype/interface hierarchy', 'Notes null-safety & Hibernate proxy caveat'],
    tags: ['Object', 'Reflection', 'Java17'],
  }),
  q({
    questionId: 'CJ-OBJ-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `clone()` method? How do you implement cloning in Java?',
    hint: 'Explain `Cloneable` marker interface, `CloneNotSupportedException`, `protected` visibility, and why copy constructors are usually preferred!',
    mentalModel:
      '`clone()` creates and returns a field-by-field copy of an object — bypassing normal constructors. To enable it in Java, your class must do two things: **implement the `Cloneable` marker interface** (otherwise `super.clone()` throws `CloneNotSupportedException`!) and **override `clone()` as `public`** (since `Object.clone()` is `protected`). By default, `super.clone()` only performs a **shallow copy** — primitives are copied, while references to mutable objects like `Address` or `List` are shared with the clone. Honestly, in modern Java interviews I always add that `Cloneable`/`clone()` is considered a flawed legacy design (see *Effective Java*) — **copy constructors** or **static factory methods** are cleaner, type-safe, and work cleanly with `final` fields.',
    answerMarkdown: [
      '- **`Cloneable`:** Empty marker interface — tells `Object.clone()` it is legal to copy this class.',
      '- **Forget `Cloneable`?** Throws checked `CloneNotSupportedException` at runtime!',
      '- **Modern alternative:** Write a copy constructor `public Employee(Employee other)` — no casts, no checked exceptions, works with `final` fields.',
    ].join('\n'),
    codeSnippet: `// Classic clone() approach (must implement Cloneable + widen to public):
public class Address implements Cloneable {
    String city;
    Address(String city) { this.city = city; }

    @Override
    public Address clone() {
        try {
            return (Address) super.clone(); // shallow copy ok (String is immutable)
        } catch (CloneNotSupportedException e) {
            throw new AssertionError("Should never happen since Cloneable", e);
        }
    }
}

// PREFERRED modern approach (Copy Constructor — cleaner & final-friendly!):
public record AddressCopy(String city) {
    public AddressCopy(AddressCopy other) { this(other.city); }
}`,
    rubric: ['Explains Cloneable marker interface + CloneNotSupportedException', 'Notes super.clone() is shallow', 'Recommends copy constructor as modern alternative'],
    tags: ['Object', 'Cloning'],
  }),
  q({
    questionId: 'CJ-OBJ-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between shallow copy and deep copy?',
    hint: 'Compare whether nested mutable objects are **shared** (shallow) or **recursively duplicated** (deep).',
    mentalModel:
      'A **shallow copy** creates a new outer object and copies every field’s value directly — so primitives are truly copied, and immutable fields like `String` are safe, *but* references to nested **mutable objects** (like `Address` or `List`) still point to the **same exact inner object**. If you edit the clone’s address, the original’s address changes too! A **deep copy** creates a brand-new outer object **and** recursively copies every mutable nested object inside it, so the original and the copy are 100% independent — modifying one never affects the other.',
    answerMarkdown: [
      '| Aspect | Shallow Copy | Deep Copy |',
      '| :--- | :--- | :--- |',
      '| Outer object | New instance | New instance |',
      '| Nested mutable objects | **Shared references** (linked!) | **Independently copied** |',
      '| Speed / memory | Faster, less memory | Slower, more memory |',
      '| Default `Object.clone()` | **Yes (shallow)** | No (must implement manually) |',
      '| Side-effect risk | Mutating nested field affects original! | Fully isolated |',
    ].join('\n'),
    codeSnippet: `// WITHOUT deep copy (shallow copy shares Address reference!):
// Employee copy = orig.clone();
// copy.address.city = "Mumbai"; -> orig.address.city ALSO becomes "Mumbai"!

// WITH deep copy (copy constructor duplicates nested mutable Address):
class Address {
    String city;
    Address(String city) { this.city = city; }
    Address(Address other) { this.city = other.city; } // copies Address
}
class Employee {
    String name;
    Address address;
    Employee(String name, Address address) { this.name = name; this.address = address; }
    Employee(Employee other) {
        this.name = other.name;
        this.address = new Address(other.address); // deep copy of mutable field!
    }
}`,
    rubric: ['Contrasts shared nested references vs independent copies', 'Notes super.clone() defaults to shallow copy'],
    tags: ['Object', 'Cloning', 'Memory'],
  }),
  q({
    questionId: 'CJ-OBJ-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are `wait()`, `notify()`, and `notifyAll()` methods in Java?',
    hint: 'Explain monitor lock release, why they live on `Object`, why they require `synchronized`, and the `while` loop rule!',
    mentalModel:
      'These three methods are Java’s low-level mechanism for **inter-thread communication** using an object’s intrinsic monitor lock. When a thread holds an object’s lock inside a `synchronized` block and realizes a condition isn’t ready yet (for example, a queue is empty), calling **`wait()`** pauses that thread **and releases the monitor lock** so another thread can enter and change the state. Once the producer adds an item, it calls **`notify()`** (wakes *one* arbitrary waiting thread) or **`notifyAll()`** (wakes *all* waiting threads so they re-compete for the lock). Always call `wait()` inside a **`while` loop** — never an `if` — to defend against spurious wakeups and another thread sneaking in first. In modern Java, I also note we usually prefer higher-level `java.util.concurrent` tools like `BlockingQueue`, `ReentrantLock` + `Condition`, or `CompletableFuture`.',
    answerMarkdown: [
      '- **`wait()`:** Releases the object’s monitor lock and moves the current thread to the object’s **wait set** until notified or interrupted.',
      '- **`notify()`:** Wakes **one** waiting thread (JVM picks which — no FIFO guarantee).',
      '- **`notifyAll()`:** Wakes **all** waiting threads; each must re-acquire the lock before continuing.',
      '- **Mandatory rule:** Must hold the target object’s lock via `synchronized(obj)`, otherwise JVM throws **`IllegalMonitorStateException`**!',
    ].join('\n'),
    codeSnippet: `// Classic producer-consumer coordination on a shared monitor object:
private final Queue<String> queue = new LinkedList<>();

public synchronized String take() throws InterruptedException {
    // ALWAYS use 'while' (NOT 'if') to re-check condition after wakeup!
    while (queue.isEmpty()) {
        wait(); // releases monitor lock on 'this' until put() notifies
    }
    return queue.remove();
}

public synchronized void put(String item) {
    queue.add(item);
    notifyAll(); // wakes waiting consumer threads; lock released on method exit
}`,
    rubric: ['Explains wait releases lock', 'Requires synchronized (else IllegalMonitorStateException)', 'Mentions while loop against spurious wakeups'],
    tags: ['Object', 'Concurrency', 'Multithreading'],
  }),
  q({
    questionId: 'CJ-OBJ-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `wait()` and `sleep()`?',
    hint: 'Hit the #1 difference first: **`wait()` releases the lock; `sleep()` keeps holding the lock!**',
    mentalModel:
      'The single biggest difference interviewers want right away is **lock ownership**: **`wait()` releases the monitor lock** so other threads can run inside the `synchronized` block, whereas **`Thread.sleep()` holds onto every lock** the thread owns while pausing! On top of that, `wait()` is an instance method on `Object` used for inter-thread signaling (must be inside `synchronized` and wakes up on `notify()`/`notifyAll()` or timeout), while `sleep()` is a `static` method on `Thread` used simply to pause the current thread for a fixed duration (works anywhere and wakes up when time expires or it’s interrupted).',
    answerMarkdown: [
      '| Aspect | `wait()` | `Thread.sleep(ms)` |',
      '| :--- | :--- | :--- |',
      '| Class | `java.lang.Object` (instance) | `java.lang.Thread` (`static`) |',
      '| Releases lock? | **YES** (monitor lock) | **NO** (keeps all locks!) |',
      '| Needs `synchronized`? | **Yes** (else `IllegalMonitorStateException`) | No |',
      '| How it wakes up | `notify()` / `notifyAll()` / timeout / interrupt | Time elapsed / interrupt |',
      '| Typical purpose | Producer–consumer signaling | Fixed delay / retry backoff |',
    ].join('\n'),
    codeSnippet: `// WITHOUT wait() — using sleep() inside synchronized BLOCKS all other threads!
synchronized (lock) {
    Thread.sleep(5000); // Holds 'lock' for 5 full seconds — other threads starve!
}

// WITH wait() — releases lock immediately while waiting:
synchronized (lock) {
    while (!ready) {
        lock.wait(5000); // Releases 'lock' immediately so another thread can set ready=true
    }
}`,
    rubric: ['States wait() releases lock vs sleep() holds lock', 'Covers Object vs Thread, synchronized requirement, and wakeup mechanism'],
    tags: ['Object', 'Concurrency', 'Comparison'],
  }),
  q({
    questionId: 'CJ-OBJ-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `finalize()` method? Is it recommended to use it?',
    hint: 'No! Deprecated in Java 9, deprecated for removal in Java 18 — explain *why* it’s broken and what replaces it.',
    mentalModel:
      '`finalize()` was originally designed as a cleanup hook called by the Garbage Collector right before reclaiming an object, so developers could close files or sockets. **It is NOT recommended and has been deprecated in Java 9 (and marked for removal in Java 18)!** Why? Because GC runs **unpredictably** (or never if Heap isn’t full, exhausting file descriptors!), `finalize()` runs **at most once**, slows down GC dramatically, swallows exceptions silently, and even lets objects accidentally "resurrect" themselves. In modern Java, always use **`try-with-resources` with `AutoCloseable`** (and `java.lang.ref.Cleaner` only for rare native-memory libraries).',
    answerMarkdown: [
      '- **Why `finalize()` fails in production:**',
      '  1. Non-deterministic timing — connections/files stay leaked until GC feels like running.',
      '  2. Called **at most once** per object.',
      '  3. Adds heavy GC overhead and risks object resurrection bugs.',
      '- **Modern replacements:** **`try-with-resources`** (`AutoCloseable`) for deterministic cleanup, or `Cleaner` (Java 9+) for ultra-rare low-level safety nets.',
    ].join('\n'),
    codeSnippet: `// WITHOUT finalize() (unreliable, deprecated, leaks connections!):
// @Override protected void finalize() { conn.close(); } // NEVER do this!

// WITH try-with-resources (deterministic, safe, closes even on exceptions):
try (Connection conn = dataSource.getConnection();
     PreparedStatement ps = conn.prepareStatement("SELECT 1")) {
    ps.executeQuery();
} // Guaranteed closed immediately in reverse order (ps -> conn)!`,
    rubric: ['Answers NO (deprecated Java 9, for removal Java 18)', 'Lists unpredictability + leak risk', 'Recommends try-with-resources / AutoCloseable'],
    tags: ['Object', 'GC', 'Deprecated'],
  }),
  q({
    questionId: 'CJ-OBJ-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Employee printing scenario: `System.out.println(employee)` prints `Employee@6d03e736`. Why does this happen and how do you fix it?',
    hint: '`println` calls `String.valueOf(obj)` → `obj.toString()`, falling back to `Object.toString()`.',
    mentalModel:
      'That happens because `System.out.println(employee)` automatically calls `employee.toString()`. Since `Employee` didn’t override `toString()`, Java fell back to `Object.toString()`, which formats the class name plus `@` and the hex representation of `hashCode()`. To print meaningful details, override `toString()` (or turn `Employee` into a Java `record`, which generates a clean `toString()` automatically). In real apps, always leave sensitive fields like passwords or tokens out of `toString()`!',
    answerMarkdown: ['Notice how `String.valueOf(employee)` also handles `null` safely (returns `"null"` instead of throwing `NullPointerException`).'].join('\n'),
    codeSnippet: `// WITHOUT overriding toString():
// Employee@6d03e736

// WITH overriding toString():
public class Employee {
    private final long id;
    private final String name;
    private final String dept;
    public Employee(long id, String name, String dept) {
        this.id = id; this.name = name; this.dept = dept;
    }

    @Override
    public String toString() {
        return "Employee{id=" + id + ", name='" + name + "', dept='" + dept + "'}";
    }
}
// Output: Employee{id=101, name='Asha', dept='Platform'}`,
    rubric: ['Explains Object.toString() fallback', 'Overrides toString() cleanly (excludes secrets)'],
    tags: ['Object', 'Scenario', 'toString'],
  }),
  q({
    questionId: 'CJ-OBJ-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Object comparison scenario: Two `Student` objects have the same `rollNo` and `name`, yet `s1.equals(s2)` returns `false`. Why, and how do you fix it?',
    hint: 'Inherited `Object.equals()` checks `==`! Fix by overriding BOTH `equals(Object)` and `hashCode()`.',
    mentalModel:
      'It returns `false` because `Student` didn’t override `equals(Object)`, so it inherited `Object.equals()`, which simply executes `this == obj` — checking whether `s1` and `s2` point to the exact same object on the Heap. Even though their data matches, they were created with two separate `new Student(...)` calls. To fix it properly, override **both `equals(Object)` and `hashCode()`** using the same logical identity fields (`rollNo` and `name`) — never override `equals()` alone, or `HashSet`/`HashMap` will break!',
    answerMarkdown: ['Always annotate with `@Override` so you never accidentally overload `equals(Student)` instead of overriding `equals(Object)`.'].join('\n'),
    codeSnippet: `// WITHOUT overriding equals/hashCode:
// new Student(1, "Asha").equals(new Student(1, "Asha")) -> false!

// WITH both equals(Object) and hashCode() overridden:
public class Student {
    private final int rollNo;
    private final String name;
    public Student(int rollNo, String name) { this.rollNo = rollNo; this.name = name; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Student s)) return false;
        return rollNo == s.rollNo && Objects.equals(name, s.name);
    }
    @Override
    public int hashCode() { return Objects.hash(rollNo, name); }
}`,
    rubric: ['Identifies Object.equals() uses ==', 'Overrides BOTH equals(Object) and hashCode()'],
    tags: ['Object', 'Scenario', 'equals'],
  }),
  q({
    questionId: 'CJ-OBJ-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Object cloning scenario: `Employee` contains a mutable `Address`. You clone `Employee` and modify the cloned employee’s `Address`. Does the original change? How do you prevent it?',
    hint: 'Default `super.clone()` is **shallow**, so `Address` is shared! Fix with deep copy (copy `Address` too).',
    mentalModel:
      'Yes — if you just returned `super.clone()`, the original employee’s `Address` **WILL change too**! Because `Object.clone()` does a **shallow copy**, it copies the *reference* to the `Address` object instead of cloning `Address` itself — so both `Employee` instances share the exact same `Address` on the Heap. To prevent it, implement a **deep copy**: either clone `address` inside `Employee.clone()`, or even cleaner, use a **copy constructor** (or make `Address` immutable!).',
    answerMarkdown: ['In real Java applications, making value objects like `Address` **immutable** (`record Address(String city, String zip) {}`) removes the entire bug class!'].join('\n'),
    codeSnippet: `// WITHOUT deep copy (shallow clone shares Address!):
// Employee copy = (Employee) orig.clone();
// copy.address.city = "Delhi"; -> orig.address.city is ALSO "Delhi"!

// WITH deep copy inside clone() (or better, a copy constructor):
class Employee implements Cloneable {
    String name;
    Address address;

    @Override
    public Employee clone() {
        try {
            Employee cloned = (Employee) super.clone();
            cloned.address = this.address.clone(); // Deep copy the mutable Address!
            return cloned;
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);
        }
    }
}`,
    rubric: ['Answers Yes (shallow clone shares Address)', 'Fixes with deep copy or immutable Address/copy constructor'],
    tags: ['Object', 'Scenario', 'Cloning'],
  }),
  q({
    questionId: 'CJ-OBJ-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Thread communication scenario: One thread must wait until another thread finishes a task using `wait()` and `notify()`. How do you implement it, and why must both be inside `synchronized`?',
    hint: 'Tie `synchronized` to preventing the **lost wakeup race condition** + checking the flag in a `while` loop!',
    mentalModel:
      'I’d protect a shared boolean flag (like `boolean ready = false`) with a shared monitor lock object. The waiting thread enters `synchronized(lock)` and loops `while (!ready) lock.wait();`. The worker thread completes its work, enters `synchronized(lock)`, sets `ready = true`, and calls `lock.notify()`. Why must both be inside `synchronized`? Two crucial reasons: first, the JVM strictly enforces it (throwing `IllegalMonitorStateException` otherwise); second — and this is the real computer-science reason — it prevents the **lost-wakeup race condition**! Without the lock, Thread 2 could set `ready = true` and call `notify()` right *between* Thread 1 checking `if (!ready)` and Thread 1 calling `wait()`, leaving Thread 1 sleeping forever.',
    answerMarkdown: ['In modern production Java, mention you’d usually prefer **`CountDownLatch`**, **`CompletableFuture`**, or **`BlockingQueue`** over raw `wait`/`notify`.'].join('\n'),
    codeSnippet: `// Shared state & monitor lock
private final Object lock = new Object();
private boolean dataReady = false;

// Consumer thread: waits until producer finishes
void waitForData() throws InterruptedException {
    synchronized (lock) {
        while (!dataReady) { // while handles spurious wakeups!
            lock.wait();     // releases 'lock' and waits
        }
        processData();
    }
}

// Producer thread: sets flag and notifies waiter
void produceData() {
    prepareData();
    synchronized (lock) {
        dataReady = true;
        lock.notify(); // wakes the waiting thread; lock released after block exits
    }
}`,
    rubric: ['Shows wait in while loop + notify after flag update', 'Explains lost-wakeup race condition & IllegalMonitorStateException'],
    tags: ['Object', 'Scenario', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-OBJ-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Multiple waiting threads scenario: Several threads wait on a shared resource. Once it’s ready, you want to wake all of them — `notify()` or `notifyAll()`?',
    hint: 'Pick **`notifyAll()`** — and explain the deadlock/starvation risk of `notify()` when multiple conditions share one lock.',
    mentalModel:
      'I’d use **`notifyAll()`**. `notify()` only wakes **one single arbitrary thread** from the wait set — so if 5 threads are waiting on the resource becoming ready (like a config reload or connection becoming available), 4 of them would stay stuck asleep forever! Even with producer-consumer queues where producers and consumers share one monitor, `notify()` risks waking another thread of the *wrong kind* (a producer waking a producer while consumers starve) and causing a subtle deadlock. `notifyAll()` wakes every waiter so each thread re-checks its `while` condition cleanly — just keep in mind the minor trade-off of extra wakeups ("thundering herd") if hundreds of threads share one monitor, which is why modern Java favors `ReentrantLock` with separate `Condition` queues (`notEmpty` / `notFull`).',
    answerMarkdown: [
      '- **`notify()`:** Wakes 1 arbitrary thread — fine *only* when all waiters are completely interchangeable and only 1 can proceed.',
      '- **`notifyAll()`:** Safe default whenever multiple threads wait to proceed or different conditions share one monitor.',
    ].join('\n'),
    codeSnippet: `// Resource becomes available for ALL waiting threads:
synchronized (lock) {
    resourceReady = true;
    // WITHOUT notifyAll(): lock.notify() wakes only 1 thread; the other 4 hang forever!
    lock.notifyAll(); // WITH notifyAll(): all 5 wake up, re-check while(), and proceed!
}`,
    rubric: ['Picks notifyAll()', 'Explains starvation/wrong-thread deadlock risk of notify()', 'Bonus: mentions ReentrantLock + Condition'],
    tags: ['Object', 'Scenario', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-OBJ-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Class identification scenario: You receive an `Object` reference that might be a `String`, `Integer`, or `Employee`. How do you identify its actual runtime class — `getClass()` or `instanceof`?',
    hint: 'Explain when to use `instanceof` / Java 21 pattern `switch` vs `getClass()` for exact class metadata/logging.',
    mentalModel:
      'To **log or inspect the exact concrete class name**, I’d call `obj.getClass()` (after a `null` check) — e.g., `obj.getClass().getSimpleName()`. To **branch on type safely in business logic**, I’d prefer **`instanceof` pattern matching** (or **Java 21 pattern-matching `switch`**), because it handles `null` cleanly, supports subclasses/interfaces (like `CharSequence` or `Employee` subclasses), and avoids manual casts!',
    answerMarkdown: [
      '- **Need exact class metadata / logging?** `obj.getClass().getName()` (guard against `null` first!).',
      '- **Need to branch and use the object?** `switch (obj)` (Java 21+) or `if (obj instanceof String s)`.',
    ].join('\n'),
    codeSnippet: `// Java 21+ clean pattern-matching switch (null-safe, zero manual casts!):
String describe(Object obj) {
    return switch (obj) {
        case null        -> "null value";
        case String s    -> "String of length " + s.length();
        case Integer i   -> "Integer value " + i;
        case Employee e  -> "Employee " + e.getName();
        default          -> "Other exact type: " + obj.getClass().getSimpleName();
    };
}`,
    rubric: ['Distinguishes getClass() for exact metadata vs instanceof/switch for branching', 'Includes null handling'],
    tags: ['Object', 'Scenario', 'Java21'],
  }),
  q({
    questionId: 'CJ-OBJ-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Thread synchronization scenario: Thread 1 calls `Thread.sleep(5000)` while holding a `synchronized` lock. Can Thread 2 acquire that lock during those 5 seconds?',
    hint: 'Remember: `sleep()` pauses execution **without** releasing any locks!',
    mentalModel:
      '**No — Thread 2 stays completely blocked** for the full 5 seconds! `Thread.sleep()` pauses the thread *while keeping every monitor lock it currently holds*. That’s the crucial contrast with **`lock.wait(5000)`**, which immediately releases the monitor lock so Thread 2 can enter the `synchronized` block and do useful work while Thread 1 waits.',
    answerMarkdown: 'Calling `Thread.sleep()` inside a `synchronized` block is a classic performance anti-pattern that stalls all contending threads.',
    codeSnippet: `// Thread 1 holds 'lock' for the ENTIRE 5s sleep!
synchronized (lock) {
    Thread.sleep(5000); // Thread 2 is BLOCKED outside the synchronized block!
}

// Contrast with wait() — Thread 2 can enter IMMEDIATELY:
synchronized (lock) {
    lock.wait(5000);    // Lock released while waiting!
}`,
    options: [
      { id: 'A', text: 'Yes — sleep() automatically releases all monitor locks' },
      { id: 'B', text: 'No — sleep() keeps holding the lock; only wait() releases the monitor lock' },
      { id: 'C', text: 'Only if Thread 2 has higher priority' },
      { id: 'D', text: 'Throws IllegalMonitorStateException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers No — sleep() retains lock, wait() releases lock'],
    tags: ['Object', 'Scenario', 'Concurrency', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-OBJ-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Resource cleanup scenario: Your objects hold open files or database connections. Would you rely on `finalize()`? What modern alternatives do you use?',
    hint: 'Never `finalize()`! Use `AutoCloseable` + `try-with-resources`, plus Spring `@PreDestroy` / HikariCP pooling for long-lived resources.',
    mentalModel:
      'Definitely **no** — I would never rely on `finalize()` for files, sockets, or DB connections. `finalize()` is deprecated (and scheduled for removal), and because GC runs unpredictably you can easily exhaust OS file descriptors or database connection pools long before `finalize()` ever fires. Instead, I implement **`AutoCloseable`** and wrap every usage in **`try-with-resources`** so resources close deterministically the instant the block finishes — even if an exception is thrown. For long-lived Spring beans like thread pools or connection pools, I use lifecycle hooks like **`@PreDestroy`** / `DisposableBean`.',
    answerMarkdown: [
      '- **Short-lived resources (streams, connections, locks):** `try-with-resources` + `AutoCloseable`.',
      '- **Long-lived application resources (executors, Kafka clients):** Spring `@PreDestroy` / `close()` on shutdown.',
      '- **Native memory fallback (rare library code):** `java.lang.ref.Cleaner` (Java 9+), never `finalize()`.',
    ].join('\n'),
    codeSnippet: `// Custom resource implementing AutoCloseable
public class AuditFileWriter implements AutoCloseable {
    private final BufferedWriter writer;
    public AuditFileWriter(Path path) throws IOException {
        this.writer = Files.newBufferedWriter(path);
    }
    public void write(String line) throws IOException {
        writer.write(line);
        writer.newLine();
    }
    @Override public void close() throws IOException {
        writer.close(); // Deterministic cleanup!
    }
}

// Usage: guaranteed closed immediately when block exits (even on exception)
try (AuditFileWriter w = new AuditFileWriter(Path.of("audit.log"))) {
    w.write("order=ORD-1 paid");
}`,
    rubric: ['Rejects finalize()', 'Uses AutoCloseable + try-with-resources', 'Mentions @PreDestroy for Spring beans'],
    tags: ['Object', 'Scenario', 'Resources'],
  }),
  // 4 Bonus tricky MCQs
  q({
    questionId: 'CJ-OBJ-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: A class overrides `clone()` and calls `super.clone()`, but forgets to `implements Cloneable`. What happens when `obj.clone()` is called?',
    hint: '`Object.clone()` checks `this instanceof Cloneable` at runtime!',
    mentalModel:
      'It compiles fine, and then throws **`CloneNotSupportedException` at runtime**! That’s one of the reasons `Cloneable` is famous for being an awkward design: even though `clone()` lives on `Object`, `Object.clone()` checks whether the class implements the empty marker interface `Cloneable` and refuses to copy it if not.',
    answerMarkdown: 'That’s another reason *Effective Java* recommends copy constructors over `Cloneable`.',
    codeSnippet: `class Box { // forgot: implements Cloneable
    @Override
    public Object clone() throws CloneNotSupportedException {
        return super.clone(); // Throws CloneNotSupportedException at runtime!
    }
}`,
    options: [
      { id: 'A', text: 'Compiles and performs a shallow copy normally' },
      { id: 'B', text: 'Fails to compile because Cloneable is required' },
      { id: 'C', text: 'Throws CloneNotSupportedException at runtime' },
      { id: 'D', text: 'Returns null silently' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows missing Cloneable throws CloneNotSupportedException at runtime'],
    tags: ['Object', 'Cloning', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-OBJ-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: What exception is thrown if a thread calls `obj.wait()` or `obj.notify()` *outside* a `synchronized(obj)` block?',
    hint: 'It’s an unchecked runtime exception naming the monitor state.',
    mentalModel:
      'The JVM throws **`IllegalMonitorStateException`** at runtime! Notice the lock must be held on the **exact same object** (`obj`) that you call `wait()`/`notify()` on — synchronizing on `lockA` and calling `lockB.wait()` throws the exact same `IllegalMonitorStateException`!',
    answerMarkdown: 'Check which monitor matches: `synchronized (lock) { lock.wait(); }`.',
    codeSnippet: `// Case 1: WRONG monitor — lockA synchronized, lockB.wait() called!
Object lockA = new Object();
Object lockB = new Object();

synchronized (lockA) {
    // lockB.wait(); // Throws IllegalMonitorStateException! We don't own lockB!
}

// Case 2: RIGHT monitor — synchronized AND wait()/notify() on the SAME object!
synchronized (lockA) {
    lockA.wait(100); // Safe! Releases lockA and waits up to 100ms
}`,
    options: [
      { id: 'A', text: 'InterruptedException' },
      { id: 'B', text: 'IllegalMonitorStateException' },
      { id: 'C', text: 'ConcurrentModificationException' },
      { id: 'D', text: 'DeadlockException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Identifies IllegalMonitorStateException'],
    tags: ['Object', 'Concurrency', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-OBJ-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: What happens if you call `obj.getClass()` vs `obj instanceof String` when `obj` is `null`?',
    hint: 'One is a method dereference on `null`; the other is a null-safe operator.',
    mentalModel:
      '`obj.getClass()` throws **`NullPointerException`** (because you’re invoking a method on a `null` reference), whereas `obj instanceof String` safely evaluates to **`false`** with no exception!',
    answerMarkdown: 'In defensive Java code, `instanceof` saves you an extra `obj != null &&` check.',
    codeSnippet: `Object obj = null;

// instanceof is a null-safe operator -> safely returns false!
System.out.println(obj instanceof String); // false (NO exception!)

// getClass() is a method call on 'obj' -> dereferencing null crashes!
try {
    System.out.println(obj.getClass());
} catch (NullPointerException e) {
    System.out.println("obj.getClass() threw NullPointerException!");
}`,
    options: [
      { id: 'A', text: 'Both throw NullPointerException' },
      { id: 'B', text: 'getClass() returns null; instanceof returns false' },
      { id: 'C', text: 'getClass() throws NullPointerException; instanceof returns false' },
      { id: 'D', text: 'Both return false' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows getClass() throws NPE on null while instanceof returns false'],
    tags: ['Object', 'NullSafety', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-OBJ-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Gotcha MCQ: How many times will the Garbage Collector invoke an object’s `finalize()` method if the object saves (resurrects) itself the first time?',
    hint: 'The JVM tracks whether `finalize()` has already run for that object.',
    mentalModel:
      '**At most once** in an object’s entire lifetime! Even if `finalize()` resurrects the object by storing `this` in a static field, the next time the object becomes unreachable the JVM will **not** run `finalize()` a second time — it simply reclaims it directly. That unpredictability is one more reason `finalize()` is deprecated.',
    answerMarkdown: 'One-shot execution + unpredictable GC timing = never use `finalize()`.',
    codeSnippet: `// Even if an object "resurrects" itself inside finalize(),
// the JVM marks it as finalized and NEVER calls finalize() a second time!
static Foo resurrected;

class Foo {
    @Override
    protected void finalize() {
        resurrected = this; // Saves object once during GC #1
        System.out.println("finalize() ran — ONLY once in lifetime!");
    }
}
// Later when resurrected = null -> GC #2 reclaims Foo directly WITHOUT finalize()!`,
    options: [
      { id: 'A', text: 'Every time the object becomes eligible for GC' },
      { id: 'B', text: 'At most once per object lifetime' },
      { id: 'C', text: 'Exactly twice' },
      { id: 'D', text: 'Zero times if resurrected' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows finalize() runs at most once per object'],
    tags: ['Object', 'GC', 'Gotcha'],
  }),
];
