import type { Question } from '../types.js';

const TS = '2026-12-30T00:04:00.000Z';
const BATCH = 'SB-VAL-15';
const CONCEPT = 'spring.spring-boot.validation';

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
    tags: ['Spring Boot', 'Validation', '@Valid', '@Validated'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const VALIDATION_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-VAL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@Valid` and `@Validated` in Spring Boot?',
    hint: '**`@Valid`** = **Jakarta standard** (supports **nested object cascading**, **no validation groups**). **`@Validated`** = **Spring-specific** (supports **validation groups** + **method-level validation on `@Service`/`@Controller`**, **does NOT cascade into nested objects**!).',
    mentalModel:
      'Think of them as partners, not replacements:\n- **`@Valid`:** Put it on **`@RequestBody` DTOs** and **nested fields/lists** (`@Valid Address address`, `List<@Valid Item> items`).\n- **`@Validated`:** Put it on the **`@Service` / `@RestController` class** to trigger method-parameter validation (`@PathVariable @Min(1) Long id`) — OR when you need **validation groups** (`OnCreate.class` vs `OnUpdate.class`)!',
    answerMarkdown: [
      '| Feature | `@Valid` (`jakarta.validation`) | `@Validated` (`org.springframework`) |',
      '| --- | --- | --- |',
      '| **Origin** | Jakarta Bean Validation standard | Spring-specific |',
      '| **Nested cascading?** | **Yes** (`@Valid Address`) | **No** |',
      '| **Validation groups?** | **No** | **Yes** (`@Validated(OnCreate.class)`) |',
      '| **Class-level method validation?** | No | **Yes** (enables AOP proxy on `@Service`/`@Controller`) |',
    ].join('\n'),
    codeSnippet: `record CreateOrderRequest(
    @NotBlank String customerId,
    @Valid List<@NotNull OrderItem> items // @Valid cascades into nested items!
) {}

@RestController
@Validated // Enables @Min(1) validation on @PathVariable / @RequestParam!
class OrderController {
    @PostMapping("/orders")
    void create(@Valid @RequestBody CreateOrderRequest req) {}

    @GetMapping("/orders/{id}")
    void get(@PathVariable @Min(1) Long id) {}
}`,
    rubric: [
      'Contrasts Jakarta vs Spring, nested cascading, validation groups, and class-level proxy',
    ],
  }),
  q({
    questionId: 'SB-VAL-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@NotNull`, `@NotEmpty`, and `@NotBlank`?',
    hint: '**`@NotNull`** = rejects `null` (allows `""` and `"   "`). **`@NotEmpty`** = rejects `null` + `""` (allows `"   "`!). **`@NotBlank`** = rejects `null` + `""` + **`"   "` (whitespace-only!)** — **Strings only!**',
    mentalModel:
      'Favorite quick-fire interview question! For user-entered Strings (names, emails, titles), **always use `@NotBlank`** — `@NotNull` and `@NotEmpty` happily accept `"   "`!',
    answerMarkdown: [
      '| Input | `@NotNull` | `@NotEmpty` | `@NotBlank` |',
      '| --- | --- | --- | --- |',
      '| `null` | FAIL | FAIL | FAIL |',
      '| `""` (empty) | PASS | FAIL | FAIL |',
      '| `"   "` (spaces) | PASS | PASS | **FAIL** |',
      '| `"abc"` | PASS | PASS | PASS |',
      '- Use **`@NotBlank`** for Strings, **`@NotEmpty`** for Collections/Arrays, **`@NotNull`** for numbers/objects/enums.',
    ].join('\n'),
    codeSnippet: `record SignupRequest(
    @NotBlank String name,           // Rejects null, "", "   "
    @NotEmpty List<String> roles,    // Rejects null, []
    @NotNull  Integer age            // Rejects null
) {}`,
    rubric: [
      'Gives exact null / "" / "   " matrix and target types',
    ],
  }),
  q({
    questionId: 'SB-VAL-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you create a custom Jakarta Bean Validation annotation (e.g., `@StrongPassword` or `@ValidCurrency`)?',
    hint: '**2 tiny parts:** **(1) Custom `@interface` annotated with `@Constraint(validatedBy = ...)`**, **(2) Validator class implementing `ConstraintValidator<A, T>`** (`isValid(value, context)`)!',
    mentalModel:
      'Note the **clean null convention**: inside `isValid()`, return **`true` for `null`** (let `@NotNull`/`@NotBlank` handle nullability separately so your custom annotation stays composable for optional fields!).',
    answerMarkdown: [
      '- Create an `@interface` annotated with **`@Constraint(validatedBy = MyValidator.class)`** containing mandatory `message()`, `groups()`, and `payload()` methods.',
      '- Implement **`ConstraintValidator<MyAnno, ValueType>`** overriding **`isValid()`**.',
    ].join('\n'),
    codeSnippet: `@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = CurrencyValidator.class)
public @interface ValidCurrency {
    String message() default "Unsupported currency code";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

class CurrencyValidator implements ConstraintValidator<ValidCurrency, String> {
    private static final Set<String> ALLOWED = Set.of("USD", "EUR", "INR");

    @Override
    public boolean isValid(String value, ConstraintValidatorContext ctx) {
        if (value == null) return true; // Compose with @NotNull separately!
        return ALLOWED.contains(value.toUpperCase());
    }
}`,
    rubric: [
      'Includes message/groups/payload on @Constraint annotation and ConstraintValidator.isValid()',
    ],
  }),
  q({
    questionId: 'SB-VAL-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you reuse the same DTO for CREATE and UPDATE using Validation Groups?',
    hint: 'Define marker interfaces **`OnCreate`** and **`OnUpdate`**, tag constraints with `groups = OnCreate.class` / `groups = OnUpdate.class`, and trigger with **`@Validated(OnCreate.class)`**!',
    mentalModel:
      'Classic example: `id` must be **`@Null` on CREATE** (DB generates it!) and **`@NotNull` on UPDATE** — Validation Groups handle both cleanly! *(Note: in many apps, separate `CreateUserRequest` / `UpdateUserRequest` Java `record`s are even cleaner!)*',
    answerMarkdown: [
      '- Marker interfaces: `interface OnCreate {}`, `interface OnUpdate {}`.',
      '- Use **`@Validated(OnCreate.class)`** (only `@Validated` supports groups — `@Valid` does not!).',
      '- Alternative: separate immutable `record` DTOs for create vs update (often clearer).',
    ].join('\n'),
    codeSnippet: `interface OnCreate {}
interface OnUpdate {}

record UserDto(
    @Null(groups = OnCreate.class) @NotNull(groups = OnUpdate.class) Long id,
    @NotBlank(groups = {OnCreate.class, OnUpdate.class}) String email
) {}

@PostMapping void create(@Validated(OnCreate.class) @RequestBody UserDto dto) {}
@PutMapping  void update(@Validated(OnUpdate.class) @RequestBody UserDto dto) {}`,
    rubric: [
      'Uses marker interfaces with @Validated(Group.class)',
    ],
  }),
  q({
    questionId: 'SB-VAL-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you validate elements INSIDE a `List<String>` or nested `List<OrderItem>` in a request DTO?',
    hint: 'Java 8+ type-use validation! Put **`@Valid` on the `List` field** for nested objects (`@Valid List<OrderItem>`) and **`@NotBlank` inside the generic angle brackets** (`List<@NotBlank String>`)!',
    mentalModel:
      'Missing `@Valid` on `List<OrderItem>` is one of the most common validation bugs in production APIs — the list itself passes `@NotEmpty` while every item inside is completely invalid!',
    answerMarkdown: [
      '- **Nested DTO list:** `@NotEmpty @Valid List<OrderItem> items` (cascades into every element).',
      '- **Primitive/String list:** `List<@NotBlank String> tags` (validates each element directly).',
    ].join('\n'),
    codeSnippet: `record OrderRequest(
    @NotEmpty @Valid List<OrderItem> items,  // Validates every OrderItem!
    List<@NotBlank String> promoCodes        // Validates every String element!
) {}`,
    rubric: [
      'Shows both @Valid List<DTO> cascading and List<@NotBlank String> type-use validation',
    ],
  }),
  q({
    questionId: 'SB-VAL-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is cross-field validation (e.g., `endDate` must be after `startDate`), and how do you implement it?',
    hint: 'Field annotations only see **one field at a time**! Write a **class-level `@Constraint`** annotation (`@ValidDateRange`) whose `ConstraintValidator<ValidDateRange, BookingRequest>` inspects **both fields together**!',
    mentalModel:
      'Alternative simple pattern for 1-off checks: **`@AssertTrue(message = "endDate must be after startDate") boolean isDateRangeValid()`** right on the record/DTO!',
    answerMarkdown: [
      '- **Reusable way:** Custom **class-level `@Constraint`** (`@Target(ElementType.TYPE)`).',
      '- **Quick 1-off way:** `@AssertTrue` helper method `isDateRangeValid()` on the DTO.',
    ].join('\n'),
    codeSnippet: `record BookingRequest(@NotNull LocalDate startDate, @NotNull LocalDate endDate) {
    @AssertTrue(message = "endDate must be after startDate")
    public boolean isDateRangeValid() {
        if (startDate == null || endDate == null) return true;
        return endDate.isAfter(startDate);
    }
}`,
    rubric: [
      'Shows class-level @Constraint or @AssertTrue method',
    ],
  }),
  q({
    questionId: 'SB-VAL-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Which exception is thrown for `@Valid @RequestBody` vs `@Validated` on `@PathVariable` / `@RequestParam`?',
    hint: '**`@RequestBody` + `@Valid`** → **`MethodArgumentNotValidException`**. **`@Validated` on `@Service`** → **`ConstraintViolationException`**. **(Spring Boot 3.2+ on controller params)** → **`HandlerMethodValidationException`**!',
    mentalModel:
      'Handle both in your `@RestControllerAdvice` so callers always get a clean HTTP `400 Bad Request` instead of a surprise `500 Internal Server Error`!',
    answerMarkdown: [
      '- **`@Valid @RequestBody`:** `MethodArgumentNotValidException` (400).',
      '- **`@Validated` on `@Service` method params:** `ConstraintViolationException` (map to 400!).',
      '- **Spring Boot 3.2+ controller method params:** `HandlerMethodValidationException` (400).',
    ].join('\n'),
    codeSnippet: `@ExceptionHandler(ConstraintViolationException.class)
ProblemDetail handleConstraintViolation(ConstraintViolationException ex) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
}`,
    rubric: [
      'Distinguishes MethodArgumentNotValidException vs ConstraintViolationException vs HandlerMethodValidationException',
    ],
  }),
  q({
    questionId: 'SB-VAL-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why did `@NotBlank` / `@Valid` stop working completely after upgrading to Spring Boot 2.3+ / 3.x?',
    hint: '**`spring-boot-starter-validation` is NOT bundled inside `spring-boot-starter-web` anymore** (removed in Boot 2.3)! Add it explicitly to `pom.xml`!',
    mentalModel:
      'Classic surprise when bootstrapping a new Spring Boot 3 project — `@NotBlank` compiles if `jakarta.validation-api` is present, yet does nothing at runtime without Hibernate Validator from `spring-boot-starter-validation`!',
    answerMarkdown: [
      '- Explicitly add **`spring-boot-starter-validation`** (pulls in Hibernate Validator implementation).',
    ].join('\n'),
    codeSnippet: `// pom.xml:
// <dependency>
//   <groupId>org.springframework.boot</groupId>
//   <artifactId>spring-boot-starter-validation</artifactId>
// </dependency>`,
    rubric: [
      'Notes starter-validation must be explicitly added since Boot 2.3',
    ],
  }),
  // Scenario-based (3)
  q({
    questionId: 'SB-VAL-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `POST /orders` endpoint accepts an `OrderRequest` containing a nested `Address` with `@NotBlank String zipCode`, and invalid blank zip codes pass straight through! Why?',
    hint: '**Forgot `@Valid` on the nested `Address address` field inside `OrderRequest`!** Bean Validation does **NOT** recurse into nested objects automatically!',
    mentalModel:
      'Adding `@Valid` on the controller parameter validates only the *top-level* fields of `OrderRequest`. Every nested object or list needs its own `@Valid`!',
    answerMarkdown: [
      '- Add **`@Valid`** directly on the nested `Address address` field/component.',
    ].join('\n'),
    codeSnippet: `record OrderRequest(
    @NotBlank String customerId,
    @NotNull @Valid Address shippingAddress // @Valid REQUIRED to validate zipCode!
) {}`,
    rubric: [
      'Adds @Valid on nested field to enable cascading validation',
    ],
  }),
  q({
    questionId: 'SB-VAL-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You put `@Min(1)` on a `@Service` method parameter `void deleteOrder(@Min(1) Long id)` and pass `-5`, yet no exception is thrown! Why?',
    hint: '**Forgot `@Validated` on the `@Service` class!** Without `@Validated`, Spring does not wrap the service in `MethodValidationPostProcessor`’s AOP proxy!',
    mentalModel:
      'Remember our Spring AOP chapter: method-level parameter validation in `@Service` works via a **Spring AOP proxy** triggered by **`@Validated`** on the class!',
    answerMarkdown: [
      '- Add **`@Validated`** on the `@Service` class so Spring creates the method-validation proxy.',
      '- *(Remember self-invocation still bypasses the proxy!)*',
    ].join('\n'),
    codeSnippet: `@Service
@Validated // REQUIRED for method parameter validation on @Service!
class OrderService {
    void deleteOrder(@Min(1) Long id) { /* throws ConstraintViolationException for -5! */ }
}`,
    rubric: [
      'Adds @Validated on @Service class and notes proxy mechanism',
    ],
  }),
  q({
    questionId: 'SB-VAL-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want validation error messages returned in English or Spanish depending on the caller’s `Accept-Language` header. How?',
    hint: 'Use **message keys** like **`@NotBlank(message = "{user.name.required}")`** and define **`messages_en.properties`** / **`messages_es.properties`** — Spring Boot resolves them via **`MessageSource` automatically!**',
    mentalModel:
      'Zero `if (lang.equals("es"))` code needed — Spring MVC + Hibernate Validator integrate directly with `LocaleContextHolder`!',
    answerMarkdown: [
      '- Replace hardcoded messages with `{key}` placeholders in constraints.',
      '- Provide `messages_en.properties`, `messages_es.properties` in `src/main/resources/`.',
    ].join('\n'),
    codeSnippet: `record UserRequest(@NotBlank(message = "{user.name.required}") String name) {}
// messages_en.properties: user.name.required=Name is required
// messages_es.properties: user.name.required=El nombre es obligatorio`,
    rubric: [
      'Uses {key} interpolation with MessageSource properties files',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-VAL-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation rejects `null`, `""`, AND `"   "` (whitespace-only) on a `String` field?',
    hint: 'Strictest String annotation!',
    mentalModel: '**`@NotBlank`** trims whitespace and rejects `null`, `""`, and `"   "`.',
    answerMarkdown: '**`@NotBlank`**.',
    codeSnippet: `@NotBlank String name; // Rejects null, "", "   "`,
    options: [
      { id: 'A', text: '@NotNull' },
      { id: 'B', text: '@NotEmpty' },
      { id: 'C', text: '@NotBlank' },
      { id: 'D', text: '@Size(min = 0)' },
    ],
    correctAnswers: ['C'],
    rubric: ['Distinguishes @NotBlank from @NotEmpty and @NotNull'],
    tags: ['Spring Boot', 'Validation', 'MCQ'],
  }),
  q({
    questionId: 'SB-VAL-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation triggers cascading validation on a nested object field (e.g., `Address address`)?',
    hint: 'Jakarta standard annotation!',
    mentalModel: '**`@Valid`** cascades validation into nested objects and collections.',
    answerMarkdown: '**`@Valid`**.',
    codeSnippet: `@Valid private Address address;`,
    options: [
      { id: 'A', text: '@Validated' },
      { id: 'B', text: '@Valid' },
      { id: 'C', text: '@Cascade' },
      { id: 'D', text: '@Nested' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Valid cascades into nested objects'],
    tags: ['Spring Boot', 'Validation', 'MCQ'],
  }),
  q({
    questionId: 'SB-VAL-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation supports Validation Groups (e.g., `OnCreate.class` vs `OnUpdate.class`)?',
    hint: 'Spring-specific annotation!',
    mentalModel: '**`@Validated(OnCreate.class)`** supports validation groups; `@Valid` does not.',
    answerMarkdown: '**`@Validated`**.',
    codeSnippet: `@PostMapping void create(@Validated(OnCreate.class) @RequestBody UserDto dto) {}`,
    options: [
      { id: 'A', text: '@Valid' },
      { id: 'B', text: '@Validated' },
      { id: 'C', text: '@GroupValid' },
      { id: 'D', text: '@Constraint' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Validated supports validation groups'],
    tags: ['Spring Boot', 'Validation', 'MCQ'],
  }),
  q({
    questionId: 'SB-VAL-015',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside a custom `ConstraintValidator.isValid(String value, ...)`, what is the recommended return value when `value == null`?',
    hint: 'Keep custom validators composable with `@NotNull`!',
    mentalModel: 'Return **`true`** for `null` so the custom validator focuses purely on format/business rules and lets `@NotNull` / `@NotBlank` control nullability separately!',
    answerMarkdown: '**`true`** (let `@NotNull` / `@NotBlank` handle nullability separately).',
    codeSnippet: `if (value == null) return true; // Composable with @NotNull!`,
    options: [
      { id: 'A', text: 'false' },
      { id: 'B', text: 'true' },
      { id: 'C', text: 'Throw NullPointerException' },
      { id: 'D', text: 'Throw IllegalArgumentException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows ConstraintValidator null-return convention'],
    tags: ['Spring Boot', 'Validation', 'MCQ'],
  }),
];
