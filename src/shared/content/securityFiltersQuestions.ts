import type { Question } from '../types.js';

const TS = '2026-12-30T00:15:00.000Z';
const BATCH = 'SB-SEC-FLT-20';
const CONCEPT = 'spring.spring-security.security-filters';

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
    | 'hint'
    | 'mentalModel'
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
    hint?: string;
    mentalModel?: string;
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
    groupName: 'Spring Security',
    codeSnippet: '',
    codeLang: 'java',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Security', 'Security Filters'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SECURITY_FILTERS_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SEC-FLT-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Servlet Filter, and how does Spring Security use filters to protect your APIs?',
    answerMarkdown: `### Foundation: The Airport Security Line Analogy

Before a passenger (an **HTTP request**) reaches the boarding gate (your **\`@RestController\`**), they pass through a line of security checkpoints (**Filters**):
- Checkpoint 1: Check boarding pass format.
- Checkpoint 2: Scan luggage.
- Checkpoint 3: Verify ID.

If **any** checkpoint rejects you, you **never reach the controller**. If you pass, that filter calls \`filterChain.doFilter(request, response)\` to hand you to the next checkpoint.

Spring Security builds its entire defense as an ordered chain of these Servlet Filters.`,
    codeSnippet: `// Basic Servlet Filter lifecycle
class SimpleLogFilter implements Filter {
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        // 1. BEFORE controller runs
        System.out.println("Incoming request");

        // 2. Pass request to the next filter (or controller)
        chain.doFilter(req, res);

        // 3. AFTER controller finishes (on the way back out)
        System.out.println("Outgoing response");
    }
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-FLT-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `DelegatingFilterProxy`, and why does the Servlet container need it?',
    answerMarkdown: `### Bridging Two Worlds

- The **Servlet container** (like Tomcat) starts up and manages standard Servlet \`Filter\`s, **not** Spring beans.
- Spring Security filters **are Spring beans** — they need dependency injection (repositories, JWT services, encoders).

\`DelegatingFilterProxy\` is a thin bridge registered with Tomcat. It has **no security logic** of its own; it simply looks up a Spring bean named \`springSecurityFilterChain\` in the Spring \`ApplicationContext\` and delegates every request to it.`,
    codeSnippet: `Tomcat Servlet Container
  -> DelegatingFilterProxy (Servlet Filter, lives in Tomcat)
       -> looks up Spring bean: "springSecurityFilterChain"
            -> FilterChainProxy (Spring Bean, lives in ApplicationContext)
                 -> SecurityFilterChain -> [Filter1, Filter2, Filter3, ...]`,
    codeLang: 'text',
    tags: ['Spring Security', 'Security Filters', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-FLT-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `FilterChainProxy`, and how does it relate to `SecurityFilterChain`?',
    answerMarkdown: `### The Traffic Controller of Spring Security

- **\`FilterChainProxy\`** is the single Spring bean (named \`springSecurityFilterChain\`) that holds a **list** of \`SecurityFilterChain\` objects.
- Each **\`SecurityFilterChain\`** has:
  1. A **request matcher** (e.g., \`/api/**\` or \`/admin/**\`).
  2. An ordered list of security **filters** to run for matching requests.

When a request arrives, \`FilterChainProxy\` picks the **first** \`SecurityFilterChain\` whose matcher returns \`true\` and runs only its filters.`,
    codeSnippet: `// Defining TWO separate SecurityFilterChains in one app
@Bean
@Order(1)
SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
    return http
        .securityMatcher("/api/**")
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .build();
}

@Bean
@Order(2)
SecurityFilterChain webChain(HttpSecurity http) throws Exception {
    return http // matches everything else (e.g. /login, /home)
        .formLogin(Customizer.withDefaults())
        .authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .build();
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-FLT-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why does the order of filters in the Spring Security filter chain matter?',
    answerMarkdown: `### Sequence Determines Behavior

Each filter assumes the previous filters already did their job:
1. \`SecurityContextHolderFilter\` loads/prepares the \`SecurityContext\` so later filters can store the authenticated user in it.
2. \`CorsFilter\` handles preflight \`OPTIONS\` requests **before** authentication rejects them.
3. Authentication filters (JWT / UsernamePassword) populate the user.
4. \`ExceptionTranslationFilter\` wraps downstream filters to catch \`AuthenticationException\` (401) and \`AccessDeniedException\` (403).
5. \`AuthorizationFilter\` runs **last** to check if the authenticated user has permission.

If \`AuthorizationFilter\` ran before your JWT filter, every request would look anonymous and return **403/401**!`,
    codeSnippet: `Request ->
  1. SecurityContextHolderFilter  (sets up empty/session context)
  2. CorsFilter                   (handles OPTIONS preflight)
  3. CsrfFilter                   (validates CSRF token on state-changing calls)
  4. LogoutFilter                 (handles /logout)
  5. Your JwtAuthFilter           (validates Bearer token -> sets Authentication)
  6. ExceptionTranslationFilter   (catches auth/access errors -> 401/403)
  7. AuthorizationFilter          (checks .hasRole() / .authenticated())
-> DispatcherServlet -> @RestController`,
    codeLang: 'text',
    tags: ['Spring Security', 'Security Filters', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-FLT-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `OncePerRequestFilter`, and why should custom security filters extend it?',
    answerMarkdown: `### Guaranteeing Single Execution

In Servlet apps, a single HTTP request can be **internally forwarded or dispatched** multiple times (for example, forwarding to \`/error\` or a JSP view).

- A plain \`Filter\` runs **again** on every forward/dispatch.
- **\`OncePerRequestFilter\`** tracks a request attribute marker and guarantees \`doFilterInternal()\` runs **at most once per request**.

For custom JWT parsing, logging, or rate-limiting filters, always extend \`OncePerRequestFilter\`.`,
    codeSnippet: `class JwtAuthFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {

        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            // validate token and set SecurityContextHolder
        }
        // Always continue the chain (unless rejecting immediately)
        chain.doFilter(request, response);
    }
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-006',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if a custom filter forgets to call `filterChain.doFilter(request, response)` and does not write a response?',
    options: [
      { id: 'A', text: 'Spring Security automatically calls the next filter after 5 seconds' },
      { id: 'B', text: 'The request stops right there and the client receives an empty 200 OK response' },
      { id: 'C', text: 'Tomcat throws a MissingChainException and returns 500' },
      { id: 'D', text: 'The controller still runs, just without authentication' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Stopping the Chain

Not calling \`chain.doFilter(request, response)\` short-circuits the pipeline:
- Neither the remaining filters nor your \`@RestController\` will execute.
- Because the filter didn't set a status code (like \`401\`) or write a body, the default Servlet response is an **empty 200 OK** — a very confusing bug in interviews and production!`,
    codeSnippet: `// BAD: forgot chain.doFilter() -> blank 200 OK, controller never runs
if (header == null) {
    return;
}

// GOOD: either reject explicitly OR continue the chain
if (header == null) {
    chain.doFilter(request, response);
    return;
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-FLT-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do `addFilterBefore()`, `addFilterAfter()`, and `addFilterAt()` work in `HttpSecurity`?',
    answerMarkdown: `### Placing Custom Filters Precisely

Spring Security requires every custom filter added to \`HttpSecurity\` to have a **known position** relative to a built-in filter:
- **\`addFilterBefore(custom, Target.class)\`**: runs right **before** \`Target\`. Most common for JWT filters (before \`UsernamePasswordAuthenticationFilter\`).
- **\`addFilterAfter(custom, Target.class)\`**: runs right **after** \`Target\`. Good for auditing/logging after authentication succeeds.
- **\`addFilterAt(custom, Target.class)\`**: places at the **same order** as \`Target\` (it does **not** replace \`Target\` — both run!).`,
    codeSnippet: `@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
        .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
        .addFilterAfter(auditFilter, AuthorizationFilter.class)
        .build();
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a Servlet Filter, a Spring MVC HandlerInterceptor, and Spring AOP?',
    answerMarkdown: `### Where Each One Lives

| Feature | Servlet Filter | HandlerInterceptor | Spring AOP |
|---|---|---|---|
| **Layer** | Servlet container (before DispatcherServlet) | Spring MVC (inside DispatcherServlet) | Spring Bean proxy (method level) |
| **Knows Controller/Method?** | No (only raw URL/headers) | Yes (\`HandlerMethod\`) | Yes (method args & return value) |
| **Spring Security runs here?** | **Yes** | No | Method security (\`@PreAuthorize\`) only |
| **Best for** | Auth, CORS, CSRF, logging raw HTTP | Request timing, MVC model enrichment | Transactions, \`@PreAuthorize\`, caching |`,
    codeSnippet: `HTTP Request
  -> Servlet Filter (Spring Security runs HERE)
    -> DispatcherServlet
      -> HandlerInterceptor.preHandle()
        -> Spring AOP proxy (@PreAuthorize / @Transactional)
          -> @RestController method`,
    codeLang: 'text',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does `ExceptionTranslationFilter` do, and why is it placed right before `AuthorizationFilter`?',
    answerMarkdown: `### Turning Security Exceptions into HTTP Responses

\`ExceptionTranslationFilter\` wraps the downstream filters (\`AuthorizationFilter\` and your controller) in a \`try/catch\`:
- Catches **\`AuthenticationException\`** (user not logged in) -> delegates to \`AuthenticationEntryPoint\` (returns **401 Unauthorized** or redirects to \`/login\`).
- Catches **\`AccessDeniedException\`** (user logged in, lacks role/permission) -> delegates to \`AccessDeniedHandler\` (returns **403 Forbidden**).

It **cannot** catch exceptions thrown by filters placed **before** it!`,
    codeSnippet: `// Custom JSON 401 and 403 handlers wired into ExceptionTranslationFilter
http.exceptionHandling(ex -> ex
    .authenticationEntryPoint((req, res, e) -> {
        res.setStatus(401);
        res.getWriter().write("{\\"error\\":\\"Unauthorized\\"}");
    })
    .accessDeniedHandler((req, res, e) -> {
        res.setStatus(403);
        res.getWriter().write("{\\"error\\":\\"Forbidden\\"}");
    })
);`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `UsernamePasswordAuthenticationFilter` responsible for?',
    answerMarkdown: `### Form Login Gatekeeper

\`UsernamePasswordAuthenticationFilter\` intercepts \`POST /login\` requests by default:
1. Extracts \`username\` and \`password\` form parameters.
2. Wraps them in an unauthenticated \`UsernamePasswordAuthenticationToken\`.
3. Hands that token to \`AuthenticationManager.authenticate(...)\`.
4. On success, saves the authenticated token in \`SecurityContextHolder\` and triggers \`AuthenticationSuccessHandler\`.
5. On failure, triggers \`AuthenticationFailureHandler\`.`,
    codeSnippet: `// Inside UsernamePasswordAuthenticationFilter (simplified)
String user = request.getParameter("username");
String pass = request.getParameter("password");

var token = UsernamePasswordAuthenticationToken.unauthenticated(user, pass);
Authentication auth = authenticationManager.authenticate(token);
// Success -> stored in SecurityContextHolder`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you skip a custom `OncePerRequestFilter` for public endpoints like `/auth/login` or `/actuator/health`?',
    answerMarkdown: `### Using \`shouldNotFilter()\`

Override \`shouldNotFilter(HttpServletRequest request)\` in \`OncePerRequestFilter\`. Return \`true\` for paths where your filter should not execute — cleaner and faster than checking paths inside \`doFilterInternal()\`.`,
    codeSnippet: `class JwtAuthFilter extends OncePerRequestFilter {
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();
        return path.startsWith("/auth/") || path.equals("/actuator/health");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        // Only runs on protected paths
        chain.doFilter(req, res);
    }
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `permitAll()` in `authorizeHttpRequests` and `WebSecurityCustomizer.ignoring()`?',
    answerMarkdown: `### Security Chain vs Total Bypass

- **\`permitAll()\`**: The request **still passes through** the entire Spring Security filter chain (CORS, CSRF, security headers, \`SecurityContext\`), and only the final authorization check allows anonymous access.
- **\`WebSecurityCustomizer.ignoring()\`**: The request **completely bypasses** Spring Security — no security headers, no CSRF, no \`SecurityContext\`. Only safe for truly static assets (\`/css/**\`, \`/images/**\`).`,
    codeSnippet: `// RECOMMENDED for public API endpoints (keeps security headers & CORS)
http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/public/**", "/auth/login").permitAll()
    .anyRequest().authenticated()
);

// ONLY for static files (no security headers added!)
@Bean
WebSecurityCustomizer webSecurityCustomizer() {
    return web -> web.ignoring().requestMatchers("/images/**", "/favicon.ico");
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Boot handle a custom filter that is annotated with `@Component`?',
    answerMarkdown: `### The Double-Registration Trap

When you annotate a \`Filter\` (or \`OncePerRequestFilter\`) with **\`@Component\`**, Spring Boot **automatically registers it** with the main Tomcat Servlet container filter chain — **even if you also added it to \`SecurityFilterChain\`**!

That means your filter runs **twice** per request (once outside Spring Security, once inside it), and even runs on \`permitAll()\` endpoints!`,
    codeSnippet: `// FIX 1: Do NOT put @Component on a security filter; instantiate it with new or @Bean method
// FIX 2: If it MUST be a Spring @Bean, disable Tomcat auto-registration:
@Bean
FilterRegistrationBean<JwtAuthFilter> disableAutoReg(JwtAuthFilter filter) {
    var reg = new FilterRegistrationBean<>(filter);
    reg.setEnabled(false); // stays ONLY inside SecurityFilterChain
    return reg;
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `SecurityContextHolderFilter` (which replaced `SecurityContextPersistenceFilter` in Spring Security 6)?',
    answerMarkdown: `### Loading Context Lazily

In Spring Security 5, \`SecurityContextPersistenceFilter\` eagerly loaded and always saved the \`SecurityContext\` on every request (even anonymous ones).

In **Spring Security 6+**, **\`SecurityContextHolderFilter\`**:
- Loads the \`SecurityContext\` **lazily** (deferred supplier) only when code actually reads it.
- Does **not** automatically save it — explicit saving happens only when \`securityContextRepository.saveContext(...)\` is called (e.g., on login).
- Clears \`SecurityContextHolder\` in a \`finally\` block after the request finishes so threads returned to the pool never leak user data.`,
    codeSnippet: `// Inside SecurityContextHolderFilter (conceptual)
try {
    SecurityContextHolder.setDeferredContext(supplier);
    chain.doFilter(request, response);
} finally {
    // Always wipe thread-local before returning thread to Tomcat pool!
    SecurityContextHolder.clearContext();
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters'],
  }),
  q({
    questionId: 'SB-SEC-FLT-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `@RestControllerAdvice` (`@ExceptionHandler`) is NOT catching a `ExpiredJwtException` thrown inside your `JwtAuthFilter`. Why, and how do you fix it?',
    answerMarkdown: `### Why \`@RestControllerAdvice\` Cannot See It

\`@RestControllerAdvice\` only catches exceptions thrown **inside \`DispatcherServlet\`** (interceptors and controllers). Your \`JwtAuthFilter\` runs **before** \`DispatcherServlet\`, so the exception escapes to Tomcat's default error page (often a raw 500)!

### Two Clean Fixes
1. **Write the 401 JSON response directly** in the filter's \`catch\` block and \`return\`.
2. **Delegate to \`HandlerExceptionResolver\`** so your existing \`@RestControllerAdvice\` handles it uniformly.`,
    codeSnippet: `// Fix 2: Delegate filter exception to Spring's HandlerExceptionResolver
try {
    String user = jwtService.validateAndExtract(token);
    // set SecurityContextHolder
    chain.doFilter(request, response);
} catch (JwtException ex) {
    // Forwards exception cleanly to @RestControllerAdvice!
    handlerExceptionResolver.resolveException(request, response, null, ex);
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-FLT-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You configured two `SecurityFilterChain` beans — one for `/api/**` and one default chain — but requests to `/api/orders` are hitting the default form-login chain instead. What went wrong?',
    answerMarkdown: `### Chain Ordering + Missing \`securityMatcher\`

\`FilterChainProxy\` iterates chains in **\`@Order\` sequence** (lowest number first) and stops at the **first match**.

If the default chain (with **no** \`securityMatcher\`, meaning it matches \`/**\`) has a higher priority (or no \`@Order\` while the other has \`@Order(2)\`), it swallows **every** request before the \`/api/**\` chain is ever checked!`,
    codeSnippet: `// WRONG: default chain matches everything first
@Bean @Order(1)
SecurityFilterChain defaultChain(HttpSecurity http) throws Exception { ... }
@Bean @Order(2)
SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
    return http.securityMatcher("/api/**").build(); // NEVER REACHED!
}

// RIGHT: more specific matcher MUST have lower @Order number
@Bean @Order(1)
SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
    return http.securityMatcher("/api/**").build();
}
@Bean @Order(2)
SecurityFilterChain defaultChain(HttpSecurity http) throws Exception { ... }`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-FLT-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your custom logging filter prints `"User: anonymous"` even for authenticated JWT requests. How do you fix this?',
    answerMarkdown: `### Placed Too Early in the Chain

If your logging filter is registered with \`addFilterBefore(logFilter, JwtAuthFilter.class)\` or runs at the servlet container level before \`FilterChainProxy\`, the \`JwtAuthFilter\` has **not yet validated the token or populated \`SecurityContextHolder\`**.

### Fix
Register the logging filter **after** your authentication filter (or after \`AuthorizationFilter\`).`,
    codeSnippet: `// WRONG: runs before JWT is parsed -> always sees anonymous
http.addFilterBefore(logFilter, UsernamePasswordAuthenticationFilter.class);

// RIGHT: runs AFTER JwtAuthFilter has populated SecurityContext
http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
    .addFilterAfter(logFilter, JwtAuthFilter.class);`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-FLT-018',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring Boot app uses a custom `JwtAuthFilter` that runs TWICE on every request — once even for `/public/health` despite `shouldNotFilter()`. What is the most likely cause?',
    answerMarkdown: `### \`@Component\` Auto-Registration

The filter is almost certainly annotated with \`@Component\` (or declared as a top-level \`@Bean\`). Spring Boot registers it as a **standalone Servlet filter** (outside \`SecurityFilterChain\`), AND you added it inside \`SecurityFilterChain\`.

Remove \`@Component\` or disable its \`FilterRegistrationBean\` (\`reg.setEnabled(false)\`).`,
    codeSnippet: `// Diagnosis: check startup logs or print the filter chain order
// FIX:
@Bean
FilterRegistrationBean<JwtAuthFilter> jwtFilterReg(JwtAuthFilter filter) {
    var bean = new FilterRegistrationBean<>(filter);
    bean.setEnabled(false); // do NOT register with Tomcat directly
    return bean;
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-FLT-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `AuthorizationFilter` rejects a request with 403, and you want to debug the exact order of filters executing for that URL. How do you inspect the active filter chain?',
    answerMarkdown: `### Turn On Security DEBUG Logging

Add one line to \`application.yml\` (never leave in production long-term, or use carefully) to print every single filter executed for each incoming request in exact order, along with the matched \`SecurityFilterChain\`.`,
    codeSnippet: `logging:
  level:
    org.springframework.security: DEBUG
    org.springframework.security.web.FilterChainProxy: DEBUG

# Sample console output:
# Securing GET /api/orders
# Invoking SecurityContextHolderFilter (1/12)
# Invoking CorsFilter (2/12)
# Invoking JwtAuthFilter (3/12)
# Invoking AuthorizationFilter (12/12)`,
    codeLang: 'yaml',
    tags: ['Spring Security', 'Security Filters', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-FLT-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your API allows async responses (`Callable` / `CompletableFuture` / `WebFlux` style) and after the controller returns on a worker thread, security checks fail or `SecurityContext` is lost. How does `SecurityContext` cross into async dispatch?',
    answerMarkdown: `### Async Servlet Dispatch & \`SecurityContext\`

When a Spring MVC controller returns a \`Callable\` or \`DeferredResult\`, the Servlet container releases the original HTTP thread and later dispatches the result on another thread.

- Spring Security's \`WebAsyncManagerIntegrationFilter\` automatically copies the \`SecurityContext\` to the async \`Callable\` thread.
- For manual \`ExecutorService\` / \`CompletableFuture\` threads, use \`DelegatingSecurityContextExecutorService\` (or pass values explicitly) because \`SecurityContextHolder\` is \`ThreadLocal\` by default.`,
    codeSnippet: `// Wrap an ExecutorService so tasks inherit the caller's SecurityContext
ExecutorService rawPool = Executors.newFixedThreadPool(4);
ExecutorService securedPool = new DelegatingSecurityContextExecutorService(rawPool);

// Inside the background task, SecurityContextHolder.getContext() now works!
CompletableFuture.supplyAsync(() -> {
    String user = SecurityContextHolder.getContext().getAuthentication().getName();
    return orderRepo.findByUser(user);
}, securedPool);`,
    codeLang: 'java',
    tags: ['Spring Security', 'Security Filters', 'Scenario'],
  }),
];
