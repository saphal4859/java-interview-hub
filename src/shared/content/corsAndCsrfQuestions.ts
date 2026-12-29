import type { Question } from '../types.js';

const TS = '2026-12-30T00:15:00.000Z';
const BATCH = 'SB-SEC-CC-20';
const CONCEPT = 'spring.spring-security.cors-and-csrf';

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
    tags: ['Spring Security', 'CORS', 'CSRF'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CORS_AND_CSRF_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SEC-CC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Same-Origin Policy (SOP)**, and why do browsers enforce it?',
    answerMarkdown: `### Foundation: What Is an "Origin"?

An **Origin** is the exact triple: **\`scheme + host + port\`**.
- \`https://app.com:443\` vs \`https://api.app.com:443\` -> **different origin** (different subdomain).
- \`http://localhost:3000\` vs \`http://localhost:8080\` -> **different origin** (different port).
- \`http://app.com\` vs \`https://app.com\` -> **different origin** (different scheme).

The **Same-Origin Policy** stops a malicious site (\`evil.com\`) from reading responses from another site (\`bank.com\`) using your browser cookies.`,
    codeSnippet: `Same origin as https://shop.com:
  https://shop.com/cart      -> YES (same scheme, host, port)

Cross-origin (blocked by default unless CORS allows it):
  http://shop.com            -> NO (scheme differs)
  https://api.shop.com       -> NO (host differs)
  https://shop.com:8443      -> NO (port differs)`,
    codeLang: 'text',
    tags: ['Spring Security', 'CORS', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **CORS** (Cross-Origin Resource Sharing), and is it enforced by the server or the browser?',
    answerMarkdown: `### Controlled Relaxation of Same-Origin Policy

**CORS** is a mechanism where your **server** sends HTTP response headers (like \`Access-Control-Allow-Origin\`) telling the **browser** which external frontends are allowed to read its responses.

- **Important interview trick:** CORS is **enforced by the browser**, **not** Postman, \`curl\`, or server-to-server calls! That's why an API works fine in Postman yet fails with a red CORS error in React/Angular.`,
    codeSnippet: `// Server tells browser: only https://app.example.com may read this response
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Credentials: true`,
    codeLang: 'text',
    tags: ['Spring Security', 'CORS', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **CORS preflight (`OPTIONS`)** request, and when does the browser send one?',
    answerMarkdown: `### "Ask Permission First"

Before sending a "non-simple" cross-origin request (like \`PUT\`, \`DELETE\`, \`PATCH\`, \`application/json\`, or any custom header like \`Authorization\`), the browser automatically sends an **\`OPTIONS\`** request first:

1. Browser asks: *"Can \`https://app.com\` send a \`DELETE\` with header \`Authorization\`?"*
2. Server replies \`200/204\` with \`Access-Control-Allow-Origin\`, \`Allow-Methods\`, \`Allow-Headers\`.
3. Only if allowed does the browser send the **actual** \`DELETE\` request!

Note: Preflight requests **do NOT carry your JWT or cookies** — so Spring Security must let \`OPTIONS\` pass before authentication!`,
    codeSnippet: `// 1. Preflight sent automatically by browser (NO Authorization header!)
OPTIONS /api/orders/42
Origin: https://app.com
Access-Control-Request-Method: DELETE
Access-Control-Request-Headers: Authorization

// 2. Server approves -> browser sends actual DELETE with Authorization header`,
    codeLang: 'text',
    tags: ['Spring Security', 'CORS', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **CSRF** (Cross-Site Request Forgery) in plain English?',
    answerMarkdown: `### Foundation: The Forged Bank Transfer Trick

1. You log in to \`bank.com\` — your browser stores a **session cookie**.
2. In another tab, you visit \`evil.com\`.
3. \`evil.com\` has a hidden form that submits \`POST https://bank.com/transfer?to=hacker&amount=1000\`.
4. Your browser **automatically attaches your \`bank.com\` cookie** to that request!
5. \`bank.com\` thinks **you** clicked transfer and moves the money!

**CSRF protection** stops this by requiring a secret **CSRF token** that only pages loaded from \`bank.com\` know — \`evil.com\` cannot read or guess it.`,
    codeSnippet: `<!-- Hidden attack form hosted on evil.com -->
<form action="https://bank.com/transfer" method="POST">
  <input type="hidden" name="to" value="attacker" />
  <input type="hidden" name="amount" value="5000" />
</form>
<script>document.forms[0].submit();</script>`,
    codeLang: 'text',
    tags: ['Spring Security', 'CSRF', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between **CORS** and **CSRF**?',
    answerMarkdown: `### Opposite Directions

| Aspect | CORS | CSRF |
|---|---|---|
| **What is it?** | A browser **permission system** to allow cross-origin **reads** | An **attack** that tricks a user's browser into making unwanted **writes** |
| **Protects against** | Malicious sites reading responses from your API | Malicious sites submitting state-changing requests using your cookies |
| **Default in Spring Security** | Denied (no CORS headers sent) | **Enabled** for \`POST\`, \`PUT\`, \`PATCH\`, \`DELETE\` |`,
    codeSnippet: `// CORS -> "Which frontend origin can CALL & READ my API?"
// CSRF -> "Did this POST/PUT/DELETE genuinely come from MY frontend, not evil.com?"`,
    codeLang: 'text',
    tags: ['Spring Security', 'CORS', 'CSRF', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-CC-006',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does a purely stateless REST API using `Authorization: Bearer <jwt>` typically disable CSRF?',
    options: [
      { id: 'A', text: 'JWTs automatically encrypt the HTTP body' },
      { id: 'B', text: 'Browsers do NOT automatically attach the Authorization header on cross-site requests' },
      { id: 'C', text: 'CSRF only affects GET requests' },
      { id: 'D', text: 'CORS headers completely prevent CSRF attacks' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### No Auto-Attached Cookie = No CSRF Risk

CSRF works **only** because browsers automatically send **cookies** (and HTTP Basic Auth credentials) with cross-site requests.

When you send a JWT in the **\`Authorization: Bearer\`** header (stored in memory, not a cookie), \`evil.com\` cannot attach that header — so CSRF does not apply.

**Warning:** If you store your JWT inside a **cookie**, CSRF **IS** a real risk and you must keep CSRF protection (and/or \`SameSite=Lax/Strict\`) enabled!`,
    codeSnippet: `// Safe to disable CSRF ONLY for stateless Bearer-header APIs:
http.csrf(csrf -> csrf.disable())
    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS));`,
    codeLang: 'java',
    tags: ['Spring Security', 'CSRF', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-CC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you properly configure CORS in Spring Security 6+?',
    answerMarkdown: `### Wire CORS Directly Into \`HttpSecurity\`

Never rely only on \`WebMvcConfigurer.addCorsMappings()\` or \`@CrossOrigin\` alone when Spring Security is enabled!

Why? Because Spring Security's filter chain runs **before** Spring MVC. If \`CorsFilter\` isn't configured inside \`HttpSecurity\`, preflight \`OPTIONS\` requests get blocked with **401/403** before MVC even sees them!`,
    codeSnippet: `@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
        .cors(Customizer.withDefaults()) // picks up the CorsConfigurationSource bean below
        .authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .build();
}

@Bean
CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration cfg = new CorsConfiguration();
    cfg.setAllowedOrigins(List.of("https://app.example.com", "http://localhost:5173"));
    cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    cfg.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    cfg.setAllowCredentials(true);
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", cfg);
    return source;
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'CORS'],
  }),
  q({
    questionId: 'SB-SEC-CC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does `allowedOrigins("*")` + `allowCredentials(true)` throw an exception in Spring Security?',
    answerMarkdown: `### Security Rule Built Into Browsers & Spring

Allowing **any** origin (\`*\`) **with credentials** (cookies / Authorization header) would let **every malicious website on the internet** read logged-in users' private data!

Both browsers and Spring reject this combination with an \`IllegalArgumentException\`.

### Fix
List **exact trusted origins** in \`setAllowedOrigins(...)\` (or carefully validated patterns via \`setAllowedOriginPatterns(...)\`).`,
    codeSnippet: `// BAD: throws IllegalArgumentException!
cfg.setAllowedOrigins(List.of("*"));
cfg.setAllowCredentials(true);

// GOOD: explicit allowlist
cfg.setAllowedOrigins(List.of("https://app.example.com"));
cfg.setAllowCredentials(true);`,
    codeLang: 'java',
    tags: ['Spring Security', 'CORS'],
  }),
  q({
    questionId: 'SB-SEC-CC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Which HTTP methods are protected by Spring Security\'s CSRF filter by default?',
    answerMarkdown: `### Safe vs State-Changing Methods

- **Exempt (safe / read-only):** \`GET\`, \`HEAD\`, \`TRACE\`, \`OPTIONS\`.
- **Protected (require CSRF token):** \`POST\`, \`PUT\`, \`PATCH\`, \`DELETE\`.

That's why enabling Spring Security makes \`GET /hello\` work right away, while \`POST /api/items\` suddenly returns **403 Forbidden** with no clear error message!`,
    codeSnippet: `// Default CSRF matcher protects:
// POST, PUT, PATCH, DELETE  -> require valid CSRF token (else 403)
// GET, HEAD, OPTIONS, TRACE -> allowed without CSRF token`,
    codeLang: 'text',
    tags: ['Spring Security', 'CSRF'],
  }),
  q({
    questionId: 'SB-SEC-CC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does the **Double Submit Cookie** pattern work for SPAs (React/Angular) with `CookieCsrfTokenRepository`?',
    answerMarkdown: `### CSRF Protection for Cookie-Authenticated SPAs

1. Server stores the CSRF token in a **non-HttpOnly cookie** named \`XSRF-TOKEN\` so JavaScript on **your** domain can read it.
2. When React/Angular sends a \`POST/PUT/DELETE\`, it reads the cookie and copies it into the **\`X-XSRF-TOKEN\` HTTP header**.
3. Server checks that the **cookie value == header value**.

An attacker on \`evil.com\` can trigger the cookie to be sent, **but cannot read it** (thanks to SOP), so they can't set the matching \`X-XSRF-TOKEN\` header!`,
    codeSnippet: `// Spring Security 6 configuration for SPA CSRF (CookieCsrfTokenRepository)
http.csrf(csrf -> csrf
    .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
    .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler())
);`,
    codeLang: 'java',
    tags: ['Spring Security', 'CSRF'],
  }),
  q({
    questionId: 'SB-SEC-CC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the `SameSite` cookie attribute (`Strict`, `Lax`, `None`), and how does it help defend against CSRF?',
    answerMarkdown: `### Browser-Level Cookie Protection

- **\`SameSite=Strict\`**: Cookie is **never** sent on cross-site requests (even clicking a link from Gmail to your site). Strongest CSRF protection, slightly less convenient UX.
- **\`SameSite=Lax\`** (modern browser default): Cookie **is** sent on top-level \`GET\` navigation (clicking links), **blocked** on cross-site \`POST\`/AJAX. Great balance!
- **\`SameSite=None; Secure\`**: Sent on **all** cross-site requests (requires HTTPS). Only use when needed (e.g., cross-domain SSO) **with CSRF tokens enabled**.`,
    codeSnippet: `# application.yml (Spring Boot session cookie)
server:
  servlet:
    session:
      cookie:
        http-only: true
        secure: true
        same-site: lax`,
    codeLang: 'yaml',
    tags: ['Spring Security', 'CSRF'],
  }),
  q({
    questionId: 'SB-SEC-CC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does `exposedHeaders` do in CORS configuration?',
    answerMarkdown: `### Reading Custom Response Headers in JS

By default, browser JavaScript can only read a few "simple" response headers (\`Content-Type\`, \`Cache-Control\`, etc.).

If your backend returns a custom header like \`X-Total-Count\`, \`X-Request-Id\`, or \`Content-Disposition\` (for file download filenames), React won't be able to read it via \`response.headers.get(...)\` unless you list it in \`setExposedHeaders(...)\`!`,
    codeSnippet: `cfg.setExposedHeaders(List.of("X-Total-Count", "X-Request-Id", "Content-Disposition"));`,
    codeLang: 'java',
    tags: ['Spring Security', 'CORS'],
  }),
  q({
    questionId: 'SB-SEC-CC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `Access-Control-Max-Age` in CORS, and how does it improve performance?',
    answerMarkdown: `### Caching Preflight Responses

Without caching, **every** \`PUT\`/\`DELETE\`/JSON request sends **two** HTTP calls: an \`OPTIONS\` preflight + the actual request.

Setting \`setMaxAge(Duration.ofHours(1))\` adds \`Access-Control-Max-Age: 3600\`, so the browser remembers the approval for 1 hour and skips redundant \`OPTIONS\` calls!`,
    codeSnippet: `// Cache CORS preflight approval for 1 hour
cfg.setMaxAge(Duration.ofHours(1));`,
    codeLang: 'java',
    tags: ['Spring Security', 'CORS'],
  }),
  q({
    questionId: 'SB-SEC-CC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you disable CSRF only for specific webhook endpoints while keeping it ON for the rest of the app?',
    answerMarkdown: `### Selective CSRF Exemption

Server-to-server webhooks (like Stripe or GitHub calling \`/webhooks/stripe\`) don't use browser cookies and don't have a CSRF token. Instead of turning off CSRF globally, ignore **only** the webhook path (and verify the webhook's HMAC signature!).`,
    codeSnippet: `http.csrf(csrf -> csrf
    .ignoringRequestMatchers("/webhooks/stripe", "/api/public/callback")
);`,
    codeLang: 'java',
    tags: ['Spring Security', 'CSRF'],
  }),
  q({
    questionId: 'SB-SEC-CC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `GET /api/users` works from React (`localhost:5173`), but `POST /api/users` fails with a CORS error and `401` on `OPTIONS` in DevTools. What happened?',
    answerMarkdown: `### Security Blocked the Preflight \`OPTIONS\` Request

You either configured CORS only in \`@CrossOrigin\` (Spring MVC layer) instead of \`http.cors(...)\` (Spring Security layer), so Spring Security checked authentication on the unauthenticated \`OPTIONS\` preflight!

### Fix
Enable \`.cors(Customizer.withDefaults())\` inside \`SecurityFilterChain\` and provide a \`CorsConfigurationSource\` bean. Spring Security's \`CorsFilter\` runs **before** authentication and answers \`OPTIONS\` automatically.`,
    codeSnippet: `http.cors(Customizer.withDefaults()) // puts CorsFilter BEFORE authentication!
    .authorizeHttpRequests(a -> a.anyRequest().authenticated());`,
    codeLang: 'java',
    tags: ['Spring Security', 'CORS', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your API works perfectly in Postman, including `POST /api/orders`, but when your React app calls it, the browser logs `Blocked by CORS policy`. Why?',
    answerMarkdown: `### Postman Is Not a Browser

Postman, \`curl\`, and backend microservices **ignore** the Same-Origin Policy and CORS headers. Only **web browsers** enforce CORS to protect logged-in users.

Add the exact React origin (including scheme and port, e.g., \`http://localhost:5173\` — no trailing slash!) to \`setAllowedOrigins(...)\`.`,
    codeSnippet: `// No trailing slash! Must match browser's Origin header exactly
cfg.setAllowedOrigins(List.of("http://localhost:5173"));`,
    codeLang: 'java',
    tags: ['Spring Security', 'CORS', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer writes `http.csrf(csrf -> csrf.disable())` on a classic Thymeleaf/session-cookie web app because `POST /profile` was returning 403. Why is this a severe vulnerability, and what is the real fix?',
    answerMarkdown: `### Never Disable CSRF on Cookie-Auth Apps!

Disabling CSRF leaves every logged-in user vulnerable to forged \`POST\` requests from malicious sites (changing passwords, transferring funds, deleting accounts).

### Real Fix
Keep CSRF **enabled** and include the CSRF hidden token in forms (Thymeleaf \`th:action\` adds it **automatically**!).`,
    codeSnippet: `<!-- Thymeleaf automatically injects the hidden _csrf input when using th:action! -->
<form th:action="@{/profile}" method="post">
  <input name="email" />
  <button type="submit">Save</button>
</form>`,
    codeLang: 'text',
    tags: ['Spring Security', 'CSRF', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CC-018',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You switched your JWT from the `Authorization` header to an `HttpOnly` cookie for XSS safety, and kept `csrf.disable()`. Is your API still safe from CSRF?',
    answerMarkdown: `### NO! HttpOnly Stops XSS, NOT CSRF

Moving the JWT into a cookie solves JavaScript theft (XSS), **but** re-introduces **CSRF** because the browser now auto-attaches that cookie to cross-site requests!

### Fix
1. Re-enable CSRF (\`CookieCsrfTokenRepository.withHttpOnlyFalse()\`).
2. Set \`SameSite=Lax\` (or \`Strict\`) + \`Secure\` on the auth cookie.
3. Also verify \`Origin\`/\`Referer\` headers for extra defense-in-depth.`,
    codeSnippet: `// Auth cookie: HttpOnly (blocks XSS) + Secure + SameSite=Lax (helps block CSRF)
ResponseCookie cookie = ResponseCookie.from("access_token", jwt)
    .httpOnly(true)
    .secure(true)
    .sameSite("Lax")
    .path("/")
    .build();
// AND keep CSRF protection enabled for POST/PUT/PATCH/DELETE!`,
    codeLang: 'java',
    tags: ['Spring Security', 'CSRF', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A React app sends a `GET` request, receives a `Content-Disposition: attachment; filename="report.pdf"` header (visible in DevTools Network tab), yet JavaScript gets `null` from `res.headers.get("Content-Disposition")`. Why?',
    answerMarkdown: `### Missing \`exposedHeaders\`

The browser receives the header, **but hides non-safelisted headers from JavaScript** unless the server explicitly exposes them via \`Access-Control-Expose-Headers\`.`,
    codeSnippet: `cfg.setExposedHeaders(List.of("Content-Disposition"));`,
    codeLang: 'java',
    tags: ['Spring Security', 'CORS', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-CC-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app runs behind an API Gateway AND Spring Boot, and the browser fails with `The Access-Control-Allow-Origin header contains multiple values "https://app.com, https://app.com"`. How do you fix it?',
    answerMarkdown: `### Duplicate CORS Headers

Both the **API Gateway** (or Nginx) **and** Spring Boot are adding \`Access-Control-Allow-Origin\`. Browsers strictly reject duplicate values!

### Fix
Configure CORS in **one single place** — usually at the **API Gateway / reverse proxy** for microservices, and remove the duplicate CORS configuration from downstream services.`,
    codeSnippet: `# Fix: Configure CORS ONLY at the API Gateway (or only in Spring Boot), never both!
# Browser expects a single header:
# Access-Control-Allow-Origin: https://app.com`,
    codeLang: 'text',
    tags: ['Spring Security', 'CORS', 'Scenario'],
  }),
];
