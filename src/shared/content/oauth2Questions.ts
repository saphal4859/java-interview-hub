import type { Question } from '../types.js';

const TS = '2026-12-30T00:17:00.000Z';
const BATCH = 'SB-SEC-OA-20';
const CONCEPT = 'spring.spring-security.oauth-2-0';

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
    tags: ['Spring Security', 'OAuth2', 'OIDC', 'PKCE'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const OAUTH2_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SEC-OA-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is OAuth 2.0, and what problem does it solve?',
    hint: 'An **authorization delegation framework** letting a user grant a third-party app **limited access to their resources** (e.g., Google Calendar) **WITHOUT ever sharing their password**!',
    mentalModel:
      'Think of a **hotel valet key**: you give the valet a special key that starts the car and parks it — **it cannot open the trunk or glovebox**, and you can revoke it anytime without changing your house keys!',
    answerMarkdown: [
      '- **OAuth 2.0 (RFC 6749):** Industry-standard **delegated authorization** framework.',
      '- Uses scoped **Access Tokens** instead of sharing user passwords.',
      '- Supports web apps, SPAs, mobile apps, and machine-to-machine microservices.',
    ].join('\n'),
    codeSnippet: `// Example: "Sign in with Google" + scoped access:
// scope=openid profile email https://www.googleapis.com/auth/calendar.readonly
// App NEVER sees the user's Google password!`,
    rubric: ['Defines OAuth 2.0 as delegated authorization without sharing passwords'],
  }),
  q({
    questionId: 'SB-SEC-OA-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between OAuth 2.0 and OpenID Connect (OIDC)?',
    hint: '**OAuth 2.0 = Authorization** (*access token* — “what can you access?”). **OIDC = Authentication layer built ON TOP of OAuth 2.0** (*ID token JWT* — “who is the logged-in user?”)!',
    mentalModel:
      'Super common interview question! Remember: **OAuth 2.0 alone is NOT authentication** — it only tells you an app has permission to read a resource. Adding **`scope=openid`** activates **OIDC**, which returns a standardized signed **`id_token` (JWT)** telling your app *who* logged in (`sub`, `email`, `name`) + a **`/userinfo` endpoint**!',
    answerMarkdown: [
      '| Feature | OAuth 2.0 | OpenID Connect (OIDC) |',
      '| --- | --- | --- |',
      '| **Purpose** | **Authorization** (API access) | **Authentication** (user identity) |',
      '| **Main token** | **Access Token** | **ID Token** (always a JWT) + Access Token |',
      '| **Identity endpoint** | None standard | **`/userinfo`** |',
      '| **Discovery** | Manual | **`/.well-known/openid-configuration`** |',
    ].join('\n'),
    codeSnippet: `// OIDC adds scope=openid -> Authorization Server returns ID Token (JWT):
// { "sub": "google-123", "email": "alice@example.com", "email_verified": true, "name": "Alice" }`,
    rubric: ['Clearly distinguishes OAuth 2.0 (AuthZ/Access Token) vs OIDC (AuthN/ID Token)'],
  }),
  q({
    questionId: 'SB-SEC-OA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 4 roles in OAuth 2.0?',
    hint: '**1. Resource Owner** (the user), **2. Client** (the app requesting access), **3. Authorization Server** (Keycloak/Auth0/Google — issues tokens), **4. Resource Server** (your Spring Boot API — verifies tokens & serves data)!',
    mentalModel:
      'In a Spring Boot microservice architecture:\n- **Authorization Server:** Keycloak, Auth0, Okta, or Cognito.\n- **Resource Server:** Your Spring Boot REST API (`spring-boot-starter-oauth2-resource-server`).\n- **Client:** React SPA, mobile app, or another backend service.\n- **Resource Owner:** The human user.',
    answerMarkdown: [
      '- **Resource Owner:** User who owns the data.',
      '- **Client:** Application asking for access.',
      '- **Authorization Server:** Authenticates user & mints Access/ID/Refresh tokens.',
      '- **Resource Server:** Protects APIs and validates incoming tokens.',
    ].join('\n'),
    codeSnippet: `// Typical Spring Boot setup:
//   Frontend (Client) -> Keycloak (Auth Server) -> Spring Boot API (Resource Server)`,
    rubric: ['Names all 4 OAuth 2.0 roles accurately'],
  }),
  q({
    questionId: 'SB-SEC-OA-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Walk through the OAuth 2.0 Authorization Code Flow step by step.',
    hint: '**1. User redirected to Auth Server `/authorize` → 2. Logs in & consents → 3. Redirect back with short-lived `code` (+ `state` check!) → 4. Client exchanges `code` (+ `client_secret` or PKCE `code_verifier`) on back-channel `POST /token` → 5. Gets Access Token + Refresh Token!**',
    mentalModel:
      'Why the extra hop with an authorization **`code`**? Because the browser URL bar is **visible to history, extensions, and referer headers** — so the real Access Token is **never exposed in the browser redirect**, only exchanged securely server-to-server over HTTPS `POST /token`!',
    answerMarkdown: [
      '- **1.** Client redirects user to `/authorize?response_type=code&client_id=...&scope=...&state=XYZ`.',
      '- **2.** User logs in and grants consent.',
      '- **3.** Auth Server redirects back to `redirect_uri?code=ABC&state=XYZ`.',
      '- **4.** Client verifies **`state`** (prevents CSRF!).',
      '- **5.** Client sends back-channel `POST /token` with `code` + `client_secret` (or PKCE `code_verifier`) → receives Access Token (+ ID/Refresh Token).',
    ].join('\n'),
    codeSnippet: `// Back-channel token exchange (HTTPS POST — never in browser URL!):
// POST https://auth.acme.com/oauth2/token
//   grant_type=authorization_code
//   code=SplxlOBeZQQYbYS6WxSbIA
//   redirect_uri=https://app.acme.com/callback
//   code_verifier=<PKCE random secret>`,
    rubric: ['Explains all 5 steps including state check and back-channel token exchange'],
  }),
  q({
    questionId: 'SB-SEC-OA-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is PKCE (Proof Key for Code Exchange), and why is it mandatory in OAuth 2.1?',
    hint: 'Prevents **authorization code interception attacks** on SPAs & mobile apps (public clients that can’t hide a `client_secret`)! Client sends **`SHA256(code_verifier)`** on `/authorize` and proves ownership with raw **`code_verifier`** on `/token`!',
    mentalModel:
      'Even if a malicious app intercepts the temporary `code` on a mobile deep link, **it doesn’t have the random `code_verifier` stored in the real app’s memory**, so `/token` rejects the thief immediately!',
    answerMarkdown: [
      '- Client generates random **`code_verifier`** and sends `code_challenge = BASE64URL(SHA256(code_verifier))` with `code_challenge_method=S256` on `/authorize`.',
      '- On `/token`, client sends the raw **`code_verifier`** — Auth Server hashes and compares!',
      '- **OAuth 2.1:** Mandatory for **all** Authorization Code flows (even confidential clients!).',
    ].join('\n'),
    codeSnippet: `// Step 1 (/authorize): send SHA-256 hash -> code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
// Step 2 (/token):     send raw secret -> code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
// Auth Server verifies: SHA256(code_verifier) == code_challenge!`,
    rubric: ['Explains code_verifier, code_challenge (S256), and code interception protection'],
  }),
  q({
    questionId: 'SB-SEC-OA-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Client Credentials Grant, and when do you use it?',
    hint: '**Machine-to-machine (service-to-service)** auth with **NO human user involved**! Service A sends its `client_id` + `client_secret` to `/token` and gets an Access Token to call Service B!',
    mentalModel:
      'Used for **cron jobs, Kafka workers, and internal microservice-to-microservice calls** (e.g., `OrderService` calling `InventoryService`).',
    answerMarkdown: [
      '- Used for **service-to-service (M2M)** communication — no user login or browser redirect.',
      '- No Refresh Token is issued (the service simply requests a new Access Token when expired).',
    ].join('\n'),
    codeSnippet: `// application.yml for Spring Boot OAuth2 Client (service-to-service):
// spring.security.oauth2.client.registration.inventory:
//   client-id: order-service
//   client-secret: \${INVENTORY_CLIENT_SECRET}
//   authorization-grant-type: client_credentials
//   scope: inventory.write`,
    rubric: ['Identifies M2M service-to-service use case and no refresh token'],
  }),
  q({
    questionId: 'SB-SEC-OA-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why are the Implicit Flow and Resource Owner Password Credentials (ROPC) Grant deprecated in OAuth 2.1?',
    hint: '**Implicit Flow** leaks Access Tokens **directly in the browser URL fragment** (`#access_token=...`). **ROPC** forces users to **hand their raw password to the client app** (defeating OAuth’s entire purpose and breaking MFA/SSO!)!',
    mentalModel:
      'Never pick either in a new system! Use **Authorization Code + PKCE** for users and **Client Credentials** for services.',
    answerMarkdown: [
      '- **Implicit Flow *(deprecated)*:** Exposes access tokens in URL fragments, browser history, and logs. Replaced by **Auth Code + PKCE**.',
      '- **ROPC / Password Grant *(deprecated)*:** Shares raw passwords with clients, breaks MFA/SSO. Removed in OAuth 2.1.',
    ].join('\n'),
    codeSnippet: `// OAuth 2.1 approved grants:
//   Human users (Web / SPA / Mobile) -> Authorization Code + PKCE
//   Machine-to-machine (Services)    -> Client Credentials
//   Smart TVs / CLIs                 -> Device Authorization Grant`,
    rubric: ['Explains security flaws of Implicit and Password grants'],
  }),
  q({
    questionId: 'SB-SEC-OA-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you configure a Spring Boot 3 app as an OAuth 2.0 Resource Server validating JWTs from Keycloak/Auth0/Okta?',
    hint: 'Add **`spring-boot-starter-oauth2-resource-server`**, set **`spring.security.oauth2.resourceserver.jwt.issuer-uri`**, and enable **`.oauth2ResourceServer(o -> o.jwt(...))`**!',
    mentalModel:
      'Literally **3 lines of YAML + 1 line of Java** — Spring Boot auto-discovers JWKS from `issuer-uri`, caches keys, verifies signatures + `exp`/`iss`, and rotates keys automatically!',
    answerMarkdown: [
      '- Dependency: **`spring-boot-starter-oauth2-resource-server`**.',
      '- Property: **`issuer-uri`** (auto-discovers `/.well-known/openid-configuration` & `jwks_uri`) or explicit `jwk-set-uri`.',
    ].join('\n'),
    codeSnippet: `// SecurityFilterChain:
@Bean
SecurityFilterChain resourceServerChain(HttpSecurity http) throws Exception {
    return http
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(a -> a
            .requestMatchers("/actuator/health").permitAll()
            .requestMatchers("/api/orders/**").hasAuthority("SCOPE_orders:read")
            .anyRequest().authenticated()
        )
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
        .build();
}`,
    rubric: ['Shows starter, issuer-uri discovery, and oauth2ResourceServer().jwt() config'],
  }),
  q({
    questionId: 'SB-SEC-OA-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the `state` parameter in OAuth 2.0, and what attack does it prevent?',
    hint: 'A **cryptographically random, single-use value** sent on `/authorize` and verified on callback — **prevents Login CSRF attacks** (tricking a victim into linking/logging into an attacker’s account)!',
    mentalModel:
      'Spring Security’s `oauth2Login()` generates and verifies `state` automatically — never disable or omit it when building custom OAuth flows!',
    answerMarkdown: [
      '- Random nonce generated by the Client before redirecting to `/authorize`.',
      '- Compared against the value returned on the callback redirect — mismatch = reject (**prevents CSRF**).',
    ].join('\n'),
    codeSnippet: `// Redirect: /authorize?...&state=k9f2a8b1...
// Callback: /callback?code=ABC&state=k9f2a8b1... (MUST match session state!)`,
    rubric: ['Explains CSRF prevention using random state parameter'],
  }),
  q({
    questionId: 'SB-SEC-OA-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between OAuth 2.0 `scope` and user `roles`?',
    hint: '**`scope`** = **what the *client app* is permitted to do** (`orders:read`, `calendar.readonly`). **`role`** = **what the *user* is allowed to do** (`ROLE_ADMIN`, `ROLE_USER`).',
    mentalModel:
      'Even an `ADMIN` user logging into a third-party read-only dashboard with `scope=orders:read` **still cannot delete orders** through that app!',
    answerMarkdown: [
      '- **`scope`:** Restricts **client app** permissions (user consents to scopes).',
      '- **`role`:** Defines the **user’s** privileges inside your system.',
      '- Effective permission = **intersection** of user roles and granted client scopes.',
    ].join('\n'),
    codeSnippet: `// Spring Security auto-prefixes scopes with "SCOPE_":
// scope: "orders:read" -> GrantedAuthority("SCOPE_orders:read")`,
    rubric: ['Distinguishes client-level scope vs user-level role and SCOPE_ prefix'],
  }),
  // Scenario-based (6)
  q({
    questionId: 'SB-SEC-OA-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Spring Boot Resource Server receives a Keycloak JWT containing `"realm_access": { "roles": ["ADMIN"] }`, yet `@PreAuthorize("hasRole(\x27ADMIN\x27)")` returns `403 Forbidden`! Why?',
    hint: '**Spring Security only reads the `scope`/`scp` claim by default (prefixing `SCOPE_`)** — it does **NOT** know Keycloak’s nested `realm_access.roles` structure! Plug in a custom **`JwtAuthenticationConverter`** mapping roles to **`ROLE_ADMIN`**!',
    mentalModel:
      'The #1 real-world Keycloak + Spring Boot integration bug! Once you map `realm_access.roles` → `new SimpleGrantedAuthority("ROLE_" + role)`, `hasRole("ADMIN")` works everywhere!',
    answerMarkdown: [
      '- **Cause:** Default converter reads `scope`/`scp` → `SCOPE_*`, ignoring `realm_access.roles`.',
      '- **Fix:** Register a custom **`JwtAuthenticationConverter`** extracting nested roles with `"ROLE_"` prefix.',
    ].join('\n'),
    codeSnippet: `@Bean
JwtAuthenticationConverter keycloakRolesConverter() {
    JwtAuthenticationConverter conv = new JwtAuthenticationConverter();
    conv.setJwtGrantedAuthoritiesConverter(jwt -> {
        Map<String, Object> realm = jwt.getClaimAsMap("realm_access");
        if (realm == null || !realm.containsKey("roles")) return List.of();
        List<String> roles = (List<String>) realm.get("roles");
        return roles.stream()
            .map(r -> (GrantedAuthority) new SimpleGrantedAuthority("ROLE_" + r))
            .toList();
    });
    return conv;
}`,
    rubric: ['Explains default SCOPE_ mapping and writes custom JwtAuthenticationConverter'],
  }),
  q({
    questionId: 'SB-SEC-OA-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your React SPA stores a `client_secret` inside its JavaScript bundle to run the OAuth2 Authorization Code flow. What’s wrong and how do you fix it?',
    hint: '**A React SPA is a *public client* — ANY secret inside JS is publicly readable in DevTools!** Remove `client_secret` and use **Authorization Code + PKCE** (or the **Backend-For-Frontend / BFF pattern**)!',
    mentalModel:
      'BFF (Backend-For-Frontend) is the gold-standard enterprise SPA pattern: a thin confidential server holds the tokens and talks to the browser strictly via `HttpOnly` session cookies!',
    answerMarkdown: [
      '- **Bug:** Anything in browser JS can be extracted by users/attackers.',
      '- **Fix 1:** Use **Authorization Code + PKCE** (no `client_secret`).',
      '- **Fix 2 *(Highest security)*:** Use **BFF (Backend-For-Frontend)** keeping tokens entirely server-side.',
    ].join('\n'),
    codeSnippet: `// NEVER put client_secret in React/Angular/Mobile!
// Public client -> Auth Code + PKCE (or BFF with HttpOnly cookie!)`,
    rubric: ['Explains public client cannot hold secrets; recommends PKCE or BFF'],
  }),
  q({
    questionId: 'SB-SEC-OA-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `OrderService` calls `InventoryService` asynchronously in a background Kafka job (no HTTP user request). Which OAuth2 flow should it use?',
    hint: '**Client Credentials Grant!** Service A gets its own service token from the Auth Server using its `client_id` + `client_secret`, caches it until near expiry, and attaches `Authorization: Bearer <token>`!',
    mentalModel:
      'Never reuse or persist a human user’s short-lived JWT inside Kafka messages for hours — by the time a retry runs, it’s expired!',
    answerMarkdown: [
      '- Use **OAuth 2.0 Client Credentials Grant** for M2M calls.',
      '- Cache the access token in memory and refresh automatically slightly before `exp`.',
    ].join('\n'),
    codeSnippet: `// Spring Security OAuth2ClientRestClientInterceptor handles fetch + cache + auto-refresh!`,
    rubric: ['Selects Client Credentials Grant and token caching'],
  }),
  q({
    questionId: 'SB-SEC-OA-014',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Auth Server (Keycloak) is temporarily down for 2 minutes. Do your Spring Boot Resource Servers stop accepting valid JWTs?',
    hint: '**No!** Because **`NimbusJwtDecoder` caches the JWKS public keys in memory**, already-issued valid JWTs continue verifying normally — **only *new logins* and *new unknown `kid` keys* fail**!',
    mentalModel:
      'That resilience is one of the biggest wins of **stateless asymmetric JWT + JWKS caching** over opaque token introspection (`/introspect`), which calls the Auth Server on every request!',
    answerMarkdown: [
      '- **Already-issued JWTs:** Keep working seamlessly using cached JWKS public keys.',
      '- **New logins / token refreshes:** Temporarily fail until Auth Server recovers.',
      '- Contrast with **Opaque Tokens**: require `/introspect` call (or cached introspection) to Auth Server.',
    ].join('\n'),
    codeSnippet: `// JWT (self-contained) -> verifies locally with cached JWKS (survives Auth Server blip!)
// Opaque token         -> needs /introspect call to Auth Server`,
    rubric: ['Explains JWKS caching allows offline verification of valid JWTs'],
  }),
  q({
    questionId: 'SB-SEC-OA-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A misconfigured OAuth2 client allows wildcard `redirect_uri` like `https://app.example.com/*`. Why is that dangerous?',
    hint: '**Open Redirect → Authorization Code theft!** An attacker tricks a user into redirecting the `code` to an attacker-controlled page (`https://app.example.com/../../evil`)! Always **exact-match allowlist `redirect_uri`**!',
    mentalModel:
      'One of the most common OAuth2 vulnerabilities in bug bounties — strictly exact-match every registered `redirect_uri`!',
    answerMarkdown: [
      '- **Risk:** Authorization code / token leakage via open redirect.',
      '- **Fix:** Register and validate **exact** `redirect_uri` strings (no wildcards!).',
    ].join('\n'),
    codeSnippet: `// BAD:  https://*.example.com/*
// GOOD: https://app.example.com/login/oauth2/code/keycloak`,
    rubric: ['Identifies open redirect code theft and enforces exact-match redirect_uri'],
  }),
  q({
    questionId: 'SB-SEC-OA-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What is the difference between a JWT Access Token and an Opaque Access Token, and when would you pick Opaque?',
    hint: '**JWT** = self-contained (fast local verify, harder to revoke). **Opaque** = random meaningless string validated via Auth Server **`/introspect`** (instant revocation + zero data exposed externally!).',
    mentalModel:
      'Many high-security banks use **Opaque tokens at the public edge (API Gateway)** and swap them internally for **short-lived JWTs** between microservices (the **Phantom Token pattern**)!',
    answerMarkdown: [
      '- **JWT:** Fast, offline verification; harder to revoke immediately.',
      '- **Opaque:** **Instant revocation** & zero readable payload; requires `/introspect` lookup (cached briefly).',
    ].join('\n'),
    codeSnippet: `// Phantom Token Pattern:
// Browser <-> API Gateway (Opaque token) <-> Internal Microservices (short-lived JWT)`,
    rubric: ['Contrasts offline verify vs instant revocation / introspection + Phantom Token'],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-SEC-OA-017',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which layer built ON TOP of OAuth 2.0 specifically provides user AUTHENTICATION and an `id_token` JWT?',
    hint: 'OID...?',
    mentalModel: '**OpenID Connect (OIDC)** adds authentication (`scope=openid`, `id_token`, `/userinfo`) on top of OAuth 2.0.',
    answerMarkdown: '**OpenID Connect (OIDC)**.',
    codeSnippet: `// OAuth 2.0 = Authorization (access_token)
// OIDC      = Authentication (id_token JWT)`,
    options: [
      { id: 'A', text: 'SAML 1.0' },
      { id: 'B', text: 'OpenID Connect (OIDC)' },
      { id: 'C', text: 'CORS' },
      { id: 'D', text: 'PKCE' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows OIDC provides AuthN on top of OAuth 2.0'],
    tags: ['Spring Security', 'OIDC', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-OA-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which OAuth 2.0 extension protects public clients (SPAs & mobile apps) against authorization code interception attacks?',
    hint: '`code_verifier` + `code_challenge`!',
    mentalModel: '**PKCE (Proof Key for Code Exchange)** prevents stolen authorization codes from being exchanged without the random `code_verifier`.',
    answerMarkdown: '**PKCE** (Proof Key for Code Exchange).',
    codeSnippet: `// SHA256(code_verifier) == code_challenge`,
    options: [
      { id: 'A', text: 'Implicit Grant' },
      { id: 'B', text: 'PKCE (Proof Key for Code Exchange)' },
      { id: 'C', text: 'Basic Auth' },
      { id: 'D', text: 'CORS' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows PKCE prevents code interception'],
    tags: ['Spring Security', 'PKCE', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-OA-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which OAuth 2.0 grant type is designed for machine-to-machine (service-to-service) communication with NO user involved?',
    hint: 'Client...?',
    mentalModel: '**Client Credentials Grant** authenticates the client application itself for M2M calls.',
    answerMarkdown: '**Client Credentials Grant**.',
    codeSnippet: `// grant_type=client_credentials`,
    options: [
      { id: 'A', text: 'Authorization Code Grant' },
      { id: 'B', text: 'Implicit Grant' },
      { id: 'C', text: 'Client Credentials Grant' },
      { id: 'D', text: 'Device Code Grant' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Client Credentials for M2M'],
    tags: ['Spring Security', 'OAuth2', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-OA-020',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What prefix does Spring Security automatically add to OAuth 2.0 JWT `scope` claims by default?',
    hint: '`hasAuthority("..._orders:read")`!',
    mentalModel: 'Spring Security prefixes scope claims with **`SCOPE_`** (e.g., `SCOPE_orders:read`).',
    answerMarkdown: '**`SCOPE_`**.',
    codeSnippet: `// JWT scope "orders:read" -> GrantedAuthority("SCOPE_orders:read")`,
    options: [
      { id: 'A', text: 'ROLE_' },
      { id: 'B', text: 'PERM_' },
      { id: 'C', text: 'SCOPE_' },
      { id: 'D', text: 'AUTH_' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows SCOPE_ default authority prefix'],
    tags: ['Spring Security', 'OAuth2', 'MCQ'],
  }),
];
