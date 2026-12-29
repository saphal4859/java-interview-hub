import type { Question } from '../types.js';

const TS = '2026-12-29T06:45:00.000Z';
const BATCH = 'CJ-CVU-19';
const CONCEPT = 'core-java.java-fundamentals.checked-vs-unchecked-exceptions';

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
    tags: ['Exceptions', 'Checked vs Unchecked'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CHECKED_UNCHECKED_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-CVU-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are checked and unchecked exceptions in Java? Explain with examples.',
    hint: 'Anchor your answer on the `Throwable` hierarchy: `Exception` (checked) vs `RuntimeException` & `Error` (unchecked).',
    mentalModel:
      'If an interviewer asks me this, I start straight with the **compiler rule**: in Java, **checked exceptions** are exceptions that the compiler *forces* you to acknowledge — either by catching them with `try-catch` or declaring them in the method signature with `throws`. They represent **external, recoverable conditions** outside your code’s control, like a missing file (`IOException`), a broken DB query (`SQLException`), or a missing class (`ClassNotFoundException`). **Unchecked exceptions** (`RuntimeException` subclasses and `Error`s) are *not* enforced by the compiler — they usually represent **programming bugs, bad inputs, or violated invariants**, like dereferencing `null` (`NullPointerException`), dividing by zero (`ArithmeticException`), or passing a bad index (`ArrayIndexOutOfBoundsException`). Because you shouldn’t have to wrap every line of Java in a `try-catch` just to read an array element, the compiler leaves unchecked exceptions optional.',
    answerMarkdown: [
      '**Checked exceptions (`Exception`, excluding `RuntimeException`):**',
      '- Verified at **compile time** (`try-catch` or `throws` is mandatory).',
      '- Represent **recoverable external conditions**: `IOException`, `FileNotFoundException`, `SQLException`, `InterruptedException`.',
      '',
      '**Unchecked exceptions (`RuntimeException` + `Error`):**',
      '- **Not** checked at compile time; appear at **runtime**.',
      '- `RuntimeException` = **bugs / invalid arguments**: `NullPointerException`, `IllegalArgumentException`, `ArithmeticException`, `ArrayIndexOutOfBoundsException`.',
      '- `Error` = **serious JVM failures** (don’t catch): `OutOfMemoryError`, `StackOverflowError`.',
    ].join('\n'),
    codeSnippet: `// CHECKED exception: compiler FORCES 'throws IOException' or try-catch!
String readConfig() throws IOException {
    try (FileReader reader = new FileReader("app.properties")) {
        int ch = reader.read(); // May fail due to missing file / disk error
        return ch == -1 ? "" : String.valueOf((char) ch);
    }
}

// UNCHECKED exception: compiler does NOT force handling
int divide(int a, int b) {
    if (b == 0) {
        throw new IllegalArgumentException("Divisor cannot be zero"); // RuntimeException
    }
    return a / b; // Without guard, throws ArithmeticException at runtime
}`,
    followUps: [
      {
        q: 'In Spring Boot, is there a major behavioral difference between checked and unchecked exceptions inside `@Transactional`?',
        a: 'Yes! By default, Spring’s `@Transactional` rolls back **only** on `RuntimeException` and `Error` — NOT on checked exceptions. Always use `@Transactional(rollbackFor = Exception.class)` if you throw checked exceptions.',
      },
    ],
    rubric: ['Explains compile-time vs runtime enforcement', 'Gives accurate examples of both', 'Places Error correctly under unchecked'],
    tags: ['Exceptions', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-CVU-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between checked and unchecked exceptions?',
    hint: 'Compare base class, compiler check, recovery intent, lambda ergonomics, and Spring `@Transactional` rollback.',
    mentalModel:
      'I like to contrast them across five crisp dimensions so the interviewer immediately sees both core Java and real Spring experience. **Inheritance:** checked extends `Exception` directly; unchecked extends `RuntimeException` (or `Error`). **Compile-time check:** checked must be handled or declared; unchecked is optional. **Intent:** checked signals “the outside world can fail here — plan a recovery”; unchecked signals “a bug or invalid contract happened — fix it or let the global handler translate it.” **Java 8 Streams & lambdas:** checked exceptions are painful because `Function`, `Predicate`, and `Consumer` don’t declare `throws`. **Spring `@Transactional`:** rollback fires automatically for unchecked exceptions, **not** checked ones unless you configure `rollbackFor`.',
    answerMarkdown: [
      '| Dimension | Checked Exception | Unchecked Exception |',
      '| :--- | :--- | :--- |',
      '| **Superclass** | `Exception` (not `RuntimeException`) | `RuntimeException` (or `Error`) |',
      '| **Checked when?** | **Compile time** | **Runtime** |',
      '| **`try-catch` / `throws`?** | **Mandatory** | Optional |',
      '| **Typical cause** | External I/O, DB, network, thread interrupts | Logic bugs, invalid inputs, violated invariants |',
      '| **Examples** | `IOException`, `SQLException`, `TimeoutException` | `NullPointerException`, `IllegalArgumentException`, `IndexOutOfBoundsException` |',
      '| **Streams / Lambdas** | Awkward (needs wrapper) | **Works seamlessly** |',
      '| **Spring `@Transactional` default** | **Commits** (does NOT roll back!) | **Rolls back automatically** |',
    ].join('\n'),
    codeSnippet: `// Checked exceptions break clean Java Stream pipelines:
// WITHOUT unchecked wrapper — compile error on unhandled IOException:
// List<String> lines = paths.stream().map(Files::readString).toList();

// WITH unchecked wrapper (UncheckedIOException wraps IOException):
List<String> contents = paths.stream().map(path -> {
    try {
        return Files.readString(path);
    } catch (IOException e) {
        throw new UncheckedIOException("Failed to read " + path, e); // Now unchecked!
    }
}).toList();`,
    rubric: ['Contrasts inheritance, compile check, intent, and examples', 'Mentions Streams/lambdas or Spring @Transactional bonus'],
    tags: ['Exceptions', 'Comparison'],
  }),
  q({
    questionId: 'CJ-CVU-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Exception` and `RuntimeException`?',
    hint: '`RuntimeException` *is* a subclass of `Exception` — that single `extends` link creates the checked/unchecked split.',
    mentalModel:
      'The most common mistake is saying `Exception` and `RuntimeException` are siblings — they’re not! **`RuntimeException` extends `Exception`**, which means every `RuntimeException` *is* an `Exception` at runtime, but Java’s compiler treats them differently. `Exception` (and any subclass that does **not** inherit from `RuntimeException`) is **checked**, so the compiler enforces `try-catch` or `throws`. `RuntimeException` (and its subclasses) carves out the **unchecked** branch for failures that could happen anywhere in code or represent programming mistakes.',
    answerMarkdown: [
      '- **Hierarchy:** `Throwable` → `Exception` → **`RuntimeException`**.',
      '- Any class extending **`Exception`** directly (e.g., `IOException`, `PaymentTimeoutException`) is **checked**.',
      '- Any class extending **`RuntimeException`** (e.g., `NullPointerException`, `OrderNotFoundException`) is **unchecked**.',
      '- **Catch trap:** `catch (Exception e)` catches **both** checked *and* unchecked exceptions — which is why catching broad `Exception` can accidentally swallow bugs like `NullPointerException`!',
    ].join('\n'),
    codeSnippet: `// Custom CHECKED: extends Exception directly
class InvalidInvoiceFileException extends Exception {
    public InvalidInvoiceFileException(String msg) { super(msg); }
}

// Custom UNCHECKED: extends RuntimeException (which extends Exception!)
class InvoiceNotFoundException extends RuntimeException {
    public InvoiceNotFoundException(String msg) { super(msg); }
}

// Proof of IS-A relationship:
Exception ex = new InvoiceNotFoundException("INV-404"); // Compiles!
System.out.println(ex instanceof Exception);        // true
System.out.println(ex instanceof RuntimeException); // true`,
    rubric: ['Clarifies RuntimeException extends Exception', 'Explains catch (Exception) catches both'],
    tags: ['Exceptions', 'Hierarchy'],
  }),
  q({
    questionId: 'CJ-CVU-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why are checked exceptions checked at compile time, whereas unchecked exceptions occur at runtime?',
    hint: 'Think about **external predictability vs ubiquitous programming errors** — what would Java code look like if `NullPointerException` were checked?',
    mentalModel:
      'I always answer this from Java’s **language-design trade-off** perspective. Both checked and unchecked exceptions are actually *thrown* at runtime — the difference is whether the **compiler forces you to acknowledge them**. James Gosling’s team designed checked exceptions for **anticipated, external failures** where a sensible caller can actually recover: if you open a file that might be missing or call a flaky network socket, forcing `try-catch`/`throws` makes that failure part of the method’s **public contract** so you don’t forget it. On the other hand, `NullPointerException`, `ArithmeticException`, or `ArrayIndexOutOfBoundsException` can technically happen on *almost every line* of code. If the compiler forced `try-catch` on every dot operator and array lookup, Java would be completely unreadable — and developers would just write empty `catch` blocks everywhere. So those stay unchecked and surface at runtime so you fix the root bug.',
    answerMarkdown: [
      '- **Note:** *Both* exception types are **thrown at runtime**; only the *compiler’s enforcement check* happens at compile time.',
      '- **Why checked exists:** External resources (files, sockets, databases) are **inherently unreliable** even when your code is bug-free. Putting `throws IOException` on the signature forces callers to plan for failure (retry, fallback, alert).',
      '- **Why unchecked skips compile checks:** Dereferencing objects (`.`), indexing arrays (`[i]`), and arithmetic (`/`) happen everywhere. Enforcing `try-catch` on them would drown business logic in boilerplate and encourage swallowed exceptions.',
    ].join('\n'),
    codeSnippet: `// IMAGINE if NullPointerException & IndexOutOfBoundsException were checked:
// String getFirstUpper(List<String> names) throws NullPointerException, IndexOutOfBoundsException {
//     return names.get(0).toUpperCase(); // Unusable noise on every method!
// }

// ACTUAL Java design:
// Contract checks are clean preconditions (unchecked);
// external I/O failure stays explicit in the signature (checked).
String readHeader(Path file) throws IOException {
    if (file == null) {
        throw new IllegalArgumentException("file must not be null"); // Unchecked contract bug
    }
    return Files.lines(file).findFirst().orElse(""); // Checked external I/O failure
}`,
    rubric: ['Clarifies both throw at runtime', 'Explains external contract vs ubiquitous bug noise'],
    tags: ['Exceptions', 'Design'],
  }),
  q({
    questionId: 'CJ-CVU-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we handle checked exceptions using `try-catch`? Is it mandatory?',
    hint: 'You MUST satisfy the compiler — either `try-catch` OR `throws` (except in `main`, where `throws` passes it to the JVM).',
    mentalModel:
      'Yes, you can definitely handle checked exceptions with `try-catch` — **and satisfying the compiler is mandatory**, though `try-catch` itself is only *one* of your two options. Either you **handle it right here** using `try-catch`, or you **declare it and pass responsibility up** to the caller using `throws` on the method signature. If you do neither, your code simply won’t compile. One subtle nuance interviewers love: if you call a method declaring `throws IOException`, you can also catch it and **rethrow it wrapped** inside an unchecked exception (like `UncheckedIOException`) if you’re inside a lambda or Spring service boundary.',
    answerMarkdown: [
      '- **Handling option 1 (`try-catch`):** Handle, recover, retry, log, or wrap-and-rethrow immediately.',
      '- **Handling option 2 (`throws`):** Propagate the obligation up to the caller.',
      '- **Mandatory rule:** You **must** do at least one of the two, or compilation fails with `unreported exception ...; must be caught or declared to be thrown`.',
    ].join('\n'),
    codeSnippet: `// Option 1: Handle locally with try-catch
public String loadConfigSafe(Path path) {
    try {
        return Files.readString(path);
    } catch (IOException e) {
        return "default-config"; // Graceful fallback
    }
}

// Option 2: Declare with throws (caller must handle or propagate)
public String loadConfigStrict(Path path) throws IOException {
    return Files.readString(path); // Valid — caller now owns the failure
}

// Option 3: Wrap & rethrow as unchecked (great for lambdas/service boundaries)
public String loadConfigOrFailFast(Path path) {
    try {
        return Files.readString(path);
    } catch (IOException e) {
        throw new UncheckedIOException("Cannot load " + path, e);
    }
}`,
    rubric: ['Distinguishes handle (try-catch) vs declare (throws)', 'States one of the two is compile-mandatory'],
    tags: ['Exceptions', 'TryCatch'],
  }),
  q({
    questionId: 'CJ-CVU-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can we handle unchecked exceptions using `try-catch`? Is it mandatory?',
    hint: 'Yes you *can*, no it’s *not* mandatory — and explain why you usually **prevent** NPE/bounds bugs rather than catching them.',
    mentalModel:
      'Yes, you *can* catch unchecked exceptions with `try-catch`, and Java even lets you list them in `throws` as documentation — **but neither is mandatory**. In day-to-day production code, however, I distinguish between two cases. For **preventable bugs** like `NullPointerException` or `ArrayIndexOutOfBoundsException`, catching them is a code smell — you should guard with `if` checks or `Objects.requireNonNull` so they never happen. For **recoverable parse/boundary errors** (like `NumberFormatException` on user input) or a **centralized boundary** (like Spring’s `@RestControllerAdvice` catching `OrderNotFoundException` to return HTTP `404`), catching unchecked exceptions is completely clean and idiomatic.',
    answerMarkdown: [
      '- **Allowed?** Yes (`try-catch` and `throws` are both legal syntax).',
      '- **Mandatory?** **No** — the compiler never forces you to catch or declare `RuntimeException`.',
      '- **Good use cases to catch:** `NumberFormatException` on untrusted text, global handlers (`@RestControllerAdvice`), translating domain errors to HTTP status codes.',
      '- **Bad use cases to catch:** Wrapping logic in `catch (NullPointerException e)` instead of fixing the missing null check.',
    ].join('\n'),
    codeSnippet: `// WITHOUT proper guard — catching a bug (anti-pattern!):
int parseAgeBad(String raw) {
    try {
        return Integer.parseInt(raw.trim());
    } catch (NullPointerException e) { // Don't hide bugs with catch!
        return 0;
    }
}

// WITH proper boundary handling — prevent NPE, catch true input format errors:
int parseAgeGood(String raw) {
    if (raw == null || raw.isBlank()) {
        return 0; // Prevent NPE explicitly
    }
    try {
        return Integer.parseInt(raw.trim()); // Unchecked, but valid user-input error
    } catch (NumberFormatException e) {
        throw new IllegalArgumentException("Age must be a whole number: " + raw, e);
    }
}`,
    rubric: ['Allowed but not mandatory', 'Contrasts preventing bugs vs catching boundary exceptions'],
    tags: ['Exceptions', 'TryCatch'],
  }),
  q({
    questionId: 'CJ-CVU-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you create a custom checked exception and a custom unchecked exception in Java?',
    hint: 'Extend `Exception` for checked; extend `RuntimeException` for unchecked. Include message + cause constructors!',
    mentalModel:
      'Creating a custom exception in Java literally comes down to **one superclass choice**. To make it **checked**, extend `Exception`. To make it **unchecked**, extend `RuntimeException`. I always mention adding at least two constructors — `(String message)` and `(String message, Throwable cause)` — so callers never lose the original root-cause stack trace when wrapping a low-level exception. In real Spring Boot apps, I also attach helpful domain fields like an `errorCode` or `orderId` so logs and `@RestControllerAdvice` responses are immediately actionable.',
    answerMarkdown: [
      '- **Custom Checked:** `public class PaymentGatewayException extends Exception` (callers *must* `try-catch` or `throws`).',
      '- **Custom Unchecked:** `public class InsufficientFundsException extends RuntimeException` (no compile-time boilerplate; rolls back `@Transactional` automatically).',
      '- **Best practice:** Provide both `(String message)` and `(String message, Throwable cause)` constructors, plus optional domain context (`errorCode`, entity ID).',
    ].join('\n'),
    codeSnippet: `// 1. Custom CHECKED exception — extends Exception
public class PaymentGatewayException extends Exception {
    private final String provider;

    public PaymentGatewayException(String provider, String message) {
        super(message);
        this.provider = provider;
    }

    public PaymentGatewayException(String provider, String message, Throwable cause) {
        super(message, cause); // Preserves original root stack trace!
        this.provider = provider;
    }

    public String getProvider() { return provider; }
}

// 2. Custom UNCHECKED exception — extends RuntimeException
public class InsufficientFundsException extends RuntimeException {
    private final String errorCode = "INSUFFICIENT_FUNDS";

    public InsufficientFundsException(String message) {
        super(message);
    }

    public InsufficientFundsException(String message, Throwable cause) {
        super(message, cause);
    }

    public String getErrorCode() { return errorCode; }
}`,
    rubric: ['Extends Exception vs RuntimeException', 'Includes (String, Throwable) cause-chaining constructor'],
    tags: ['Exceptions', 'CustomExceptions'],
  }),
  q({
    questionId: 'CJ-CVU-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When should you use a checked exception versus an unchecked exception while developing an application?',
    hint: 'Apply Joshua Bloch’s *Effective Java* rule: can the caller **reasonably recover** right there? If yes → checked; otherwise → unchecked.',
    mentalModel:
      'I follow the classic *Effective Java* decision rule — and then layer in modern Spring Boot pragmatism. Ask one question: **“Can the immediate caller reasonably recover from this failure right where it calls me?”** If *yes* — for example, a retryable external payment timeout or a missing optional config file where the caller can fall back to a secondary provider or default file — a **checked** exception makes that recovery path impossible to forget. If *no* — like a bad API request payload, an entity not found, violated business rules, or a broken database connection that just needs to bubble up to a global error handler, log, roll back the transaction, and return HTTP `4xx`/`5xx` — use an **unchecked** exception. That’s why Spring itself wraps checked `SQLException` inside unchecked `DataAccessException`!',
    answerMarkdown: [
      '**Use CHECKED when:**',
      '- The failure is **external and recoverable** by the immediate caller (e.g., retry with backoff, fall back to cached value, prompt user for another file path).',
      '- You want the compiler to enforce handling as part of a low-level library/client contract.',
      '',
      '**Use UNCHECKED when:**',
      '- The caller **cannot reasonably fix it locally** (invalid client input, missing DB record, database outage, violated invariant).',
      '- You are writing **Spring Boot service/controller layers** (works cleanly with `@Transactional` rollback, Java Streams/lambdas, and `@RestControllerAdvice`).',
    ].join('\n'),
    codeSnippet: `// CHECKED fits a low-level client where caller can try a fallback provider:
ChargeReceipt chargePrimary(Card card) throws GatewayTimeoutException {
    return stripeClient.charge(card);
}

// Caller actively recovers using the checked contract:
ChargeReceipt chargeWithFallback(Card card) {
    try {
        return chargePrimary(card);
    } catch (GatewayTimeoutException e) {
        return adyenClient.charge(card); // Meaningful local recovery!
    }
}

// UNCHECKED fits Spring Boot domain/API errors that bubble to @RestControllerAdvice:
Order getOrder(String id) {
    return orderRepo.findById(id)
        .orElseThrow(() -> new OrderNotFoundException("Order not found: " + id));
}`,
    rubric: ['Applies recoverability rule (Effective Java)', 'Connects to Spring DataAccessException / @Transactional / REST'],
    tags: ['Exceptions', 'BestPractices'],
  }),
  q({
    questionId: 'CJ-CVU-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'File handling scenario: You are reading a file using `FileReader`. The file may not exist. Which exception can occur? Is it checked or unchecked? How would you handle it?',
    hint: '`FileNotFoundException` (subclass of `IOException`) — **checked**. Use `try-with-resources` so the reader always closes!',
    mentalModel:
      '`new FileReader(path)` throws **`FileNotFoundException`**, which is a subclass of `IOException` — so it is a **checked exception**. The compiler refuses to compile unless I either handle it with `try-catch` or declare `throws`. In production Java, I always pair it with **try-with-resources** (catching `FileNotFoundException` specifically *before* the broader `IOException`!) so I can give a clear “file not found” message or fallback while still handling general read errors and guaranteeing the file handle is closed automatically.',
    answerMarkdown: [
      '- **Exception:** `FileNotFoundException` (extends `IOException` → **checked**).',
      '- **Handling best practice:** Use **`try-with-resources`** so `reader.close()` always runs even if reading fails midway.',
      '- **Catch ordering:** Catch the specific `FileNotFoundException` **before** the broader `IOException`, or compilation fails with unreachable catch block.',
    ].join('\n'),
    codeSnippet: `import java.io.BufferedReader;
import java.io.FileNotFoundException;
import java.io.FileReader;
import java.io.IOException;

public String readFirstLine(String filePath) {
    // WITHOUT try-with-resources, a read error can leak the open OS file handle.
    // WITH try-with-resources, BufferedReader & FileReader close automatically:
    try (BufferedReader br = new BufferedReader(new FileReader(filePath))) {
        return br.readLine();
    } catch (FileNotFoundException e) {
        // Specific CHECKED subclass first — missing file or permission issue
        System.err.println("Config file missing: " + filePath);
        return ""; // Sensible fallback (or throw domain exception)
    } catch (IOException e) {
        // Broader CHECKED parent — read failure or close failure
        throw new UncheckedIOException("Failed reading file: " + filePath, e);
    }
}`,
    rubric: ['Identifies FileNotFoundException (subclass of IOException)', 'Marks it checked', 'Uses try-with-resources with proper catch order'],
    tags: ['Exceptions', 'Scenario', 'IO'],
  }),
  q({
    questionId: 'CJ-CVU-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'NullPointerException scenario: You call a method on an object reference that contains `null`. Which exception occurs? Is it checked or unchecked? Why doesn’t the compiler force you to handle it?',
    hint: '`NullPointerException` (`RuntimeException` → unchecked). Imagine wrapping *every* `.` call in `try-catch`!',
    mentalModel:
      'Calling a method on a `null` reference throws **`NullPointerException` (NPE)**, which extends `RuntimeException` and is therefore **unchecked**. The compiler doesn’t force you to handle it because virtually every object dereference in Java (`user.getAddress().getCity()`) could theoretically be `null` — making it checked would turn every method into unreadable `try-catch` soup. Instead, modern Java encourages **preventing** NPEs proactively using `Objects.requireNonNull(...)`, explicit null checks, `Optional<T>` for return values that may legitimately be absent, and Bean Validation (`@NotNull`) on API inputs.',
    answerMarkdown: [
      '- **Exception:** `NullPointerException` (extends `RuntimeException` → **unchecked**).',
      '- **Why not compiler-enforced?** Object references are dereferenced on almost every line; forcing `try-catch` would destroy readability and encourage empty catch blocks.',
      '- **Java 14+ bonus:** Helpful NPEs tell you *exactly* which variable was `null` (`Cannot invoke "Address.getCity()" because the return value of "User.getAddress()" is null`).',
    ].join('\n'),
    codeSnippet: `// WITHOUT guard — throws NullPointerException at runtime:
String getCityUnsafe(User user) {
    return user.getAddress().getCity().toUpperCase(); // Crashes if user/address/city is null
}

// WITH defensive null handling (Optional) — no try-catch needed:
String getCitySafe(User user) {
    return Optional.ofNullable(user)
        .map(User::getAddress)
        .map(Address::getCity)
        .map(String::toUpperCase)
        .orElse("UNKNOWN");
}`,
    rubric: ['Identifies NullPointerException as unchecked', 'Explains readability rationale', 'Shows prevention instead of try-catch'],
    tags: ['Exceptions', 'Scenario', 'NPE'],
  }),
  q({
    questionId: 'CJ-CVU-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Banking application scenario: A user tries to withdraw more money than their available account balance. Would you create a custom checked or unchecked exception for this situation? Why?',
    hint: 'Compare both sides thoughtfully — **unchecked** for modern Spring Boot (`@Transactional` + HTTP `422`/`400`), and mention when a team chooses checked.',
    mentalModel:
      'I’d give a balanced, senior-sounding answer instead of a dogmatically one-sided one. In a **modern Spring Boot microservice**, I prefer a custom **unchecked** exception — `InsufficientFundsException extends RuntimeException` — for three concrete reasons: **(1)** Spring’s `@Transactional` automatically **rolls back** the withdrawal/ledger changes on `RuntimeException`, whereas a checked exception would *commit* partial writes unless you remember `rollbackFor`; **(2)** service methods and lambdas stay clean without `throws` leaking across every layer; and **(3)** `@RestControllerAdvice` cleanly maps it to HTTP `422 Unprocessable Entity` (or `409 Conflict`) with a structured error code. That said, I’d also acknowledge that in a pure **core-banking SDK** where a direct caller *must* handle overdraft protection (e.g., pulling from a linked savings account), a **checked** exception is a valid design choice to force explicit handling.',
    answerMarkdown: [
      '**Recommended in Spring Boot / REST APIs: Custom Unchecked (`extends RuntimeException`)**',
      '1. **`@Transactional` safety:** Auto-rolls back ledger/balance updates on failure (no risk of forgetting `rollbackFor`).',
      '2. **Clean API layers:** Controller/service signatures stay uncluttered; `@RestControllerAdvice` converts it to HTTP `422`/`409`.',
      '3. **Stream/lambda friendly:** Works inside functional pipelines without try-catch wrappers.',
      '',
      '**When checked could make sense:** In a low-level banking domain library where the caller is *expected* to trigger an immediate fallback (e.g., overdraft sweep from savings account).',
    ].join('\n'),
    codeSnippet: `// Custom UNCHECKED domain exception with useful banking context
public class InsufficientFundsException extends RuntimeException {
    private final String accountId;
    private final BigDecimal balance;
    private final BigDecimal requested;

    public InsufficientFundsException(String accountId, BigDecimal balance, BigDecimal requested) {
        super("Account " + accountId + " has " + balance + ", cannot withdraw " + requested);
        this.accountId = accountId;
        this.balance = balance;
        this.requested = requested;
    }
}

@Transactional // Auto-rolls back because InsufficientFundsException is unchecked!
public void withdraw(String accountId, BigDecimal amount) {
    Account acc = accountRepo.findForUpdate(accountId);
    if (acc.getBalance().compareTo(amount) < 0) {
        throw new InsufficientFundsException(accountId, acc.getBalance(), amount);
    }
    acc.debit(amount);
}`,
    rubric: ['Justifies unchecked for Spring @Transactional + REST', 'Acknowledges checked alternative for mandatory caller recovery'],
    tags: ['Exceptions', 'Scenario', 'Spring'],
  }),
  q({
    questionId: 'CJ-CVU-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Database connection scenario: Your application connects to a database, but the database server is unavailable. Which type of exception would you expect? How would you handle it?',
    hint: 'Raw JDBC throws **checked** `SQLException`; Spring translates it into **unchecked** `DataAccessException` / `CannotGetJdbcConnectionException`.',
    mentalModel:
      'The answer depends on whether you’re using **raw JDBC** or **Spring Data / Spring JDBC** — and pointing out both makes you stand out immediately! With **raw JDBC**, you get a **checked `SQLException`** (or its subclass `SQLTransientConnectionException` / `SQLNonTransientConnectionException`). With **Spring Framework / Spring Boot**, Spring’s exception translator catches that checked `SQLException` and wraps it into an **unchecked `DataAccessException`** hierarchy — specifically `CannotGetJdbcConnectionException` or `DataAccessResourceFailureException` — so your repository layer isn’t littered with vendor-specific checked exceptions. How to handle it? Don’t pretend the write succeeded! Use **connection pool timeouts** (HikariCP), **retry with exponential backoff** for transient network blips (if idempotent), a **circuit breaker** (Resilience4j) to fail fast instead of piling up threads, **structured logging + alerting**, and return HTTP **`503 Service Unavailable`** with a clean message (never leak SQL stack traces to clients).',
    answerMarkdown: [
      '- **Raw JDBC:** Checked **`SQLException`** (often `SQLTransientConnectionException`).',
      '- **Spring Boot / JPA / JDBC:** Translated into **unchecked `DataAccessException`** (e.g., `CannotGetJdbcConnectionException`, `DataAccessResourceFailureException`).',
      '- **How to handle in production:**',
      '  1. Fail fast via HikariCP `connection-timeout`.',
      '  2. Retry with backoff for brief transient outages; add a circuit breaker for sustained downtime.',
      '  3. Log full error + alert ops, **never** expose DB host/credentials/stack trace to API callers.',
      '  4. Return HTTP **`503 Service Unavailable`** (with `Retry-After` if applicable).',
    ].join('\n'),
    codeSnippet: `// Global handler mapping Spring's unchecked DB outage exception to HTTP 503
@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(DataAccessResourceFailureException.class)
    public ResponseEntity<ErrorResponse> handleDbDown(DataAccessResourceFailureException ex) {
        log.error("Database unavailable", ex); // Full trace in logs for ops/alerts
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
            .body(new ErrorResponse("SERVICE_UNAVAILABLE", "Database temporarily unavailable. Please retry."));
    }
}`,
    rubric: ['Names both raw JDBC SQLException (checked) and Spring DataAccessException (unchecked)', 'Covers retry/circuit breaker + HTTP 503 + no leaked details'],
    tags: ['Exceptions', 'Scenario', 'Database', 'Spring'],
  }),
  q({
    questionId: 'CJ-CVU-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Array scenario: You try to access an array element using an index that doesn’t exist. Which exception occurs? Is it checked or unchecked? How can you prevent it?',
    hint: '`ArrayIndexOutOfBoundsException` (unchecked). Always guard `0 <= index && index < arr.length`, or prefer enhanced `for-each`!',
    mentalModel:
      'Accessing an invalid array index (negative or `>= array.length`) throws **`ArrayIndexOutOfBoundsException`**, which is a subclass of `IndexOutOfBoundsException` → `RuntimeException`, so it’s **unchecked**. Because it’s a pure programming/bounds bug, you should **prevent** it rather than wrapping array lookups in `try-catch`: iterate with an enhanced **`for-each` loop** when you don’t need the index, use `i < arr.length` (never `<=`), and validate external index arguments explicitly before indexing.',
    answerMarkdown: [
      '- **Exception:** `ArrayIndexOutOfBoundsException` (extends `IndexOutOfBoundsException` → `RuntimeException` → **unchecked**).',
      '- **Note for Lists:** `ArrayList.get(i)` throws `IndexOutOfBoundsException` (same parent family).',
      '- **Prevention:**',
      '  - Check `index >= 0 && index < arr.length` before accessing user-supplied indices.',
      '  - Use `< arr.length` (avoid off-by-one `<=`).',
      '  - Prefer enhanced `for (T item : arr)` loops when index isn’t needed.',
    ].join('\n'),
    codeSnippet: `int[] prices = {100, 250, 400}; // Valid indices: 0, 1, 2 (length = 3)

// WITHOUT bounds check — throws ArrayIndexOutOfBoundsException: Index 3 out of bounds
// int bad = prices[3];

// WITH explicit validation (great for external/user-supplied index):
public int getPriceAt(int[] prices, int index) {
    if (prices == null || index < 0 || index >= prices.length) {
        throw new IllegalArgumentException("Invalid index: " + index);
    }
    return prices[index];
}

// WITH enhanced for-each — impossible to go out of bounds:
int total = 0;
for (int price : prices) {
    total += price;
}`,
    rubric: ['Names ArrayIndexOutOfBoundsException as unchecked', 'Shows bounds check and enhanced for-each prevention'],
    tags: ['Exceptions', 'Scenario', 'Arrays'],
  }),
  q({
    questionId: 'CJ-CVU-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'API development scenario: Your REST API receives invalid input from a client, such as a negative product quantity. Would you use a checked exception or an unchecked exception? Explain your decision.',
    hint: '**Unchecked** (or even better: Jakarta Bean Validation `@Positive` / `@Min(1)` throwing `MethodArgumentNotValidException` → HTTP `400`).',
    mentalModel:
      'Definitely an **unchecked** exception — and in a Spring Boot REST API, I’d actually start even earlier with **declarative Bean Validation** (`@Positive` or `@Min(1)` on the request DTO with `@Valid`). When a client sends `quantity = -5`, there’s no “recovery” inside the server code; it’s an invalid client request that should immediately return **`400 Bad Request`** with clear field-level validation feedback. Making invalid input a checked exception would force every service method and controller to declare `throws InvalidQuantityException` for zero benefit. For cross-field business rules that annotations can’t express, I throw a custom unchecked exception (or `IllegalArgumentException`) and translate it centrally in `@RestControllerAdvice`.',
    answerMarkdown: [
      '- **Choice:** **Unchecked exception** (never checked for invalid API input).',
      '- **Best practice in Spring Boot:**',
      '  1. Validate DTO edge input declaratively with `@Valid` + `@Min(1)` / `@Positive` (raises unchecked-style validation error `MethodArgumentNotValidException`, mapped to HTTP `400`).',
      '  2. For deeper domain invariants, throw a custom unchecked exception (e.g., `InvalidOrderQuantityException extends RuntimeException`) and map it in `@RestControllerAdvice` → HTTP **`400 Bad Request`**.',
      '- **Why not checked?** The server cannot recover from bad client input; it must reject fast and inform the client cleanly.',
    ].join('\n'),
    codeSnippet: `// 1. Declarative validation at API boundary (preferred!)
public record CreateOrderRequest(
    @NotBlank String productId,
    @Min(value = 1, message = "Quantity must be at least 1") int quantity
) {}

@PostMapping("/orders")
public ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateOrderRequest req) {
    return ResponseEntity.status(HttpStatus.CREATED).body(orderService.create(req));
}

// 2. Domain guard inside service (custom UNCHECKED exception for extra safety):
if (quantity <= 0) {
    throw new InvalidOrderQuantityException("Quantity must be positive, got: " + quantity);
}`,
    rubric: ['Chooses unchecked exception', 'Explains HTTP 400 + @Valid/@Min/@Positive + @RestControllerAdvice'],
    tags: ['Exceptions', 'Scenario', 'REST', 'Spring'],
  }),
  q({
    questionId: 'CJ-CVU-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Custom exception design scenario: You are building an e-commerce application. You need to handle (1) Product not found and (2) Database connection failure. Would you use checked or unchecked exceptions for each situation? Explain your reasoning.',
    hint: 'Both become **unchecked** in modern Spring Boot — but for *different* reasons and map to **different HTTP codes** (`404` vs `503`)!',
    mentalModel:
      'In a modern Spring Boot e-commerce service, I use **unchecked exceptions for both** — *while mapping them to completely different HTTP statuses and alert levels*! **(1) Product not found:** I throw a custom unchecked `ProductNotFoundException extends RuntimeException`. It’s an expected client/business outcome (wrong or deleted product ID), not a system outage — so `@RestControllerAdvice` returns HTTP **`404 Not Found`**, logs it at `INFO`/`WARN` (don’t wake on-call!), and rolls back any surrounding transaction cleanly. **(2) Database connection failure:** Raw JDBC throws checked `SQLException`, which Spring automatically translates into **unchecked `DataAccessResourceFailureException` / `CannotGetJdbcConnectionException`**. The caller usually can’t fix a dead DB inside a product lookup, so it bubbles straight up, triggers **`ERROR` logging + alerting + metrics**, and returns HTTP **`503 Service Unavailable`** (while retries/circuit breakers handle resilience underneath).',
    answerMarkdown: [
      '| Situation | Recommended Type | Why | Log Level | HTTP Status |',
      '| :--- | :--- | :--- | :--- | :--- |',
      '| **Product not found** | Custom **unchecked** (`ProductNotFoundException`) | Expected domain/lookup outcome; clean Streams & `@Transactional` rollback | `INFO` / `WARN` (not an outage) | **`404 Not Found`** |',
      '| **DB connection failure** | **Unchecked** (`DataAccessResourceFailureException`, wrapping raw checked `SQLException`) | Infrastructure outage; caller cannot fix it locally — fail fast, alert, retry at boundary | `ERROR` + Pager/Alert | **`503 Service Unavailable`** |',
      '',
      '**Key insight:** Don’t treat all unchecked exceptions alike — separate **expected client/domain errors (`4xx`)** from **infrastructure failures (`5xx`)** in your global handler and monitoring!',
    ].join('\n'),
    codeSnippet: `// 1. Expected domain error -> 404 (no error alert)
@ExceptionHandler(ProductNotFoundException.class)
public ResponseEntity<ErrorResponse> handleNotFound(ProductNotFoundException ex) {
    log.warn("Product lookup missed: {}", ex.getMessage());
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
        .body(new ErrorResponse("PRODUCT_NOT_FOUND", ex.getMessage()));
}

// 2. Infrastructure outage -> 503 (alert on-call!)
@ExceptionHandler(DataAccessResourceFailureException.class)
public ResponseEntity<ErrorResponse> handleDbFailure(DataAccessResourceFailureException ex) {
    log.error("Database connectivity lost", ex);
    return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
        .body(new ErrorResponse("DB_UNAVAILABLE", "Please try again shortly."));
}`,
    rubric: ['Justifies unchecked for both in Spring Boot', 'Distinguishes 404 domain error vs 503 infra outage (logging & alerting)'],
    tags: ['Exceptions', 'Scenario', 'SystemDesign', 'Spring'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-CVU-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In Spring Boot, a `@Transactional` method throws a **checked** `IOException` after saving an entity. What happens by default?',
    hint: 'Check Spring’s default `rollbackFor` rule on `@Transactional`!',
    mentalModel:
      'One of the **most famous Spring Boot interview traps**! By default, `@Transactional` rolls back **only** on unchecked exceptions (`RuntimeException` and `Error`). If a method throws a checked exception like `IOException`, Spring **commits the transaction anyway** unless you explicitly write `@Transactional(rollbackFor = Exception.class)` (or wrap it in a `RuntimeException`).',
    answerMarkdown: 'Default rollback covers only `RuntimeException` and `Error`. Add `@Transactional(rollbackFor = Exception.class)` whenever a transactional method can throw checked exceptions.',
    codeSnippet: `// Spring @Transactional default rollback trap!
@Transactional // TRAP: IOException is CHECKED -> does NOT trigger rollback by default!
public void saveAndUpload(Order order) throws IOException {
    orderRepo.save(order);   // STAYS COMMITTED in DB even if upload fails!
    storage.upload(order);   // Throws checked IOException
}

@Transactional(rollbackFor = Exception.class) // FIX: roll back on checked exceptions too!
public void saveAndUploadSafe(Order order) throws IOException {
    orderRepo.save(order);   // Properly ROLLED BACK if upload throws IOException!
    storage.upload(order);
}`,
    options: [
      { id: 'A', text: 'Spring rolls back the transaction automatically' },
      { id: 'B', text: 'Spring commits the saved entity unless `rollbackFor` is specified' },
      { id: 'C', text: 'Spring refuses to start the application at boot time' },
      { id: 'D', text: 'Spring converts `IOException` into `NullPointerException`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Transactional commits on checked exceptions by default'],
    tags: ['Exceptions', 'MCQ', 'Spring', 'Trap'],
  }),
  q({
    questionId: 'CJ-CVU-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'A parent class method declares `void process() throws IOException`. Which overriding signature in a subclass is **illegal**?',
    hint: 'Overriding methods can throw narrower/fewer checked exceptions or **any** unchecked exception — never broader checked exceptions!',
    mentalModel:
      'Think of the **Liskov Substitution Principle (LSP)**: callers holding a parent reference only prepare for `IOException` (plus any unchecked exception). So a child override may throw *fewer* checked exceptions, a *narrower subclass* (`FileNotFoundException`), **no** checked exceptions, or *any* `RuntimeException` — but throwing a **broader** checked exception like `Exception` breaks the caller’s `catch` contract and fails to compile!',
    answerMarkdown: '`FileNotFoundException` is narrower than `IOException` (valid), dropping `throws` is valid, and adding `IllegalStateException` (unchecked) is valid. Widening to checked `Exception` fails compilation.',
    codeSnippet: `class BaseProcessor {
    void process() throws IOException {}
}
class ChildProcessor extends BaseProcessor {
    @Override
    void process() throws Exception {} // COMPILE ERROR: broader checked exception!
}`,
    options: [
      { id: 'A', text: '`void process()` (throws nothing)' },
      { id: 'B', text: '`void process() throws FileNotFoundException`' },
      { id: 'C', text: '`void process() throws IllegalStateException`' },
      { id: 'D', text: '`void process() throws Exception`' },
    ],
    correctAnswers: ['D'],
    rubric: ['Applies overriding exception narrowing rule (LSP)'],
    tags: ['Exceptions', 'MCQ', 'Overriding'],
  }),
  q({
    questionId: 'CJ-CVU-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of the following is a **checked** exception in Java?',
    hint: 'One of these forces `try-catch` or `throws`; the other three extend `RuntimeException` or `Error`.',
    mentalModel:
      'Interviewers love slipping `ClassNotFoundException` or `InterruptedException` alongside `NoClassDefFoundError` and `IllegalArgumentException`! **`InterruptedException`** extends `Exception` directly (checked). `NullPointerException` and `IllegalArgumentException` extend `RuntimeException` (unchecked), and `StackOverflowError` extends `Error` (unchecked).',
    answerMarkdown: '`InterruptedException` is checked (thrown by `Thread.sleep()`, `BlockingQueue.take()`, etc.). Always restore the interrupt flag via `Thread.currentThread().interrupt()` when catching it.',
    codeSnippet: `// InterruptedException is a CHECKED exception (extends Exception directly!)
// Thrown by blocking calls: Thread.sleep(), Object.wait(), BlockingQueue.take()
try {
    Thread.sleep(500);
} catch (InterruptedException e) {
    // IMPORTANT: catching InterruptedException CLEARS the interrupt flag!
    // Always restore it so higher-level code knows cancellation was requested:
    Thread.currentThread().interrupt();
    System.out.println("Sleep interrupted; flag restored = "
        + Thread.currentThread().isInterrupted()); // true
}`,
    options: [
      { id: 'A', text: '`NullPointerException`' },
      { id: 'B', text: '`IllegalArgumentException`' },
      { id: 'C', text: '`InterruptedException`' },
      { id: 'D', text: '`StackOverflowError`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Distinguishes checked Exception vs RuntimeException vs Error'],
    tags: ['Exceptions', 'MCQ', 'Hierarchy'],
  }),
  q({
    questionId: 'CJ-CVU-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you try to compile `try { int x = 1 + 1; } catch (IOException e) {}`?',
    hint: 'Java checks whether a `try` block can actually throw a **checked** exception listed in its `catch`!',
    mentalModel:
      'A classic compiler gotcha! For **checked** exceptions (other than `Exception` itself and `Throwable`), the compiler verifies that *at least one statement* inside `try` can actually throw it — otherwise you get **`exception IOException is never thrown in body of corresponding try statement`**. By contrast, catching `RuntimeException` or `Exception` in the same `try` compiles cleanly because unchecked exceptions might arise anytime.',
    answerMarkdown: 'The compiler rejects unreachable `catch` blocks for specific **checked** exceptions. Only `Exception`, `Throwable`, and unchecked exceptions (`RuntimeException`, `Error`) are exempt.',
    codeSnippet: `// COMPILE ERROR: IOException is never thrown in body of try
try {
    int x = 1 + 1;
} catch (IOException e) {
    e.printStackTrace();
}

// COMPILES fine: IllegalStateException is unchecked
try {
    int x = 1 + 1;
} catch (IllegalStateException e) {
    e.printStackTrace();
}`,
    options: [
      { id: 'A', text: 'Compiles and runs normally' },
      { id: 'B', text: 'Compile error: `IOException` is never thrown in body of `try`' },
      { id: 'C', text: 'Throws `IOException` at runtime' },
      { id: 'D', text: 'Warning only; compiler optimizes away the catch block' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows compiler rejects unreachable checked catch blocks'],
    tags: ['Exceptions', 'MCQ', 'Trap'],
  }),
];
