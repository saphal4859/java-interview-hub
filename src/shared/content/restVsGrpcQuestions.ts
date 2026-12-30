import type { Question } from '../types.js';

const TS = '2026-12-30T13:05:00.000Z';
const BATCH = 'MS-RG-30-V3';
const CONCEPT = 'microservices.architecture-and-communication.rest-vs-grpc';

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
    codeLang: 'text',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'REST', 'gRPC'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const REST_VS_GRPC_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-RG-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'REST uses text JSON over HTTP; gRPC uses compact binary Protobuf over HTTP/2.',
    mentalModel:
      'REST is a resource-based HTTP API style typically using JSON, ideal for browsers and public APIs. gRPC is a high-performance RPC framework using binary Protocol Buffers over HTTP/2 with strict .proto contracts and native streaming.',
    question: 'What is **REST**, and what is **gRPC**?',
    answerMarkdown: `**REST** models APIs around URL resources (like \`/orders/42\`) and standard HTTP verbs (\`GET\`, \`POST\`, \`PUT\`, \`DELETE\`), usually exchanging human-readable **JSON**. Every browser, proxy, and developer tool understands it out of the box.

**gRPC** calls remote methods directly (like \`OrderService.CreateOrder\`) using **Protocol Buffers**—a compact binary format—over **HTTP/2**. It enforces a strict \`.proto\` schema, generates client and server code automatically, and supports streaming natively.`,
    codeSnippet: `// REST: POST /orders  {"userId":42,"sku":"LAPTOP","qty":1}  (text JSON)
// gRPC: OrderService.CreateOrder(req)  -> compact binary over HTTP/2`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Compare protocol, payload format, contract strictness, streaming, and browser support.',
    mentalModel:
      'REST is best for public, browser, and partner APIs thanks to simplicity, readability, and CDN caching. gRPC shines for internal, high-throughput, low-latency, or streaming service-to-service calls.',
    question: 'Compare **REST vs gRPC** side by side across all key dimensions.',
    answerMarkdown: `| Feature | REST | gRPC |
|---|---|---|
| **Protocol** | HTTP/1.1 or HTTP/2 | HTTP/2 (multiplexed) |
| **Payload** | JSON (text, human-readable) | Protobuf (compact binary) |
| **Contract** | Optional (OpenAPI) | Strict \`.proto\` with code generation |
| **Streaming** | Request/response (SSE extra) | Built-in (unary, client, server, bidi) |
| **Browser support** | Native everywhere | Needs gRPC-Web proxy |
| **Best use** | Public, web, mobile, partner APIs | Internal high-throughput / polyglot calls |

A common production setup uses **REST** at the public edge and **gRPC** between hot internal services.`,
    codeSnippet: `Client / Browser -> REST -> API Gateway -> gRPC -> Internal Services`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Protobuf sends small integer field tags instead of repeating string key names.',
    mentalModel:
      'Protocol Buffers is a compact binary serialization format that identifies fields by numeric tags rather than repeated text keys, making payloads smaller and parsing much faster than JSON.',
    question: 'What is **Protocol Buffers (Protobuf)**, and why is it faster than JSON?',
    answerMarkdown: `In JSON, every single message repeats field names as text (like \`"customerEmail": ...\`). **Protobuf** defines a message schema in a \`.proto\` file where each field gets a small **integer tag** (\`1\`, \`2\`, \`3\`).

On the wire, only those compact tags and binary values are sent—making messages significantly smaller and eliminating costly text/reflection parsing on both ends.`,
    codeSnippet: `syntax = "proto3";

message OrderRequest {
  int64 user_id = 1;
  string sku = 2;
  int32 quantity = 3;
}

service OrderService {
  rpc CreateOrder (OrderRequest) returns (OrderResponse);
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Unary, server streaming, client streaming, and bidirectional streaming.',
    mentalModel:
      'gRPC supports four RPC modes natively over HTTP/2: unary (one request/one response), server streaming, client streaming, and bidirectional streaming.',
    question: 'What are the **4 communication modes** supported natively by gRPC?',
    answerMarkdown: `HTTP/2 lets gRPC support four patterns out of the box:
- **Unary:** One request, one response (similar to a regular REST call).
- **Server streaming:** One request, a continuous stream of responses (e.g., live prices or large exports).
- **Client streaming:** A stream of requests, one final summary response (e.g., chunked uploads or sensor batches).
- **Bidirectional streaming:** Both client and server stream messages concurrently (e.g., chat or live audio).`,
    codeSnippet: `service StreamDemo {
  rpc GetOrder (IdReq) returns (OrderRes);                  // Unary
  rpc WatchPrices (SkuReq) returns (stream PriceTick);      // Server streaming
  rpc UploadLogs (stream LogEntry) returns (UploadSummary); // Client streaming
  rpc Chat (stream ChatMsg) returns (stream ChatMsg);       // Bidirectional
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'An HTTP/2 feature that interleaves multiple calls on one connection.',
    mentalModel:
      'HTTP/2 multiplexing splits multiple concurrent requests and responses into binary frames over a single persistent TCP connection.',
    question: 'Which protocol feature allows gRPC to send many parallel requests simultaneously over a **SINGLE TCP connection**?',
    options: [
      { id: 'A', text: 'HTTP/1.1 Keep-Alive' },
      { id: 'B', text: 'HTTP/2 Multiplexing' },
      { id: 'C', text: 'Base64 Encoding' },
      { id: 'D', text: 'JSON Schema' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — HTTP/2 Multiplexing.**

HTTP/2 divides concurrent calls into interleaved binary streams over one TCP connection, removing HTTP/1.1's need to open many connections for parallel requests.`,
    codeSnippet: `// HTTP/2: many concurrent RPCs share one TCP connection`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'MCQ'],
  }),
  q({
    questionId: 'MS-RG-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Old and new clients identify each field by its tag number, not its name.',
    mentalModel:
      'Never change a field’s tag number or reuse a retired number in Protobuf because older clients still decode messages by number. Mark removed tags with reserved and give new fields fresh numbers.',
    question: 'Why does **Protobuf backward compatibility** strictly forbid changing field numbers or reusing deleted field numbers?',
    answerMarkdown: `Protobuf sends **tag numbers**, not field names, on the wire. If an older service expects tag \`2\` to be a string \`email\` and you reuse tag \`2\` for an integer \`age\`, decoding silently produces garbage or crashes.

Adding new fields with fresh numbers (or renaming a field name) is safe. When removing a field, add \`reserved 2;\` so nobody accidentally reuses that number later.`,
    codeSnippet: `message User {
  int64 id = 1;
  reserved 2;          // never reuse retired tag 2
  string email = 3;
  string phone = 4;    // safe new field
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'gRPC automatically subtracts elapsed time and forwards the remaining budget.',
    mentalModel:
      'A gRPC deadline automatically propagates remaining timeout budget across downstream RPCs and triggers cancellation when time expires, preventing wasted work.',
    question: 'What is a **gRPC Deadline**, and why is it superior to HTTP client timeouts?',
    answerMarkdown: `Plain HTTP timeouts apply only to a single hop. A **gRPC deadline** propagates end to end: if Service A starts with 2 seconds, spends 1.2s, and calls Service B, gRPC automatically forwards **0.8s remaining** to Service B—and cancels the downstream RPC if the deadline runs out.`,
    codeSnippet: `OrderResponse res = orderStub
    .withDeadlineAfter(2, TimeUnit.SECONDS)
    .createOrder(req);`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'gRPC uses its own canonical Status codes like NOT_FOUND and DEADLINE_EXCEEDED.',
    mentalModel:
      'Instead of HTTP 4xx/5xx status codes, gRPC returns structured Status codes such as INVALID_ARGUMENT, NOT_FOUND, UNAVAILABLE, and DEADLINE_EXCEEDED with an optional description.',
    question: 'How does **gRPC error handling** differ from REST HTTP status codes?',
    answerMarkdown: `At the transport layer, HTTP/2 returns status 200 and gRPC reports errors via its own canonical \`Status.Code\` enum in trailers:
- \`INVALID_ARGUMENT\` (≈ 400), \`UNAUTHENTICATED\` (≈ 401), \`PERMISSION_DENIED\` (≈ 403), \`NOT_FOUND\` (≈ 404)
- \`RESOURCE_EXHAUSTED\` (≈ 429), \`UNAVAILABLE\` (≈ 503), \`DEADLINE_EXCEEDED\` (≈ 504)`,
    codeSnippet: `responseObserver.onError(
    Status.NOT_FOUND
        .withDescription("Order " + id + " not found")
        .asRuntimeException()
);`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'L4 load balancers pin one long-lived HTTP/2 TCP connection to one pod.',
    mentalModel:
      'Because gRPC multiplexes RPCs over persistent HTTP/2 connections, L4 load balancers send all traffic to a single pod. Use an L7 proxy (Envoy/Linkerd/Istio) or client-side round-robin with a Kubernetes Headless Service.',
    question: 'Why is **load balancing gRPC** trickier than load balancing REST?',
    answerMarkdown: `A standard Layer 4 load balancer (like Kubernetes \`ClusterIP\`) distributes **TCP connections**, not individual requests. Since gRPC reuses one persistent HTTP/2 connection, every call gets pinned to the same pod even when you scale out.

Solve it with either an **L7 proxy** (Envoy, Istio, Linkerd) that balances per RPC stream, or **client-side round-robin** backed by a Kubernetes **Headless Service** (\`clusterIP: None\`).`,
    codeSnippet: `// L4 balances TCP connections (bad for HTTP/2 gRPC)
// L7 Envoy or Headless + round_robin balances each RPC`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Standard browser APIs do not expose raw HTTP/2 trailers and frames.',
    mentalModel:
      'Browsers cannot control the low-level HTTP/2 framing required by native gRPC. Expose REST/JSON at the gateway, or place an Envoy proxy in front for gRPC-Web.',
    question: 'Why can\'t a browser call a native gRPC server directly?',
    answerMarkdown: `Browser APIs like \`fetch()\` do not expose low-level HTTP/2 frame control or trailers required by native gRPC. To reach a gRPC backend from a web app, either keep **REST/JSON** between the browser and API Gateway (most common), or use **gRPC-Web** translated through an Envoy proxy.`,
    codeSnippet: `Browser --(REST/JSON)--> [API Gateway] --(gRPC)--> [Internal Services]`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One `.proto` contract generates strongly typed stubs in multiple languages.',
    mentalModel:
      'A single .proto file generates matching client and server stubs across Java, Go, Python, and TypeScript, preventing manual DTO drift in polyglot teams.',
    question: 'How does **gRPC code generation** help polyglot microservices teams?',
    answerMarkdown: `Teams write the service contract once in a \`.proto\` file and run \`protoc\` to generate strongly typed clients and servers in Java, Go, Python, TypeScript, and more. This removes hand-written HTTP client DTOs and catches contract mismatches at compile time.`,
    codeSnippet: `order.proto -> Java server stub | Go client stub | Python client stub`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'HTTP GET responses work naturally with CDNs and browser caches.',
    mentalModel:
      'REST GET requests leverage standard HTTP caching via Cache-Control, ETag, and CDNs out of the box, whereas gRPC uses POST internally and cannot be cached by standard HTTP CDNs.',
    question: 'What is **REST Caching** (HTTP `ETag`, `Cache-Control`, CDN) — a big advantage REST has over gRPC?',
    answerMarkdown: `REST \`GET\` responses are directly cacheable by browsers, reverse proxies, and CDNs using standard headers like \`Cache-Control\` and \`ETag\`. Because gRPC sends all RPCs as HTTP/2 \`POST\` calls with binary bodies, standard HTTP CDNs do not cache them automatically.`,
    codeSnippet: `// Read-heavy public catalog APIs benefit hugely from REST + CDN caching`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Enable server reflection and use grpcurl or Postman gRPC mode.',
    mentalModel:
      'Binary Protobuf is not plain text like JSON, so enable gRPC server reflection in dev/staging and test endpoints using grpcurl or Postman’s gRPC client.',
    question: 'How do you inspect and debug gRPC endpoints manually (since Postman/curl aren\'t as plain-text as JSON)?',
    answerMarkdown: `Because Protobuf payloads are binary, plain \`curl\` cannot read them directly. Enable **gRPC Server Reflection** in dev/staging and invoke RPCs with **\`grpcurl\`** or **Postman's gRPC mode**, which accept JSON and convert it to Protobuf automatically.`,
    codeSnippet: `grpcurl -plaintext -d '{"user_id": 42}' localhost:9090 OrderService/GetOrders`,
    codeLang: 'bash',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think of Servlet Filters, but for gRPC calls and metadata headers.',
    mentalModel:
      'gRPC ServerInterceptor and ClientInterceptor handle cross-cutting tasks like auth token validation, logging, metrics, and propagating trace headers via metadata.',
    question: 'What is the **gRPC Interceptor** (equivalent of Spring MVC Filter / Interceptor)?',
    answerMarkdown: `gRPC interceptors wrap incoming (\`ServerInterceptor\`) and outgoing (\`ClientInterceptor\`) RPC calls—just like Servlet filters in REST. They are the standard place for JWT checks, structured logging, metrics, and forwarding \`traceId\` inside gRPC **metadata** (the equivalent of HTTP headers).`,
    codeSnippet: `Metadata.Key<String> AUTH =
    Metadata.Key.of("authorization", Metadata.ASCII_STRING_MARSHALLER);`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Define strongly typed messages with numbered fields and a service block with RPC methods.',
    mentalModel:
      'A .proto file is the single source of truth defining message schemas (with unique field numbers) and service RPC methods; protoc generates matching client stubs and server base classes in any language.',
    question: 'How does a gRPC **`.proto` contract** work (messages, field numbers, and `service` RPCs)?',
    answerMarkdown: `In gRPC, you write the API contract first in a \`.proto\` file. It defines:
- **\`message\` types:** Structured payloads where every field has a type and a unique numeric tag (used on the wire instead of JSON key names).
- **\`service\` block:** RPC method signatures specifying request and response message types.

The \`protoc\` compiler turns that single file into strongly typed Java/Go/Python client stubs and server classes.`,
    codeSnippet: `syntax = "proto3";
package pricing.v1;

service PricingService {
  rpc GetQuote (QuoteRequest) returns (QuoteResponse);
}

message QuoteRequest {
  string sku = 1;
  int32 quantity = 2;
}

message QuoteResponse {
  int64 price_cents = 1;
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'For simple, moderate-traffic internal APIs, REST is often easier to operate.',
    mentalModel:
      'Choose REST internally when traffic is modest, JSON latency is negligible, and team familiarity and simple debugging outweigh gRPC’s performance gains.',
    question: 'When is **REST** actually the better choice even for **internal** microservice-to-microservice calls?',
    answerMarkdown: `REST is often the pragmatic choice internally when request volume is low to moderate, saving a couple milliseconds makes no business difference, and easy debugging with standard HTTP tools matters more than binary efficiency. Reserve gRPC for high-QPS paths, strict polyglot contracts, or streaming.`,
    codeSnippet: `// Low-QPS internal CRUD -> REST | High-QPS, streaming, polyglot -> gRPC`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use TLS/mTLS at the transport layer and pass JWT tokens in gRPC Metadata headers via interceptors.',
    mentalModel:
      'Encrypt gRPC channels with TLS or mTLS, and pass JWT bearer tokens inside gRPC Metadata headers—validated centrally with a ServerInterceptor just like a Spring Security filter.',
    question: 'How do you handle **authentication and security (TLS / mTLS / JWT)** in gRPC?',
    answerMarkdown: `gRPC runs over HTTP/2, so security maps directly to familiar web patterns:
- **Transport security:** Use **TLS** (or **mTLS** inside Kubernetes/service mesh) to encrypt traffic and verify service identity.
- **Per-call auth:** Attach a JWT in gRPC **Metadata** (the equivalent of HTTP headers), e.g., \`authorization: Bearer <token>\`.
- **Validation:** Read and verify the token once inside a **\`ServerInterceptor\`** rather than inside every RPC method.`,
    codeSnippet: `// Client attaches JWT in Metadata; server verifies in ServerInterceptor
Metadata headers = new Metadata();
headers.put(Metadata.Key.of("authorization", ASCII_STRING_MARSHALLER), "Bearer " + jwt);`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC', 'Security'],
  }),
  q({
    questionId: 'MS-RG-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Fast binary payloads + streaming + strict contracts vs browser support, readability, and CDN caching.',
    mentalModel:
      'gRPC wins on speed, compact Protobuf payloads, strict typed contracts, and streaming for internal calls; REST wins on browser support, human readability, tooling, and HTTP caching for public APIs.',
    question: 'What are the main **advantages and disadvantages of gRPC** compared to REST?',
    answerMarkdown: `**Advantages of gRPC:**
- Much smaller, faster binary payloads (Protobuf) and HTTP/2 multiplexing over one connection.
- Strict schema contracts and generated client/server code across languages.
- Native unary, client, server, and bidirectional streaming plus built-in deadlines.

**Disadvantages of gRPC:**
- Not natively supported by browsers (needs gRPC-Web or a proxy).
- Binary payloads are harder to inspect/debug than plain JSON.
- No built-in CDN/HTTP caching like \`GET\` + \`ETag\`, and L7 load balancing is required because of persistent HTTP/2 connections.`,
    codeSnippet: `// Internal high-throughput / polyglot / streaming -> gRPC
// Public / browser / partner / cacheable API     -> REST`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'gRPC is direct synchronous RPC; Kafka/RabbitMQ are durable async brokers.',
    mentalModel:
      'No—gRPC and message brokers solve different problems. gRPC is direct, real-time RPC where both services must be online; Kafka and RabbitMQ durably buffer asynchronous events and decouple producers from consumers.',
    question: 'Does gRPC replace **Kafka / RabbitMQ**?',
    answerMarkdown: `No. Even with streaming, **gRPC** is a direct connection where both sides must be online at the same time. **Kafka and RabbitMQ** are durable brokers that buffer messages during outages, absorb traffic spikes, fan out events to many independent consumers, and (with Kafka) replay history.`,
    codeSnippet: `// gRPC  = fast direct call
// Kafka = durable async event log`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Every browser, client language, and developer knows REST + JSON.',
    mentalModel:
      'REST with JSON and OpenAPI is the best default for public APIs due to universal browser support, readability, caching, and low integration friction.',
    question: 'Which API style is the **best default** for a **public third-party developer API** consumed by web browsers and partners?',
    options: [
      { id: 'A', text: 'Native gRPC over raw HTTP/2' },
      { id: 'B', text: 'REST with JSON and OpenAPI documentation' },
      { id: 'C', text: 'Java RMI serialization' },
      { id: 'D', text: 'Direct PostgreSQL wire access' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — REST with JSON and OpenAPI documentation.**

External developers and browsers can integrate with REST/JSON immediately using standard tools, HTTP caching works naturally, and OpenAPI provides clear interactive docs.`,
    codeSnippet: `// Public API -> REST/JSON + OpenAPI`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'MCQ'],
  }),
  q({
    questionId: 'MS-RG-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'ClusterIP pins the persistent HTTP/2 TCP connection to one pod.',
    mentalModel:
      'L4 ClusterIP balanced only the initial TCP connection, pinning all gRPC calls to Pod 1. Use a Headless Service with round_robin client balancing or an L7 proxy like Envoy/Linkerd.',
    question: 'Scenario: You replaced REST with gRPC for `OrderService -> PricingService` on Kubernetes, scaled `PricingService` to 10 pods, and **CPU hits 100% on Pod #1 while Pods #2–#10 sit at 2%!** Why?',
    answerMarkdown: `Kubernetes \`ClusterIP\` balances at Layer 4 per TCP connection. Because gRPC keeps one persistent HTTP/2 connection open, every multiplexed RPC went to Pod #1 while the other nine pods stayed idle.

Switch to a **Headless Service** (\`clusterIP: None\`) with gRPC's \`round_robin\` policy, or place an L7 proxy (Envoy, Linkerd, or Istio) in front so load is spread per RPC.`,
    codeSnippet: `ManagedChannel channel = ManagedChannelBuilder.forTarget("dns:///pricing-headless:9090")
    .defaultLoadBalancingPolicy("round_robin")
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Mark retired tags reserved and assign a brand-new number.',
    mentalModel:
      'Reusing tag 3 broke older services still decoding it as a string. Mark tag 3 reserved, move age to a new tag number, and add buf breaking checks in CI.',
    question: 'Scenario: A developer retired `string middle_name = 3;` in `user.proto` and reused tag `3` for `int32 age = 3;`. Older deployed services suddenly crash or deserialize garbage! How do you fix and prevent this?',
    answerMarkdown: `Older services still interpret tag \`3\` as \`string middle_name\`, so receiving an \`int32\` corrupts deserialization. Revert the reuse, mark tag \`3\` with **\`reserved 3;\`**, and assign \`age\` a new unused tag like \`8\`.

Add **\`buf breaking\`** to CI to block incompatible \`.proto\` changes automatically.`,
    codeSnippet: `message User {
  int64 id = 1;
  reserved 3;
  int32 age = 8;
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Keep REST between React and the gateway/BFF; keep gRPC internal.',
    mentalModel:
      'Have the React app call REST/JSON on the API Gateway or BFF, and let the BFF call RecommendationService over gRPC internally.',
    question: 'Scenario: A React frontend team asks to call your internal gRPC `RecommendationService` directly from the browser. What do you do?',
    answerMarkdown: `Do not expose native gRPC directly to browsers. Keep the React app calling **REST/JSON** on your API Gateway or BFF, and let the BFF talk to \`RecommendationService\` over **gRPC** internally. That avoids extra gRPC-Web proxy plumbing while keeping internal calls fast.`,
    codeSnippet: `React --(REST/JSON)--> [API Gateway / BFF] --(gRPC)--> [RecommendationService]`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'High-volume binary numeric data between Java and Python fits gRPC well.',
    mentalModel:
      'Switch the Java-to-Python link to gRPC with Protobuf to shrink payload size dramatically, reduce parsing CPU, and share one generated contract.',
    question: 'Scenario: A Java microservice sends a **5 MB JSON array** of coordinates to a Python ML service 200 times/sec — saturating bandwidth & CPU on JSON parsing. What switch solves this?',
    answerMarkdown: `This is an ideal use case for **gRPC + Protobuf**. Numeric arrays serialize far smaller and faster in binary Protobuf than in text JSON, cutting bandwidth and CPU sharply while generating matching Java and Python stubs from one \`.proto\` file.`,
    codeSnippet: `// Polyglot + high-frequency + large numeric payloads -> gRPC wins clearly`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Stream chunks instead of raising the message limit blindly.',
    mentalModel:
      'Convert the unary RPC into a server-streaming RPC returning bounded chunks, or store the export in S3 and return a signed URL.',
    question: 'Scenario: Your gRPC client throws `RESOURCE_EXHAUSTED: gRPC message exceeds maximum size 4194304` when fetching a big report. Best fix?',
    answerMarkdown: `Rather than raising the max message size to accept huge payloads into RAM, change the endpoint to a **server-streaming RPC** sending small chunks (e.g., 64–256 KB). For very large files, generate the file to S3 and return a pre-signed download URL.`,
    codeSnippet: `rpc ExportReport (ReportRequest) returns (stream ReportChunk);`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use REST at the public edge for browser/mobile friendliness, and gRPC on the hot internal hop.',
    mentalModel:
      'Expose REST/JSON externally for browsers, mobile apps, and CDN caching, and use gRPC internally between OrderService and PricingService for low latency and high throughput.',
    question: 'Scenario: You have an internal `OrderService -> PricingService` call made **20,000 times/sec** with strict latency SLAs, plus a **public mobile app API**. Which protocol do you use for each and why?',
    answerMarkdown: `Use **both—each where it fits best**:
- **Public mobile app API -> REST/JSON:** Easy for clients, works everywhere (proxies, CDNs, debugging tools), and supports standard HTTP caching and versioning.
- **Internal \`OrderService -> PricingService\` -> gRPC:** Compact binary Protobuf payloads, HTTP/2 multiplexing, generated stubs, and strict deadlines cut CPU and tail latency at 20k RPS.

Just make sure you configure **L7 load balancing** (or client-side round-robin) for gRPC so traffic spreads across all pods.`,
    codeSnippet: `Mobile App --(REST/JSON)--> API Gateway --> OrderService --(gRPC)--> PricingService`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Check `Context.current().isCancelled()` before running expensive work.',
    mentalModel:
      'Inspect gRPC Context cancellation and pass the remaining deadline timeout down to the database so slow queries abort once the caller has already timed out.',
    question: 'Scenario: A Spring Boot microservice exposes a gRPC `GetPrice` RPC where the caller passes a 300ms deadline. The DB query hangs for 5s. How do you stop wasting DB work?',
    answerMarkdown: `gRPC propagates cancellation through \`Context.current()\`. Check \`Context.current().isCancelled()\` before starting expensive steps, and set the database statement timeout based on the remaining deadline (\`Context.current().getDeadline()\`) so abandoned queries stop promptly.`,
    codeSnippet: `if (Context.current().isCancelled()) {
    return; // caller already timed out
}`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Match tool complexity to actual traffic requirements.',
    mentalModel:
      'Stick with REST. At 5 requests per minute, gRPC adds .proto tooling and debugging overhead with no meaningful benefit.',
    question: 'Scenario: Your team builds a simple internal Admin CRUD dashboard calling `SettingsService` 5 times per minute. Should you adopt gRPC?',
    answerMarkdown: `No—stick with **REST**. At low request rates, JSON parsing overhead is negligible, while gRPC adds \`.proto\` build steps and extra debugging friction without solving a real problem.`,
    codeSnippet: `// Save gRPC for latency-sensitive, high-QPS, streaming, or polyglot links`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Version the Protobuf package name (`v1` -> `v2`).',
    mentalModel:
      'Increment the Protobuf package name (orders.v1 to orders.v2) so both versions can be served side by side on the same gRPC server during client migration.',
    question: 'Scenario: How do you version a **gRPC** API when you must make a truly breaking change?',
    answerMarkdown: `Version the **package name** inside your \`.proto\` files (from \`package orders.v1;\` to \`package orders.v2;\`). Because the full RPC route includes the package name, a single gRPC server can serve both \`v1\` and \`v2\` simultaneously while consumers migrate safely.`,
    codeSnippet: `package orders.v1; // existing clients
package orders.v2; // new clients`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Server streaming sends updates continuously over one open HTTP/2 call instead of repeated HTTP requests.',
    mentalModel:
      'With gRPC server streaming, the client sends one request and receives a continuous stream of messages over a single HTTP/2 connection—eliminating wasted polling overhead and cutting update delay.',
    question: 'Scenario: A microservice uses **gRPC server streaming** for live stock prices to connected clients. How does that differ from polling over REST?',
    answerMarkdown: `With **REST polling**, the client sends a full HTTP request every second (headers, TLS/routing, empty responses when nothing changed)—wasting bandwidth and adding latency between polls.

With **gRPC server streaming**, the client sends one request and the server pushes each price tick immediately down the same open HTTP/2 stream using compact binary frames.`,
    codeSnippet: `service PriceService {
  rpc StreamPrices (PriceSubRequest) returns (stream PriceTick);
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
];
