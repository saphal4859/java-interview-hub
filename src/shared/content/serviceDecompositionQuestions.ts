import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-SD-30';
const CONCEPT = 'microservices.architecture-and-communication.service-decomposition';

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
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SERVICE_DECOMPOSITION_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-SD-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Service Decomposition**, and what are the two main strategies to split a system?',
    answerMarkdown: `### Drawing the Right Lines Between Services

**Service Decomposition** is deciding **where one microservice ends and another begins**.

1. **🟢 By Business Capability** (most common): Split around *what the business does* — \`Orders\`, \`Catalog\`, \`Payments\`, \`Shipping\`, \`Notifications\`.
2. **🔵 By Subdomain (DDD Bounded Context)**: Split around *domain models & ubiquitous language* — Core, Supporting, and Generic subdomains.`,
    codeSnippet: `// ❌ WRONG: Split by technical layer (UI, Business, DB services)
// ✅ RIGHT:  Split by business capability:
//   [Catalog]  [Cart]  [Orders]  [Payments]  [Shipping]  [Notifications]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Bounded Context** in Domain-Driven Design (DDD)?',
    answerMarkdown: `### One Word Can Mean Different Things in Different Teams!

Inside an e-commerce company, the word **\`Product\`** means completely different things:
- **Catalog Context**: name, description, photos, categories, SEO tags.
- **Inventory Context**: SKU, warehouse aisle, quantity on hand, reorder threshold.
- **Shipping Context**: weight, box dimensions, fragile flag, HS code.

A **Bounded Context** is the explicit boundary where one model & vocabulary has **one exact meaning** — making it the gold-standard boundary for a microservice!`,
    codeSnippet: `Catalog:   Product { id, name, description, images[] }
Inventory: StockItem { sku, warehouseId, availableQty }
Shipping:  Parcel { sku, weightKg, dimensions }
// Each Bounded Context gets its OWN clean model & service!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **High Cohesion** and **Loose Coupling** in microservices?',
    answerMarkdown: `### The Two Golden Rules of Good Decomposition

- **🟢 High Cohesion** (*things that change together stay together*): All order logic (create, validate, cancel, status) lives inside \`OrderService\`.
- **🔵 Loose Coupling** (*services know as little as possible about each other*): Changing \`ShippingService\`'s internals never forces edits in \`OrderService\`.`,
    codeSnippet: `// High Cohesion + Loose Coupling = fast, independent teams!
// Low Cohesion  + Tight Coupling = Distributed Monolith!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are **Core**, **Supporting**, and **Generic** subdomains in DDD?',
    answerMarkdown: `### Where Should Your Best Engineers Spend Time?

- **🟢 Core Domain** (your secret sauce / competitive edge): e.g., Uber's **Pricing & Matching** engine -> **build in-house** with top engineers!
- **🟡 Supporting Domain** (custom, necessary, not differentiating): e.g., internal **Driver Onboarding** portal -> keep simple & pragmatic.
- **⚪ Generic Domain** (solved everywhere): e.g., **Auth, Email/SMS, Payments** -> **buy/integrate** (Stripe, Auth0, Twilio)!`,
    codeSnippet: `Core       -> Build custom, invest deeply (e.g., Matching, Search ranking)
Supporting -> Build lean
Generic    -> Buy / use managed SaaS (Stripe, SendGrid, Auth0)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which approach is the **BEST** primary guideline for decomposing a large backend into microservices?',
    options: [
      { id: 'A', text: 'One microservice per database table' },
      { id: 'B', text: 'One microservice per REST HTTP method (GET service, POST service)' },
      { id: 'C', text: 'Business capabilities / DDD Bounded Contexts' },
      { id: 'D', text: 'One microservice per Java package' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Business Capabilities & Bounded Contexts

Splitting by **business domain** minimizes cross-service chattiness and keeps teams autonomous! Splitting per table or HTTP verb creates fragile nanoservices.`,
    codeSnippet: `// Right boundary = cohesive business capability (Order, Payment, Shipping)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'MCQ'],
  }),
  q({
    questionId: 'MS-SD-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Ubiquitous Language** in DDD?',
    answerMarkdown: `### Everyone Speaks the Same Words

Developers, product managers, and domain experts use the **exact same terms** in conversations, tickets, class names, API URLs, and DB tables!
- ❌ Bad: Business says *"Claim"*, DB says \`ticket_hdr\`, code says \`RequestItem\`.
- ✅ Good: Everyone says **\`Claim\`** everywhere!`,
    codeSnippet: `class Claim { ... }           // matches business term!
@PostMapping("/claims")       // matches API term!
CREATE TABLE claims (...);    // matches DB term!`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is an **Aggregate** and **Aggregate Root** in DDD, and why does it map so well to microservices?',
    answerMarkdown: `### Consistency Boundary

An **Aggregate** is a cluster of tightly coupled objects treated as **one unit** for data changes. The **Aggregate Root** is the single entry point (\`Order\` owns \`OrderItem\`s).
- External services only reference the root by **ID** (\`orderId\`).
- Transactions stay **strictly inside one Aggregate**!`,
    codeSnippet: `// Aggregate: Order (root) + List<OrderItem>
// External PaymentService stores ONLY: Long orderId (never embeds OrderItem!)`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Event Storming**, and how do architects use it to discover microservice boundaries?',
    answerMarkdown: `### Sticky-Note Workshop That Reveals Boundaries Fast

Product + engineers map out **domain events** in chronological order (orange sticky notes, past tense):
- \`CartItemAdded\` → \`OrderPlaced\` → \`PaymentCharged\` → \`StockReserved\` → \`ShipmentDispatched\` → \`EmailSent\`
Natural clusters of events & commands reveal **Bounded Contexts** (and Kafka events!) in hours instead of months!`,
    codeSnippet: `[Cart] -> OrderPlaced -> [Orders] -> PaymentCharged -> [Payments] -> StockReserved -> [Inventory]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is an **Anti-Corruption Layer (ACL)** in DDD?',
    answerMarkdown: `### Translating Ugly Legacy Models at the Door

When your clean new \`OrderService\` must talk to a messy legacy ERP system (with fields like \`ORD_HDR_STS_CD = "04"\`), put a dedicated **translator adapter (ACL)** between them so legacy jargon **never leaks** into your clean domain model!`,
    codeSnippet: `// Anti-Corruption Layer translates legacy ERP codes -> clean domain enum
class LegacyErpAdapter implements WarehousePort {
    public ShipmentStatus checkStatus(String orderId) {
        String rawCode = erpClient.fetchStatusCode(orderId);
        return switch (rawCode) {
            case "04" -> ShipmentStatus.DISPATCHED;
            case "09" -> ShipmentStatus.DELIVERED;
            default -> ShipmentStatus.UNKNOWN;
        };
    }
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Domain Decomposition** vs **Volatility-Based Decomposition**?',
    answerMarkdown: `### Split by *What Changes*, Not Just *Nouns*

- **Domain (noun) decomposition**: \`UserService\`, \`OrderService\`, \`ProductService\`.
- **Volatility-based decomposition**: Group parts that **change for different reasons or frequencies**!
  - Example: Tax rules change monthly -> isolate \`TaxService\`. Core order flow is stable -> keep separate!`,
    codeSnippet: `// Separate fast-changing rules (Promotions/Pricing) from stable core (Order ledger)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Context Mapping** in DDD (Upstream/Downstream, Shared Kernel, Open Host Service, Published Language)?',
    answerMarkdown: `### How Two Bounded Contexts Relate

| Pattern | Meaning |
|---|---|
| **Upstream / Downstream** | Upstream publishes API/events; Downstream adapts |
| **Conformist** | Downstream accepts Upstream's model as-is |
| **Anti-Corruption Layer (ACL)** | Downstream translates Upstream's messy model |
| **Open Host Service (OHS)** | Upstream exposes a clean documented API |
| **Published Language** | Standard schema (OpenAPI / Avro / Protobuf) |`,
    codeSnippet: `Upstream (Orders) --[Published Language: Avro/OpenAPI]--> Downstream (Analytics via ACL)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Transactional Boundary** analysis when decomposing a monolith?',
    answerMarkdown: `### Don't Split Entities That Require Instant ACID Consistency!

If two entities **always** must commit in the **exact same instant** (e.g., \`JournalEntry\` debit + credit lines), they belong in the **same** microservice! Split only where **eventual consistency** is acceptable to the business.`,
    codeSnippet: `// Instant ACID required  -> SAME service (e.g. Ledger Debit + Credit)
// Eventual OK (seconds)  -> SEPARATE services (e.g. Order + Notification Email)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Entity Service Anti-Pattern** (anemic CRUD microservices)?',
    answerMarkdown: `### Splitting Into \`CustomerService\`, \`AddressService\`, \`PhoneService\`

Creating a separate microservice for every single database table forces a simple *"Update Profile"* screen to call **4 different services** with distributed transactions! Keep closely related CRUD data together under one cohesive service.`,
    codeSnippet: `// ❌ Entity-service anti-pattern: CustomerService + AddressService + PhoneService
// ✅ Cohesive capability service:  CustomerProfileService (owns all 3 tables!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **God Service** (opposite anti-pattern of nanoservices)?',
    answerMarkdown: `### One Service Quietly Eats the Whole Company

A service named \`CoreService\` or \`CommonService\` that keeps absorbing unrelated features (auth, billing, notifications, orders, PDF export) until it becomes a **monolith disguised as a microservice**! Split out distinct capabilities proactively.`,
    codeSnippet: `// Smell: a repo literally named "core-service" or "platform-backend" with 200 controllers!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do **non-functional requirements (NFRs)** like scaling, security/PCI, or compliance force service boundaries?',
    answerMarkdown: `### Security & Compliance Isolation

- **PCI-DSS compliance**: Put credit-card tokenization in a tiny, heavily locked-down **\`PaymentVaultService\`** so the other 20 services never touch raw card numbers — shrinking audit scope drastically!
- **Scaling**: Separate read-heavy **\`SearchService\`** from write-heavy **\`OrderService\`**.
- **Availability**: Separate critical **\`CheckoutService\`** from non-critical **\`RecommendationService\`**.`,
    codeSnippet: `[Other 20 Services] -> store only cardToken -> [PCI-Isolated PaymentVaultService]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Decompose by Subdomain** vs **Decompose by Team**?',
    answerMarkdown: `### Alignment Reduces Friction

Every microservice should have **exactly one owning team** (no orphaned services, no "shared ownership" where everyone ignores alerts!). Decompose by business subdomains first, then align 1 team to 1–3 cohesive services.`,
    codeSnippet: `Team Checkout   -> owns OrderService + CartService
Team Payments   -> owns PaymentService + RefundService
Team Fulfillment -> owns InventoryService + ShippingService`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Circular Dependency** between microservices, and how do you break it?',
    answerMarkdown: `### \`Service A -> Service B -> Service A\` = Deadlock & Cascading Failure!

If \`OrderService\` synchronously calls \`UserService\` AND \`UserService\` synchronously calls \`OrderService\`, both can block waiting on each other under load!

### Fixes
1. Replace one direction with an **async event** (Kafka).
2. Store a small local **projection/read copy**.
3. Merge them if they truly can't live apart!`,
    codeSnippet: `// ❌ Circular sync: OrderService <---> UserService
// ✅ Break with event: OrderService --(OrderPlaced)--> Kafka --> UserService (updates stats)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you identify **natural seams** inside a legacy monolith codebase before extracting a service?',
    answerMarkdown: `### Data & Change-Frequency Analysis

1. Check **Git history** (*temporal coupling*): files that always change together belong in the **same** service!
2. Inspect **foreign keys**: tables with **fewest** FKs pointing across to other clusters are the easiest cuts!
3. Check **dependency graph** (ArchUnit / jDepend): isolate modules with minimal incoming/outgoing calls.`,
    codeSnippet: `// ArchUnit rule inside a Modular Monolith to prevent accidental coupling:
noClasses().that().resideInAPackage("..orders..")
    .should().dependOnClassesThat().resideInAPackage("..payments.internal..");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Shared Kernel** pattern in DDD, and when should you be cautious?',
    answerMarkdown: `### Small Shared Contract Between Two Closely Allied Teams

Two teams explicitly agree to share a tiny subset of code/schemas (e.g., \`Money(amount, currency)\` value object). Keep it **minimal and versioned** — if it grows large, it recreates lockstep deployments!`,
    codeSnippet: `// Tiny immutable value object OK in Shared Kernel:
public record Money(BigDecimal amount, String currency) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In DDD, a thin adapter that converts messy legacy ERP codes into clean domain objects inside your new microservice is called:',
    options: [
      { id: 'A', text: 'Shared Kernel' },
      { id: 'B', text: 'Anti-Corruption Layer (ACL)' },
      { id: 'C', text: 'God Service' },
      { id: 'D', text: 'Two-Phase Commit' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Anti-Corruption Layer (ACL)

It protects your clean new microservice's domain model from being polluted by legacy naming, schemas, and weird status codes!`,
    codeSnippet: `Legacy ERP ("STS_04") --> [ACL Adapter] --> Clean Domain (ShipmentStatus.DISPATCHED)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'MCQ'],
  }),
  q({
    questionId: 'MS-SD-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You split `User` into 3 services: `UserBasicService`, `UserAddressService`, and `UserPreferencesService`. Now loading a user profile page makes 3 network calls and 3 DB queries! What should you do?',
    answerMarkdown: `### Merge Over-Fragmented Services!

All 3 change together for the exact same user profile workflow and have zero reason to scale independently. **Merge them back** into a single cohesive \`UserProfileService\` (1 call, 1 DB tx, faster & simpler)!`,
    codeSnippet: `// Microservice boundaries aren't permanent — merging over-split services is GREAT engineering!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Decompose an **Uber-like ride-hailing** app into core microservices — justify each boundary briefly.',
    answerMarkdown: `### Clean Capability-Based Decomposition

\`\`\`text
[Rider Service]       profiles, saved places
[Driver Service]      onboarding, docs, vehicle info
[Location Service]    high-write GPS stream (Redis Geo / Cassandra)
[Matching/Dispatch]   CORE domain! pairs rider + nearest driver
[Trip Service]        trip lifecycle state machine (REQUESTED->COMPLETED)
[Pricing/ETA]         dynamic surge & fare calculation
[Payment Service]     PCI-isolated Stripe/wallet charges
[Notification]        push/SMS alerts (async via Kafka)
\`\`\`
Notice how **Location** (huge write throughput) and **Payment** (PCI compliance) have totally different NFRs from **Rider/Driver** profiles!`,
    codeSnippet: `// Highlight in interviews: separate by BOTH business capability AND NFRs (scale/PCI)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two services (`Order` and `Shipment`) both have a class called `Address` with slightly different fields. A junior dev suggests merging them into one shared `Address` table. Good idea?',
    answerMarkdown: `### NO — Duplicate Models Across Bounded Contexts!

- \`Order\` needs the **immutable billing/shipping snapshot** at purchase time (must never change even if user moves!).
- \`Shipment\` needs **carrier routing codes & GPS pin** for delivery!
Keeping separate \`Address\` models respects each Bounded Context and prevents coupling!`,
    codeSnippet: `// DRY applies INSIDE a service — NOT across Bounded Contexts!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Every time Marketing changes a discount coupon rule, engineers must redeploy `OrderService` and run regression tests on checkout! How would you decompose better?',
    answerMarkdown: `### Volatility-Based Extraction

**Promotions/Pricing** changes **weekly** (high volatility), while **Order lifecycle** is stable! Extract **\`PricingPromotionService\`** so Marketing rules deploy daily without risking checkout stability!`,
    codeSnippet: `OrderService -> calls PricingPromotionService.calculateDiscount(cart) -> returns final quote`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-025',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `OrderService` must integrate with a 15-year-old SOAP banking mainframe returning XML codes like `<RTN_CD>00X9</RTN_CD>`. How do you keep `OrderService` clean?',
    answerMarkdown: `### Put an Anti-Corruption Layer (ACL) In Front of It

Wrap the SOAP mainframe inside a dedicated **\`BankingAclAdapter\`** (or small adapter service) that translates XML codes into clean domain objects/exceptions — so if you ever replace the mainframe later, **zero** core order logic changes!`,
    codeSnippet: `OrderService -> clean PaymentGateway interface -> BankingAclAdapter -> Legacy SOAP Mainframe`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How do you decide whether `Search` should be inside `ProductCatalogService` or its own microservice?',
    answerMarkdown: `### Different Storage & Scaling Profiles

- **Catalog writes** (admin adds/edits products): low QPS, strict relational **PostgreSQL**.
- **Search reads** (users autocomplete & filter): **50x higher QPS**, full-text **Elasticsearch / OpenSearch**!

Separate into **\`CatalogService\`** (source of truth) → Kafka \`ProductUpdated\` → **\`SearchService\`** (Elasticsearch index)!`,
    codeSnippet: `CatalogService [Postgres] --(ProductUpdated)--> Kafka --> SearchService [Elasticsearch]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `ReportingService` runs massive 30-second SQL aggregation queries directly against `OrderService`\'s primary Postgres DB and slows down live checkout! What decomposition fix solves this?',
    answerMarkdown: `### Separate OLTP From OLAP!

Never run heavy analytics on the live transactional DB! Publish domain events to Kafka → load into a **read replica / Data Warehouse** (Snowflake / BigQuery / ClickHouse) owned by **\`AnalyticsService\`**.`,
    codeSnippet: `OrderService [OLTP Postgres] --(events)--> Kafka --> AnalyticsService [OLAP Warehouse]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You discover `AuthService`, `UserService`, and `NotificationService` all directly query the `users` table in Postgres. What risk does this create?',
    answerMarkdown: `### Hidden Schema Coupling

If \`UserService\` renames \`email\` -> \`primary_email\`, **both** \`AuthService\` and \`NotificationService\` crash silently in production! Give \`UserService\` exclusive ownership and expose APIs / \`UserUpdated\` events.`,
    codeSnippet: `// Rule: Only ONE service may connect to a given database schema!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A monolithic fintech app is preparing for PCI-DSS audit. How does decomposing `PaymentCardVault` drastically cut audit cost and scope?',
    answerMarkdown: `### Minimize the PCI Blast Radius

By isolating **raw card numbers (PAN/CVV)** inside one tiny, encrypted, tightly audited **\`PaymentVaultService\`** that returns an opaque **\`cardToken\`**, every other microservice stays **out of PCI-DSS scope**!`,
    codeSnippet: `Checkout -> sends cardToken (NOT card number) -> PaymentVaultService -> Stripe/Bank`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You decomposed a system cleanly, yet **3 microservices** still make 80% of all their changes in the exact same pull requests every week. What does that tell you?',
    answerMarkdown: `### Wrong Seam — High Temporal Coupling!

Services that always change together share a hidden business boundary. Re-evaluate the Bounded Context and either **merge** them or extract the shared workflow into a proper domain service/event!`,
    codeSnippet: `// Metric to watch: "Co-change rate" in Git commits across service repos!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
];
