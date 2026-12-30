import type { Question } from '../types.js';

const TS = '2026-12-30T13:05:00.000Z';
const BATCH = 'MS-ISC-30-V3';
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
    hint: 'Group them into synchronous request-reply vs asynchronous messaging.',
    mentalModel:
      'Microservices communicate either synchronously (REST, gRPC, GraphQL) when the caller needs an immediate response, or asynchronously through queues and event brokers (SQS, RabbitMQ, Kafka) for loose coupling and background work.',
    question: 'What are the main ways two microservices can communicate with each other?',
    answerMarkdown: `Communication falls into two broad categories:

- **Synchronous (caller waits for a reply):** REST/JSON over HTTP (simple, universal), gRPC/Protobuf (fast binary, strict contract, streaming), or GraphQL (flexible client queries).
- **Asynchronous (via a broker):** Message queues like RabbitMQ/SQS (one worker handles a command) or event streaming like Kafka (multiple independent groups react to and replay events).

Real systems usually mix both: sync calls when the user needs an immediate answer (like checking stock or charging a card), and async events for side effects (emails, analytics, loyalty points).`,
    codeSnippet: `// Sync:  check stock & charge card before returning checkout response
// Async: publish OrderConfirmed -> Email, Loyalty, Analytics`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'RestClient replaces RestTemplate in Spring Boot 3.2+.',
    mentalModel:
      'Use RestClient for modern synchronous calls (great with MVC and Virtual Threads), WebClient for non-blocking reactive workloads, and @HttpExchange declarative interfaces to remove boilerplate. Avoid RestTemplate for new code.',
    question: 'In Spring Boot 3.2+, what are the 4 HTTP clients to call another microservice — and which should you pick?',
    answerMarkdown: `| Client | Style | When to Use |
|---|---|---|
| **\`RestTemplate\`** | Blocking (legacy) | Maintenance mode only; avoid in new projects |
| **\`RestClient\`** | Fluent blocking | Default choice for Spring MVC and Java 21 Virtual Threads |
| **\`WebClient\`** | Non-blocking reactive | WebFlux apps, API gateways, parallel fan-out |
| **\`@HttpExchange\` / OpenFeign** | Declarative interface | Cleanest option with minimal HTTP boilerplate |

For most new Spring Boot services, \`RestClient\` (optionally wrapped with \`@HttpExchange\`) is the cleanest choice.`,
    codeSnippet: `UserDto user = restClient.get()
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
    hint: 'Define an annotated interface; Spring builds the proxy implementation.',
    mentalModel:
      'Spring Framework 6’s @HttpExchange lets you declare downstream HTTP calls as a plain Java interface backed by RestClient or WebClient, removing the need for OpenFeign.',
    question: 'How does Spring\'s declarative `@HttpExchange` (HTTP Interface) replace OpenFeign?',
    answerMarkdown: `Built directly into Spring Framework 6 / Boot 3+, \`@HttpExchange\` lets you declare external endpoints using annotations like \`@GetExchange\` and \`@PostExchange\` on a plain Java interface. You register it once with \`HttpServiceProxyFactory\` backed by \`RestClient\` or \`WebClient\`, eliminating the extra OpenFeign dependency while keeping code concise.`,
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
    hint: 'Without timeouts, one hung dependency exhausts all caller threads.',
    mentalModel:
      'Connect timeout caps TCP handshake wait; read timeout caps waiting for response bytes. Without explicit timeouts, a hung downstream service parks caller threads indefinitely and cascades into a full outage.',
    question: 'Why must you ALWAYS configure **connect timeout** and **read timeout** on every inter-service HTTP client?',
    answerMarkdown: `Every remote HTTP client needs two separate timeouts:
- **Connect timeout** (e.g., 1–2s): Maximum wait to open the TCP connection.
- **Read timeout** (e.g., 2–5s): Maximum wait for the server to finish sending data after connecting.

Many clients default to infinite timeouts. If a downstream service hangs, caller threads stay blocked forever until the entire service stops answering even health checks.`,
    codeSnippet: `SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
factory.setConnectTimeout(Duration.ofSeconds(2));
factory.setReadTimeout(Duration.ofSeconds(4));`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Foundation'],
  }),
  q({
    questionId: 'MS-ISC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Fluent API like WebClient, but synchronous for Spring MVC.',
    mentalModel:
      'RestClient is the modern fluent synchronous replacement for RestTemplate introduced in Spring Boot 3.2.',
    question: 'Which Spring HTTP client is the modern **fluent synchronous (blocking)** replacement for `RestTemplate` in Spring Boot 3.2+?',
    options: [
      { id: 'A', text: 'HttpClientLegacy' },
      { id: 'B', text: 'RestClient' },
      { id: 'C', text: 'JdbcClient' },
      { id: 'D', text: 'WebSocketClient' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — \`RestClient\`.**

It offers the clean fluent API of \`WebClient\` without requiring reactive \`Mono\`/\`Flux\` types, making it ideal for Spring MVC and Java 21 Virtual Threads.`,
    codeSnippet: `RestClient client = RestClient.create("http://order-service");`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'MCQ'],
  }),
  q({
    questionId: 'MS-ISC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Only retry transient failures like 503/504/timeouts—never 4xx errors.',
    mentalModel:
      'Map 4xx responses to non-retryable domain exceptions so they neither retry nor trip circuit breakers. Map transient 5xx and timeout failures to retryable infrastructure exceptions.',
    question: 'How do you handle **4xx vs 5xx errors** cleanly when calling another microservice with `RestClient` / `WebClient`?',
    answerMarkdown: `Treat **4xx** and **5xx** differently:
- **4xx (400, 401, 403, 404, 422):** Caller or business errors. Map them to specific domain exceptions, **do not retry**, and exclude them from circuit-breaker failure counts.
- **5xx (502, 503, 504) and timeouts:** Transient infrastructure failures. Map them to retryable exceptions eligible for backoff retry and circuit breaking.`,
    codeSnippet: `restClient.get().uri("/orders/{id}", id).retrieve()
    .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
        throw new OrderNotFoundException(id);       // no retry
    })
    .onStatus(HttpStatusCode::is5xxServerError, (req, res) -> {
        throw new DownstreamUnavailableException(); // retry + CB
    })
    .body(OrderDto.class);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Centralize header forwarding in a client interceptor.',
    mentalModel:
      'Attach a request interceptor once on your shared RestClient or WebClient so outgoing calls automatically carry traceparent/X-Correlation-Id and auth tokens.',
    question: 'How do you propagate **Correlation IDs / Trace Context** and **Auth Tokens** across inter-service calls?',
    answerMarkdown: `Rather than manually adding headers at every call site, configure a single **client request interceptor** (or Spring Boot 3's auto-configured Micrometer Tracing \`ObservationRegistry\`). Every outgoing request then forwards \`traceparent\`, \`X-Correlation-Id\`, and \`Authorization\` consistently.`,
    codeSnippet: `RestClient client = RestClient.builder()
    .baseUrl("http://payment-service")
    .requestInterceptor((req, body, exec) -> {
        String traceId = MDC.get("traceId");
        if (traceId != null) req.getHeaders().set("X-Correlation-Id", traceId);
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
    hint: 'Use OAuth2 client credentials, mTLS, or forwarded user JWTs.',
    mentalModel:
      'Secure machine-to-machine calls using OAuth 2.0 Client Credentials for scoped tokens, mTLS for cryptographic pod identity, or forwarded short-lived user JWTs when acting for a user.',
    question: 'How do you authenticate **service-to-service (machine-to-machine)** calls securely?',
    answerMarkdown: `Avoid static shared API keys hardcoded in config. Three standard approaches are:
- **OAuth 2.0 Client Credentials:** Service A exchanges its credentials for a short-lived JWT scoped to specific actions (e.g., \`inventory:reserve\`).
- **mTLS (Mutual TLS):** Both services verify each other's X.509 certificates, typically rotated automatically by a service mesh like Istio or Linkerd.
- **Forwarded user JWT:** Pass the user's verified token downstream when calling on their behalf.`,
    codeSnippet: `// Machine-to-machine token scope example:
// grant_type=client_credentials, scope="payment.charge"`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Reuse one singleton client so TCP/TLS connections stay open and pooled.',
    mentalModel:
      'Creating an HTTP client per request wastes 30–100ms on repeated TCP/TLS handshakes and exhausts OS sockets. Reuse a singleton pooled client bean per downstream service.',
    question: 'What is **Connection Pooling** in HTTP clients, and why is creating a new `RestClient`/`HttpClient` per request a performance killer?',
    answerMarkdown: `Opening a fresh TCP and TLS connection for every request wastes tens of milliseconds and leaves thousands of sockets stuck in \`TIME_WAIT\` under load.

Defining **one singleton \`@Bean\`** client backed by a connection pool (such as Apache HttpClient 5 or Reactor Netty) keeps connections warm and cuts per-call overhead down to a couple of milliseconds.`,
    codeSnippet: `// Singleton bean reused across requests (do NOT instantiate inside controllers)
@Bean
RestClient userClient(RestClient.Builder builder) {
    return builder.baseUrl("http://user-service").build();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Chained synchronous calls multiply outage probabilities.',
    mentalModel:
      'Five synchronous 99.9% services in a chain reduce combined uptime to ~99.5%. Move non-critical side effects like emails and loyalty updates onto async messaging.',
    question: 'How do you avoid **Temporal Coupling** in inter-service communication?',
    answerMarkdown: `**Temporal coupling** means both caller and receiver must be online at the exact same moment. In a synchronous chain, overall availability multiplies down: five services at \`99.9%\` uptime yield \`0.999^5 = 99.5%\` (roughly 43 hours of downtime per year).

Keep only strictly required steps synchronous, and move non-critical work—emails, invoices, loyalty points, analytics—onto async brokers like Kafka or SQS.`,
    codeSnippet: `// Critical path (sync):  ReserveStock + ChargePayment
// Side effects (async):   Email + Loyalty + Analytics`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Declare a Java interface with @FeignClient and let Spring generate the HTTP implementation.',
    mentalModel:
      'OpenFeign lets you call another microservice via a declarative Java interface annotated with @FeignClient, automatically integrating with service discovery, load balancing, and Resilience4j fallbacks.',
    question: 'How do you implement **OpenFeign** in Spring Cloud (interface, `@EnableFeignClients`, and fallback)?',
    answerMarkdown: `OpenFeign removes manual HTTP boilerplate. You define a Java interface annotated with \`@FeignClient\`, enable scanning with \`@EnableFeignClients\`, and Spring generates the proxy implementation at runtime—complete with service-discovery lookup and load balancing.

For resilience, pair it with a \`fallback\` class (or \`@CircuitBreaker\` annotation) and a custom \`ErrorDecoder\` to translate downstream 4xx/5xx responses into domain exceptions.`,
    codeSnippet: `@FeignClient(name = "inventory-service", fallback = InventoryFallback.class)
public interface InventoryClient {
    @GetMapping("/api/stock/{sku}")
    StockDto getStock(@PathVariable("sku") String sku);
}

@SpringBootApplication
@EnableFeignClients
public class OrderApp {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'OpenFeign'],
  }),
  q({
    questionId: 'MS-ISC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Register a Spring RequestInterceptor bean that copies auth and trace headers onto every Feign call.',
    mentalModel:
      'Use an OpenFeign RequestInterceptor bean to automatically attach headers like Authorization and X-Correlation-Id to outgoing requests instead of adding @RequestHeader to every method.',
    question: 'How do you pass custom headers (like JWT or `X-Correlation-Id`) automatically in **OpenFeign** using `RequestInterceptor`?',
    answerMarkdown: `Passing \`@RequestHeader\` on every Feign method clutters your interfaces and is easy to forget. Register a **\`RequestInterceptor\`** bean instead—Feign invokes it before every outgoing request so you can attach \`Authorization\`, \`X-Correlation-Id\`, or tenant headers in one place.

Read the correlation ID from \`MDC\` and be careful with \`RequestContextHolder\` on async threads (propagate context explicitly there).`,
    codeSnippet: `@Bean
public RequestInterceptor authAndTraceInterceptor() {
    return template -> {
        String traceId = MDC.get("correlationId");
        if (traceId != null) {
            template.header("X-Correlation-Id", traceId);
        }
        String auth = SecurityContextHelper.currentBearerToken();
        if (auth != null) {
            template.header("Authorization", auth);
        }
    };
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'OpenFeign'],
  }),
  q({
    questionId: 'MS-ISC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Fetching 50 items and making 50 separate HTTP calls in a loop.',
    mentalModel:
      'HTTP N+1 occurs when a loop makes one network call per parent record. Solve it with a batch endpoint (POST /users/batch) or a local event-synced read projection.',
    question: 'What is the **HTTP N+1** anti-pattern between microservices?',
    answerMarkdown: `**HTTP N+1** happens when a service fetches N records (1 call) and then calls another service inside a loop N times to enrich each item. With network latency, this is even slower than database N+1.

Replace the loop with a **batch endpoint** (such as \`POST /users/batch\`) to fetch all 50 users in a single call—or store a small event-synced projection locally.`,
    codeSnippet: `// Instead of 50 calls inside a loop:
Set<Long> userIds = orders.stream().map(Order::getUserId).collect(Collectors.toSet());
Map<Long, UserDto> users = userClient.getUsersBatch(userIds); // 1 call`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Forward the remaining timeout budget so downstream aborts wasted work.',
    mentalModel:
      'Deadline propagation passes the caller’s remaining time budget across hops (natively in gRPC, or via headers in HTTP) so downstream services cancel work if the caller has already timed out.',
    question: 'What is **Deadline Propagation** across a chain of microservices?',
    answerMarkdown: `Suppose the API Gateway gives a request **2 seconds** total. If \`OrderService\` spends 1.2s and then calls \`PaymentService\` with a default 5s timeout, \`PaymentService\` keeps doing work long after the user received a \`504\`.

**Deadline propagation** passes the remaining budget (**0.8s**) downstream—built natively into gRPC and passed via headers in HTTP—so downstream stops early when no time remains.`,
    codeSnippet: `// gRPC propagates deadlines automatically
stub.withDeadlineAfter(800, TimeUnit.MILLISECONDS).charge(req);`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'SSE is one-way over HTTP; WebSockets are bidirectional.',
    mentalModel:
      'Use SSE for simple one-way live updates from server to client over HTTP. Use WebSockets only when you need true two-way real-time messaging such as chat or games.',
    question: 'How do **WebSockets** and **Server-Sent Events (SSE)** fit into inter-service / client communication?',
    answerMarkdown: `Both push live updates to clients without polling:
- **SSE (Server-Sent Events):** One-way (server → browser) over plain HTTP, with automatic reconnect built into browsers. Ideal for order tracking, notifications, and AI streaming.
- **WebSockets:** Full-duplex two-way TCP connections. Best for chat apps, live collaboration, and multiplayer games.`,
    codeSnippet: `// One-way status updates -> SSE
// Two-way chat           -> WebSocket`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Central coordinator vs decentralized event reactions.',
    mentalModel:
      'Orchestration uses a central coordinator to drive steps explicitly—easier to trace for complex flows. Choreography lets services react independently to events—simpler for small 2–3 step flows.',
    question: 'What is **Orchestration** vs **Choreography** in inter-service workflows?',
    answerMarkdown: `In **orchestration**, a central coordinator (like \`OrderSaga\`) explicitly calls each step in sequence. It is easier to understand, retry, and monitor for complex multi-step flows.

In **choreography**, there is no central boss—each service listens for domain events and emits the next one. It keeps services loosely coupled and works well for simple 2–3 step flows, though large chains become hard to trace.`,
    codeSnippet: `Orchestration: [OrderSaga] -> Payment -> Inventory -> Shipping
Choreography:  OrderPlaced -> Payment -> Paid -> Shipping`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Consumers publish expected response shapes; providers verify them in CI.',
    mentalModel:
      'Consumer-driven contract testing (Pact or Spring Cloud Contract) verifies API compatibility between services during CI without spinning up the full system.',
    question: 'What is **Consumer-Driven Contract Testing** (Pact / Spring Cloud Contract)?',
    answerMarkdown: `The consumer service writes a small contract describing the exact request it sends and the JSON fields it needs back. That contract is verified automatically inside the **provider's CI pipeline**, catching renamed or removed fields immediately before deployment—without needing a full multi-service staging environment.`,
    codeSnippet: `// Consumer defines expected fields -> Provider runs verification on every PR`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Treat shared database communication as an anti-pattern.',
    mentalModel:
      'Never use a shared database for ongoing service-to-service communication. It introduces hidden schema coupling, lock contention, and lockstep deploys—only use it briefly during migrations if unavoidable.',
    question: 'When should two services communicate over **Shared Database**? (Trick interview question!)',
    answerMarkdown: `In a target microservices architecture, **never**. Using shared tables as an integration channel couples schemas, breaks independent deployments, and spreads lock contention across teams. Use APIs or events instead; shared access is only a short-lived compromise during a legacy migration.`,
    codeSnippet: `// Integrate via APIs or events, not shared database tables`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Run independent calls concurrently so total time is max instead of sum.',
    mentalModel:
      'Using WebClient Mono.zip (or CompletableFuture/Virtual Threads) runs independent downstream calls in parallel, cutting total latency from the sum of calls to roughly the slowest single call.',
    question: 'How does **Spring `WebClient` parallel fan-out** (`Mono.zip`) reduce latency?',
    answerMarkdown: `Calling three independent services sequentially takes \`t1 + t2 + t3\` (for example, 300 ms). Launching them concurrently with \`Mono.zip\` waits for all three together, dropping latency to roughly \`max(t1, t2, t3)\` (around 120 ms).`,
    codeSnippet: `Mono<UserDto> user = webClient.get().uri("/users/{id}", id)
    .retrieve().bodyToMono(UserDto.class);
Mono<List<OrderDto>> orders = webClient.get().uri("/orders?u={id}", id)
    .retrieve().bodyToFlux(OrderDto.class).collectList();

ProfileDto profile = Mono.zip(user, orders, ProfileDto::new).block();`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication'],
  }),
  q({
    questionId: 'MS-ISC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Collapse 50 round trips into 1 call (or 0 with a local projection).',
    mentalModel:
      'A batch endpoint or local event-synced read projection eliminates HTTP N+1 round trips.',
    question: 'Which approach eliminates the **HTTP N+1** problem when fetching details for 50 orders from `UserService`?',
    options: [
      { id: 'A', text: 'Call GET /users/{id} inside a parallelStream() loop' },
      { id: 'B', text: 'Expose a batch endpoint (e.g., POST /users/batch) or keep a local read projection' },
      { id: 'C', text: 'Disable HTTP timeouts' },
      { id: 'D', text: 'Use RestTemplate instead of WebClient' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B.**

Using \`parallelStream()\` still fires 50 separate HTTP requests at \`UserService\`. A batch endpoint reduces all 50 calls to one round trip, and a local projection removes the runtime network call altogether.`,
    codeSnippet: `// 50 calls -> 1 POST /users/batch`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'MCQ'],
  }),
  q({
    questionId: 'MS-ISC-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Decouple non-critical side effects from the checkout path.',
    mentalModel:
      'Keep inventory reservation and payment charging synchronous, and move notifications and loyalty updates to async Kafka/SQS events so checkout stays available even when LoyaltyService is down.',
    question: 'Scenario: `OrderService` calls `InventoryService`, `PaymentService`, `NotificationService`, and `LoyaltyService` **synchronously**. When `LoyaltyService` crashes, **NO customer can place an order!** Fix the design.',
    answerMarkdown: `Only steps that must succeed before confirming an order belong on the synchronous path—here, **Inventory** and **Payment**.

Publish an \`OrderConfirmed\` event asynchronously (ideally via the Outbox pattern) to Kafka or SQS. \`NotificationService\` and \`LoyaltyService\` consume it in the background, so checkout keeps working normally even if either service is temporarily down.`,
    codeSnippet: `Sync:  ReserveStock + ChargePayment -> Save Order
Async: OrderConfirmed -> Kafka -> LoyaltyService & NotificationService`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Creating a client per request disables connection pooling.',
    mentalModel:
      'Define a single pooled RestClient or WebClient @Bean per downstream service instead of instantiating RestTemplate inside the controller method.',
    question: 'Scenario: A developer writes `new RestTemplate()` inside a hot `@GetMapping` endpoint. Under load, the service opens thousands of sockets in `TIME_WAIT` and slows to a crawl! Why?',
    answerMarkdown: `Instantiating an HTTP client per request bypasses connection pooling, forcing a new TCP and TLS handshake on every call and exhausting ephemeral ports in \`TIME_WAIT\`.

Create one singleton \`@Bean RestClient\` (or \`WebClient\`) backed by a connection pool and inject it via the constructor.`,
    codeSnippet: `@Bean
RestClient paymentClient(RestClient.Builder builder) {
    return builder.baseUrl("http://payment-service").build();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'A 400 error will fail identically on every retry.',
    mentalModel:
      '400 Bad Request is a permanent client error and should never be retried. Restrict retries to transient failures such as timeouts, 429, 502, 503, and 504.',
    question: 'Scenario: `OrderService` retries a `400 Bad Request` response from `PaymentService` 3 times with backoff — wasting CPU and spamming alerts. What is wrong?',
    answerMarkdown: `Sending the same invalid payload again will never succeed. Retries should run **only** for transient errors (\`429\`, \`502\`, \`503\`, \`504\`, connection/read timeouts). Map 4xx responses to a non-retryable exception and list it under \`ignoreExceptions\`.`,
    codeSnippet: `ignoreExceptions: [com.app.BadRequestException, com.app.NotFoundException]`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Missing read timeouts allowed all Tomcat threads to park on PricingService.',
    mentalModel:
      'Add explicit short connect/read timeouts, a Circuit Breaker, and a Bulkhead so a slow PricingService cannot exhaust all caller threads and freeze unrelated endpoints like /health.',
    question: 'Scenario: `OrderService` returns 200ms normally, then one day `PricingService` hangs for 60 seconds — and **every single endpoint in `OrderService` (even `/health`!) freezes!** Why?',
    answerMarkdown: `Without a read timeout, every incoming request calling \`PricingService\` parked a Tomcat thread waiting for a reply. Once the thread pool filled up, completely unrelated endpoints—including \`/health\`—could not acquire a thread.

Combine three safeguards: short **timeouts** (e.g., 2s), a **Circuit Breaker** to fail fast during outages, and a **Bulkhead** to cap max concurrent calls to \`PricingService\`.`,
    codeSnippet: `// Timeout (2s) + Circuit Breaker + Bulkhead = thread pool stays healthy`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Ignore unknown fields in JSON deserialization.',
    mentalModel:
      'Disable Jackson’s FAIL_ON_UNKNOWN_PROPERTIES (Tolerant Reader pattern) so additive fields from upstream services never crash consumers.',
    question: 'Scenario: `UserService` adds a new optional JSON field `"tier": "GOLD"` to `GET /users/{id}`, and `OrderService` crashes with `UnrecognizedPropertyException`. How do you fix it?',
    answerMarkdown: `Configure Jackson to ignore unrecognized properties (the **Tolerant Reader** pattern). Upstream services can then add optional fields freely without breaking older consumers.`,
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
    hint: 'Replace the loop of 100 GET calls with one batch POST call.',
    mentalModel:
      'Expose a batch endpoint (POST /products/batch) accepting all 100 IDs at once, cutting latency from roughly 400ms down to ~15–20ms.',
    question: 'Scenario: An internal service call takes 400ms solely because it fetches 100 `Product` details one by one in a `for` loop. How fast can you make it?',
    answerMarkdown: `Replace the 100 sequential \`GET /products/{id}\` calls with a single \`POST /products/batch\` call passing the full ID list. Collapsing 100 network round trips into 1 typically drops latency from ~400 ms to roughly **15–20 ms** (and Redis caching can make it faster still).`,
    codeSnippet: `POST /products/batch  { "ids": [1, 2, 3, "...", 100] }`,
    codeLang: 'json',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use a lightweight local HTTP stub server that can inject delays and 503s.',
    mentalModel:
      'Use WireMock in integration tests to simulate 503 responses, timeouts, and malformed payloads without starting the real PaymentService.',
    question: 'Scenario: How do you test `OrderService`\'s `PaymentClient` error handling (timeouts, 503, malformed JSON) **without** starting a real `PaymentService`?',
    answerMarkdown: `Spin up **WireMock** (or OkHttp MockWebServer) inside your integration test and point \`paymentClient\` at its local port. You can stub \`503\` errors, invalid JSON, and fixed delays (\`withFixedDelay\`) to verify timeouts, retries, and circuit breakers reliably in CI.`,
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
    hint: 'Use a machine-to-machine OAuth2 flow since no user is logged in.',
    mentalModel:
      'Use the OAuth 2.0 Client Credentials grant so Service A retrieves a short-lived machine token scoped specifically for the nightly sync job.',
    question: 'Scenario: `Service A` calls `Service B` with `Authorization: Bearer userJwt`. How should `Service A` call `Service C` **from a nightly `@Scheduled` job** where no user is logged in?',
    answerMarkdown: `Because a scheduled job has no end-user JWT, configure Spring Security OAuth2 Client with the **\`client_credentials\`** grant. Service A authenticates as itself and obtains a short-lived token scoped strictly to what the job needs (e.g., \`SCOPE_internal.sync\`).`,
    codeSnippet: `// Scheduled job -> OAuth2 client_credentials -> scoped machine JWT`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Updates only travel one way from server to browser.',
    mentalModel:
      'Choose Server-Sent Events (SSE) because order tracking updates are unidirectional over plain HTTP and auto-reconnect natively in browsers.',
    question: 'Scenario: You want **live order delivery updates** pushed to a React browser (`"Preparing" -> "Out for delivery" -> "Delivered"`). Should you use polling, SSE, or WebSockets?',
    answerMarkdown: `Choose **Server-Sent Events (SSE)**. The updates flow only one way (server → browser), so WebSockets add unnecessary complexity. SSE runs over standard HTTP, works cleanly through gateways, and reconnects automatically via the browser's \`EventSource\` API.`,
    codeSnippet: `@GetMapping(value = "/orders/{id}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public SseEmitter streamOrder(@PathVariable Long id) {
    return new SseEmitter(60_000L);
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
  q({
    questionId: 'MS-ISC-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Forward the remaining time budget downstream so Service C aborts early.',
    mentalModel:
      'Propagate the remaining deadline via headers (or natively in gRPC) so Service C cancels or skips heavy queries when the caller’s timeout has already expired.',
    question: 'Scenario: A microservice chain `Gateway -> A -> B -> C` has a 2s Gateway timeout, yet `C` runs a heavy 10s DB query long after the user already got `504`! Fix?',
    answerMarkdown: `Forward the remaining deadline budget on every hop (natively in gRPC, or via an \`X-Deadline-Ms\` header in HTTP). Service \`C\` checks the remaining time before running expensive queries and sets its DB timeout accordingly—or aborts immediately if time is already up.`,
    codeSnippet: `// remaining = deadlineEpochMs - System.currentTimeMillis()
// if remaining <= 0 -> abort immediately`,
    codeLang: 'text',
    tags: ['Microservices', 'Inter-Service Communication', 'Scenario'],
  }),
];
