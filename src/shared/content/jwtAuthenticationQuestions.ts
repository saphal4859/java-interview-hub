import type { Question } from '../types.js';

const TS = '2026-12-30T00:16:00.000Z';
const BATCH = 'SB-SEC-JWT-20';
const CONCEPT = 'spring.spring-security.jwt-authentication';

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
    tags: ['Spring Security', 'JWT', 'Stateless'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const JWT_AUTHENTICATION_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SEC-JWT-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a JWT (JSON Web Token), and why is it widely used in Spring Boot microservices?',
    hint: 'A **compact, URL-safe, digitally signed token** (`header.payload.signature`) carrying user **claims** (subject, roles, expiry) so **any microservice can verify it locally WITHOUT calling a session DB on every request!**',
    mentalModel:
      'Think of a JWT like a **tamper-proof festival wristband**: you show your ID once at the gate (`POST /login`), get a signed wristband (`JWT`), and every food stall / stage (microservice!) verifies the signature locally in microseconds — **zero database session lookup!**',
    answerMarkdown: [
      '- **JWT (RFC 7519):** Self-contained, Base64URL-encoded, digitally signed token.',
      '- **Why used:** **Stateless** horizontal scaling across pods/microservices — no shared session DB needed for every request.',
      '- **Sent in header:** `Authorization: Bearer <token>`.',
    ].join('\n'),
    codeSnippet: `// Example JWT structure (3 Base64URL parts separated by dots '.'):
//   eyJhbGciOiJIUzI1NiJ9        <-- Header    (algorithm + type)
//  .eyJzdWIiOiIxMjMiLCJyb2xlcyI6WyJVU0VSIl0sImV4cCI6MTc5ODU3MDAwMH0  <-- Payload (claims)
//  .SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c                      <-- Signature`,
    rubric: ['Defines self-contained signed token, stateless scaling, and Bearer header'],
  }),
  q({
    questionId: 'SB-SEC-JWT-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Explain the 3 parts of a JWT: Header, Payload, and Signature.',
    hint: '**1. Header** (`alg`, `typ`), **2. Payload** (claims: `sub`, `iss`, `iat`, `exp`, `roles`), **3. Signature** (cryptographic proof computed over `header.payload` using secret or private key)!',
    mentalModel:
      '**HUGE beginner misconception:** Header and Payload are **ONLY Base64URL-encoded — NOT encrypted!** Anyone can paste a JWT into `jwt.io` and read the payload! The **Signature** guarantees **integrity** (nobody tampered with it), NOT confidentiality!',
    answerMarkdown: [
      '- **Header:** Token type (`JWT`) and signing algorithm (`HS256`, `RS256`).',
      '- **Payload:** Claims — **registered** (`sub`, `iss`, `aud`, `iat`, `exp`) + **custom** (`roles`, `tenantId`).',
      '- **Signature:** `Sign(base64(header) + "." + base64(payload), key)` — detects any tampering!',
    ].join('\n'),
    codeSnippet: `// Header:    { "alg": "RS256", "typ": "JWT" }
// Payload:   { "sub": "user-42", "roles": ["USER"], "iat": 1700000000, "exp": 1700000900 }
// Signature: RSASHA256(base64Url(header) + "." + base64Url(payload), privateKey)
//
// WARNING: Payload is Base64URL-ENCODED (NOT encrypted!) -> NEVER store passwords/SSN/card# in JWT!`,
    rubric: ['Names all 3 parts and stresses payload is encoded (readable), NOT encrypted'],
  }),
  q({
    questionId: 'SB-SEC-JWT-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Are JWT payloads encrypted? What should you NEVER put inside a JWT?',
    hint: '**NO! They are only Base64URL-encoded!** Anyone can decode them in 1 second! **NEVER put passwords, credit card numbers, SSNs, API secrets, or sensitive PII** in a JWT!',
    mentalModel:
      'Keep JWTs **tiny and safe**: store only `sub` (user ID), `roles` / `scope`, `tenantId`, `iss`, `iat`, `exp`, and `jti` (unique token ID)!',
    answerMarkdown: [
      '- **No** — standard JWS tokens are **signed, NOT encrypted**.',
      '- **Never store:** Passwords, secrets, SSNs, credit cards, sensitive PII, or giant permission lists.',
      '- **Safe to store:** `sub`, `iss`, `aud`, `iat`, `exp`, `jti`, compact roles/tenantId.',
    ].join('\n'),
    codeSnippet: `// SAFE claims:   { "sub": "u_42", "roles": ["USER"], "tid": "acme", "exp": 1798570900 }
// UNSAFE claims: { "password": "...", "ssn": "...", "cardNumber": "..." } // Readable by anyone!`,
    rubric: ['Explains JWS is signed not encrypted and lists forbidden claims'],
  }),
  q({
    questionId: 'SB-SEC-JWT-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between symmetric signing (`HS256`) and asymmetric signing (`RS256` / `ES256`) for JWTs?',
    hint: '**`HS256`** = **1 shared secret** (both sign & verify — risky in microservices!). **`RS256` / `ES256`** = **private key signs (Auth Service ONLY)**, **public key verifies (all other microservices via JWKS endpoint!)**!',
    mentalModel:
      'In a 20-microservice system, sharing an `HS256` secret with every service means if **one minor service is compromised**, attackers can **forge Admin JWTs for the entire platform**! With **`RS256`**, only the **Auth Server** holds the private key; every other service fetches the **public key from `/.well-known/jwks.json`**!',
    answerMarkdown: [
      '| Feature | `HS256` (Symmetric) | `RS256` / `ES256` (Asymmetric) |',
      '| --- | --- | --- |',
      '| **Keys** | **1 shared secret** (signs & verifies) | **Private key** (signs) + **Public key** (verifies) |',
      '| **Microservices safety** | Lower (every service can mint tokens!) | **High** (services can only *verify*) |',
      '| **Key rotation** | Harder (redeploy all services) | **Easy** via **JWKS** endpoint (`kid` header!) |',
      '| **Best for** | Simple single-service monolith | **Microservices / OAuth2 / OIDC** |',
    ].join('\n'),
    codeSnippet: `// Microservice Resource Server config (NO private key needed!):
// spring:
//   security:
//     oauth2:
//       resourceserver:
//         jwt:
//           jwk-set-uri: https://auth.acme.com/.well-known/jwks.json`,
    rubric: ['Contrasts shared secret vs private/public key + JWKS rotation'],
  }),
  q({
    questionId: 'SB-SEC-JWT-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Explain the end-to-end JWT authentication flow in a Spring Boot REST API.',
    hint: '**1. User sends `POST /login` → 2. `AuthenticationManager` verifies credentials → 3. Server signs & returns Access JWT (+ Refresh Token) → 4. Client sends `Authorization: Bearer <jwt>` → 5. `JwtAuthFilter` validates signature/expiry/issuer → 6. Populates `SecurityContextHolder`!**',
    mentalModel:
      'Remember the filter runs on **every protected request** — and because `SessionCreationPolicy.STATELESS` is set, `SecurityContextHolder` is filled freshly for each request and cleared automatically at the end!',
    answerMarkdown: [
      '- **Login:** Verify password via `AuthenticationManager` → issue short-lived **Access JWT** (5–15 min) + longer **Refresh Token**.',
      '- **Subsequent requests:** `Authorization: Bearer <jwt>` → custom `OncePerRequestFilter` (or Spring’s OAuth2 Resource Server!) verifies signature, `exp`, `iss`, `aud` → sets `SecurityContextHolder`.',
    ].join('\n'),
    codeSnippet: `// Minimal custom OncePerRequestFilter for JWT:
@Component
class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    JwtAuthFilter(JwtService jwtService) { this.jwtService = jwtService; }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            if (jwtService.isValid(token)) {
                Authentication auth = jwtService.toAuthentication(token);
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        chain.doFilter(req, res); // Always continue filter chain!
    }
}`,
    rubric: ['Traces login -> sign -> Bearer header -> filter verify -> SecurityContextHolder'],
  }),
  q({
    questionId: 'SB-SEC-JWT-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why do we use short-lived Access Tokens (5–15 min) paired with Refresh Tokens (7–30 days)?',
    hint: '**Access tokens are stateless & hard to revoke** — keeping them **short-lived** shrinks the blast radius of a stolen token! **Refresh tokens** are stored **hashed in DB/Redis** so you can **revoke them on logout or suspicious activity**!',
    mentalModel:
      'Best of both worlds:\n- **Access Token (15 min):** Fast stateless JWT verified locally on every API call.\n- **Refresh Token (7–30 days):** Opaque/DB-backed token sent **only** to `POST /auth/refresh` (ideally in an **`HttpOnly; Secure; SameSite=Strict` cookie**) to mint a new access token — **with rotation on every use!**',
    answerMarkdown: [
      '- **Access Token (5–15 min):** Sent on every API call; minimizes damage if leaked.',
      '- **Refresh Token (7–30 days):** Stored **server-side (hashed)** in DB/Redis; enables **instant logout/revocation**.',
      '- **Refresh Token Rotation:** Issue a *new* refresh token on each refresh and invalidate the old one (if an old token is replayed → revoke the whole token family!).',
    ].join('\n'),
    codeSnippet: `// On POST /api/auth/refresh:
// 1. Hash incoming refresh token & look up in DB/Redis
// 2. Check not expired & not revoked
// 3. Rotate: mark old token used/revoked, issue NEW access JWT + NEW refresh token
// 4. If an ALREADY-USED refresh token arrives -> theft detected! Revoke entire family!`,
    rubric: ['Explains blast-radius reduction, server-side revocation, and refresh token rotation'],
  }),
  q({
    questionId: 'SB-SEC-JWT-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Where should a web frontend store JWTs: `localStorage` vs `HttpOnly` Cookie?',
    hint: '**`localStorage` = vulnerable to XSS** (any injected JS reads `localStorage.getItem("jwt")`!). **`HttpOnly; Secure; SameSite=Lax/Strict` Cookie** = **invisible to JavaScript (XSS-safe!)** + pair with **CSRF protection**!',
    mentalModel:
      'Classic security interview trade-off:\n- **`localStorage`:** Easy to send in `Authorization` header, **NOT vulnerable to CSRF**, **HIGHLY vulnerable to XSS**!\n- **`HttpOnly; Secure; SameSite` Cookie:** Browser **blocks JS access** (great against XSS!), auto-sent by browser (so enable **`SameSite=Lax/Strict` + CSRF token**!).\n- **Best common web pattern:** Keep **Access Token in memory** (JS variable) + **Refresh Token in `HttpOnly; Secure; SameSite=Strict` cookie**!',
    answerMarkdown: [
      '| Storage | XSS Risk | CSRF Risk |',
      '| --- | --- | --- |',
      '| `localStorage` / `sessionStorage` | **High** (JS can read it) | Low (not auto-sent) |',
      '| **`HttpOnly; Secure; SameSite` Cookie** | **Low** (hidden from JS!) | Mitigated by `SameSite` + CSRF token |',
      '| **In-memory + HttpOnly refresh cookie** | **Lowest** *(recommended for SPAs!)* | Mitigated by `SameSite` |',
    ].join('\n'),
    codeSnippet: `ResponseCookie cookie = ResponseCookie.from("refresh_token", rawRefreshToken)
    .httpOnly(true)     // Invisible to document.cookie (XSS protection!)
    .secure(true)       // HTTPS only!
    .sameSite("Strict") // Blocks cross-site auto-send (CSRF protection!)
    .path("/api/auth/refresh")
    .maxAge(Duration.ofDays(7))
    .build();`,
    rubric: ['Contrasts XSS vs CSRF trade-offs for localStorage vs HttpOnly cookies'],
  }),
  q({
    questionId: 'SB-SEC-JWT-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the essential JWT claims you MUST validate on every incoming request?',
    hint: 'Never just decode! **Validate: 1. Signature (pinned algorithm!), 2. `exp` (expiration), 3. `nbf` (not before), 4. `iss` (issuer), 5. `aud` (audience — prevents cross-service token replay!)**!',
    mentalModel:
      'Skipping **`aud` (audience)** validation lets a token minted for your *Analytics* service get replayed against your *Payments* service! Always validate all 5.',
    answerMarkdown: [
      '- **Signature** with **explicitly pinned algorithm** (reject `"alg": "none"`!).',
      '- **`exp`** (expiration, with small clock skew e.g., 30–60s).',
      '- **`nbf`** (not before).',
      '- **`iss`** (trusted issuer URL).',
      '- **`aud`** (intended audience = this exact service).',
    ].join('\n'),
    codeSnippet: `// Spring Security OAuth2 Resource Server validates signature, exp, nbf, iss automatically!
// Add custom audience check cleanly:
OAuth2TokenValidator<Jwt> validator = new DelegatingOAuth2TokenValidator<>(
    JwtValidators.createDefaultWithIssuer("https://auth.acme.com"),
    jwt -> jwt.getAudience().contains("orders-api")
        ? OAuth2TokenValidatorResult.success()
        : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", "Bad audience", null))
);`,
    rubric: ['Lists signature (pinned alg), exp, nbf, iss, and aud'],
  }),
  q({
    questionId: 'SB-SEC-JWT-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Where in the Spring Security filter chain should a custom `JwtAuthFilter` be placed?',
    hint: '**Before `UsernamePasswordAuthenticationFilter.class`** using **`http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)`**!',
    mentalModel:
      'Putting it before `UsernamePasswordAuthenticationFilter` ensures `SecurityContextHolder` is populated **before** authorization checks (`AuthorizationFilter`) run!',
    answerMarkdown: [
      '- Register with **`http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)`**.',
      '- **Trap:** Do **NOT** annotate a custom filter with `@Component` AND register it in `SecurityFilterChain`, or Spring Boot registers it **twice** (once globally in Servlet container + once inside Security chain)!',
    ].join('\n'),
    codeSnippet: `http
    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);`,
    rubric: ['Places before UsernamePasswordAuthenticationFilter and notes double-registration trap'],
  }),
  q({
    questionId: 'SB-SEC-JWT-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `kid` (Key ID) in a JWT header, and how does it enable zero-downtime key rotation?',
    hint: '`kid` identifies **which signing key** signed the token — allowing the Auth Server to **publish old + new public keys simultaneously in JWKS**, rotate smoothly, and drop the old key after old JWTs expire!',
    mentalModel:
      'Zero downtime! While rotating keys:\n1. Publish **both `key-v1` and `key-v2`** in `/.well-known/jwks.json`.\n2. Start signing new tokens with `kid: "key-v2"`.\n3. Existing `key-v1` tokens keep verifying cleanly until they expire (15 min later).\n4. Remove `key-v1` from JWKS!',
    answerMarkdown: [
      '- **`kid` header** points to the exact key inside `/.well-known/jwks.json`.',
      '- Enables **zero-downtime key rotation** by serving overlapping old + new public keys.',
    ].join('\n'),
    codeSnippet: `// JWT header: { "alg": "RS256", "kid": "auth-key-2026-12" }
// JWKS returns array of public keys matched by "kid"!`,
    rubric: ['Explains kid header + JWKS overlapping zero-downtime rotation'],
  }),
  // Scenario-based (6)
  q({
    questionId: 'SB-SEC-JWT-011',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user clicks "Logout" (or gets fired / admin bans them!), but their stateless JWT is still valid for another 14 minutes! How do you revoke it immediately?',
    hint: '**3 practical strategies:** **(1) Keep Access JWT short-lived (5–15 min)** + **revoke Refresh Token in DB**, **(2) Redis Deny-list (blacklist) of revoked `jti`s with TTL = remaining expiry**, **(3) User `tokenVersion` counter** in DB/Redis (bump to invalidate ALL devices at once!)!',
    mentalModel:
      'Pure stateless JWTs *cannot* be un-signed once issued. The **Redis `jti` deny-list** keeps lookups tiny (only stores *logged-out* tokens for at most 15 minutes until their TTL auto-expires!)!',
    answerMarkdown: [
      '- **1. Short TTL (5–15 min) + delete Refresh Token** (acceptable for most apps).',
      '- **2. Redis `jti` blacklist:** Store `revoked:{jti}` with TTL = remaining token lifetime (auto-cleans!).',
      '- **3. `tokenVersion` claim:** Increment user’s version in DB/Redis on password reset / compromise to kill **all active sessions instantly**.',
    ].join('\n'),
    codeSnippet: `// On logout with Redis jti deny-list:
long remainingSeconds = Math.max(1, Duration.between(Instant.now(), claims.getExpiration()).getSeconds());
redis.opsForValue().set("jwt:revoked:" + claims.getId(), "1", Duration.ofSeconds(remainingSeconds));

// In JwtAuthFilter:
if (Boolean.TRUE.equals(redis.hasKey("jwt:revoked:" + jti))) {
    // Reject with 401!
}`,
    rubric: ['Lists short TTL + refresh revoke, Redis jti blacklist with TTL, and tokenVersion'],
  }),
  q({
    questionId: 'SB-SEC-JWT-012',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An attacker tampers with your JWT header to `"alg": "none"` and removes the signature. How does a poorly configured library get hacked, and how do you prevent it?',
    hint: '**Classic `alg: none` & algorithm-confusion attack!** **ALWAYS explicitly pin/whitelist the expected algorithm** (`RS256` or `HS256`) on the verifier — never trust the `alg` header inside the incoming token!',
    mentalModel:
      'Another nasty variant: switching `RS256` → `HS256` and signing with the server’s *public key* as the HMAC secret! Pinning the expected algorithm (`SignatureAlgorithm.RS256` / Spring’s `NimbusJwtDecoder.withJwkSetUri(...)`) completely kills both attacks!',
    answerMarkdown: [
      '- **Attack:** `alg: none` (signature stripped) or RS256→HS256 algorithm confusion.',
      '- **Fix:** Explicitly pin the allowed algorithm (`RS256` / `HS256`) when configuring your JWT decoder, and use Spring Security’s **`NimbusJwtDecoder`**.',
    ].join('\n'),
    codeSnippet: `// Spring Security NimbusJwtDecoder pins algorithm safely:
JwtDecoder decoder = NimbusJwtDecoder.withPublicKey(rsaPublicKey)
    .signatureAlgorithm(SignatureAlgorithm.RS256)
    .build();`,
    rubric: ['Explains alg:none / confusion attack and explicitly pinning algorithm'],
  }),
  q({
    questionId: 'SB-SEC-JWT-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your custom `JwtAuthFilter` is annotated with `@Component` AND added via `addFilterBefore(...)` in `SecurityFilterChain`, and now it executes TWICE per request! Why?',
    hint: 'Spring Boot **auto-registers every `@Component Filter` bean in the main Servlet filter chain** — AND `SecurityFilterChain` runs it a **second time**! Fix: **remove `@Component`** (instantiate inside `@Configuration`) OR disable auto-registration with `FilterRegistrationBean.setEnabled(false)`!',
    mentalModel:
      'Classic Spring Boot + Spring Security double-execution bug!',
    answerMarkdown: [
      '- **Cause:** Registered once by Tomcat/Servlet container (because of `@Component`) + once inside Spring Security’s filter chain.',
      '- **Fix 1 *(Cleanest)*:** Remove `@Component` from `JwtAuthFilter` and construct it inside `SecurityConfig`.',
      '- **Fix 2:** Register a `FilterRegistrationBean` with **`registration.setEnabled(false)`**.',
    ].join('\n'),
    codeSnippet: `@Bean
FilterRegistrationBean<JwtAuthFilter> disableServletAutoReg(JwtAuthFilter filter) {
    var reg = new FilterRegistrationBean<>(filter);
    reg.setEnabled(false); // Runs ONLY inside SecurityFilterChain, NOT twice!
    return reg;
}`,
    rubric: ['Explains double registration and shows removing @Component or setEnabled(false)'],
  }),
  q({
    questionId: 'SB-SEC-JWT-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user’s JWT expires while their browser tab is open, and 3 parallel API requests all get `401` simultaneously and all try to call `/auth/refresh` at the same time (causing rotation failure!). How should the frontend + backend handle it?',
    hint: '**Single-flight refresh on frontend** (queue the 3 calls behind ONE shared refresh promise!) + **brief grace window (e.g., 5–10s)** on backend refresh-token rotation!',
    mentalModel:
      'Real-world production detail interviewers love hearing!',
    answerMarkdown: [
      '- **Frontend:** Deduplicate concurrent refresh calls with a single in-flight promise; replay the 3 queued requests with the new token.',
      '- **Backend:** Optionally allow a tiny 5–10s grace window for the just-rotated token to handle network races cleanly.',
    ].join('\n'),
    codeSnippet: `// Frontend interceptor pattern:
// if (isRefreshing) await currentRefreshPromise;
// else { isRefreshing = true; currentRefreshPromise = refreshTokens(); ... }`,
    rubric: ['Mentions frontend single-flight refresh lock and brief backend grace window'],
  }),
  q({
    questionId: 'SB-SEC-JWT-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your JWTs suddenly fail validation on ONLY 1 of 4 Kubernetes pods with "JWT used before issued" (`iat` in the future)! Why?',
    hint: '**Clock skew (NTP drift)** between servers! Allow a small **`clockSkew` (30–60 seconds)** on the JWT validator AND ensure NTP is synced across nodes!',
    mentalModel:
      'If Auth Pod’s clock is 2 seconds ahead of Order Pod’s clock, freshly minted tokens look like they came from the future!',
    answerMarkdown: [
      '- **Cause:** Slight clock drift between the token-issuing pod and the verifying pod.',
      '- **Fix:** Configure a small **clock skew tolerance** (e.g., 30–60s) in `JwtTimestampValidator` + keep NTP synchronized.',
    ].join('\n'),
    codeSnippet: `JwtTimestampValidator timestampValidator = new JwtTimestampValidator(Duration.ofSeconds(30));`,
    rubric: ['Identifies clock skew/NTP drift and adds 30-60s clock skew tolerance'],
  }),
  q({
    questionId: 'SB-SEC-JWT-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your team wants to migrate from custom hand-rolled `JwtAuthFilter` (JJWT) to Spring Security’s built-in **OAuth2 Resource Server** JWT support. What are the benefits?',
    hint: 'Zero hand-rolled crypto/filter bugs! Built-in **`NimbusJwtDecoder`**, automatic **JWKS fetching + caching + rotation**, standard **`iss`/`exp`/`nbf` validation**, and clean `JwtAuthenticationConverter` for roles!',
    mentalModel:
      'Most modern Spring Boot 3 microservices prefer **`spring-boot-starter-oauth2-resource-server`** over hand-writing a custom `OncePerRequestFilter`!',
    answerMarkdown: [
      '- Battle-tested **`NimbusJwtDecoder`** (no custom filter bugs!).',
      '- Automatic **JWKS** key fetching, caching, and zero-downtime rotation.',
      '- Automatic `exp`/`nbf`/`iss` validation + clean role mapping via `JwtAuthenticationConverter`.',
    ].join('\n'),
    codeSnippet: `http.oauth2ResourceServer(oauth2 -> oauth2
    .jwt(jwt -> jwt.jwtAuthenticationConverter(customRolesConverter()))
);`,
    rubric: ['Explains built-in NimbusJwtDecoder, JWKS caching/rotation, and fewer custom bugs'],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-SEC-JWT-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In a standard signed JWT (JWS), how is the PAYLOAD protected?',
    hint: 'Can you decode it on `jwt.io` without any key?',
    mentalModel: 'Standard JWT (JWS) payloads are only **Base64URL-encoded (readable by anyone!)** — the **Signature** protects integrity (tampering), NOT secrecy.',
    answerMarkdown: 'It is only **Base64URL-encoded** (readable by anyone); the signature only prevents tampering.',
    codeSnippet: `// Base64URL encoding != Encryption!`,
    options: [
      { id: 'A', text: 'Encrypted with AES-256' },
      { id: 'B', text: 'Base64URL-encoded only (NOT encrypted — readable by anyone)' },
      { id: 'C', text: 'Hashed with BCrypt' },
      { id: 'D', text: 'Protected by Java serialization' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows JWT payload is encoded, not encrypted'],
    tags: ['Spring Security', 'JWT', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-JWT-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which signing algorithm is BEST for a multi-microservice architecture where only the Auth Service should be able to mint JWTs?',
    hint: 'Asymmetric vs symmetric!',
    mentalModel: '**`RS256` (or `ES256`)** lets only the Auth Service hold the private signing key while all microservices verify with the public key from JWKS.',
    answerMarkdown: '**`RS256` / `ES256`** (asymmetric signing).',
    codeSnippet: `// Auth Service signs with PRIVATE key
// Microservices verify with PUBLIC key (from /.well-known/jwks.json)`,
    options: [
      { id: 'A', text: 'HS256 (shared symmetric secret)' },
      { id: 'B', text: 'RS256 / ES256 (asymmetric private/public keys)' },
      { id: 'C', text: 'alg: none' },
      { id: 'D', text: 'Base64' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows RS256/ES256 prevents microservices from minting tokens'],
    tags: ['Spring Security', 'JWT', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-JWT-019',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Where should a custom `JwtAuthFilter` be registered inside `SecurityFilterChain`?',
    hint: 'Before form/username-password authentication runs!',
    mentalModel: 'Register using **`addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)`**.',
    answerMarkdown: 'Before **`UsernamePasswordAuthenticationFilter.class`**.',
    codeSnippet: `http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);`,
    options: [
      { id: 'A', text: 'After AuthorizationFilter' },
      { id: 'B', text: 'Before UsernamePasswordAuthenticationFilter' },
      { id: 'C', text: 'Inside @RestControllerAdvice' },
      { id: 'D', text: 'Inside HandlerInterceptor.postHandle()' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows addFilterBefore UsernamePasswordAuthenticationFilter'],
    tags: ['Spring Security', 'JWT', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-JWT-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which JWT claim uniquely identifies the token itself so it can be placed in a Redis revocation deny-list?',
    hint: 'JWT ID!',
    mentalModel: '**`jti` (JWT ID)** uniquely identifies an individual token for revocation/replay detection.',
    answerMarkdown: '**`jti`** (JWT ID).',
    codeSnippet: `// { "jti": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", "sub": "user-42", "exp": ... }`,
    options: [
      { id: 'A', text: 'sub' },
      { id: 'B', text: 'iss' },
      { id: 'C', text: 'jti' },
      { id: 'D', text: 'aud' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows jti claim for token revocation'],
    tags: ['Spring Security', 'JWT', 'MCQ'],
  }),
];
