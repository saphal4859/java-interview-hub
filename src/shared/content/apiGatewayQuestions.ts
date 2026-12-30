import type { Question } from '../types.js';

const TS = '2026-12-30T13:00:00.000Z';
const BATCH = 'MS-GW-30-V3';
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
    hint: 'One single front door that handles routing, auth, rate limiting, and TLS.',
    mentalModel:
      'An API Gateway is the single entry point for external clients into a microservices architecture. It hides internal service locations and centralizes cross-cutting concerns like authentication, rate limiting, CORS, TLS termination, and request tracing.',
    question: 'What is an **API Gateway**, and why do microservices need one?',
    answerMarkdown: `An **API Gateway** acts as the single front door between external clients (web, mobile, partners) and your internal microservices.

Instead of clients tracking dozens of internal service URLs and every service duplicating auth and throttling code, the gateway handles those shared concerns in one place:
- Request routing and load balancing
- JWT authentication and TLS termination
- Rate limiting and CORS
- Request logging and \`traceId\` propagation

\`\`\`text
Web    ---\\                         /--> /api/users/**  -> [User Service]
Mobile ----+--> [ API Gateway ] ---+---> /api/orders/** -> [Order Service]
Partner---/   (auth, limit, CORS)   \\--> /api/pay/**    -> [Payment Service]
\`\`\``,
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
    hint: 'Compare what each layer inspects and manages.',
    mentalModel:
      'A Load Balancer spreads traffic across identical instances, a Reverse Proxy hides backend servers and terminates TLS, and an API Gateway adds API-level features like JWT auth, rate limiting, routing rules, and response aggregation.',
    question: 'What is the difference between a **Reverse Proxy** (Nginx), a **Load Balancer**, and an **API Gateway**?',
    answerMarkdown: `Each layer builds on the previous one:

| Component | Typical Layer | Primary Role | Examples |
|---|---|---|---|
| **Load Balancer** | L4 / L7 | Distributes traffic evenly across healthy copies of a service | AWS NLB / ALB |
| **Reverse Proxy** | L7 | Hides internal IPs, terminates HTTPS, handles basic caching/routing | Nginx, HAProxy |
| **API Gateway** | L7 (API-aware) | Adds JWT auth, per-user rate limits, versioning, circuit breaking, transforms | Spring Cloud GW, Kong, AWS API GW |

In production, they often sit in front of each other: \`Client -> Load Balancer -> API Gateway -> Microservices\`.`,
    codeSnippet: `Client -> [ALB] -> [API Gateway] -> [Microservices]`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Where to forward, when to match, and what to transform.',
    mentalModel:
      'Spring Cloud Gateway configures each route using three pieces: a destination URI, Predicates that match incoming requests, and Filters that modify requests or responses.',
    question: 'What are the 3 core building blocks of **Spring Cloud Gateway**?',
    answerMarkdown: `Every Spring Cloud Gateway route combines three simple parts:
- **Route (URI):** The destination service, such as \`lb://order-service\` (resolved via discovery/load balancing).
- **Predicate:** The rule deciding whether a request matches (path, HTTP method, header, weight).
- **Filter:** Logic run before forwarding the request or before returning the response (e.g., \`StripPrefix\`, adding headers, rate limiting, circuit breaking).

Read it as: *"If the predicate matches, run the filters and forward to the URI."*`,
    codeSnippet: `routes:
  - id: orders
    uri: lb://order-service           # destination
    predicates:
      - Path=/api/v1/orders/**        # match rule
      - Method=GET,POST
    filters:
      - StripPrefix=2                 # /api/v1/orders/42 -> /orders/42`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Separate lightweight gateways tailored for mobile, web, and partner clients.',
    mentalModel:
      'The Backend for Frontend (BFF) pattern creates a dedicated lightweight gateway per client type—Mobile, Web, or Partners—so each gets tailored payloads and aggregation without bloating one shared gateway.',
    question: 'What is the **Backend for Frontend (BFF)** pattern?',
    answerMarkdown: `Different clients have very different needs. Mobile apps want small JSON payloads and fewer round trips over cellular networks, web apps want rich dashboard data, and partners need strict API-key quotas.

With **BFF**, each client type gets its own focused gateway:

\`\`\`text
iOS / Android -> [Mobile BFF] --\\
React Web     -> [Web BFF]    ---+--> [Catalog] [Orders] [Users]
Partners      -> [Partner GW] --/
\`\`\`

Each frontend team owns its BFF, so mobile changes never block web or core backend releases.`,
    codeSnippet: `// Mobile BFF returns compact summary JSON (fewer round trips & bytes)
// Web BFF returns richer desktop data with filters and admin fields`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Foundation'],
  }),
  q({
    questionId: 'MS-GW-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Each client experience gets its own focused gateway layer.',
    mentalModel:
      'The Backend for Frontend (BFF) pattern splits a bloated one-size-fits-all gateway into focused gateways tailored separately for web, mobile, and partner clients.',
    question: 'Which architecture pattern solves the problem of an API Gateway becoming a single bloated bottleneck serving Web, Mobile, and Third-Party clients?',
    options: [
      { id: 'A', text: 'Service Registry' },
      { id: 'B', text: 'Backend for Frontend (BFF)' },
      { id: 'C', text: 'Two-Phase Commit' },
      { id: 'D', text: 'Outbox Pattern' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Backend for Frontend (BFF).**

Separating gateways per client type keeps each one small, fast, and owned by the team serving that client. Service Registry tracks instance IPs, while Two-Phase Commit and Outbox handle distributed data consistency.`,
    codeSnippet: `// Web Team owns Web BFF | Mobile Team owns Mobile BFF`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'MCQ'],
  }),
  q({
    questionId: 'MS-GW-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Keep the gateway focused on traffic concerns, not domain rules or databases.',
    mentalModel:
      'No—keep business logic out of the API Gateway. Putting domain rules or DB queries there turns it into a deployment bottleneck and single point of failure for every service behind it.',
    question: 'Should you put **business logic** inside the API Gateway?',
    answerMarkdown: `No. Keep the API Gateway **thin** and focused strictly on cross-cutting traffic concerns:
- **Good in the gateway:** routing, JWT validation, rate limiting, CORS, TLS, logging, tracing, basic circuit breaking.
- **Avoid in the gateway:** database queries, pricing/discount calculations, and multi-step business workflows.

Because every request passes through the gateway, mixing business logic into it forces frequent redeploys and increases the blast radius of any bug.`,
    codeSnippet: `// Good test: would this code still apply if we replaced the product domain?
// Yes -> gateway  |  No -> microservice`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'A gateway spends almost all of its time waiting on downstream network I/O.',
    mentalModel:
      'Spring Cloud Gateway runs on non-blocking Netty so a small pool of event-loop threads can proxy thousands of concurrent connections efficiently with much lower memory overhead than blocking Tomcat threads.',
    question: 'Why is **Spring Cloud Gateway** built on **WebFlux (Netty non-blocking I/O)** instead of traditional Tomcat blocking threads?',
    answerMarkdown: `An API Gateway does very little CPU work—it mostly forwards requests and waits on downstream responses.

With a blocking thread-per-request server like Tomcat, thousands of slow downstream calls park thousands of threads and consume large amounts of memory. **Netty's non-blocking event loop** handles those concurrent connections using only a handful of threads.

Because those event-loop threads are tiny and shared, never run blocking JDBC calls, \`RestTemplate\`, or \`Thread.sleep()\` inside gateway filters.`,
    codeSnippet: `// Use reactive APIs inside gateway filters (never blocking calls)
return reactiveRedisTemplate.opsForValue().get(key)
    .flatMap(val -> chain.filter(exchange));`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Validate once at the edge, and always remove spoofed client headers first.',
    mentalModel:
      'The gateway validates the JWT once using cached signing keys, strips any client-supplied identity headers, and injects trusted headers like X-User-Id downstream. Sensitive services can also verify the JWT or use mTLS for zero-trust defense.',
    question: 'How does **Centralized JWT Authentication** work at the API Gateway (and what headers are forwarded downstream)?',
    answerMarkdown: `On each request, the gateway:
1. Validates the \`Authorization: Bearer <jwt>\` signature, expiry, and issuer locally (using cached JWKS public keys—no DB lookup).
2. **Strips** any incoming \`X-User-Id\` or \`X-User-Roles\` headers so callers cannot spoof identity.
3. Injects verified identity headers from the token claims and forwards downstream.

In zero-trust setups, downstream services also verify the original JWT (or enforce mTLS) so nothing inside the cluster can forge headers either.`,
    codeSnippet: `ServerHttpRequest req = exchange.getRequest().mutate()
    .headers(h -> { h.remove("X-User-Id"); h.remove("X-User-Roles"); })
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
    hint: 'Use a shared Redis Token Bucket so all gateway pods enforce one global quota.',
    mentalModel:
      'Spring Cloud Gateway’s RequestRateLimiter uses a Redis-backed Token Bucket algorithm so rate limits stay accurate across multiple gateway replicas while permitting brief bursts.',
    question: 'How do you configure **Redis Rate Limiting** in Spring Cloud Gateway?',
    answerMarkdown: `Spring Cloud Gateway ships with a **Token Bucket** rate limiter backed by **Redis**. Using Redis ensures all gateway pods share one atomic counter—an in-memory counter per pod would let clients send \`limit × podCount\` requests.

- **\`replenishRate\`:** Steady requests allowed per second.
- **\`burstCapacity\`:** Maximum tokens allowed during a short burst.
- **\`key-resolver\`:** Groups limits by user ID, API key, or client IP. Exceeded requests receive \`429 Too Many Requests\`.`,
    codeSnippet: `filters:
  - name: RequestRateLimiter
    args:
      redis-rate-limiter.replenishRate: 20
      redis-rate-limiter.burstCapacity: 40
      key-resolver: "#{@userKeyResolver}"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One runs on every route; the other is attached only to chosen routes.',
    mentalModel:
      'A GlobalFilter runs automatically on every route (ideal for auth, correlation IDs, and logging), whereas a GatewayFilter is applied selectively to specific routes (like StripPrefix or route-specific rate limits).',
    question: 'What is **GlobalFilter** vs **GatewayFilter** in Spring Cloud Gateway?',
    answerMarkdown: `A **\`GlobalFilter\`** runs automatically on **every route** going through the gateway. It is best for cross-cutting tasks like JWT checks, correlation ID injection, and access logging.

A **\`GatewayFilter\`** is configured only on **specific routes**—for example, stripping a URL prefix or applying a stricter rate limit on \`/api/search/**\`.`,
    codeSnippet: `@Component
class TraceFilter implements GlobalFilter, Ordered {
    public Mono<Void> filter(ServerWebExchange ex, GatewayFilterChain chain) {
        var req = ex.getRequest().mutate()
            .header("X-Correlation-Id", UUID.randomUUID().toString()).build();
        return chain.filter(ex.mutate().request(req).build());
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
    hint: 'Combine multiple parallel internal calls into one client response.',
    mentalModel:
      'Gateway or BFF aggregation turns multiple client round trips into one request by calling downstream services in parallel over the fast internal network and returning a single combined payload.',
    question: 'What is **API Gateway Aggregation / Composition**?',
    answerMarkdown: `When a screen needs data from multiple services—such as Product, Reviews, and Stock—making three separate requests over a slow mobile connection adds significant latency.

With **aggregation**, the client makes one call to the gateway/BFF. Inside the fast internal network, the gateway calls all three services in parallel and returns one merged response. If a non-critical service like Reviews fails, it can still return the product with an empty reviews list.`,
    codeSnippet: `Mono<ProductDto> p = catalogClient.get(id);
Mono<List<ReviewDto>> r = reviewClient.get(id).onErrorReturn(List.of());
Mono<StockDto> s = stockClient.get(id);
return Mono.zip(p, r, s, ProductPageDto::new);`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Run multiple stateless replicas across zones with strict timeouts and auto-scaling.',
    mentalModel:
      'Avoid a gateway single point of failure by running multiple stateless replicas across Availability Zones behind a cloud load balancer, auto-scaling on load, and applying timeouts and circuit breakers.',
    question: 'How do you prevent the API Gateway from becoming a **Single Point of Failure (SPOF)**?',
    answerMarkdown: `Because all external traffic enters through the gateway, make it resilient:
- Run **multiple stateless replicas** across at least two or three Availability Zones behind a cloud load balancer.
- Enable **auto-scaling** (Kubernetes HPA) for sudden traffic spikes.
- Enforce **short timeouts and circuit breakers** so one stalled backend cannot tie up gateway connections.
- Keep it thin—no blocking I/O or heavy business logic.`,
    codeSnippet: `Internet -> [Multi-AZ Cloud LB] -> [GW Pod 1 | GW Pod 2 | GW Pod 3]`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Public HTTPS ends at the edge; mTLS encrypts pod-to-pod calls inside.',
    mentalModel:
      'TLS termination manages public HTTPS certificates centrally at the gateway. Inside the cluster, mTLS (often automated by a service mesh) encrypts traffic and verifies identity in both directions between services.',
    question: 'What is **SSL/TLS Termination** at the API Gateway, and what is **mTLS** inside the cluster?',
    answerMarkdown: `**TLS termination** means the gateway handles public HTTPS certificates and decrypts incoming browser traffic so every backend service doesn't have to manage public certificates separately.

**mTLS (mutual TLS)** secures internal pod-to-pod communication: both the caller and the receiver present certificates to prove their identity and encrypt traffic. Service meshes like Istio or Linkerd rotate these certificates automatically.

\`\`\`text
Browser --(HTTPS / TLS)--> [API Gateway] --(mTLS)--> [Order Service]
\`\`\``,
    codeSnippet: `// TLS:  server proves identity to client
// mTLS: both services prove identity to each other`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Choose based on your stack: Java filters, enterprise plugins, AWS serverless, or K8s mesh.',
    mentalModel:
      'Spring Cloud Gateway suits Java teams needing custom filters; Kong excels at enterprise API plugins; AWS API Gateway fits managed/serverless workloads; Envoy is ideal for high-throughput Kubernetes and service meshes.',
    question: 'Compare popular API Gateways: **Spring Cloud Gateway**, **Kong**, **AWS API Gateway**, and **Envoy**.',
    answerMarkdown: `Choose the gateway that matches your ecosystem and operational needs:

| Gateway | Best Fit | Key Strength |
|---|---|---|
| **Spring Cloud Gateway** | Java / Spring Boot teams | Write custom filters directly in Java |
| **Kong** | Enterprise API management | Mature plugin ecosystem (auth, bots, quotas) |
| **AWS API Gateway** | Serverless / AWS-native apps | Fully managed with Lambda integration |
| **Envoy** | Kubernetes / Istio service mesh | Very high throughput and low memory footprint |

Pick one gateway layer—stacking multiple gateways adds latency and duplicate configuration.`,
    codeSnippet: `// Stick to one gateway layer rather than chaining Kong + Spring Cloud GW`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Drops the leading N segments of the incoming path before forwarding.',
    mentalModel:
      'StripPrefix removes a specified number of leading URL segments before forwarding the request, letting external paths stay versioned while internal services use clean endpoints.',
    question: 'What does the `StripPrefix` filter do in Spring Cloud Gateway?',
    answerMarkdown: `\`StripPrefix=N\` removes the first **N** path segments before forwarding the request to the backend service.

For example, clients can call \`/api/v1/orders/42\` while \`OrderService\` only listens on \`/orders/42\`. Setting \`StripPrefix=2\` drops \`api\` and \`v1\` automatically.`,
    codeSnippet: `// Incoming:  /api/v1/orders/42
// StripPrefix=2
// Forwarded: /orders/42`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Avoid looping internal traffic back through the public edge.',
    mentalModel:
      'Route external (north-south) traffic through the API Gateway, but let internal service-to-service (east-west) calls communicate directly via internal DNS or a service mesh to avoid unnecessary latency and load.',
    question: 'How do you handle **internal service-to-service calls** — should they go back THROUGH the API Gateway?',
    answerMarkdown: `Usually **no**. Routing internal calls back out through the gateway (hairpinning) adds an extra network hop, increases latency, and doubles gateway load.

Use the gateway for **north-south traffic** (external clients entering your system). For **east-west traffic** (service-to-service calls), talk directly using internal DNS (like \`http://inventory-service:8080\`) or through a service mesh with mTLS.`,
    codeSnippet: `North-South: Client -> [API Gateway] -> OrderService
East-West:   OrderService -> http://inventory-service:8080 (direct)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Trips open on repeated failures and routes straight to a fallback endpoint.',
    mentalModel:
      'A Circuit Breaker filter at the gateway stops forwarding traffic to a failing route and serves a fallback URI immediately, protecting gateway resources and unrelated services.',
    question: 'How does **Circuit Breaker** work inside Spring Cloud Gateway?',
    answerMarkdown: `When a downstream service starts timing out or returning errors, the gateway's Circuit Breaker filter trips open and stops sending requests to it temporarily.

Instead of hanging, matching requests are immediately forwarded to a fallback route (such as a cached response or friendly degraded message). That keeps the struggling service from taking down gateway threads used by healthy routes.`,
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
    hint: 'Split traffic percentages between v1 and v2 right at the gateway.',
    mentalModel:
      'Weighted routing sends a controlled share of live traffic—like 90% to v1 and 10% to v2—allowing safe canary rollouts and instant rollback without client changes.',
    question: 'What is **Canary / Weighted Routing** at the API Gateway?',
    answerMarkdown: `Weighted routing lets the gateway split incoming traffic between two backend versions by percentage. You can send 90% of requests to stable \`v1\` and 10% to \`v2\` while monitoring errors and latency.

If anything looks wrong, flipping the weights back to \`100 / 0\` rolls back traffic immediately with zero changes to client apps.`,
    codeSnippet: `routes:
  - id: orders-v1
    uri: lb://order-service-v1
    predicates: [Path=/api/orders/**, Weight=orders, 90]
  - id: orders-v2
    uri: lb://order-service-v2
    predicates: [Path=/api/orders/**, Weight=orders, 10]`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Both the gateway and downstream service adding CORS headers causes duplicates.',
    mentalModel:
      'Configure CORS in exactly one place—typically the API Gateway. Duplicate Access-Control-Allow-Origin headers cause browsers to block the response.',
    question: 'How do **CORS** errors happen behind an API Gateway, and how do you fix duplicate header errors?',
    answerMarkdown: `Browsers reject responses when \`Access-Control-Allow-Origin\` appears twice (for example, \`https://app.com, https://app.com\`). This happens when **both** the API Gateway and the downstream microservice configure CORS headers.

Configure CORS **only on the API Gateway** and remove duplicate CORS config from internal services. As a safety net in Spring Cloud Gateway, you can also add \`DedupeResponseHeader\`.`,
    codeSnippet: `default-filters:
  - DedupeResponseHeader=Access-Control-Allow-Credentials Access-Control-Allow-Origin`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Gateway'],
  }),
  q({
    questionId: 'MS-GW-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Netty relies on a small shared event-loop thread pool.',
    mentalModel:
      'Blocking a Netty event-loop thread stalls every other request sharing that thread, collapsing gateway throughput.',
    question: 'Why should you avoid calling blocking JDBC or `Thread.sleep()` inside a Spring Cloud Gateway filter?',
    options: [
      { id: 'A', text: 'Netty rejects any Java class using java.sql' },
      { id: 'B', text: 'It blocks Netty event-loop threads, stalling thousands of concurrent requests' },
      { id: 'C', text: 'Spring Cloud Gateway only supports Python filters' },
      { id: 'D', text: 'It disables SSL termination' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B.**

Spring Cloud Gateway runs on a small pool of non-blocking Netty threads (often roughly matching CPU cores). Blocking even one thread holds up every other request assigned to that loop.`,
    codeSnippet: `// Always use reactive non-blocking calls inside Gateway filters`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'MCQ'],
  }),
  q({
    questionId: 'MS-GW-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Always strip incoming identity headers before setting verified values.',
    mentalModel:
      'Unconditionally remove client-supplied X-User-Id and X-User-Roles headers at the gateway, verify the JWT signature, and then inject fresh headers solely from the validated token claims.',
    question: 'Scenario: An attacker sends a forged HTTP header `X-User-Id: 1` (admin) directly to your public API Gateway. How do you prevent identity spoofing?',
    answerMarkdown: `Never trust internal identity headers arriving from the public internet. In the gateway's authentication filter:
1. Unconditionally **remove** \`X-User-Id\`, \`X-User-Roles\`, and similar internal headers.
2. Verify the JWT signature, expiry, and issuer.
3. Re-inject those headers using **only** the verified JWT claims.

Also ensure downstream services are in a private network and cannot be reached directly from the internet.`,
    codeSnippet: `exchange.getRequest().mutate()
    .headers(h -> { h.remove("X-User-Id"); h.remove("X-User-Roles"); })
    .header("X-User-Id", claims.getSubject());`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Turn seven cellular round trips into one request fanned out inside the data center.',
    mentalModel:
      'Add a Mobile BFF endpoint that calls the seven downstream services in parallel over the internal network, trims unused fields, and returns a single compact payload.',
    question: 'Scenario: Your mobile app makes 7 separate HTTPS calls just to render the Home Screen, and users on 3G report 4-second load times. How does an API Gateway / BFF solve this?',
    answerMarkdown: `On 3G/4G networks, each HTTPS round trip can take hundreds of milliseconds, so seven separate requests quickly add up to several seconds.

Create a single \`GET /mobile/home\` endpoint on a **Mobile BFF**. It calls all seven services **in parallel** over the fast internal network, drops desktop-only fields, and returns one small JSON payload—typically bringing total load time down to a fraction of a second.`,
    codeSnippet: `Mobile --(1 HTTPS call)--> [Mobile BFF] --(7 parallel internal calls)--> Services`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-023',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'A synchronous HTTP call inside a GlobalFilter blocks Netty’s shared event loop.',
    mentalModel:
      'The synchronous logging SDK blocked Netty’s small event-loop thread pool, stalling unrelated routes across the gateway. Replace it with non-blocking async log shipping or stdout JSON logs.',
    question: 'Scenario: After adding a third-party logging SDK that makes a synchronous HTTP call inside a Spring Cloud Gateway `GlobalFilter`, p99 latency jumps from **15ms to 2,500ms** across **ALL** services! Why?',
    answerMarkdown: `Because a \`GlobalFilter\` runs on every route, the synchronous SDK call blocked Netty's small event-loop threads across the entire gateway. Once those threads stalled, even healthy unrelated routes queued up behind them.

Remove the synchronous HTTP call and write structured JSON logs locally to \`stdout\` (picked up asynchronously by a collector like FluentBit or Promtail), or use a truly non-blocking client.`,
    codeSnippet: `// In Kubernetes: write JSON to stdout -> log agent ships asynchronously`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Fix both the timeout mismatch and duplicate POST handling.',
    mentalModel:
      'The gateway timed out before OrderService finished, and retrying POST /orders without an Idempotency-Key created a duplicate. Set gateway timeouts above downstream timeouts and enforce Idempotency-Key on write APIs.',
    question: 'Scenario: A user reports `POST /api/orders` succeeded in the database, but the client got **504 Gateway Timeout** and retried — creating a **duplicate order**! What went wrong?',
    answerMarkdown: `The gateway timeout (say 2s) expired while \`OrderService\` was still processing (say 2.8s). The gateway returned \`504\`, the service finished saving Order #101 anyway, and the client retried—creating duplicate Order #102.

Fix both parts:
1. Align timeouts so the gateway timeout is slightly longer than downstream service timeouts.
2. Require an **\`Idempotency-Key\`** header on \`POST /orders\`, stored uniquely in the DB so retries return the original order instead of creating another one.`,
    codeSnippet: `POST /api/orders
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Each pod kept its own local counter instead of sharing Redis.',
    mentalModel:
      'In-memory rate limiters count per pod, so scaling to 5 pods multiplies the allowed limit by 5. Switch to a shared Redis-backed rate limiter so all gateway replicas enforce one global quota.',
    question: 'Scenario: You scale Spring Cloud Gateway from 1 pod to 5 pods, and suddenly your **in-memory** rate limiter lets users send **5x** the allowed quota! Why?',
    answerMarkdown: `Each gateway pod keeps its own separate memory, so five pods enforcing "100 req/min" locally allow a total of **500 req/min** across the cluster.

Move rate-limiting state into **Redis** using Spring Cloud Gateway's \`RequestRateLimiter\` (which executes an atomic Lua token-bucket script), ensuring one consistent limit regardless of pod count.`,
    codeSnippet: `// Local memory:  100 x 5 pods = 500 req/min
// Shared Redis:  100 total across all pods`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Do not assume every caller enters through the gateway.',
    mentalModel:
      'Propagate the original Bearer JWT for user requests and use OAuth2 client credentials or mTLS for internal calls so every service can verify callers independently.',
    question: 'Scenario: Your `OrderService` receives a request from inside the cluster (skipping the gateway) and crashes because `X-User-Id` is missing. How do you handle internal traffic cleanly?',
    answerMarkdown: `Internal services and background jobs often call \`OrderService\` directly rather than going through the public gateway. Relying solely on gateway-injected headers makes those calls brittle.

Follow defense in depth: forward the original **Bearer JWT** for user-driven calls (validated locally via cached JWKS keys) and use **OAuth2 Client Credentials** (or **mTLS**) for service-to-service calls.`,
    codeSnippet: `// Verify at the gateway AND validate JWT/mTLS inside sensitive services`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Hide internal details and return a reference ID linked to your logs.',
    mentalModel:
      'Return a clean RFC-7807 ProblemDetail error containing a generic message and correlationId, while keeping full stack traces strictly inside internal logs.',
    question: 'Scenario: A microservice returns `500 Internal Server Error` with a huge Java stack trace. How should the API Gateway protect external clients?',
    answerMarkdown: `Returning raw stack traces exposes internal class names, SQL queries, and library versions to potential attackers.

Return a sanitized **RFC-7807 \`ProblemDetail\`** JSON response with a generic message and a \`correlationId\`. Keep the full stack trace inside centralized logs tied to that ID so support can look it up quickly.`,
    codeSnippet: `{
  "title": "Internal Server Error",
  "status": 500,
  "detail": "Something went wrong. Reference: a9f2-31b0"
}`,
    codeLang: 'json',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Let clients upload large files straight to object storage via a signed URL.',
    mentalModel:
      'Use short-lived pre-signed S3 URLs so large video bytes go directly from the client to object storage, keeping the API Gateway lean for normal API traffic.',
    question: 'Scenario: Clients upload 50 MB videos directly through your Spring Cloud Gateway, spiking gateway RAM and causing 503s for normal JSON APIs. Better design?',
    answerMarkdown: `Do not stream large binary uploads through the API Gateway. Instead:
1. Client sends a tiny request to the gateway/backend asking for an upload URL.
2. Backend returns a short-lived **pre-signed S3/GCS URL**.
3. Client uploads the 50 MB video **directly to object storage**, completely bypassing your gateway pods.`,
    codeSnippet: `Client -> Gateway (1 KB request for signed URL)
Client -> S3 directly (50 MB video upload)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Implement a reactive GlobalFilter that generates/forwards X-Correlation-Id and times the chain.',
    mentalModel:
      'Implement a Spring Cloud Gateway GlobalFilter that sets X-Correlation-Id if missing, records start time, and logs status and latency inside .then(Mono.fromRunnable(...)) after the downstream response completes.',
    question: 'Scenario: You want to add **request logging, correlation ID generation, and response timing** to every routed API call in Spring Cloud Gateway. How do you implement it?',
    answerMarkdown: `Write a single **\`GlobalFilter\`** (implementing \`Ordered\`) so it runs across every route automatically:
- Before calling \`chain.filter(...)\`: read or generate \`X-Correlation-Id\`, mutate the request header to forward it downstream, and record \`System.nanoTime()\`.
- Inside \`.then(Mono.fromRunnable(...))\`: log the method, path, HTTP status, correlation ID, and total elapsed milliseconds once the response finishes.

Never block inside the filter—keep it fully reactive.`,
    codeSnippet: `@Component
public class CorrelationLoggingFilter implements GlobalFilter, Ordered {
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String id = Optional.ofNullable(exchange.getRequest().getHeaders().getFirst("X-Correlation-Id"))
                .orElseGet(() -> UUID.randomUUID().toString());
        long start = System.nanoTime();
        ServerWebExchange mutated = exchange.mutate()
                .request(r -> r.header("X-Correlation-Id", id)).build();
        return chain.filter(mutated).then(Mono.fromRunnable(() -> {
            long ms = (System.nanoTime() - start) / 1_000_000;
            log.info("[{}] {} {} -> {} ({}ms)", id, exchange.getRequest().getMethod(),
                    exchange.getRequest().getURI().getPath(),
                    exchange.getResponse().getStatusCode(), ms);
        }));
    }
    public int getOrder() { return -1; }
}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
  q({
    questionId: 'MS-GW-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Skip JWT validation only for an explicit allowlist of public paths.',
    mentalModel:
      'Maintain an explicit public-path allowlist inside the GlobalFilter for endpoints like /auth/login, /auth/refresh, and /actuator/health, and reject everything else by default without a valid JWT.',
    question: 'Scenario: Public health/login endpoints (`/auth/login`, `/actuator/health`) are blocked with `401` by your Gateway\'s JWT `GlobalFilter`. How do you fix it?',
    answerMarkdown: `Keep authentication **fail-closed** by default, and bypass JWT checks only for a small, explicit allowlist of public path prefixes such as \`/auth/login\`, \`/auth/refresh\`, \`/public/\`, and \`/actuator/health\`.`,
    codeSnippet: `private static final List<String> PUBLIC_PATHS =
    List.of("/auth/login", "/auth/refresh", "/public/", "/actuator/health");

if (PUBLIC_PATHS.stream().anyMatch(path::startsWith)) {
    return chain.filter(exchange);
}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Gateway', 'Scenario'],
  }),
];
