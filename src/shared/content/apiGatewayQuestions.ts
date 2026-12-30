import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-GW-30';
const CONCEPT = 'microservices.architecture-and-communication.api-gateway';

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
    trackId: 'microservices',
    groupName: 'Architecture and communication',
    codeSnippet: '',
    codeLang: 'yaml',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'API Gateway'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const API_GATEWAY_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-GW-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is an **API Gateway**, and why do microservices need one?',
    answerMarkdown: `### Hotel Reception Desk Analogy

Instead of guests (Web/Mobile apps) knowing the room number of every single department (50+ microservices), **every request enters through ONE front door**: the **API Gateway**!

\`\`\`text
Web App  ---\\                          /--> /api/users/**   --> [User Service]
Mobile   ----+--> [  API GATEWAY  ] --+---> /api/orders/**  --> [Order Service]
Partner  ---/   (Auth, RateLimit,      \\--> /api/pay/**     --> [Payment Service]
                 CORS, Logging, TLS)
\`\`\`

**Cross-cutting jobs it centralizes:**
- 🔐 Authentication & JWT validation
- 🚦 Rate limiting & throttling
- 🌐 CORS & SSL/TLS termination
- 🧭 Routing & load balancing
- 📊 Logging, metrics & tracing (\`traceId\`)`,
    codeSnippet: `spring:
  cloud:
    gateway:
      routes:
        - id: order-service
          uri: lb://order-service
          predicates:
            - Path=/api/orders/**`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a **Reverse Proxy** (Nginx), a **Load Balancer**, and an **API Gateway**?',
    answerMarkdown: `### Progressive Layers of Smarts

| Component | Layer | Main Job |
|---|---|---|
| **Load Balancer** (ALB / NLB) | L4 / L7 | Spread traffic evenly across identical instances |
| **Reverse Proxy** (Nginx / HAProxy) | L7 | Hide backend IPs, SSL termination, caching, basic routing |
| **API Gateway** (Spring Cloud GW / Kong / Apigee) | L7 (API-aware!) | **All of the above +** JWT auth, rate limiting per user/key, API versioning, request transformation, aggregation |`,
    codeSnippet: `Client -> [Load Balancer] -> [API Gateway (Auth + Rate Limit + Route)] -> [Microservices]`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 3 core building blocks of **Spring Cloud Gateway**?',
    answerMarkdown: `### Route = Predicate + Filters + URI

1. **Route**: Destination service URI (\`lb://order-service\`).
2. **Predicate**: *When* does this route match? (e.g., \`Path=/api/orders/**\`, \`Method=GET\`, \`Header=X-Version,v2\`).
3. **Filter**: *What* to modify before/after forwarding? (e.g., \`StripPrefix=1\`, \`AddRequestHeader\`, \`RequestRateLimiter\`, \`CircuitBreaker\`).`,
    codeSnippet: `spring:
  cloud:
    gateway:
      routes:
        - id: orders
          uri: lb://order-service
          predicates:
            - Path=/api/v1/orders/**
            - Method=GET,POST
          filters:
            - StripPrefix=2
            - AddRequestHeader=X-Gateway-Source, web`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Backend for Frontend (BFF)** pattern?',
    answerMarkdown: `### Separate Gateways Tailored for Mobile vs Web!

- **📱 Mobile BFF**: Returns **compact JSON** (smaller payloads, fewer fields, fewer round trips to save battery & 4G data!).
- **💻 Web BFF**: Returns **rich desktop JSON** with dashboards, pagination, and bulk tables.
- **🤝 Partner BFF**: Strict API-key quotas & versioned external contract.

\`\`\`text
iOS/Android -> [Mobile BFF] --\\
React Web   -> [Web BFF]    ---+--> [Order] [User] [Catalog]
Partners    -> [Partner GW] --/
\`\`\``,
    codeSnippet: `// Mobile /home aggregates 3 calls into 1 compact response!
// Web /dashboard includes extra charts & admin metadata.`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which architecture pattern solves the problem of an API Gateway becoming a single bloated bottleneck serving Web, Mobile, and Third-Party clients?',
    options: [
      { id: 'A', text: 'Service Registry' },
      { id: 'B', text: 'Backend for Frontend (BFF)' },
      { id: 'C', text: 'Two-Phase Commit' },
      { id: 'D', text: 'Outbox Pattern' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Backend for Frontend (BFF)

Instead of one giant gateway trying to satisfy every client, each client experience (Web, iOS, Partner) gets its own focused, lightweight BFF!`,
    codeSnippet: `// Web Team owns Web BFF | Mobile Team owns Mobile BFF -> fast independent iterations!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'MCQ'],
  }),
  q({
    questionId: 'MS-GW-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Should you put **business logic** inside the API Gateway?',
    answerMarkdown: `### NO! Keep the Gateway "Thin and Dumb"!

- ✅ **Allowed in Gateway**: routing, JWT verification, rate limiting, CORS, TLS, header enrichment, logging/tracing, simple circuit breaking.
- ❌ **Forbidden in Gateway**: DB access, complex pricing/discount calculations, multi-step business workflows!

Otherwise, the gateway becomes a **giant bottleneck and Single Point of Failure** that every team has to deploy!`,
    codeSnippet: `// Gateway = smart traffic cop, NOT a business logic service!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is **Spring Cloud Gateway** built on **WebFlux (Netty non-blocking I/O)** instead of traditional Tomcat blocking threads?',
    answerMarkdown: `### Handling Tens of Thousands of Concurrent Connections

An API Gateway spends 99% of its time **waiting on network I/O** from downstream services!
- **Tomcat (thread-per-request)**: 10,000 slow connections = exhausted thread pool!
- **Netty event loop (non-blocking)**: Handles 10,000+ concurrent proxied requests with just a **handful of CPU threads** and tiny RAM!`,
    codeSnippet: `// Never call Thread.sleep() or blocking JDBC inside a Spring Cloud Gateway filter!
// Blocking a Netty event-loop thread freezes ALL traffic on that core!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Centralized JWT Authentication** work at the API Gateway (and what headers are forwarded downstream)?',
    answerMarkdown: `### Verify Once at the Edge, Trust Inside (or Re-Verify for Zero-Trust)

1. Gateway validates the JWT signature, expiry, and issuer **once**.
2. Extracts \`userId\` and \`roles\`, strips any spoofed incoming \`X-User-Id\` header, and injects trusted headers (\`X-User-Id\`, \`X-User-Roles\`) downstream!
3. **Zero-Trust upgrade**: Downstream services can also verify the signed JWT (fast local RSA/JWKS check) or use **mTLS** so nobody inside the cluster can spoof headers!`,
    codeSnippet: `// Strip client-spoofed headers first, then inject verified identity!
ServerHttpRequest mutated = exchange.getRequest().mutate()
    .headers(h -> h.remove("X-User-Id"))
    .header("X-User-Id", claims.getSubject())
    .header("X-User-Roles", String.join(",", roles))
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you configure **Redis Rate Limiting** in Spring Cloud Gateway?',
    answerMarkdown: `### Protect Downstream Services From Spikes & Bots

Spring Cloud Gateway includes a built-in **Token Bucket** rate limiter backed by **Redis** (so counters stay consistent across multiple gateway pods!).`,
    codeSnippet: `filters:
  - name: RequestRateLimiter
    args:
      redis-rate-limiter.replenishRate: 20   # 20 req/sec steady
      redis-rate-limiter.burstCapacity: 40   # allow short bursts up to 40
      key-resolver: "#{@userKeyResolver}"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **GlobalFilter** vs **GatewayFilter** in Spring Cloud Gateway?',
    answerMarkdown: `### Every Route vs One Route

- **\`GlobalFilter\`**: Runs automatically on **every single route** (e.g., correlation ID injection, JWT validation, request logging).
- **\`GatewayFilter\`**: Applied selectively to **specific routes** (e.g., \`StripPrefix\`, route-specific rate limit, custom rewrite).`,
    codeSnippet: `@Component
class TraceHeaderFilter implements GlobalFilter, Ordered {
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String id = UUID.randomUUID().toString();
        exchange.getRequest().mutate().header("X-Correlation-Id", id);
        return chain.filter(exchange);
    }
    public int getOrder() { return -1; }
}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **API Gateway Aggregation / Composition**?',
    answerMarkdown: `### Saving Round Trips From Mobile Clients

When a product page needs **Product + Reviews + Inventory**, instead of the mobile app making 3 separate internet calls over slow 4G, the Gateway/BFF fans out **in parallel inside the fast data center** and returns **1 combined JSON**!`,
    codeSnippet: `Mobile -> GET /product-page/42 -> [BFF/GW]
                                      ├── (parallel) CatalogService (12ms)
                                      ├── (parallel) ReviewService  (18ms)
                                      └── (parallel) StockService   (9ms)
                                   <- 1 combined JSON (~20ms total!)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you prevent the API Gateway from becoming a **Single Point of Failure (SPOF)**?',
    answerMarkdown: `### High Availability at the Edge

1. Run **multiple stateless gateway replicas** across multiple Availability Zones behind an AWS ALB / cloud load balancer.
2. Enable **Kubernetes HPA** (auto-scaling on CPU/RPS).
3. Keep the gateway lightweight with **strict timeouts** and **circuit breakers** so one dead downstream service never hangs the gateway!`,
    codeSnippet: `Internet -> [Multi-AZ Load Balancer] -> [GW Pod 1] [GW Pod 2] [GW Pod 3]`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **SSL/TLS Termination** at the API Gateway, and what is **mTLS** inside the cluster?',
    answerMarkdown: `### Edge Encryption vs Service-to-Service Encryption

- **TLS Termination**: Gateway handles public HTTPS certificates from browsers, reducing cert management overhead across 50 services.
- **mTLS (Mutual TLS)**: Inside the cluster (often via **Istio / Linkerd** service mesh), services verify **each other's certificates** for zero-trust encryption in transit!`,
    codeSnippet: `Browser --(HTTPS/TLS)--> [API Gateway] --(mTLS via Service Mesh)--> [Order Service]`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Compare popular API Gateways: **Spring Cloud Gateway**, **Kong**, **AWS API Gateway**, and **Envoy**.',
    answerMarkdown: `### Quick Selection Guide

| Gateway | Best Fit |
|---|---|
| **Spring Cloud Gateway** | Java/Spring teams wanting Java filters & Spring ecosystem integration |
| **Kong** | Enterprise plugin ecosystem (OAuth, rate-limit, billing), high performance |
| **AWS API Gateway** | Serverless (Lambda) / AWS-native managed ops |
| **Envoy** | Cloud-native K8s / Service Mesh (Istio) high-throughput edge |`,
    codeSnippet: `// Always configure CORS in ONE place (Gateway), NOT both Gateway and downstream!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does the `StripPrefix` filter do in Spring Cloud Gateway?',
    answerMarkdown: `### Trimming Public URL Prefixes

If a client calls \`GET /api/v1/orders/42\`, and \`OrderService\` listens on \`GET /orders/42\`:
\`StripPrefix=2\` drops the first **2 path segments** (\`/api\` and \`/v1\`) and forwards \`/orders/42\`!`,
    codeSnippet: `// Incoming:  /api/v1/orders/42
// Filter:    StripPrefix=2
// Forwarded: /orders/42`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle **internal service-to-service calls** — should they go back THROUGH the API Gateway?',
    answerMarkdown: `### Usually NO (Avoid Hairpinning!)

- **External -> Internal (North-South traffic)**: Go through the **API Gateway**.
- **Service -> Service (East-West traffic)**: Call directly via internal DNS / K8s Service / Service Mesh (saves an extra network hop & keeps gateway load lower!).`,
    codeSnippet: `North-South: Client -> [API Gateway] -> OrderService
East-West:   OrderService -> http://inventory-service:8080 (direct internal!)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Circuit Breaker** work inside Spring Cloud Gateway?',
    answerMarkdown: `### Fast Fallback at the Edge

If \`RecommendationService\` slows down or crashes, the Gateway opens the circuit and immediately returns a cached/default fallback route (e.g., \`forward:/fallback/recommendations\`) instead of piling up waiting requests!`,
    codeSnippet: `filters:
  - name: CircuitBreaker
    args:
      name: recCB
      fallbackUri: forward:/fallback/recommendations`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Canary / Weighted Routing** at the API Gateway?',
    answerMarkdown: `### Safe Progressive Releases

Split traffic between \`v1\` and \`v2\` using weights — no client changes needed!`,
    codeSnippet: `routes:
  - id: orders-v1
    uri: lb://order-service-v1
    predicates:
      - Path=/api/orders/**
      - Weight=orders-group, 90
  - id: orders-v2
    uri: lb://order-service-v2
    predicates:
      - Path=/api/orders/**
      - Weight=orders-group, 10`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do **CORS** errors happen behind an API Gateway, and how do you fix duplicate header errors?',
    answerMarkdown: `### Configure CORS in ONE Place Only!

If both the API Gateway AND \`OrderService\` add \`Access-Control-Allow-Origin\`, browsers reject the response with:
\`contains multiple values 'https://app.com, https://app.com'\`!

Configure CORS **only on the API Gateway** (or use \`DedupeResponseHeader=Access-Control-Allow-Origin\`).`,
    codeSnippet: `default-filters:
  - DedupeResponseHeader=Access-Control-Allow-Credentials Access-Control-Allow-Origin`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why should you avoid calling blocking JDBC or `Thread.sleep()` inside a Spring Cloud Gateway filter?',
    options: [
      { id: 'A', text: 'Netty rejects any Java class using java.sql' },
      { id: 'B', text: 'It blocks Netty event-loop threads, stalling thousands of concurrent requests' },
      { id: 'C', text: 'Spring Cloud Gateway only supports Python filters' },
      { id: 'D', text: 'It disables SSL termination' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Protect the Event Loop!

Spring Cloud Gateway runs on a tiny pool of non-blocking Netty event-loop threads (often equal to CPU cores). Blocking even a few threads stalls the entire gateway!`,
    codeSnippet: `// Always use reactive WebClient / ReactiveRedisTemplate inside Gateway filters!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'MCQ'],
  }),
  q({
    questionId: 'MS-GW-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An attacker sends a forged HTTP header `X-User-Id: 1` (admin) directly to your public API Gateway. How do you prevent identity spoofing?',
    answerMarkdown: `### Always Strip Incoming Internal Headers at the Edge!

Never trust \`X-User-Id\` or \`X-User-Roles\` coming from the public internet! Your Gateway auth filter must **remove** those headers first, validate the cryptographic JWT, and **then** re-inject the verified values!`,
    codeSnippet: `// Step 1: REMOVE any client-provided X-User-Id / X-User-Roles
// Step 2: Validate JWT signature
// Step 3: Set verified X-User-Id / X-User-Roles`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your mobile app makes 7 separate HTTPS calls just to render the Home Screen, and users on 3G report 4-second load times. How does an API Gateway / BFF solve this?',
    answerMarkdown: `### Mobile BFF Aggregation

Add a \`GET /mobile/home\` endpoint on the Mobile BFF that calls those 7 services **in parallel** over the fast internal network, trims unused fields, and returns **1 tiny JSON** in ~150ms!`,
    codeSnippet: `// 7 slow internet RTTs -> 1 internet RTT + parallel internal fan-out!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-023',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: After adding a third-party logging SDK that makes a synchronous HTTP call inside a Spring Cloud Gateway `GlobalFilter`, p99 latency jumps from **15ms to 2,500ms** across **ALL** services! Why?',
    answerMarkdown: `### Blocked Netty Event Loop

The synchronous SDK blocked the tiny Netty event-loop thread pool — starving even totally unrelated routes! Switch to **non-blocking async logging** (or fire-and-forget queue) immediately.`,
    codeSnippet: `// Never perform blocking I/O on Netty event-loop threads!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user reports `POST /api/orders` succeeded in the database, but the client got **504 Gateway Timeout** and retried — creating a **duplicate order**! What went wrong?',
    answerMarkdown: `### Timeout Mismatch + Missing Idempotency

The Gateway's timeout (e.g., 2s) was shorter than \`OrderService\`'s processing time (3.5s)! Fix **both**:
1. Align timeouts (Gateway timeout > downstream service timeout).
2. Require an **\`Idempotency-Key\`** header on \`POST /orders\` so retries never double-create!`,
    codeSnippet: `// Always pair retries/timeouts with Idempotency-Key on write APIs!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You scale Spring Cloud Gateway from 1 pod to 5 pods, and suddenly your **in-memory** rate limiter lets users send **5x** the allowed quota! Why?',
    answerMarkdown: `### Local Memory Isn't Shared Across Pods

Each pod counts requests independently (\`100 req/min * 5 pods = 500 req/min\`!). Switch to a **centralized Redis rate limiter** so all 5 gateway pods share one global counter!`,
    codeSnippet: `// Multi-pod rate limit MUST use shared Redis (Lua token bucket script)!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `OrderService` receives a request from inside the cluster (skipping the gateway) and crashes because `X-User-Id` is missing. How do you handle internal traffic cleanly?',
    answerMarkdown: `### Zero-Trust Service-to-Service Auth

Either propagate the original **Bearer JWT** (and validate it locally in downstream services), OR authenticate internal calls with **OAuth2 Client Credentials / mTLS**! Never assume a request only came through the Gateway.`,
    codeSnippet: `// Defense in depth: Gateway validates edge JWT + downstream verifies JWT/mTLS too!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A microservice returns `500 Internal Server Error` with a huge Java stack trace. How should the API Gateway protect external clients?',
    answerMarkdown: `### Sanitize Error Responses at the Edge

Configure a global error handler on the Gateway/services to return a clean RFC-7807 \`ProblemDetail\` with a **\`correlationId\`** — log the full stack trace internally, **never** leak class names or SQL errors to clients!`,
    codeSnippet: `{ "title": "Internal Error", "status": 500, "correlationId": "a9f2-31b0" }`,
    codeLang: 'json',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Clients upload 50 MB videos directly through your Spring Cloud Gateway, spiking gateway RAM and causing 503s for normal JSON APIs. Better design?',
    answerMarkdown: `### Pre-Signed S3 Upload URLs!

Never stream giant binary files through your API Gateway!
1. Client asks Gateway: \`POST /media/upload-url\`.
2. Backend returns a short-lived **S3 Pre-Signed URL**.
3. Client uploads **directly to S3/GCS**, completely bypassing your Gateway & app pods!`,
    codeSnippet: `Client -> [Gateway: get presigned URL (1KB)] -> Client uploads 50MB directly to S3!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to support WebSocket connections (`/ws/**`) for live chat through Spring Cloud Gateway. Does it work?',
    answerMarkdown: `### Yes — Use \`lb:ws://\` URI Scheme!

Spring Cloud Gateway natively proxies WebSockets using the \`ws://\` / \`lb:ws://\` scheme without extra hacks!`,
    codeSnippet: `routes:
  - id: chat-ws
    uri: lb:ws://chat-service
    predicates:
      - Path=/ws/**`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Public health/login endpoints (`/auth/login`, `/actuator/health`) are blocked with `401` by your Gateway\'s JWT `GlobalFilter`. How do you fix it?',
    answerMarkdown: `### Route Allowlist (Public Paths)

Maintain an explicit list of public path prefixes in your Gateway auth filter (e.g., \`/auth/login\`, \`/auth/refresh\`, \`/public/**\`, \`/actuator/health\`) and skip JWT validation only for those routes — denying everything else by default!`,
    codeSnippet: `private static final List<String> PUBLIC_PATHS = List.of("/auth/login", "/auth/refresh", "/public/");`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
];
