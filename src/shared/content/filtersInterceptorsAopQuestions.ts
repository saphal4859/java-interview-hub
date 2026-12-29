import type { Question } from '../types.js';

const TS = '2026-12-29T23:55:00.000Z';
const BATCH = 'SB-FIA-16';
const CONCEPT = 'spring.spring-core.filters-vs-interceptors-vs-aop';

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
    tags: ['Spring Core', 'Filter', 'Interceptor', 'AOP'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const FILTERS_INTERCEPTORS_AOP_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-FIA-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the exact execution order of Servlet Filters, Spring Interceptors, and Spring AOP during an HTTP request?',
    hint: '**Outside → Inside:** **`HTTP Request → Servlet Filter → DispatcherServlet → HandlerInterceptor.preHandle() → AOP (@Before/@Around) → Controller/Service → AOP (@After) → HandlerInterceptor.postHandle() → afterCompletion() → Servlet Filter → HTTP Response`**!',
    mentalModel:
      'Picture **3 concentric security rings** around your `@Service`:\n1. **Outer Ring — Servlet `Filter` (Tomcat/Servlet API):** Runs **BEFORE `DispatcherServlet`**! Sees raw `HttpServletRequest`/`HttpServletResponse` (headers, CORS, JWT, body bytes, MDC trace ID). Knows **nothing** about which Spring Controller method will run.\n2. **Middle Ring — Spring `HandlerInterceptor` (Spring MVC):** Runs **INSIDE `DispatcherServlet`**, right before/after the Controller! Knows the exact **`HandlerMethod`** (annotations, controller class) AND `ModelAndView`.\n3. **Inner Ring — Spring AOP (`@Aspect`):** Wraps **any Spring Bean method** (Controller, **Service**, Repository!) — sees **method arguments, return values, and exceptions**, **NOT** raw HTTP objects!',
    answerMarkdown: [
      '**Inbound flow:** `Client → Filter → DispatcherServlet → Interceptor.preHandle() → AOP (@Around/@Before) → Controller / Service`',
      '**Outbound flow:** `Controller / Service → AOP (@After/@Around) → Interceptor.postHandle() → Interceptor.afterCompletion() → Filter → Client`',
    ].join('\n'),
    codeSnippet: `// Exact execution trace for GET /api/orders/42:
// 1. LoggingFilter.doFilter()          [BEFORE chain.doFilter]  (Servlet layer)
// 2. AuthInterceptor.preHandle()       [Returns true to proceed] (Spring MVC layer)
// 3. TimingAspect.@Around()            [BEFORE pjp.proceed()]   (Spring AOP layer)
// 4. OrderController.getOrder(42)      [Executes!]
// 5. TimingAspect.@Around()            [AFTER pjp.proceed()]
// 6. AuthInterceptor.postHandle()      [Before view rendering]
// 7. AuthInterceptor.afterCompletion() [Always runs, even on exception!]
// 8. LoggingFilter.doFilter()          [AFTER chain.doFilter]`,
    rubric: [
      'States exact order: Filter -> DispatcherServlet -> Interceptor -> AOP -> Target -> reverse out',
    ],
  }),
  q({
    questionId: 'SB-FIA-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Compare Servlet Filter, Spring HandlerInterceptor, and Spring AOP across 6 dimensions.',
    hint: 'Compare: **Layer/Spec**, **Runs before `DispatcherServlet`?**, **Can modify HTTP req/resp stream?**, **Knows target method/args?**, **Works on non-web `@Service` beans?**, **Spring bean injection?**!',
    mentalModel:
      'Keep this **golden comparison table** burned in memory — it wins almost every Spring Core interview round!',
    answerMarkdown: [
      '| Dimension | Servlet `Filter` | Spring `HandlerInterceptor` | Spring AOP (`@Aspect`) |',
      '| --- | --- | --- | --- |',
      '| **Spec / Package** | Jakarta Servlet (`jakarta.servlet`) | Spring MVC (`HandlerInterceptor`) | Spring AOP (`org.aspectj`) |',
      '| **Position** | **Before** `DispatcherServlet` | **Inside** `DispatcherServlet` (around Controller) | **Around any Spring bean method** |',
      '| **Modify req/resp body?** | **Yes** (`ContentCachingRequestWrapper`) | No (headers/attributes only) | No (Java method args/return value) |',
      '| **Knows Controller method?** | No | **Yes** (`Object handler` / `HandlerMethod`) | **Yes** (`JoinPoint` + exact args!) |',
      '| **Works on `@Service`?** | No (HTTP only) | No (HTTP only) | **Yes!** |',
      '| **Common uses** | CORS, Security, MDC trace ID, compression | Auth checks on annotations, request metrics | `@Transactional`, logging, caching, retries |',
    ].join('\n'),
    codeSnippet: `// Quick rule of thumb:
//   Raw HTTP / Security / CORS / Body wrapping / Compression  -> Servlet Filter
//   MVC handler metadata / Controller auth / Locale / Views   -> HandlerInterceptor
//   Java method args / Return values / Service / @Transactional -> Spring AOP`,
    rubric: [
      'Compares layer, DispatcherServlet timing, body wrapping, method awareness, @Service support, and use cases',
    ],
  }),
  q({
    questionId: 'SB-FIA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Servlet Filter, and how does OncePerRequestFilter help in Spring Boot?',
    hint: 'A **Jakarta Servlet component** (`doFilter(req, res, chain)`) that intercepts raw HTTP traffic **before `DispatcherServlet`**. Extend **`OncePerRequestFilter`** so Spring guarantees your filter executes **only ONCE per request** (even across `FORWARD`/`ERROR` dispatches!)!',
    mentalModel:
      'In a servlet container, an internal `forward()` or error dispatch (`/error`) can trigger a plain `Filter` **twice for the exact same HTTP request** — duplicating logs, rate-limit decrements, or JWT checks! Extending Spring’s **`OncePerRequestFilter`** automatically tracks a request attribute flag so `doFilterInternal()` runs **strictly once**!',
    answerMarkdown: [
      '- **`Filter`:** Intercepts raw `ServletRequest` / `ServletResponse` via `chain.doFilter(req, res)`.',
      '- **`OncePerRequestFilter`:** Spring base class guaranteeing **exactly one execution per HTTP request** (even on internal forwards/error dispatches).',
      '- Note: Always call **`chain.doFilter(request, response)`** (unless intentionally short-circuiting with 401/403/429!).',
    ].join('\n'),
    codeSnippet: `@Component
@Order(1)
class RequestIdFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req,
                                    HttpServletResponse res,
                                    FilterChain chain) throws ServletException, IOException {
        String traceId = Optional.ofNullable(req.getHeader("X-Trace-Id"))
            .orElse(UUID.randomUUID().toString());
        MDC.put("traceId", traceId);
        res.setHeader("X-Trace-Id", traceId);
        try {
            chain.doFilter(req, res); // Pass down to next filter / DispatcherServlet!
        } finally {
            MDC.clear(); // MUST clear ThreadLocal MDC before thread returns to Tomcat pool!
        }
    }
}`,
    rubric: [
      'Explains OncePerRequestFilter avoids duplicate execution on forwards/error dispatches',
      'Shows MDC.clear() in finally block',
    ],
  }),
  q({
    questionId: 'SB-FIA-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 3 methods of Spring’s HandlerInterceptor, and when does each execute?',
    hint: '**`preHandle()`** (before controller — return `false` to block!), **`postHandle()`** (after controller succeeds, before view render), and **`afterCompletion()`** (always runs, even if controller threw an exception — great for cleanup!)!',
    mentalModel:
      'Think of `HandlerInterceptor` as MVC’s clean 3-hook lifecycle around every Controller call:\n- **`preHandle(req, res, handler)`:** Runs **before** the controller. Return **`true`** to proceed, or **`false`** to short-circuit (after writing e.g. HTTP 401/403!).\n- **`postHandle(req, res, handler, modelAndView)`:** Runs **after** controller returns **normally** (skipped if controller threw an exception!).\n- **`afterCompletion(req, res, handler, ex)`:** Runs **always** after view/response completes — even on exceptions (ideal for timing metrics and cleanup!).',
    answerMarkdown: [
      '- **`preHandle()`:** Before controller. Return `false` to abort request processing.',
      '- **`postHandle()`:** After controller returns **normally** (skipped on exception).',
      '- **`afterCompletion()`:** **Always** runs at request end (receives `Exception ex` if one occurred) — ideal for cleanup/metrics.',
    ].join('\n'),
    codeSnippet: `@Component
class AuthHeaderInterceptor implements HandlerInterceptor {
    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler)
            throws Exception {
        if (handler instanceof HandlerMethod hm && hm.hasMethodAnnotation(PublicEndpoint.class)) {
            return true; // Allow public endpoints without token!
        }
        String token = req.getHeader("Authorization");
        if (token == null || token.isBlank()) {
            res.setStatus(HttpStatus.UNAUTHORIZED.value());
            return false; // Short-circuits! Controller is NOT called!
        }
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest req, HttpServletResponse res,
                                Object handler, Exception ex) {
        // Always runs (even if controller threw an exception!)
    }
}`,
    rubric: [
      'Describes preHandle (boolean short-circuit), postHandle (skipped on error), afterCompletion (always runs)',
    ],
  }),
  q({
    questionId: 'SB-FIA-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does Spring Security use Servlet Filters (SecurityFilterChain) instead of Interceptors or AOP?',
    hint: 'Because **authentication/CORS/CSRF must run *BEFORE* `DispatcherServlet`** — protecting **static resources, Actuator endpoints, WebFlux/servlets, AND invalid URLs** before Spring MVC even parses the request!',
    mentalModel:
      'If security lived in a `HandlerInterceptor` or `@Aspect`, an unauthenticated attacker could still hit non-MVC servlets, static files, or trigger `DispatcherServlet` multipart parsing & deserialization! Putting Spring Security in the **Servlet `Filter` chain** rejects unauthorized traffic at the **outermost door**!',
    answerMarkdown: [
      '- Runs **before `DispatcherServlet`** — blocks unauthenticated/CORS-invalid requests at the earliest possible point.',
      '- Protects **all** endpoints (controllers, static files, Actuator, custom servlets), not just MVC handlers.',
      '- Note: **Method-level security (`@PreAuthorize`)** *does* use **Spring AOP proxies** on top of the filter chain!',
    ].join('\n'),
    codeSnippet: `// Two-layer Spring Security:
// 1. URL / JWT / CORS / CSRF  -> Servlet Filter Chain (SecurityFilterChain)
// 2. @PreAuthorize("hasRole(\x27ADMIN\x27)") on @Service methods -> Spring AOP proxy!`,
    rubric: [
      'Explains early rejection before DispatcherServlet and coverage of non-MVC endpoints',
      'Mentions @PreAuthorize uses Spring AOP for method-level security',
    ],
  }),
  q({
    questionId: 'SB-FIA-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can a HandlerInterceptor catch exceptions thrown by a @RestController? Should you use it for global exception handling?',
    hint: '`afterCompletion()` *sees* the exception (read-only), **but CANNOT cleanly handle/transform it into a JSON error response**! Always use **`@RestControllerAdvice` + `@ExceptionHandler`** for global API error responses!',
    mentalModel:
      'If a controller throws `OrderNotFoundException`, **`@RestControllerAdvice`** catches it and returns a clean `404 ProblemDetail` JSON body. **`postHandle()` is skipped entirely**, and `afterCompletion()` receives `ex == null` if `@RestControllerAdvice` already handled it!',
    answerMarkdown: [
      '- **Use `@RestControllerAdvice` + `@ExceptionHandler`** for centralized REST error responses (clean HTTP status + JSON body).',
      '- `HandlerInterceptor.afterCompletion()` is only for **logging/cleanup**, not formatting error responses.',
    ].join('\n'),
    codeSnippet: `@RestControllerAdvice
class GlobalExceptionHandler {
    @ExceptionHandler(OrderNotFoundException.class)
    ProblemDetail handleNotFound(OrderNotFoundException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }
}`,
    rubric: [
      'Recommends @RestControllerAdvice over HandlerInterceptor for exception handling',
    ],
  }),
  q({
    questionId: 'SB-FIA-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you register a Servlet Filter for ONLY specific URL patterns (e.g., `/api/v1/*`) instead of every endpoint?',
    hint: 'Use **`FilterRegistrationBean<MyFilter>`** (`setUrlPatterns`, `setOrder`) instead of putting `@Component` directly on the filter!',
    mentalModel:
      'If you annotate a `Filter` with `@Component`, Spring Boot automatically registers it for **ALL URLs (`/*`)** — including `/actuator/health` and static images! Using **`FilterRegistrationBean`** gives you exact URL pattern scoping and ordering!',
    answerMarkdown: [
      '- Register via a **`@Bean FilterRegistrationBean<MyFilter>`** inside a `@Configuration` class.',
      '- Call **`addUrlPatterns("/api/v1/*")`** and **`setOrder(1)`** (do **not** also annotate the filter with `@Component`, or it gets registered **twice**!).',
    ].join('\n'),
    codeSnippet: `@Configuration
class FilterConfig {
    @Bean
    FilterRegistrationBean<RateLimitFilter> rateLimitFilter() {
        var bean = new FilterRegistrationBean<>(new RateLimitFilter());
        bean.addUrlPatterns("/api/v1/*"); // Skips /actuator/health & static files!
        bean.setOrder(1);
        return bean;
    }
}`,
    rubric: [
      'Uses FilterRegistrationBean and warns against double-registration with @Component',
    ],
  }),
  q({
    questionId: 'SB-FIA-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you register a Spring HandlerInterceptor and exclude `/actuator/**` and `/swagger-ui/**`?',
    hint: 'Implement **`WebMvcConfigurer.addInterceptors(InterceptorRegistry registry)`** with **`addPathPatterns(...)`** and **`excludePathPatterns(...)`**!',
    mentalModel:
      'Unlike Servlet Filters (which only know URL patterns), `InterceptorRegistry` supports rich Ant-style path matchers like `/api/**` and `.excludePathPatterns("/actuator/**")` right out of the box!',
    answerMarkdown: [
      '- Implement **`WebMvcConfigurer`** and override **`addInterceptors(InterceptorRegistry registry)`**.',
      '- Chain `.addPathPatterns(...)`, `.excludePathPatterns(...)`, and `.order(...)`.',
    ].join('\n'),
    codeSnippet: `@Configuration
class WebConfig implements WebMvcConfigurer {
    private final AuthHeaderInterceptor authInterceptor;
    WebConfig(AuthHeaderInterceptor authInterceptor) { this.authInterceptor = authInterceptor; }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
            .addPathPatterns("/api/**")
            .excludePathPatterns("/api/auth/**", "/actuator/**", "/swagger-ui/**")
            .order(1);
    }
}`,
    rubric: [
      'Implements WebMvcConfigurer.addInterceptors with path includes/excludes',
    ],
  }),
  // Scenario-based (4)
  q({
    questionId: 'SB-FIA-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to log the raw JSON request body AND response body of every API call for auditing. Which mechanism should you use — Filter, Interceptor, or AOP?',
    hint: '**Servlet `Filter`!** Wrap the request/response in **`ContentCachingRequestWrapper`** / **`ContentCachingResponseWrapper`** (and **call `resWrapper.copyBodyToResponse()`** in `finally` or clients get an empty body!)!',
    mentalModel:
      'Because the HTTP `InputStream` can only be read **once**, reading it directly breaks `@RequestBody` JSON parsing in Spring MVC! A **Servlet `Filter`** wraps the request/response in Spring’s caching wrappers so both your logger **and** Jackson can read the raw bytes cleanly!',
    answerMarkdown: [
      '- **Choice:** **Servlet `Filter` (`OncePerRequestFilter`)**.',
      '- Wrap with **`ContentCachingRequestWrapper`** & **`ContentCachingResponseWrapper`**.',
      '- **Critical:** Always call **`responseWrapper.copyBodyToResponse()`** at the end, otherwise the client receives an empty response body!',
    ].join('\n'),
    codeSnippet: `@Component
class PayloadAuditFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        var wrappedReq = new ContentCachingRequestWrapper(req);
        var wrappedRes = new ContentCachingResponseWrapper(res);
        try {
            chain.doFilter(wrappedReq, wrappedRes);
        } finally {
            String reqBody = new String(wrappedReq.getContentAsByteArray(), StandardCharsets.UTF_8);
            String resBody = new String(wrappedRes.getContentAsByteArray(), StandardCharsets.UTF_8);
            // log redacted reqBody / resBody (NEVER log passwords/tokens!)
            wrappedRes.copyBodyToResponse(); // REQUIRED! Otherwise client gets 0 bytes!
        }
    }
}`,
    rubric: [
      'Selects Servlet Filter + ContentCachingRequestWrapper/ResponseWrapper',
      'Calls out copyBodyToResponse() and masking sensitive fields',
    ],
  }),
  q({
    questionId: 'SB-FIA-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to measure execution time of specific @Service business methods (including methods called from Kafka listeners, NOT HTTP!). Filter, Interceptor, or AOP?',
    hint: '**Spring AOP (`@Aspect`)!** Filters and Interceptors **only exist for HTTP requests** — Kafka consumers and `@Scheduled` jobs never pass through Tomcat or `DispatcherServlet`!',
    mentalModel:
      'Whenever logic must run on **non-HTTP entry points** (`@KafkaListener`, `@Scheduled`, batch jobs, or internal `@Service` calls), **Spring AOP** is the only choice among the three!',
    answerMarkdown: [
      '- **Choice:** **Spring AOP (`@Aspect` with `@Around`)**.',
      '- **Why:** Filters and Interceptors only run for HTTP requests; AOP intercepts **any Spring-managed bean method** regardless of trigger (HTTP, Kafka, Scheduler).',
    ].join('\n'),
    codeSnippet: `@Aspect @Component
class ServiceMetricsAspect {
    @Around("@annotation(TimedOperation)")
    Object time(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try { return pjp.proceed(); }
        finally {
            long ms = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
            System.out.println(pjp.getSignature().toShortString() + ": " + ms + "ms");
        }
    }
}`,
    rubric: [
      'Selects Spring AOP because Filters/Interceptors do not run for Kafka/@Scheduled',
    ],
  }),
  q({
    questionId: 'SB-FIA-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to inspect a custom `@RequiresTenantHeader` annotation placed on specific controller methods and return 400 Bad Request if missing. Filter, Interceptor, or AOP?',
    hint: '**Spring `HandlerInterceptor`!** It knows the exact **`HandlerMethod`** (can check `hm.hasMethodAnnotation(RequiresTenantHeader.class)`) **AND** has direct access to `HttpServletRequest` + `HttpServletResponse`!',
    mentalModel:
      'A `Filter` doesn’t know *which controller method* matches the URL yet; an `@Aspect` doesn’t have direct clean access to `HttpServletResponse` to write HTTP 400. **`HandlerInterceptor`** sits in the exact sweet spot!',
    answerMarkdown: [
      '- **Choice:** **`HandlerInterceptor`**.',
      '- Check `handler instanceof HandlerMethod hm` → `hm.hasMethodAnnotation(RequiresTenantHeader.class)` → inspect `req.getHeader("X-Tenant-Id")` → return `false` with HTTP `400` if absent.',
    ].join('\n'),
    codeSnippet: `if (handler instanceof HandlerMethod hm && hm.hasMethodAnnotation(RequiresTenantHeader.class)) {
    String tenant = req.getHeader("X-Tenant-Id");
    if (tenant == null || tenant.isBlank()) {
        res.sendError(HttpStatus.BAD_REQUEST.value(), "Missing X-Tenant-Id header");
        return false;
    }
}
return true;`,
    rubric: [
      'Selects HandlerInterceptor using HandlerMethod annotation check + HTTP 400 short-circuit',
    ],
  }),
  q({
    questionId: 'SB-FIA-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You put an exception in a Servlet Filter (e.g., JWT signature expired), and your `@RestControllerAdvice` NEVER catches it! Why?',
    hint: '**Because `@RestControllerAdvice` only lives *INSIDE* `DispatcherServlet`!** Exceptions thrown in a **Servlet `Filter`** occur **OUTSIDE `DispatcherServlet`**! Write the JSON response directly inside the filter (or delegate to `HandlerExceptionResolver`)!',
    mentalModel:
      'Think of the ring diagram again: `Filter` is **outside** `DispatcherServlet`, while `@RestControllerAdvice` is **inside** `DispatcherServlet`! So an exception thrown in a filter never reaches `@RestControllerAdvice`!',
    answerMarkdown: [
      '- **Cause:** Servlet Filters execute **before** `DispatcherServlet`, outside `@RestControllerAdvice`’s scope.',
      '- **Fix:** Write the JSON `401`/`403` error directly to `HttpServletResponse` in the filter, OR inject `HandlerExceptionResolver` and call `resolver.resolveException(req, res, null, ex)`.',
    ].join('\n'),
    codeSnippet: `// Clean bridge from Filter -> @RestControllerAdvice using HandlerExceptionResolver:
try {
    chain.doFilter(req, res);
} catch (JwtException ex) {
    exceptionResolver.resolveException(req, res, null, ex); // Routed to @RestControllerAdvice!
}`,
    rubric: [
      'Explains Filter sits outside DispatcherServlet so @RestControllerAdvice cannot catch it',
      'Shows direct response write or HandlerExceptionResolver delegation',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-FIA-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which executes FIRST when an HTTP request enters a Spring Boot web application?',
    hint: 'Outermost ring (before `DispatcherServlet`)!',
    mentalModel: '**Servlet `Filter`** executes first, before `DispatcherServlet`, `HandlerInterceptor`, or Spring AOP.',
    answerMarkdown: '**Servlet `Filter`** executes first.',
    codeSnippet: `// Order: Filter -> DispatcherServlet -> HandlerInterceptor -> AOP -> Controller`,
    options: [
      { id: 'A', text: 'Spring AOP @Before' },
      { id: 'B', text: 'HandlerInterceptor.preHandle()' },
      { id: 'C', text: 'Servlet Filter.doFilter()' },
      { id: 'D', text: '@RestControllerAdvice' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Filter runs first'],
    tags: ['Spring Core', 'Filter', 'Interceptor', 'AOP', 'MCQ'],
  }),
  q({
    questionId: 'SB-FIA-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'If a Controller throws a RuntimeException, which HandlerInterceptor method is SKIPPED while the other still runs?',
    hint: 'Compare `postHandle()` vs `afterCompletion()`!',
    mentalModel: '**`postHandle()` is skipped** when the controller throws an exception; **`afterCompletion()` always runs**.',
    answerMarkdown: '**`postHandle()`** is skipped; **`afterCompletion()`** still runs.',
    codeSnippet: `// On exception: preHandle() -> Controller throws -> afterCompletion(ex)
// postHandle() is SKIPPED!`,
    options: [
      { id: 'A', text: 'afterCompletion() is skipped; postHandle() runs' },
      { id: 'B', text: 'postHandle() is skipped; afterCompletion() still runs' },
      { id: 'C', text: 'Both are skipped' },
      { id: 'D', text: 'Both still run' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows postHandle skipped on exception, afterCompletion always runs'],
    tags: ['Spring Core', 'HandlerInterceptor', 'MCQ'],
  }),
  q({
    questionId: 'SB-FIA-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which mechanism is the ONLY one that can intercept a `@KafkaListener` or `@Scheduled` method (non-HTTP)?',
    hint: 'Filters and Interceptors belong to the HTTP servlet layer!',
    mentalModel: '**Spring AOP** works on any Spring bean method regardless of HTTP.',
    answerMarkdown: '**Spring AOP**.',
    codeSnippet: `// Kafka / @Scheduled / Batch -> NO HTTP -> use Spring AOP!`,
    options: [
      { id: 'A', text: 'OncePerRequestFilter' },
      { id: 'B', text: 'HandlerInterceptor' },
      { id: 'C', text: 'Spring AOP (@Aspect)' },
      { id: 'D', text: 'FilterRegistrationBean' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows only AOP applies to non-HTTP bean calls'],
    tags: ['Spring Core', 'AOP', 'MCQ'],
  }),
  q({
    questionId: 'SB-FIA-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'When using Spring’s ContentCachingResponseWrapper inside a Filter, what happens if you forget to call `copyBodyToResponse()`?',
    hint: 'Where did the response bytes get written?',
    mentalModel: 'The wrapper captured the bytes in memory instead of writing to the real socket stream — so the **client receives an empty response body**!',
    answerMarkdown: 'The client receives an **empty response body** (0 bytes).',
    codeSnippet: `try { chain.doFilter(reqWrap, resWrap); }
finally { resWrap.copyBodyToResponse(); } // REQUIRED!`,
    options: [
      { id: 'A', text: 'Response is sent twice' },
      { id: 'B', text: 'Client receives an empty response body' },
      { id: 'C', text: 'Throws NullPointerException automatically' },
      { id: 'D', text: 'Spring automatically flushes it for you' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows copyBodyToResponse() is mandatory'],
    tags: ['Spring Core', 'Filter', 'Trap', 'MCQ'],
  }),
];
