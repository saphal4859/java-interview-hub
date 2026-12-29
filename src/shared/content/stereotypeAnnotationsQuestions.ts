import type { Question } from '../types.js';

const TS = '2026-12-29T23:47:00.000Z';
const BATCH = 'SB-CSR-15';
const CONCEPT = 'spring.spring-core.component-service-and-repository';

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
    groupName: 'Spring Core',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Core', 'Stereotypes', '@Component', '@Service', '@Repository'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const STEREOTYPE_ANNOTATIONS_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-CSR-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between @Component, @Service, @Repository, and @Controller?',
    hint: 'All 3 (`@Service`, `@Repository`, `@Controller`) are **specializations of `@Component`**! They mark architectural layers — **AND `@Repository` adds automatic JDBC/JPA exception translation** while **`@Controller` enables MVC web request mapping**!',
    mentalModel:
      'Think of `@Component` as the **parent label**, and `@Service`, `@Repository`, and `@Controller` as **layer-specific specializations** (literally meta-annotated with `@Component`!):\n- **`@Component`:** Generic Spring-managed bean (utilities, helpers, mappers).\n- **`@Service`:** Business logic layer (currently semantic marker — also lets AOP pointcuts target `within(@Service *)` cleanly!).\n- **`@Repository`:** Data access layer — **extra superpower:** enables **`PersistenceExceptionTranslationPostProcessor`** to translate low-level SQL/Hibernate exceptions into Spring’s unified **`DataAccessException`** hierarchy!\n- **`@Controller` / `@RestController`:** Web presentation layer — recognized by Spring MVC’s `RequestMappingHandlerMapping` to expose HTTP endpoints!',
    answerMarkdown: [
      '| Annotation | Layer | Special Framework Behavior |',
      '| --- | --- | --- |',
      '| **`@Component`** | Generic bean | Registered by `@ComponentScan` |',
      '| **`@Service`** | Business logic | Semantic marker (easy AOP pointcut targeting) |',
      '| **`@Repository`** | Data access (DAO) | **Translates DB/JPA exceptions** into Spring **`DataAccessException`** |',
      '| **`@Controller`** | Web MVC | Discovered as HTTP handler for `@RequestMapping` |',
    ].join('\n'),
    codeSnippet: `@Component
class PriceCalculator {}          // Generic helper bean

@Service
class OrderService {}             // Business layer (same registration as @Component)

@Repository
class OrderDao {                  // Data layer: enables DB exception translation!
    // SQLException / PersistenceException -> Spring DataAccessException!
}

@RestController                   // @Controller + @ResponseBody -> HTTP JSON endpoints!
class OrderController {}`,
    rubric: [
      'States @Service/@Repository/@Controller are meta-annotated with @Component',
      'Highlights @Repository exception translation and @Controller web mapping',
    ],
  }),
  q({
    questionId: 'SB-CSR-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What special runtime behavior does @Repository provide that @Component and @Service do NOT?',
    hint: '**Automatic Persistence Exception Translation!** Spring translates vendor-specific SQL/Hibernate exceptions (e.g., `SQLException`, `EntityNotFoundException`) into Spring’s consistent **unchecked `DataAccessException`** hierarchy!',
    mentalModel:
      'If you replace `@Repository` with `@Component` on a custom DAO class, it still gets registered as a bean — **but you lose automatic exception translation**! Spring’s **`PersistenceExceptionTranslationPostProcessor`** looks specifically for beans annotated with **`@Repository`** and wraps them in a proxy that converts checked/vendor-specific DB errors (Postgres, Oracle, MySQL, Hibernate) into Spring’s clean, unchecked **`DataAccessException`** subclasses (like `DuplicateKeyException` or `DataIntegrityViolationException`)!',
    answerMarkdown: [
      '- **`@Repository`** triggers **`PersistenceExceptionTranslationPostProcessor`**.',
      '- Catches low-level **`SQLException` / JPA / Hibernate exceptions** and translates them into Spring’s **unchecked `DataAccessException`** hierarchy.',
      '- **Benefit:** Keeps your `@Service` layer **decoupled from the specific database vendor or ORM**.',
    ].join('\n'),
    codeSnippet: `// WITH @Repository: DB-specific duplicate key error -> Spring DuplicateKeyException!
@Repository
class CustomUserDao {
    void insert(User u) {
        // Throws vendor SQLException (code 23505 in Postgres, 1062 in MySQL)
        // Spring proxy translates BOTH -> unchecked DuplicateKeyException!
    }
}

// Service catches ONE consistent Spring exception regardless of DB vendor:
try {
    userDao.insert(user);
} catch (DuplicateKeyException ex) {
    throw new UserAlreadyExistsException(user.email());
}`,
    rubric: [
      'Names PersistenceExceptionTranslationPostProcessor',
      'Explains vendor SQL/JPA exception -> unchecked DataAccessException translation',
    ],
  }),
  q({
    questionId: 'SB-CSR-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is there any technical difference between @Service and @Component right now in Spring?',
    hint: '**No special runtime behavior yet** — `@Service` is literally `@Component` with a clearer name, **plus** it enables **clean AOP pointcuts** (`@within(org.springframework.stereotype.Service)`) and makes architecture rules (ArchUnit) effortless!',
    mentalModel:
      'Be honest and precise in interviews: “Currently, `@Service` adds **no extra runtime behavior** over `@Component` — its value is **clarity/readability**, **AOP targeting** (e.g., log timing on every `@Service` class in 1 pointcut!), **architecture tests (ArchUnit)**, and **future-proofing** if Spring ever adds service-layer features.”',
    answerMarkdown: [
      '- **Runtime behavior:** Currently **identical** to `@Component` (`@Service` is meta-annotated with `@Component`).',
      '- **Why still use `@Service`:**',
      '  1. Clear architectural intent for readers.',
      '  2. Easy **AOP pointcut** matching (`@within(Service)`).',
      '  3. Enforcing layered boundaries with tools like **ArchUnit**.',
    ].join('\n'),
    codeSnippet: `// Target ALL business-layer services cleanly in one AOP pointcut:
@Aspect
@Component
class ServiceLoggingAspect {
    @Around("@within(org.springframework.stereotype.Service)")
    public Object logServiceCall(ProceedingJoinPoint pjp) throws Throwable {
        System.out.println("Entering service: " + pjp.getSignature().toShortString());
        return pjp.proceed();
    }
}`,
    rubric: [
      'Honest answer: no extra runtime behavior over @Component',
      'Lists readability, AOP targeting, and ArchUnit benefits',
    ],
  }),
  q({
    questionId: 'SB-CSR-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between @Component and @Bean?',
    hint: '**`@Component`** = **class-level** auto-detected by `@ComponentScan` (for **your own** classes). **`@Bean`** = **method-level** inside `@Configuration` (for **third-party classes** or **complex custom construction logic**)!',
    mentalModel:
      'Simple rule of thumb:\n- **You wrote the class & construction is simple DI?** Put **`@Component` / `@Service` / `@Repository`** on the class.\n- **You DON’T own the class (e.g., Jackson `ObjectMapper`, AWS `S3Client`, `RestClient`) OR need conditional/custom creation code?** Write a **`@Bean`** method inside a **`@Configuration`** class!',
    answerMarkdown: [
      '| Feature | `@Component` (and `@Service`/`@Repository`) | `@Bean` |',
      '| --- | --- | --- |',
      '| **Target** | **Class** level | **Method** level (inside `@Configuration`) |',
      '| **Discovery** | Automatic via `@ComponentScan` | Explicit factory method call |',
      '| **Best for** | Your own application classes | **Third-party classes** & complex setup |',
      '| **Multiple beans of same type?** | Awkward (only 1 class) | **Easy** (2 `@Bean` methods with different names!) |',
    ].join('\n'),
    codeSnippet: `// 1. @Component on YOUR OWN class (auto-scanned):
@Service
class InvoiceService { /* Spring invokes constructor directly */ }

// 2. @Bean for THIRD-PARTY class or custom configuration (cannot edit library source!):
@Configuration
class InfraConfig {
    @Bean
    ObjectMapper objectMapper() {
        return new ObjectMapper().findAndRegisterModules();
    }
}`,
    rubric: [
      'Contrasts class-level auto-scan vs method-level explicit factory',
      'Notes third-party classes and multiple instances of same type',
    ],
  }),
  q({
    questionId: 'SB-CSR-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring generate the default bean name for @Component, @Service, and @Repository?',
    hint: 'Lowercases the **first letter** of the simple class name (`OrderService` → `"orderService"`) — **EXCEPT** when the **first TWO letters are uppercase** (`URLParser` → **`"URLParser"`**, NOT `"uRLParser"`!)!',
    mentalModel:
      'JavaBeans `Introspector.decapitalize()` rule:\n- `OrderService` → `"orderService"`\n- `PaymentGateway` → `"paymentGateway"`\n- **`URLShortener`** (first 2 letters uppercase!) → **`"URLShortener"`**!\n- **Custom name:** `@Service("myCustomOrderService")` overrides the default name explicitly.',
    answerMarkdown: [
      '- Uses **`Introspector.decapitalize()`**:',
      '  - Normal case: lowercases the first character (`OrderService` → `"orderService"`).',
      '  - **Acronym edge case:** First **two** characters uppercase → kept unchanged (`HTTPClient` → `"HTTPClient"`).',
      '- Override explicitly with `@Component("customName")`.',
    ].join('\n'),
    codeSnippet: `@Service class OrderService {}          // bean name: "orderService"
@Component class URLValidator {}        // bean name: "URLValidator" (first 2 letters uppercase!)
@Repository("primaryUserRepo")
class PostgresUserRepository {}         // bean name: "primaryUserRepo" (explicit!)`,
    rubric: [
      'Explains lowercase-first-letter rule',
      'Mentions Introspector.decapitalize acronym edge case',
    ],
  }),
  q({
    questionId: 'SB-CSR-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does @ComponentScan find stereotype beans, and how can you customize its filters?',
    hint: '`@SpringBootApplication` automatically scans its **own package and all sub-packages**. Use **`basePackages`**, **`includeFilters`**, or **`excludeFilters`** to customize what gets registered!',
    mentalModel:
      'Spring scans bytecode `.class` files on the classpath (using ASM metadata reader — **without even loading every class into the JVM first!**) looking for `@Component` or any annotation meta-annotated with `@Component`. You can customize it with `excludeFilters` (e.g., skip test/legacy beans) or `includeFilters` (register classes matching a custom marker interface or regex!).',
    answerMarkdown: [
      '- Default root: the package containing **`@SpringBootApplication`** and all sub-packages.',
      '- Uses **ASM bytecode scanning** to detect `@Component` and meta-annotations without loading unused classes.',
      '- Customize with **`basePackages`**, **`basePackageClasses`** (refactor-safe!), **`includeFilters`**, and **`excludeFilters`**.',
    ].join('\n'),
    codeSnippet: `@SpringBootApplication
@ComponentScan(
    basePackageClasses = MyApplication.class, // Refactor-safe alternative to String package names!
    excludeFilters = @ComponentScan.Filter(
        type = FilterType.REGEX,
        pattern = "com\\.acme\\.legacy\\..*"
    )
)
class MyApplication {}`,
    rubric: [
      'Notes scanning starts at @SpringBootApplication package + sub-packages',
      'Mentions basePackageClasses and include/exclude filters',
    ],
  }),
  q({
    questionId: 'SB-CSR-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between @Controller and @RestController?',
    hint: '**`@RestController` = `@Controller` + `@ResponseBody`**! `@Controller` returns **view names** (Thymeleaf/JSP HTML), while `@RestController` writes return values **directly as JSON/XML** to the HTTP response body!',
    mentalModel:
      'Think of `@RestController` as a shortcut so you don’t have to repeat `@ResponseBody` on every endpoint method in a REST API!',
    answerMarkdown: [
      '- **`@Controller`:** Returns logical **view names** resolved by a `ViewResolver` (HTML templates).',
      '- **`@RestController`:** Meta-annotated with **`@Controller` + `@ResponseBody`** — serializes return values directly into the HTTP response body (JSON via Jackson).',
    ].join('\n'),
    codeSnippet: `@Controller
class PageController {
    @GetMapping("/home")
    String home() { return "home"; } // Renders templates/home.html!
}

@RestController // == @Controller + @ResponseBody
class ApiController {
    @GetMapping("/api/users")
    List<UserDto> users() { return List.of(); } // Serializes as JSON "[]" directly!
}`,
    rubric: [
      'Defines @RestController as @Controller + @ResponseBody',
      'Contrasts view name resolution vs JSON HTTP body serialization',
    ],
  }),
  q({
    questionId: 'SB-CSR-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are Spring meta-annotations, and how do you create your own custom stereotype annotation?',
    hint: 'A **meta-annotation** is an annotation placed **on another annotation**! Annotate your custom `@interface` with **`@Component`** (plus `@Target(TYPE)` and `@Retention(RUNTIME)`) — and Spring automatically discovers it!',
    mentalModel:
      'Because `@Service`, `@Repository`, and `@Controller` are all just `@Component`-annotated annotations, you can create domain-specific stereotypes too — e.g., **`@UseCase`**, **`@DomainService`**, or **`@EventHandler`**! Just put `@Component` on your custom annotation and Spring’s `@ComponentScan` picks it up automatically!',
    answerMarkdown: [
      '- Spring recursively inspects **meta-annotations** on `@ComponentScan`.',
      '- Combine **`@Target(ElementType.TYPE)`**, **`@Retention(RetentionPolicy.RUNTIME)`**, and **`@Component`** (optionally `@Transactional` or `@Scope`) into your own reusable stereotype.',
    ].join('\n'),
    codeSnippet: `@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Component // Makes @UseCase automatically discoverable by @ComponentScan!
public @interface UseCase {
    @AliasFor(annotation = Component.class)
    String value() default "";
}

// Usage: Spring registers CreateOrderUseCase automatically as a bean!
@UseCase("createOrder")
class CreateOrderUseCase { /* Clean Architecture! */ }`,
    rubric: [
      'Shows @Component + @Target(TYPE) + @Retention(RUNTIME) custom stereotype',
    ],
  }),
  // Scenario-based questions (4)
  q({
    questionId: 'SB-CSR-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You replaced @Repository with @Component on a custom JDBC DAO class, and suddenly your service’s catch (DuplicateKeyException e) block stopped catching duplicate inserts! Why?',
    hint: '**`PersistenceExceptionTranslationPostProcessor`** only translates exceptions for beans annotated with **`@Repository`**! With `@Component`, the raw `SQLException` / `PersistenceException` slips right past!',
    mentalModel:
      'One of the best interview proofs that `@Repository` isn’t just cosmetic! Replacing it with `@Component` quietly disables Spring’s exception-translation proxy — so vendor DB exceptions are no longer converted into `DuplicateKeyException`!',
    answerMarkdown: [
      '- **Cause:** `PersistenceExceptionTranslationPostProcessor` specifically targets **`@Repository`** beans.',
      '- **Fix:** Restore **`@Repository`** on the DAO class so vendor DB errors translate into Spring’s `DataAccessException` hierarchy.',
    ].join('\n'),
    codeSnippet: `// BROKEN: @Component skips PersistenceExceptionTranslationPostProcessor!
// @Component class CustomOrderDao { ... }

// FIXED: @Repository restores SQLException -> DuplicateKeyException translation!
@Repository
class CustomOrderDao { /* ... */ }`,
    rubric: [
      'Connects missing @Repository to disabled exception translation',
    ],
  }),
  q({
    questionId: 'SB-CSR-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You annotated a JPA Repository interface `interface UserRepository extends JpaRepository<User, Long>` WITHOUT @Repository, and it STILL works! Why?',
    hint: '**Spring Data JPA auto-generates proxy beans** for every interface extending **`Repository` / `JpaRepository`**, and automatically applies exception translation — so **`@Repository` is optional** on Spring Data interfaces!',
    mentalModel:
      'Classic surprise question! Spring Data’s `JpaRepositoriesRegistrar` scans for interfaces extending `Repository`, creates a dynamic proxy (`SimpleJpaRepository`) for each one, and registers it as a bean automatically with exception translation already enabled — no `@Repository` needed!',
    answerMarkdown: [
      '- Spring Data JPA detects interfaces extending **`JpaRepository` / `CrudRepository` / `Repository`** automatically.',
      '- Creates a runtime proxy backed by **`SimpleJpaRepository`**, which **already has `@Repository` exception translation**.',
      '- Adding `@Repository` on Spring Data interfaces is harmless, just redundant.',
    ].join('\n'),
    codeSnippet: `// No @Repository needed — Spring Data JPA registers the proxy bean automatically!
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}`,
    rubric: [
      'Explains Spring Data JPA auto-proxies interfaces extending JpaRepository',
    ],
  }),
  q({
    questionId: 'SB-CSR-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two different packages both contain a `@Service class PaymentService`. Startup fails with ConflictingBeanDefinitionException! How do you fix it?',
    hint: 'Default bean names are derived from the **simple class name** (`"paymentService"`), **NOT the full package name**! Fix with **explicit bean names** (`@Service("v2PaymentService")`), a **custom `AnnotationBeanNameGenerator`**, or renaming one class.',
    mentalModel:
      'Spring ignores package names when generating default bean names — so `com.app.v1.PaymentService` and `com.app.v2.PaymentService` **both** try to register under **`"paymentService"`**, crashing startup with `ConflictingBeanDefinitionException`!',
    answerMarkdown: [
      '- **Cause:** Default bean naming uses only the **simple class name**, causing a collision across packages.',
      '- **Fix 1 *(Simplest)*:** Give explicit unique names (`@Service("v1PaymentService")`, `@Service("v2PaymentService")`) or rename the classes.',
      '- **Fix 2 *(Global)*:** Configure `FullyQualifiedAnnotationBeanNameGenerator` on `@ComponentScan` (names become full FQCN).',
    ].join('\n'),
    codeSnippet: `// Fix 1: Explicit unique names
@Service("v1PaymentService") class PaymentService {}

// Fix 2: Use fully qualified class name globally
@SpringBootApplication
@ComponentScan(nameGenerator = FullyQualifiedAnnotationBeanNameGenerator.class)
class MyApp {}`,
    rubric: [
      'Explains simple-class-name collision',
      'Provides explicit name or FullyQualifiedAnnotationBeanNameGenerator fix',
    ],
  }),
  q({
    questionId: 'SB-CSR-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You accidentally put @Component on an interface or abstract class. Will Spring instantiate it as a bean?',
    hint: '**No!** `@ComponentScan` **ignores interfaces and abstract classes** because they cannot be instantiated directly — put `@Component`/`@Service` on **concrete classes**!',
    mentalModel:
      'Spring’s classpath scanner filters specifically for **concrete, non-abstract, top-level (or static nested) classes**. Putting `@Component` on an `interface` or `abstract class` does nothing — no error, just silently skipped!',
    answerMarkdown: [
      '- **No.** Interfaces and abstract classes are **ignored** during `@ComponentScan` because Spring cannot instantiate them directly.',
      '- Always place stereotype annotations on **concrete implementations** (or use `@Bean` methods).',
    ].join('\n'),
    codeSnippet: `// Ignored by @ComponentScan (cannot instantiate an interface!):
@Component
interface DiscountStrategy { long apply(long price); }

// Registered as a bean:
@Component
class VipDiscountStrategy implements DiscountStrategy {
    public long apply(long price) { return (long) (price * 0.8); }
}`,
    rubric: [
      'States interfaces and abstract classes are ignored by @ComponentScan',
    ],
  }),
  // MCQs (3)
  q({
    questionId: 'SB-CSR-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which stereotype annotation specifically enables automatic JDBC/JPA exception translation to Spring’s DataAccessException hierarchy?',
    hint: 'Data access layer stereotype!',
    mentalModel:
      '**`@Repository`** enables `PersistenceExceptionTranslationPostProcessor`, converting vendor-specific SQL/JPA exceptions into Spring’s unchecked `DataAccessException` hierarchy.',
    answerMarkdown: '**`@Repository`** enables persistence exception translation.',
    codeSnippet: `@Repository // Translates SQLException / JPA exceptions -> DataAccessException!
class CustomOrderDao {}`,
    options: [
      { id: 'A', text: '@Component' },
      { id: 'B', text: '@Service' },
      { id: 'C', text: '@Repository' },
      { id: 'D', text: '@Controller' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows @Repository enables exception translation'],
    tags: ['Spring Core', 'Repository', 'MCQ'],
  }),
  q({
    questionId: 'SB-CSR-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the default Spring bean name generated for `@Service class RESTClient {}`?',
    hint: 'Check JavaBeans `Introspector.decapitalize()` rule when the **first TWO letters are uppercase**!',
    mentalModel:
      'Because the first two letters (`RE`) are **both uppercase**, `Introspector.decapitalize()` leaves the name untouched: **`"RESTClient"`**!',
    answerMarkdown: '**`"RESTClient"`** (kept unchanged because the first two characters are uppercase).',
    codeSnippet: `// OrderService -> "orderService" (only 1st char uppercase)
// RESTClient   -> "RESTClient"   (1st AND 2nd chars uppercase!)`,
    options: [
      { id: 'A', text: 'rESTClient' },
      { id: 'B', text: 'restClient' },
      { id: 'C', text: 'RESTClient' },
      { id: 'D', text: 'restclient' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Introspector.decapitalize rule for acronyms'],
    tags: ['Spring Core', 'Bean Naming', 'Trap', 'MCQ'],
  }),
  q({
    questionId: 'SB-CSR-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which two annotations are combined inside @RestController?',
    hint: 'MVC controller + direct HTTP body serialization!',
    mentalModel:
      '`@RestController` is a composed annotation combining **`@Controller` + `@ResponseBody`**.',
    answerMarkdown: '**`@Controller` + `@ResponseBody`**.',
    codeSnippet: `@RestController // Equivalent to @Controller + @ResponseBody
class UserController {}`,
    options: [
      { id: 'A', text: '@Component + @RequestMapping' },
      { id: 'B', text: '@Controller + @ResponseBody' },
      { id: 'C', text: '@Service + @ResponseBody' },
      { id: 'D', text: '@Controller + @RequestBody' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @RestController = @Controller + @ResponseBody'],
    tags: ['Spring Core', 'RestController', 'MCQ'],
  }),
];
