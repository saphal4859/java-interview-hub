import type { Question } from '../types.js';

const TS = '2026-12-30T12:45:00.000Z';
const BATCH = 'MS-ISC-30-DEEP';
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
    hint: 'Split into two families: wait for an answer right now vs drop a message and move on.',
    mentalModel:
      'Inter-service communication falls into synchronous request-reply (REST, gRPC, GraphQL) when you need an immediate answer, and asynchronous messaging (RabbitMQ/SQS queues or Kafka event streaming) when you want decoupling, buffering, and resilience.',
    question: 'What are the main ways two microservices can communicate with each other?',
    answerMarkdown: `### 1. The Big Picture Diagram
\`\`\`text
1. SYNCHRONOUS (Caller waits for immediate answer)
   ├── 🟢 REST / JSON over HTTP   (simplest, universal, human-readable)
   ├── 🔵 gRPC / Protobuf HTTP/2  (ultra-fast binary, strict contract, streaming)
   └── 🟣 GraphQL                 (client picks exact fields)

2. ASYNCHRONOUS (Drop message in broker & move on!)
   ├── 🟡 Message Queues (SQS / RabbitMQ)  (1 worker processes each command)
   └── 🟠 Event Streams  (Apache Kafka)    (many groups consume & replay events!)
\`\`\`

### 2. Instant Decision Rule
- Need the answer **right now** to respond to the user (e.g., check if card is valid)? -> **Sync (REST / gRPC)**.
- Background work, spikes, or notifying multiple services (e.g., email, analytics, loyalty)? -> **Async (Kafka / SQS)**.`,
    codeSnippet: `// Real checkout combines BOTH:
// Sync:  stockClient.reserve(sku) + paymentClient.charge(card)
// Async: kafka.publish(OrderConfirmedEvent) -> Email + Loyalty + Analytics!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'RestTemplate is legacy—Spring Boot 3.2 introduced a modern fluent blocking replacement.',
    mentalModel:
      'In Spring Boot 3.2+, use RestClient for modern synchronous calls (ideal with MVC and Java 21 Virtual Threads), WebClient for reactive/non-blocking fan-out, and @HttpExchange declarative interfaces to remove boilerplate. Avoid RestTemplate for new code.',
    question: 'In Spring Boot 3.2+, what are the 4 HTTP clients to call another microservice — and which should you pick?',
    answerMarkdown: `### Complete Spring HTTP Client Guide

| Client | Style | Best For | Status |
|---|---|---|---|
| **\`RestTemplate\`** | Blocking (old API) | Legacy apps only | ⚠️ Maintenance mode |
| **\`RestClient\`** | Modern fluent **blocking** | **Default choice** for Spring MVC & Java 21 Virtual Threads! | ✅ Recommended |
| **\`WebClient\`** | Non-blocking **reactive** | WebFlux, gateways, parallel fan-out (\`Mono.zip\`) | ✅ Recommended |
| **\`@HttpExchange\` / OpenFeign** | Declarative interface | Cleanest zero-boilerplate clients! | ✅ Recommended |`,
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
    hint: 'Just write a Java interface with annotations—Spring generates the HTTP call code for you!',
    mentalModel:
      'Spring Framework 6’s @HttpExchange lets you define a declarative Java interface for downstream HTTP APIs backed by RestClient or WebClient—giving you OpenFeign-style simplicity with zero extra Spring Cloud dependency.',
    question: 'How does Spring\'s declarative `@HttpExchange` (HTTP Interface) replace OpenFeign?',
    answerMarkdown: `### Write Only the Interface — Zero Boilerplate!
Before, you needed \`spring-cloud-starter-openfeign\`. Now it's **built straight into Spring Framework 6 / Boot 3+**:
1. Define a plain Java interface with \`@GetExchange\` / \`@PostExchange\`.
2. Wire it once with \`HttpServiceProxyFactory\` backed by your \`RestClient\` (or \`WebClient\`)!
3. Inject and call it like a normal Spring bean!`,
    codeSnippet: `interface InventoryClient {
    @GetExchange("/inventory/{sku}")
    StockDto checkStock(@PathVariable String sku);

    @PostExchange("/inventory/reserve")
    void reserve(@RequestBody ReserveRequest req);
}

// Wire once as a @Bean (zero OpenFeign dependency needed!):
@Bean
InventoryClient inventoryClient(RestClient.Builder builder) {
    RestClient rc = builder.baseUrl("http://inventory-service").build();
    return HttpServiceProxyFactory
        .builderFor(RestClientAdapter.create(rc))
        .build()
        .createClient(InventoryClient.class);
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'What happens to your 200 Tomcat threads if PaymentService silently stops responding?',
    mentalModel:
      'Always set explicit connect and read timeouts on every remote HTTP client. Without them, a hung downstream service parks all caller threads indefinitely, triggering cascading outages across the entire platform.',
    question: 'Why must you ALWAYS configure **connect timeout** and **read timeout** on every inter-service HTTP client?',
    answerMarkdown: `### Two Different Timers (Know Both!)
- **Connect Timeout** (e.g., **1–2s**): How long to wait to establish the TCP handshake (*"Is the server reachable?"*).
- **Read Timeout** (e.g., **2–5s**): How long to wait for response bytes **after** connecting (*"Is the server stuck thinking?"*).

### What Happens If You Forget Them?
Many HTTP clients default to **INFINITE read timeout**! One frozen dependency silently eats **every single thread** in your caller service until even \`/actuator/health\` stops answering!`,
    codeSnippet: `SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
factory.setConnectTimeout(Duration.ofSeconds(2));
factory.setReadTimeout(Duration.ofSeconds(4));

RestClient client = RestClient.builder()
    .baseUrl("http://payment-service")
    .requestFactory(factory)
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Same fluent style as WebClient, but synchronous/blocking for MVC apps.',
    mentalModel:
      'RestClient is Spring Boot 3.2’s modern fluent blocking HTTP client replacing RestTemplate without pulling in reactive WebFlux.',
    question: 'Which Spring HTTP client is the modern **fluent synchronous (blocking)** replacement for `RestTemplate` in Spring Boot 3.2+?',
    options: [
      { id: 'A', text: 'HttpClientLegacy' },
      { id: 'B', text: 'RestClient' },
      { id: 'C', text: 'JdbcClient' },
      { id: 'D', text: 'WebSocketClient' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Correct Answer: **B — \`RestClient\`**

Pairs wonderfully with standard Spring MVC and **Java 21 Virtual Threads** — clean fluent syntax without reactive \`Mono\`/\`Flux\` complexity!`,
    codeSnippet: `RestClient client = RestClient.create("http://order-service");`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'MCQ'],
  }),
  q({
    questionId: 'MS-ISC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: '404 means the item doesn’t exist—retrying it 3 times won’t make it appear!',
    mentalModel:
      'Map 4xx responses directly to non-retryable domain exceptions because they represent caller or business errors. Map transient 5xx and timeout errors to retryable infrastructure exceptions eligible for backoff retries and circuit breakers.',
    question: 'How do you handle **4xx vs 5xx errors** cleanly when calling another microservice with `RestClient` / `WebClient`?',
    answerMarkdown: `### Treat Client Errors & Server Errors Completely Differently!

| Status Code | Meaning | Should Retry? | Should Trip Circuit Breaker? |
|---|---|---|---|
| **400 / 401 / 403 / 404 / 422** | Bad input / auth / not found | **❌ NO** | **❌ NO** |
| **429** | Rate limited | **✅ YES** (honor \`Retry-After\`) | Optional |
| **502 / 503 / 504 / Timeout** | Downstream outage/glitch | **✅ YES** (with jitter!) | **✅ YES** |`,
    codeSnippet: `OrderDto order = restClient.get()
    .uri("/orders/{id}", id)
    .retrieve()
    .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
        throw new OrderNotFoundException(id);       // ❌ Never retry / never trip CB!
    })
    .onStatus(HttpStatusCode::is5xxServerError, (req, res) -> {
        throw new DownstreamUnavailableException(); // ✅ Retry + Circuit Breaker!
    })
    .body(OrderDto.class);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use a single client interceptor instead of manually copying headers on every call!',
    mentalModel:
      'Register a request interceptor on your singleton RestClient/WebClient so every outgoing call automatically attaches tracing headers (traceparent / X-Correlation-Id) and auth tokens consistently.',
    question: 'How do you propagate **Correlation IDs / Trace Context** and **Auth Tokens** across inter-service calls?',
    answerMarkdown: `### Set It Once in an Interceptor!
Never remember to paste \`.header("X-Correlation-Id", ...)\` into 40 different call sites! Put it in **one central \`ClientHttpRequestInterceptor\`** (or Spring Boot 3's auto-configured **Micrometer Tracing** \`ObservationRegistry\`!).`,
    codeSnippet: `RestClient client = RestClient.builder()
    .baseUrl("http://payment-service")
    .requestInterceptor((req, body, exec) -> {
        String traceId = MDC.get("traceId");
        if (traceId != null) {
            req.getHeaders().set("X-Correlation-Id", traceId);
        }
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
    hint: 'How do two machines prove their identity to each other when no human is logged in?',
    mentalModel:
      'Authenticate machine-to-machine calls with OAuth 2.0 Client Credentials for scoped JWT tokens, mTLS (often automated by a service mesh) for cryptographic transport identity, or forwarded short-lived user JWTs when acting on behalf of a user.',
    question: 'How do you authenticate **service-to-service (machine-to-machine)** calls securely?',
    answerMarkdown: `### 3 Proven Industry Standards
1. **🔐 OAuth 2.0 Client Credentials Flow**: Service A authenticates with its own \`client_id + client_secret\` -> receives a short-lived JWT with scoped permissions (e.g., \`SCOPE_inventory.reserve\`).
2. **🛡️ mTLS (Mutual TLS)**: Both pods present signed X.509 certificates automatically managed by **Istio / Linkerd**!
3. **🎟️ Forwarded User JWT**: When Service A acts *on behalf of* Alice, forward Alice's verified Bearer JWT so Service B knows both who Alice is and her roles!`,
    codeSnippet: `// Never hardcode static shared API keys in Git repos!
// Use OAuth2 client_credentials (short-lived tokens) and/or mTLS!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Opening a fresh TCP + TLS handshake on every request wastes 30–100ms!',
    mentalModel:
      'Reuse a singleton HTTP client backed by a connection pool so TCP and TLS connections stay warm—dropping call latency from tens of milliseconds to just a couple milliseconds and avoiding port exhaustion.',
    question: 'What is **Connection Pooling** in HTTP clients, and why is creating a new `RestClient`/`HttpClient` per request a performance killer?',
    answerMarkdown: `### Keep Connections Warm!
- **New client per request**: Opens TCP + TLS handshake every call (**30–100ms wasted**!) and exhausts ephemeral OS sockets (\`TIME_WAIT\`) under load!
- **Singleton pooled client** (Apache HttpClient 5 / Reactor Netty): Reuses already-open TLS connections (**~2ms**)!`,
    codeSnippet: `// ✅ Define ONE singleton @Bean per downstream service:
@Bean
RestClient userServiceClient(RestClient.Builder builder) {
    return builder.baseUrl("http://user-service").build();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Multiply availability across chained sync services: 0.999 × 0.999 × 0.999...',
    mentalModel:
      'Synchronous chains multiply outage probabilities—five 99.9% services in series drop total uptime to 99.5% (~43 hours downtime/year). Break temporal coupling by moving non-critical side effects to async messaging.',
    question: 'How do you avoid **Temporal Coupling** in inter-service communication?',
    answerMarkdown: `### The Brutal Availability Math!
\`\`\`text
1 service  @ 99.9% = 99.9%  ( 8.7 hrs downtime/year)
3 sync     @ 99.9% = 99.7%  (26.2 hrs downtime/year)
5 sync     @ 99.9% = 99.5%  (43.8 hrs downtime/year!) 💥
\`\`\`
### Fix
Keep **only truly mandatory checks** synchronous, and push side effects (\`Email\`, \`Loyalty\`, \`Invoice\`, \`Analytics\`) onto **Kafka / SQS**!`,
    codeSnippet: `// Sync critical path:  ReserveStock + ChargePayment
// Async side effects:  Email + SMS + Loyalty + Analytics + PDF Invoice!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Ignore extra JSON fields you don’t care about so providers can evolve freely!',
    mentalModel:
      'The Tolerant Reader pattern (Postel’s Law) configures consumers to ignore unknown JSON fields—so upstream services can safely add new optional fields without breaking existing clients.',
    question: 'What is **Tolerant Reader** (Postel\'s Law) in inter-service JSON communication?',
    answerMarkdown: `### Don't Crash Over a Brand-New Field!
> *"Be conservative in what you send, and liberal in what you accept."*

When \`UserService\` adds \`"loyaltyTier": "GOLD"\` to its JSON response, \`OrderService\` shouldn't crash just because it doesn't know \`loyaltyTier\` yet! Always configure \`FAIL_ON_UNKNOWN_PROPERTIES = false\`.`,
    codeSnippet: `@JsonIgnoreProperties(ignoreUnknown = true)
public record UserDto(Long id, String name, String email) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Always bound response sizes with pagination or batch endpoints!',
    mentalModel:
      'Paginate list endpoints, use batch lookup APIs instead of per-item loops, and enable HTTP compression or binary gRPC for large payloads so no single call saturates network or JVM memory.',
    question: 'What is **Payload Compression** and **Pagination** in inter-service APIs?',
    answerMarkdown: `### Never Ship Unbounded Lists Over HTTP!
- Always paginate: \`GET /orders?page=0&size=50\` (cap max \`size\`, e.g., \`100\`!).
- Enable gzip/brotli for big JSON responses.
- For high-frequency numeric/internal payloads, switch to **gRPC/Protobuf** (3–10x smaller!).`,
    codeSnippet: `// Enforce safe server-side page caps:
int safeSize = Math.min(requestedSize, 100);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Just like DB N+1, except every extra iteration crosses the NETWORK!',
    mentalModel:
      'HTTP N+1 happens when a service fetches N items and then makes N separate HTTP calls in a loop for related details. Eliminate it with a batch endpoint (POST /users/batch), local caching, or an event-synced read projection.',
    question: 'What is the **HTTP N+1** anti-pattern between microservices?',
    answerMarkdown: `### Even Worse Than Database N+1!
- Fetching 50 orders (**1 HTTP call**) + calling \`GET /users/{id}\` **50 times** inside a loop = **51 network hops**!
- Fix: Add a **batch endpoint** (\`POST /users/batch\`) returning a map for all 50 IDs in **1 single HTTP call**!`,
    codeSnippet: `// ❌ HTTP N+1: 50 calls!
orders.forEach(o -> userClient.getUser(o.getUserId()));

// ✅ Batch: 1 single HTTP call!
Set<Long> ids = orders.stream().map(Order::getUserId).collect(Collectors.toSet());
Map<Long, UserDto> users = userClient.getUsersBatch(ids);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Pass the remaining time budget downstream so nobody wastes work after the caller gave up!',
    mentalModel:
      'Deadline propagation passes the caller’s remaining time budget across service hops (natively in gRPC, or via headers in HTTP). If an upstream hop already spent most of the budget, downstream services abort quickly instead of doing wasted work.',
    question: 'What is **Deadline Propagation** across a chain of microservices?',
    answerMarkdown: `### Don't Cook Food After the Customer Already Walked Out!
\`\`\`text
Gateway (2000ms budget)
  -> Order (spends 1200ms, passes 800ms remaining!)
       -> Payment (sets timeout = 800ms, NOT 5000ms!)
\`\`\`
Without deadline propagation, \`Payment\` happily runs a 4-second DB query long after the customer already got \`504 Gateway Timeout\`!`,
    codeSnippet: `// gRPC propagates deadlines natively!
stub.withDeadlineAfter(800, TimeUnit.MILLISECONDS).charge(req);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One-way server push = SSE; two-way chat = WebSockets.',
    mentalModel:
      'Use Server-Sent Events (SSE) for simple one-way live updates from server to browser (like order tracking or AI streaming) over standard HTTP. Use WebSockets when you need true bidirectional low-latency messaging like chat or multiplayer games.',
    question: 'How do **WebSockets** and **Server-Sent Events (SSE)** fit into inter-service / client communication?',
    answerMarkdown: `### Easy Selection Table
| Feature | **SSE** | **WebSockets** |
|---|---|---|
| **Direction** | **1-way** (Server → Browser) | **2-way** (Full-duplex) |
| **Protocol** | Standard HTTP/HTTPS | Upgraded TCP (\`ws://\`) |
| **Auto-reconnect?** | **Built-in!** | Must write manually |
| **Best for** | Live order status, dashboards, LLM streaming | Chat, games, collaborative docs |`,
    codeSnippet: `// Simple 1-way live feed -> SSE (far less ops pain than WebSockets!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Orchestration has a conductor; choreography lets each dancer react to music.',
    mentalModel:
      'Orchestration puts a central coordinator in charge of directing each step, making complex workflows easy to observe and debug. Choreography decouples services through events with no central boss—ideal for simple fan-outs of 2–3 steps.',
    question: 'What is **Orchestration** vs **Choreography** in inter-service workflows?',
    answerMarkdown: `### Orchestra Conductor vs Dance Floor
- **🎼 Orchestration**: One boss (\`CheckoutOrchestrator\`) tells Payment -> Inventory -> Shipping what to do step by step. Easy to see where Order #42 is stuck!
- **💃 Choreography**: No boss — Order emits \`OrderPlaced\`, Payment reacts and emits \`Paid\`, Shipping reacts! Super decoupled for small flows, messy when 10 services chain together!`,
    codeSnippet: `Orchestration: [OrderSaga] -> calls Payment -> calls Stock -> calls Shipping
Choreography:  Order --OrderPlaced--> Payment --Paid--> Shipping`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Consumers publish what JSON they expect; providers verify it automatically on every PR!',
    mentalModel:
      'Consumer-driven contract testing (like Pact or Spring Cloud Contract) lets consumers define the exact API fields they depend on and runs those expectations automatically inside the provider’s CI build—catching breaking changes fast without spinning up 20 services.',
    question: 'What is **Consumer-Driven Contract Testing** (Pact / Spring Cloud Contract)?',
    answerMarkdown: `### Catch Breaking API Changes in Seconds!
1. Consumer (\`OrderService\`) writes a tiny test: *"I expect \`GET /users/1\` to return \`id\` (number) and \`email\` (string)."*
2. Pact uploads that JSON **contract** to a Pact Broker.
3. Provider (\`UserService\`) automatically verifies **every consumer's contract** on every PR — blocking merges if anyone renames \`email\`!`,
    codeSnippet: `// Zero staging bottlenecks — verifies compatibility right inside unit-test speed CI!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Never treat a shared database as a communication shortcut!',
    mentalModel:
      'Two microservices should never communicate through a shared database in a target architecture. It creates hidden schema coupling, lock contention, and lockstep deployments—only acceptable temporarily during a Strangler Fig migration.',
    question: 'When should two services communicate over **Shared Database**? (Trick interview question!)',
    answerMarkdown: `### Answer: **Never (Except Temporary Migration Bridges)!**
Sharing tables destroys independent deployment, leaks internal schemas, and lets one team's heavy query lock another team's checkout table! Always communicate via **APIs** or **Domain Events**.`,
    codeSnippet: `// Communication channels:
// ✅ REST / gRPC (sync) | ✅ Kafka / SQS (async) | ❌ Shared SQL tables`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Independent calls don’t need to wait in a single-file line!',
    mentalModel:
      'Executing independent inter-service calls concurrently with WebClient Mono.zip or CompletableFuture/Virtual Threads cuts total latency from the sum of all calls to roughly the single slowest call.',
    question: 'How does **Spring `WebClient` parallel fan-out** (`Mono.zip`) reduce latency?',
    answerMarkdown: `### Sequential vs Parallel Latency
- Sequential: \`100ms + 120ms + 80ms = 300ms\`
- Parallel (\`Mono.zip\`): \`max(100ms, 120ms, 80ms) = ~120ms\` (**2.5x faster!**)`,
    codeSnippet: `Mono<UserDto> user = webClient.get().uri("/users/{id}", id).retrieve().bodyToMono(UserDto.class);
Mono<List<OrderDto>> orders = webClient.get().uri("/orders?u={id}", id).retrieve()
    .bodyToFlux(OrderDto.class).collectList();

ProfileDto profile = Mono.zip(user, orders, ProfileDto::new).block();`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Replace 50 individual calls with 1 bulk call (or 0 calls with a local copy!).',
    mentalModel:
      'A batch endpoint (POST /users/batch) or an event-synced local read projection collapses 50 sequential network round trips into 1 or 0 calls, eliminating the HTTP N+1 bottleneck.',
    question: 'Which approach eliminates the **HTTP N+1** problem when fetching details for 50 orders from `UserService`?',
    options: [
      { id: 'A', text: 'Call GET /users/{id} inside a parallelStream() loop' },
      { id: 'B', text: 'Expose a batch endpoint (e.g., POST /users/batch) or keep a local read projection' },
      { id: 'C', text: 'Disable HTTP timeouts' },
      { id: 'D', text: 'Use RestTemplate instead of WebClient' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Correct Answer: **B**

\`parallelStream()\` still hammers \`UserService\` with 50 separate HTTP requests! Batching (or keeping a minimal local projection) collapses all 50 calls into **1** (or **0**)!`,
    codeSnippet: `// 50 HTTP calls -> 1 POST /users/batch!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'MCQ'],
  }),
  q({
    questionId: 'MS-ISC-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Does a customer need loyalty points credited at the exact millisecond they click Pay?',
    mentalModel:
      'Split the critical synchronous checkout path (inventory reservation and payment charge) from non-critical side effects (notifications and loyalty points). Emit OrderConfirmed asynchronously so checkout stays up even if LoyaltyService is completely down.',
    question: 'Scenario: `OrderService` calls `InventoryService`, `PaymentService`, `NotificationService`, and `LoyaltyService` **synchronously**. When `LoyaltyService` crashes, **NO customer can place an order!** Fix the design.',
    answerMarkdown: `### Diagnosis: Unnecessary Critical-Path Coupling
If \`LoyaltyService\` goes down for 20 minutes, your company loses **100% of sales** — just because of bonus points!

### Clean Decoupled Design
\`\`\`text
Checkout -> [SYNC: Inventory.reserve + Payment.charge] -> Commit Order (200 OK!)
                                                              |
                                                    (Outbox -> Kafka: OrderConfirmed)
                                                      ├── LoyaltyService      (async!)
                                                      └── NotificationService (async!)
\`\`\`
Now \`LoyaltyService\` can restart for 2 hours and **customers still buy happily** — points catch up automatically when it returns!`,
    codeSnippet: `// Rule: Only put steps on the SYNC path that would CANCEL the order if unavailable!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Creating an HTTP client inside every request throws away the connection pool!',
    mentalModel:
      'Instantiating RestTemplate inside a hot endpoint bypasses connection pooling, forcing repeated TCP/TLS handshakes and exhausting OS sockets. Register a single pooled @Bean RestClient or WebClient per downstream service.',
    question: 'Scenario: A developer writes `new RestTemplate()` inside a hot `@GetMapping` endpoint. Under load, the service opens thousands of sockets in `TIME_WAIT` and slows to a crawl! Why?',
    answerMarkdown: `### Why It Crashes Under Load
Every call creates a **brand-new TCP connection + TLS handshake**, does 1 request, and throws it away -> thousands of stuck \`TIME_WAIT\` sockets + 50–100ms wasted latency!

### Fix
Declare **ONE singleton \`@Bean RestClient\`** (backed by Apache HttpClient 5 connection pool) and inject it via constructor!`,
    codeSnippet: `@Bean
RestClient paymentClient(RestClient.Builder builder) {
    return builder.baseUrl("http://payment-service").build(); // pooled singleton!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Will sending the exact same invalid JSON 3 more times suddenly make it valid?',
    mentalModel:
      '400 Bad Request is a permanent client error—retrying it wastes CPU, increases latency, and creates noisy alerts. Configure retries strictly for transient failures like 502, 503, 504, 429, and network timeouts.',
    question: 'Scenario: `OrderService` retries a `400 Bad Request` response from `PaymentService` 3 times with backoff — wasting CPU and spamming alerts. What is wrong?',
    answerMarkdown: `### Permanent vs Transient Failures
- **❌ Permanent (NEVER retry)**: \`400\`, \`401\`, \`403\`, \`404\`, \`422\`.
- **✅ Transient (OK to retry)**: \`429\`, \`502\`, \`503\`, \`504\`, \`ConnectTimeout\`, \`SocketTimeout\`.

Fix by mapping 4xx responses to a non-retryable exception and excluding it from \`@Retry\`!`,
    codeSnippet: `ignoreExceptions: [com.app.BadRequestException, com.app.NotFoundException]`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'All 200 Tomcat worker threads parked waiting forever on PricingService!',
    mentalModel:
      'Missing read timeouts allowed every Tomcat thread to hang on PricingService, starving completely unrelated endpoints including /health. Pair explicit short timeouts with a Circuit Breaker and Bulkhead to contain blast radius.',
    question: 'Scenario: `OrderService` returns 200ms normally, then one day `PricingService` hangs for 60 seconds — and **every single endpoint in `OrderService` (even `/health`!) freezes!** Why?',
    answerMarkdown: `### Anatomy of a Thread-Pool Starvation Outage
1. \`PricingService\` hangs (no error returned — just silence!).
2. \`OrderService\` has no read timeout -> threads 1, 2, 3, ..., **200** all block waiting!
3. Now \`GET /orders/{id}\` and even \`GET /actuator/health\` can't get a thread -> K8s kills the pod!

### 3-Layer Defense
1. **Short read timeout** (e.g., 2s) — never wait 60s!
2. **Circuit Breaker** — trip OPEN after failures/slow calls!
3. **Bulkhead** — cap max concurrent calls to \`PricingService\` (e.g., 20) so 180 threads remain free for everything else!`,
    codeSnippet: `// Timeout + Circuit Breaker + Bulkhead = true fault isolation!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Follow Postel’s Law in Jackson!',
    mentalModel:
      'OrderService broke the Tolerant Reader rule. Configure Jackson FAIL_ON_UNKNOWN_PROPERTIES=false (or @JsonIgnoreProperties(ignoreUnknown = true)) so additive upstream JSON fields never crash existing consumers.',
    question: 'Scenario: `UserService` adds a new optional JSON field `"tier": "GOLD"` to `GET /users/{id}`, and `OrderService` crashes with `UnrecognizedPropertyException`. How do you fix it?',
    answerMarkdown: `### Fix in 3 Lines of YAML!
Enable Jackson's Tolerant Reader setting so unknown fields are ignored cleanly everywhere!`,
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
    hint: 'Collapse 100 individual calls into 1 bulk call!',
    mentalModel:
      'Replace the 100-iteration loop of GET /products/{id} with a single POST /products/batch request taking all 100 IDs, slashing latency from ~400ms to ~15–20ms.',
    question: 'Scenario: An internal service call takes 400ms solely because it fetches 100 `Product` details one by one in a `for` loop. How fast can you make it?',
    answerMarkdown: `### ~20x Faster With One Batch Call!
\`100 calls × 4ms RTT = 400ms\` -> **1 \`POST /products/batch\` call = ~15–20ms!**
(Even faster: cache hot product metadata in Redis!)`,
    codeSnippet: `POST /products/batch  { "ids": [1, 2, 3, ..., 100] }`,
    codeLang: 'json',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Spin up a fake HTTP server right inside your JUnit test that can simulate 503s and 5s delays!',
    mentalModel:
      'Use WireMock inside integration tests to stub downstream HTTP status codes, JSON responses, and artificial latency delays—proving that timeouts, retries, and circuit breakers behave correctly without running the real downstream service.',
    question: 'Scenario: How do you test `OrderService`\'s `PaymentClient` error handling (timeouts, 503, malformed JSON) **without** starting a real `PaymentService`?',
    answerMarkdown: `### Use WireMock (or OkHttp MockWebServer)!
Point \`paymentClient\` to \`http://localhost:<wiremock-port>\` in tests and verify:
- Read timeout fires cleanly at 2s!
- \`503\` retries 3 times then trips Circuit Breaker OPEN!
- \`400\` fails immediately with **zero** retries!`,
    codeSnippet: `stubFor(post("/payments").willReturn(
    aResponse()
        .withStatus(503)
        .withFixedDelay(3000) // verifies your readTimeout works!
));`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'No human user is logged in during a 2 AM cron job!',
    mentalModel:
      'Use the OAuth 2.0 Client Credentials grant so Service A fetches its own short-lived machine-to-machine access token scoped strictly to the scheduled job’s required permissions.',
    question: 'Scenario: `Service A` calls `Service B` with `Authorization: Bearer userJwt`. How should `Service A` call `Service C` **from a nightly `@Scheduled` job** where no user is logged in?',
    answerMarkdown: `### OAuth 2.0 Client Credentials Flow!
Since there is no logged-in user, Service A authenticates **as itself** using \`client_id + client_secret\` -> receives a short-lived JWT containing a minimal machine scope like \`SCOPE_nightly.sync\`!`,
    codeSnippet: `// Nightly cron -> OAuth2 client_credentials -> scoped short-lived machine JWT!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Updates only travel ONE direction: server -> browser.',
    mentalModel:
      'Choose Server-Sent Events (SSE) because order updates are unidirectional from server to browser. SSE runs over standard HTTP, reconnects automatically in browsers via EventSource, and is far simpler to operate than WebSockets.',
    question: 'Scenario: You want **live order delivery updates** pushed to a React browser (`"Preparing" -> "Out for delivery" -> "Delivered"`). Should you use polling, SSE, or WebSockets?',
    answerMarkdown: `### Winner: **Server-Sent Events (SSE)!**
- **Polling**: Wastes bandwidth & lags behind real updates.
- **WebSockets**: Overkill — you don't need browser→server streaming!
- **✅ SSE**: Plain HTTP, works effortlessly through Gateways/CDNs, **built-in auto-reconnect** in every browser!`,
    codeSnippet: `@GetMapping(value = "/orders/{id}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public SseEmitter streamOrder(@PathVariable Long id) {
    SseEmitter emitter = new SseEmitter(60_000L);
    // push event whenever OrderStatusChanged arrives from Kafka!
    return emitter;
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Pass the remaining deadline budget downstream so Service C knows the user already timed out!',
    mentalModel:
      'Propagate the remaining deadline (natively in gRPC, or via an X-Deadline-Ms header in HTTP) so downstream services cancel or skip heavy database queries when the caller’s timeout budget has already expired.',
    question: 'Scenario: A microservice chain `Gateway -> A -> B -> C` has a 2s Gateway timeout, yet `C` runs a heavy 10s DB query long after the user already got `504`! Fix?',
    answerMarkdown: `### Propagate Deadlines End-to-End!
Forward the absolute deadline timestamp (or remaining ms) on every hop so \`C\` sets its DB/statement timeout to **\`min(defaultTimeout, remainingBudget)\`** — aborting wasted work the moment the caller gives up!`,
    codeSnippet: `// Remaining budget = deadlineEpochMs - System.currentTimeMillis()
// If remaining <= 0 -> abort immediately!`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
];
