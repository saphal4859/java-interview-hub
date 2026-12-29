import type { Question } from '../types.js';

const TS = '2026-12-30T00:10:00.000Z';
const BATCH = 'SB-REST-30';
const CONCEPT = 'spring.spring-boot.rest-api-development';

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
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
    followUps?: Question['followUps'];
    rubric?: string[];
    tags?: string[];
    options?: Question['options'];
    correctAnswers?: string[];
  },
): Question {
  return {
    conceptId: CONCEPT,
    trackId: 'spring',
    groupName: 'Spring Boot',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Boot', 'REST API', 'Spring MVC', 'HTTP'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const REST_API_DEVELOPMENT_QUESTIONS: Question[] = [
  // ==================== CORE THEORY QUESTIONS (14) ====================
  q({
    questionId: 'SB-REST-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is REST, and what are its 6 architectural constraints?',
    hint: 'Representational State Transfer — **Client-Server**, **Stateless**, **Cacheable**, **Uniform Interface** (nouns, HTTP verbs, status codes), **Layered System**, and *(optional)* **Code on Demand**!',
    mentalModel:
      'In REST, **everything is a resource** (an `Order`, a `User`, an `Invoice`) identified by a **URL noun** (`/api/v1/orders/42`), and you manipulate it using **standard HTTP verbs** (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) — **never verbs in URLs like `/getOrderById`**! The most important constraint for scaling microservices is **Statelessness**: every request carries its own JWT/auth & context, so **any pod behind a load balancer can serve any request!**',
    answerMarkdown: [
      '- **1. Client-Server:** Separation of UI/client and backend storage.',
      '- **2. Stateless:** Server stores **zero client session state** between requests (enables horizontal scaling).',
      '- **3. Cacheable:** Responses declare cacheability (`Cache-Control`, `ETag`).',
      '- **4. Uniform Interface:** Resource URLs (nouns), HTTP methods, status codes, JSON representations.',
      '- **5. Layered System:** Clients don’t know if they talk to API Gateway, CDN, or backend pod.',
      '- **6. Code on Demand *(optional)*:** Server may send executable code (rare in JSON APIs).',
    ].join('\n'),
    codeSnippet: `// GOOD RESTful URLs (nouns + HTTP verbs):
//   GET    /api/v1/orders          -> list orders
//   GET    /api/v1/orders/42       -> fetch order 42
//   POST   /api/v1/orders          -> create new order (201 Created + Location header)
//   PUT    /api/v1/orders/42       -> replace order 42
//   PATCH  /api/v1/orders/42       -> partially update order 42 (e.g., status)
//   DELETE /api/v1/orders/42       -> delete order 42 (204 No Content)

// BAD RPC-style URLs (verbs in URL):
//   GET /getOrderById?id=42
//   POST /createNewOrder
//   POST /deleteOrder/42`,
    rubric: [
      'Names all 6 REST constraints (emphasizing Statelessness and Uniform Interface)',
      'Contrasts noun-based REST URLs vs verb-based RPC URLs',
    ],
  }),
  q({
    questionId: 'SB-REST-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between PUT, PATCH, and POST in terms of semantics, safety, and idempotency?',
    hint: '**`POST`** = create (NOT idempotent!). **`PUT`** = **full replacement** (idempotent!). **`PATCH`** = **partial update** (NOT guaranteed idempotent unless designed carefully!).',
    mentalModel:
      'Think of updating a user profile `{name: "Alice", email: "a@b.com", bio: "Dev"}`:\n- **`POST /users`:** Creates a **brand-new** user every time you call it → calling twice creates **2 users** (**NOT idempotent!**).\n- **`PUT /users/7`:** **Replaces the ENTIRE resource** with the request body (if you omit `bio`, `bio` becomes `null`!). Calling it 10 times with the same body leaves user 7 in the **exact same state** (**Idempotent!**).\n- **`PATCH /users/7`:** Updates **only the sent fields** (`{"bio": "Staff Dev"}`), leaving `name` and `email` untouched! *(Can be idempotent for set-value updates, non-idempotent for `"increment": 1`.)*',
    answerMarkdown: [
      '| Method | Purpose | Safe? | Idempotent? | Typical Status |',
      '| --- | --- | --- | --- | --- |',
      '| **`GET`** | Read resource | **Yes** | **Yes** | `200 OK` |',
      '| **`POST`** | Create / action | No | **No** *(use Idempotency-Key!)* | `201 Created` |',
      '| **`PUT`** | **Full replace** (upsert) | No | **Yes** | `200 OK` / `204` |',
      '| **`PATCH`** | **Partial update** | No | Depends (not guaranteed) | `200 OK` / `204` |',
      '| **`DELETE`** | Remove resource | No | **Yes** | `204 No Content` |',
    ].join('\n'),
    codeSnippet: `// PUT: FULL replacement (missing fields are cleared/overwritten!)
@PutMapping("/users/{id}")
UserResponse replace(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest req) {
    return userService.replace(id, req);
}

// PATCH: PARTIAL update (only non-null fields updated!)
@PatchMapping("/users/{id}")
UserResponse patch(@PathVariable Long id, @RequestBody PatchUserRequest req) {
    return userService.patch(id, req);
}`,
    rubric: [
      'Defines Safe (no side effects) vs Idempotent (same state on repeat)',
      'Contrasts POST vs PUT (full replace) vs PATCH (partial update)',
    ],
  }),
  q({
    questionId: 'SB-REST-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Explain the most important HTTP status codes every Spring Boot backend engineer must use correctly.',
    hint: '**2xx** = Success (`200`, `201`, `202`, `204`), **3xx** = Redirect/Cache (`304`), **4xx** = Client error (`400`, `401`, `403`, `404`, `409`, `422`, `429`), **5xx** = Server error (`500`, `502`, `503`, `504`)!',
    mentalModel:
      'Interviewers *instantly* notice when candidates say *"return 200 with `{error: true}`"* (huge anti-pattern!) or confuse **`401` vs `403`** (`401 Unauthorized` = **not logged in / bad token**; `403 Forbidden` = **logged in, but lacks permission**)!',
    answerMarkdown: [
      '- **`200 OK`:** Successful read/update. **`201 Created`:** Resource created (+ `Location` header!).',
      '- **`202 Accepted`:** Accepted for async background processing. **`204 No Content`:** Success with empty body (`DELETE`).',
      '- **`304 Not Modified`:** Client cache is still valid (`ETag` matched).',
      '- **`400 Bad Request`:** Malformed JSON / validation error. **`401 Unauthorized`:** Missing/invalid auth.',
      '- **`403 Forbidden`:** Authenticated, but insufficient role/permission. **`404 Not Found`:** Resource doesn’t exist.',
      '- **`409 Conflict`:** Duplicate email / optimistic-lock conflict. **`429 Too Many Requests`:** Rate limited.',
      '- **`500 Internal Server Error`:** Bug/unhandled error. **`503 Service Unavailable`:** Overloaded / downstream down. **`504 Gateway Timeout`:** Upstream timed out.',
    ].join('\n'),
    codeSnippet: `// Proper 201 Created with Location header pointing to the new resource:
@PostMapping("/orders")
ResponseEntity<OrderDto> create(@Valid @RequestBody CreateOrderRequest req) {
    OrderDto created = orderService.create(req);
    URI location = ServletUriComponentsBuilder.fromCurrentRequest()
        .path("/{id}")
        .buildAndExpand(created.id())
        .toUri();
    return ResponseEntity.created(location).body(created); // 201 + Location header!
}

// Proper 204 No Content for DELETE:
@DeleteMapping("/orders/{id}")
ResponseEntity<Void> delete(@PathVariable Long id) {
    orderService.delete(id);
    return ResponseEntity.noContent().build(); // 204 No Content
}`,
    rubric: [
      'Distinguishes 200/201/202/204, 400/401/403/404/409/429, and 500/503/504',
      'Shows ResponseEntity.created(location) and noContent()',
    ],
  }),
  q({
    questionId: 'SB-REST-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Explain the Spring MVC request lifecycle inside `DispatcherServlet` from HTTP request to JSON response.',
    hint: '**7 clear steps:** **1. `DispatcherServlet`** → **2. `HandlerMapping`** (finds Controller method) → **3. `HandlerAdapter`** → **4. `HandlerInterceptor.preHandle()`** → **5. `HttpMessageConverter` (Jackson JSON → Java DTO) + `@Valid`** → **6. Controller executes & returns object** → **7. `HttpMessageConverter` (Java DTO → JSON) + `afterCompletion()`**!',
    mentalModel:
      'Think of **`DispatcherServlet`** as the **Front Controller (receptionist)** coordinating every specialist bean — it doesn’t parse JSON or match URLs itself; it delegates cleanly to `HandlerMapping`, `HandlerAdapter`, `HttpMessageConverter`s (Jackson), and `HandlerExceptionResolver`!',
    answerMarkdown: [
      '- **1. Filter Chain** executes first (Security, CORS, Logging).',
      '- **2. `DispatcherServlet`** receives the request.',
      '- **3. `HandlerMapping`** matches URL + HTTP verb → `HandlerExecutionChain` (Controller method + interceptors).',
      '- **4. `HandlerInterceptor.preHandle()`** runs.',
      '- **5. `HandlerAdapter`** invokes **`HttpMessageConverter` (Jackson)** to deserialize JSON into `@RequestBody` DTO and runs **`@Valid`**.',
      '- **6. `@RestController` method** runs and returns a Java object / `ResponseEntity`.',
      '- **7. `HttpMessageConverter`** serializes return value to JSON → **`postHandle()` / `afterCompletion()`** → HTTP response!',
    ].join('\n'),
    codeSnippet: `// Visual flow for POST /api/v1/orders:
// Filter -> DispatcherServlet
//        -> RequestMappingHandlerMapping (finds OrderController#create)
//        -> Interceptor.preHandle()
//        -> MappingJackson2HttpMessageConverter (JSON -> CreateOrderRequest)
//        -> LocalValidatorFactoryBean (@Valid check)
//        -> OrderController.create() -> OrderService
//        -> MappingJackson2HttpMessageConverter (OrderDto -> JSON)
//        -> Interceptor.afterCompletion() -> Filter -> 201 JSON Response`,
    rubric: [
      'Names DispatcherServlet, HandlerMapping, HandlerAdapter, HttpMessageConverter (Jackson), and Interceptors',
    ],
  }),
  q({
    questionId: 'SB-REST-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@PathVariable`, `@RequestParam`, `@RequestBody`, and `@RequestHeader`?',
    hint: '**`@PathVariable`** = identifies the **resource** (`/orders/{id}`). **`@RequestParam`** = **filter/sort/paginate** (`?status=PAID&page=0`). **`@RequestBody`** = **JSON payload** (POST/PUT/PATCH). **`@RequestHeader`** = **HTTP metadata** (`Authorization`, `Idempotency-Key`)!',
    mentalModel:
      'Think of ordering coffee:\n- **URL Path (`/stores/{storeId}/orders/{orderId}`):** *Which exact resource.*\n- **Query Param (`?status=OPEN&size=20`):** *How to filter/sort/page the list.*\n- **Body (`{"item": "latte"}`):** *The data payload.*\n- **Header (`X-Idempotency-Key: abc-123`):** *Cross-cutting request metadata.*',
    answerMarkdown: [
      '- **`@PathVariable`:** Extracts URI template segment (`/orders/{id}`). Required resource identifier.',
      '- **`@RequestParam`:** Extracts query string (`?page=0&size=20`). Best for optional filters, search, sorting, pagination.',
      '- **`@RequestBody`:** Deserializes HTTP JSON body via Jackson (`POST`/`PUT`/`PATCH` — **avoid on `GET`!**).',
      '- **`@RequestHeader`:** Extracts HTTP header (`Authorization`, `X-Trace-Id`, `Idempotency-Key`).',
    ].join('\n'),
    codeSnippet: `@GetMapping("/stores/{storeId}/orders")
Page<OrderDto> list(
    @PathVariable Long storeId,                                      // URI path
    @RequestParam(defaultValue = "PAID") String status,              // Query string
    @RequestHeader(value = "X-Trace-Id", required = false) String traceId, // Header
    Pageable pageable                                                // ?page=0&size=20&sort=createdAt,desc
) {
    return orderService.find(storeId, status, pageable);
}`,
    rubric: [
      'Correctly explains when to use @PathVariable, @RequestParam, @RequestBody, and @RequestHeader',
    ],
  }),
  q({
    questionId: 'SB-REST-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should you ALWAYS return DTOs (Java `record`s) instead of JPA `@Entity` objects directly from REST controllers?',
    hint: '**5 major disasters if you expose `@Entity`:** **(1) Leaks sensitive columns (`passwordHash`)**, **(2) Mass-assignment security hole** (client sets `role: "ADMIN"`!), **(3) Infinite JSON recursion** on bidirectional `@OneToMany`, **(4) `LazyInitializationException` / hidden N+1 queries**, **(5) Couples public API contract to DB schema!**',
    mentalModel:
      'Think of your DB `@Entity` as your **warehouse inventory** and your DTO `record` as the **storefront catalog**: never let customers directly touch or overwrite warehouse internals! Using **Java `record`s** for request/response DTOs makes them immutable, self-documenting, fast, and completely safe.',
    answerMarkdown: [
      '- **Security (data leak & mass assignment):** Never expose `passwordHash` or let clients overwrite `isAdmin` / `balance`.',
      '- **Serialization bugs:** Avoids bidirectional Jackson infinite loops (`StackOverflowError`) and **`LazyInitializationException`**.',
      '- **API stability:** Renaming a DB column never breaks external mobile/web clients!',
      '- **Clean validation:** Request DTOs hold `@Valid` constraints tailored to that endpoint.',
    ].join('\n'),
    codeSnippet: `// BAD: exposing @Entity directly (leaks passwordHash, breaks API on DB rename!)
// @GetMapping("/users/{id}") User get(@PathVariable Long id) { ... }

// GOOD: immutable Java record DTOs for request & response!
public record UserResponse(Long id, String name, String email) {
    static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getName(), u.getEmail());
    }
}`,
    rubric: [
      'Lists data leak, mass assignment, infinite JSON recursion, LazyInitializationException, and schema decoupling',
    ],
  }),
  q({
    questionId: 'SB-REST-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you implement proper pagination and sorting in Spring Boot REST APIs? (Offset vs Cursor pagination!)',
    hint: '**Offset pagination (`Pageable`: `?page=0&size=20&sort=createdAt,desc`)** = easy with Spring Data JPA, **slow at high pages (`OFFSET 100000`)!** **Cursor / Keyset pagination (`?afterId=500&limit=20`)** = **`O(log n)` constant speed** using indexed `WHERE id > :afterId LIMIT 20`!',
    mentalModel:
      'Never return an unbounded `List<Order>` from a `GET /orders` endpoint — one table with 5 million rows will **OOM your pod!** Always enforce a **default AND max page size** (`spring.data.web.pageable.max-page-size=100`), and mention **Cursor pagination** for infinite-scroll / huge datasets!',
    answerMarkdown: [
      '- **Offset (`Pageable`):** Easy built-in support (`?page=0&size=20&sort=id,desc`). Downside: deep offsets scan discarded rows, and concurrent inserts cause duplicates/skips.',
      '- **Cursor / Keyset:** Uses an indexed tie-breaker (`WHERE (created_at, id) < (:ts, :id) ORDER BY ... LIMIT 20`). **Constant fast speed** at any depth and immune to row drift!',
      '- **Always cap `size`:** `spring.data.web.pageable.max-page-size=100`.',
    ].join('\n'),
    codeSnippet: `// Offset pagination (Spring Boot auto-binds ?page=0&size=20&sort=createdAt,desc):
@GetMapping("/orders")
Page<OrderDto> list(@PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
                    Pageable pageable) {
    return orderService.list(pageable);
}

// Cursor / Keyset pagination (scales to billions of rows with an index on id!):
@GetMapping("/orders/feed")
List<OrderDto> feed(@RequestParam(required = false) Long afterId,
                    @RequestParam(defaultValue = "20") @Max(100) int limit) {
    return orderService.findAfter(afterId == null ? 0L : afterId, limit);
}`,
    rubric: [
      'Shows Pageable offset pagination with max page size cap',
      'Contrasts offset vs cursor/keyset pagination for deep pages',
    ],
  }),
  q({
    questionId: 'SB-REST-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the common strategies for REST API versioning, and which one do you prefer?',
    hint: '**1. URI Path (`/api/v1/orders`)** *(most popular, easiest to cache/debug!)*, **2. Custom Header (`X-API-Version: 2`)**, **3. Media Type / Content Negotiation (`Accept: application/vnd.acme.v2+json`)**, **4. Query Param (`?version=2`)**!',
    mentalModel:
      'In real-world REST APIs, **URI versioning (`/api/v1/...`)** wins 80% of the time because it’s instantly visible in browser bars, logs, API Gateways, and CDN cache keys — just remember to keep **backward-compatible additive changes** (adding optional JSON fields) inside the same version instead of bumping to `/v2` for every small tweak!',
    answerMarkdown: [
      '- **URI Path (`/api/v1/orders`):** Simplest, CDN/log/gateway friendly *(most widely used)*.',
      '- **Header (`X-API-Version: 2`):** Keeps URLs clean; harder to test in browser.',
      '- **Media Type (`Accept: application/vnd.acme.v2+json`):** Purest REST; higher client complexity.',
      '- **Query Param (`/orders?v=2`):** Easy, sometimes ignored by older proxies.',
      '- **Pro tip:** Only bump major version on **breaking changes** (removing/renaming fields or changing types).',
    ].join('\n'),
    codeSnippet: `@RestController
@RequestMapping("/api/v1/orders")
class OrderV1Controller { /* ... */ }

@RestController
@RequestMapping("/api/v2/orders")
class OrderV2Controller { /* New breaking response schema */ }`,
    rubric: [
      'Lists all 4 versioning strategies and trade-offs',
      'Mentions additive changes do not require a version bump',
    ],
  }),
  q({
    questionId: 'SB-REST-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ResponseEntity<T>` and returning a plain DTO object from a `@RestController`?',
    hint: 'Returning a **plain DTO** always sends **`200 OK`** with default headers. Returning **`ResponseEntity<T>`** lets you **dynamically control HTTP status code (`201`, `202`, `204`, `304`), custom headers (`Location`, `ETag`, `Cache-Control`), AND body**!',
    mentalModel:
      'Use plain DTO return types for simple `200 OK` GET endpoints, and **`ResponseEntity<T>`** whenever status code or headers matter (`POST` → `201 + Location`, `DELETE` → `204`, caching → `ETag` / `Cache-Control`).',
    answerMarkdown: [
      '- **Plain DTO:** Concise; always `200 OK` (unless annotated with `@ResponseStatus`).',
      '- **`ResponseEntity<T>`:** Full programmatic control over **status code, HTTP headers, and body**.',
    ].join('\n'),
    codeSnippet: `@GetMapping("/products/{id}")
ResponseEntity<ProductDto> getProduct(@PathVariable Long id) {
    ProductDto dto = productService.find(id);
    return ResponseEntity.ok()
        .cacheControl(CacheControl.maxAge(Duration.ofMinutes(5)).cachePublic())
        .eTag(dto.versionTag())
        .body(dto);
}`,
    rubric: [
      'Explains full control over status, headers (Location/ETag/Cache-Control), and body',
    ],
  }),
  q({
    questionId: 'SB-REST-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Boot’s HTTP client evolution work: `RestTemplate` vs `WebClient` vs `RestClient` (Spring Boot 3.2+)?',
    hint: '**`RestTemplate`** = **legacy** (maintenance mode). **`WebClient`** = **reactive/non-blocking** (WebFlux / Netty). **`RestClient` (Boot 3.2+!)** = **modern synchronous fluent API** (replaces `RestTemplate` and pairs brilliantly with **Java 21 Virtual Threads**!)!',
    mentalModel:
      'Know this exact modern Spring Boot 3.2+ recommendation:\n- **Blocking microservice (MVC / Virtual Threads)?** → **`RestClient`** (or declarative `@HttpExchange` interface!).\n- **Reactive pipeline (WebFlux)?** → **`WebClient`**.\n- **Legacy codebase?** → **`RestTemplate`** (maintenance mode — don’t pick for new apps!).',
    answerMarkdown: [
      '- **`RestTemplate`:** Legacy blocking client (maintenance mode).',
      '- **`WebClient`:** Non-blocking reactive client (requires `spring-boot-starter-webflux`).',
      '- **`RestClient` *(Boot 3.2+ recommended)*:** Modern fluent **synchronous** client built into `spring-boot-starter-web` — ideal with **Java 21 Virtual Threads**!',
      '- **Always configure connect & read timeouts** on every HTTP client!',
    ].join('\n'),
    codeSnippet: `// Modern Spring Boot 3.2+ RestClient (replaces RestTemplate!):
RestClient client = RestClient.builder()
    .baseUrl("https://api.payments.internal")
    .defaultHeader("Accept", "application/json")
    .build();

PaymentResponse res = client.post()
    .uri("/charges")
    .body(new ChargeRequest(500))
    .retrieve()
    .onStatus(HttpStatusCode::is4xxClientError, (req, resp) -> {
        throw new PaymentRejectedException("Gateway rejected: " + resp.getStatusCode());
    })
    .body(PaymentResponse.class);`,
    rubric: [
      'Contrasts RestTemplate (legacy), WebClient (reactive), and RestClient (Boot 3.2+ modern sync)',
      'Mentions always configuring timeouts',
    ],
  }),
  q({
    questionId: 'SB-REST-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle HTTP caching cleanly with `Cache-Control` and `ETag` (`304 Not Modified`)?',
    hint: 'Return **`Cache-Control: max-age=60`** + an **`ETag`** (hash/version of the resource). On repeat requests, the client sends **`If-None-Match: "<etag>"`** — if unchanged, return **`304 Not Modified` with ZERO body!**',
    mentalModel:
      'Saves massive bandwidth and CPU on read-heavy endpoints (product catalogs, configs, user avatars)! Spring even provides a built-in **`ShallowEtagHeaderFilter`** (computes ETag from response bytes automatically) — and manual `ETag` using DB `@Version` skips the DB fetch serialization completely!',
    answerMarkdown: [
      '- **`Cache-Control`:** Tells browsers/CDNs how long they can reuse a cached response without calling your server.',
      '- **`ETag` + `If-None-Match`:** Conditional GET — returns **`304 Not Modified`** (empty body) when unchanged.',
      '- Also great for **optimistic locking** on updates (`If-Match` → `412 Precondition Failed`!).',
    ].join('\n'),
    codeSnippet: `@GetMapping("/articles/{id}")
ResponseEntity<ArticleDto> getArticle(@PathVariable Long id, WebRequest request) {
    String etag = articleService.getVersionTag(id); // Cheap version lookup!
    if (request.checkNotModified(etag)) {
        return null; // Spring automatically sends 304 Not Modified (empty body!)
    }
    return ResponseEntity.ok().eTag(etag).body(articleService.getById(id));
}`,
    rubric: [
      'Explains Cache-Control, ETag, If-None-Match, and 304 Not Modified',
    ],
  }),
  q({
    questionId: 'SB-REST-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Jackson customize JSON serialization in Spring Boot (field names, hiding nulls, Java 8 dates)?',
    hint: 'Use **`@JsonProperty`**, **`@JsonIgnore`**, **`@JsonInclude(NON_NULL)`**, **`@JsonFormat`** — and global YAML settings like `spring.jackson.default-property-inclusion: non_null`!',
    mentalModel:
      'Remember Java 8 `LocalDate` / `Instant` — Spring Boot auto-registers `JavaTimeModule` and disables timestamps so dates serialize cleanly as ISO-8601 strings (`"2026-12-30T10:15:30Z"`)!',
    answerMarkdown: [
      '- **`@JsonProperty("snake_case")`:** Rename field in JSON.',
      '- **`@JsonIgnore`:** Exclude sensitive/internal field from JSON.',
      '- **`@JsonInclude(NON_NULL)`:** Omit null fields cleanly.',
      '- **`@JsonFormat(pattern = "yyyy-MM-dd")`:** Custom date format.',
    ].join('\n'),
    codeSnippet: `@JsonInclude(JsonInclude.Include.NON_NULL)
public record OrderDto(
    Long id,
    @JsonProperty("total_amount") BigDecimal totalAmount,
    @JsonFormat(pattern = "yyyy-MM-dd") LocalDate orderDate,
    String couponCode // Omitted from JSON if null!
) {}`,
    rubric: [
      'Covers @JsonProperty, @JsonIgnore, @JsonInclude, and @JsonFormat',
    ],
  }),
  q({
    questionId: 'SB-REST-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you handle file uploads (`MultipartFile`) safely in Spring Boot REST APIs?',
    hint: 'Accept **`@RequestParam("file") MultipartFile file`**, configure **`spring.servlet.multipart.max-file-size`**, **validate MIME type/content bytes + sanitize filename** (prevent path traversal `../../etc/passwd`!), and **stream to S3/GCS** instead of holding huge files in RAM!',
    mentalModel:
      'Never trust `file.getOriginalFilename()` — an attacker can send `../../app.jar` and overwrite files! Generate a random UUID key when storing in S3/object storage.',
    answerMarkdown: [
      '- Configure size caps: `spring.servlet.multipart.max-file-size=10MB`.',
      '- Validate **allowed MIME types/extensions**, generate a **UUID storage key** (never trust user filename!).',
      '- Stream directly to **S3 / GCS / object storage** rather than buffering giant byte arrays in JVM heap.',
    ].join('\n'),
    codeSnippet: `@PostMapping(value = "/avatars", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
ResponseEntity<String> upload(@RequestParam("file") MultipartFile file) throws IOException {
    if (file.isEmpty()) return ResponseEntity.badRequest().body("Empty file");
    String contentType = file.getContentType();
    if (!Set.of("image/png", "image/jpeg").contains(contentType)) {
        return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE).body("PNG/JPEG only");
    }
    String safeKey = "avatars/" + UUID.randomUUID() + ".img"; // Never trust originalFilename!
    // stream file.getInputStream() directly to S3!
    return ResponseEntity.ok(safeKey);
}`,
    rubric: [
      'Sets max-file-size, validates content type, sanitizes filename with UUID, and streams to object store',
    ],
  }),
  q({
    questionId: 'SB-REST-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you document Spring Boot REST APIs automatically with OpenAPI 3 / Swagger?',
    hint: 'Add **`springdoc-openapi-starter-webmvc-ui`** — Spring Boot auto-exposes **`/v3/api-docs`** (JSON spec) and **`/swagger-ui.html`** (interactive UI)! Disable it in `prod` via `springdoc.swagger-ui.enabled: false`!',
    mentalModel:
      'Use `@Operation`, `@ApiResponse`, and `@Schema` to enrich generated docs — and remember to **keep Swagger UI off in public production** (or behind internal auth)!',
    answerMarkdown: [
      '- Add **`springdoc-openapi-starter-webmvc-ui`** (Boot 3 compatible — replaces old Springfox!).',
      '- Auto-generates `/v3/api-docs` and `/swagger-ui.html`.',
      '- Disable UI in public prod (`springdoc.swagger-ui.enabled=false`).',
    ].join('\n'),
    codeSnippet: `@Operation(summary = "Create a new order")
@ApiResponse(responseCode = "201", description = "Order created")
@ApiResponse(responseCode = "400", description = "Validation error")
@PostMapping("/orders")
ResponseEntity<OrderDto> create(@Valid @RequestBody CreateOrderRequest req) { ... }`,
    rubric: [
      'Names springdoc-openapi-starter-webmvc-ui and notes disabling in prod',
    ],
  }),

  // ==================== SCENARIO-BASED QUESTIONS (10) ====================
  q({
    questionId: 'SB-REST-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user clicks "Pay ₹500" twice (or the mobile network retries after a timeout), and your `POST /payments` charges their card TWICE! How do you make `POST` idempotent?',
    hint: '**`Idempotency-Key` header + unique DB constraint!** Client sends a unique UUID (`Idempotency-Key: <uuid>`) — server stores `(key UNIQUE, request_hash, status, response_body)` in DB/Redis and **returns the exact cached response on duplicate retries!**',
    mentalModel:
      'This is the **#1 payment/order backend interview question** (literally how Stripe works!). Because `POST` is naturally **non-idempotent**, networks retrying on a dropped TCP connection can easily charge a customer twice. With a DB `UNIQUE` constraint on `idempotency_key` committed in the **same transaction** as the payment row, even two simultaneous identical requests can only charge **once**!',
    answerMarkdown: [
      '- Client generates a UUID and sends **`Idempotency-Key: <uuid>`** header on every `POST`.',
      '- Server checks DB/Redis for that key:',
      '  - **Not found:** Process payment + persist `(key UNIQUE, response, status)` atomically.',
      '  - **Already exists (same payload):** Return the **cached original response** (no double charge!).',
      '  - **Already exists (different payload):** Return **`422` / `409 Conflict`**.',
    ].join('\n'),
    codeSnippet: `@PostMapping("/payments")
ResponseEntity<PaymentResponse> pay(
        @RequestHeader("Idempotency-Key") String idempotencyKey,
        @Valid @RequestBody PaymentRequest req) {
    // Service checks UNIQUE idempotencyKey in DB/Redis inside transaction:
    // - Replay -> returns stored 201 PaymentResponse WITHOUT charging Stripe again!
    // - New    -> charges once, stores key + response, returns 201!
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(paymentService.chargeIdempotently(idempotencyKey, req));
}`,
    rubric: [
      'Uses Idempotency-Key header + unique DB constraint + cached response replay',
      'Mentions payload mismatch detection (409/422)',
    ],
  }),
  q({
    questionId: 'SB-REST-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `GET /api/orders` endpoint works great in dev (100 rows), then OOMs your Kubernetes pod in prod (5 million rows)! How do you fix it?',
    hint: '**Never return unbounded `List<T>`!** Enforce **mandatory pagination (`Pageable` or cursor pagination)** with a **hard `max-page-size: 100`**, project only needed columns (DTO projection), and add DB indexes on filter/sort columns!',
    mentalModel:
      'Returning 5M rows loads gigabytes of entities into Hibernate’s persistence context AND tries to serialize a 2GB JSON array — instant `OutOfMemoryError`!',
    answerMarkdown: [
      '- Replace `List<Order>` with **`Page<OrderDto>`** (or cursor pagination for massive tables).',
      '- Set **`spring.data.web.pageable.max-page-size=100`** so clients can’t pass `?size=9999999`.',
      '- Use **DTO projections** + indexed `WHERE`/`ORDER BY` columns.',
    ].join('\n'),
    codeSnippet: `// application.yml safeguard:
// spring.data.web.pageable.default-page-size=20
// spring.data.web.pageable.max-page-size=100`,
    rubric: [
      'Replaces unbounded List with capped pagination + projections + indexes',
    ],
  }),
  q({
    questionId: 'SB-REST-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your REST API returns a JSON payload from a `POST /orders` that triggers a 45-second PDF generation job, causing load balancer `504 Gateway Timeout`s! How do you redesign it?',
    hint: '**Async `202 Accepted` pattern!** Queue the job (Kafka / SQS / DB job table), return **`202 Accepted` immediately with `{jobId, status: "PENDING"}` + `Location: /api/jobs/{jobId}`**, and let the client **poll (or receive webhook/SSE/WebSocket)**!',
    mentalModel:
      'Never hold an HTTP Tomcat thread hostage for 45 seconds waiting on slow batch work — 200 concurrent users will exhaust Tomcat’s default 200-thread pool and take down your **entire API**!',
    answerMarkdown: [
      '- Enqueue work asynchronously and immediately return **`202 Accepted`** with a `jobId` & status URL (`Location` header).',
      '- Client checks progress via **`GET /api/jobs/{jobId}`** (polling), **SSE**, or a **webhook callback**.',
    ].join('\n'),
    codeSnippet: `@PostMapping("/reports")
ResponseEntity<JobStatusDto> startReport(@RequestBody ReportRequest req) {
    String jobId = reportJobService.enqueue(req); // Fast ~5ms DB/Kafka write!
    return ResponseEntity.accepted()              // 202 Accepted!
        .header(HttpHeaders.LOCATION, "/api/jobs/" + jobId)
        .body(new JobStatusDto(jobId, "PENDING"));
}`,
    rubric: [
      'Uses 202 Accepted + async queue + status polling/SSE/webhook',
    ],
  }),
  q({
    questionId: 'SB-REST-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two users open Order #42 simultaneously and both click "Save". User B silently overwrites User A’s changes (Lost Update)! How do you prevent this in a REST API?',
    hint: '**HTTP `ETag` + `If-Match` header backed by JPA `@Version` (Optimistic Locking)!** When User B sends a stale version tag, reject with **`412 Precondition Failed`** (or **`409 Conflict`**)!',
    mentalModel:
      'Classic lost-update problem! Send the current version in `ETag: "3"`, require `If-Match: "3"` on `PUT`/`PATCH`, and return `412` / `409` if the DB row is already at version `4` so User B refreshes instead of silently wiping User A’s edit!',
    answerMarkdown: [
      '- Track row version with JPA **`@Version`**.',
      '- Return version as **`ETag`** on `GET`; accept **`If-Match`** on `PUT`/`PATCH`.',
      '- Reject stale writes with **`412 Precondition Failed`** (or **`409 Conflict`**).',
    ].join('\n'),
    codeSnippet: `@PatchMapping("/orders/{id}")
ResponseEntity<OrderDto> update(
        @PathVariable Long id,
        @RequestHeader(HttpHeaders.IF_MATCH) String ifMatchVersion,
        @RequestBody PatchOrderRequest req) {
    OrderDto updated = orderService.updateIfVersionMatches(id, ifMatchVersion, req);
    return ResponseEntity.ok().eTag(updated.version()).body(updated);
}`,
    rubric: [
      'Combines @Version optimistic locking with ETag/If-Match and 412/409 response',
    ],
  }),
  q({
    questionId: 'SB-REST-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You expose a `PUT /api/users/{id}` endpoint accepting a `User` entity directly. A clever attacker sends `{"name": "Bob", "role": "ADMIN"}` and promotes themselves to Admin! What vulnerability is this, and how do you fix it?',
    hint: '**Mass Assignment vulnerability!** Fix it by using **dedicated request DTOs (`UpdateProfileRequest`) containing ONLY editable fields (`name`, `bio`)** — never bind directly to `@Entity`!',
    mentalModel:
      'One of the OWASP API Security Top 10 vulnerabilities (`Broken Object Property Level Authorization`)! Request DTOs act as an explicit **allowlist** of fields a client is allowed to send.',
    answerMarkdown: [
      '- **Vulnerability:** **Mass Assignment** (OWASP API3).',
      '- **Fix:** Accept a dedicated immutable **`UpdateProfileRequest` DTO** exposing **only** user-editable fields (never `role`, `id`, `balance`, `verified`).',
    ].join('\n'),
    codeSnippet: `// Explicit allowlist DTO — impossible for client to inject "role": "ADMIN"!
public record UpdateProfileRequest(@NotBlank String name, @Size(max = 200) String bio) {}`,
    rubric: [
      'Names Mass Assignment vulnerability and fixes with dedicated request DTO',
    ],
  }),
  q({
    questionId: 'SB-REST-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You renamed `price` to `unitPrice` in your JSON response and immediately broke 50,000 old mobile app users! How do you evolve REST APIs without breaking clients?',
    hint: '**Expand-and-Contract pattern!** Keep **both `price` (deprecated) and `unitPrice`** for a deprecation window, emit **`Deprecation` / `Sunset` headers**, monitor old-field traffic, and remove `price` only in `/v2` (or once traffic hits ~0)!',
    mentalModel:
      'Rule for production APIs: **adding optional fields = backward-compatible**; **renaming/removing fields or changing types = breaking change**!',
    answerMarkdown: [
      '- **1. Expand:** Add new optional field `unitPrice` while keeping `price`.',
      '- **2. Communicate:** Mark deprecated in OpenAPI + send `Deprecation` / `Sunset` headers.',
      '- **3. Contract:** Remove `price` only in a new major version (`/v2`) after migrating clients.',
    ].join('\n'),
    codeSnippet: `// Transitional backward-compatible DTO:
public record ProductDto(
    Long id,
    BigDecimal unitPrice,
    @Deprecated BigDecimal price // Kept temporarily for older mobile app versions!
) {}`,
    rubric: [
      'Explains Expand-and-Contract pattern and additive vs breaking changes',
    ],
  }),
  q({
    questionId: 'SB-REST-021',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Spring Boot API receives 500 concurrent requests calling a slow external API via `RestClient` with default settings, and soon the ENTIRE app freezes (even unrelated `/health` calls!). Why?',
    hint: '**Two bugs together:** **(1) Missing connect/read timeouts** + **(2) Thread-pool exhaustion!** Every Tomcat thread (default **200**) gets stuck waiting forever on the slow external socket — starving ALL endpoints!',
    mentalModel:
      'Classic cascading failure! Always set **explicit connect & read timeouts** on every HTTP client, wrap external calls with **Resilience4j Circuit Breaker / Bulkhead**, and consider **Java 21 Virtual Threads** (`spring.threads.virtual.enabled=true`) for blocking I/O!',
    answerMarkdown: [
      '- **Cause:** Unbounded socket waits exhaust Tomcat’s worker thread pool (default 200).',
      '- **Fixes:**',
      '  1. Set **connect + read timeouts** (e.g., 2s connect / 3s read) on `RestClient`.',
      '  2. Add **Resilience4j Circuit Breaker + Bulkhead**.',
      '  3. Put Actuator `/health` on a **separate management port** so probes stay responsive.',
    ].join('\n'),
    codeSnippet: `// Configure explicit timeouts on RestClient via ClientHttpRequestFactory:
JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(
    HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()
);
factory.setReadTimeout(Duration.ofSeconds(3));

RestClient safeClient = RestClient.builder()
    .baseUrl("https://partner.example.com")
    .requestFactory(factory)
    .build();`,
    rubric: [
      'Identifies missing timeouts + Tomcat thread-pool exhaustion',
      'Adds connect/read timeouts + Circuit Breaker/Bulkhead + separate management port',
    ],
  }),
  q({
    questionId: 'SB-REST-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A public `POST /api/login` or `GET /api/search` endpoint gets flooded by a single bot IP (10,000 req/sec). How do you protect it in Spring Boot?',
    hint: '**Rate limiting returning HTTP `429 Too Many Requests` + `Retry-After` header!** Enforce at the **API Gateway / WAF** (Cloudflare, Kong, Envoy) for DDoS scale, and/or **per-service Bucket4j + Redis** for per-user/API-key quotas!',
    mentalModel:
      'Using **Redis** for token-bucket counters ensures limits are shared consistently across all Kubernetes pods — in-memory buckets let attackers multiply their quota by `numPods`!',
    answerMarkdown: [
      '- Edge rate limiting at **API Gateway / WAF** (stops bots before hitting JVMs).',
      '- Distributed app-level quotas using **Bucket4j + Redis** (consistent across pods).',
      '- Return **HTTP `429 Too Many Requests`** with **`Retry-After`** header.',
    ].join('\n'),
    codeSnippet: `// Response when rate limit exceeded:
return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
    .header(HttpHeaders.RETRY_AFTER, "60")
    .body(ProblemDetail.forStatusAndDetail(HttpStatus.TOO_MANY_REQUESTS, "Rate limit exceeded"));`,
    rubric: [
      'Recommends Gateway + distributed Redis/Bucket4j + HTTP 429 with Retry-After',
    ],
  }),
  q({
    questionId: 'SB-REST-023',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A frontend app calls your Spring Boot API from `https://shop.example.com` to `https://api.example.com` and the browser blocks it with a CORS error! How do you fix it safely?',
    hint: 'Configure **explicit allowed origins** (NEVER `*` with `allowCredentials(true)`!) inside **Spring Security’s `CorsConfigurationSource`** so `OPTIONS` preflight requests succeed!',
    mentalModel:
      'CORS is enforced by **browsers**, not curl/Postman! Allowing `https://shop.example.com` inside Spring Security ensures preflight `OPTIONS` requests aren’t blocked by a `401 Unauthorized` before reaching MVC!',
    answerMarkdown: [
      '- Register a **`CorsConfigurationSource`** bean wired into Spring Security (`http.cors(Customizer.withDefaults())`).',
      '- Allowlist **exact origins** from config (`https://shop.example.com`), allowed methods, headers, and credentials.',
    ].join('\n'),
    codeSnippet: `@Bean
CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("https://shop.example.com")); // Explicit origin!
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(List.of("Authorization", "Content-Type", "Idempotency-Key"));
    config.setAllowCredentials(true);
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/api/**", config);
    return source;
}`,
    rubric: [
      'Configures explicit origins inside Spring Security CorsConfigurationSource',
    ],
  }),
  q({
    questionId: 'SB-REST-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your REST controller returns a `404` when an ID isn’t found, OR `200 OK` with `null` body. Which is better, and how should a missing resource be handled cleanly?',
    hint: '**Return `404 Not Found` (with `ProblemDetail` JSON)!** Returning `200 OK` with `null`/empty body violates HTTP semantics, breaks caching/monitoring, and forces every client to guess if it succeeded!',
    mentalModel:
      'Clean pattern: service returns `OrderDto` or throws `OrderNotFoundException(id)` → `@RestControllerAdvice` turns it into **`404 Not Found` `ProblemDetail`** (so `2xx` metrics stay accurate and alerting catches real errors)!',
    answerMarkdown: [
      '- Return **`404 Not Found`** for a missing single resource (`GET /orders/999`).',
      '- Return **`200 OK` with `[]`** for a collection query with zero matches (`GET /orders?status=CANCELLED`).',
    ].join('\n'),
    codeSnippet: `// Single resource missing -> 404 Not Found:
@GetMapping("/orders/{id}")
OrderDto getOrder(@PathVariable Long id) {
    return orderService.findById(id)
        .orElseThrow(() -> new OrderNotFoundException(id)); // -> 404 ProblemDetail!
}

// Collection query with 0 matches -> 200 OK with [] (empty array, NOT 404!):`,
    rubric: [
      'Distinguishes 404 for missing single resource vs 200 [] for empty collection',
    ],
  }),

  // ==================== INTERVIEW-TRAP MCQs (6) ====================
  q({
    questionId: 'SB-REST-025',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which HTTP method is used for a FULL replacement of a resource and IS idempotent by HTTP specification?',
    hint: 'Full replace vs partial update vs create!',
    mentalModel: '**`PUT`** replaces the entire resource and is idempotent. `POST` is not idempotent; `PATCH` is partial and not guaranteed idempotent.',
    answerMarkdown: '**`PUT`**.',
    codeSnippet: `// PUT /users/7   -> full replacement, IDEMPOTENT
// PATCH /users/7 -> partial update
// POST /users    -> create, NOT idempotent`,
    options: [
      { id: 'A', text: 'POST' },
      { id: 'B', text: 'PUT' },
      { id: 'C', text: 'PATCH' },
      { id: 'D', text: 'CONNECT' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows PUT is full-replacement and idempotent'],
    tags: ['Spring Boot', 'REST API', 'HTTP', 'MCQ'],
  }),
  q({
    questionId: 'SB-REST-026',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which HTTP status code means "You are NOT authenticated (missing or invalid token)" vs "You are authenticated, but NOT allowed to do this"?',
    hint: '401 vs 403!',
    mentalModel: '**`401 Unauthorized`** = unauthenticated (who are you?). **`403 Forbidden`** = unauthorized/insufficient role (we know who you are, no permission!).',
    answerMarkdown: '**`401`** = unauthenticated; **`403`** = authenticated without permission.',
    codeSnippet: `// Missing/expired JWT -> 401 Unauthorized
// Valid USER JWT hitting /admin -> 403 Forbidden`,
    options: [
      { id: 'A', text: '403 = unauthenticated; 401 = no permission' },
      { id: 'B', text: '401 = unauthenticated; 403 = authenticated without permission' },
      { id: 'C', text: 'Both mean identical things' },
      { id: 'D', text: '404 = unauthenticated; 401 = no permission' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes 401 vs 403 correctly'],
    tags: ['Spring Boot', 'HTTP', 'Security', 'MCQ'],
  }),
  q({
    questionId: 'SB-REST-027',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which HTTP status code is the BEST response for a successful `DELETE /api/v1/orders/42` with no response body?',
    hint: 'No content!',
    mentalModel: '**`204 No Content`** is the standard REST response for successful deletes returning an empty body.',
    answerMarkdown: '**`204 No Content`**.',
    codeSnippet: `return ResponseEntity.noContent().build(); // 204 No Content`,
    options: [
      { id: 'A', text: '201 Created' },
      { id: 'B', text: '204 No Content' },
      { id: 'C', text: '304 Not Modified' },
      { id: 'D', text: '202 Accepted' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows 204 No Content for DELETE'],
    tags: ['Spring Boot', 'HTTP', 'REST API', 'MCQ'],
  }),
  q({
    questionId: 'SB-REST-028',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which Spring Boot 3.2+ HTTP client is the modern fluent SYNCHRONOUS replacement for `RestTemplate`?',
    hint: 'Not reactive `WebClient`!',
    mentalModel: '**`RestClient`** (added in Spring Framework 6.1 / Boot 3.2) is the modern synchronous fluent replacement for `RestTemplate`.',
    answerMarkdown: '**`RestClient`**.',
    codeSnippet: `RestClient client = RestClient.create("https://api.example.com");`,
    options: [
      { id: 'A', text: 'RestTemplate2' },
      { id: 'B', text: 'RestClient' },
      { id: 'C', text: 'AsyncRestTemplate' },
      { id: 'D', text: 'HttpCaller' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows RestClient replaces RestTemplate in Boot 3.2+'],
    tags: ['Spring Boot', 'RestClient', 'MCQ'],
  }),
  q({
    questionId: 'SB-REST-029',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the proper HTTP response when `GET /api/orders?status=ARCHIVED` succeeds and matches ZERO orders?',
    hint: 'Is the endpoint missing, or is the filtered list simply empty?',
    mentalModel: 'A collection query with zero matches should return **`200 OK` with an empty JSON array `[]`** — reserve `404` for a missing *single resource* (`/orders/999`)!',
    answerMarkdown: '**`200 OK` with `[]`** (empty JSON array).',
    codeSnippet: `// GET /orders?status=ARCHIVED -> 200 OK, body: []
// GET /orders/999             -> 404 Not Found`,
    options: [
      { id: 'A', text: '404 Not Found' },
      { id: 'B', text: '200 OK with []' },
      { id: 'C', text: '500 Internal Server Error' },
      { id: 'D', text: '204 No Content with null' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes empty collection (200 []) from missing single resource (404)'],
    tags: ['Spring Boot', 'REST API', 'MCQ'],
  }),
  q({
    questionId: 'SB-REST-030',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Which header pair enables conditional GET caching so the server can reply with `304 Not Modified` (empty body)?',
    hint: 'Response tag + conditional request header!',
    mentalModel: 'Server sends **`ETag`**, client echoes **`If-None-Match`**, and server returns **`304 Not Modified`** if unchanged!',
    answerMarkdown: '**`ETag` and `If-None-Match`**.',
    codeSnippet: `// Response: ETag: "v4"
// Next request: If-None-Match: "v4" -> 304 Not Modified!`,
    options: [
      { id: 'A', text: 'Content-Type and Accept' },
      { id: 'B', text: 'ETag and If-None-Match' },
      { id: 'C', text: 'Location and Referer' },
      { id: 'D', text: 'Authorization and Cookie' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows ETag + If-None-Match conditional caching'],
    tags: ['Spring Boot', 'HTTP', 'Caching', 'MCQ'],
  }),
];
