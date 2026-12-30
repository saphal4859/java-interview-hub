import type { Question } from '../types.js';

const TS = '2026-12-30T13:15:00.000Z';
const BATCH = 'MS-VER-30-V3';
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
    codeLang: 'text',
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
    hint: 'You cannot force old mobile apps or partner integrations to upgrade simultaneously.',
    mentalModel:
      'API versioning lets you evolve contracts safely while older clients—like mobile apps users have not updated—keep working on the previous version.',
    question: 'Why is **API Versioning** critical in microservices (especially with mobile apps & partners)?',
    answerMarkdown: `With a web frontend you deploy backend and frontend together, so breaking changes are easy to coordinate. With microservices, external partners and older iOS/Android builds stay in the wild for months or years.

Versioning isolates breaking changes behind a new contract so old clients keep working while you move new traffic forward on your own schedule.`,
    codeSnippet: `v1 clients (older mobile app) -> GET /api/v1/orders  (existing schema)
v2 clients (latest app)       -> GET /api/v2/orders  (updated schema)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Foundation'],
  }),
  q({
    questionId: 'MS-VER-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Think URI path, custom header, query parameter, and Accept media type.',
    mentalModel:
      'URI path versioning is the most practical default because it is explicit, easy to route, and CDN-cache friendly; headers and media types keep URLs clean at the cost of extra routing/caching setup.',
    question: 'What are the **4 main REST API Versioning strategies**?',
    answerMarkdown: `The four common approaches trade off explicitness, REST purity, and caching simplicity:

| Strategy | Example | Trade-off |
|---|---|---|
| **URI path** | \`/api/v1/orders\` | Easiest to read, route, and cache; URL changes per major version |
| **Header** | \`X-API-Version: 2\` | Clean URLs; needs \`Vary\` header for CDNs and harder to test in a browser |
| **Query param** | \`/orders?version=2\` | Easy to pass; mixes version metadata with filter params |
| **Media type** | \`Accept: application/vnd.shop.v2+json\` | Closest to REST content negotiation; verbose and less intuitive |

Most teams default to URI path versioning for public APIs unless they have a strong reason to keep URLs fixed.`,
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
    hint: 'Adding optional things is safe; removing, renaming, or tightening rules breaks callers.',
    mentalModel:
      'A change is breaking whenever an existing client that worked yesterday would fail to parse the response or have its valid request rejected today.',
    question: 'What is a **Breaking Change** vs a **Non-Breaking (Backward-Compatible) Change**?',
    answerMarkdown: `You only need a new major version (or a phased migration) when a change breaks existing callers:
- **Non-breaking (safe without bumping version):** Adding an optional response field, adding an optional query parameter, or introducing a brand-new endpoint.
- **Breaking (requires versioning or expand-and-contract):** Removing or renaming a field, changing a field's type (e.g., \`int\` to \`string\`), making an optional request field required, or changing status code/error semantics.

Well-behaved consumers ignore unknown JSON fields (the tolerant reader pattern), which makes additive changes painless.`,
    codeSnippet: `// Non-breaking: add optional "nickname" field to response
// Breaking:     rename "name" -> "fullName" or change price number -> object`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Foundation'],
  }),
  q({
    questionId: 'MS-VER-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Expose only MAJOR in the URL; MINOR and PATCH stay invisible to callers.',
    mentalModel:
      'Semantic Versioning uses MAJOR.MINOR.PATCH to signal impact—for REST URLs, only expose the MAJOR version because minor and patch updates should never break clients.',
    question: 'What is **Semantic Versioning (SemVer)** (`MAJOR.MINOR.PATCH`)?',
    answerMarkdown: `SemVer communicates the impact of a release with three numbers:
- **MAJOR (\`1\` -> \`2\`):** Breaking contract changes.
- **MINOR (\`1.1\` -> \`1.2\`):** New backward-compatible features.
- **PATCH (\`1.2.1\` -> \`1.2.2\`):** Backward-compatible bug fixes.

In REST endpoints, put **only the major version** in the path (\`/api/v1/orders\`). Including minor or patch numbers forces clients to update URLs for harmless releases. You can still publish the full SemVer inside your OpenAPI spec.`,
    codeSnippet: `// Good: /api/v1/orders, /api/v2/orders
// Avoid: /api/v1.3.7/orders`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Foundation'],
  }),
  q({
    questionId: 'MS-VER-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Look for the additive change that leaves existing fields untouched.',
    mentalModel:
      'Additive, optional fields are backward-compatible because existing clients keep reading the fields they already expect.',
    question: 'Which of the following is a **non-breaking** change to a REST API response?',
    options: [
      { id: 'A', text: 'Renaming field userName to fullName' },
      { id: 'B', text: 'Changing totalAmount from number to object' },
      { id: 'C', text: 'Adding a new optional field loyaltyPoints' },
      { id: 'D', text: 'Removing the status field' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `Adding a new optional field (**C**) is backward-compatible because existing clients continue reading the fields they already know and ignore the new one.

Renaming (**A**), changing a type (**B**), or removing a field (**D**) immediately breaks clients expecting the old shape.`,
    codeSnippet: `// Prefer additive evolution to avoid unnecessary v2 bumps`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'MCQ'],
  }),
  q({
    questionId: 'MS-VER-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Add the new shape beside the old one, migrate callers, then drop the old shape.',
    mentalModel:
      'Expand-and-contract lets you make breaking-style changes with zero downtime by running both old and new fields side by side until old usage drops to zero.',
    question: 'What is the **Expand-and-Contract** pattern for evolving APIs without bumping to `v2`?',
    answerMarkdown: `Instead of creating a whole new API version for a single renamed field, migrate in three safe steps:
1. **Expand:** Add the new field alongside the old one and populate both in responses (accept either in requests).
2. **Migrate:** Move consumers to the new field gradually and track metrics on old-field usage.
3. **Contract:** Once metrics confirm zero callers rely on the old field, remove it.

It keeps one clean API version while protecting every client during the transition.`,
    codeSnippet: `// Expand phase: return both old and new fields
{ "id": 1, "phone": "555-0100", "mobileNumber": "555-0100" }`,
    codeLang: 'json',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use standard RFC response headers plus per-client traffic metrics.',
    mentalModel:
      'Good deprecation combines standard Deprecation, Sunset, and Link headers with active outreach based on metrics showing which clients still hit the old version.',
    question: 'How do you **properly deprecate** an old API version (`Deprecation` & `Sunset` HTTP headers)?',
    answerMarkdown: `Give clients clear machine-readable notice well before shutting an endpoint down:
1. Return \`Deprecation: true\`, a \`Sunset\` HTTP date (RFC 8594), and a \`Link\` header pointing to the successor version.
2. Track requests by \`clientId\` or API key so you know who is still on \`v1\`.
3. Notify remaining callers ahead of the sunset date, then retire \`v1\` once traffic drops to zero or the window expires.`,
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
    hint: 'Keep one domain service and make versioned controllers thin DTO adapters.',
    mentalModel:
      'Never duplicate business logic per API version—keep a single core service and treat v1 and v2 controllers as thin translation layers mapping DTOs.',
    question: 'How do you avoid **duplicating business logic** between `v1` and `v2` controllers?',
    answerMarkdown: `Copying \`OrderService\` into \`OrderServiceV2\` means every bug fix and rule change has to be maintained twice, which quickly drifts out of sync.

Instead, keep one canonical \`OrderService\` (usually modeled after the latest version) and let \`OrderControllerV1\` and \`OrderControllerV2\` only convert incoming/outgoing DTOs at the boundary.`,
    codeSnippet: `OrderControllerV1 --(V1 mapper)--> OrderService <--(V2 mapper)-- OrderControllerV2`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Most teams default to URI path versioning for clarity, routing, and CDN caching.',
    mentalModel:
      'I default to URI path versioning (/api/v1/...) for public APIs because it is explicit, easy to route at the gateway, CDN-cache friendly, and simple to debug; I use headers or Accept types only when URLs must remain strictly unchanged.',
    question: 'Which **REST API versioning strategy** do you prefer in production and why?',
    answerMarkdown: `For most public and mobile APIs, **URI path versioning (\`/api/v1/orders\`)** is the most practical default:
- Instantly visible in browser bars, logs, Swagger docs, and API Gateway routes.
- Works naturally with CDNs and HTTP caches without extra \`Vary\` headers.
- Easy to run \`v1\` and \`v2\` either in one service or as separate deployments.

Use **header versioning** (\`X-API-Version\`) or **media-type negotiation** only when strict REST URL permanence matters more than simplicity.`,
    codeSnippet: `// Default choice:
GET /api/v1/orders/{id}
GET /api/v2/orders/{id}`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Foundation'],
  }),
  q({
    questionId: 'MS-VER-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use the headers or produces attribute directly on @GetMapping.',
    mentalModel:
      'Spring MVC lets you route the same URL to different controller methods using the headers or produces conditions on mapping annotations.',
    question: 'How do you version **Spring MVC** endpoints using `headers` or `produces` (media type)?',
    answerMarkdown: `Spring MVC supports request-matching conditions right on \`@GetMapping\`/\`@RequestMapping\`, so the same URL path can dispatch to different handlers based on a header or \`Accept\` media type.

Make sure you also return a \`Vary\` header (for header/media-type versioning) so shared caches and CDNs do not mix responses across versions.`,
    codeSnippet: `@GetMapping(value = "/orders", headers = "X-API-Version=1")
public List<OrderV1> getV1() { ... }

@GetMapping(value = "/orders", headers = "X-API-Version=2")
public List<OrderV2> getV2() { ... }

@GetMapping(value = "/orders", produces = "application/vnd.shop.v2+json")
public List<OrderV2> getMediaV2() { ... }`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Diff the contract spec against main in CI for REST, gRPC, and Kafka.',
    mentalModel:
      'Automate compatibility checks on every pull request—use oasdiff for OpenAPI, buf breaking for Protobuf/gRPC, and Schema Registry rules for Kafka.',
    question: 'How do you **automate breaking-change detection** in CI?',
    answerMarkdown: `Code reviews routinely miss subtle contract breaks like renaming a JSON field or tightening validation. Run automated schema-diff checks in CI on every PR:
- **REST (OpenAPI):** \`oasdiff breaking\` compares the PR spec against \`main\`.
- **gRPC (Protobuf):** \`buf breaking\` catches reused field numbers or type changes.
- **Kafka (Avro/Protobuf/JSON Schema):** Confluent Schema Registry enforces \`BACKWARD\` compatibility before a schema can be registered.`,
    codeSnippet: `oasdiff breaking openapi-main.yaml openapi-pr.yaml --fail-on ERR`,
    codeLang: 'bash',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Supporting too many versions slows teams down and multiplies security work.',
    mentalModel:
      'Most teams support N and N-1 at most—roughly two active major versions—backed by a documented 6 to 12 month deprecation window.',
    question: 'How many active API versions should a team support simultaneously?',
    answerMarkdown: `Aim for **N and N-1** (the current version plus the previous one), rarely more than three. Every extra active version multiplies testing, documentation, security patching, and operational overhead.

Pair that limit with a predictable deprecation policy—for example, 6 to 12 months for external partner APIs, shorter for internal services you control.`,
    codeSnippet: `// Practical policy: keep latest (v2) + previous (v1) active
// Deprecate v1 with a published Sunset date before introducing v3`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'The gateway maps versioned paths to either the same service or separate deployments.',
    mentalModel:
      'An API Gateway centralizes version routing, letting you run v1 and v2 either inside one service or as completely separate deployments without exposing that detail to clients.',
    question: 'How does **API Gateway** simplify routing across versioned microservices?',
    answerMarkdown: `The gateway acts as a stable front door. Clients call \`/api/v1/orders\` or \`/api/v2/orders\`, and the gateway forwards each version to the right upstream service.

That gives you flexibility: small changes can live in one service with two controllers, while a major rewrite can run as a completely separate \`order-service-v2\` deployment with zero client URL changes.`,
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
    hint: 'Adding optional fields works for responses, while making request fields required breaks old clients.',
    mentalModel:
      'In responses, adding optional fields is usually safe because clients ignore extras. In requests, making a field required or tightening validation breaks existing callers—so keep new request fields optional with safe defaults.',
    question: 'How does **backward compatibility differ** for **request DTOs** vs **response DTOs**?',
    answerMarkdown: `The rules are slightly asymmetric, and interviewers often probe this:
- **Response DTOs:** Adding a new field is safe (tolerant clients ignore unknown keys). Removing, renaming, or changing a field's type breaks clients.
- **Request DTOs:** Adding a new **optional** field (with a sensible default) is safe. Adding a **required** field (\`@NotNull\`), tightening validation limits, or removing an accepted field breaks existing callers.

Never reuse entity classes directly as request/response DTOs—separate DTOs give you full control over version evolution.`,
    codeSnippet: `// Safe request evolution: add optional field with default handling
public record CreateOrderRequest(
    @NotNull Long userId,
    String couponCode // newly added -> kept optional!
) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'CDNs cache by URL by default unless told to include the version header in the cache key.',
    mentalModel:
      'With header versioning, a CDN can accidentally serve a cached v1 response to a v2 client unless you send Vary: X-API-Version or configure the cache key.',
    question: 'What is the **caching catch** with Header-based versioning vs URI path versioning?',
    answerMarkdown: `HTTP caches and CDNs key responses by URL by default:
- **URI path (\`/v1/items\`, \`/v2/items\`):** Distinct URLs, so caching works out of the box.
- **Header (\`X-API-Version\`):** Same URL for both versions, so a CDN may serve a cached \`v1\` body to a \`v2\` caller unless you include \`Vary: X-API-Version\` (and confirm your CDN honors it in cache keys).`,
    codeSnippet: `Vary: X-API-Version`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Old and new pods share the same database during a rolling deployment.',
    mentalModel:
      'Database migrations must stay backward-compatible across at least one release because old and new application pods read and write the same schema simultaneously during rolling deploys.',
    question: 'Why should you **also** handle versioning for **database schemas** (Flyway/Liquibase) alongside API versioning?',
    answerMarkdown: `During a rolling Kubernetes deployment, \`v1\` pods and \`v2\` pods talk to the same database at the same time. If your migration drops or renames a column immediately, every still-running \`v1\` pod starts failing SQL queries.

Use expand-and-contract for schema changes too: add the new nullable column first, deploy code that writes both, backfill old rows, switch reads, and drop the old column in a later release.`,
    codeSnippet: `// Release 1: add nullable postal_code (dual-write zip + postal_code)
// Release 2: backfill + switch reads to postal_code
// Release 3: drop old zip column`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Combine additive changes with contract tests; bump only for true breaks.',
    mentalModel:
      'For internal services, prefer backward-compatible evolution guarded by contract tests (like Pact), and bump URI paths or Protobuf packages only when a breaking change is unavoidable.',
    question: 'What is the **best** versioning strategy for **internal** microservice-to-microservice APIs?',
    answerMarkdown: `Internal teams control both sides, so avoid heavy version sprawl:
- Make changes **backward-compatible (additive)** whenever possible.
- Guard interactions with **consumer-driven contract tests** (e.g., Pact) or schema-diff checks in CI so breaks fail before deploy.
- When a breaking redesign is truly needed, version the URI (\`/v2/...\`) or Protobuf package (\`orders.v2\`) briefly while callers migrate, then delete \`v1\`.`,
    codeSnippet: `// Internal rule: evolve additively + Pact/oasdiff -> delete old versions fast`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Define one GroupedOpenApi bean per version path prefix.',
    mentalModel:
      'In springdoc-openapi, register separate GroupedOpenApi beans matched by path prefix so consumers can switch cleanly between v1 and v2 docs in Swagger UI.',
    question: 'How do you handle **OpenAPI / Swagger UI** documentation for multiple API versions?',
    answerMarkdown: `Mixing \`v1\` and \`v2\` endpoints in one flat Swagger page confuses consumers. With \`springdoc-openapi\`, register a \`GroupedOpenApi\` bean per version.

Swagger UI automatically exposes a dropdown selector so developers can inspect—and download—the OpenAPI spec for only the version they use.`,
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
    hint: 'Strict clients fail to deserialize unknown enum values added later.',
    mentalModel:
      'Adding a new enum value in a response is often a silent breaking change for strict clients—document enums as extensible and handle unknown values safely with a fallback.',
    question: 'What is the **Enum Evolution Trap** in versioned REST APIs?',
    answerMarkdown: `Teams often assume adding a new enum value (like \`PARTIALLY_REFUNDED\` to \`OrderStatus\`) is safe. In practice, strictly typed Java, Swift, or Kotlin clients that fail on unknown enum values crash during JSON deserialization.

Document response enums as open/extensible, use a default fallback such as \`@JsonEnumDefaultValue UNKNOWN\` on Java clients, or map new states to older equivalents for \`v1\` callers.`,
    codeSnippet: `enum OrderStatus {
    PENDING, PAID, SHIPPED,
    @JsonEnumDefaultValue UNKNOWN
}`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning'],
  }),
  q({
    questionId: 'MS-VER-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Look for the RFC 8594 response header that carries a shutdown date.',
    mentalModel:
      'The Sunset HTTP header (RFC 8594) communicates the exact date a deprecated endpoint will stop responding, usually paired with Deprecation: true.',
    question: 'Which HTTP header informs API clients of the **date** when a deprecated API version will be shut down?',
    options: [
      { id: 'A', text: 'Cache-Control' },
      { id: 'B', text: 'Sunset' },
      { id: 'C', text: 'ETag' },
      { id: 'D', text: 'Content-Encoding' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `The **\`Sunset\`** header (RFC 8594) tells clients the exact date and time a resource is expected to become unavailable. Pair it with \`Deprecation: true\` and a \`Link\` header pointing to the replacement version.

\`Cache-Control\`, \`ETag\`, and \`Content-Encoding\` deal with caching and payload compression, not lifecycle dates.`,
    codeSnippet: `Sunset: Wed, 30 Jun 2027 00:00:00 GMT`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'MCQ'],
  }),
  q({
    questionId: 'MS-VER-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'The cache key ignored X-API-Version and collapsed both versions under one URL.',
    mentalModel:
      'Add Vary: X-API-Version (and verify CDN cache-key rules) whenever the same URL returns different bodies by header, or switch to URI path versioning.',
    question: 'Scenario: You use header versioning (`X-API-Version: 2`) behind Cloudflare CDN, and suddenly **v2 users receive v1 JSON**! Why?',
    answerMarkdown: `The CDN cached the response using only the URL (\`/api/orders\`) as the cache key, ignoring \`X-API-Version\`. The first \`v1\` request warmed the cache, and subsequent \`v2\` requests received that stale \`v1\` body.

**Fix:** Return \`Vary: X-API-Version\` and ensure the CDN includes that header in its cache key—or move to URI path versioning (\`/api/v2/orders\`) so every version naturally has its own cache entry.`,
    codeSnippet: `Vary: X-API-Version`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Roll back first, support both field names, then gate future PRs with oasdiff.',
    mentalModel:
      'Stop the bleeding with an immediate rollback, reintroduce compatibility via expand-and-contract (or v2), and add automated OpenAPI breaking-change checks in CI.',
    question: 'Scenario: A developer renames `customer_id` to `userId` in `POST /api/v1/orders` and deploys to prod — 40% of iOS users fail checkout immediately! Fix?',
    answerMarkdown: `1. **Roll back immediately** to restore checkout for older iOS builds.
2. **Ship compatibly:** Use expand-and-contract (accept both \`customer_id\` and \`userId\` during the adoption window) or introduce \`POST /api/v2/orders\` for the new field name.
3. **Prevent repeats:** Add \`oasdiff breaking\` to CI so breaking edits to \`v1\` fail the build automatically before merge.`,
    codeSnippet: `// Accept both old and new fields until older mobile builds drop below threshold`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Measure actual callers by API key before turning anything off.',
    mentalModel:
      'Never retire an API blindly—tag metrics by version and client ID, notify remaining callers with Deprecation/Sunset headers, and optionally run short brownouts before removal.',
    question: 'Scenario: Your team wants to retire `/api/v1/payments`, but you don\'t know if **any** enterprise partners still call it. How do you find out safely?',
    answerMarkdown: `1. **Measure first:** Emit a metric or access log tagged with \`version="v1"\` and \`clientId\` / API key to see exactly who still calls it and how often.
2. **Communicate:** Add \`Deprecation\` and \`Sunset\` headers on \`v1\` responses and reach out directly to the remaining partner contacts.
3. **Verify safely:** Run a short, announced **brownout** (returning \`410\` briefly during low traffic) so any unnoticed scripts surface before permanent shutdown.`,
    codeSnippet: `http_requests_total{path="/api/v1/payments", client_id="partner-acme"}`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Merge duplicated business logic back into one service behind thin DTO mappers.',
    mentalModel:
      'Collapse OrderService and OrderServiceV2 into one shared domain service and keep v1 and v2 strictly as lightweight controller/DTO adapters.',
    question: 'Scenario: A team copy-pasted the entire `OrderService` into `OrderServiceV2` when creating `/api/v2/orders`, and now every bug fix has to be written twice! Refactor?',
    answerMarkdown: `Keep **one** canonical \`OrderService\` holding all business logic, validation, and repository calls. Refactor \`OrderControllerV1\` and \`OrderControllerV2\` into thin boundary adapters that translate their respective request/response DTOs into the shared service's internal model.

Back both versions with contract tests so refactoring never alters \`v1\` behavior.`,
    codeSnippet: `ControllerV1 (v1 DTO mapper) -> OrderService <- ControllerV2 (v2 DTO mapper)`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Map new states back for v1 clients and add an UNKNOWN fallback on clients.',
    mentalModel:
      'Protect old clients by mapping new server enum values to known legacy values in the v1 adapter while adding an UNKNOWN fallback in client deserializers.',
    question: 'Scenario: A mobile app shipped 8 months ago crashes after you added a **new order status enum `AWAITING_PICKUP`**. How do you prevent this on future releases?',
    answerMarkdown: `Fix both sides so it cannot happen again:
- **Short-term / server side:** In the \`v1\` response mapper, map \`AWAITING_PICKUP\` to the closest legacy state the old app understands (e.g., \`PROCESSING\`), and expose \`AWAITING_PICKUP\` only on \`v2\` (or when the client sends a capability header).
- **Long-term / client side:** Configure enum deserializers to fall back to an \`UNKNOWN\` value instead of crashing on new server states.`,
    codeSnippet: `// v1 mapper: AWAITING_PICKUP -> PROCESSING
// v2 mapper: AWAITING_PICKUP -> AWAITING_PICKUP`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Split the rename into expand, dual-write/backfill, switch reads, and contract.',
    mentalModel:
      'Never rename a live DB column in one release—use separate deployments to add the new column, dual-write and backfill it, switch reads, and finally drop the old column.',
    question: 'Scenario: You need to deploy a DB column rename (`zip` -> `postal_code`) with **zero downtime** during a Kubernetes rolling deploy. Walk through the exact releases.',
    answerMarkdown: `Split the rename into small, backward-compatible releases so old and new pods never break:
1. **Expand migration:** Add nullable \`postal_code\` alongside \`zip\`.
2. **Deploy 1 (dual-write):** App writes both \`zip\` and \`postal_code\`; reads \`postal_code\` with fallback to \`zip\`.
3. **Backfill job:** Copy historical \`zip\` values into \`postal_code\`.
4. **Deploy 2 (cutover):** App reads and writes only \`postal_code\`.
5. **Contract migration:** Once Deploy 2 is fully rolled out, drop \`zip\`.`,
    codeSnippet: `1. ADD postal_code (nullable)
2. Dual-write both + backfill historical rows
3. Switch app to postal_code only
4. DROP zip`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Microservices exist to evolve independently without lockstep version bumps.',
    mentalModel:
      'Version each service or resource independently so a breaking change in Orders does not force fake v2 bumps and churn across Users, Payments, and Catalog.',
    question: 'Scenario: Should you use **one** global version number for all microservices (e.g., bump all 20 APIs to `v2` at once)?',
    answerMarkdown: `No. A single global version couples all 20 services together and forces teams to republish unchanged endpoints whenever one service makes a breaking change.

Version **per service or API resource** so \`OrderService\` can move to \`v3\` while \`UserService\` stays cleanly on \`v1\`.`,
    codeSnippet: `/api/v3/orders  |  /api/v1/users  |  /api/v2/payments`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Translate the flat v1 address into the canonical command object inside the v1 controller.',
    mentalModel:
      'Keep your internal domain model in the clean v2 shape and convert v1 flat requests and responses right at the v1 controller boundary.',
    question: 'Scenario: A Spring Boot microservice serves `/api/v1/users` with `String address` and `/api/v2/users` with `{ street, city, zip }`. How do you handle `POST /api/v1/users` cleanly?',
    answerMarkdown: `Do not pollute your core domain model with two competing address formats. Keep the canonical internal command/entity in the structured \`v2\` shape, and isolate translation inside the \`v1\` controller/mapper:
- Parse \`UserV1Request\`, convert \`String address\` into the structured address (e.g., placing it in \`street\` with explicit defaults/parsing if reliable), call the shared \`userService.create(cmd)\`, and format the response back as \`UserV1Response\`.`,
    codeSnippet: `CreateUserCmd cmd = v1Mapper.toCommand(v1Request); // maps String -> Address
User created = userService.create(cmd);
return v1Mapper.toV1Response(created);`,
    codeLang: 'java',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use the status code that specifically signals permanent retirement.',
    mentalModel:
      'Return 410 Gone with a clear migration message and link to v2 so callers immediately know the endpoint was intentionally retired rather than mistyped.',
    question: 'Scenario: An external partner ignores your `Sunset` email and breaks on cutover day. What status code should retired `/api/v1/**` return?',
    answerMarkdown: `Return **\`410 Gone\`** instead of \`404 Not Found\`. \`404\` makes callers wonder if they hit a typo or routing bug; \`410\` unambiguously tells them the version existed and was intentionally retired.

Include a brief JSON body naming the retirement date and pointing to the \`v2\` path and migration guide.`,
    codeSnippet: `HTTP/1.1 410 Gone
{
  "error": "API v1 was retired on 2027-06-30.",
  "migrateTo": "/api/v2/orders"
}`,
    codeLang: 'json',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
  q({
    questionId: 'MS-VER-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Run dedicated response-schema checks for both v1 and v2 on every build.',
    mentalModel:
      'Keep separate automated contract or snapshot tests for every active API version so CI fails immediately if a v2 change leaks into v1 payloads.',
    question: 'Scenario: How do you test that a `v2` API release didn\'t accidentally alter `v1` JSON responses?',
    answerMarkdown: `Maintain dedicated integration or contract tests for **both** \`/api/v1/**\` and \`/api/v2/**\`:
- Assert exact JSON field names, types, and status codes against saved \`v1\` response snapshots (or OpenAPI schemas).
- Run them on every pull request so any unintended change caused by editing the shared service fails CI before deployment.`,
    codeSnippet: `// Separate test suites: OrderV1ContractTest + OrderV2ContractTest
// Both execute against the shared OrderService on every PR`,
    codeLang: 'text',
    tags: ['Microservices', 'API Versioning', 'Scenario'],
  }),
];
