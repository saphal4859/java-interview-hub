import type { Question } from '../types.js';

const TS = '2026-12-30T00:15:00.000Z';
const BATCH = 'SB-SEC-AA-20';
const CONCEPT = 'spring.spring-security.authentication-vs-authorization';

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
    groupName: 'Spring Security',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Security', 'Authentication', 'Authorization'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const AUTHENTICATION_VS_AUTHORIZATION_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SEC-AA-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Spring Security, and what happens the moment you add `spring-boot-starter-security` to a project?',
    hint: '**Zero-config lock-down!** The instant you add the starter, **ALL endpoints become authenticated by default** with a generated password printed in the startup logs, **CSRF protection turns on**, and **default security headers** are added!',
    mentalModel:
      'Think of Spring Security as **installing a locked front door and alarm system** automatically: nobody gets in until you explicitly define your **`SecurityFilterChain`** rules (`permitAll()` for `/login` and `/health`, `authenticated()` for everything else!).',
    answerMarkdown: [
      '- **Spring Security** is a powerful, customizable authentication and access-control framework for Java/Spring apps.',
      '- **Adding `spring-boot-starter-security` immediately:**',
      '  - Locks down **every endpoint** (redirects browser to `/login` or returns `401`).',
      '  - Creates a default user **`user`** with a random generated password logged at startup.',
      '  - Enables **CSRF protection**, **session fixation protection**, and secure HTTP headers (`X-Frame-Options`, `X-Content-Type-Options`).',
    ].join('\n'),
    codeSnippet: `// Spring Security 6 / Boot 3 configuration style (NO WebSecurityConfigurerAdapter — removed!):
@Configuration
@EnableWebSecurity
class SecurityConfig {
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable()) // Disable ONLY for stateless JWT REST APIs!
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**", "/actuator/health").permitAll()
                .anyRequest().authenticated()
            )
            .build();
    }
}`,
    rubric: ['Explains default lock-down, generated password, and Spring Security 6 SecurityFilterChain bean'],
  }),
  q({
    questionId: 'SB-SEC-AA-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Authentication (AuthN) and Authorization (AuthZ)?',
    hint: '**Authentication = “Who are you?” (`401 Unauthorized`)**. **Authorization = “What are you allowed to do?” (`403 Forbidden`)**!',
    mentalModel:
      'Airport analogy:\n- **Authentication (AuthN):** Showing your **passport** at the gate (*verifies your identity*).\n- **Authorization (AuthZ):** Checking your **boarding pass** to see if you can sit in **First Class or Economy** (*verifies your permissions*!).',
    answerMarkdown: [
      '| Aspect | Authentication (AuthN) | Authorization (AuthZ) |',
      '| --- | --- | --- |',
      '| **Question answered** | **Who are you?** | **What can you access?** |',
      '| **Runs when?** | **First** | **Second** (after AuthN) |',
      '| **Failure HTTP status** | **`401 Unauthorized`** | **`403 Forbidden`** |',
      '| **Examples** | Login (password), JWT check, OAuth2 | `hasRole("ADMIN")`, `@PreAuthorize` |',
    ].join('\n'),
    codeSnippet: `// 1. AuthN (Who are you?) -> fails with 401 Unauthorized
// 2. AuthZ (Allowed?)     -> fails with 403 Forbidden
http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/public/**").permitAll()        // Neither required
    .requestMatchers("/api/admin/**").hasRole("ADMIN")    // AuthN + AuthZ!
    .anyRequest().authenticated()                         // AuthN required
);`,
    rubric: ['Clearly contrasts Who-are-you vs What-can-you-do and 401 vs 403'],
  }),
  q({
    questionId: 'SB-SEC-AA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Principal, Credentials, and GrantedAuthority in Spring Security?',
    hint: '**Principal** = *who* (username/`UserDetails`). **Credentials** = *proof* (password/token — **wiped after login!**). **GrantedAuthority** = *permission/role* (`ROLE_ADMIN`, `ORDER_WRITE`).',
    mentalModel:
      'All three live right inside Spring Security’s **`Authentication`** object (`SecurityContextHolder.getContext().getAuthentication()`)!',
    answerMarkdown: [
      '- **`Principal`:** The authenticated user’s identity (often a `UserDetails` object, email, or `Jwt`).',
      '- **`Credentials`:** Secret proof (password/token) — erased to `null` after authentication to minimize leak risk.',
      '- **`GrantedAuthority`:** Individual permission or role (`ROLE_USER`, `ROLE_ADMIN`, `orders:read`).',
    ].join('\n'),
    codeSnippet: `Authentication auth = SecurityContextHolder.getContext().getAuthentication();
Object principal = auth.getPrincipal();       // UserDetails / username / Jwt
Object creds     = auth.getCredentials();     // null after login (erased for safety!)
var authorities  = auth.getAuthorities();     // [ROLE_USER, orders:read]`,
    rubric: ['Defines Principal, Credentials (erased post-auth), and GrantedAuthority'],
  }),
  q({
    questionId: 'SB-SEC-AA-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the `UserDetails` interface and `UserDetailsService` in Spring Security?',
    hint: '**`UserDetails`** represents a user account (username, hashed password, authorities, account locked/expired flags). **`UserDetailsService`** has **1 method: `loadUserByUsername(String username)`** to load it from your DB!',
    mentalModel:
      'Think of `UserDetailsService` as the **bridge between your PostgreSQL `users` table and Spring Security** — Spring never assumes your table schema!',
    answerMarkdown: [
      '- **`UserDetails`:** Holds username, **encoded** password, `Collection<GrantedAuthority>`, and 4 status flags (`enabled`, `accountNonExpired`, `credentialsNonExpired`, `accountNonLocked`).',
      '- **`UserDetailsService`:** Functional interface with **`loadUserByUsername(String username)`** (throws `UsernameNotFoundException`).',
    ].join('\n'),
    codeSnippet: `@Service
class CustomUserDetailsService implements UserDetailsService {
    private final UserRepository repo;
    CustomUserDetailsService(UserRepository repo) { this.repo = repo; }

    @Override
    public UserDetails loadUserByUsername(String email) {
        UserEntity user = repo.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
        return User.builder()
            .username(user.getEmail())
            .password(user.getPasswordHash()) // BCrypt hash from DB!
            .roles(user.getRole())            // Auto-prefixes "ROLE_"!
            .disabled(!user.isActive())
            .build();
    }
}`,
    rubric: ['Defines UserDetails fields and UserDetailsService.loadUserByUsername()'],
  }),
  q({
    questionId: 'SB-SEC-AA-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain the internal Spring Security Authentication architecture: `AuthenticationManager`, `ProviderManager`, and `AuthenticationProvider`.',
    hint: '**`AuthenticationManager`** (interface) → implemented by **`ProviderManager`** → loops through a list of **`AuthenticationProvider`s** (like **`DaoAuthenticationProvider`**, which calls `UserDetailsService` + `PasswordEncoder`)!',
    mentalModel:
      'Think of **`ProviderManager`** as a **manager with specialists**: you hand it a login token (`UsernamePasswordAuthenticationToken`), and it asks each specialist `AuthenticationProvider` *“Do you support this token type?”* — `DaoAuthenticationProvider` handles username/password, `JwtAuthenticationProvider` handles JWTs, `LdapAuthenticationProvider` handles LDAP!',
    answerMarkdown: [
      '- **`AuthenticationManager`:** Single method `authenticate(Authentication)` — entry point for login.',
      '- **`ProviderManager`:** Default implementation delegating to a list of `AuthenticationProvider`s.',
      '- **`AuthenticationProvider`:** Performs the actual verification (`supports(Class<?>)` + `authenticate()`).',
      '- **`DaoAuthenticationProvider`:** Standard DB login provider using `UserDetailsService` + `PasswordEncoder`.',
    ].join('\n'),
    codeSnippet: `// Flow inside LoginController:
Authentication unverified = UsernamePasswordAuthenticationToken.unauthenticated(email, rawPassword);
Authentication verified = authenticationManager.authenticate(unverified);
// ProviderManager -> DaoAuthenticationProvider -> UserDetailsService + PasswordEncoder.matches()!`,
    rubric: ['Traces AuthenticationManager -> ProviderManager -> AuthenticationProvider -> DaoAuthenticationProvider'],
  }),
  q({
    questionId: 'SB-SEC-AA-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `AuthenticationEntryPoint` vs `AccessDeniedHandler`?',
    hint: '**`AuthenticationEntryPoint`** handles **unauthenticated requests (`401 Unauthorized`)**. **`AccessDeniedHandler`** handles **authenticated users lacking permission (`403 Forbidden`)**!',
    mentalModel:
      'Use both to return **consistent JSON `ProblemDetail`** error bodies instead of blank responses or HTML login pages!',
    answerMarkdown: [
      '- **`AuthenticationEntryPoint`:** Invoked on **`401`** (no token / invalid token / not logged in).',
      '- **`AccessDeniedHandler`:** Invoked on **`403`** (logged in, missing required role/authority).',
    ].join('\n'),
    codeSnippet: `http.exceptionHandling(ex -> ex
    .authenticationEntryPoint((req, res, e) -> {
        res.setStatus(HttpServletResponse.SC_UNAUTHORIZED); // 401
        res.getWriter().write("{\"error\":\"Authentication required\"}");
    })
    .accessDeniedHandler((req, res, e) -> {
        res.setStatus(HttpServletResponse.SC_FORBIDDEN);    // 403
        res.getWriter().write("{\"error\":\"Access denied\"}");
    })
);`,
    rubric: ['Contrasts 401 AuthenticationEntryPoint vs 403 AccessDeniedHandler'],
  }),
  q({
    questionId: 'SB-SEC-AA-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between HTTP Basic, Session/Cookie Auth, and Stateless Token (JWT) Auth?',
    hint: '**HTTP Basic** = Base64 `user:pass` on every request (simple, dev/internal). **Session/Cookie** = server stores session + browser sends `JSESSIONID` cookie (stateful, needs Redis when scaled). **JWT** = self-contained signed token (`Authorization: Bearer ...`, **stateless**)!',
    mentalModel:
      'Match the auth style to the app:\n- **Server-rendered web app (Thymeleaf)?** → Session Cookie (`JSESSIONID`) + CSRF ON.\n- **SPA / Mobile app / Microservices REST API?** → Stateless **JWT** (`SessionCreationPolicy.STATELESS`).\n- **Simple internal tool?** → HTTP Basic over HTTPS.',
    answerMarkdown: [
      '- **HTTP Basic:** Sends Base64 `username:password` on every call (must use HTTPS!).',
      '- **Session Cookie:** Stateful server session; simple logout/revocation; needs **Redis** for multi-pod scaling.',
      '- **JWT Bearer:** Stateless, scales effortlessly across microservices; harder to revoke before expiry.',
    ].join('\n'),
    codeSnippet: `// Stateless REST API configuration:
http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS));`,
    rubric: ['Compares Basic, Session Cookie, and JWT across statefulness, scaling, and revocation'],
  }),
  q({
    questionId: 'SB-SEC-AA-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why was `WebSecurityConfigurerAdapter` removed in Spring Security 6 / Spring Boot 3?',
    hint: 'Moved from **inheritance** to **component-based `@Bean SecurityFilterChain` + Lambda DSL** — making configs modular, composable (multiple filter chains!), and easier to read!',
    mentalModel:
      'Older Spring tutorials still extend `WebSecurityConfigurerAdapter` (fails to compile in Boot 3!). Modern Spring Security 6 registers one or more **`@Bean SecurityFilterChain`** beans using the clean lambda DSL!',
    answerMarkdown: [
      '- Replaced by **`@Bean SecurityFilterChain`** (supports multiple chains via `@Order`).',
      '- Uses mandatory **Lambda DSL** (`http.csrf(csrf -> csrf.disable())`).',
      '- Expose `AuthenticationManager` via `AuthenticationConfiguration.getAuthenticationManager()`.',
    ].join('\n'),
    codeSnippet: `@Bean
AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
    return config.getAuthenticationManager();
}`,
    rubric: ['Explains shift from inheritance to SecurityFilterChain bean and Lambda DSL'],
  }),
  q({
    questionId: 'SB-SEC-AA-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `SessionCreationPolicy` in Spring Security, and what are its 4 values?',
    hint: '**`STATELESS`** (REST/JWT — never creates or uses `HttpSession`), **`IF_REQUIRED`** *(default)*, **`ALWAYS`**, and **`NEVER`**!',
    mentalModel:
      'Always set **`SessionCreationPolicy.STATELESS`** for JWT REST APIs — otherwise Spring silently creates server-side `HttpSession` objects and wastes RAM!',
    answerMarkdown: [
      '- **`STATELESS`:** Never creates or reads `HttpSession` (use for JWT APIs!).',
      '- **`IF_REQUIRED` *(default)*:** Creates session if needed (browser form login).',
      '- **`ALWAYS`:** Always creates a session.',
      '- **`NEVER`:** Never creates, but uses one if already present.',
    ].join('\n'),
    codeSnippet: `http.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS));`,
    rubric: ['Names all 4 SessionCreationPolicy values'],
  }),
  q({
    questionId: 'SB-SEC-AA-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `authenticated()`, `permitAll()`, and `anonymous()` in Spring Security?',
    hint: '**`permitAll()`** = **everyone** (logged in OR guest). **`authenticated()`** = **logged-in users only** (not anonymous!). **`anonymous()`** = **guests ONLY** (logged-in users get `403`!).',
    mentalModel:
      'Careful: **`permitAll()` still runs the Spring Security Filter Chain** (so if a logged-in user sends a JWT, `SecurityContext` is populated!). To skip filters entirely (static files only), use `WebSecurityCustomizer` — never for APIs!',
    answerMarkdown: [
      '- **`permitAll()`:** Allowed for all callers (authenticated or unauthenticated).',
      '- **`authenticated()`:** Requires non-anonymous authenticated user.',
      '- **`anonymous()`:** Allowed **only** for unauthenticated callers (e.g., registration page).',
    ].join('\n'),
    codeSnippet: `http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/actuator/health").permitAll()
    .requestMatchers("/api/auth/register").anonymous()
    .anyRequest().authenticated()
);`,
    rubric: ['Contrasts permitAll, authenticated, and anonymous'],
  }),
  // Scenario-based (6)
  q({
    questionId: 'SB-SEC-AA-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You added `spring-boot-starter-security` to an existing REST API, and suddenly your `POST /api/auth/login` endpoint returns `403 Forbidden` even before reaching your controller! Why?',
    hint: '**Spring Security enables CSRF protection by default!** For stateless REST APIs (JWT/Bearer tokens), disable CSRF with **`http.csrf(csrf -> csrf.disable())`** — and permit `/api/auth/**`!',
    mentalModel:
      'GET requests skip CSRF checks, so `GET` might return `401` while `POST /login` hits `CsrfFilter` first and immediately returns **`403 Forbidden`**!',
    answerMarkdown: [
      '- **Cause:** Default **CSRF protection** blocks `POST`/`PUT`/`DELETE` requests missing a CSRF token.',
      '- **Fix (stateless JWT API):** Disable CSRF (`csrf.disable()`) and allow `/api/auth/login` with `.permitAll()`.',
    ].join('\n'),
    codeSnippet: `http
    .csrf(csrf -> csrf.disable())
    .authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/auth/**").permitAll()
        .anyRequest().authenticated()
    );`,
    rubric: ['Identifies default CSRF blocking POST /login and fixes for stateless API'],
  }),
  q({
    questionId: 'SB-SEC-AA-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your login endpoint throws `BadCredentialsException` for a valid user, AND `DaoAuthenticationProvider` uses a custom `UserDetailsService`. What do you check first?',
    hint: 'Check **(1) Password in DB is encoded with the SAME `PasswordEncoder`** (e.g., BCrypt — never plain text!), **(2) `user.isEnabled()` / `accountNonLocked` flags**, **(3) Exact username/email case sensitivity**!',
    mentalModel:
      'Top real-world bug: developer seeded DB with plain text `"password123"` while Spring Security checks **`BCryptPasswordEncoder.matches("password123", dbValue)`** — always returns `false` → `BadCredentialsException`!',
    answerMarkdown: [
      '- **1.** Confirm DB stores a **BCrypt hash**, not plain text (and matches the `PasswordEncoder` bean).',
      '- **2.** Confirm `UserDetailsService` loads the exact right record (trim/lowercase email).',
      '- **3.** Check `enabled`, `accountNonLocked`, `accountNonExpired`, `credentialsNonExpired` flags.',
    ].join('\n'),
    codeSnippet: `// Never return raw password in UserDetails!
// Store passwordEncoder.encode("secret123") in DB during signup.`,
    rubric: ['Checks PasswordEncoder mismatch, plain text DB seed, and UserDetails flags'],
  }),
  q({
    questionId: 'SB-SEC-AA-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You expose `POST /api/login` returning **“Email not found”** vs **“Wrong password”** in error messages. Why is that a security vulnerability?',
    hint: '**User Enumeration attack!** Attackers test millions of emails to discover registered accounts. Always return ONE generic message: **`"Invalid email or password"`** (`401`)!',
    mentalModel:
      'Spring Security’s `DaoAuthenticationProvider` hides `UsernameNotFoundException` as `BadCredentialsException` by default for this exact reason (`hideUserNotFoundExceptions = true`)!',
    answerMarkdown: [
      '- **Risk:** **User enumeration** allows attackers to harvest valid customer emails.',
      '- **Fix:** Always return **`401 Unauthorized`** with a generic message (`"Invalid email or password"`).',
    ].join('\n'),
    codeSnippet: `@ExceptionHandler({BadCredentialsException.class, UsernameNotFoundException.class})
ProblemDetail handleBadLogin() {
    return ProblemDetail.forStatusAndDetail(
        HttpStatus.UNAUTHORIZED, "Invalid email or password"); // Never reveal which failed!
}`,
    rubric: ['Names user enumeration vulnerability and returns generic 401 message'],
  }),
  q({
    questionId: 'SB-SEC-AA-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user enters the wrong password 500 times/minute on `POST /api/login` (brute-force / credential stuffing). How do you stop it?',
    hint: 'Combine **account lockout / exponential backoff**, **IP + username rate limiting (Redis/Bucket4j → `429`)**, **strong password hashing (BCrypt/Argon2)**, and **optional MFA**!',
    mentalModel:
      'Track failed attempts per `(ip, email)` in Redis with TTL — lock temporarily (e.g., 15 min) after 5 consecutive failures, and alert security on spikes!',
    answerMarkdown: [
      '- Rate-limit `POST /api/login` per **IP and account** via Gateway / Redis Bucket4j (`429`).',
      '- Temporary **account lockout** (e.g., 5 fails → 15-min cooldown) + **MFA** for sensitive accounts.',
      '- Use slow adaptive hashing (**BCrypt / Argon2**).',
    ].join('\n'),
    codeSnippet: `// Redis counter key: "login:fail:" + email (TTL 15 min)
// After 5 failures -> throw LockedException -> HTTP 429 / 423 Locked!`,
    rubric: ['Combines rate limiting, temporary lockout, adaptive hashing, and MFA'],
  }),
  q({
    questionId: 'SB-SEC-AA-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app has BOTH a public REST API (`/api/**`, stateless JWT) AND an internal admin web console (`/admin/**`, form login + session). How do you configure both cleanly?',
    hint: 'Declare **TWO `@Bean SecurityFilterChain` beans** with **`@Order(1)` (matching `securityMatcher("/api/**")`)** and **`@Order(2)` (handling `/admin/**` form login)**!',
    mentalModel:
      'Spring Security 6 shines here: each `SecurityFilterChain` is completely isolated with its own CSRF, session policy, and auth rules!',
    answerMarkdown: [
      '- Define **`@Order(1) SecurityFilterChain`** with `.securityMatcher("/api/**")` (stateless JWT, CSRF off).',
      '- Define **`@Order(2) SecurityFilterChain`** for `/admin/**` (form login, sessions, CSRF on).',
    ].join('\n'),
    codeSnippet: `@Bean @Order(1)
SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
    return http.securityMatcher("/api/**")
        .csrf(c -> c.disable())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .build();
}

@Bean @Order(2)
SecurityFilterChain adminChain(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().hasRole("ADMIN"))
        .formLogin(Customizer.withDefaults())
        .build();
}`,
    rubric: ['Uses multiple @Order SecurityFilterChain beans with securityMatcher'],
  }),
  q({
    questionId: 'SB-SEC-AA-016',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A regular user authenticated with a valid JWT changes the URL from `/api/orders/101` (their order) to `/api/orders/102` (someone else’s order) and successfully reads it! What vulnerability is this?',
    hint: '**IDOR / Broken Object Level Authorization (BOLA — OWASP API1)!** Authentication passed, **object-level authorization was missing!** Fix by **scoping every DB query to `currentUserId`** (e.g., `findByIdAndOwnerId(orderId, userId)`)!',
    mentalModel:
      'Role checks (`hasRole("USER")`) are **NOT enough** — you must verify the logged-in user **actually owns the specific resource ID** they’re requesting!',
    answerMarkdown: [
      '- **Vulnerability:** **BOLA / IDOR** (OWASP API1 — #1 API vulnerability worldwide).',
      '- **Fix:** Always include `ownerId` / `tenantId` in repository queries (`findByIdAndUserId(id, currentUserId)`) or use `@PostAuthorize("returnObject.ownerId == authentication.name")`.',
    ].join('\n'),
    codeSnippet: `// BAD: ignores who owns order 102!
// Order order = repo.findById(orderId).orElseThrow();

// GOOD: enforces ownership right inside the DB query!
Order order = repo.findByIdAndOwnerId(orderId, currentUserId)
    .orElseThrow(() -> new OrderNotFoundException(orderId)); // 404 prevents ID probing!`,
    rubric: ['Names IDOR/BOLA (OWASP API1) and enforces ownership in DB query'],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-SEC-AA-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What HTTP status code should Spring Security return when an AUTHENTICATED user lacks the `ADMIN` role required for `/api/admin`?',
    hint: 'AuthN passed, AuthZ failed!',
    mentalModel: 'Authentication passed, Authorization failed → **`403 Forbidden`**.',
    answerMarkdown: '**`403 Forbidden`**.',
    codeSnippet: `// Unauthenticated -> 401 Unauthorized
// Authenticated, missing role -> 403 Forbidden`,
    options: [
      { id: 'A', text: '401 Unauthorized' },
      { id: 'B', text: '403 Forbidden' },
      { id: 'C', text: '404 Not Found' },
      { id: 'D', text: '400 Bad Request' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows AuthZ failure returns 403'],
    tags: ['Spring Security', 'Authorization', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-AA-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which `SessionCreationPolicy` should you configure for a stateless JWT REST API?',
    hint: 'No `HttpSession`!',
    mentalModel: '**`SessionCreationPolicy.STATELESS`** ensures Spring Security never creates or uses an `HttpSession`.',
    answerMarkdown: '**`SessionCreationPolicy.STATELESS`**.',
    codeSnippet: `http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS));`,
    options: [
      { id: 'A', text: 'ALWAYS' },
      { id: 'B', text: 'IF_REQUIRED' },
      { id: 'C', text: 'NEVER' },
      { id: 'D', text: 'STATELESS' },
    ],
    correctAnswers: ['D'],
    rubric: ['Knows STATELESS policy for JWT APIs'],
    tags: ['Spring Security', 'JWT', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-AA-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which class delegates authentication requests to a list of `AuthenticationProvider` implementations (like `DaoAuthenticationProvider`)?',
    hint: 'Provider...?',
    mentalModel: '**`ProviderManager`** is the default `AuthenticationManager` implementation that iterates through configured `AuthenticationProvider`s.',
    answerMarkdown: '**`ProviderManager`**.',
    codeSnippet: `// AuthenticationManager -> ProviderManager -> DaoAuthenticationProvider`,
    options: [
      { id: 'A', text: 'SecurityContextHolder' },
      { id: 'B', text: 'ProviderManager' },
      { id: 'C', text: 'OncePerRequestFilter' },
      { id: 'D', text: 'UserDetailsManager' },
    ],
    correctAnswers: ['B'],
    rubric: ['Names ProviderManager'],
    tags: ['Spring Security', 'Architecture', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-AA-020',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens to a user’s password inside `Authentication.getCredentials()` after successful authentication in Spring Security?',
    hint: 'Memory safety best practice!',
    mentalModel: '`ProviderManager` calls `eraseCredentials()` so `getCredentials()` returns **`null`** after authentication succeeds.',
    answerMarkdown: 'It is **erased (`null`)** by `ProviderManager` to avoid keeping plaintext passwords in memory.',
    codeSnippet: `// After authenticate(): auth.getCredentials() == null!`,
    options: [
      { id: 'A', text: 'Stored as plaintext for the session lifetime' },
      { id: 'B', text: 'Erased to null by default' },
      { id: 'C', text: 'Encrypted with AES-256 and logged' },
      { id: 'D', text: 'Returned in the HTTP Authorization header' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows credentials are erased after auth'],
    tags: ['Spring Security', 'Authentication', 'MCQ'],
  }),
];
