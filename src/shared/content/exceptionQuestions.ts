import type { Question } from '../types.js';

const TS = '2026-12-29T06:40:00.000Z';
const BATCH = 'CJ-EXC-29';
const CONCEPT = 'core-java.java-fundamentals.exception-handling';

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
    tags: ['Exceptions'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const EXCEPTION_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-EXC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is exception handling in Java? Why do we need it?',
    hint: 'Separate the happy path from failure recovery, prevent abrupt crashes, and return meaningful errors.',
    mentalModel:
      'If an interviewer asks me this, I’d explain that exception handling is Java’s structured mechanism for catching, translating, and recovering from runtime failures — like a database timeout, missing file, or invalid input — so a single bad request doesn’t crash the entire application or leak ugly stack traces to users. Before exceptions, developers had to check error codes after every single function call, mixing error plumbing into business logic. Java’s `try/catch/finally` and `try-with-resources` let you keep the **happy path clean and readable**, centralize failure handling (like `@RestControllerAdvice` in Spring Boot), preserve full diagnostic stack traces in logs, and guarantee external resources like connections get closed safely.',
    answerMarkdown: [
      '- **Prevents abrupt crashes:** Keeps the normal program/request flow alive by isolating failures.',
      '- **Separates happy path from error handling:** No cluttered `if (errCode != 0)` after every line.',
      '- **Guarantees cleanup:** Closes files, streams, and DB connections even when something fails.',
      '- **Meaningful user feedback:** Translates low-level exceptions into clear HTTP responses (`404`, `400`, `503`) while logging the technical stack trace internally.',
    ].join('\n'),
    codeSnippet: `// WITHOUT exception handling (one bad request crashes the caller with raw stack trace):
// int qty = Integer.parseInt(userInput); // NumberFormatException crashes flow!

// WITH structured exception handling (clean recovery & clear error message):
public int parseQuantity(String userInput) {
    try {
        int qty = Integer.parseInt(userInput.trim());
        if (qty <= 0) throw new IllegalArgumentException("Quantity must be positive");
        return qty;
    } catch (NumberFormatException e) {
        // Translate technical parsing failure into a meaningful domain error
        throw new IllegalArgumentException("Invalid quantity format: " + userInput, e);
    }
}`,
    rubric: ['Explains graceful recovery & happy-path separation', 'Mentions cleanup and meaningful error translation'],
    tags: ['Exceptions', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-EXC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between an `Error` and an `Exception` in Java?',
    hint: 'Both extend `Throwable`; `Error` = severe JVM problem (don’t catch), `Exception` = application condition (can handle).',
    mentalModel:
      'Both `Error` and `Exception` inherit from `java.lang.Throwable`, which is why both can technically be thrown and caught — but they represent two totally different worlds. **`Error`** signals a serious, usually unrecoverable JVM-level failure like `OutOfMemoryError`, `StackOverflowError`, or `NoClassDefFoundError`; normal application code should **not** try to catch `Error`, because the JVM itself may be unstable. **`Exception`** represents conditions an application can reasonably anticipate, log, retry, or translate into a clean response — like `IOException`, `SQLException`, `IllegalArgumentException`, or your custom `OrderNotFoundException`.',
    answerMarkdown: [
      '| Aspect | `Error` | `Exception` |',
      '| :--- | :--- | :--- |',
      '| Parent class | `java.lang.Throwable` | `java.lang.Throwable` |',
      '| Origin | Usually JVM / environment | Application logic / external I/O |',
      '| Recoverable? | **Generally NO** | **Often YES** |',
      '| Should you catch it? | No (let it fail fast / alert ops) | Yes (specific exceptions!) |',
      '| Examples | `OutOfMemoryError`, `StackOverflowError` | `IOException`, `SQLException`, `NullPointerException` |',
    ].join('\n'),
    codeSnippet: `// WITHOUT specificity (BAD — catches Error too, hiding OutOfMemoryError!):
// try { process(); } catch (Throwable t) { log.warn("ignored"); }

// WITH proper handling (catch specific Exception, NEVER swallow Error):
try {
    processFile();
} catch (IOException e) {
    // Recoverable I/O failure — log & retry or notify caller
    log.error("Failed to read file", e);
}`,
    rubric: ['Both extend Throwable', 'Contrasts JVM/unrecoverable Error vs app/recoverable Exception'],
    tags: ['Exceptions', 'Hierarchy'],
  }),
  q({
    questionId: 'CJ-EXC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between checked and unchecked exceptions? Give examples.',
    hint: 'Compile-time enforcement vs runtime — plus mention Spring’s `@Transactional` rollback trap!',
    mentalModel:
      'The easiest way to remember the difference is **when Java checks them**. **Checked exceptions** (direct subclasses of `Exception`, excluding `RuntimeException`) are enforced **by the compiler** — if a method might throw `IOException` or `SQLException`, Java refuses to compile unless you either `catch` it or declare `throws` on the method signature. They’re meant for recoverable external failures you expect callers to handle. **Unchecked exceptions** (subclasses of `RuntimeException`, plus `Error`) are **not** checked by the compiler — examples include `NullPointerException`, `IllegalArgumentException`, and `IndexOutOfBoundsException`. In modern Spring Boot backends, most teams prefer **unchecked custom domain exceptions** because they work cleanly with lambdas/Streams and automatically trigger `@Transactional` rollbacks (whereas checked exceptions do **not** roll back by default!).',
    answerMarkdown: [
      '| Aspect | Checked Exception | Unchecked Exception |',
      '| :--- | :--- | :--- |',
      '| Checked when? | **Compile time** (`javac`) | **Runtime** (JVM) |',
      '| Hierarchy | `Exception` (excluding `RuntimeException`) | `RuntimeException` (and subclasses) |',
      '| Must catch or `throws`? | **Yes** | No |',
      '| Spring `@Transactional` default | **Commits** unless `rollbackFor` set! | **Rolls back** automatically |',
      '| Examples | `IOException`, `SQLException`, `ClassNotFoundException` | `NullPointerException`, `IllegalArgumentException` |',
    ].join('\n'),
    codeSnippet: `// Checked: compiler forces caller to handle or declare 'throws IOException'
String readConfig(Path path) throws IOException {
    return Files.readString(path);
}

// Unchecked: caller is NOT forced to catch (clean in Streams & @Transactional!)
void debit(BigDecimal balance, BigDecimal amount) {
    if (amount.compareTo(balance) > 0) {
        throw new InsufficientBalanceException("Not enough funds"); // extends RuntimeException
    }
}`,
    rubric: ['Compile-time vs runtime', 'Gives real examples of both', 'Mentions @Transactional rollback nuance'],
    tags: ['Exceptions', 'CheckedUnchecked', 'Spring'],
  }),
  q({
    questionId: 'CJ-EXC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `throw` and `throws` in Java?',
    hint: '`throw` = verb inside method body (throws 1 instance); `throws` = declaration in method signature (may list multiple classes).',
    mentalModel:
      'Think of **`throw`** as the action and **`throws`** as the warning label. **`throw`** goes **inside a method body** followed by a single exception *object* (`throw new IllegalArgumentException("...")`) to actually trigger an exception right now. **`throws`** goes in the **method signature** followed by one or more exception *class names* (`throws IOException, SQLException`) to warn callers: "I might not handle these myself — you need to handle them or pass them up."',
    answerMarkdown: [
      '| Aspect | `throw` | `throws` |',
      '| :--- | :--- | :--- |',
      '| Where used | Inside method / block body | Method / constructor signature |',
      '| Followed by | An exception **instance** (`new ...`) | Exception **class name(s)** |',
      '| Count at once | Exactly **1** exception object | **Multiple** (comma-separated) |',
      '| Purpose | Actually raise an exception | Declare propagated exceptions to callers |',
    ].join('\n'),
    codeSnippet: `// 'throws' warns callers in the signature (can list multiple types)
public String loadUser(Path file) throws IOException, ParseException {
    if (file == null) {
        // 'throw' actively raises ONE exception instance right here
        throw new IllegalArgumentException("File path must not be null");
    }
    return Files.readString(file);
}`,
    rubric: ['Contrasts body vs signature, instance vs class(es), single vs multiple'],
    tags: ['Exceptions', 'Keywords'],
  }),
  q({
    questionId: 'CJ-EXC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `final`, `finally`, and `finalize()`?',
    hint: 'Even though they sound alike, they are completely unrelated: modifier vs block vs deprecated GC method.',
    mentalModel:
      'Interviewers ask this classic trio because the names sound similar even though they have three completely unrelated jobs. **`final`** is a keyword modifier used to lock things down — a `final` variable can’t be reassigned, a `final` method can’t be overridden, and a `final` class can’t be extended. **`finally`** is a block paired with `try` (and optional `catch`) that executes cleanup code whether an exception happened or not. And **`finalize()`** is a deprecated `Object` method (marked for removal in Java 18) that GC *might* call once before reclaiming an object — never use it; use `try-with-resources` instead.',
    answerMarkdown: [
      '| Feature | `final` | `finally` | `finalize()` |',
      '| :--- | :--- | :--- | :--- |',
      '| What it is | Keyword modifier | Exception-handling block | `protected` method on `Object` |',
      '| Purpose | Prevent reassignment, overriding, or subclassing | Run cleanup after `try`/`catch` | Legacy GC hook (**deprecated Java 9+**) |',
      '| Modern status | Use daily | Useful (prefer `try-with-resources` for closeables) | **Avoid** (use `AutoCloseable`) |',
    ].join('\n'),
    codeSnippet: `public final class ReportJob {                 // final class: cannot extend
    private static final int MAX_RETRIES = 3;  // final variable: constant

    public final void run() {                  // final method: cannot override
        try {
            execute();
        } finally {                            // finally block: always runs cleanup
            releaseLock();
        }
    }
    // Never override finalize() — deprecated!
}`,
    rubric: ['Clearly defines all 3 completely distinct roles', 'Notes finalize() is deprecated'],
    tags: ['Exceptions', 'Keywords', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-EXC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `try-catch` block? Can we have multiple `catch` blocks?',
    hint: 'YES — multiple catch blocks OR Java 7+ multi-catch (`catch (A | B e)`).',
    mentalModel:
      'A `try` block wraps code that might throw an exception, and a `catch` block defines how to recover, log, or rethrow when that specific exception occurs. **Yes**, a single `try` block can have multiple `catch` blocks so you can react differently to different failures — for example, returning HTTP `404` for `FileNotFoundException` and `503` for `TimeoutException`. Since Java 7, if two unrelated exceptions need the *exact same* handling logic, you can also combine them using a **multi-catch** pipe: `catch (IOException | SQLException e)`.',
    answerMarkdown: [
      '- **Specific handling:** Different `catch` blocks allow tailored recovery (retry vs fail fast vs default fallback).',
      '- **Java 7+ multi-catch:** `catch (IOException | SQLException e)` keeps code DRY — note the caught variable `e` is implicitly `final` inside a multi-catch, and the listed exceptions must **not** share a parent-child relationship.',
    ].join('\n'),
    codeSnippet: `try {
    syncData();
} catch (FileNotFoundException e) {
    // Specific recovery: create missing template
    createDefaultFile();
} catch (IOException | SQLException e) {
    // Java 7+ multi-catch for unrelated exceptions sharing identical handling
    log.error("Sync failed", e);
}`,
    rubric: ['Explains try-catch purpose', 'Confirms multiple catch blocks + Java 7 multi-catch'],
    tags: ['Exceptions', 'Syntax'],
  }),
  q({
    questionId: 'CJ-EXC-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the order in which exceptions are caught when using multiple `catch` blocks?',
    hint: '**Most specific (subclass) FIRST → most general (superclass) LAST**, otherwise unreachable-code compile error!',
    mentalModel:
      'Java evaluates `catch` blocks strictly **top to bottom** and enters **only the very first matching block**. Because of that, you **must order `catch` blocks from most specific (child class) to most general (parent class)** — for instance, `FileNotFoundException` *before* `IOException`, and `IOException` *before* `Exception`. If you put `catch (Exception e)` first, it matches everything, making every `catch` block below it unreachable — so `javac` immediately rejects it with a compile error!',
    answerMarkdown: [
      '- Once one `catch` block matches, all remaining `catch` blocks for that `try` are skipped.',
      '- `javac` enforces **subclass → superclass** order statically so dead `catch` blocks can never sneak into code.',
    ].join('\n'),
    codeSnippet: `// WITHOUT proper order (COMPILE ERROR: FileNotFoundException already caught!):
// try { read(); }
// catch (IOException e) {}
// catch (FileNotFoundException e) {} // Unreachable!

// WITH specific-to-general order (compiles cleanly!):
try {
    read();
} catch (FileNotFoundException e) { // Child class FIRST
    handleMissing();
} catch (IOException e) {           // Parent class SECOND
    handleIoFailure();
} catch (Exception e) {             // Broadest catch LAST
    handleUnexpected();
}`,
    rubric: ['Top-to-bottom first match', 'Most specific to most general order', 'Notes compile error if reversed'],
    tags: ['Exceptions', 'Order'],
  }),
  q({
    questionId: 'CJ-EXC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we write a `try` block without a `catch` block? Explain.',
    hint: 'YES — paired with `finally` OR as `try-with-resources` (Java 7+)!',
    mentalModel:
      'Yes! A `try` block does **not** require a `catch` block in two valid cases: first, **`try { ... } finally { ... }`** — super common when a method wants to let exceptions propagate straight up to its caller while still guaranteeing cleanup like releasing a lock; and second, **Java 7+ `try-with-resources`** (`try (var conn = getConn()) { ... }`), which doesn’t even need a `catch` *or* a `finally` because the compiler generates the hidden `finally` close logic automatically. The only invalid form is a bare `try { ... }` with nothing after it.',
    answerMarkdown: [
      '- **`try { ... } finally { ... }`** → ✅ Valid (guaranteed cleanup, lets exception propagate).',
      '- **`try (AutoCloseable r = ...) { ... }`** → ✅ Valid (auto-closes resource with zero boilerplate).',
      '- **`try { ... }` alone** → ❌ Compile error (`\'try\' without \'catch\', \'finally\' or resource declarations`).',
    ].join('\n'),
    codeSnippet: `// Valid 1: try + finally (no catch — lets exception propagate after unlocking!)
lock.lock();
try {
    updateBalance();
} finally {
    lock.unlock();
}

// Valid 2: try-with-resources alone (no catch OR finally needed!)
try (InputStream in = Files.newInputStream(path)) {
    return in.readAllBytes();
}`,
    rubric: ['Answers Yes', 'Lists both try-finally and try-with-resources'],
    tags: ['Exceptions', 'Syntax'],
  }),
  q({
    questionId: 'CJ-EXC-009',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Can we write a `catch` block without a `try` block?',
    hint: '`catch` must immediately follow a `try` (or another `catch`).',
    mentalModel:
      '**No** — a `catch` block can never stand alone without a preceding `try` block; Java throws a syntax/compile error immediately. (And no extra statements are allowed between the closing `}` of `try` and the `catch` keyword either.)',
    answerMarkdown: 'Same for `finally` — it must immediately follow a `try` or `catch` block.',
    codeSnippet: `// Compile error: 'catch' without 'try'
// catch (Exception e) { ... }

// Must be immediately attached to a try block:
try {
    riskyCall();
} catch (Exception e) {
    log.error("Failed", e);
}`,
    options: [
      { id: 'A', text: 'Yes, if placed inside a method declaring throws' },
      { id: 'B', text: 'No — catch must immediately follow a try (or previous catch) block' },
      { id: 'C', text: 'Yes, for unchecked RuntimeExceptions only' },
      { id: 'D', text: 'Yes, if followed by a finally block' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers No — must immediately follow try/catch'],
    tags: ['Exceptions', 'Syntax'],
  }),
  q({
    questionId: 'CJ-EXC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `finally` block? Will it **always** execute?',
    hint: 'Runs on normal completion, caught exception, uncaught exception, and `return` — **except** rare JVM exits/crashes!',
    mentalModel:
      '`finally` is designed for guaranteed cleanup logic — like unlocking a `ReentrantLock`, clearing a `ThreadLocal`, or closing a resource — and it runs whether the `try` succeeds, returns early, catches an exception, or lets an uncaught exception bubble out. **However, it is NOT 100% guaranteed in every extreme situation!** Interviewers love checking those exceptions: if the code calls **`System.exit(0)`**, if the **JVM crashes** (e.g., native segfault / `SIGKILL` / power loss), if the thread hits an **infinite loop** inside `try`, or if a **daemon thread** is abruptly terminated when all non-daemon threads finish, `finally` will **not** execute.',
    answerMarkdown: [
      '- **Executes when:** Normal finish, `return` inside `try`/`catch`, caught exception, uncaught exception.',
      '- **Does NOT execute when:**',
      '  1. `System.exit(status)` / `Runtime.getRuntime().halt()` is called.',
      '  2. JVM crashes or receives `SIGKILL` (`kill -9`) / power loss.',
      '  3. Infinite loop or deadlock inside `try`/`catch`.',
      '  4. Daemon thread exits abruptly as JVM shuts down.',
    ].join('\n'),
    codeSnippet: `try {
    System.out.println("In try");
    if (fatal) System.exit(1); // Halts JVM immediately -> finally NEVER runs!
    return "OK";               // Normal return -> finally STILL runs before returning!
} finally {
    // Runs on normal exit, return, or exception (unless JVM halts/crashes)
    System.out.println("In finally");
}`,
    rubric: ['Explains cleanup purpose', 'Lists System.exit, JVM crash/kill -9, infinite loop, daemon thread'],
    tags: ['Exceptions', 'Finally', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EXC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if an exception occurs inside the `finally` block?',
    hint: 'It **masks/overwrites** the original exception from `try`/`catch` — contrast with `try-with-resources` `getSuppressed()`!',
    mentalModel:
      'If an unhandled exception is thrown inside `finally`, it **completely replaces and silently discards** any original exception or `return` value from the `try` or `catch` block! That’s a debugging nightmare in production because the *real* root cause disappears from your logs and you only see the cleanup error. Two ways to prevent it: wrap risky cleanup inside `finally` with its own `try/catch` (just log it), or better yet, use **`try-with-resources`**, which automatically preserves the **original exception** and attaches the `close()` exception via `getSuppressed()`.',
    answerMarkdown: [
      '- **In plain `try/finally`:** The exception from `finally` wins — the original root-cause error from `try` is **lost forever**!',
      '- **In `try-with-resources`:** The primary exception from `try` wins — the exception from `close()` is safely attached under `primary.getSuppressed()`.',
    ].join('\n'),
    codeSnippet: `// WITHOUT try-with-resources (original root cause LOST!):
try {
    throw new IOException("Disk full");        // Real problem!
} finally {
    throw new IllegalStateException("Close");  // OVERWRITES Disk full completely!
}

// WITH try-with-resources (real problem preserved + close error attached!):
try (MyResource r = new MyResource()) {
    throw new IOException("Disk full");        // Preserved as primary exception!
} // If r.close() throws, it appears in e.getSuppressed()[0]!`,
    rubric: ['States finally exception masks original try/catch exception', 'Contrasts with try-with-resources suppressed exceptions'],
    tags: ['Exceptions', 'Finally', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EXC-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is exception propagation in Java? How does it work?',
    hint: 'Walk up the call stack frame by frame until a matching `catch` is found or the thread’s uncaught handler prints it.',
    mentalModel:
      'Exception propagation is how Java bubbles an unhandled exception **backwards up the call stack** from the method where it happened to its caller, and then to *that* method’s caller, until it finds a matching `catch` block. Think of `main()` → `A()` → `B()` → `C()`: if `C()` throws and doesn’t catch it, `C`’s stack frame is popped immediately and the exception lands in `B()`. If `B()` doesn’t catch it either, it pops to `A()`, then to `main()`. If nobody catches it, the thread’s `UncaughtExceptionHandler` handles it (printing the stack trace and terminating that thread). One neat rule to mention: **unchecked exceptions propagate automatically**, while **checked exceptions** require each intermediate method to declare `throws`!',
    answerMarkdown: [
      '- Call stack unwinds LIFO: `C()` → `B()` → `A()` → `main()` → JVM uncaught exception handler.',
      '- **Unchecked exceptions:** Propagate automatically with zero `throws` declarations.',
      '- **Checked exceptions:** Each intermediate method must either `catch` it or declare `throws` in its signature.',
    ].join('\n'),
    codeSnippet: `void methodC() {
    int x = 10 / 0; // Throws ArithmeticException (unchecked)
}
void methodB() {
    methodC();      // Doesn't catch -> frame popped, propagates to methodA()
}
void methodA() {
    try {
        methodB();
    } catch (ArithmeticException e) {
        // Caught here! Stops unwinding cleanly
        System.out.println("Recovered in A: " + e.getMessage());
    }
}`,
    rubric: ['Explains unwinding up call stack', 'Contrasts automatic unchecked vs declared checked propagation'],
    tags: ['Exceptions', 'CallStack'],
  }),
  q({
    questionId: 'CJ-EXC-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a custom exception in Java? How do you create one?',
    hint: 'Extend `RuntimeException` (preferred in Spring/REST) or `Exception` (checked), and include `message` + `cause` constructors!',
    mentalModel:
      'A custom exception is your own domain-named exception class — like `InsufficientBalanceException` or `OrderNotFoundException` — that makes errors immediately self-documenting, carries useful context fields (like `orderId`), and maps cleanly to HTTP status codes in a global handler. To create one, extend **`RuntimeException`** for unchecked (the standard choice in modern Spring Boot apps) or **`Exception`** for checked, and provide constructors accepting a `String message` and `(String message, Throwable cause)` so you **never lose the original root cause** when wrapping another exception.',
    answerMarkdown: [
      '- **Naming convention:** Always end with `Exception` (e.g., `PaymentDeclinedException`).',
      '- **Chain the cause:** Always pass `super(message, cause)` when wrapping low-level failures so stack traces stay intact.',
      '- **Context fields:** Adding `orderId` or an `errorCode` enum makes structured logging and API error responses much cleaner.',
    ].join('\n'),
    codeSnippet: `// Unchecked custom domain exception (standard in Spring Boot microservices)
public class OrderNotFoundException extends RuntimeException {
    private final String orderId;

    public OrderNotFoundException(String orderId) {
        super("Order not found: " + orderId);
        this.orderId = orderId;
    }

    public OrderNotFoundException(String orderId, Throwable cause) {
        super("Order not found: " + orderId, cause); // Preserves root cause!
        this.orderId = orderId;
    }

    public String getOrderId() { return orderId; }
}`,
    rubric: ['Extends RuntimeException vs Exception', 'Includes message + cause constructors', 'Adds helpful domain context field'],
    tags: ['Exceptions', 'CustomException', 'Spring'],
  }),
  q({
    questionId: 'CJ-EXC-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Exception` and `RuntimeException`?',
    hint: '`RuntimeException` **extends** `Exception` — that single subclass branch splits checked vs unchecked!',
    mentalModel:
      '`RuntimeException` is actually a **subclass of `Exception`**, and it’s the exact dividing line between checked and unchecked exceptions in Java! Any subclass of `Exception` that does **not** extend `RuntimeException` (like `IOException` or `SQLException`) is **checked** — the compiler forces you to catch or declare `throws`. Any subclass of `RuntimeException` (like `NullPointerException` or `IllegalStateException`) is **unchecked** — typically representing programming mistakes or domain rule violations, not enforced by the compiler.',
    answerMarkdown: [
      '| Aspect | `Exception` (non-Runtime subclasses) | `RuntimeException` (and subclasses) |',
      '| :--- | :--- | :--- |',
      '| Type | **Checked** | **Unchecked** |',
      '| Compiler check | Mandatory (`try/catch` or `throws`) | Not enforced |',
      '| Typical meaning | Recoverable external/environmental issue | Logic bug, bad input, domain rule violation |',
      '| Spring `@Transactional` | Does **not** roll back by default | **Rolls back** by default |',
    ].join('\n'),
    codeSnippet: `// Checked: directly extends Exception (compiler requires catch/throws)
class ConfigMissingException extends Exception {
    ConfigMissingException(String msg) { super(msg); }
}

// Unchecked: extends RuntimeException (no throws boilerplate, auto-rollback in Spring)
class InvalidCouponException extends RuntimeException {
    InvalidCouponException(String msg) { super(msg); }
}`,
    rubric: ['Notes RuntimeException extends Exception', 'Explains checked vs unchecked split + Spring rollback'],
    tags: ['Exceptions', 'Hierarchy'],
  }),
  q({
    questionId: 'CJ-EXC-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `try-with-resources` in Java? How does it work, and why is it useful?',
    hint: 'Introduced in Java 7; uses `AutoCloseable`, closes in **reverse (LIFO) order**, preserves primary exception with `getSuppressed()`.',
    mentalModel:
      'Introduced in Java 7, `try-with-resources` lets you declare resources like streams, readers, and JDBC connections right inside the `try (...)` header, and Java **automatically closes every one of them** when the block finishes — whether normally or via an exception. Under the hood, it works with any class implementing **`AutoCloseable`** (or `Closeable`), generates the hidden `finally` close logic in **reverse declaration order (LIFO)**, and — my favorite advantage — **preserves the original exception** from the `try` body while attaching any `close()` failure as a suppressed exception (`e.getSuppressed()`), instead of swallowing the real root cause like manual `finally` blocks can!',
    answerMarkdown: [
      '- **Requirement:** Resource must implement `java.lang.AutoCloseable` (method `close()`).',
      '- **Closing order:** Reverse order of declaration (last opened = first closed).',
      '- **Java 9+ upgrade:** You can pass an existing `final` / effectively-final resource variable directly: `try (reader) { ... }`.',
      '- **Why better than manual `finally`:** Way less boilerplate, zero forgotten `null` checks, zero masked root-cause exceptions!',
    ].join('\n'),
    codeSnippet: `// WITHOUT try-with-resources (verbose, easy to leak or mask root cause!):
BufferedReader br = null;
try {
    br = Files.newBufferedReader(path);
    return br.readLine();
} finally {
    if (br != null) br.close(); // If readLine() AND close() throw, root cause is LOST!
}

// WITH try-with-resources (clean, leak-proof, preserves root cause!):
try (BufferedReader reader = Files.newBufferedReader(path);
     BufferedWriter writer = Files.newBufferedWriter(out)) {
    writer.write(reader.readLine());
} // Closes writer FIRST, then reader automatically!`,
    rubric: ['AutoCloseable interface', 'LIFO reverse closing order', 'Suppressed exceptions preservation'],
    tags: ['Exceptions', 'TryWithResources', 'Java7'],
  }),
  q({
    questionId: 'CJ-EXC-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'NullPointerException scenario: You invoke a method on an uninitialized object reference. What happens and how do you prevent it?',
    hint: 'Name `NullPointerException` (and Java 14+ Helpful NPE messages!), then show 4 concrete prevention patterns.',
    mentalModel:
      'It throws **`NullPointerException`** (an unchecked `RuntimeException`). On Java 14+, the JVM even prints *which exact variable/call* was `null` (Helpful NPE messages). Rather than wrapping everything in ugly `catch (NullPointerException e)` blocks — which is a major anti-pattern — I prevent NPEs at the source: validate required inputs upfront with `Objects.requireNonNull()`, put constants first (`"PAID".equals(status)`), return **empty collections (`List.of()`) instead of `null`**, use **`Optional`** for genuinely absent return values, and enable **Bean Validation (`@NotNull`)** at REST API boundaries.',
    answerMarkdown: [
      '- **Never catch `NullPointerException` in normal business logic** — fix the root cause instead!',
      '- **Prevention toolkit:** `Objects.requireNonNull()`, constant-first `.equals()`, empty lists over `null`, `Optional` return types, and `@NotNull` / `@NonNull` annotations.',
    ].join('\n'),
    codeSnippet: `// WITHOUT null safety (crashes with NullPointerException):
// if (user.getAddress().getCity().equals("Pune")) { ... }

// WITH clean prevention (constant-first + Optional chain):
boolean inPune = Optional.ofNullable(user)
    .map(User::getAddress)
    .map(Address::getCity)
    .map("Pune"::equalsIgnoreCase) // Constant first avoids NPE even if city is null
    .orElse(false);`,
    rubric: ['Names NullPointerException', 'Rejects catching NPE', 'Gives 3+ concrete prevention techniques'],
    tags: ['Exceptions', 'Scenario', 'NullSafety'],
  }),
  q({
    questionId: 'CJ-EXC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Multiple exceptions scenario: A method may throw `IOException`, `SQLException`, and `NullPointerException`. How do you handle them properly?',
    hint: 'Handle checked I/O & SQL distinctly (or wrap into domain exceptions), and **fix** `NullPointerException` instead of catching it!',
    mentalModel:
      'I’d handle those differently based on *why* each occurs. **`IOException`** and **`SQLException`** are checked external failures I actually anticipate — I’d either handle each in its own `catch` block if recovery differs (for instance, returning a fallback for file errors vs retrying/rolling back on transient SQL errors), or use a Java 7 multi-catch `catch (IOException | SQLException e)` to log and wrap them in a clean domain exception with the original cause attached. By contrast, I would **not** catch **`NullPointerException`** as normal flow — an NPE is almost always a programming bug that I should prevent with null checks or `Objects.requireNonNull()`.',
    answerMarkdown: [
      '- Keep `catch` blocks targeted and log with full context (e.g., `orderId`, **never** swallow with an empty `catch {}`).',
      '- Use **`try-with-resources`** so file and DB handles close cleanly even on error.',
    ].join('\n'),
    codeSnippet: `public Report loadReport(Path path, String id) {
    Objects.requireNonNull(id, "Report id must not be null"); // Prevent NPE upfront!
    try (var reader = Files.newBufferedReader(path);
         var conn = dataSource.getConnection()) {
        return buildReport(reader, conn, id);
    } catch (IOException e) {
        throw new ReportStorageException("Failed reading file: " + path, e);
    } catch (SQLException e) {
        throw new ReportDataException("DB error loading report: " + id, e);
    }
}`,
    rubric: ['Handles IOException & SQLException cleanly with cause chaining', 'Prevents NPE instead of catching it'],
    tags: ['Exceptions', 'Scenario', 'BestPractices'],
  }),
  q({
    questionId: 'CJ-EXC-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Finally return scenario: A `try` block executes `return 1;` and its `finally` block executes `return 2;`. What does the method return, and why?',
    hint: '`finally` runs **before** the method actually returns to its caller!',
    mentalModel:
      'It returns **`2`** — because Java **always** executes the `finally` block *after* evaluating the `try`’s `return 1;` expression and *before* actually handing control back to the caller. Since `finally` itself executes `return 2;`, it **overwrites `1`** (and even worse, if `try` had thrown an exception, `return 2;` in `finally` would **silently swallow the exception completely**!). For that reason, **never put a `return` statement inside `finally`**.',
    answerMarkdown: 'Wait — bonus subtle variation: if `try` returns a primitive `int x = 1; return x;` and `finally` only runs `x = 2;` (no `return` in `finally`), the method still returns **`1`** because the return value was already copied before `finally` ran!',
    codeSnippet: `// ANTI-PATTERN: return inside finally silently overrides try's return (AND swallows exceptions!)
static int demo() {
    try {
        return 1;  // Evaluated first, held pending...
    } finally {
        return 2;  // Runs before exit -> OVERWRITES 1! Method returns 2!
    }
}

// Contrast when finally only mutates a local primitive (NO return in finally):
static int demo2() {
    int x = 1;
    try {
        return x;  // Return value 1 saved before finally runs
    } finally {
        x = 2;     // Mutates local variable only -> method STILL returns 1!
    }
}`,
    options: [
      { id: 'A', text: '1 — try executes return first and skips finally' },
      { id: 'B', text: '2 — finally runs before exit and overrides try’s return value' },
      { id: 'C', text: 'Throws IllegalStateException' },
      { id: 'D', text: 'Compilation error' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers 2', 'Explains finally overrides return AND swallows exceptions'],
    tags: ['Exceptions', 'Scenario', 'Finally', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EXC-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Banking custom exception scenario: A user tries to withdraw more money than their balance. How would you design and throw a meaningful exception?',
    hint: 'Extend `RuntimeException`, include structured context (`accountId`, `requested`, `available`), and map cleanly to HTTP `409`/`422`.',
    mentalModel:
      'I’d create an unchecked domain exception called **`InsufficientBalanceException`** extending `RuntimeException` — because withdrawing beyond the balance violates a business rule and should automatically trigger a Spring `@Transactional` rollback. I’d store useful structured fields like `accountId`, `requestedAmount`, and `availableBalance` (using `BigDecimal`!) so logs stay rich and our `@RestControllerAdvice` can return a clean HTTP `422 Unprocessable Entity` (or `409 Conflict`) JSON body with an error code like `"INSUFFICIENT_BALANCE"`.',
    answerMarkdown: ['Never throw raw `new RuntimeException("not enough money")` — typed domain exceptions let callers and global handlers react accurately.'].join('\n'),
    codeSnippet: `// Typed unchecked domain exception carrying useful debugging context
public class InsufficientBalanceException extends RuntimeException {
    private final String accountId;
    private final BigDecimal requested;
    private final BigDecimal available;

    public InsufficientBalanceException(String accountId, BigDecimal requested, BigDecimal available) {
        super("Account %s has %.2f available, cannot withdraw %.2f"
                .formatted(accountId, available, requested));
        this.accountId = accountId;
        this.requested = requested;
        this.available = available;
    }
    // getters...
}

// Inside @Transactional BankService:
public void withdraw(String accountId, BigDecimal amount) {
    Account acc = accountRepo.findForUpdate(accountId);
    if (acc.getBalance().compareTo(amount) < 0) {
        throw new InsufficientBalanceException(accountId, amount, acc.getBalance()); // rolls back!
    }
    acc.debit(amount);
}`,
    rubric: ['Typed custom exception extending RuntimeException', 'Carries BigDecimal context fields', 'Works cleanly with @Transactional & REST error mapping'],
    tags: ['Exceptions', 'Scenario', 'Finance', 'Spring'],
  }),
  q({
    questionId: 'CJ-EXC-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Exception propagation scenario: Method A calls B, B calls C, and C throws an exception that none of them handle. What happens?',
    hint: 'Trace stack unwinding C → B → A → thread termination / Spring `DispatcherServlet` handler.',
    mentalModel:
      'The JVM unwinds the call stack one frame at a time: `C` terminates immediately (skipping all remaining lines in `C`), propagates to `B` (running `B`’s `finally` blocks if any), pops `B`, propagates to `A`, and pops `A`. In a standalone `main()` program, the exception reaches the thread’s `UncaughtExceptionHandler`, prints the full stack trace to `stderr`, and terminates that thread (stopping the JVM if it was the last non-daemon thread). In a **Spring Boot web app**, it bubbles out of the controller into Spring’s `DispatcherServlet` / **`@RestControllerAdvice`**, which logs it and sends back an HTTP `500` error response **without** crashing the server.',
    answerMarkdown: ['Notice any `finally` blocks or `try-with-resources` closures along the path (`C`, `B`, `A`) **still execute** as each frame unwinds!'].join('\n'),
    codeSnippet: `void methodA() { methodB(); } // Unwound 3rd (finally blocks still run)
void methodB() { methodC(); } // Unwound 2nd
void methodC() {
    throw new IllegalStateException("Boom in C"); // Unwound 1st!
}
// Standalone app: prints stack trace & terminates thread.
// Spring Boot app: caught by @RestControllerAdvice / BasicErrorController -> HTTP 500.`,
    rubric: ['Traces unwinding C -> B -> A', 'Notes finally still runs', 'Contrasts standalone thread exit vs Spring Boot server survival'],
    tags: ['Exceptions', 'Scenario', 'CallStack'],
  }),
  q({
    questionId: 'CJ-EXC-021',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Resource management scenario: Your code opens a file, reads it, and closes it. How do you guarantee the file closes even if reading throws?',
    hint: '`try-with-resources` — contrast with leaking file descriptor when `close()` sits at the bottom of `try`.',
    mentalModel:
      'I’d open the file inside a **`try-with-resources`** block (`try (BufferedReader br = Files.newBufferedReader(path))`). That guarantees `br.close()` executes the instant the block exits — whether reading finishes normally or throws an `IOException` halfway through — and it avoids the manual `finally` boilerplate and root-cause-masking bug.',
    answerMarkdown: ['Always keep `close()` out of the main `try` body — an exception during `readLine()` jumps straight past it and leaks OS file descriptors!'].join('\n'),
    codeSnippet: `// WITHOUT try-with-resources (LEAKS file handle if readLine() throws!):
// BufferedReader br = Files.newBufferedReader(path);
// String line = br.readLine(); // throws -> br.close() NEVER runs!
// br.close();

// WITH try-with-resources (guaranteed close even on exception!):
try (BufferedReader br = Files.newBufferedReader(path)) {
    return br.lines().toList();
}`,
    rubric: ['Uses try-with-resources', 'Contrasts with leaked handle on exception'],
    tags: ['Exceptions', 'Scenario', 'TryWithResources'],
  }),
  q({
    questionId: 'CJ-EXC-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Checked vs unchecked scenario: In a login flow, a user enters an invalid password. Would you throw a checked or unchecked custom exception? Why?',
    hint: 'Usually **unchecked** (`InvalidCredentialsException` extending `RuntimeException`) — explain Spring `@RestControllerAdvice`, clean service signatures, and security (generic message!).',
    mentalModel:
      'I’d make **`InvalidCredentialsException` an unchecked exception** extending `RuntimeException`. In a modern Spring Boot service, callers typically can’t magically "recover" from a wrong password inside intermediate service layers — the right place to handle it is centrally at the API boundary (`@RestControllerAdvice` returning HTTP `401 Unauthorized`). Using an unchecked exception keeps service signatures clean (no noisy `throws` chaining through every layer), plays nicely with lambdas, and works naturally with `@Transactional`. And as a **security bonus**, I’d use the exact same generic error message (`"Invalid email or password"`) for both wrong password and unknown email to prevent user-enumeration attacks!',
    answerMarkdown: [
      '- **Choice:** Unchecked (`extends RuntimeException`) — mapped to HTTP `401` in `@RestControllerAdvice`.',
      '- **Security bonus:** Never tell attackers *"Email exists, password wrong"* vs *"Email not found"*.',
    ].join('\n'),
    codeSnippet: `public class InvalidCredentialsException extends RuntimeException {
    public InvalidCredentialsException() {
        // Generic message prevents user-enumeration attacks
        super("Invalid email or password");
    }
}

// Handled cleanly in one global place:
@ExceptionHandler(InvalidCredentialsException.class)
public ResponseEntity<ErrorDto> handleAuth(InvalidCredentialsException ex) {
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(new ErrorDto("AUTH_FAILED", ex.getMessage()));
}`,
    rubric: ['Chooses unchecked RuntimeException with clear reasoning', 'Bonus: mentions 401 mapping + generic anti-enumeration message'],
    tags: ['Exceptions', 'Scenario', 'Security', 'Spring'],
  }),
  q({
    questionId: 'CJ-EXC-023',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Exception order scenario: You write `catch (Exception e)` followed by `catch (NullPointerException e)`. Will this compile?',
    hint: '`NullPointerException` is a subclass of `Exception`, so the second block is unreachable!',
    mentalModel:
      '**No — it fails to compile!** Because `NullPointerException` inherits from `RuntimeException` which inherits from `Exception`, the first `catch (Exception e)` block already catches every possible `NullPointerException`. Java treats the second `catch` block as unreachable dead code and rejects it at compile time. Always place specific exceptions first and `Exception` last.',
    answerMarkdown: 'Exact `javac` error: `exception NullPointerException has already been caught`.',
    codeSnippet: `// 1. Classic error: catch (Exception) followed by catch (NullPointerException)
//    -> COMPILE ERROR: exception NullPointerException has already been caught!
//
// try { work(); }
// catch (Exception e) { ... }
// catch (NullPointerException e) { ... } // Unreachable!

// 2. Correct order: most specific (child) FIRST -> most general (parent) LAST!
try {
    work();
} catch (NullPointerException e) {
    System.out.println("Specific bug caught first: " + e.getMessage());
} catch (Exception e) {
    System.out.println("Fallback general exception caught last: " + e.getMessage());
}`,
    options: [
      { id: 'A', text: 'Yes — JVM picks the most specific catch at runtime' },
      { id: 'B', text: 'No — fails to compile because NullPointerException has already been caught' },
      { id: 'C', text: 'Yes, with only a compiler warning' },
      { id: 'D', text: 'Throws RuntimeException when loaded' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers No (compile error: already caught)'],
    tags: ['Exceptions', 'Scenario', 'Order'],
  }),
  q({
    questionId: 'CJ-EXC-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Database transaction scenario: An exception occurs midway through a JDBC transaction. How do you handle rollback and guarantee resource cleanup?',
    hint: 'Show `try-with-resources` + explicit `conn.rollback()` on catch (plus mention `@Transactional` in Spring Boot!).',
    mentalModel:
      'In plain JDBC, I turn off auto-commit (`conn.setAutoCommit(false)`), open the `Connection` and `PreparedStatement` inside **`try-with-resources`** so they always close cleanly, call `conn.commit()` only after every statement succeeds, and call **`conn.rollback()` inside the `catch` block** (guarding `rollback()` in case the connection itself already dropped) before rethrowing a domain exception so the caller knows it failed! In Spring Boot, I usually let **`@Transactional`** automate all of that (remembering `rollbackFor = Exception.class` if checked exceptions can happen!).',
    answerMarkdown: [
      '- **Plain JDBC steps:** `setAutoCommit(false)` → run SQL → `commit()` → on failure `rollback()` + rethrow → `try-with-resources` closes statements & returns connection to HikariCP pool.',
      '- **Never swallow the failure after rollback** — callers must know the transaction did not commit!',
    ].join('\n'),
    codeSnippet: `// Plain JDBC atomic transaction with guaranteed cleanup & rollback
try (Connection conn = dataSource.getConnection()) {
    conn.setAutoCommit(false); // Start transaction
    try (PreparedStatement debit = conn.prepareStatement("UPDATE accounts SET balance = balance - ? WHERE id = ?");
         PreparedStatement credit = conn.prepareStatement("UPDATE accounts SET balance = balance + ? WHERE id = ?")) {
        // ... bind parameters & execute both updates ...
        conn.commit(); // Commit ONLY if both statements succeed
    } catch (SQLException e) {
        try {
            conn.rollback(); // Undo partial debit!
        } catch (SQLException rollbackEx) {
            e.addSuppressed(rollbackEx); // Keep original SQL error!
        }
        throw new TransferFailedException("Transfer rolled back", e);
    }
} // Connection automatically closed & returned to pool!`,
    rubric: ['Uses try-with-resources + setAutoCommit(false) + commit/rollback', 'Rethrows/attaches suppressed rollback error', 'Mentions Spring @Transactional'],
    tags: ['Exceptions', 'Scenario', 'JDBC', 'Spring'],
  }),
  q({
    questionId: 'CJ-EXC-025',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'REST API scenario: A requested user doesn’t exist in the DB. How do you handle the exception and return the right HTTP response?',
    hint: 'Throw typed `UserNotFoundException`, catch globally via `@RestControllerAdvice`, return **HTTP `404 Not Found`** with structured JSON body!',
    mentalModel:
      'I keep controllers and services completely free of repetitive `try/catch` blocks. In the service layer, I use `userRepo.findById(id).orElseThrow(() -> new UserNotFoundException(id))` (an unchecked custom exception). Then a single global **`@RestControllerAdvice`** class catches `UserNotFoundException` and maps it to an **HTTP `404 Not Found`** with a consistent JSON error payload (`code`, `message`, `timestamp`, `traceId`) — never exposing raw Java stack traces or internal SQL errors to clients!',
    answerMarkdown: [
      '- **Service:** Throws typed `UserNotFoundException(id)`.',
      '- **Global handler (`@RestControllerAdvice`):** Maps `UserNotFoundException` → `404`, validation errors → `400`, conflicts → `409`, unexpected exceptions → `500` (with generic message while logging full stack trace internally!).',
      '- **Modern Spring 6+ bonus:** Mention **`ProblemDetail`** (RFC 7807 / 9457) built straight into Spring Boot 3+!',
    ].join('\n'),
    codeSnippet: `// Service layer — clean, zero HTTP coupling:
public UserDto getUser(Long id) {
    User user = userRepo.findById(id)
            .orElseThrow(() -> new UserNotFoundException(id));
    return UserDto.from(user);
}

// Global REST exception handler — returns clean RFC 7807 ProblemDetail (Spring Boot 3+):
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(UserNotFoundException.class)
    public ProblemDetail handleNotFound(UserNotFoundException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        pd.setTitle("User Not Found");
        pd.setProperty("errorCode", "USER_NOT_FOUND");
        return pd;
    }
}`,
    rubric: ['Uses typed exception + @RestControllerAdvice', 'Returns HTTP 404 with clean JSON (no stack trace leak)', 'Bonus: mentions ProblemDetail'],
    tags: ['Exceptions', 'Scenario', 'Spring', 'REST'],
  }),
  // 4 Bonus high-signal MCQs
  q({
    questionId: 'CJ-EXC-026',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Multi-catch gotcha: Does `catch (FileNotFoundException | IOException e)` compile in Java 7+?',
    hint: 'Are `FileNotFoundException` and `IOException` unrelated, or is one a subclass of the other?',
    mentalModel:
      '**No — it fails to compile!** Java’s multi-catch syntax (`A | B`) forbids listing exceptions that have a **parent-child relationship**, because `IOException` already covers `FileNotFoundException` (making it redundant). Just write `catch (IOException e)` instead!',
    answerMarkdown: 'Also remember: inside a valid multi-catch like `catch (IOException | SQLException e)`, the variable `e` is **effectively `final`** — you cannot reassign `e = ...`.',
    codeSnippet: `// 1. Invalid multi-catch: parent & child share the same pipe -> COMPILE ERROR!
// try { readFile(); }
// catch (FileNotFoundException | IOException e) {} // Redundant subclass!

// 2. Valid: catch the parent directly if handling is identical
try {
    readFile();
} catch (IOException e) {
    System.out.println("I/O error: " + e.getMessage());
}

// 3. Valid multi-catch: UNRELATED exception types sharing identical handling
try {
    syncData();
} catch (IOException | SQLException e) {
    // Note: 'e' is effectively final inside multi-catch (cannot reassign e = ...)
    System.out.println("Sync failed: " + e.getMessage());
}`,
    options: [
      { id: 'A', text: 'Yes — handles both cleanly' },
      { id: 'B', text: 'No — fails to compile because subclasses cannot share a multi-catch with their parent class' },
      { id: 'C', text: 'Compiles only if IOException comes first' },
      { id: 'D', text: 'Throws AmbiguousCatchException at runtime' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows multi-catch forbids subclass/superclass pairs'],
    tags: ['Exceptions', 'MultiCatch', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EXC-027',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Closing order gotcha: In `try (A a = new A(); B b = new B()) { ... }`, in what order are `close()` methods called?',
    hint: 'Think stack / LIFO — `b` may depend on `a` (like `PreparedStatement` depending on `Connection`)!',
    mentalModel:
      '**`b.close()` runs FIRST, then `a.close()`** (reverse / LIFO order)! That’s crucial because later resources often wrap or depend on earlier ones — closing a `BufferedWriter` must flush data *before* closing the underlying `FileWriter`, and closing a `PreparedStatement` happens *before* closing its `Connection`.',
    answerMarkdown: 'Same LIFO order applies even if `b` throws during `close()` — `a.close()` is still guaranteed to run!',
    codeSnippet: `try (ResourceA a = new ResourceA();
     ResourceB b = new ResourceB(a)) { // b depends on a
    use(b);
}
// Output order:
// 1. b.close()
// 2. a.close()`,
    options: [
      { id: 'A', text: 'a.close() then b.close() (FIFO)' },
      { id: 'B', text: 'b.close() then a.close() (reverse / LIFO order)' },
      { id: 'C', text: 'Arbitrary / parallel order' },
      { id: 'D', text: 'Only b.close() runs' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows try-with-resources closes in reverse (LIFO) order'],
    tags: ['Exceptions', 'TryWithResources', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EXC-028',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Suppressed exception gotcha: In `try-with-resources`, the `try` body throws `IOException("read failed")` AND `close()` throws `IllegalStateException("close failed")`. Which exception escapes to the `catch` block?',
    hint: '`try-with-resources` never lets a cleanup error hide the real failure!',
    mentalModel:
      '**`IOException("read failed")` escapes** as the primary exception, and `IllegalStateException("close failed")` is attached right inside it via **`e.getSuppressed()`**! That’s the exact opposite of a naive `try/finally` block, where the `close()` error would wipe out the real `IOException`.',
    answerMarkdown: 'So you get **both** exceptions preserved for full root-cause debugging.',
    codeSnippet: `try (BrokenCloseable r = new BrokenCloseable()) {
    throw new IOException("read failed");
} catch (IOException e) {
    System.out.println(e.getMessage());                 // "read failed"
    System.out.println(e.getSuppressed()[0].getMessage()); // "close failed"
}`,
    options: [
      { id: 'A', text: 'IllegalStateException("close failed") replaces IOException' },
      { id: 'B', text: 'IOException("read failed") escapes, with close failure attached in getSuppressed()' },
      { id: 'C', text: 'Both throw separately' },
      { id: 'D', text: 'The close exception is silently dropped with no record' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows primary try exception wins & close exception goes to getSuppressed()'],
    tags: ['Exceptions', 'TryWithResources', 'Gotcha'],
  }),
  q({
    questionId: 'CJ-EXC-029',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Best-practice gotcha: Why is `throw new ServiceException(e.getMessage());` worse than `throw new ServiceException("Order failed", e);`?',
    hint: 'Think about what happens to the **original stack trace** and root cause!',
    mentalModel:
      'Passing only `e.getMessage()` **destroys the original exception type and entire root-cause stack trace**! When a production alert fires at 2 AM, all you see is a vague message with no idea which exact line or SQL constraint actually threw. Always pass **`e` as the cause** (`super(message, cause)`) so the complete `"Caused by: ..."` chain stays intact!',
    answerMarkdown: 'Also avoid *log-and-rethrow* at every single layer — log once where the exception is actually handled (e.g., `@RestControllerAdvice`).',
    codeSnippet: `// WITHOUT cause chaining (destroys stack trace!):
// catch (SQLException e) { throw new ServiceException(e.getMessage()); }

// WITH cause chaining (preserves full "Caused by:" trace!):
catch (SQLException e) {
    throw new ServiceException("Failed saving order " + orderId, e);
}`,
    options: [
      { id: 'A', text: 'It causes a memory leak' },
      { id: 'B', text: 'It loses the original exception type and root-cause stack trace' },
      { id: 'C', text: 'It fails to compile for checked exceptions' },
      { id: 'D', text: 'There is no difference' },
    ],
    correctAnswers: ['B'],
    rubric: ['Always preserves original Throwable cause for debugging'],
    tags: ['Exceptions', 'BestPractices', 'Logging'],
  }),
];
