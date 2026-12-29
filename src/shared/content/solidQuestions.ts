import type { Question } from '../types.js';

const TS = '2026-12-29T05:30:00.000Z';
const BATCH = 'CJ-SOLID-30-V2';
const CONCEPT = 'core-java.java-fundamentals.solid-principles';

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
    tags: ['SOLID'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SOLID_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-SLD-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are SOLID principles in Java? Explain all five principles.',
    hint: 'Walk through S-O-L-I-D concisely, explaining *why* each keeps change safe.',
    mentalModel:
      'I think of SOLID as five practical guardrails that keep Java codebases easy to change as a product grows. Each letter stops a specific kind of rot — god classes, fragile `if/else` chains, broken subclasses, bloated interfaces, and tight vendor coupling.',
    answerMarkdown: [
      '- **S — Single Responsibility (SRP):** One class, one reason to change (one business actor).',
      '- **O — Open/Closed (OCP):** Add new behavior by *adding new classes*, not editing battle-tested code.',
      '- **L — Liskov Substitution (LSP):** A child class must behave reliably anywhere its parent is expected — no surprise exceptions.',
      '- **I — Interface Segregation (ISP):** Split huge interfaces into small, focused ones so classes only implement what they actually use.',
      '- **D — Dependency Inversion (DIP):** Business logic should depend on interfaces it owns, not directly on databases, HTTP clients, or third-party SDKs.',
    ].join('\n'),
    rubric: ['Defines all 5 letters clearly', 'Connects them to safe change & maintainability'],
    tags: ['SOLID', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-SLD-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Single Responsibility Principle (SRP)? Explain with a Java example.',
    hint: 'Clarify the common myth: SRP does NOT mean "only one method per class".',
    mentalModel:
      'SRP says a class should have **one reason to change** — meaning it serves one stakeholder or business area. It does *not* mean one method per class; it means tax math shouldn’t live in the same class as SQL queries and PDF formatting.',
    answerMarkdown: [
      '**Why it matters:** If finance tweaks tax rules and design tweaks the PDF invoice layout, both changes shouldn’t collide in the same `Invoice` class.',
      '',
      'Splitting `Invoice` into cohesive collaborators keeps each change completely isolated and trivial to unit test.',
    ].join('\n'),
    codeSnippet: `// Instead of one giant Invoice class doing everything:
public class InvoiceCalculator {
    public BigDecimal total(Invoice inv) { /* tax + discount */ return BigDecimal.ZERO; }
}
public interface InvoiceRepository {
    void save(Invoice inv);
}
public class InvoicePdfExporter {
    public byte[] export(Invoice inv) { /* render PDF */ return new byte[0]; }
}`,
    rubric: ['Explains "one reason to change / actor"', 'Shows cohesive split'],
    tags: ['SOLID', 'SRP'],
  }),
  q({
    questionId: 'CJ-SLD-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages of following the Single Responsibility Principle?',
    hint: 'Mention testing, blast radius, merge conflicts, and reuse.',
    mentalModel:
      'The biggest wins show up day-to-day in a team: smaller classes are much easier to read, test with fewer mocks, reuse across endpoints or Kafka consumers, and edit without creating merge conflicts or accidental side effects.',
    answerMarkdown: [
      '- **Simpler unit tests:** Fewer unrelated dependencies to mock.',
      '- **Smaller blast radius:** Changing PDF formatting can never accidentally break tax calculation.',
      '- **Fewer Git merge conflicts:** Different teams edit different classes.',
      '- **Better reuse:** A focused `TaxCalculator` can serve REST APIs, batch jobs, and event consumers alike.',
    ].join('\n'),
    rubric: ['Mentions testability, blast radius, merge conflicts, and reuse'],
    tags: ['SOLID', 'SRP'],
  }),
  q({
    questionId: 'CJ-SLD-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the Open/Closed Principle (OCP)? How do you implement it in Java?',
    hint: 'Think interfaces + Strategy pattern + Spring injecting a `List<Interface>`.',
    mentalModel:
      'OCP means your code should be **open for extension, closed for modification** — adding a new feature should feel like plugging in a new class, not opening up a working `if/else` chain and risking regressions.',
    answerMarkdown: [
      'In Java and Spring Boot, I implement OCP in three simple steps:',
      '1. Capture the behavior that changes often behind an **interface** (e.g., `TaxRule`, `PaymentProcessor`).',
      '2. Implement each variant in its own small class.',
      '3. Let callers depend only on the interface (in Spring, inject `List<TaxRule>` or map by enum).',
    ].join('\n'),
    codeSnippet: `public interface TaxRule { BigDecimal compute(BigDecimal amount); }

public class VatRule implements TaxRule {
    @Override public BigDecimal compute(BigDecimal amt) {
        return amt.multiply(new BigDecimal("0.20"));
    }
}
public class TaxService {
    public BigDecimal apply(BigDecimal amt, TaxRule rule) { return rule.compute(amt); }
}`,
    rubric: ['Open for extension / closed for modification', 'Shows interface + polymorphism'],
    tags: ['SOLID', 'OCP'],
  }),
  q({
    questionId: 'CJ-SLD-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between modifying existing code and extending existing code according to OCP?',
    hint: 'Contrast editing tested `if/else` branches vs adding a new class implementing a contract.',
    mentalModel:
      'Modifying means opening up already-tested code and adding another `else if` branch — which risks breaking what already works. Extending means leaving the working class untouched and adding a fresh class that plugs into its interface.',
    answerMarkdown: [
      '| Aspect | Modifying Existing Code | Extending Existing Code |',
      '| :--- | :--- | :--- |',
      '| What you do | Edit `if/else` or `switch` inside a core service | Add a new class implementing an existing interface |',
      '| Regression risk | Higher — touches proven code paths | Lower — old code doesn’t change at all |',
      '| Testing effort | Must re-test all existing cases | Write focused tests for the new class |',
      '| Example | Add `else if ("UPI")` inside `PayService` | Add `class UpiProcessor implements PaymentProcessor` |',
      '',
      '*(Pragmatic note: OCP doesn’t ban bug fixes — it protects the parts of your system you expect to grow frequently.)*',
    ].join('\n'),
    rubric: ['Contrasts editing branches vs adding classes', 'Mentions regression risk'],
    tags: ['SOLID', 'OCP'],
  }),
  q({
    questionId: 'CJ-SLD-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the Liskov Substitution Principle (LSP)? Explain with a real-world example.',
    hint: 'Use `Square extends Rectangle` or `ReadOnlyRepo extends CrudRepository`.',
    mentalModel:
      'LSP says you should be able to swap in any subclass wherever its parent class is expected without anything breaking or behaving weirdly. Even if math says a square *is* a rectangle, making `Square extend Rectangle` breaks code that assumes setting height leaves width untouched.',
    answerMarkdown: [
      '**Two classic examples:**',
      '- **OOP example (`Square` vs `Rectangle`):** If `Square.setHeight(10)` secretly overwrites `width = 10`, a test doing `r.setWidth(5); r.setHeight(10); assert area == 50;` fails with `100`!',
      '- **Real backend example (`ReadOnlyRepository`):** Extending `CrudRepository` and throwing `UnsupportedOperationException` in `save()` or `delete()` crashes any caller expecting a normal repository.',
      '',
      '**Fix:** Separate behavioral contracts (`Shape` with `area()`, or `ReadRepository` vs `WriteRepository`).',
    ].join('\n'),
    codeSnippet: `public interface Shape { int area(); }
public record Rectangle(int width, int height) implements Shape {
    @Override public int area() { return width * height; }
}
public record Square(int side) implements Shape {
    @Override public int area() { return side * side; }
}`,
    rubric: ['Behavioral substitutability', 'Concrete violation + clean fix'],
    tags: ['SOLID', 'LSP'],
  }),
  q({
    questionId: 'CJ-SLD-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when a child class violates the Liskov Substitution Principle?',
    hint: 'Think exceptions, `instanceof` hacks, and breaking OCP.',
    mentalModel:
      'When a child class breaks LSP, callers stop trusting the parent type. You start seeing `UnsupportedOperationException` surprises at runtime and `if (!(x instanceof Penguin))` checks scattered everywhere — which immediately breaks Open/Closed too.',
    answerMarkdown: [
      '- **Runtime crashes or silent no-ops:** Throwing unexpected exceptions or doing nothing in required methods.',
      '- **`instanceof` pollution:** Callers end up checking concrete types before invoking methods — defeating polymorphism.',
      '- **Cascading OCP violation:** Every new quirky subtype forces you to update every `if (instanceof ...)` check.',
    ].join('\n'),
    rubric: ['Runtime exceptions/no-ops', 'Mentions instanceof checks and OCP breakdown'],
    tags: ['SOLID', 'LSP'],
  }),
  q({
    questionId: 'CJ-SLD-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Interface Segregation Principle (ISP)? Why should we avoid large interfaces?',
    hint: 'Frame it around callers not being forced to depend on methods they never use.',
    mentalModel:
      'ISP says keep interfaces small and focused so classes aren’t forced to implement methods that make no sense for them. A huge "do-everything" interface causes dummy stubs, unnecessary recompilation, and painful mocking in tests.',
    answerMarkdown: [
      'Java’s own standard library nails ISP — think of tiny interfaces like `Comparable`, `AutoCloseable`, `Predicate`, and `Consumer`.',
      '',
      '**Why large interfaces hurt:**',
      '- Implementing classes write empty bodies or throw `UnsupportedOperationException` (also breaking **LSP**).',
      '- Changing one method forces every implementer to recompile/update even if they never call it.',
      '- Unit tests have to stub out 10 irrelevant methods just to test 1.',
    ].join('\n'),
    codeSnippet: `public interface ReadableRepo<T, ID> { Optional<T> findById(ID id); }
public interface WritableRepo<T>     { T save(T entity); }
public interface FullRepo<T, ID> extends ReadableRepo<T, ID>, WritableRepo<T> {}`,
    rubric: ['Defines ISP clearly', 'Gives concrete problems with fat interfaces'],
    tags: ['SOLID', 'ISP'],
  }),
  q({
    questionId: 'CJ-SLD-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Interface Segregation Principle (ISP) and Single Responsibility Principle (SRP)?',
    hint: 'Inside the class (SRP) vs outside contract seen by callers (ISP).',
    mentalModel:
      'They’re close cousins, just viewed from opposite sides: **SRP** looks *inside* a class and asks "does this class have only one reason to change?" **ISP** looks at the *interface* callers see and asks "am I forcing any client to depend on methods it doesn’t need?"',
    answerMarkdown: [
      '| Aspect | SRP | ISP |',
      '| :--- | :--- | :--- |',
      '| Looks at | **Class / module** internals | **Interface / contract** shape |',
      '| Core question | "Does this class do one cohesive job?" | "Does every caller actually use all these methods?" |',
      '| Prevents | God classes | Fat interfaces with empty/throwing stubs |',
    ].join('\n'),
    rubric: ['Separates class cohesion vs client-facing interface size'],
    tags: ['SOLID', 'SRP', 'ISP'],
  }),
  q({
    questionId: 'CJ-SLD-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the Dependency Inversion Principle (DIP)? Explain with a Java example.',
    hint: 'High-level business rules and low-level details both point to an abstraction.',
    mentalModel:
      'DIP says your core business logic shouldn’t depend directly on low-level infrastructure like MySQL, Kafka, or Stripe. Instead, both the business service and the infrastructure adapter should depend on an **interface** owned by your domain.',
    answerMarkdown: [
      'Think of a wall socket: your lamp (high-level) and the power grid (low-level) both agree on the plug standard (the interface). You can swap solar, grid, or battery without rewiring your lamp.',
    ].join('\n'),
    codeSnippet: `// Domain-owned abstraction
public interface MessageBroker { void publish(String topic, Object event); }

// Low-level adapter implements it
public class KafkaMessageBroker implements MessageBroker {
    @Override public void publish(String topic, Object event) { /* KafkaTemplate */ }
}

// High-level service depends ONLY on the interface
public class OrderService {
    private final MessageBroker broker;
    public OrderService(MessageBroker broker) { this.broker = broker; }
}`,
    rubric: ['States both halves of DIP', 'Shows service + adapter both pointing to domain interface'],
    tags: ['SOLID', 'DIP'],
  }),
  q({
    questionId: 'CJ-SLD-011',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the difference between Dependency Inversion (DIP) and Dependency Injection (DI)?',
    hint: 'Design principle vs wiring technique.',
    mentalModel:
      'People mix these up all the time in Spring interviews: **DIP is the design principle** that tells you to depend on interfaces instead of concrete classes. **DI is the wiring technique** of passing dependencies in from the outside (like constructor injection) instead of calling `new` inside your class.',
    answerMarkdown:
      'You can actually do DI *without* DIP — for example, injecting a concrete `MySqlOrderRepository` into `OrderService`. Combining **both** (injecting an `OrderRepository` interface via constructor) is what makes Spring services super clean and easy to mock.',
    codeSnippet: `public OrderService(MySqlOrderRepository repo) {} // DI without DIP (still coupled)
public OrderService(OrderRepository repo) {}      // DI + DIP (decoupled & testable)`,
    options: [
      { id: 'A', text: 'They are exact synonyms in Spring Boot' },
      { id: 'B', text: 'DIP is the principle of depending on abstractions; DI is the technique of supplying dependencies from outside' },
      { id: 'C', text: 'DI is only for databases and DIP is only for REST controllers' },
      { id: 'D', text: 'DIP is a Spring annotation and DI is a JVM feature' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes principle vs wiring pattern'],
    tags: ['SOLID', 'DIP', 'Spring'],
  }),
  q({
    questionId: 'CJ-SLD-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does abstraction help us achieve the Dependency Inversion Principle?',
    hint: 'Explain how the interface flips the compile-time dependency arrow.',
    mentalModel:
      'Without an interface, your domain service has to import concrete infrastructure like `S3Client` directly. Putting an abstraction (`FileStorage`) in the middle flips the dependency arrow so the AWS SDK adapter points *toward* your domain interface instead of your domain pointing at AWS.',
    answerMarkdown: [
      'That single flip gives you three big wins: **trivial unit testing** (pass a fake in memory), **no vendor lock-in**, and **cleaner architecture** (business logic compiles with zero cloud/DB imports).',
    ].join('\n'),
    rubric: ['Explains flipping dependency direction via interface'],
    tags: ['SOLID', 'DIP', 'Abstraction'],
  }),
  q({
    questionId: 'CJ-SLD-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How are SOLID principles related to loose coupling and high cohesion?',
    hint: 'Pair SRP+ISP with cohesion, and OCP+LSP+DIP with loose coupling.',
    mentalModel:
      'The real end-goal of clean design is **high cohesion inside a module and loose coupling between modules**. SRP and ISP drive cohesion by keeping classes and interfaces tightly focused, while OCP, LSP, and DIP keep modules loosely coupled so changing one doesn’t break the rest.',
    answerMarkdown: [
      '- **High Cohesion:** **SRP** (focused classes) + **ISP** (focused interfaces).',
      '- **Loose Coupling:** **DIP** (depend on interfaces) + **OCP** (extend without editing consumers) + **LSP** (trust parent contracts without `instanceof`).',
    ].join('\n'),
    rubric: ['Connects SRP/ISP -> cohesion and OCP/LSP/DIP -> loose coupling'],
    tags: ['SOLID', 'Architecture'],
  }),
  q({
    questionId: 'CJ-SLD-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages and disadvantages of following SOLID principles in real-world applications?',
    hint: 'Show balanced judgment — mention YAGNI & over-engineering!',
    mentalModel:
      'The big upside is maintainable, testable, team-friendly code that absorbs change gracefully. The downside is over-engineering: blindly applying every principle to a tiny CRUD app creates an explosion of unnecessary single-implementation interfaces and extra indirection.',
    answerMarkdown: [
      '**Pros:** Faster unit testing, safer refactoring, easier onboarding on large domains, lower regression risk.',
      '**Cons / Trade-offs:** More files & boilerplate (`FooInterface → FooImpl`), harder stack-trace navigation if over-abstracted, and wasted effort if you guess the wrong abstraction too early. Balance SOLID with **KISS** and **YAGNI**!',
    ].join('\n'),
    rubric: ['Covers both benefits AND honest over-engineering trade-offs'],
    tags: ['SOLID', 'TradeOffs'],
  }),
  q({
    questionId: 'CJ-SLD-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Can you explain all five SOLID principles with one cohesive practical Java example?',
    hint: 'Use a clean Order Checkout flow so all 5 letters collaborate naturally.',
    mentalModel:
      'Using an Order Checkout service makes all five click together immediately: split calculation/storage/payment (**SRP**), plug in payment methods via interface (**OCP**), guarantee none throw surprise errors (**LSP**), separate `Refundable` from `PaymentStrategy` (**ISP**), and inject everything as interfaces (**DIP**).',
    answerMarkdown: [
      'Notice how clean `CheckoutService` becomes: it reads almost like plain English, tests in milliseconds with mocks, and never changes when you add a new payment provider.',
    ].join('\n'),
    codeSnippet: `public interface PaymentStrategy { PaymentResult pay(Money amount); } // OCP + DIP
public interface Refundable      { RefundResult refund(String txId); } // ISP

@Service
public class CheckoutService { // SRP: orchestrates checkout only
    private final OrderRepository repo;  // DIP
    private final TaxCalculator tax;     // SRP

    public CheckoutService(OrderRepository repo, TaxCalculator tax) {
        this.repo = repo;
        this.tax = tax;
    }
    public PaymentResult checkout(Order o, PaymentStrategy method) { // LSP-safe
        var total = o.subtotal().add(tax.compute(o));
        var res = method.pay(total);
        repo.save(o.markPaid(res.txId()));
        return res;
    }
}`,
    rubric: ['Illustrates all 5 SOLID letters cleanly in one example'],
    tags: ['SOLID', 'Design'],
  }),
  q({
    questionId: 'CJ-SLD-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Employee management: `Employee` calculates salary, saves to the DB, and generates reports. How would you redesign it using SOLID?',
    hint: 'Spot the SRP violation (3 stakeholders) and split cleanly.',
    mentalModel:
      'That’s a classic SRP violation — payroll, the database team, and reporting would all force edits to the same `Employee` class. I’d keep `Employee` strictly as a domain model and pull out `SalaryCalculator`, `EmployeeRepository`, and `ReportGenerator` into their own classes.',
    answerMarkdown: [
      'Each extracted piece now has one clear job and can evolve independently — and making `EmployeeRepository` and `ReportGenerator` interfaces also gives you **DIP** and **OCP** for free.',
    ].join('\n'),
    codeSnippet: `public class EmployeeService {
    private final EmployeeRepository repo;
    private final SalaryCalculator salaryCalculator;
    private final ReportGenerator reportGenerator;
    // Constructor-injected, each with one reason to change
}`,
    rubric: ['Identifies SRP violation', 'Splits model, salary, DB, and report'],
    tags: ['SOLID', 'Scenario', 'SRP'],
  }),
  q({
    questionId: 'CJ-SLD-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Payment gateway: Every time you add a new payment method (UPI, Card, PayPal), you modify `PaymentService`. How would you redesign it?',
    hint: 'OCP + DIP with Strategy interface + Spring DI registry.',
    mentalModel:
      'That violates the **Open/Closed Principle**. I’d introduce a `PaymentStrategy` interface, move each provider into its own class, and have Spring inject `List<PaymentStrategy>` into a map keyed by payment type. Adding a new method later means adding one class — zero edits to `PaymentService`.',
    answerMarkdown: [
      'This also prevents accidentally breaking UPI while shipping a new Apple Pay integration.',
    ].join('\n'),
    codeSnippet: `public interface PaymentStrategy {
    PaymentType type();
    PaymentReceipt process(PaymentRequest req);
}`,
    rubric: ['Identifies OCP violation', 'Uses Strategy interface + map/Spring DI'],
    tags: ['SOLID', 'Scenario', 'OCP'],
  }),
  q({
    questionId: 'CJ-SLD-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Bird management: `Bird` has `fly()`, and `Ostrich` and `Penguin` extend it even though they cannot fly. How would you solve this?',
    hint: 'Textbook LSP violation — pull `fly()` out into a `Flyable` interface.',
    mentalModel:
      'This breaks **LSP**, because any caller holding a `Bird` reference expects `fly()` to actually work — not throw an exception for `Penguin`. I’d remove `fly()` from `Bird` and move it into a separate `Flyable` interface implemented only by birds that truly fly.',
    answerMarkdown: [
      'Keep universal bird traits (`eat()`, `move()`) in `Bird`, and put optional abilities in focused interfaces (`Flyable`, `Swimmable`) — cleanly satisfying **LSP** and **ISP** together.',
    ].join('\n'),
    codeSnippet: `abstract class Bird { abstract void eat(); }
interface Flyable { void fly(); }
interface Swimmable { void swim(); }

class Sparrow extends Bird implements Flyable {
    @Override void eat() {}
    @Override public void fly() {}
}
class Penguin extends Bird implements Swimmable {
    @Override void eat() {}
    @Override public void swim() {}
}`,
    rubric: ['Names LSP violation', 'Extracts Flyable interface'],
    tags: ['SOLID', 'Scenario', 'LSP'],
  }),
  q({
    questionId: 'CJ-SLD-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Printer management: `Printer` has `print()`, `scan()`, and `fax()`, forcing a basic printer to implement all three. How would you redesign it?',
    hint: 'Classic ISP violation — split into 3 capability interfaces.',
    mentalModel:
      'That’s a textbook **ISP** violation. I’d break `Printer` into three small interfaces: `Printable`, `Scannable`, and `Faxable`. Then `BasicPrinter` implements only `Printable`, while an all-in-one machine implements all three.',
    answerMarkdown: [
      'Zero dummy methods, zero `UnsupportedOperationException` stubs, and super easy to add a `Stapleable` printer later without touching `BasicPrinter`.',
    ].join('\n'),
    codeSnippet: `interface Printable { void print(Document doc); }
interface Scannable { Document scan(); }
interface Faxable   { void fax(Document doc, String number); }

class BasicPrinter implements Printable {
    @Override public void print(Document doc) { /* print */ }
}`,
    rubric: ['Identifies ISP violation', 'Splits into Printable/Scannable/Faxable'],
    tags: ['SOLID', 'Scenario', 'ISP'],
  }),
  q({
    questionId: 'CJ-SLD-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Notification system: Currently sends Email; you need to add SMS, WhatsApp, and Push without modifying existing logic. How?',
    hint: 'OCP + DIP with `NotificationChannel`.',
    mentalModel:
      'I’d define a `NotificationChannel` interface and build a separate implementation for Email, SMS, WhatsApp, and Push. The dispatcher just iterates through the requested channels using that interface — so adding a brand-new channel later never touches existing sending logic.',
    answerMarkdown: [
      'In Spring Boot, injecting `List<NotificationChannel>` auto-discovers every new channel bean automatically.',
    ].join('\n'),
    codeSnippet: `public interface NotificationChannel {
    Channel type();
    void send(Notification notification);
}`,
    rubric: ['Applies OCP + DIP with NotificationChannel'],
    tags: ['SOLID', 'Scenario', 'OCP'],
  }),
  q({
    questionId: 'CJ-SLD-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'E-commerce app: `OrderService` directly depends on MySQL; later you want to switch to MongoDB. How would you redesign it?',
    hint: 'DIP + Repository interface + honest note about data modeling!',
    mentalModel:
      'This violates **DIP**. I’d introduce a domain `OrderRepository` interface (`save`, `findById`), implement `MySqlOrderRepository` and `MongoOrderRepository` behind it, and inject the interface into `OrderService`. Switching databases then happens purely through Spring configuration (`@Profile` or `@ConditionalOnProperty`).',
    answerMarkdown: [
      '**Bonus senior insight:** The interface isolates *Java service code* cleanly — in real production, switching SQL → MongoDB still requires rethinking data modeling (joins vs embedded documents), transactions, indexing, and safe data migration.',
    ].join('\n'),
    codeSnippet: `public interface OrderRepository {
    Order save(Order order);
    Optional<Order> findById(String id);
}
@Repository @Profile("mongo")
public class MongoOrderRepository implements OrderRepository { /* ... */ }`,
    rubric: ['Identifies DIP', 'Repository interface + profile switching', 'Mentions real data-model nuance'],
    tags: ['SOLID', 'Scenario', 'DIP'],
  }),
  q({
    questionId: 'CJ-SLD-022',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Discount management: Adding Festival, Student, or Premium discounts forces editing the calculation logic. Which SOLID principle is violated and how do you fix it?',
    hint: 'OCP violation — Strategy pattern.',
    mentalModel:
      'That’s a clear **Open/Closed Principle (OCP)** violation. I’d pull each discount rule into its own class implementing a `DiscountStrategy` interface, so adding a new promo later only creates a new class without touching existing discount math.',
    answerMarkdown: [
      'If multiple discounts can stack at once, you can even run a list of eligible `DiscountStrategy` rules sorted by priority.',
    ].join('\n'),
    codeSnippet: `public interface DiscountStrategy { BigDecimal discountFor(BigDecimal subtotal); }
public class StudentDiscount implements DiscountStrategy {
    @Override public BigDecimal discountFor(BigDecimal s) {
        return s.multiply(new BigDecimal("0.10"));
    }
}`,
    rubric: ['Names OCP', 'Uses DiscountStrategy interface'],
    tags: ['SOLID', 'Scenario', 'OCP'],
  }),
  q({
    questionId: 'CJ-SLD-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Authentication system: `UserService` handles registration, login, password encryption, emails, and DB calls. How do you restructure it?',
    hint: 'Break up the god class using SRP + DIP.',
    mentalModel:
      'Right now `UserService` is a god class violating **SRP** and **DIP**. I’d split it into focused collaborators — `UserRepository`, `PasswordEncoder`, `TokenService`, and `NotificationSender` — and keep lean `RegistrationService` and `AuthService` orchestrators that take those interfaces via constructor injection.',
    answerMarkdown: [
      'Each piece now unit-tests independently in milliseconds, and swapping BCrypt → Argon2 or SMTP → SendGrid touches only one adapter class.',
    ].join('\n'),
    codeSnippet: `@Service
public class RegistrationService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final NotificationSender notifier;
    // Lean orchestrator delegating to cohesive collaborators
}`,
    rubric: ['Separates DB, hashing, JWT/auth, emails (SRP)', 'Injects interfaces (DIP)'],
    tags: ['SOLID', 'Scenario', 'SRP'],
  }),
  q({
    questionId: 'CJ-SLD-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Food delivery: Bike, Car, and Drone exist, but Drone can’t share road-based logic with Bike/Car. How would you design the hierarchy?',
    hint: 'Keep top-level `DeliveryStrategy` minimal (LSP + ISP) and separate ground vs aerial routing.',
    mentalModel:
      'I wouldn’t force `Drone` to extend a road-based vehicle class — that breaks **LSP** and **ISP**. Instead, I’d keep a thin `DeliveryStrategy` interface (`canFulfill`, `estimateEta`, `dispatch`) and split ground-routing logic (Bike/Car) from aerial flight logic (Drone: payload weight & weather checks).',
    answerMarkdown: [
      'Now the dispatcher simply picks an eligible `DeliveryStrategy` without writing special-case `instanceof Drone` checks.',
    ].join('\n'),
    codeSnippet: `public interface DeliveryStrategy {
    boolean canFulfill(Order order);
    Duration estimateEta(Order order);
    void dispatch(Order order);
}`,
    rubric: ['Avoids road assumptions on Drone (LSP)', 'Separates ground vs aerial behaviors'],
    tags: ['SOLID', 'Scenario', 'LSP', 'ISP'],
  }),
  q({
    questionId: 'CJ-SLD-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Cloud storage: Currently uses AWS S3, later needs GCS and Azure Blob Storage. How would you design the storage service?',
    hint: 'Vendor-neutral `ObjectStorageService` port + adapters (DIP + OCP + Adapter).',
    mentalModel:
      'I’d hide all cloud SDKs behind a single vendor-neutral `ObjectStorageService` interface using our own parameters (`key`, `InputStream`, `contentType`) — never leaking `S3Object` into business code. Then I’d write S3, GCS, and Azure adapters and switch between them via Spring configuration (`@ConditionalOnProperty`).',
    answerMarkdown: [
      'That gives you **DIP** (domain stays cloud-agnostic) and **OCP** (adding MinIO for local dev takes one adapter class).',
    ].join('\n'),
    codeSnippet: `public interface ObjectStorageService {
    String upload(String key, InputStream data, String contentType);
    InputStream download(String key);
    void delete(String key);
}`,
    rubric: ['Vendor-neutral interface', 'No leaking SDK types', 'Config-driven adapter selection'],
    tags: ['SOLID', 'Scenario', 'DIP'],
  }),
  q({
    questionId: 'CJ-SLD-026',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Attendance system: `Worker` has `work()`, `eat()`, and `sleep()`, which robots don’t do. How would you redesign it?',
    hint: 'Textbook ISP split: `Workable`, `Eatable`, `Sleepable`.',
    mentalModel:
      'That’s a classic **ISP** violation because robots are forced to implement `eat()` and `sleep()` for no reason. I’d split it into `Workable`, `Eatable`, and `Sleepable` so `RobotWorker` implements only `Workable`, while `HumanWorker` implements all three.',
    answerMarkdown: ['Splitting the contract eliminates dead stubs and keeps `List<Workable>` cleanly polymorphic across humans and robots.'].join('\n'),
    codeSnippet: `interface Workable  { void work(); }
interface Eatable   { void eat(); }
interface Sleepable { void sleep(); }

class RobotWorker implements Workable {
    @Override public void work() { /* execute job */ }
}`,
    rubric: ['Names ISP violation', 'Splits into focused interfaces'],
    tags: ['SOLID', 'Scenario', 'ISP'],
  }),
  q({
    questionId: 'CJ-SLD-027',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Report generation: PDF, Excel, and CSV logic are all in one big class. How would you refactor it using SOLID?',
    hint: 'Separate data loading (SRP) from format exporters behind `ReportExporter` (OCP).',
    mentalModel:
      'I’d split *fetching the data* from *formatting the file*. One `ReportDataProvider` builds the data DTO, and separate `PdfExporter`, `ExcelExporter`, and `CsvExporter` classes implement a `ReportExporter` interface — so adding JSON or HTML later never touches existing formats.',
    answerMarkdown: ['A small `ReportService` looks up the right exporter by `ReportFormat` and delegates cleanly.'].join('\n'),
    codeSnippet: `public interface ReportExporter {
    ReportFormat format();
    byte[] export(ReportData data);
}`,
    rubric: ['Separates data fetching (SRP)', 'ReportExporter plugin per format (OCP)'],
    tags: ['SOLID', 'Scenario', 'SRP', 'OCP'],
  }),
  q({
    questionId: 'CJ-SLD-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Banking app: `BankService` depends directly on one payment gateway. How do you support multiple gateways without changing core banking logic?',
    hint: 'Domain `PaymentGatewayPort` interface + provider adapters + optional router.',
    mentalModel:
      'I’d put a domain-owned `PaymentGatewayPort` interface between `BankService` and the payment SDKs, then wrap Stripe, Razorpay, or Adyen inside adapter classes implementing that port. `BankService` only talks to the interface, so adding or failing over between gateways never edits core banking rules.',
    answerMarkdown: ['This is the exact **Ports & Adapters (Hexagonal)** expression of **DIP + OCP**.'].join('\n'),
    codeSnippet: `public interface PaymentGatewayPort {
    TransferResult transfer(TransferCommand cmd);
}`,
    rubric: ['Domain interface/port', 'Adapters wrap vendor SDKs', 'Zero edits to BankService'],
    tags: ['SOLID', 'Scenario', 'DIP'],
  }),
  q({
    questionId: 'CJ-SLD-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Shopping cart: `ShoppingCart` handles items, pricing, tax, payment, and invoices. How would you improve it with SOLID?',
    hint: 'Cart holds items only; calculators/processors/exporters become focused collaborators.',
    mentalModel:
      'A `ShoppingCart` should only manage the items inside the cart. I’d pull out `PriceCalculator` (with `DiscountPolicy`), `TaxCalculator`, `PaymentProcessor`, and `InvoiceGenerator` as separate cohesive services behind interfaces, and coordinate them through a thin `CheckoutFacade`.',
    answerMarkdown: ['That applies **SRP** to shrink the cart, **OCP** for discounts/taxes/payments, and **DIP** so every collaborator is easy to mock and swap.'].join('\n'),
    codeSnippet: `public class CheckoutFacade {
    private final PriceCalculator pricing;
    private final TaxCalculator tax;
    private final PaymentProcessor payment;
    private final InvoiceGenerator invoice;
}`,
    rubric: ['Keeps ShoppingCart focused on items', 'Extracts pricing/tax/payment/invoice behind interfaces'],
    tags: ['SOLID', 'Scenario', 'SRP', 'DIP'],
  }),
  q({
    questionId: 'CJ-SLD-030',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Real-world design: Building an online shopping app from scratch — how would you apply all five SOLID principles?',
    hint: 'Walk the interviewer through a clean domain-and-adapters layout with one example per letter.',
    mentalModel:
      'I’d structure the app around **Hexagonal Architecture (Ports & Adapters)** and map each letter naturally: focused services (**SRP**), pluggable pricing/payment/shipping strategies (**OCP**), honest contracts with no surprise exceptions (**LSP**), separate read vs write interfaces (**ISP**), and domain-owned repository/event ports implemented by PostgreSQL, Kafka, and Stripe adapters (**DIP**).',
    answerMarkdown: [
      '- **SRP:** Separate `CatalogService`, `CartService`, `OrderService`, `PaymentService`, and `NotificationService` (each split cleanly into Controller, Service, Repository).',
      '- **OCP:** `PaymentStrategy`, `DiscountRule`, `ShippingCalculator`, and `NotificationChannel` interfaces.',
      '- **LSP:** Every strategy honors its contract cleanly (e.g., separate `Refundable` instead of throwing `UnsupportedOperationException`).',
      '- **ISP:** Split `OrderReader` (dashboards) from `OrderWriter` (checkout mutations).',
      '- **DIP:** Domain code imports only its own port interfaces; DB/Kafka/S3 SDKs stay isolated in `infrastructure/` adapters.',
    ].join('\n'),
    codeSnippet: `domain/
  model/           Order, OrderItem, Money
  service/         CheckoutService (zero SDK imports!)
  port/            OrderRepository, PaymentPort, EventPublisher
infrastructure/
  persistence/     JpaOrderRepository
  payment/         StripeAdapter
  messaging/       KafkaEventPublisher`,
    codeLang: 'text',
    rubric: ['Maps all 5 SOLID principles to concrete modules', 'Shows clean domain vs infrastructure separation'],
    tags: ['SOLID', 'Scenario', 'SystemDesign'],
  }),
];
