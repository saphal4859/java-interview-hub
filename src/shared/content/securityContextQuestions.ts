import type { Question } from '../types.js';

const TS = '2026-12-30T00:15:00.000Z';
const BATCH = 'SB-SEC-CTX-20';
const CONCEPT = 'spring.spring-security.securitycontext';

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
    tags: ['Spring Security', 'SecurityContext'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SECURITY_CONTEXT_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SEC-CTX-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `SecurityContext`, and what is stored inside it?',
    answerMarkdown: `### Foundation: The Current User's ID Badge

Once a user logs in (via session cookie, JWT, Basic Auth, or OAuth2), Spring Security needs a single place to keep their identity for the rest of the request.

- **\`SecurityContext\`** is a simple wrapper object that holds **one** \`Authentication\` object for the current user.
- Think of the **Russian Nesting Dolls**:
  1. \`SecurityContextHolder\` (outer shelf / static accessor)
  2. \`SecurityContext\` (the badge holder)
  3. \`Authentication\` (the ID card containing Principal, Credentials, Authorities)`,
    codeSnippet: `// Accessing the currently logged-in user anywhere in your code
SecurityContext context = SecurityContextHolder.getContext();
Authentication auth = context.getAuthentication();

if (auth != null && auth.isAuthenticated()) {
    String username = auth.getName();
    var roles = auth.getAuthorities(); // e.g. [ROLE_USER]
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CTX-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `SecurityContextHolder`, and how does it isolate one user from another?',
    answerMarkdown: `### Why User A Never Sees User B's Data

By default, \`SecurityContextHolder\` uses a **\`ThreadLocal\`** strategy (\`MODE_THREADLOCAL\`).

- Each incoming HTTP request runs on its own servlet thread.
- Thread 1 has its own private \`SecurityContext\` (Alice).
- Thread 2 has its own private \`SecurityContext\` (Bob).
- Neither thread can read the other's \`SecurityContext\`!`,
    codeSnippet: `// Default strategy inside SecurityContextHolder
SecurityContextHolder.setStrategyName(SecurityContextHolder.MODE_THREADLOCAL);

// Thread 1 (Alice) calling getContext() -> Alice's Authentication
// Thread 2 (Bob)   calling getContext() -> Bob's Authentication`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CTX-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the key fields inside the `Authentication` object?',
    answerMarkdown: `### The Four Parts of an \`Authentication\` Card

1. **\`getPrincipal()\`**: **Who** the user is (typically a \`UserDetails\` object, \`Jwt\`, \`OAuth2User\`, or username \`String\`).
2. **\`getCredentials()\`**: **Proof** of identity (password — cleared/erased to \`null\` after login for safety!).
3. **\`getAuthorities()\`**: **What** they can do (collection of \`GrantedAuthority\`, e.g., \`ROLE_ADMIN\`, \`ORDER_READ\`).
4. **\`isAuthenticated()\`**: Boolean indicating whether authentication succeeded.`,
    codeSnippet: `Authentication auth = SecurityContextHolder.getContext().getAuthentication();

Object principal = auth.getPrincipal();       // UserDetails or String
Object creds = auth.getCredentials();         // null after authentication!
var authorities = auth.getAuthorities();      // [ROLE_USER, ORDER_READ]
boolean verified = auth.isAuthenticated();    // true`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CTX-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `Principal` vs `Authentication` vs `UserDetails`?',
    answerMarkdown: `### Clearing Up the 3 Most Confused Names

- **\`java.security.Principal\`**: Standard Java interface with just one method: \`getName()\`.
- **\`Authentication\`**: Spring Security sub-interface of \`Principal\` — adds \`getAuthorities()\`, \`getCredentials()\`, \`getDetails()\`, and \`isAuthenticated()\`.
- **\`UserDetails\`**: Your user **record** loaded from the database (username, hashed password, authorities, \`isAccountNonLocked()\`, etc.). Usually stored as \`authentication.getPrincipal()\`.`,
    codeSnippet: `// In a controller, you can inject Principal or Authentication directly
@GetMapping("/me")
public String me(Authentication auth) {
    // auth IS a Principal, and auth.getPrincipal() is usually UserDetails
    UserDetails user = (UserDetails) auth.getPrincipal();
    return user.getUsername() + " -> " + user.getAuthorities();
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CTX-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the cleanest way to get the current user inside a `@RestController`?',
    answerMarkdown: `### Prefer Method Parameters Over Static Lookups

Injecting \`Authentication\` or \`@AuthenticationPrincipal\` makes controllers **much easier to unit test** and removes the hidden dependency on static \`SecurityContextHolder.getContext()\`.`,
    codeSnippet: `// Option 1: @AuthenticationPrincipal gives you your exact UserDetails/Jwt type
@GetMapping("/profile")
public ProfileDto profile(@AuthenticationPrincipal CustomUser user) {
    return profileService.findById(user.getId());
}

// Option 2: Standard Authentication parameter
@GetMapping("/whoami")
public String whoami(Authentication auth) {
    return auth.getName();
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CTX-006',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which `SecurityContextHolder` strategy is used by default in Spring Security?',
    options: [
      { id: 'A', text: 'MODE_GLOBAL (shared across the entire JVM)' },
      { id: 'B', text: 'MODE_THREADLOCAL (one context per thread)' },
      { id: 'C', text: 'MODE_INHERITABLETHREADLOCAL (always copied to child threads)' },
      { id: 'D', text: 'MODE_SESSION (stored only inside HttpSession)' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Default Is \`MODE_THREADLOCAL\`

Each thread holds its own isolated \`SecurityContext\`. \`MODE_GLOBAL\` is only for standalone desktop apps (single user per JVM). \`MODE_INHERITABLETHREADLOCAL\` is **not** the default because thread pools reuse threads, which can leak user context!`,
    codeSnippet: `// Safe default for multi-user web servers:
// MODE_THREADLOCAL -> isolated per request thread`,
    codeLang: 'text',
    tags: ['Spring Security', 'SecurityContext', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-CTX-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the three built-in `SecurityContextHolder` strategies, and when is each used?',
    answerMarkdown: `### Comparing the Three Modes

1. **\`MODE_THREADLOCAL\`** (default): Each thread has its own context. Best for standard servlet web apps.
2. **\`MODE_INHERITABLETHREADLOCAL\`**: Child threads spawned via \`new Thread(...)\` inherit the parent thread's context. **Dangerous with thread pools** because pooled threads are reused across different users!
3. **\`MODE_GLOBAL\`**: A single static context shared by **every** thread in the JVM. Used only in non-web standalone apps (e.g., Swing/CLI).`,
    codeSnippet: `// Setting strategy at startup (rarely changed from MODE_THREADLOCAL)
SecurityContextHolder.setStrategyName(SecurityContextHolder.MODE_INHERITABLETHREADLOCAL);

// Better alternative for thread pools: keep MODE_THREADLOCAL and wrap executors:
ExecutorService pool = new DelegatingSecurityContextExecutorService(Executors.newFixedThreadPool(4));`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext'],
  }),
  q({
    questionId: 'SB-SEC-CTX-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why should you call `SecurityContextHolder.createEmptyContext()` instead of mutating `SecurityContextHolder.getContext()` directly?',
    answerMarkdown: `### Avoiding Race Conditions

In Spring Security's official docs, mutating \`SecurityContextHolder.getContext().setAuthentication(auth)\` can cause a **subtle race condition** across threads if the context instance is shared or reused.

Instead:
1. Call \`SecurityContextHolder.createEmptyContext()\` to get a brand-new instance.
2. Set your \`Authentication\` on it.
3. Pass it to \`SecurityContextHolder.setContext(context)\`.`,
    codeSnippet: `// BAD: mutates existing context instance
SecurityContextHolder.getContext().setAuthentication(authToken);

// GOOD (Spring Security best practice)
SecurityContext context = SecurityContextHolder.createEmptyContext();
context.setAuthentication(authToken);
SecurityContextHolder.setContext(context);`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext'],
  }),
  q({
    questionId: 'SB-SEC-CTX-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `SecurityContext` get persisted between requests in a stateful session app vs a stateless JWT app?',
    answerMarkdown: `### \`SecurityContextRepository\`

- **Stateful (session-based)**: \`HttpSessionSecurityContextRepository\` saves the \`SecurityContext\` inside \`HttpSession\` (under key \`SPRING_SECURITY_CONTEXT\`) so future requests with the \`JSESSIONID\` cookie restore it automatically.
- **Stateless (JWT API)**: \`NullSecurityContextRepository\` is used — nothing is saved on the server! Every request must send its \`Authorization: Bearer <token>\` header so \`JwtAuthFilter\` rebuilds the \`SecurityContext\` fresh.`,
    codeSnippet: `// Stateless JWT configuration (Spring Security 6+)
http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .securityContext(ctx -> ctx
        .securityContextRepository(new NullSecurityContextRepository())
    );`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext'],
  }),
  q({
    questionId: 'SB-SEC-CTX-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `AnonymousAuthenticationToken`, and why does Spring Security create one for unauthenticated users?',
    answerMarkdown: `### Never Null in \`AuthorizationFilter\`

When a visitor hits a \`permitAll()\` endpoint without logging in, Spring Security's \`AnonymousAuthenticationFilter\` populates \`SecurityContext\` with an **\`AnonymousAuthenticationToken\`** (principal = \`"anonymousUser"\`, role = \`ROLE_ANONYMOUS\`).

Why? So downstream code doesn't have to do \`if (auth != null)\` everywhere — it treats "anonymous" simply as a user with very limited permissions!`,
    codeSnippet: `// Common bug: checking only auth.isAuthenticated()!
// AnonymousAuthenticationToken.isAuthenticated() returns TRUE!

// RIGHT way to check if a REAL user is logged in:
boolean isRealUser = auth != null
    && auth.isAuthenticated()
    && !(auth instanceof AnonymousAuthenticationToken);`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext'],
  }),
  q({
    questionId: 'SB-SEC-CTX-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why must `SecurityContextHolder.clearContext()` be called after a request (or background job) finishes?',
    answerMarkdown: `### Preventing Cross-User Data Leaks

Tomcat and \`ExecutorService\` **reuse threads** from a pool instead of destroying them.

If Alice's request finishes and her \`ThreadLocal\` \`SecurityContext\` isn't cleared, the **very next request** assigned to that thread (even Bob's or an unauthenticated request!) could accidentally see **Alice's identity and roles**!

- For HTTP requests, \`SecurityContextHolderFilter\` clears it in a \`finally\` block.
- For manual background jobs or tests, always clear it yourself in \`finally\`.`,
    codeSnippet: `try {
    SecurityContext ctx = SecurityContextHolder.createEmptyContext();
    ctx.setAuthentication(jobAuth);
    SecurityContextHolder.setContext(ctx);
    runBatchTask();
} finally {
    // CRITICAL: never leave auth on a pooled thread
    SecurityContextHolder.clearContext();
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext'],
  }),
  q({
    questionId: 'SB-SEC-CTX-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Security clear sensitive credentials (`password`) after authentication?',
    answerMarkdown: `### \`CredentialsContainer.eraseCredentials()\`

After \`AuthenticationManager\` verifies the password, \`ProviderManager\` automatically calls \`eraseCredentials()\` on the \`Authentication\` (and on \`UserDetails\` if it implements \`CredentialsContainer\`).

This wipes the password from memory (\`null\`) so it can't be accidentally logged, serialized to JSON, or leaked in a heap dump.`,
    codeSnippet: `// After authentication succeeds:
Authentication auth = authenticationManager.authenticate(token);
Object creds = auth.getCredentials(); // -> null (erased by ProviderManager!)`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext'],
  }),
  q({
    questionId: 'SB-SEC-CTX-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `SecurityContext` work in Spring Security 6 when you authenticate manually inside a controller or custom filter?',
    answerMarkdown: `### Explicit Save Required in Spring Security 6+

In Spring Security 5, setting \`SecurityContextHolder.setContext(ctx)\` automatically saved it to the \`HttpSession\` at the end of the request.

In **Spring Security 6+**, that automatic save was removed for performance. If you use **sessions** and authenticate manually in a custom \`/login\` controller, you **must** explicitly call \`securityContextRepository.saveContext(context, request, response)\` — otherwise the next request will be unauthenticated!`,
    codeSnippet: `// Manual login inside a controller (session-based app, Spring Security 6+)
Authentication auth = authManager.authenticate(
    UsernamePasswordAuthenticationToken.unauthenticated(req.email(), req.password())
);
SecurityContext context = SecurityContextHolder.createEmptyContext();
context.setAuthentication(auth);
SecurityContextHolder.setContext(context);

// REQUIRED in Spring Security 6+ for session persistence:
securityContextRepository.saveContext(context, request, response);`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext'],
  }),
  q({
    questionId: 'SB-SEC-CTX-014',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'How do you access the logged-in user inside a `@Scheduled` job or background `@Async` method?',
    answerMarkdown: `### No HTTP Thread = No Context

- **\`@Scheduled\`**: Runs on a scheduler thread with **no HTTP request**, so \`SecurityContextHolder.getContext().getAuthentication()\` is **\`null\`**. You must either pass system context explicitly or set a temporary service \`Authentication\` in a \`try/finally\`.
- **\`@Async\`**: Runs on a separate thread pool. Wrap the \`Executor\` with \`DelegatingSecurityContextAsyncTaskExecutor\` to copy the caller's \`SecurityContext\` safely.`,
    codeSnippet: `@Bean
Executor taskExecutor() {
    ThreadPoolTaskExecutor pool = new ThreadPoolTaskExecutor();
    pool.setCorePoolSize(4);
    pool.initialize();
    // Automatically propagates SecurityContext to @Async methods
    return new DelegatingSecurityContextAsyncTaskExecutor(pool);
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext'],
  }),
  q({
    questionId: 'SB-SEC-CTX-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: In a service method you call `SecurityContextHolder.getContext().getAuthentication().isAuthenticated()` to block guests, yet anonymous users are still getting through. Why?',
    answerMarkdown: `### The \`AnonymousAuthenticationToken\` Trap

\`AnonymousAuthenticationToken\` extends \`AbstractAuthenticationToken\` and its \`isAuthenticated()\` returns **\`true\`**!

So checking only \`isAuthenticated()\` treats guests as logged-in users.`,
    codeSnippet: `// BUG: passes for anonymousUser!
if (auth.isAuthenticated()) {
    return secretData;
}

// FIX: exclude AnonymousAuthenticationToken
if (auth != null && auth.isAuthenticated()
        && !(auth instanceof AnonymousAuthenticationToken)) {
    return secretData;
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CTX-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Inside a controller you spawn `CompletableFuture.supplyAsync(() -> auditService.getCurrentUser())`, and it throws `NullPointerException` because `SecurityContextHolder.getContext().getAuthentication()` is `null`. How do you fix it?',
    answerMarkdown: `### \`ThreadLocal\` Does Not Jump Threads

\`CompletableFuture.supplyAsync()\` runs on \`ForkJoinPool.commonPool()\` — a completely different thread that has an empty \`SecurityContext\`.

### Best Fix
Either **capture the username before going async** (simplest & safest!) or wrap a dedicated executor with \`DelegatingSecurityContextExecutorService\`.`,
    codeSnippet: `// BEST & SIMPLEST: capture the value on the request thread
String username = auth.getName();
CompletableFuture.supplyAsync(() -> auditService.logForUser(username));

// OR: wrap a custom ExecutorService
ExecutorService secured = new DelegatingSecurityContextExecutorService(pool);
CompletableFuture.supplyAsync(() -> auditService.getCurrentUser(), secured);`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CTX-017',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Someone switched `SecurityContextHolder` to `MODE_INHERITABLETHREADLOCAL` to fix `@Async`, and now in production User A occasionally sees User B\'s orders. Why?',
    answerMarkdown: `### Stale Context on Pooled Threads

\`InheritableThreadLocal\` copies the parent thread's value **only when a worker thread is first created**, **not** when a pooled thread is reused for a later task!

If thread \`worker-1\` was created while handling **User B**, it keeps User B's \`SecurityContext\` cached forever until overwritten or cleared.

### Fix
Switch back to \`MODE_THREADLOCAL\` and use \`DelegatingSecurityContextAsyncTaskExecutor\` (which copies and clears on every task execution).`,
    codeSnippet: `// NEVER use MODE_INHERITABLETHREADLOCAL with thread pools!
// Instead keep default MODE_THREADLOCAL + DelegatingSecurityContextAsyncTaskExecutor`,
    codeLang: 'text',
    tags: ['Spring Security', 'SecurityContext', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CTX-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: After upgrading from Spring Boot 2 (Security 5) to Spring Boot 3 (Security 6), your custom `/api/login` endpoint returns 200 OK, but the very next request is rejected with 401. Why?',
    answerMarkdown: `### Missing Explicit \`saveContext()\`

In Spring Security 6, \`SecurityContextPersistenceFilter\` was replaced by \`SecurityContextHolderFilter\`, which **no longer auto-saves** \`SecurityContext\` to the \`HttpSession\`.

You must inject \`SecurityContextRepository\` (e.g., \`HttpSessionSecurityContextRepository\`) and call \`saveContext(context, request, response)\` right after authenticating.`,
    codeSnippet: `// Add this line after setting SecurityContextHolder in custom login controller
private final SecurityContextRepository repo = new HttpSessionSecurityContextRepository();

SecurityContext ctx = SecurityContextHolder.createEmptyContext();
ctx.setAuthentication(auth);
SecurityContextHolder.setContext(ctx);
repo.saveContext(ctx, request, response); // <-- Spring Security 6 fix!`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CTX-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to write a unit test for a controller method using `@AuthenticationPrincipal CustomUser user` without starting the whole app or hitting a database. How do you populate the `SecurityContext` in tests?',
    answerMarkdown: `### Using \`@WithMockUser\` or \`@WithUserDetails\`

Spring Security Test gives you clean annotations and \`SecurityMockMvcRequestPostProcessors\`:
- **\`@WithMockUser(username = "alice", roles = {"ADMIN"})\`**: populates a fake \`SecurityContext\` automatically for the test.
- **\`MockMvc\` \`with(user(customUser))\`**: injects your exact \`CustomUser\` object so \`@AuthenticationPrincipal\` receives it!`,
    codeSnippet: `// Test with exact CustomUser principal via MockMvc
CustomUser alice = new CustomUser(42L, "alice", List.of(new SimpleGrantedAuthority("ROLE_USER")));

mockMvc.perform(get("/profile").with(user(alice)))
    .andExpect(status().isOk())
    .andExpect(jsonPath("$.username").value("alice"));`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CTX-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user\'s role is changed from `USER` to `ADMIN` in the database while they are logged in with a session cookie, but they still get 403 until they log out and back in. Why?',
    answerMarkdown: `### Cached \`Authentication\` in \`SecurityContext\`

The \`Authentication\` object stored inside \`HttpSession\` (or baked into a JWT) is a **snapshot** taken at login time. Spring Security does **not** re-query the database on every request to save DB load.

### Fixes
- **Session apps**: Reload \`UserDetails\` and save a fresh \`UsernamePasswordAuthenticationToken\` into \`SecurityContext\` (or invalidate the user's session in \`SessionRegistry\` to force re-login).
- **JWT apps**: Keep access tokens short-lived (5–15 min) so new roles appear on refresh.`,
    codeSnippet: `// Refreshing Authentication for the current session immediately
UserDetails updated = userDetailsService.loadUserByUsername(auth.getName());
Authentication newAuth = UsernamePasswordAuthenticationToken.authenticated(
    updated, null, updated.getAuthorities()
);
SecurityContext ctx = SecurityContextHolder.createEmptyContext();
ctx.setAuthentication(newAuth);
SecurityContextHolder.setContext(ctx);
securityContextRepository.saveContext(ctx, request, response);`,
    codeLang: 'java',
    tags: ['Spring Security', 'SecurityContext', 'Scenario'],
  }),
];
