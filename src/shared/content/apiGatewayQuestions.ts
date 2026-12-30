import type { Question } from '../types.js';

const TS = '2026-12-30T12:45:00.000Z';
const BATCH = 'MS-GW-30-DEEP';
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
    hint: 'Think of a hotel front desk so guests don’t knock on 50 random back-office doors.',
    mentalModel:
      'An API Gateway is the single entry point for external clients into a microservices system. It hides internal service addresses and centralizes cross-cutting concerns like authentication, rate limiting, TLS termination, CORS, routing, and distributed tracing.',
    question: 'What is an **API Gateway**, and why do microservices need one?',
    answerMarkdown: `### 1. Real-World Analogy: Hotel Reception Desk
Without an API Gateway, every customer (Web, iOS, Android, Partner) would have to memorize **50 separate internal URLs**, handle **50 CORS rules**, and every microservice would copy-paste the exact same JWT + rate-limit code!

With an **API Gateway**, **100% of external traffic enters through ONE front door**:
\`\`\`text
Web App  ---\\                              /--> /api/users/**  --> [User Service]
Mobile   ----+--> [    API GATEWAY    ] --+---> /api/orders/** --> [Order Service]
Partner  ---/     | 🔐 JWT Auth       |    \\--> /api/pay/**    --> [Payment Service]
                  | 🚦 Rate Limiter   |
                  | 🌐 CORS + HTTPS   |
                  | 🧵 traceId inject |
                  +-------------------+
\`\`\`

### 2. Why It Saves Massive Effort
- **Clients stay simple**: They talk to **one** domain (\`https://api.shop.com\`).
- **Services stay focused**: Microservices focus on business logic instead of duplicating auth, CORS, and throttling!
- **Safe internal refactoring**: You can split or move backend services behind the Gateway without changing any mobile app URL!`,
    codeSnippet: `spring:
  cloud:
    gateway:
      routes:
        - id: user-service
          uri: lb://user-service
          predicates:
            - Path=/api/users/**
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
    hint: 'Compare what each layer understands: TCP bytes vs HTTP paths vs full API identity & quotas.',
    mentalModel:
      'A Load Balancer distributes traffic across identical replicas, a Reverse Proxy hides servers and handles TLS/basic routing, and an API Gateway adds API-specific intelligence—JWT auth, per-user rate limiting, versioning, transformation, and circuit breaking.',
    question: 'What is the difference between a **Reverse Proxy** (Nginx), a **Load Balancer**, and an **API Gateway**?',
    answerMarkdown: `### Think of Them as Progressive Upgrades

| Component | Layer | What It Understands | Core Responsibility | Examples |
|---|---|---|---|---|
| **Load Balancer** | L4 / L7 | IPs, ports (basic HTTP) | Spreads load evenly across healthy copies of **one** service | AWS NLB / ALB |
| **Reverse Proxy** | L7 | Hostnames, paths, TLS | Hides internal IPs, SSL termination, caching, gzip | Nginx, HAProxy |
| **API Gateway** | L7 (API-aware!) | **Users, JWTs, quotas, routes, payloads** | **Everything above +** Auth, rate limits per user/API key, circuit breaking, aggregation | Spring Cloud GW, Kong, Apigee, AWS API GW |

### How They Stack Together in Real Production
\`\`\`text
Internet -> [Cloud Load Balancer (ALB)] -> [API Gateway Pods] -> [Microservices]
\`\`\``,
    codeSnippet: `// Memory trick:
// Load Balancer = "Spread traffic across identical pods"
// Reverse Proxy = "Hide servers + terminate HTTPS"
// API Gateway   = "Manage, secure, throttle, and route APIs!"`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Route = WHERE to go, Predicate = WHEN it matches, Filter = WHAT to change on the way.',
    mentalModel:
      'Spring Cloud Gateway routes are built from three pieces: a URI destination, Predicates that decide when an incoming request matches, and Filters that inspect or modify requests and responses before or after forwarding.',
    question: 'What are the 3 core building blocks of **Spring Cloud Gateway**?',
    answerMarkdown: `### Every Route Reads Like an English Sentence:
> *"IF (**Predicate**) matches, run (**Filters**), then forward to (**URI**)."*

1. **🧭 Route (URI)**: Where to send the request (\`lb://order-service\` uses Service Discovery/LoadBalancer!).
2. **🎯 Predicate**: Condition that must return \`true\` (\`Path=/api/v1/orders/**\`, \`Method=GET,POST\`, \`Header=X-Canary,true\`).
3. **🛠️ Filter**: Middleware modifying request/response (\`StripPrefix=2\`, \`AddRequestHeader\`, \`RequestRateLimiter\`, \`CircuitBreaker\`).

### Execution Flow
\`\`\`text
Request -> Predicate Matches? -> Pre-Filters -> Downstream Service -> Post-Filters -> Response
\`\`\``,
    codeSnippet: `spring:
  cloud:
    gateway:
      routes:
        - id: orders-route
          uri: lb://order-service           # 1. WHERE to send
          predicates:                       # 2. WHEN to match
            - Path=/api/v1/orders/**
            - Method=GET,POST
          filters:                          # 3. WHAT to transform
            - StripPrefix=2                 # /api/v1/orders/42 -> /orders/42
            - AddRequestHeader=X-Source, gw`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Does a phone on 4G want the exact same huge JSON payload as a 4K desktop browser?',
    mentalModel:
      'The Backend for Frontend (BFF) pattern gives each client type—Mobile, Web, and Partners—its own focused gateway layer. Mobile gets compact aggregated payloads with fewer round trips, while Web gets rich desktop data, preventing one bloated gateway from slowing every team down.',
    question: 'What is the **Backend for Frontend (BFF)** pattern?',
    answerMarkdown: `### 1. The Problem With One Giant Gateway
- **📱 Mobile app** wants **tiny JSON** and **1 call** for the Home Screen (to save battery & 4G data!).
- **💻 Web desktop** wants **rich tables, pagination, admin charts**.
- **🤝 External Partners** want **strict rate quotas & OAuth API keys**.

Stuffing all 3 needs into **one giant gateway** makes every team step on each other!

### 2. Visual: One Tailored BFF Per Client Type
\`\`\`text
iOS / Android  ---> [ Mobile BFF ]  ---\\
React Web      ---> [ Web BFF    ]  ----+--> [Orders]  [Users]  [Catalog]
3rd-Party API  ---> [ Partner GW ]  ---/
\`\`\`

### 3. Huge Real-World Bonus
The **Mobile team** owns the Mobile BFF and ships new screen aggregations **without begging the Web team or core backend teams**!`,
    codeSnippet: `// Mobile BFF: returns compact 1.2KB JSON combining 3 services in 1 hop
{ "greeting": "Hi Sai", "cartCount": 2, "topDeals": [ ... ] }

// Web BFF: returns rich 18KB JSON with filters, breadcrumbs, analytics, admin flags`,
    codeLang: 'json',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Each frontend experience gets its own lightweight backend entry point.',
    mentalModel:
      'The Backend for Frontend (BFF) pattern splits a bloated one-size-fits-all gateway into focused gateways tailored separately for Web, Mobile, and Partner clients.',
    question: 'Which architecture pattern solves the problem of an API Gateway becoming a single bloated bottleneck serving Web, Mobile, and Third-Party clients?',
    options: [
      { id: 'A', text: 'Service Registry' },
      { id: 'B', text: 'Backend for Frontend (BFF)' },
      { id: 'C', text: 'Two-Phase Commit' },
      { id: 'D', text: 'Outbox Pattern' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Correct Answer: **B — Backend for Frontend (BFF)**

- **BFF**: Tailors payloads, aggregation, and auth policies per client experience (Web vs iOS/Android vs Partners) — popularized by SoundCloud & Netflix!
- **Service Registry**: Tracks live pod IPs.
- **Two-Phase Commit / Outbox**: Distributed data consistency patterns.`,
    codeSnippet: `// Mobile Team owns Mobile BFF | Web Team owns Web BFF -> zero cross-team blocking!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'MCQ'],
  }),
  q({
    questionId: 'MS-GW-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'If every team puts business rules in the Gateway, what does the Gateway turn into?',
    mentalModel:
      'Never put business logic in an API Gateway—keep it thin and focused on cross-cutting traffic concerns. Putting domain rules or DB queries in the gateway turns it into a single point of failure and deployment bottleneck for every team.',
    question: 'Should you put **business logic** inside the API Gateway?',
    answerMarkdown: `### Short Answer: **NO! Keep It "Smart Pipe, Dumb Endpoints? No — Thin Gateway!"**

| ✅ BELONGS in API Gateway | ❌ NEVER Put in API Gateway |
|---|---|
| Routing & load balancing | Database queries / JPA repositories |
| JWT verification & TLS | Tax, discount, or pricing rules |
| Rate limiting & CORS | Multi-step payment/order workflows |
| Logging, metrics, \`traceId\` | Heavy PDF/image processing |
| Basic circuit breaker | Customer-specific business validation |

### Why?
Every single request in your entire company passes through the Gateway! If it slows down or gets redeployed constantly for business changes, **every team's uptime suffers**!`,
    codeSnippet: `// Litmus test: "Would this code still make sense if we replaced our business product?"
// YES (auth, CORS, rate limit, tracing) -> Gateway!
// NO  (discounts, order rules)           -> Microservice!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'An API Gateway spends 99% of its time waiting on network responses—not crunching CPU.',
    mentalModel:
      'Spring Cloud Gateway runs on non-blocking Netty via WebFlux so a handful of event-loop threads can efficiently proxy tens of thousands of concurrent network connections with low memory overhead—whereas blocking Tomcat threads would exhaust quickly.',
    question: 'Why is **Spring Cloud Gateway** built on **WebFlux (Netty non-blocking I/O)** instead of traditional Tomcat blocking threads?',
    answerMarkdown: `### 1. What an API Gateway Actually Does All Day
A Gateway does almost **zero CPU work** — it mostly **waits** for downstream microservices to reply over the network!

### 2. Thread-Per-Request vs Event Loop
\`\`\`text
TOMCAT (Blocking — 1 thread per request):
  1,000 slow requests  =  1,000 parked threads  =  ~1 GB RAM just sitting idle!

NETTY / WEBFLUX (Non-blocking Event Loop):
  1,000 slow requests  =  8 event-loop threads  =  tiny RAM, ultra-high throughput!
\`\`\`

### 3. ⚠️ The Golden Rule in Gateway Filters
**NEVER** call blocking JDBC, \`RestTemplate\`, or \`Thread.sleep()\` inside a Gateway filter! Blocking even 1 Netty event-loop thread freezes **hundreds of unrelated requests** sharing that core!`,
    codeSnippet: `// ❌ KILLS Gateway throughput: blocking JDBC or Thread.sleep() inside a filter!
// ✅ ALWAYS reactive/non-blocking inside Spring Cloud Gateway:
return reactiveRedisTemplate.opsForValue().get(key)
    .flatMap(val -> chain.filter(exchange));`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Validate the signature once at the edge—and always strip fake client headers first!',
    mentalModel:
      'The gateway verifies the JWT signature and expiry once at the edge, strips any client-supplied identity headers to prevent spoofing, and injects trusted headers like X-User-Id downstream. High-security environments add zero-trust re-verification or mTLS inside the cluster.',
    question: 'How does **Centralized JWT Authentication** work at the API Gateway (and what headers are forwarded downstream)?',
    answerMarkdown: `### Step-by-Step Request Flow
1. Client sends \`Authorization: Bearer <JWT>\` to the Gateway.
2. Gateway verifies the **RSA/HMAC signature**, **expiry (\`exp\`)**, and **issuer (\`iss\`)** (using cached public keys from JWKS — **no DB call!**).
3. **CRITICAL SECURITY STEP**: **Delete** any \`X-User-Id\` / \`X-User-Roles\` header the client tried to sneak in!
4. Inject verified \`X-User-Id\` and \`X-User-Roles\` headers and forward downstream.

### Defense-in-Depth (Zero-Trust Upgrade)
For sensitive financial services, downstream services can **also** verify the original JWT (tiny local CPU check) + **mTLS** so a compromised pod inside the cluster can't spoof headers either!`,
    codeSnippet: `// Strip spoofed headers FIRST, then inject verified identity!
ServerHttpRequest cleanReq = exchange.getRequest().mutate()
    .headers(h -> {
        h.remove("X-User-Id");      // block attacker spoofing!
        h.remove("X-User-Roles");
    })
    .header("X-User-Id", jwt.getSubject())
    .header("X-User-Roles", String.join(",", roles))
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'In-memory counters break when you run 5 gateway pods—you need a shared store like Redis.',
    mentalModel:
      'Spring Cloud Gateway’s RequestRateLimiter uses a Redis-backed Token Bucket algorithm so rate quotas stay consistent across all gateway replicas, allowing smooth short bursts while blocking abusive spikes before they hit downstream services.',
    question: 'How do you configure **Redis Rate Limiting** in Spring Cloud Gateway?',
    answerMarkdown: `### 1. Why Redis (Not Local HashMap)?
If you run **5 gateway pods** and each keeps its own in-memory counter of \`10 req/sec\`, an attacker actually gets **\`50 req/sec\`**! Redis holds **one atomic shared counter** (via Lua script) across all 5 pods!

### 2. How Token Bucket Works
- **\`replenishRate: 20\`**: Adds **20 tokens/sec** steadily.
- **\`burstCapacity: 40\`**: Bucket holds up to **40 tokens** so brief natural bursts still succeed!
- When empty -> Gateway immediately returns **\`429 Too Many Requests\`** (downstream service never even feels the spike!).`,
    codeSnippet: `filters:
  - name: RequestRateLimiter
    args:
      redis-rate-limiter.replenishRate: 20   # steady req/sec
      redis-rate-limiter.burstCapacity: 40   # max short burst
      key-resolver: "#{@userOrIpKeyResolver}" # limit per user/API key!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One runs on every single route automatically; the other is attached per route.',
    mentalModel:
      'A GlobalFilter executes on every route passing through Spring Cloud Gateway—ideal for auth, correlation IDs, and logging—while a GatewayFilter is configured selectively on individual routes for route-specific rules like StripPrefix or rate limiting.',
    question: 'What is **GlobalFilter** vs **GatewayFilter** in Spring Cloud Gateway?',
    answerMarkdown: `### Clear Comparison
| Feature | **\`GlobalFilter\`** | **\`GatewayFilter\`** |
|---|---|---|
| **Applies to** | **ALL routes** automatically | **Only specific routes** you attach it to |
| **Ordering** | Implements \`Ordered\` (lower runs first!) | Runs in order listed under \`filters:\` |
| **Typical uses** | Correlation ID, global JWT check, access logs | \`StripPrefix\`, route rate-limit, header rewrite |`,
    codeSnippet: `@Component
class CorrelationIdFilter implements GlobalFilter, Ordered {
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String id = Optional.ofNullable(exchange.getRequest().getHeaders().getFirst("X-Correlation-Id"))
            .orElse(UUID.randomUUID().toString());
        var req = exchange.getRequest().mutate().header("X-Correlation-Id", id).build();
        exchange.getResponse().getHeaders().add("X-Correlation-Id", id);
        return chain.filter(exchange.mutate().request(req).build());
    }
    @Override
    public int getOrder() { return -1; } // runs very early!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Turn 3 slow mobile internet trips into 1 internet trip + 3 fast parallel internal calls.',
    mentalModel:
      'API Gateway or BFF aggregation fans out to multiple backend services in parallel over the fast internal network and combines the results into one compact response—cutting mobile latency and battery usage dramatically.',
    question: 'What is **API Gateway Aggregation / Composition**?',
    answerMarkdown: `### Why It Matters Huge on Mobile
A single Product Detail screen needs: **Product Info + Reviews + Stock Status**.
- **Without Aggregation**: Mobile phone makes **3 separate HTTPS trips** over slow cellular (each pays TLS + cell tower latency!).
- **With Aggregation**: Mobile makes **1 HTTPS trip** to the BFF/Gateway, which fans out **in parallel** inside the fast data center (\`~2ms\` network!) and returns **1 combined JSON**!

\`\`\`text
Mobile --(1 call: GET /product-page/42)--> [ BFF / Gateway ]
                                             ├── (parallel) Catalog (15ms)
                                             ├── (parallel) Reviews (22ms)
                                             └── (parallel) Stock   (10ms)
       <--(1 combined JSON in ~24ms!)------+
\`\`\`
*(Bonus: if Reviews fails, still return Product + Stock with \`reviews: []\` — graceful degradation!)*`,
    codeSnippet: `Mono<ProductDto> p = catalogClient.get(id);
Mono<List<ReviewDto>> r = reviewClient.get(id).onErrorReturn(List.of()); // graceful!
Mono<StockDto> s = stockClient.get(id);
return Mono.zip(p, r, s, ProductPageDto::new);`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Every single request passes through it—so never run just 1 instance!',
    mentalModel:
      'Prevent the gateway from becoming a single point of failure by running multiple stateless replicas across Availability Zones behind a cloud load balancer, enabling auto-scaling, and enforcing strict timeouts and circuit breakers so no slow downstream service can stall the gateway.',
    question: 'How do you prevent the API Gateway from becoming a **Single Point of Failure (SPOF)**?',
    answerMarkdown: `### 4 Production Must-Haves
1. **Multi-AZ Replicas**: Run **at least 3 stateless Gateway pods** spread across different Availability Zones behind an AWS ALB / cloud LB.
2. **Auto-Scaling (HPA)**: Scale automatically on CPU / RPS during traffic surges.
3. **Strict Timeouts + Circuit Breakers**: If \`RecommendationService\` hangs, the Gateway cuts it off in 2s instead of holding connections open!
4. **Keep It Lightweight**: No heavy business logic or blocking I/O inside the Gateway.`,
    codeSnippet: `Internet -> [Multi-AZ Cloud LB] -> [GW Pod 1 (AZ-a)]
                                -> [GW Pod 2 (AZ-b)]
                                -> [GW Pod 3 (AZ-c)]`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Public HTTPS ends at the Gateway; zero-trust clusters encrypt pod-to-pod with mTLS.',
    mentalModel:
      'TLS termination offloads public HTTPS certificates to the API Gateway so management stays centralized. Inside the cluster, service meshes like Istio or Linkerd add mutual TLS (mTLS) so services authenticate and encrypt traffic to each other transparently.',
    question: 'What is **SSL/TLS Termination** at the API Gateway, and what is **mTLS** inside the cluster?',
    answerMarkdown: `### Two Layers of Encryption
\`\`\`text
Browser --(HTTPS / 1-way TLS)--> [API Gateway] --(mTLS / 2-way TLS)--> [Order Service]
\`\`\`
- **TLS Termination (Edge)**: The Gateway manages your public SSL cert (Let's Encrypt / ACM), decrypts HTTPS, and inspects HTTP headers/paths for routing & rate limiting.
- **mTLS (Mutual TLS inside cluster)**: **Both** caller and receiver prove their identity with X.509 certificates (automatically rotated by **Istio / Linkerd**!). Prevents lateral eavesdropping even inside a private VPC!`,
    codeSnippet: `// 1-way TLS: only server proves identity to client (normal HTTPS)
// 2-way mTLS: BOTH services prove identity to each other!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Match the gateway to your stack: Spring/Java vs enterprise plugins vs AWS serverless vs K8s mesh.',
    mentalModel:
      'Choose Spring Cloud Gateway for Java-native custom filters, Kong for rich enterprise API management plugins, AWS API Gateway for serverless/managed ops, and Envoy for ultra-high-throughput Kubernetes and service-mesh environments.',
    question: 'Compare popular API Gateways: **Spring Cloud Gateway**, **Kong**, **AWS API Gateway**, and **Envoy**.',
    answerMarkdown: `### Quick Selection Guide

| Gateway | Written In | Sweet Spot | Trade-Off |
|---|---|---|---|
| **Spring Cloud Gateway** | Java (Netty) | Spring Boot teams writing custom Java filters | Slightly heavier RAM than C++/Go |
| **Kong** | Lua/Nginx | Rich enterprise plugin store (OAuth, billing, bots) | Extra infra & DB/DB-less config |
| **AWS API Gateway** | Managed | Serverless (Lambda) & zero-ops AWS shops | Cost climbs at extreme QPS; 29s hard timeout |
| **Envoy** | C++ | Ultra-fast K8s / Service Mesh (Istio) edge | YAML config has a steeper learning curve |`,
    codeSnippet: `// Note: Most enterprise setups stay on ONE gateway — don't stack 3 gateways in series!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Count the leading URL segments you want chopped off before forwarding.',
    mentalModel:
      'StripPrefix removes the specified number of leading path segments before forwarding the request downstream, keeping internal microservices decoupled from external versioned URL prefixes.',
    question: 'What does the `StripPrefix` filter do in Spring Cloud Gateway?',
    answerMarkdown: `### Cleanly Decouple Public URLs From Internal Paths
External callers see \`/api/v1/orders/42\`, while your \`OrderService\` controller simply maps \`@GetMapping("/orders/{id}")\`!

\`StripPrefix=2\` chops off segment #1 (\`api\`) and segment #2 (\`v1\`) before forwarding!`,
    codeSnippet: `// Incoming URL:  GET /api/v1/orders/42
// Filter:        StripPrefix=2
// Forwarded URL: GET /orders/42   (to order-service)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Avoid "hairpinning" internal traffic back out to the front door!',
    mentalModel:
      'External (north-south) traffic enters through the API Gateway, while internal service-to-service (east-west) traffic should talk directly via internal DNS or a service mesh to avoid extra latency hops and overloading the gateway.',
    question: 'How do you handle **internal service-to-service calls** — should they go back THROUGH the API Gateway?',
    answerMarkdown: `### North-South vs East-West Traffic
\`\`\`text
NORTH-SOUTH (External -> Internal):
  Mobile/Web ---> [API Gateway] ---> OrderService

EAST-WEST (Service -> Service):
  OrderService ---(direct internal DNS / mTLS)---> InventoryService   ✅
  OrderService ---(back through Gateway!)--------> InventoryService   ❌ (hairpin!)
\`\`\`
Looping internal calls back through the Gateway wastes a network hop, adds latency, and doubles Gateway load!`,
    codeSnippet: `// Direct internal call inside Kubernetes:
http://inventory-service:8080/stock/SKU-1`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Stop piling up dead connections at the front door when one downstream service crashes.',
    mentalModel:
      'A Circuit Breaker filter at the API Gateway detects when a downstream route is failing or slow and immediately diverts traffic to a fallback endpoint instead of exhausting gateway resources.',
    question: 'How does **Circuit Breaker** work inside Spring Cloud Gateway?',
    answerMarkdown: `### Protect the Front Door!
If \`RecommendationService\` hangs, the Gateway's Resilience4j \`CircuitBreaker\` trips **🔴 OPEN** and instantly serves a local/cached fallback endpoint — preventing unrelated services like \`Checkout\` from feeling any slowdown!`,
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
    hint: 'Send 90% to v1 and 10% to v2 using route weights!',
    mentalModel:
      'Weighted routing lets the API Gateway split traffic between two service versions—such as 90% to v1 and 10% to v2—enabling safe canary releases and instant rollback with zero client changes.',
    question: 'What is **Canary / Weighted Routing** at the API Gateway?',
    answerMarkdown: `### Zero-Risk Rollouts!
Use the \`Weight\` predicate to send **90%** of real traffic to proven \`v1\` and **10%** to brand-new \`v2\`. Watch error metrics in Grafana — if anything spikes, flip weight to \`100 / 0\` in **seconds**!`,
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
    hint: 'Both layers adding Access-Control-Allow-Origin causes browsers to block the response!',
    mentalModel:
      'Configure CORS in exactly one place—ideally the API Gateway. If both the gateway and downstream microservices attach CORS headers, browsers reject the duplicate header values.',
    question: 'How do **CORS** errors happen behind an API Gateway, and how do you fix duplicate header errors?',
    answerMarkdown: `### The Classic Browser Error
> \`The 'Access-Control-Allow-Origin' header contains multiple values 'https://app.com, https://app.com'\`

### Why It Happens & How to Fix It
Both the **API Gateway** AND the **downstream Spring Boot service** added CORS headers!
- **Fix 1 (Best)**: Configure CORS **only** on the API Gateway; remove \`@CrossOrigin\` / CORS config from downstream services!
- **Fix 2 (Safety net)**: Add Spring Cloud Gateway's \`DedupeResponseHeader\` filter!`,
    codeSnippet: `spring:
  cloud:
    gateway:
      default-filters:
        - DedupeResponseHeader=Access-Control-Allow-Credentials Access-Control-Allow-Origin`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Netty only runs a tiny number of event-loop threads (usually equal to CPU cores)!',
    mentalModel:
      'Blocking a Netty event-loop thread with JDBC or Thread.sleep stalls every other request multiplexed onto that thread, collapsing gateway throughput.',
    question: 'Why should you avoid calling blocking JDBC or `Thread.sleep()` inside a Spring Cloud Gateway filter?',
    options: [
      { id: 'A', text: 'Netty rejects any Java class using java.sql' },
      { id: 'B', text: 'It blocks Netty event-loop threads, stalling thousands of concurrent requests' },
      { id: 'C', text: 'Spring Cloud Gateway only supports Python filters' },
      { id: 'D', text: 'It disables SSL termination' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Correct Answer: **B**

On an 8-core pod, Netty runs ~8 event-loop threads serving **thousands** of concurrent requests. If even 1 filter blocks for 2 seconds, **hundreds of unrelated requests freeze completely**!`,
    codeSnippet: `// Always use reactive non-blocking APIs (WebClient, ReactiveRedisTemplate) in Gateway filters!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'MCQ'],
  }),
  q({
    questionId: 'MS-GW-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Never trust identity headers sent by the public internet!',
    mentalModel:
      'Prevent identity spoofing by explicitly stripping incoming X-User-Id and X-User-Roles headers at the gateway before validating the JWT and re-injecting the verified values from the token claims.',
    question: 'Scenario: An attacker sends a forged HTTP header `X-User-Id: 1` (admin) directly to your public API Gateway. How do you prevent identity spoofing?',
    answerMarkdown: `### Step 1: Never Trust Client Headers!
If your Gateway simply passes through \`X-User-Id\` when missing/present, an attacker sends \`X-User-Id: 1\` and **becomes Admin instantly**!

### Step 2: Strip First, Verify, Then Inject
1. **Unconditionally remove** \`X-User-Id\`, \`X-User-Roles\`, \`X-Internal-*\` on every incoming external request.
2. Validate the **cryptographic JWT signature**.
3. Inject fresh trusted headers extracted **solely from the verified JWT claims**.
4. *(Bonus defense)* Block direct public network access to downstream pods so traffic **must** pass through the Gateway!`,
    codeSnippet: `// ALWAYS remove attacker-controlled headers BEFORE injecting verified ones!
exchange.getRequest().mutate()
    .headers(h -> { h.remove("X-User-Id"); h.remove("X-User-Roles"); })
    .header("X-User-Id", verifiedClaims.getSubject());`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Move the 7 sequential calls from the slow cellular network into the fast data center.',
    mentalModel:
      'Introduce a Mobile BFF endpoint that aggregates the seven downstream calls in parallel over the internal network, trims unused fields, and returns one compact response—cutting cellular round trips from seven to one.',
    question: 'Scenario: Your mobile app makes 7 separate HTTPS calls just to render the Home Screen, and users on 3G report 4-second load times. How does an API Gateway / BFF solve this?',
    answerMarkdown: `### Why Mobile Suffers
Each HTTPS call over 3G/4G pays **~200–500ms** of radio latency! \`7 × 400ms = 2.8–4 seconds\` just waiting on the airwaves!

### BFF Fix
1. Add **\`GET /mobile/v1/home\`** in the **Mobile BFF**.
2. Call those 7 internal services **in parallel** (\`Mono.zip\` / Virtual Threads) inside the data center (~15ms each -> **~25ms total**!).
3. Strip desktop-only fields so JSON drops from 80KB -> **4KB**.
4. **Result**: 4,000ms -> **~250ms**!`,
    codeSnippet: `Mobile --(1 HTTPS call, 4KB JSON)--> [Mobile BFF] --(7 parallel internal calls, ~25ms)--> Services`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-023',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Think about what one synchronous HTTP call does to Netty’s tiny thread pool!',
    mentalModel:
      'The synchronous logging SDK blocked Netty’s small event-loop thread pool, stalling all routes sharing those threads—even unrelated services. Replace it with non-blocking async log shipping or buffered fire-and-forget writes.',
    question: 'Scenario: After adding a third-party logging SDK that makes a synchronous HTTP call inside a Spring Cloud Gateway `GlobalFilter`, p99 latency jumps from **15ms to 2,500ms** across **ALL** services! Why?',
    answerMarkdown: `### Diagnosis: Event-Loop Starvation!
Because \`GlobalFilter\` runs on **every single route**, every request paused its Netty event-loop thread waiting for the logging vendor's HTTP call! With only ~8 threads on an 8-core pod, **all routes backed up in seconds**!

### Immediate Fix
1. Roll back or disable the synchronous HTTP call!
2. Switch to **local stdout JSON logging** (collected out-of-band by FluentBit/Promtail — **zero** HTTP latency on your Gateway!) or a truly non-blocking async appender.`,
    codeSnippet: `// Best practice in K8s:
// App writes JSON to stdout (microseconds!) -> DaemonSet (FluentBit) ships logs async!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Two fixes needed: align timeouts AND make POST /orders safe to retry!',
    mentalModel:
      'A shorter gateway timeout caused a 504 even though OrderService succeeded, and retrying without an Idempotency-Key created a duplicate order. Align gateway timeout above downstream timeout and require an Idempotency-Key on write APIs.',
    question: 'Scenario: A user reports `POST /api/orders` succeeded in the database, but the client got **504 Gateway Timeout** and retried — creating a **duplicate order**! What went wrong?',
    answerMarkdown: `### Timeline of the Duplicate Order Bug
\`\`\`text
t=0.0s: Client sends POST /orders
t=2.0s: Gateway timeout expires -> returns 504 to Client!
t=2.8s: OrderService finishes saving Order #101 (SUCCESS in DB!)
t=3.0s: Client retries POST /orders -> creates DUPLICATE Order #102! 💥
\`\`\`

### Two-Part Permanent Fix
1. **Align Timeouts**: \`Gateway timeout (e.g. 5s) > OrderService timeout (3s)\`.
2. **Enforce \`Idempotency-Key\`**: Client sends a UUID per checkout click; \`OrderService\` stores it uniquely in Postgres and returns **Order #101** on retry instead of creating #102!`,
    codeSnippet: `POST /api/orders
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: '5 pods × 100 local req/min = 500 req/min!',
    mentalModel:
      'Each pod kept its own in-memory counter, multiplying the effective quota by the replica count. Move rate-limit state into a shared Redis cluster using atomic Lua scripts so all gateway pods enforce one global limit.',
    question: 'Scenario: You scale Spring Cloud Gateway from 1 pod to 5 pods, and suddenly your **in-memory** rate limiter lets users send **5x** the allowed quota! Why?',
    answerMarkdown: `### The Math
Local RAM is **not shared** between Kubernetes pods:
- Pod 1 allows 100 req/min
- Pod 2 allows 100 req/min ...
- Pod 5 allows 100 req/min
-> **Total allowed = \`500 req/min\` (5x limit!)**

### Fix
Use Spring Cloud Gateway's built-in **Redis-backed \`RequestRateLimiter\`** (executes an atomic Lua token-bucket script in Redis so all 5 pods share **one exact limit**!).`,
    codeSnippet: `// Local Map:   100 * N_pods (broken on scale-out!)
// Shared Redis: exactly 100 across ALL pods! ✅`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Never assume the Gateway is the ONLY caller inside a cluster!',
    mentalModel:
      'Relying solely on gateway-injected headers breaks for internal calls and violates zero-trust security. Propagate the original Bearer JWT (or authenticate service calls with OAuth2 client credentials / mTLS) so every service verifies callers independently.',
    question: 'Scenario: Your `OrderService` receives a request from inside the cluster (skipping the gateway) and crashes because `X-User-Id` is missing. How do you handle internal traffic cleanly?',
    answerMarkdown: `### Why Gateway-Only Auth Is Fragile
Inside Kubernetes, internal services and scheduled jobs call \`http://order-service:8080\` directly — skipping the Gateway completely!

### Zero-Trust Fix
- Forward the original **Bearer JWT** for user-initiated calls (downstream validates signature cheaply via cached JWKS public key!).
- Use **OAuth2 Client Credentials** (machine token) for service-to-service/cron calls!
- Optionally layer **mTLS** via Istio/Linkerd so identity is verified cryptographically on every hop!`,
    codeSnippet: `// Defense in depth: Gateway verifies at edge + downstream verifies JWT/mTLS too!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Never leak Java class names, SQL snippets, or stack traces to public callers.',
    mentalModel:
      'Return sanitized RFC-7807 ProblemDetail error responses containing a generic message and correlationId so users can report bugs while full stack traces stay strictly inside internal logs.',
    question: 'Scenario: A microservice returns `500 Internal Server Error` with a huge Java stack trace. How should the API Gateway protect external clients?',
    answerMarkdown: `### Why Stack Traces Are a Security Risk
Exposing \`org.postgresql.util.PSQLException: relation "users" ...\` leaks your **DB engine, table names, framework versions, and internal code paths** to attackers!

### Clean Production Response
Return a sanitized **RFC-7807 \`ProblemDetail\`** with a unique **\`correlationId\`**:
- Client shares \`correlationId: "a9f2-31b0"\` with support.
- Engineer searches \`traceId = a9f2-31b0\` in Grafana/ELK and instantly sees the full private stack trace!`,
    codeSnippet: `{
  "type": "about:blank",
  "title": "Internal Server Error",
  "status": 500,
  "detail": "Something went wrong. Reference ID: a9f2-31b0",
  "correlationId": "a9f2-31b0"
}`,
    codeLang: 'json',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Never pump 50 MB video streams through your API Gateway RAM!',
    mentalModel:
      'Offload large binary uploads directly to object storage using short-lived pre-signed S3 URLs. The gateway only signs a tiny 1 KB JSON response, protecting RAM and bandwidth for normal API traffic.',
    question: 'Scenario: Clients upload 50 MB videos directly through your Spring Cloud Gateway, spiking gateway RAM and causing 503s for normal JSON APIs. Better design?',
    answerMarkdown: `### Before vs After
\`\`\`text
❌ BAD:   Mobile --(50 MB video)--> [API Gateway] ---> [MediaService] ---> S3
          (chokes Gateway RAM, stalls normal JSON APIs!)

✅ GOOD:  1. Mobile --(1 KB POST /upload-url)--> [Gateway] -> returns S3 Pre-Signed URL
          2. Mobile --(50 MB direct!)----------> [S3 / GCS Bucket]
          3. S3 event -> Kafka -> async video transcoding worker!
\`\`\`
Zero video bytes ever touch your Gateway or Spring Boot pods!`,
    codeSnippet: `// Gateway returns short-lived (5 min) pre-signed PUT URL:
{ "uploadUrl": "https://bucket.s3.amazonaws.com/vid-42.mp4?X-Amz-Signature=..." }`,
    codeLang: 'json',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to support WebSocket connections (`/ws/**`) for live chat through Spring Cloud Gateway. Does it work?',
    hint: 'Use the WebSocket load-balanced URI scheme `lb:ws://`.',
    mentalModel:
      'Yes—Spring Cloud Gateway natively proxies WebSocket upgrades using the lb:ws:// or lb:wss:// URI scheme, forwarding frames transparently to your chat service.',
    answerMarkdown: `### Built-In Support!
Simply point the route URI to **\`lb:ws://chat-service\`** (or \`lb:wss://\` for TLS). Spring Cloud Gateway handles the HTTP \`101 Switching Protocols\` upgrade automatically!

> ⚠️ Note: Remember WebSockets are stateful long-lived TCP connections — use Redis Pub/Sub behind multiple chat pods so messages reach users connected to any pod!`,
    codeSnippet: `spring:
  cloud:
    gateway:
      routes:
        - id: chat-websocket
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
    hint: 'Auth endpoints must be open so users can actually get a token in the first place!',
    mentalModel:
      'Maintain an explicit public-path allowlist inside the Gateway GlobalFilter (such as /auth/login, /auth/refresh, /public/**, and /actuator/health) while denying everything else by default without a valid JWT.',
    question: 'Scenario: Public health/login endpoints (`/auth/login`, `/actuator/health`) are blocked with `401` by your Gateway\'s JWT `GlobalFilter`. How do you fix it?',
    answerMarkdown: `### Secure Default: Allowlist Only Public Paths
1. Define a **small, explicit list** of unauthenticated path prefixes.
2. Inside \`GlobalFilter\`, skip JWT verification **only** if the request path matches that allowlist.
3. Every other route **fails closed (\`401 Unauthorized\`)** if missing/invalid token!`,
    codeSnippet: `private static final List<String> PUBLIC_PATHS = List.of(
    "/auth/login",
    "/auth/refresh",
    "/public/",
    "/actuator/health"
);

String path = exchange.getRequest().getURI().getPath();
if (PUBLIC_PATHS.stream().anyMatch(path::startsWith)) {
    return chain.filter(exchange); // bypass JWT check safely!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
];
