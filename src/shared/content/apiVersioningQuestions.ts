import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-VER-30';
const CONCEPT = 'microservices.architecture-and-communication.api-versioning';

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
    tags: ['Microservices', 'API Versioning'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const API_VERSIONING_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-VER-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is **API Versioning** critical in microservices (especially with mobile apps & partners)?',
    answerMarkdown: `### You Can't Force Every Client to Update Tonight!

In a monolith with a web app, you deploy backend + frontend together.
In microservices, **old iOS/Android app versions stay on users' phones for months or YEARS**! Partner integrations update even slower!

Versioning lets you evolve APIs cleanly **without breaking existing clients**.`,
    codeSnippet: `v1 clients (old mobile app)  --> GET /api/v1/orders  (still works!)
v2 clients (new mobile app)  --> GET /api/v2/orders  (new schema!)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Foundation'],
  }),
  q({
    questionId: 'MS-VER-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the **4 main REST API Versioning strategies**?',
    answerMarkdown: `### Know All 4 With Pros & Cons!

| Strategy | Example | Pros | Cons |
|---|---|---|---|
| **1. URI Path** (most popular!) | \`/api/v1/orders\` | Crystal clear, browser/cache friendly | URL changes between versions |
| **2. Header** | \`X-API-Version: 2\` | Clean URLs | Harder to test in browser |
| **3. Query Param** | \`/orders?version=2\` | Easy to test | Pollutes query strings / caching quirks |
| **4. Media Type (Accept)** | \`Accept: application/vnd.shop.v2+json\` | Purest REST (content negotiation) | Most verbose / confusing for juniors |`,
    codeSnippet: `@GetMapping("/api/v1/orders/{id}")
public OrderV1Dto getV1(@PathVariable Long id) { ... }

@GetMapping("/api/v2/orders/{id}")
public OrderV2Dto getV2(@PathVariable Long id) { ... }`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning', 'Foundation'],
  }),
  q({
    questionId: 'MS-VER-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Breaking Change** vs a **Non-Breaking (Backward-Compatible) Change**?',
    answerMarkdown: `### When Do You ACTUALLY Need a New Version (\`v2\`)?

- **🟢 Non-Breaking (NO new version needed!)**:
  - Adding a **new optional** field to response JSON.
  - Adding a **new optional** query parameter.
  - Adding a brand-new endpoint.
- **🔴 Breaking (MUST version or use Expand & Contract!)**:
  - Removing or **renaming** a field.
  - Changing a field's **type** (\`int\` → \`string\`, object → array).
  - Making an optional request field **required**.
  - Changing HTTP status codes or error semantics.`,
    codeSnippet: `// ✅ Non-breaking: add optional "nickname" field
// ❌ Breaking:     rename "name" -> "fullName" or change price from number -> string!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Foundation'],
  }),
  q({
    questionId: 'MS-VER-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Semantic Versioning (SemVer)** (`MAJOR.MINOR.PATCH`)?',
    answerMarkdown: `### Communicating Change Impact at a Glance

- **MAJOR (\`v1\` → \`v2\`)**: Breaking changes!
- **MINOR (\`1.1\` → \`1.2\`)**: New backward-compatible features.
- **PATCH (\`1.2.1\` → \`1.2.2\`)**: Bug fixes only.

In REST URLs, expose **only the MAJOR version** (\`/v1/\`, \`/v2/\`) — never \`/v1.4.2/\`!`,
    codeSnippet: `// GOOD: /api/v1/users, /api/v2/users
// BAD:  /api/v1.3.7/users (forces clients to update URLs for minor fixes!)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Foundation'],
  }),
  q({
    questionId: 'MS-VER-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which of the following is a **non-breaking** change to a REST API response?',
    options: [
      { id: 'A', text: 'Renaming field userName to fullName' },
      { id: 'B', text: 'Changing totalAmount from number to object' },
      { id: 'C', text: 'Adding a new optional field loyaltyPoints' },
      { id: 'D', text: 'Removing the status field' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Additive Changes Are Safe!

Adding a new optional field preserves compatibility for all Tolerant Reader clients! Removing, renaming, or changing types breaks existing parsers.`,
    codeSnippet: `// Best API design: prefer additive evolution so you rarely even need v2!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'MCQ'],
  }),
  q({
    questionId: 'MS-VER-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Expand-and-Contract** pattern for evolving APIs without bumping to `v2`?',
    answerMarkdown: `### Zero-Breakage 3-Step Migration

1. **Expand**: Add the new field **alongside** the old field (keep populating both!).
2. **Migrate**: Update all consumers gradually to read the new field; monitor usage metrics.
3. **Contract**: Once old-field usage hits **0%**, safely remove it!`,
    codeSnippet: `// Phase 1 (Expand): return BOTH old and new fields
{ "id": 1, "phone": "999", "mobileNumber": "999" }`,
    codeLang: 'json',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you **properly deprecate** an old API version (`Deprecation` & `Sunset` HTTP headers)?',
    answerMarkdown: `### Communicate Clearly Before Shutting Down!

1. Add standard RFC **\`Deprecation: true\`** and **\`Sunset: Wed, 30 Jun 2027 00:00:00 GMT\`** HTTP headers on every \`v1\` response!
2. Log which \`clientId\` / API key is still calling \`v1\`.
3. Email partners ahead of sunset date — then safely retire \`v1\`!`,
    codeSnippet: `return ResponseEntity.ok()
    .header("Deprecation", "true")
    .header("Sunset", "Wed, 30 Jun 2027 00:00:00 GMT")
    .header("Link", "</api/v2/orders>; rel=\\"successor-version\\"")
    .body(v1Dto);`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you avoid **duplicating business logic** between `v1` and `v2` controllers?',
    answerMarkdown: `### Single Core Service, Thin Versioned Adapters!

Never copy-paste \`OrderServiceV2\`! Keep **one** canonical internal domain service, and let \`OrderControllerV1\` / \`OrderControllerV2\` simply **map DTOs** between old/new shapes and the shared service!`,
    codeSnippet: `OrderControllerV1 --(map)--> [Shared OrderService] <--(map)-- OrderControllerV2`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Stripe** handle API versioning (date-based versioning)?',
    answerMarkdown: `### Famous Industry Gold Standard!

Stripe pins each customer's account to a **date version** (e.g., \`Stripe-Version: 2026-10-15\`) and runs **transformation layers** on top of the latest internal API! That lets Stripe evolve constantly while older integrations keep working for **years**!`,
    codeSnippet: `GET /v1/charges
Stripe-Version: 2026-10-15`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you version **Spring MVC** endpoints using `headers` or `produces` (media type)?',
    answerMarkdown: `### Spring Built-In Mapping Conditions`,
    codeSnippet: `// Header versioning:
@GetMapping(value = "/orders", headers = "X-API-Version=1")
public List<OrderV1> getV1() { ... }

@GetMapping(value = "/orders", headers = "X-API-Version=2")
public List<OrderV2> getV2() { ... }

// Media-type versioning:
@GetMapping(value = "/orders", produces = "application/vnd.shop.v2+json")
public List<OrderV2> getMediaV2() { ... }`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you **automate breaking-change detection** in CI?',
    answerMarkdown: `### Catch Breaking Changes on Every PR!

- **REST (OpenAPI)**: Run **\`oasdiff breaking old-spec.yaml new-spec.yaml\`** in GitHub Actions!
- **gRPC (Protobuf)**: Run **\`buf breaking\`**!
- **Kafka (Avro/JSON)**: Enforce **Confluent Schema Registry** \`BACKWARD\` compatibility!`,
    codeSnippet: `oasdiff breaking openapi-main.yaml openapi-pr.yaml --fail-on ERR`,
    codeLang: 'bash',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How many active API versions should a team support simultaneously?',
    answerMarkdown: `### Usually **N and N-1** (Max 2–3)!

Supporting \`v1, v2, v3, v4, v5\` drains engineering velocity and multiplies security patching! Publish a clear **deprecation window** (e.g., 6–12 months) and sunset old versions strictly.`,
    codeSnippet: `// Standard policy: support latest (v2) + previous (v1) only!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **API Gateway** simplify routing across versioned microservices?',
    answerMarkdown: `### Route \`/v1\` and \`/v2\` Cleanly at the Edge!

You can run \`order-service-v1\` and \`order-service-v2\` as completely separate deployments (if major rewrite) and let the Gateway route each path seamlessly!`,
    codeSnippet: `routes:
  - id: orders-v1
    uri: lb://order-service-v1
    predicates: [Path=/api/v1/orders/**]
  - id: orders-v2
    uri: lb://order-service-v2
    predicates: [Path=/api/v2/orders/**]`,
    codeLang: 'yaml',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **GraphQL** avoid traditional `v1`/`v2` versioning?',
    answerMarkdown: `### Field-Level \`@deprecated\` Evolution!

Clients query only the fields they ask for, so you add new fields freely and mark old ones \`@deprecated(reason: "Use fullName")\` — tracking which clients still request the deprecated field!`,
    codeSnippet: `type User {
  name: String @deprecated(reason: "Use fullName instead")
  fullName: String!
}`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **caching catch** with Header-based versioning vs URI path versioning?',
    answerMarkdown: `### CDN Cache Keys!

- **URI Path (\`/v1/items\`, \`/v2/items\`)**: CDNs cache each version automatically as distinct URLs!
- **Header (\`X-API-Version: 2\`)**: CDNs might serve **v1 cached JSON to v2 clients** unless you explicitly set **\`Vary: X-API-Version\`**!`,
    codeSnippet: `Vary: X-API-Version   # mandatory if using header versioning behind a CDN!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why should you **also** handle versioning for **database schemas** (Flyway/Liquibase) alongside API versioning?',
    answerMarkdown: `### Rolling Zero-Downtime Deploys!

During a rolling update, **old pod (v1)** and **new pod (v2)** share the same database simultaneously! Always apply **Expand-and-Contract DB migrations** (add nullable column -> deploy code -> backfill -> remove old column in a later release)!`,
    codeSnippet: `// NEVER drop or rename a DB column in the same deploy that stops using it!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **best** versioning strategy for **internal** microservice-to-microservice APIs?',
    answerMarkdown: `### Backward Compatibility First + URI/Package Only When Breaking!

Prefer additive evolution + **Pact contract tests**! When a breaking change is truly unavoidable, version the URI (\`/v2/...\`) or Protobuf package (\`orders.v2\`).`,
    codeSnippet: `// Best version is the one you didn't have to bump because you designed additively!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle **OpenAPI / Swagger UI** documentation for multiple API versions?',
    answerMarkdown: `### Grouped OpenAPI Specs

In \`springdoc-openapi\`, define separate **\`GroupedOpenApi\`** beans for \`v1\` and \`v2\` so developers pick their version cleanly from a dropdown in Swagger UI!`,
    codeSnippet: `@Bean
GroupedOpenApi v1Api() {
    return GroupedOpenApi.builder().group("v1").pathsToMatch("/api/v1/**").build();
}
@Bean
GroupedOpenApi v2Api() {
    return GroupedOpenApi.builder().group("v2").pathsToMatch("/api/v2/**").build();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Enum Evolution Trap** in versioned REST APIs?',
    answerMarkdown: `### Adding a New Enum Value Can Break Strict Clients!

If \`OrderStatus\` adds \`PARTIALLY_REFUNDED\`, strict Java/Swift/TypeScript clients with exhaustive deserialization may **crash**! Document enums as extensible and tell consumers to handle unknown values gracefully (\`@JsonEnumDefaultValue\`).`,
    codeSnippet: `enum OrderStatus {
    PENDING, PAID, SHIPPED,
    @JsonEnumDefaultValue UNKNOWN // prevents crash on future enum values!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which HTTP header informs API clients of the **date** when a deprecated API version will be shut down?',
    options: [
      { id: 'A', text: 'Cache-Control' },
      { id: 'B', text: 'Sunset' },
      { id: 'C', text: 'ETag' },
      { id: 'D', text: 'Content-Encoding' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### \`Sunset\` Header (RFC 8594)

Pairs with \`Deprecation: true\` and a \`Link\` header pointing to the successor version!`,
    codeSnippet: `Sunset: Wed, 30 Jun 2027 00:00:00 GMT`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'MCQ'],
  }),
  q({
    questionId: 'MS-VER-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You use header versioning (`X-API-Version: 2`) behind Cloudflare CDN, and suddenly **v2 users receive v1 JSON**! Why?',
    answerMarkdown: `### Missing \`Vary\` Header!

The CDN keyed the cache purely by URL (\`/api/orders\`), ignoring \`X-API-Version\`! Add **\`Vary: X-API-Version\`** — or switch to URI path versioning (\`/api/v2/orders\`)!`,
    codeSnippet: `Vary: X-API-Version`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer renames `customer_id` to `userId` in `POST /api/v1/orders` and deploys to prod — 40% of iOS users fail checkout immediately! Fix?',
    answerMarkdown: `### Immediate Rollback + Expand & Contract!

1. Roll back immediately!
2. Re-deploy accepting **both** \`customer_id\` and \`userId\` (or launch \`/api/v2/orders\`).
3. Add **\`oasdiff breaking\`** in CI so breaking changes can never merge into \`main\`!`,
    codeSnippet: `// Support old + new field together during mobile app adoption window!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your team wants to retire `/api/v1/payments`, but you don\'t know if **any** enterprise partners still call it. How do you find out safely?',
    answerMarkdown: `### Instrument Per-Version & Per-Client Metrics + Brownout!

1. Emit metric \`http_requests_total{version="v1", clientId="..."}\` to track remaining callers.
2. Add \`Deprecation\` & \`Sunset\` headers + reach out directly to top remaining callers.
3. Optional controlled **brownout** (short scheduled 410 window) before final removal!`,
    codeSnippet: `// Never shut off an API blindly — measure real caller traffic by API key first!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A team copy-pasted the entire `OrderService` into `OrderServiceV2` when creating `/api/v2/orders`, and now every bug fix has to be written twice! Refactor?',
    answerMarkdown: `### Single Service + Versioned DTO Mappers!

Consolidate all business rules into one canonical \`OrderService\`, and keep \`v1\` / \`v2\` strictly as thin controller/DTO translation layers!`,
    codeSnippet: `// ControllerV1 (adapter) -> OrderService (single source of truth) <- ControllerV2 (adapter)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A mobile app shipped 8 months ago crashes after you added a **new order status enum `AWAITING_PICKUP`**. How do you prevent this on future releases?',
    answerMarkdown: `### Default Enum Fallback + Versioned Capabilities!

Keep an \`UNKNOWN\` fallback in mobile/Java enums, and only return new workflow states to clients sending a supporting API version / header!`,
    codeSnippet: `// For old v1 clients, map AWAITING_PICKUP -> PROCESSING; v2 gets AWAITING_PICKUP!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to deploy a DB column rename (`zip` -> `postal_code`) with **zero downtime** during a Kubernetes rolling deploy. Walk through the exact releases.',
    answerMarkdown: `### Expand-and-Contract (3 Small Deploys)!

1. **Deploy 1 (Expand)**: Flyway adds nullable \`postal_code\`; app writes **both** \`zip\` and \`postal_code\`, reads \`postal_code ?? zip\`.
2. **Backfill**: Copy historical \`zip\` values into \`postal_code\`.
3. **Deploy 2**: Switch app to read/write **only** \`postal_code\`.
4. **Deploy 3 (Contract)**: Drop column \`zip\`!`,
    codeSnippet: `// 1. Add column -> 2. Dual-write & backfill -> 3. Switch reads -> 4. Drop old column!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Should you use **one** global version number for all microservices (e.g., bump all 20 APIs to `v2` at once)?',
    answerMarkdown: `### NO — Version Each Service/Resource Independently!

Bumping all 20 services together creates artificial coupling! \`OrderService\` can be on **\`v3\`** while \`UserService\` stays comfortably on **\`v1\`**!`,
    codeSnippet: `/api/v3/orders  |  /api/v1/users  |  /api/v2/payments`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring Boot microservice serves `/api/v1/users` with `String address` and `/api/v2/users` with `{ street, city, zip }`. How do you handle `POST /api/v1/users` cleanly?',
    answerMarkdown: `### Map at the Controller Boundary!

Parse \`UserV1Request\`, convert into the canonical internal \`CreateUserCommand\` (with best-effort mapping or default), execute \`userService.create(cmd)\`, and map back to \`UserV1Response\`!`,
    codeSnippet: `// Keep domain model clean (v2 shape); adapt v1 requests/responses at the edge!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An external partner ignores your `Sunset` email and breaks on cutover day. What status code should retired `/api/v1/**` return?',
    answerMarkdown: `### Return \`410 Gone\` With a Helpful Message!

Instead of a confusing \`404 Not Found\`, return **\`410 Gone\`** with a clear JSON message + link to the \`v2\` migration guide!`,
    codeSnippet: `HTTP/1.1 410 Gone
{ "error": "API v1 was retired on 2027-06-30. Migrate to /api/v2/orders." }`,
    codeLang: 'json',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How do you test that a `v2` API release didn\'t accidentally alter `v1` JSON responses?',
    answerMarkdown: `### Snapshot / Contract Tests Per Version!

Keep dedicated automated integration/contract tests for **both** \`/api/v1/**\` and \`/api/v2/**\` asserting exact JSON field names and types — failing CI immediately on any accidental drift!`,
    codeSnippet: `// v1 contract test protects existing mobile apps on every single commit!`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
];
