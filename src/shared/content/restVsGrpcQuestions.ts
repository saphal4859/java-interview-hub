import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-RG-30';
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
    question: 'What is **REST**, and what is **gRPC**?',
    answerMarkdown: `### Text Letters vs Compact Binary Wire

- **🟢 REST (Representational State Transfer)**: Resource-oriented HTTP APIs using **JSON** text over **HTTP/1.1** (or HTTP/2). Universal, easy to read in browsers/Postman.
- **🔵 gRPC (Google Remote Procedure Call)**: High-performance RPC framework using **Protocol Buffers (binary)** over **HTTP/2** with strict \`.proto\` contracts and built-in **streaming**!`,
    codeSnippet: `// REST: POST /orders   {"userId":42,"sku":"LAPTOP","qty":1}   (~42 bytes text)
// gRPC: OrderService.CreateOrder(req)  -> 08 2a 12 06 ...      (~12 bytes binary!)`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Compare **REST vs gRPC** side by side across all key dimensions.',
    answerMarkdown: `### Interview-Winning Comparison Table

| Feature | 🟢 REST | 🔵 gRPC |
|---|---|---|
| **Protocol** | HTTP/1.1 (or HTTP/2) | **HTTP/2** (multiplexed!) |
| **Payload** | **JSON** (human-readable text) | **Protobuf** (tiny binary, 5–10x smaller!) |
| **Contract** | Optional (OpenAPI/Swagger) | **Strict \`.proto\`** (code-gen client & server!) |
| **Streaming** | Request/response only (SSE extra) | **Built-in** (unary, server, client, bidi!) |
| **Browser support** | Native everywhere! | Needs **gRPC-Web** proxy |
| **Best for** | **Public / external / web / mobile APIs** | **Internal service-to-service low-latency calls** |`,
    codeSnippet: `External (Browser / Mobile / Partners) -> 🟢 REST (or GraphQL)
Internal (Microservice <-> Microservice) -> 🔵 gRPC (or REST when simpler)`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Protocol Buffers (Protobuf)**, and why is it faster than JSON?',
    answerMarkdown: `### Field Numbers Instead of Repeated Field Names!

In JSON, every single record repeats strings like \`"customerEmail": "..."\`, \`"orderTotal": ...\`.
In **Protobuf**, fields are tagged with tiny **integer numbers** (\`1\`, \`2\`, \`3\`) and encoded in compact binary — making payloads **3–10x smaller** and serialization **5–10x faster** with zero reflection parsing!`,
    codeSnippet: `syntax = "proto3";

message OrderRequest {
  int64 user_id = 1;     // field tag 1 (NOT string "user_id" on the wire!)
  string sku = 2;        // field tag 2
  int32 quantity = 3;    // field tag 3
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
    question: 'What are the **4 communication modes** supported natively by gRPC?',
    answerMarkdown: `### Streaming Superpowers!

1. **Unary** (1 req → 1 res): Like normal REST (\`GetUser\`).
2. **Server Streaming** (1 req → stream of res): Live stock ticker, large export download!
3. **Client Streaming** (stream of req → 1 res): Chunked file upload, IoT sensor batch!
4. **Bidirectional Streaming** (stream ↔ stream): Real-time chat, multiplayer games, live audio!`,
    codeSnippet: `service StreamDemo {
  rpc GetOrder (IdReq) returns (OrderRes);                       // Unary
  rpc WatchPrices (SkuReq) returns (stream PriceTick);           // Server stream
  rpc UploadLogs (stream LogEntry) returns (UploadSummary);      // Client stream
  rpc Chat (stream ChatMsg) returns (stream ChatMsg);            // Bidirectional
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Foundation'],
  }),
  q({
    questionId: 'MS-RG-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which protocol feature allows gRPC to send many parallel requests simultaneously over a **SINGLE TCP connection**?',
    options: [
      { id: 'A', text: 'HTTP/1.1 Keep-Alive' },
      { id: 'B', text: 'HTTP/2 Multiplexing' },
      { id: 'C', text: 'Base64 Encoding' },
      { id: 'D', text: 'JSON Schema' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### HTTP/2 Multiplexing

Unlike HTTP/1.1 (head-of-line blocking per connection), HTTP/2 splits requests and responses into interleaved binary frames over **one persistent TCP connection**!`,
    codeSnippet: `// HTTP/1.1: 10 parallel calls -> up to 10 TCP connections
// HTTP/2:   10 parallel calls -> 1 multiplexed TCP connection!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'MCQ'],
  }),
  q({
    questionId: 'MS-RG-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does **Protobuf backward compatibility** strictly forbid changing field numbers or reusing deleted field numbers?',
    answerMarkdown: `### The Number IS the Field Identity!

Old clients know field \`2\` means \`email\`.
- ✅ Safe: **Add** a new field with a **new number** (\`string phone = 4;\`).
- ✅ Safe: **Rename** a field name (wire format only uses the number!).
- ❌ **Dangerous**: Change \`2\`'s type or reuse a deleted number — old & new clients silently corrupt data! Use **\`reserved 2;\`** when retiring a field!`,
    codeSnippet: `message User {
  int64 id = 1;
  reserved 2;               // retired old_field — NEVER reuse number 2!
  string email = 3;
  string phone = 4;         // safely added for new clients
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a **gRPC Deadline**, and why is it superior to HTTP client timeouts?',
    answerMarkdown: `### Automatic End-to-End Budget Propagation

In gRPC, when Service A sets a deadline of **2 seconds** and spends 1.2s before calling Service B, gRPC **automatically** passes **0.8s remaining** to Service B (and cancels downstream RPCs automatically when the deadline expires)!`,
    codeSnippet: `// Java gRPC client setting a strict deadline:
OrderResponse res = orderStub
    .withDeadlineAfter(2, TimeUnit.SECONDS)
    .createOrder(req);`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **gRPC error handling** differ from REST HTTP status codes?',
    answerMarkdown: `### Rich \`Status\` Codes Instead of 4xx/5xx

Every HTTP response under gRPC returns HTTP 200 at transport level, with a gRPC **\`Status.Code\`**:
- \`INVALID_ARGUMENT\` (≈ REST 400)
- \`UNAUTHENTICATED\` (≈ REST 401)
- \`PERMISSION_DENIED\` (≈ REST 403)
- \`NOT_FOUND\` (≈ REST 404)
- \`ALREADY_EXISTS\` (≈ REST 409)
- \`RESOURCE_EXHAUSTED\` (≈ REST 429)
- \`DEADLINE_EXCEEDED\` (≈ REST 504)
- \`UNAVAILABLE\` (≈ REST 503)`,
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
    question: 'Why is **load balancing gRPC** trickier than load balancing REST?',
    answerMarkdown: `### Sticky HTTP/2 Connections!

A standard L4 Load Balancer (like Kubernetes \`ClusterIP\`) distributes **TCP connections**, not individual requests. Because gRPC keeps **1 long-lived HTTP/2 TCP connection**, ALL calls go to **one single pod** even if you scale to 20 pods!

**Solutions:**
1. **L7 Proxy** (Envoy / Istio / Linkerd / ALB with gRPC).
2. **Client-Side Load Balancing** with a K8s **Headless Service** (\`clusterIP: None\`).`,
    codeSnippet: `// Always use L7 Envoy/Istio OR client-side round-robin for gRPC in K8s!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why can\'t a browser call a native gRPC server directly?',
    answerMarkdown: `### Browsers Hide Low-Level HTTP/2 Frames

Standard browser \`fetch()\` / \`XMLHttpRequest\` APIs don't expose raw HTTP/2 framing/trailers needed by native gRPC. You must use **gRPC-Web** (with an Envoy proxy translating HTTP/1.1 → HTTP/2 gRPC) — or expose **REST** at the public API Gateway!`,
    codeSnippet: `Browser --(REST/JSON)--> [API Gateway] --(gRPC/Protobuf)--> [Internal Services]`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **gRPC code generation** help polyglot microservices teams?',
    answerMarkdown: `### One \`.proto\` File -> 10 Languages!

Define \`order.proto\` once, then run \`protoc\` to auto-generate strongly typed **Java**, **Go**, **Python**, **TypeScript**, and **C#** clients and servers — zero mismatched field names or hand-written DTO bugs!`,
    codeSnippet: `order.proto
  ├── Java Spring Boot server stub
  ├── Go client stub
  └── Python ML client stub`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **REST Caching** (HTTP `ETag`, `Cache-Control`, CDN) — a big advantage REST has over gRPC?',
    answerMarkdown: `### Built-In Web Caching

REST \`GET\` responses are effortlessly cached by **browsers, CDNs (Cloudflare/CloudFront), and reverse proxies** using \`Cache-Control\` and \`ETag\`. gRPC uses \`POST\` under the hood, so HTTP CDNs don't cache gRPC calls!`,
    codeSnippet: `// Public catalog APIs -> REST wins big thanks to CDN/browser caching!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you inspect and debug gRPC endpoints manually (since Postman/curl aren\'t as plain-text as JSON)?',
    answerMarkdown: `### \`grpcurl\` & Postman gRPC Mode

Enable **gRPC Server Reflection** (in dev/staging) and use **\`grpcurl\`**, **Postman (gRPC tab)**, or **BloomRPC/Evans** to browse and invoke RPCs with JSON converted automatically to Protobuf!`,
    codeSnippet: `grpcurl -plaintext -d '{"user_id": 42}' localhost:9090 OrderService/GetOrders`,
    codeLang: 'bash',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **gRPC Interceptor** (equivalent of Spring MVC Filter / Interceptor)?',
    answerMarkdown: `### Cross-Cutting Logic for RPCs

Use \`ServerInterceptor\` and \`ClientInterceptor\` for JWT auth checks, structured logging, metrics, and propagating OpenTelemetry \`traceId\` metadata headers on every RPC!`,
    codeSnippet: `// Metadata header equivalent of HTTP Authorization header:
Metadata.Key<String> AUTH = Metadata.Key.of("authorization", Metadata.ASCII_STRING_MARSHALLER);`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **gRPC-Gateway / Transcoding** let you write a service once and expose BOTH gRPC AND REST?',
    answerMarkdown: `### Best of Both Worlds

By annotating your \`.proto\` RPCs with \`google.api.http\` rules (e.g., \`get: "/v1/orders/{id}"\`), **Envoy JSON Transcoder** (or gRPC-Gateway) exposes REST/JSON publicly while routing binary gRPC internally!`,
    codeSnippet: `// Public clients hit GET /v1/orders/42 (JSON)
// Envoy transcodes automatically -> OrderService.GetOrder(id=42) (gRPC)!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When is **REST** actually the better choice even for **internal** microservice-to-microservice calls?',
    answerMarkdown: `### Don't Over-Engineer Simple Low-QPS Paths!

Use **REST** internally when:
- Traffic is low/moderate (e.g., < 500 req/s) where JSON latency (~1ms extra) doesn't matter.
- Team is small and already fast with Spring REST/OpenAPI.
- Easy human debugging (\`curl\`, browser, API logs) is more valuable than shaving 2ms.`,
    codeSnippet: `// Switch to gRPC when: high QPS, large/frequent internal payloads, strict polyglot contracts, or streaming!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Keepalive** in gRPC, and why is it important behind cloud load balancers?',
    answerMarkdown: `### Preventing Silent Idle Connection Drops

AWS NLBs / firewalls quietly close idle TCP connections after ~60–350 seconds! Configuring gRPC **HTTP/2 keepalive pings** keeps healthy long-lived connections alive and detects dead peers quickly.`,
    codeSnippet: `ManagedChannel channel = ManagedChannelBuilder.forTarget("inventory-service:9090")
    .keepAliveTime(30, TimeUnit.SECONDS)
    .keepAliveTimeout(10, TimeUnit.SECONDS)
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the default **maximum message size** in gRPC, and how do you handle large files?',
    answerMarkdown: `### 4 MB Default Limit

gRPC defaults to **4 MB max message size** to protect RAM. For large files (videos/CSVs), either **stream in 64KB chunks** using client/server streaming — or upload to **S3** and pass the S3 URL!`,
    codeSnippet: `// Never bump maxInboundMessageSize to 500MB — use streaming chunks or S3 URLs!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does gRPC replace **Kafka / RabbitMQ**?',
    answerMarkdown: `### NO! Different Jobs!

- **gRPC**: **Synchronous** direct service-to-service call (both services must be UP right now!).
- **Kafka / RabbitMQ**: **Asynchronous** durable event/message broker (decouples producer & consumer in time, buffers spikes, replays events!).`,
    codeSnippet: `// gRPC = fast phone call | Kafka = durable voicemail/newspaper feed!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC'],
  }),
  q({
    questionId: 'MS-RG-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which API style is the **best default** for a **public third-party developer API** consumed by web browsers and partners?',
    options: [
      { id: 'A', text: 'Native gRPC over raw HTTP/2' },
      { id: 'B', text: 'REST with JSON and OpenAPI documentation' },
      { id: 'C', text: 'Java RMI serialization' },
      { id: 'D', text: 'Direct PostgreSQL wire access' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### REST for Public APIs

Every browser, language, HTTP library, CDN, and developer knows REST + JSON + OpenAPI effortlessly! Reserve gRPC for high-performance internal traffic.`,
    codeSnippet: `// Public -> REST/JSON | Internal high-throughput -> gRPC/Protobuf`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'MCQ'],
  }),
  q({
    questionId: 'MS-RG-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You replaced REST with gRPC for `OrderService -> PricingService` on Kubernetes, scaled `PricingService` to 10 pods, and **CPU hits 100% on Pod #1 while Pods #2–#10 sit at 2%!** Why?',
    answerMarkdown: `### L4 Load Balancing on HTTP/2 Persistent Connection

K8s \`ClusterIP\` balanced only when the TCP connection opened — pinning **all** multiplexed RPCs to Pod #1!

### Fix
Switch to a **Headless Service (\`clusterIP: None\`)** + gRPC \`round_robin\` policy (or deploy an **L7 proxy like Envoy/Linkerd/Istio**).`,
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
    question: 'Scenario: A developer retired `string middle_name = 3;` in `user.proto` and reused tag `3` for `int32 age = 3;`. Older deployed services suddenly crash or deserialize garbage! How do you fix and prevent this?',
    answerMarkdown: `### Never Reuse Field Tag Numbers!

Revert tag \`3\`, mark it **\`reserved 3;\`**, and assign a **brand-new tag** (e.g., \`int32 age = 8;\`)! Add **\`buf breaking\`** in CI to block breaking \`.proto\` changes automatically!`,
    codeSnippet: `message User {
  int64 id = 1;
  reserved 3;
  int32 age = 8; // brand new tag!
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A React frontend team asks to call your internal gRPC `RecommendationService` directly from the browser. What do you do?',
    answerMarkdown: `### Don't Expose Native gRPC to Browsers

Keep the frontend talking **REST/JSON** to your **API Gateway / BFF**, and let the BFF call \`RecommendationService\` over **gRPC** internally (or put Envoy gRPC-Web only if truly needed).`,
    codeSnippet: `React --(REST)--> API Gateway/BFF --(gRPC)--> RecommendationService`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Java microservice sends a **5 MB JSON array** of coordinates to a Python ML service 200 times/sec — saturating bandwidth & CPU on JSON parsing. What switch solves this?',
    answerMarkdown: `### Switch to gRPC + Protobuf (or Streaming)!

Protobuf binary shrinks the payload by **5–8x**, cuts CPU parsing overhead dramatically, and provides **strict auto-generated Java + Python stubs**!`,
    codeSnippet: `// Polyglot Java <-> Python high-frequency numeric payloads = prime gRPC use case!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your gRPC client throws `RESOURCE_EXHAUSTED: gRPC message exceeds maximum size 4194304` when fetching a big report. Best fix?',
    answerMarkdown: `### Stream Chunks Instead of Raising the Limit Blindly

Convert the unary RPC into a **server-streaming RPC** returning rows in 64KB–256KB batches (or return a **pre-signed S3 URL** for giant files!).`,
    codeSnippet: `rpc ExportReport (ReportRequest) returns (stream ReportChunk);`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You deployed a gRPC service behind an enterprise firewall, and connections work for 2 minutes then randomly fail with `UNAVAILABLE`. Why?',
    answerMarkdown: `### Idle TCP Timeout

The firewall closed the idle HTTP/2 TCP connection! Enable gRPC **keepalive pings** (e.g., every 30s) so the connection stays fresh.`,
    codeSnippet: `// Server & client HTTP/2 keepalive pings prevent silent firewall drops!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring Boot microservice exposes a gRPC `GetPrice` RPC where the caller passes a 300ms deadline. The DB query hangs for 5s. How do you stop wasting DB work?',
    answerMarkdown: `### Check \`Context.current().isCancelled()\`

gRPC propagates cancellation automatically! Check \`Context.current().isCancelled()\` before starting expensive steps and pass the remaining deadline timeout to downstream DB/HTTP calls!`,
    codeSnippet: `if (Context.current().isCancelled()) {
    return; // caller already timed out — abort wasted work!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your team builds a simple internal Admin CRUD dashboard calling `SettingsService` 5 times per minute. Should you adopt gRPC?',
    answerMarkdown: `### NO — Stick With REST!

At 5 req/min, gRPC adds \`.proto\` build tooling and debugging friction with **zero meaningful performance gain**. Use the simplest tool that meets the NFRs!`,
    codeSnippet: `// Pragmatic architecture: REST for low-QPS CRUD, gRPC where latency/scale/streaming matter!`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How do you version a **gRPC** API when you must make a truly breaking change?',
    answerMarkdown: `### Package Versioning!

Version the Protobuf **package name** (\`package orders.v1;\` -> \`package orders.v2;\`) so both v1 and v2 services can live side by side on the **same gRPC server** during migration!`,
    codeSnippet: `package orders.v1;  // old clients keep working
package orders.v2;  // new clients migrate cleanly`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
  q({
    questionId: 'MS-RG-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: In Protobuf 3, you can\'t tell whether an `int32 discount = 5;` was **not sent** or **explicitly set to `0`**. How do you fix it?',
    answerMarkdown: `### Use \`optional\` Keyword (Proto3 Presence)!

Mark the field **\`optional int32 discount = 5;\`** so Protobuf generates a \`hasDiscount()\` boolean method distinguishing *unset* from *explicitly zero*!`,
    codeSnippet: `message PriceQuote {
  optional int32 discount = 5; // generates req.hasDiscount() in Java!
}`,
    codeLang: 'text',
    tags: ['Microservices', 'REST', 'gRPC', 'Scenario'],
  }),
];
