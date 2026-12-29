import type { Question } from '../types.js';

const TS = '2026-12-30T00:18:00.000Z';
const BATCH = 'SB-SEC-RBAC-20';
const CONCEPT = 'spring.spring-security.role-based-access-control';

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
    tags: ['Spring Security', 'RBAC', '@PreAuthorize'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const RBAC_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SEC-RBAC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is Role-Based Access Control (RBAC), and how does it compare with Fine-Grained Permission/Authority-based access control?',
    hint: '**RBAC** assigns permissions to **roles** (`ADMIN`, `MANAGER`, `USER`) and roles to users. **Fine-grained authorities** check exact actions (`orders:delete`, `invoices:export`) so changing a role’s permissions **never requires editing `@PreAuthorize` everywhere!**',
    mentalModel:
      'Start with RBAC for simplicity (`USER`, `ADMIN`). As apps grow to 10+ roles (`SUPPORT_L1`, `SUPPORT_L2`, `FINANCE_READ`), **check permissions/authorities in code** (`hasAuthority("order:refund")`) and map Roles → Permissions in the database!',
    answerMarkdown: [
      '- **RBAC:** `User → Role → Access` (e.g., `hasRole("ADMIN")`). Simple & great for small/medium apps.',
      '- **Permission-based:** `User → Role → Authorities → Access` (e.g., `hasAuthority("order:refund")`). Scales cleanly without rewriting code when roles evolve!',
      '- **ABAC (Attribute-Based):** Checks resource/user/context attributes (e.g., `ownerId == currentUser`, region, time of day).',
    ].join('\n'),
    codeSnippet: `// Coarse RBAC:
@PreAuthorize("hasRole(\x27ADMIN\x27)")
void deleteAllOrders() {}

// Scalable Permission-based:
@PreAuthorize("hasAuthority(\x27order:refund\x27)")
void refundOrder(Long orderId) {}`,
    rubric: ['Compares RBAC, Permission-based, and ABAC'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the BIG difference between `hasRole("ADMIN")` and `hasAuthority("ADMIN")` in Spring Security?',
    hint: '**`hasRole("ADMIN")` automatically prepends `"ROLE_"`** (checks for **`"ROLE_ADMIN"`**)! **`hasAuthority("ADMIN")` matches the EXACT string `"ADMIN"` with NO prefix!**',
    mentalModel:
      'Literally the **#1 Spring Security beginner bug**! If your DB/JWT stores `"ADMIN"` without `"ROLE_"` and you call `hasRole("ADMIN")`, Spring checks `"ROLE_ADMIN"` → **instant `403 Forbidden`!**',
    answerMarkdown: [
      '- **`hasRole("ADMIN")`** → checks for `GrantedAuthority("ROLE_ADMIN")` *(auto-prepends `ROLE_`)*.',
      '- **`hasAuthority("ADMIN")`** → checks for exact `GrantedAuthority("ADMIN")` *(no prefix!)*.',
      '- Note: **`User.builder().roles("ADMIN")`** auto-adds `ROLE_`; **`.authorities("ADMIN")`** does not!',
    ].join('\n'),
    codeSnippet: `// Equivalent checks:
//   hasRole("ADMIN")             == hasAuthority("ROLE_ADMIN")
//   hasAnyRole("ADMIN", "STAFF") == hasAnyAuthority("ROLE_ADMIN", "ROLE_STAFF")`,
    rubric: ['Explains automatic ROLE_ prefix in hasRole vs exact match in hasAuthority'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you enable method-level security (`@PreAuthorize`, `@PostAuthorize`) in Spring Security 6 / Boot 3?',
    hint: 'Add **`@EnableMethodSecurity`** on your `@Configuration` class! *(Replaces deprecated `@EnableGlobalMethodSecurity(prePostEnabled = true)`!)*',
    mentalModel:
      '`@EnableMethodSecurity` turns on `prePostEnabled = true` by default — enabling `@PreAuthorize` and `@PostAuthorize` on any Spring-managed `@Service` or `@RestController`!',
    answerMarkdown: [
      '- Annotate security config with **`@EnableMethodSecurity`** (Boot 3 / Security 6).',
      '- Old Boot 2 annotation `@EnableGlobalMethodSecurity` is deprecated.',
    ].join('\n'),
    codeSnippet: `@Configuration
@EnableWebSecurity
@EnableMethodSecurity // Enables @PreAuthorize & @PostAuthorize by default!
class SecurityConfig { /* ... */ }`,
    rubric: ['Names @EnableMethodSecurity (replaces @EnableGlobalMethodSecurity)'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@PreAuthorize`, `@PostAuthorize`, and `@Secured`?',
    hint: '**`@PreAuthorize`** = SpEL check **BEFORE** method runs *(most powerful!)*. **`@PostAuthorize`** = SpEL check **AFTER** method runs (has **`returnObject`**!). **`@Secured`** = legacy simple role list (no SpEL!).',
    mentalModel:
      'Use **`@PreAuthorize`** 95% of the time! Use **`@PostAuthorize`** ONLY on read methods (never mutating writes — by the time `@PostAuthorize` denies access, a `DELETE`/`UPDATE` would have already committed!).',
    answerMarkdown: [
      '- **`@PreAuthorize`:** Runs **before** method via SpEL (checks roles, authorities, `#param` args, custom bean `@authz.canEdit(...)`).',
      '- **`@PostAuthorize`:** Runs **after** method; inspects **`returnObject`** (read-only methods only!).',
      '- **`@Secured`:** Simple string role array (`@Secured("ROLE_ADMIN")`), no SpEL.',
    ].join('\n'),
    codeSnippet: `@PreAuthorize("hasRole(\x27ADMIN\x27) or #userId == authentication.name")
UserDto getUserProfile(String userId) { return ...; }

// Read-only ownership check using returnObject:
@PostAuthorize("returnObject.ownerId == authentication.name or hasRole(\x27ADMIN\x27)")
OrderDto getOrder(Long orderId) { return ...; }`,
    rubric: ['Contrasts @PreAuthorize, @PostAuthorize (read-only caveat), and @Secured'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you configure a Role Hierarchy (e.g., `ROLE_ADMIN > ROLE_MANAGER > ROLE_USER`) in Spring Security 6?',
    hint: 'Define a **`@Bean RoleHierarchy`** using **`RoleHierarchyImpl.fromHierarchy("ROLE_ADMIN > ROLE_MANAGER \\n ROLE_MANAGER > ROLE_USER")`** — so admins automatically inherit every manager & user permission!',
    mentalModel:
      'No more repeating `hasAnyRole("USER", "MANAGER", "ADMIN")` on 100 endpoints! Define the ladder **once** and simply write `hasRole("USER")`!',
    answerMarkdown: [
      '- Define a **`RoleHierarchy`** bean with **`RoleHierarchyImpl.fromHierarchy(...)`**.',
      '- `ROLE_ADMIN` automatically satisfies checks for `ROLE_MANAGER` and `ROLE_USER`.',
    ].join('\n'),
    codeSnippet: `@Bean
RoleHierarchy roleHierarchy() {
    return RoleHierarchyImpl.fromHierarchy("""
        ROLE_ADMIN > ROLE_MANAGER
        ROLE_MANAGER > ROLE_USER
        """);
}`,
    rubric: ['Defines RoleHierarchy bean using RoleHierarchyImpl.fromHierarchy()'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do URL-level authorization (`authorizeHttpRequests`) and method-level authorization (`@PreAuthorize`) work together?',
    hint: '**Defense in depth!** **URL rules** give a clean coarse-grained boundary (`/api/admin/**` → `ADMIN`); **`@PreAuthorize`** protects **`@Service` methods** even when called from non-HTTP paths (GraphQL, gRPC, internal callers)!',
    mentalModel:
      'Remember **URL matcher ordering**: **most specific rules FIRST**, catch-all `.anyRequest().authenticated()` **LAST**!',
    answerMarkdown: [
      '- **URL-level:** Coarse-grained gate inside `SecurityFilterChain` (first matching rule wins!).',
      '- **Method-level:** Fine-grained protection right on `@Service` methods (AOP proxy!).',
      '- Best practice: **combine both** (defense in depth).',
    ].join('\n'),
    codeSnippet: `http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/public/**").permitAll()         // Most specific FIRST
    .requestMatchers("/api/admin/**").hasRole("ADMIN")
    .anyRequest().authenticated()                          // Catch-all LAST!
);`,
    rubric: ['Explains defense-in-depth and specific-first URL matcher order'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How can you call a custom Spring bean inside `@PreAuthorize` for complex ownership / tenant checks?',
    hint: 'Use **`@beanName.method(#id, authentication)`** SpEL syntax — super clean, readable, and **easy to unit test!**',
    mentalModel:
      'Instead of stuffing a 5-line unreadable SpEL expression into `@PreAuthorize`, put clean Java logic inside an `@Component("orderAuthz")` bean!',
    answerMarkdown: [
      '- Reference any Spring bean inside `@PreAuthorize` using **`@beanName.method(...)`**.',
      '- Keeps authorization logic **strongly typed, reusable, and unit-testable**.',
    ].join('\n'),
    codeSnippet: `@Component("orderAuthz")
class OrderAuthorization {
    private final OrderRepository repo;
    OrderAuthorization(OrderRepository repo) { this.repo = repo; }

    public boolean isOwner(Long orderId, Authentication auth) {
        return repo.existsByIdAndOwnerEmail(orderId, auth.getName());
    }
}

@Service
class OrderService {
    @PreAuthorize("hasRole(\x27ADMIN\x27) or @orderAuthz.isOwner(#orderId, authentication)")
    void cancelOrder(Long orderId) { /* ... */ }
}`,
    rubric: ['Shows @beanName.method(#arg, authentication) SpEL authorization bean'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Principle of Least Privilege in Spring Security?',
    hint: '**Deny by default** (`.anyRequest().authenticated()` or `.denyAll()`) and grant each user/service **only the minimum permissions required**!',
    mentalModel:
      'A read-only reporting job should never hold `DB_DELETE` or `ROLE_ADMIN` — if it’s ever compromised, the blast radius stays tiny!',
    answerMarkdown: [
      '- Default to **deny/authenticated** for all endpoints.',
      '- Grant minimal roles/scopes per user and per service.',
      '- Review permissions periodically.',
    ].join('\n'),
    codeSnippet: `// Always end authorizeHttpRequests with deny-by-default:
.anyRequest().authenticated() // or .anyRequest().denyAll() for ultra-strict allowlisting!`,
    rubric: ['Defines deny-by-default and minimal permission grant'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens with `@PreAuthorize` on a `private` method or during self-invocation (`this.adminMethod()`)?',
    hint: '**Silently bypassed!** Because `@PreAuthorize` uses **Spring AOP proxies**, both `private` methods and internal `this.method()` calls **skip authorization completely!**',
    mentalModel:
      'Exact same rule as `@Transactional` and `@Async` — keep `@PreAuthorize` methods **`public` / non-`final`** and call them through an **injected Spring proxy bean**!',
    answerMarkdown: [
      '- **Cause:** `@PreAuthorize` is powered by a **Spring AOP proxy**.',
      '- **Bypassed on:** `private` methods, `final`/`static` methods, and internal `this.method()` calls.',
      '- **Fix:** Extract secured method into a separate bean and keep it non-`private`/non-`final`.',
    ].join('\n'),
    codeSnippet: `// BROKEN: self-invocation skips @PreAuthorize proxy!
// void publicEntry() { this.adminOnly(); } // NO role check runs!`,
    rubric: ['Connects @PreAuthorize bypass to Spring AOP proxy mechanics'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `denyAll()` and why is it useful in `SecurityFilterChain`?',
    hint: 'Blocks **every matching request unconditionally** — even for authenticated Admins! Useful as a **strict allowlist catch-all** (`.anyRequest().denyAll()`) so newly added endpoints are **never accidentally exposed!**',
    mentalModel:
      'With `.anyRequest().denyAll()`, forgetting to add a security rule for a brand-new `/api/v2/payroll` endpoint fails safely with `403` during testing instead of accidentally exposing it to every logged-in user!',
    answerMarkdown: [
      '- Rejects **all** matching requests with `403` (or `401` if unauthenticated).',
      '- Best practice for high-security APIs: put `.anyRequest().denyAll()` at the bottom so every endpoint requires an explicit rule.',
    ].join('\n'),
    codeSnippet: `http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/actuator/health").permitAll()
    .requestMatchers(HttpMethod.GET, "/api/orders/**").hasRole("USER")
    .anyRequest().denyAll() // Strict allowlist: new endpoints blocked until explicitly authorized!
);`,
    rubric: ['Explains strict allowlist catch-all with denyAll()'],
  }),
  // Scenario-based (6)
  q({
    questionId: 'SB-SEC-RBAC-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `SecurityFilterChain` puts `.anyRequest().authenticated()` BEFORE `.requestMatchers("/api/admin/**").hasRole("ADMIN")`, and regular users can access `/api/admin`! Why?',
    hint: '**Spring Security evaluates matchers TOP-TO-BOTTOM — first match WINS!** `.anyRequest()` matched `/api/admin` first and let every authenticated user through! **Always put specific rules FIRST and `.anyRequest()` LAST!**',
    mentalModel:
      'Spring Security 6 even throws a startup error in newer versions if you write rules after `.anyRequest()`!',
    answerMarkdown: [
      '- **Cause:** First-match-wins ordering — `.anyRequest()` swallowed `/api/admin/**`.',
      '- **Fix:** Move `.requestMatchers("/api/admin/**").hasRole("ADMIN")` **above** `.anyRequest().authenticated()`.',
    ].join('\n'),
    codeSnippet: `http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/admin/**").hasRole("ADMIN") // Specific FIRST!
    .anyRequest().authenticated()                      // Catch-all LAST!
);`,
    rubric: ['Explains top-to-bottom first-match-wins matcher ordering'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `@PreAuthorize("hasRole(\x27ADMIN\x27)")` method on a `@Service` lets non-admin users execute it with NO error! What are the top 2 causes?',
    hint: '1. **Forgot `@EnableMethodSecurity`** on your security `@Configuration`! 2. **Self-invocation (`this.method()`)** bypassing the AOP proxy!',
    mentalModel:
      'Also check #3: **passing `"ROLE_ADMIN"` vs `"ADMIN"`** — though that causes *too many* 403s, whereas missing `@EnableMethodSecurity` silently **skips the check completely**!',
    answerMarkdown: [
      '- **Cause 1:** Missing **`@EnableMethodSecurity`** annotation.',
      '- **Cause 2:** Calling the method via **self-invocation** (`this.method()`), bypassing the proxy.',
      '- **Fix:** Add `@EnableMethodSecurity` + write a `@SpringBootTest` security test verifying `403` for non-admins!',
    ].join('\n'),
    codeSnippet: `@Configuration
@EnableMethodSecurity // Without this, @PreAuthorize is COMPLETELY IGNORED!
class SecurityConfig {}`,
    rubric: ['Identifies missing @EnableMethodSecurity and self-invocation'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An Admin’s role is downgraded to USER in PostgreSQL, yet their existing JWT still lets them hit `/api/admin` for 10 more minutes! Why and how do you handle it?',
    hint: 'Roles embedded inside a **stateless JWT** are a **snapshot from login time**! Fix with **(1) Short Access JWT TTL (5–15 min)**, **(2) Bump `tokenVersion` in Redis**, OR **(3) Live role lookup from Redis cache** for critical admin ops!',
    mentalModel:
      'Trade-off between pure statelessness and instant permission revocation!',
    answerMarkdown: [
      '- **Cause:** JWT claims reflect roles **at token issuance time**.',
      '- **Fixes:** Short TTL (5–15 min) + refresh token revocation, `tokenVersion` check in Redis, or live Redis permission lookup for sensitive admin endpoints.',
    ].join('\n'),
    codeSnippet: `// On role downgrade: increment user's tokenVersion in Redis!
// Next request checks token.claim("ver") == redis.get("ver:" + userId) -> immediate 401!`,
    rubric: ['Explains stale JWT role claim snapshot and revocation/fresh-check fixes'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your SaaS app serves 100 customer companies (tenants). A user with `ROLE_ADMIN` in Tenant A must NEVER view Tenant B’s invoices! How do you enforce multi-tenant RBAC?',
    hint: '**Never trust `tenantId` from the request body/query param!** Read **`tenantId` strictly from the verified JWT / `SecurityContext`**, and include **`WHERE tenant_id = :tenantId`** on **every** DB query (plus optional PostgreSQL **Row-Level Security (RLS)** as a safety net)!',
    mentalModel:
      'Defense in depth for SaaS: **Application query filter + PostgreSQL RLS** guarantees even a forgotten `WHERE` clause cannot leak another tenant’s data!',
    answerMarkdown: [
      '- Extract **`tenantId`** solely from verified JWT / `SecurityContext` (never from client input!).',
      '- Filter **every** DB query by `tenantId` (Hibernate `@Filter` or explicit repository method).',
      '- Optional gold standard: **PostgreSQL Row-Level Security (RLS)**.',
    ].join('\n'),
    codeSnippet: `String tenantId = jwt.getClaimAsString("tenant_id"); // Verified server-side!
List<Invoice> list = invoiceRepo.findAllByTenantId(tenantId);`,
    rubric: ['Extracts tenantId from verified JWT, filters DB queries, mentions PostgreSQL RLS'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `@PreAuthorize` uses `#orderId == authentication.principal.id`, but after enabling Spring Boot 3 build without `-parameters` compiler flag, `#orderId` evaluates to `null`! Why?',
    hint: 'Spring reads **method parameter names from bytecode debug/parameter metadata**. Ensure Maven/Gradle compiles with **`-parameters`** (Spring Boot 3 parent enables it by default — or use `@P("orderId")`)!',
    mentalModel:
      'Easy trap in custom Maven/Gradle builds or non-Boot parent POMs!',
    answerMarkdown: [
      '- **Cause:** Parameter names were erased from bytecode (missing `-parameters` compiler flag).',
      '- **Fix:** Enable `<parameters>true</parameters>` in `maven-compiler-plugin` (default in `spring-boot-starter-parent`) or use explicit `@P("orderId")`.',
    ].join('\n'),
    codeSnippet: `@PreAuthorize("@orderAuthz.isOwner(#orderId, authentication)")
void cancel(@P("orderId") Long orderId) {} // Works even without -parameters flag!`,
    rubric: ['Identifies missing -parameters compiler flag and @P workaround'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user gets `403` calling `DELETE /api/orders/5` even though they can `GET /api/orders/5`. How do you restrict by BOTH URL AND HTTP method?',
    hint: 'Use **`requestMatchers(HttpMethod.DELETE, "/api/orders/**")`**!',
    mentalModel:
      'Always scope `requestMatchers` by **both HTTP method AND path** — otherwise granting `USER` access to `/api/orders/**` accidentally grants `DELETE` too!',
    answerMarkdown: [
      '- Pass **`HttpMethod`** explicitly to `requestMatchers(HttpMethod.GET, ...)` vs `requestMatchers(HttpMethod.DELETE, ...)`.',
    ].join('\n'),
    codeSnippet: `http.authorizeHttpRequests(auth -> auth
    .requestMatchers(HttpMethod.GET, "/api/orders/**").hasAnyRole("USER", "ADMIN")
    .requestMatchers(HttpMethod.DELETE, "/api/orders/**").hasRole("ADMIN")
    .anyRequest().authenticated()
);`,
    rubric: ['Uses HttpMethod-scoped requestMatchers'],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-SEC-RBAC-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which `GrantedAuthority` string does `hasRole("MANAGER")` check for internally in Spring Security?',
    hint: 'Automatic prefix!',
    mentalModel: '`hasRole("MANAGER")` automatically prepends **`ROLE_`**, checking for **`ROLE_MANAGER`**.',
    answerMarkdown: '**`ROLE_MANAGER`**.',
    codeSnippet: `// hasRole("MANAGER") == hasAuthority("ROLE_MANAGER")`,
    options: [
      { id: 'A', text: 'MANAGER' },
      { id: 'B', text: 'ROLE_MANAGER' },
      { id: 'C', text: 'SCOPE_MANAGER' },
      { id: 'D', text: 'AUTH_MANAGER' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows ROLE_ prefix'],
    tags: ['Spring Security', 'RBAC', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-018',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which annotation enables `@PreAuthorize` and `@PostAuthorize` in Spring Security 6 / Spring Boot 3?',
    hint: 'Replaces `@EnableGlobalMethodSecurity`!',
    mentalModel: '**`@EnableMethodSecurity`** enables `@PreAuthorize` and `@PostAuthorize` by default.',
    answerMarkdown: '**`@EnableMethodSecurity`**.',
    codeSnippet: `@Configuration @EnableMethodSecurity class SecurityConfig {}`,
    options: [
      { id: 'A', text: '@EnableRBAC' },
      { id: 'B', text: '@EnableMethodSecurity' },
      { id: 'C', text: '@EnablePreAuthorize' },
      { id: 'D', text: '@EnableAopSecurity' },
    ],
    correctAnswers: ['B'],
    rubric: ['Names @EnableMethodSecurity'],
    tags: ['Spring Security', 'RBAC', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why should `@PostAuthorize` generally NOT be used on a `DELETE` or `UPDATE` method?',
    hint: 'When does `@PostAuthorize` run?',
    mentalModel: '`@PostAuthorize` evaluates **after** the method executes — so a mutating write/delete would already have run before throwing `AccessDeniedException`!',
    answerMarkdown: 'Because it runs **after** the method executes (the write/delete may already have occurred).',
    codeSnippet: `// Use @PreAuthorize for writes/deletes; @PostAuthorize for read-only lookups!`,
    options: [
      { id: 'A', text: 'It only works on static methods' },
      { id: 'B', text: 'It runs AFTER the method executes, so side effects already happened' },
      { id: 'C', text: 'It does not support SpEL' },
      { id: 'D', text: 'It throws 401 instead of 403' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @PostAuthorize runs post-execution'],
    tags: ['Spring Security', 'PostAuthorize', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-RBAC-020',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you accidentally place `.anyRequest().authenticated()` ABOVE `.requestMatchers("/api/public/**").permitAll()`?',
    hint: 'Rule evaluation order!',
    mentalModel: 'Rules evaluate top-to-bottom (first match wins) — `.anyRequest()` must always come **last**!',
    answerMarkdown: '`.anyRequest()` matches first, blocking public access (and Spring Security 6 may throw a startup error for unreachable rules).',
    codeSnippet: `// Specific matchers FIRST, .anyRequest() LAST!`,
    options: [
      { id: 'A', text: 'Spring automatically sorts the most specific matcher first' },
      { id: 'B', text: 'anyRequest() matches first (or fails startup because rules after it are unreachable)' },
      { id: 'C', text: 'permitAll() always overrides anyRequest()' },
      { id: 'D', text: 'No effect' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows first-match-wins and anyRequest() must be last'],
    tags: ['Spring Security', 'RBAC', 'MCQ'],
  }),
];
