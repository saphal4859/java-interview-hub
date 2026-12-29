import type { Question } from '../types.js';

const TS = '2026-12-30T00:03:00.000Z';
const BATCH = 'SB-EXH-16';
const CONCEPT = 'spring.spring-boot.custom-exception-handling';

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
    trackId: 'spring',
    groupName: 'Spring Boot',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Boot', 'Exception Handling', '@RestControllerAdvice', 'ProblemDetail'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CUSTOM_EXCEPTION_HANDLING_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-EXH-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you implement centralized global exception handling in Spring Boot REST APIs?',
    hint: 'Use **`@RestControllerAdvice`** (`@ControllerAdvice` + `@ResponseBody`) with **`@ExceptionHandler`** methods returning **RFC 7807/9457 `ProblemDetail`** (Spring Boot 3 standard!) or a clean consistent error DTO!',
    mentalModel:
      'Instead of wrapping every single controller method in repetitive `try/catch` blocks, keep controllers crystal-clean (happy path only!) and let **one `@RestControllerAdvice` class** catch domain/validation/unexpected exceptions and map them to consistent HTTP status codes + JSON error bodies!',
    answerMarkdown: [
      '- **`@RestControllerAdvice`** = `@ControllerAdvice` + `@ResponseBody` — applies globally across all controllers.',
      '- **`@ExceptionHandler(MyException.class)`** catches specific exceptions and returns HTTP status + JSON body.',
      '- **Spring Boot 3 standard:** Return **`ProblemDetail`** (RFC 7807/9457) with `type`, `title`, `status`, `detail`, and custom properties.',
    ].join('\n'),
    codeSnippet: `@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(OrderNotFoundException.class)
    ProblemDetail handleNotFound(OrderNotFoundException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        problem.setTitle("Order Not Found");
        problem.setProperty("errorCode", "ORDER_404");
        return problem;
    }

    @ExceptionHandler(Exception.class) // Catch-all: NEVER leak raw stack traces to clients!
    ProblemDetail handleUnexpected(Exception ex) {
        // log.error("Unhandled error", ex);
        return ProblemDetail.forStatusAndDetail(
            HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred");
    }
}`,
    rubric: [
      'Uses @RestControllerAdvice + @ExceptionHandler',
      'Returns ProblemDetail or consistent error DTO and hides stack traces on 500',
    ],
  }),
  q({
    questionId: 'SB-EXH-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@ControllerAdvice` and `@RestControllerAdvice`?',
    hint: '**`@RestControllerAdvice` = `@ControllerAdvice` + `@ResponseBody`**! Identical to `@RestController` vs `@Controller` — serializes handler return values directly as **JSON** instead of looking up an HTML view!',
    mentalModel:
      'Use `@RestControllerAdvice` for REST/JSON APIs; use `@ControllerAdvice` when returning Thymeleaf/JSP error views.',
    answerMarkdown: [
      '- **`@ControllerAdvice`:** Returns view names (HTML templates) unless annotated with `@ResponseBody`.',
      '- **`@RestControllerAdvice`:** Automatically adds **`@ResponseBody`** to every `@ExceptionHandler` — serializes directly to JSON.',
    ].join('\n'),
    codeSnippet: `// Equivalent:
@RestControllerAdvice
// == @ControllerAdvice + @ResponseBody`,
    rubric: [
      'States @RestControllerAdvice = @ControllerAdvice + @ResponseBody',
    ],
  }),
  q({
    questionId: 'SB-EXH-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `ProblemDetail` (RFC 7807 / 9457) in Spring Boot 3, and how do you enable it globally?',
    hint: 'Spring Boot 3’s **built-in standardized JSON error format** (`type`, `title`, `status`, `detail`, `instance`, plus custom `.setProperty(...)`)! Enable for Spring MVC’s built-in errors with **`spring.mvc.problemdetails.enabled=true`**!',
    mentalModel:
      'Instead of every microservice inventing a different error JSON shape (`{msg}`, `{error}`, `{errors: []}`), **`ProblemDetail`** gives your whole platform **one industry-standard contract**!',
    answerMarkdown: [
      '- Standard fields: `type`, `title`, `status`, `detail`, `instance` + custom `properties`.',
      '- Enable for built-in Spring MVC errors via **`spring.mvc.problemdetails.enabled=true`**.',
      '- Extend **`ResponseEntityExceptionHandler`** in your `@RestControllerAdvice` to customize MVC errors (400 validation, 405 method not allowed, etc.).',
    ].join('\n'),
    codeSnippet: `// Output JSON of ProblemDetail:
// {
//   "type": "about:blank",
//   "title": "Order Not Found",
//   "status": 404,
//   "detail": "Order 42 does not exist",
//   "instance": "/api/orders/42",
//   "errorCode": "ORDER_404"
// }`,
    rubric: [
      'Names RFC 7807/9457 standard fields and spring.mvc.problemdetails.enabled=true',
    ],
  }),
  q({
    questionId: 'SB-EXH-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the precedence order when multiple `@ExceptionHandler` methods match an exception?',
    hint: '**1. Local `@ExceptionHandler` inside the Controller** beats global `@RestControllerAdvice`. **2. Most specific exception subclass** beats parent (`OrderNotFoundException` beats `RuntimeException` beats `Exception`). **3. `@Order` breaks ties** between multiple `@RestControllerAdvice` classes!',
    mentalModel:
      'Think **closest + most specific wins**: just like Java `catch` blocks, Spring picks the **closest exception class in the inheritance hierarchy** regardless of method declaration order!',
    answerMarkdown: [
      '- **Controller-level `@ExceptionHandler`** overrides global `@RestControllerAdvice`.',
      '- **Most specific exception class** wins (e.g., `IllegalArgumentException` over `RuntimeException`).',
      '- Multiple `@RestControllerAdvice` beans → controlled by **`@Order(int)`** (lower wins).',
    ].join('\n'),
    codeSnippet: `// Even though Exception handler is declared FIRST, OrderNotFoundException handler WINS!
@ExceptionHandler(Exception.class) ProblemDetail any(Exception e) { ... }
@ExceptionHandler(OrderNotFoundException.class) ProblemDetail notFound(OrderNotFoundException e) { ... }`,
    rubric: [
      'Explains local > global, most-specific subclass wins, and @Order for multiple advices',
    ],
  }),
  q({
    questionId: 'SB-EXH-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle `@Valid` request body validation errors (`MethodArgumentNotValidException`) cleanly?',
    hint: 'Catch **`MethodArgumentNotValidException`** in `@RestControllerAdvice`, extract **`ex.getBindingResult().getFieldErrors()`** into a clean `{field -> message}` map, and return **HTTP `400 Bad Request`**!',
    mentalModel:
      'Give frontend/API callers actionable field-level feedback (`{"email": "must be valid", "age": "must be >= 18"}`) instead of a giant cryptic Spring error string!',
    answerMarkdown: [
      '- `@Valid` on `@RequestBody` throws **`MethodArgumentNotValidException`**.',
      '- Collect `FieldError`s into a clean `Map<String, String>` and attach to `ProblemDetail.setProperty("errors", fieldErrors)` with HTTP **`400`**.',
    ].join('\n'),
    codeSnippet: `@ExceptionHandler(MethodArgumentNotValidException.class)
ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
    Map<String, String> fieldErrors = new LinkedHashMap<>();
    ex.getBindingResult().getFieldErrors()
        .forEach(err -> fieldErrors.put(err.getField(), err.getDefaultMessage()));

    ProblemDetail problem = ProblemDetail.forStatusAndDetail(
        HttpStatus.BAD_REQUEST, "Validation failed");
    problem.setProperty("errors", fieldErrors);
    return problem;
}`,
    rubric: [
      'Handles MethodArgumentNotValidException and maps field errors cleanly with HTTP 400',
    ],
  }),
  q({
    questionId: 'SB-EXH-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you design a clean custom domain exception hierarchy in a Spring Boot microservice?',
    hint: 'Create an **unchecked base `DomainException`** (extends `RuntimeException`) carrying **`HttpStatus` + machine-readable `errorCode`** — then tiny subclasses (`OrderNotFoundException`, `InsufficientBalanceException`) handled by **ONE `@ExceptionHandler(DomainException.class)`**!',
    mentalModel:
      'Instead of writing 30 repetitive `@ExceptionHandler` methods, encode `status` and `errorCode` cleanly on a small `DomainException` base class (always **unchecked `RuntimeException`** so `@Transactional` rolls back cleanly too!).',
    answerMarkdown: [
      '- Extend **`RuntimeException`** (unchecked → clean code + triggers `@Transactional` rollback automatically!).',
      '- Include **machine-readable `errorCode`** (e.g., `ORDER_NOT_FOUND`) + **`HttpStatus`**.',
      '- Handle the entire hierarchy cleanly with a single `@ExceptionHandler(DomainException.class)`.',
    ].join('\n'),
    codeSnippet: `public abstract class DomainException extends RuntimeException {
    private final HttpStatus status;
    private final String errorCode;

    protected DomainException(HttpStatus status, String errorCode, String message) {
        super(message);
        this.status = status;
        this.errorCode = errorCode;
    }
    public HttpStatus getStatus() { return status; }
    public String getErrorCode() { return errorCode; }
}

public class OrderNotFoundException extends DomainException {
    public OrderNotFoundException(Long id) {
        super(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "Order " + id + " not found");
    }
}`,
    rubric: [
      'Uses unchecked RuntimeException base with status and errorCode',
    ],
  }),
  q({
    questionId: 'SB-EXH-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you scope `@RestControllerAdvice` to only specific controllers or packages?',
    hint: 'Use **`basePackages`**, **`assignableTypes`**, or **`annotations`** attributes right on `@RestControllerAdvice`!',
    mentalModel:
      'Super helpful when one app serves both `/api/v1/**` (custom JSON format) and `/legacy/**` (old error contract) — keep both advices cleanly separated!',
    answerMarkdown: [
      '- `basePackages = "com.acme.api.v2"`',
      '- `assignableTypes = {OrderController.class}`',
      '- `annotations = RestController.class`',
    ].join('\n'),
    codeSnippet: `@RestControllerAdvice(basePackages = "com.acme.api.v2")
class V2ExceptionHandler { /* Applies ONLY to v2 controllers! */ }`,
    rubric: [
      'Shows basePackages / assignableTypes / annotations scoping',
    ],
  }),
  q({
    questionId: 'SB-EXH-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `@ResponseStatus`, and why is `@RestControllerAdvice` usually preferred over it?',
    hint: '`@ResponseStatus(HttpStatus.NOT_FOUND)` is quick for trivial exceptions, **but lacks custom JSON body / error codes / logging** — `@RestControllerAdvice` gives full control!',
    mentalModel:
      '`@ResponseStatus` also has a subtle trap: calling `response.sendError()` routes through `/error` BasicErrorController instead of giving you a clean custom payload!',
    answerMarkdown: [
      '- **`@ResponseStatus`** sets a static HTTP status code directly on an exception class.',
      '- **`@RestControllerAdvice`** is preferred in production APIs because it controls **JSON body, headers, error codes, trace IDs, and logging** cleanly.',
    ].join('\n'),
    codeSnippet: `// Quick/basic:
@ResponseStatus(HttpStatus.NOT_FOUND)
class SimpleNotFoundException extends RuntimeException {}

// Production-grade: handle in @RestControllerAdvice returning ProblemDetail!`,
    rubric: [
      'Contrasts static @ResponseStatus vs full control of @RestControllerAdvice',
    ],
  }),
  // Scenario-based (4)
  q({
    questionId: 'SB-EXH-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your catch-all `@ExceptionHandler(Exception.class)` returns `ex.getMessage()` and stack trace directly in the 500 JSON response. Why is that dangerous?',
    hint: '**Severe security vulnerability (Information Disclosure)!** Leaks **SQL table names, internal class paths, framework versions, and secret connection strings** to attackers! Return a **generic message + `traceId`**, and log the full exception **server-side only**!',
    mentalModel:
      'Attackers love verbose 500 errors — they tell them exactly what DB, ORM, and vulnerabilities you have! Return a friendly message with a **correlation `traceId`** so support can look up the full stack trace safely in Datadog/ELK.',
    answerMarkdown: [
      '- **Risk:** Information disclosure (SQL schema, internal packages, versions, secrets).',
      '- **Fix:** Log full exception **server-side** with a `traceId`, and return a **generic 500 message + `traceId`** to the client.',
    ].join('\n'),
    codeSnippet: `@ExceptionHandler(Exception.class)
ProblemDetail handleAll(Exception ex) {
    String traceId = MDC.get("traceId");
    // log.error("Unexpected error [traceId={}]", traceId, ex);
    ProblemDetail p = ProblemDetail.forStatusAndDetail(
        HttpStatus.INTERNAL_SERVER_ERROR, "Internal error. Reference traceId: " + traceId);
    p.setProperty("traceId", traceId);
    return p;
}`,
    rubric: [
      'Identifies information disclosure security risk and returns generic message + traceId',
    ],
  }),
  q({
    questionId: 'SB-EXH-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You configured `@RestControllerAdvice` extending `ResponseEntityExceptionHandler`, AND added your own `@ExceptionHandler(MethodArgumentNotValidException.class)` — and startup crashed with "Ambiguous @ExceptionHandler method mapped"! Why?',
    hint: '**`ResponseEntityExceptionHandler` already defines `@ExceptionHandler(MethodArgumentNotValidException.class)`!** **Override `handleMethodArgumentNotValid(...)`** instead of adding a duplicate `@ExceptionHandler`!',
    mentalModel:
      'Classic Spring Boot trap! When extending `ResponseEntityExceptionHandler`, you must **override its `protected handle*` methods** rather than re-declaring `@ExceptionHandler` for the same exception types!',
    answerMarkdown: [
      '- **Cause:** Duplicate `@ExceptionHandler` mapping for `MethodArgumentNotValidException`.',
      '- **Fix:** `@Override protected ResponseEntity<Object> handleMethodArgumentNotValid(...)`.',
    ].join('\n'),
    codeSnippet: `@RestControllerAdvice
class ApiExceptionHandler extends ResponseEntityExceptionHandler {
    @Override // Override — do NOT add @ExceptionHandler again!
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Invalid input");
        return ResponseEntity.badRequest().body(pd);
    }
}`,
    rubric: [
      'Explains duplicate handler conflict and fixes by overriding handleMethodArgumentNotValid',
    ],
  }),
  q({
    questionId: 'SB-EXH-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user calls a nonexistent URL `/api/does-not-exist`, and Spring Boot returns the default Whitelabel JSON instead of your `@RestControllerAdvice`! How do you catch 404s cleanly?',
    hint: 'In **Spring Boot 3.2+**, `NoResourceFoundException` is thrown for unknown URLs — catch **`NoResourceFoundException`** in your `@RestControllerAdvice` (or extend `ResponseEntityExceptionHandler`)!',
    mentalModel:
      'Previously you had to fiddle with `spring.mvc.throw-exception-if-no-handler-found=true` + `add-mappings=false` — **Spring Boot 3.2+ handles it automatically via `NoResourceFoundException`!**',
    answerMarkdown: [
      '- Handle **`NoResourceFoundException`** (Spring Boot 3.2+) inside `@RestControllerAdvice` returning `ProblemDetail` with HTTP `404`.',
    ].join('\n'),
    codeSnippet: `@ExceptionHandler(NoResourceFoundException.class)
ProblemDetail handleMissingRoute(NoResourceFoundException ex) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "Endpoint not found");
}`,
    rubric: [
      'Handles NoResourceFoundException for clean 404 JSON',
    ],
  }),
  q({
    questionId: 'SB-EXH-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An exception is thrown inside a Spring Security Filter (invalid JWT) and bypasses `@RestControllerAdvice` completely. How do you return the same JSON error format?',
    hint: 'Filters run **outside `DispatcherServlet`!** Use a custom **`AuthenticationEntryPoint`** / **`AccessDeniedHandler`** that writes `ProblemDetail` JSON (or delegates via **`HandlerExceptionResolver`**)!',
    mentalModel:
      'That keeps 401/403 security errors looking **100% identical** to your controller 400/404/500 errors!',
    answerMarkdown: [
      '- Register a custom **`AuthenticationEntryPoint`** (401) and **`AccessDeniedHandler`** (403) inside `SecurityFilterChain`.',
      '- Delegate to **`HandlerExceptionResolver`** so `@RestControllerAdvice` formats it identically.',
    ].join('\n'),
    codeSnippet: `http.exceptionHandling(ex -> ex
    .authenticationEntryPoint((req, res, authEx) ->
        exceptionResolver.resolveException(req, res, null, authEx))
);`,
    rubric: [
      'Explains Filter vs DispatcherServlet boundary and uses AuthenticationEntryPoint + HandlerExceptionResolver',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-EXH-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which two annotations are combined in `@RestControllerAdvice`?',
    hint: 'Same pattern as `@RestController`!',
    mentalModel: '`@RestControllerAdvice` = **`@ControllerAdvice` + `@ResponseBody`**.',
    answerMarkdown: '**`@ControllerAdvice` + `@ResponseBody`**.',
    codeSnippet: `@RestControllerAdvice // == @ControllerAdvice + @ResponseBody`,
    options: [
      { id: 'A', text: '@RestController + @ExceptionHandler' },
      { id: 'B', text: '@ControllerAdvice + @ResponseBody' },
      { id: 'C', text: '@Component + @ResponseStatus' },
      { id: 'D', text: '@Controller + @ResponseBody' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @RestControllerAdvice composition'],
    tags: ['Spring Boot', 'Exception Handling', 'MCQ'],
  }),
  q({
    questionId: 'SB-EXH-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which built-in class in Spring Boot 3 implements the RFC 7807 / 9457 standard JSON error format?',
    hint: 'Problem...?',
    mentalModel: '**`org.springframework.http.ProblemDetail`** is Spring Framework 6 / Boot 3’s built-in RFC 7807/9457 error response class.',
    answerMarkdown: '**`ProblemDetail`**.',
    codeSnippet: `ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "Order not found");`,
    options: [
      { id: 'A', text: 'ApiErrorResponse' },
      { id: 'B', text: 'ProblemDetail' },
      { id: 'C', text: 'ErrorDTO' },
      { id: 'D', text: 'ExceptionBody' },
    ],
    correctAnswers: ['B'],
    rubric: ['Names ProblemDetail'],
    tags: ['Spring Boot', 'ProblemDetail', 'MCQ'],
  }),
  q({
    questionId: 'SB-EXH-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which exception is thrown when `@Valid` fails on a `@RequestBody` DTO in Spring MVC?',
    hint: 'Method argument not...?',
    mentalModel: 'Spring MVC throws **`MethodArgumentNotValidException`** (while `@Validated` on `@PathVariable`/`@RequestParam` throws `ConstraintViolationException` / `HandlerMethodValidationException`).',
    answerMarkdown: '**`MethodArgumentNotValidException`**.',
    codeSnippet: `@ExceptionHandler(MethodArgumentNotValidException.class) ...`,
    options: [
      { id: 'A', text: 'IllegalArgumentException' },
      { id: 'B', text: 'MethodArgumentNotValidException' },
      { id: 'C', text: 'BadRequestException' },
      { id: 'D', text: 'NullPointerException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows MethodArgumentNotValidException for @RequestBody @Valid'],
    tags: ['Spring Boot', 'Validation', 'MCQ'],
  }),
  q({
    questionId: 'SB-EXH-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'If BOTH a controller’s local `@ExceptionHandler` AND a global `@RestControllerAdvice` handle the same exception, which one runs?',
    hint: 'Closest scope wins!',
    mentalModel: 'The **local `@ExceptionHandler` inside the controller** always takes precedence over global `@RestControllerAdvice`.',
    answerMarkdown: 'The **controller’s local `@ExceptionHandler`**.',
    codeSnippet: `// Precedence: local controller @ExceptionHandler > global @RestControllerAdvice`,
    options: [
      { id: 'A', text: 'Global @RestControllerAdvice' },
      { id: 'B', text: 'Local @ExceptionHandler inside the controller' },
      { id: 'C', text: 'Both run sequentially' },
      { id: 'D', text: 'Startup fails with ambiguous mapping' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows local @ExceptionHandler overrides global'],
    tags: ['Spring Boot', 'Exception Handling', 'MCQ'],
  }),
];
