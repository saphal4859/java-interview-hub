import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-ISC-30';
const CONCEPT = 'microservices.architecture-and-communication.inter-service-communication';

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
    codeLang: 'java',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'Inter-Service Communication'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const INTER_SERVICE_COMM_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-ISC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the main ways two microservices can communicate with each other?',
    answerMarkdown: `### Two Families: Sync vs Async

\`\`\`text
1. SYNCHRONOUS (Wait for immediate reply)
   ├── REST / JSON over HTTP   (simplest, universal, human-readable)
   ├── gRPC / Protobuf HTTP/2  (ultra-fast, strongly typed, streaming)
   └── GraphQL                 (client picks exact fields)

2. ASYNCHRONOUS (Fire & forget via broker — decoupled!)
   ├── Message Queues          (RabbitMQ, SQS — point-to-point commands)
   └── Event Streaming         (Apache Kafka — pub/sub domain events)
\`\`\``,
    codeSnippet: `// Need the answer RIGHT NOW (e.g., check stock before checkout)? -> Sync (REST / gRPC)
// Can happen in background (e.g., send email, analytics)?         -> Async (Kafka / SQS)`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'In Spring Boot 3.2+, what are the 4 HTTP clients to call another microservice — and which should you pick?',
    answerMarkdown: `### Spring HTTP Client Cheat Sheet

| Client | Style | Recommendation |
|---|---|---|
| **\`RestTemplate\`** | Blocking (legacy) | ⚠️ Maintenance mode — avoid for new code! |
| **\`RestClient\`** | Modern fluent **blocking** (Spring Boot 3.2+) | ✅ **Best default** for MVC / Virtual Threads! |
| **\`WebClient\`** | Non-blocking **reactive** | ✅ Best for WebFlux / parallel fan-out! |
| **\`OpenFeign\`** / **\`@HttpExchange\`** | Declarative interface | ✅ Super clean, zero boilerplate! |`,
    codeSnippet: `// Modern Spring Boot 3.2+ RestClient:
UserDto user = restClient.get()
    .uri("http://user-service/users/{id}", id)
    .retrieve()
    .body(UserDto.class);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring\'s declarative `@HttpExchange` (HTTP Interface) replace OpenFeign?',
    answerMarkdown: `### Built Into Spring Framework 6+ (Zero Extra Cloud Deps!)

You define a plain Java interface with \`@GetExchange\` / \`@PostExchange\`, and Spring generates the implementation backed by \`RestClient\` or \`WebClient\`!`,
    codeSnippet: `interface InventoryClient {
    @GetExchange("/inventory/{sku}")
    StockDto checkStock(@PathVariable String sku);

    @PostExchange("/inventory/reserve")
    void reserve(@RequestBody ReserveRequest req);
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why must you ALWAYS configure **connect timeout** and **read timeout** on every inter-service HTTP client?',
    answerMarkdown: `### No Timeout = Instant Cascading Outage!

By default, many HTTP clients have **infinite read timeouts**! If \`PaymentService\` hangs, every calling thread in \`OrderService\` freezes forever until the entire cluster dies!

- **Connect timeout**: max time to open TCP connection (e.g., **1–2s**).
- **Read timeout**: max time to wait for response bytes (e.g., **2–5s**).`,
    codeSnippet: `// Always set explicit timeouts — NEVER leave them infinite!
SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
factory.setConnectTimeout(Duration.ofSeconds(2));
factory.setReadTimeout(Duration.ofSeconds(4));`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Spring HTTP client is the modern **fluent synchronous (blocking)** replacement for `RestTemplate` in Spring Boot 3.2+?',
    options: [
      { id: 'A', text: 'HttpClientLegacy' },
      { id: 'B', text: 'RestClient' },
      { id: 'C', text: 'JdbcClient' },
      { id: 'D', text: 'WebSocketClient' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### \`RestClient\`

Introduced in Spring Boot 3.2, \`RestClient\` gives you the clean fluent API of \`WebClient\` without needing reactive WebFlux/Mono/Flux — ideal for Spring MVC & Java 21 Virtual Threads!`,
    codeSnippet: `RestClient client = RestClient.create("http://order-service");`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'MCQ'],
  }),
  q({
    questionId: 'MS-ISC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle **4xx vs 5xx errors** cleanly when calling another microservice with `RestClient` / `WebClient`?',
    answerMarkdown: `### Don't Retry 4xx Client Errors!

- **\`404 Not Found\`**: Return empty/domain \`NotFoundException\` (don't retry!).
- **\`400 Bad Request\`**: Caller bug — fail fast, don't retry!
- **\`503 / 504 / Timeout\`**: Transient failure — eligible for **retry with backoff + circuit breaker**!`,
    codeSnippet: `OrderDto order = restClient.get()
    .uri("/orders/{id}", id)
    .retrieve()
    .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
        throw new OrderNotFoundException(id); // NO retry!
    })
    .onStatus(HttpStatusCode::is5xxServerError, (req, res) -> {
        throw new DownstreamUnavailableException(); // eligible for retry/CB!
    })
    .body(OrderDto.class);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you propagate **Correlation IDs / Trace Context** and **Auth Tokens** across inter-service calls?',
    answerMarkdown: `### Client Interceptors Do It Automatically!

Attach a request interceptor once on your \`RestClient\` / \`WebClient\` so **every** outgoing call automatically forwards:
- \`traceparent\` / \`X-Correlation-Id\` (for distributed tracing!)
- \`Authorization: Bearer <token>\` (or service-to-service OAuth2 token)`,
    codeSnippet: `RestClient client = RestClient.builder()
    .baseUrl("http://payment-service")
    .requestInterceptor((req, body, exec) -> {
        req.getHeaders().set("X-Correlation-Id", MDC.get("traceId"));
        return exec.execute(req, body);
    })
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you authenticate **service-to-service (machine-to-machine)** calls securely?',
    answerMarkdown: `### Three Industry Standards

1. **OAuth 2.0 Client Credentials Flow**: Service A exchanges \`client_id + client_secret\` for a short-lived JWT scoped to \`inventory:reserve\`.
2. **mTLS (Mutual TLS)**: Both services present X.509 certificates (automated by **Istio / Linkerd**!).
3. **JWT Forwarding**: Pass the end-user's short-lived JWT when acting *on behalf of* that user.`,
    codeSnippet: `// OAuth2 Client Credentials: OrderService authenticates AS a service!
// scope: "payment.charge"`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Connection Pooling** in HTTP clients, and why is creating a new `RestClient`/`HttpClient` per request a performance killer?',
    answerMarkdown: `### Reuse TCP + TLS Handshakes!

Opening a brand-new TCP + TLS connection takes **30–100ms** every single time! Reusing a **singleton** client backed by a connection pool (Apache HttpClient 5 / Reactor Netty) drops call time to **~2ms**!`,
    codeSnippet: `// ✅ Define ONE singleton RestClient/WebClient @Bean per downstream service!
// ❌ NEVER do \`new RestTemplate()\` inside a controller method!`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you avoid **Temporal Coupling** in inter-service communication?',
    answerMarkdown: `### Don't Require Every Service to Be Up at the Same Millisecond!

If \`Order -> Inventory -> Payment -> Shipping -> Email\` is all synchronous, **5 services at 99.9% uptime each** drops your combined uptime to \`0.999^5 = 99.5%\` (over **43 hours** of downtime/year!).

Move non-critical steps (**Email, Analytics, Loyalty, Invoice**) to **async Kafka/SQS** so checkout keeps working even if Email is down!`,
    codeSnippet: `Sync availability math:  99.9% ^ 5 = 99.5%  (43 hrs/yr downtime!)
Async decouple:          Checkout stays 99.9%!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Tolerant Reader** (Postel\'s Law) in inter-service JSON communication?',
    answerMarkdown: `### Never Break When a Provider Adds a New Field!

> *"Be liberal in what you accept, and conservative in what you send."*

In Jackson/Spring Boot, configure **\`FAIL_ON_UNKNOWN_PROPERTIES = false\`** (default in Spring Boot!) so when \`UserService\` adds a new \`middleName\` field, \`OrderService\` ignores it instead of crashing!`,
    codeSnippet: `@JsonIgnoreProperties(ignoreUnknown = true)
public record UserDto(Long id, String name, String email) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Payload Compression** and **Pagination** in inter-service APIs?',
    answerMarkdown: `### Never Return 50,000 Rows in One HTTP Call!

- Always paginate list endpoints (\`?page=0&size=50\`) or batch by IDs (\`POST /users/batch\`).
- Enable gzip/brotli compression for large JSON payloads — or switch hot internal calls to **binary gRPC/Protobuf**!`,
    codeSnippet: `// ❌ Calling GET /users/{id} 100 times in a loop (HTTP N+1!)
// ✅ Single batch call: POST /users/batch { "ids": [1, 2, ..., 100] }`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **HTTP N+1** anti-pattern between microservices?',
    answerMarkdown: `### Even Worse Than DB N+1!

Fetching 50 orders (**1 HTTP call**) and then looping to call \`GET /users/{userId}\` **50 times** (**50 HTTP calls**)! Latency explodes!

**Fixes:**
1. Add a **batch endpoint** (\`POST /users/batch\`).
2. Or cache user summaries locally / maintain a read projection via Kafka events!`,
    codeSnippet: `// Batch fetch in 1 HTTP call instead of 50!
Set<Long> userIds = orders.stream().map(Order::getUserId).collect(Collectors.toSet());
Map<Long, UserDto> users = userClient.findByIds(userIds);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Deadline Propagation** across a chain of microservices?',
    answerMarkdown: `### Stop Doing Wasted Work After the Caller Already Timed Out!

If the Gateway times out after **2 seconds**, pass the remaining deadline budget (\`X-Deadline-Ms\`, or native **gRPC deadline**!) so downstream services cancel work immediately if only 0ms remain!`,
    codeSnippet: `Client (2000ms budget) -> Order (takes 1200ms, passes 800ms left!) -> Payment (uses 800ms timeout)`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do **WebSockets** and **Server-Sent Events (SSE)** fit into inter-service / client communication?',
    answerMarkdown: `### Real-Time Push to Browsers

- **SSE (Server-Sent Events)**: **One-way** (server → client) over plain HTTP! Ideal for live **order status tracking**, notifications, AI token streaming!
- **WebSockets**: **Two-way** full-duplex TCP — ideal for **chat apps**, multiplayer games, collaborative editing!`,
    codeSnippet: `// Order tracking? -> SSE (simpler, auto-reconnects, HTTP-friendly!)
// Live chat?      -> WebSocket (bidirectional!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Orchestration** vs **Choreography** in inter-service workflows?',
    answerMarkdown: `### Conductor vs Dance Floor

- **Orchestration**: One central **conductor** (\`OrderOrchestrator\`) tells each service what to do step by step. Easy to read & monitor!
- **Choreography**: No central boss — each service reacts to **events** (\`OrderPlaced\` → Payment charges → emits \`PaymentCharged\` → Shipping ships). Looser coupling, harder to visualize when flows get big!`,
    codeSnippet: `Orchestration: [OrderSaga] -> calls Payment -> calls Inventory -> calls Shipping
Choreography:  Order --(OrderPlaced)--> Payment --(Paid)--> Shipping`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Consumer-Driven Contract Testing** (Pact / Spring Cloud Contract)?',
    answerMarkdown: `### Catch Breaking API Changes in CI Before Deploy!

Consumer (\`OrderService\`) writes a small JSON expectation (*"When I call GET /users/1, I need \`id\` and \`email\`"*). That contract runs automatically in **Provider (\`UserService\`)'s CI build** — failing the PR instantly if someone renames \`email\`!`,
    codeSnippet: `// No need to spin up 20 services in staging just to catch a renamed JSON field!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When should two services communicate over **Shared Database**? (Trick interview question!)',
    answerMarkdown: `### Practically NEVER in Production Microservices!

A shared DB creates invisible schema coupling, lock contention across teams, and blocks independent deployments. Only temporarily acceptable during a short-lived **Strangler Fig migration** — never as a target architecture!`,
    codeSnippet: `// Communicate through APIs or Events — NEVER through shared tables!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Spring `WebClient` parallel fan-out** (`Mono.zip`) reduce latency?',
    answerMarkdown: `### Run Independent Calls Simultaneously!

Calling 3 independent services sequentially takes \`t1 + t2 + t3\`. Running them in parallel with \`Mono.zip\` (or Java 21 **Virtual Threads** + \`StructuredTaskScope\` / \`CompletableFuture\`) takes only \`max(t1, t2, t3)\`!`,
    codeSnippet: `Mono<UserDto> user = webClient.get().uri("/users/{id}", id).retrieve().bodyToMono(UserDto.class);
Mono<List<OrderDto>> orders = webClient.get().uri("/orders?user={id}", id).retrieve().bodyToFlux(OrderDto.class).collectList();

ProfileDto profile = Mono.zip(user, orders, ProfileDto::new).block();`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which approach eliminates the **HTTP N+1** problem when fetching details for 50 orders from `UserService`?',
    options: [
      { id: 'A', text: 'Call GET /users/{id} inside a parallelStream() loop' },
      { id: 'B', text: 'Expose a batch endpoint (e.g., POST /users/batch) or keep a local read projection' },
      { id: 'C', text: 'Disable HTTP timeouts' },
      { id: 'D', text: 'Use RestTemplate instead of WebClient' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Batch APIs or Local Projections

Batching turns 50 network round trips into **1**! And for ultra-hot read paths, keep a small event-synced projection locally (0 HTTP calls!).`,
    codeSnippet: `// 50 HTTP calls -> 1 batch HTTP call (or 0 calls with event-synced cache)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'MCQ'],
  }),
  q({
    questionId: 'MS-ISC-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `OrderService` calls `InventoryService`, `PaymentService`, `NotificationService`, and `LoyaltyService` **synchronously**. When `LoyaltyService` crashes, **NO customer can place an order!** Fix the design.',
    answerMarkdown: `### Separate Critical Path From Side Effects!

- **Critical Path (sync)**: \`Inventory\` (must reserve) + \`Payment\` (must charge).
- **Non-Critical Side Effects (async Kafka)**: \`Notification\` + \`Loyalty\`!

Now if \`LoyaltyService\` is down for 2 hours, **checkout works 100% normally** and loyalty points catch up the moment it restarts!`,
    codeSnippet: `Checkout -> [Sync: Reserve + Charge] -> Save Order -> Publish OrderConfirmed
                                                       ├── LoyaltyService (async!)
                                                       └── NotificationService (async!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer writes `new RestTemplate()` inside a hot `@GetMapping` endpoint. Under load, the service opens thousands of sockets in `TIME_WAIT` and slows to a crawl! Why?',
    answerMarkdown: `### Creating HTTP Clients Per Request Destroys Connection Pooling

Every \`new RestTemplate()\` creates a fresh connection pool and TCP/TLS handshake! Register a **single \`@Bean RestClient\`/\`WebClient\`** backed by a pooled HTTP client.`,
    codeSnippet: `@Bean
RestClient paymentClient(RestClient.Builder builder) {
    return builder.baseUrl("http://payment-service").build(); // reused singleton!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `OrderService` retries a `400 Bad Request` response from `PaymentService` 3 times with backoff — wasting CPU and spamming alerts. What is wrong?',
    answerMarkdown: `### Only Retry **Transient** Errors!

\`400\`/\`401\`/\`403\`/\`404\`/\`422\` will **never** succeed on retry! Retry only **network timeouts, \`429\`, \`502\`, \`503\`, \`504\`**.`,
    codeSnippet: `// Retry:  503, 504, ConnectException, SocketTimeoutException
// Fail:   400, 401, 403, 404, 422 (permanent client errors!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `OrderService` returns 200ms normally, then one day `PricingService` hangs for 60 seconds — and **every single endpoint in `OrderService` (even `/health`!) freezes!** Why?',
    answerMarkdown: `### Missing Timeout Exhausted Tomcat Thread Pool!

With no read timeout, all 200 Tomcat worker threads parked waiting on \`PricingService\` — starving unrelated endpoints too! Add **short timeouts + Circuit Breaker + Bulkhead**.`,
    codeSnippet: `// Always configure: connectTimeout (1-2s) + readTimeout (2-4s) + Bulkhead!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `UserService` adds a new optional JSON field `"tier": "GOLD"` to `GET /users/{id}`, and `OrderService` crashes with `UnrecognizedPropertyException`. How do you fix it?',
    answerMarkdown: `### Enable Tolerant Reader!

Configure Jackson \`FAIL_ON_UNKNOWN_PROPERTIES = false\` (or \`@JsonIgnoreProperties(ignoreUnknown = true)\`) so new fields never break existing consumers!`,
    codeSnippet: `spring:
  jackson:
    deserialization:
      fail-on-unknown-properties: false`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An internal service call takes 400ms solely because it fetches 100 `Product` details one by one in a `for` loop. How fast can you make it?',
    answerMarkdown: `### Batch Endpoint -> ~20ms!

Replace 100 sequential \`GET /products/{id}\` calls with **1** \`POST /products/batch\` call passing the array of 100 IDs!`,
    codeSnippet: `// 100 calls x 4ms = 400ms  -->  1 batch call = ~15-20ms!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How do you test `OrderService`\'s `PaymentClient` error handling (timeouts, 503, malformed JSON) **without** starting a real `PaymentService`?',
    answerMarkdown: `### WireMock / MockWebServer!

Use **WireMock** inside your JUnit/Spring Boot test to stub HTTP status codes, JSON bodies, AND simulated network delays (\`withFixedDelay(5000)\`) to prove your timeouts and circuit breaker actually trigger!`,
    codeSnippet: `stubFor(post("/payments").willReturn(
    aResponse().withStatus(503).withFixedDelay(3000)
));`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: `Service A` calls `Service B` with `Authorization: Bearer userJwt`. How should `Service A` call `Service C` **from a nightly `@Scheduled` job** where no user is logged in?',
    answerMarkdown: `### OAuth2 Client Credentials Flow!

A scheduled job has no end-user JWT — configure Spring Security OAuth2 Client with **\`client_credentials\`** grant so Service A fetches its own machine-to-machine token automatically!`,
    codeSnippet: `// Nightly job -> OAuth2 client_credentials token with scoped role SCOPE_internal.sync`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want **live order delivery updates** pushed to a React browser (`"Preparing" -> "Out for delivery" -> "Delivered"`). Should you use polling, SSE, or WebSockets?',
    answerMarkdown: `### Server-Sent Events (SSE)!

Updates are **one-way** (server → browser). SSE works over plain HTTP/HTTPS, auto-reconnects natively in browsers via \`EventSource\`, and needs far less infra than WebSockets!`,
    codeSnippet: `@GetMapping(value = "/orders/{id}/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public SseEmitter streamOrder(@PathVariable Long id) { ... }`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A microservice chain `Gateway -> A -> B -> C` has a 2s Gateway timeout, yet `C` runs a heavy 10s DB query long after the user already got `504`! Fix?',
    answerMarkdown: `### Propagate Deadlines!

Send remaining budget via \`X-Deadline-Ms\` (or native **gRPC deadlines**!) so \`C\` sees \`remaining <= 0\` and aborts immediately instead of burning DB CPU for a vanished caller!`,
    codeSnippet: `// Check deadline before launching expensive downstream work!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
];
