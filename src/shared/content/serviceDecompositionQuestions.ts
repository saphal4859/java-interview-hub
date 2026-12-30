import type { Question } from '../types.js';

const TS = '2026-12-30T13:00:00.000Z';
const BATCH = 'MS-SD-30-V3';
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
    hint: 'Split by business function rather than technical layers.',
    mentalModel:
      'Service decomposition decides where each microservice boundary sits. The two proven strategies are decomposing by business capability and decomposing by DDD Bounded Context/subdomain.',
    question: 'What is **Service Decomposition**, and what are the two main strategies to split a system?',
    answerMarkdown: `**Service decomposition** is how you decide which responsibilities belong inside each microservice. Good boundaries keep teams independent; bad boundaries create chatty, tightly coupled services.

The two proven approaches are:
- **By business capability:** Group around what the organization does—such as Catalog, Orders, Payments, Shipping, and Notifications. These stay stable even as internal technology changes.
- **By DDD subdomain / Bounded Context:** Group around distinct domain models and vocabularies, separating Core, Supporting, and Generic areas.

Avoid splitting by technical layer (a UI service, a business service, and a DB service), because almost every feature change then touches all three.`,
    codeSnippet: `// Avoid:  [ControllerSvc] -> [LogicSvc] -> [DbSvc]
// Prefer: [Catalog]  [Orders]  [Payments]  [Shipping]  [Notifications]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Notice how the same word means different fields to different teams.',
    mentalModel:
      'A Bounded Context defines the boundary where a domain model and its vocabulary have one clear meaning. Each context maps naturally to its own microservice with a focused, unpolluted model.',
    question: 'What is a **Bounded Context** in Domain-Driven Design (DDD)?',
    answerMarkdown: `In a large company, the same word often means different things to different teams. Take **Product** in e-commerce:
- **Catalog** cares about title, photos, description, and categories.
- **Inventory** cares about SKU, warehouse aisle, and available quantity.
- **Shipping** cares about weight, box dimensions, and fragile flags.

A **Bounded Context** draws a clear boundary around one model and vocabulary so every term has one exact meaning inside it. Instead of one bloated \`Product\` entity shared by everyone, each context owns its own small model linked simply by an identifier like \`sku\`.`,
    codeSnippet: `Catalog:   record CatalogProduct(String sku, String title, String description) {}
Inventory: record StockItem(String sku, int availableQty, String warehouseId) {}
Shipping:  record Parcel(String sku, double weightKg, boolean fragile) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Cohesion looks inside one service; coupling looks between two services.',
    mentalModel:
      'High cohesion keeps related behaviors that change together inside the same service. Loose coupling ensures services depend only on stable contracts so changing one service’s internals does not break another.',
    question: 'What is **High Cohesion** and **Loose Coupling** in microservices?',
    answerMarkdown: `These are the two main goals of good service boundaries:

- **High cohesion** means things that change together live together. Putting order creation, cancellation, and status tracking in \`OrderService\` keeps related logic in one place.
- **Loose coupling** means services know as little as possible about each other's internals. Changing \`ShippingService\`'s database schema or internal rules should never force edits inside \`OrderService\`.

A quick way to remember it: cohesion is about what sits **inside** a service; coupling is about dependencies **between** services.`,
    codeSnippet: `Target: HIGH cohesion + LOOSE coupling
Avoid:  LOW cohesion  + TIGHT coupling (distributed monolith)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Invest heavily in what differentiates your business; buy solved problems.',
    mentalModel:
      'Core subdomains are your competitive advantage and deserve custom investment, Supporting subdomains are necessary but not differentiating so keep them simple, and Generic subdomains like auth or email should usually be bought or reused.',
    question: 'What are **Core**, **Supporting**, and **Generic** subdomains in DDD?',
    answerMarkdown: `DDD classifies parts of a business so teams focus their best effort where it matters most:

| Subdomain | Meaning | Example (Ride-hailing) | Strategy |
|---|---|---|---|
| **Core** | Your competitive edge | Driver matching & dynamic pricing | Build in-house with top engineers |
| **Supporting** | Custom, but not a differentiator | Driver onboarding portal | Build simply and leanly |
| **Generic** | Solved problem across all industries | Auth, payments, SMS/email | Buy or integrate SaaS (Stripe, Auth0, Twilio) |

This helps avoid wasting months building custom infrastructure that adds no unique value.`,
    codeSnippet: `Core       -> Build custom (matching, pricing)
Supporting -> Build lean   (internal admin)
Generic    -> Buy / SaaS   (Stripe, Auth0, SendGrid)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Align service walls with business meaning, not tables or HTTP methods.',
    mentalModel:
      'Business capabilities and DDD Bounded Contexts minimize cross-service chatter and map naturally to autonomous teams.',
    question: 'Which approach is the **BEST** primary guideline for decomposing a large backend into microservices?',
    options: [
      { id: 'A', text: 'One microservice per database table' },
      { id: 'B', text: 'One microservice per REST HTTP method (GET service, POST service)' },
      { id: 'C', text: 'Business capabilities / DDD Bounded Contexts' },
      { id: 'D', text: 'One microservice per Java package' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `**Correct answer: C — Business capabilities / DDD Bounded Contexts.**

Grouping around business meaning keeps related data and logic together, minimizing network calls and coordinated releases. Splitting per table, HTTP verb, or Java package creates overly fine-grained, chatty services.`,
    codeSnippet: `// Align services with business capabilities, not tables or verbs`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'MCQ'],
  }),
  q({
    questionId: 'MS-SD-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Judge by team ownership, change frequency, and data boundaries—not lines of code.',
    mentalModel:
      'There is no ideal line count for a microservice. A good service is small enough for one team to own, deploy, and scale independently, yet large enough to avoid chatty network calls and lockstep releases.',
    question: 'How do you decide the **right size (granularity)** of a microservice?',
    answerMarkdown: `There is no magic line-of-code count. Size a service by **boundaries and independence**, not tiny endpoints:
- **Too small (nanoservice):** Every feature needs 5–6 network calls, latency explodes, and deploys still happen together.
- **Too big (God service):** Unrelated teams fight over the same repo, database, and release window.
- **Right size:** One team owns it end-to-end, it has its own database, it can deploy independently without coordinating releases, and it covers one cohesive business capability.`,
    codeSnippet: `// Quick sanity check:
// Can you deploy this service alone on a Tuesday without calling another team?
// If yes -> good boundary. If no -> likely too fine-grained or coupled.`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'External code accesses OrderItem only through Order, never directly.',
    mentalModel:
      'An Aggregate groups objects that must remain consistent in a single transaction, accessed only through its Aggregate Root like Order. Other services reference an Aggregate strictly by its root ID.',
    question: 'What is an **Aggregate** and **Aggregate Root** in DDD, and why does it map so well to microservices?',
    answerMarkdown: `An **Aggregate** is a small cluster of domain objects that must stay consistent together—for example, an \`Order\` and its \`OrderItem\`s. The **Aggregate Root** (\`Order\`) is the single entry point allowed to modify anything inside it, enforcing invariants like "order total equals sum of item prices."

In microservices, Aggregates give you clean transaction boundaries: keep each Aggregate inside **one service**, update it in **one local transaction**, and reference other Aggregates only by ID (like \`customerId\`, not an embedded \`Customer\` object).`,
    codeSnippet: `@Entity
class Order {
    @Id Long id;
    Long customerId;           // external Aggregate -> ID only
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    List<OrderItem> items;     // owned inside same Aggregate
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Organize services around what the business does (Orders, Payments, Shipping), not technical layers.',
    mentalModel:
      'Decompose by Business Capability creates one service per core function the business performs—like Catalog, Cart, Order, Payment, and Shipping—so teams align cleanly with product features.',
    question: 'How do you decompose a monolith using **Decompose by Business Capability** (e-commerce example)?',
    answerMarkdown: `Instead of splitting by technical layer (UI, API, DB), ask: **"What does the business actually do?"** Each distinct capability becomes a candidate service owning its own logic and data.

For an e-commerce app:
- **Catalog Service:** Products, categories, pricing.
- **Cart Service:** Temporary shopping baskets.
- **Order Service:** Checkout flow and order lifecycle.
- **Payment Service:** Charges, refunds, payment gateways.
- **Inventory Service:** Stock reservations and availability.
- **Notification Service:** Emails, SMS, push alerts.`,
    codeSnippet: `E-Commerce Monolith
  -> CatalogService | CartService | OrderService
  -> PaymentService | InventoryService | NotificationService`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'A translator adapter that shields your clean model from messy legacy schemas.',
    mentalModel:
      'An Anti-Corruption Layer is a thin translation layer between your clean microservice and a messy legacy or third-party system, converting external formats and codes into clean domain types.',
    question: 'What is an **Anti-Corruption Layer (ACL)** in DDD?',
    answerMarkdown: `When a clean new microservice has to integrate with a legacy ERP or awkward third-party API, an **Anti-Corruption Layer (ACL)** acts as a translator between them.

It converts cryptic codes, XML schemas, or legacy naming into clean domain objects and exceptions. That keeps messy external details out of your core business logic—and if you later replace the legacy system, you only swap the adapter.`,
    codeSnippet: `class LegacyErpAdapter implements WarehousePort {
    public ShipmentStatus checkStatus(String orderId) {
        return switch (erpClient.getOrdStsCd(orderId)) {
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
    hint: 'Merge when two services always change, deploy, and call each other together.',
    mentalModel:
      'Merge two microservices when they always deploy together in lockstep, share the same DB transactions or tables, or constantly make synchronous round-trips just to serve basic requests.',
    question: 'When should **two microservices be merged back together**?',
    answerMarkdown: `Merging overly split services is a healthy architectural fix, not a failure. Strong signals to merge:
- **Always deployed together:** A change in Service A almost always requires a matching change in Service B.
- **Heavy chatty calls:** One endpoint triggers multiple synchronous round-trips just to assemble a single entity.
- **Constant distributed transactions:** Every write needs 2PC or awkward compensation between the two.
- **Same small team:** One team owns both services, and separating them adds only deployment and debugging overhead.`,
    codeSnippet: `// Example merge candidate:
// UserProfileService + UserAddressService + UserPreferencesService
//   -> single cohesive UserService`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Reference data rarely changes—cache locally, replicate via events, or keep a small shared library/config.',
    mentalModel:
      'Because data like countries, currencies, or time zones rarely changes, avoid hitting a central service on every request—serve it from a ReferenceDataService cached locally (with TTL or event refresh) or a lightweight immutable enum/config.',
    question: 'How do you handle **shared reference data** (countries, currencies, tax codes) across microservices?',
    answerMarkdown: `Static lookup data should never become a hot-path network bottleneck:
- **Rarely changes (ISO currencies, country codes):** Ship a tiny versioned config/JSON or read directly from Java standard APIs (\`Currency\`, \`Locale\`).
- **Changes occasionally (tax rates, shipping zones):** Keep one owning \`ReferenceDataService\` as the source of truth, and let other services **cache it locally** (in-memory/Redis) and refresh via TTL or Kafka update events.
- **Avoid:** Every service querying a shared master DB table directly, or calling \`CountryService\` on every checkout line item.`,
    codeSnippet: `// Own in ReferenceDataService -> cache locally in OrderService (1h TTL / event refresh)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Keep records requiring instant ACID commits inside the same service.',
    mentalModel:
      'If two pieces of data must always commit atomically in the same millisecond, keep them inside the same service. Split across services only where eventual consistency is acceptable.',
    question: 'What is **Transactional Boundary** analysis when decomposing a monolith?',
    answerMarkdown: `Before splitting two features across a network, ask: *"Can the business tolerate a short delay (milliseconds to seconds) between updating A and updating B?"*

If **no**—for example, the debit and credit lines of an accounting journal entry—they need an ACID transaction and belong in the same service. If **yes**—like saving an order and sending a confirmation email—they can safely live in separate services connected by events.`,
    codeSnippet: `// Instant ACID needed -> same service (debit + credit)
// Eventual OK         -> separate services (order + email)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One thin CRUD service per database table.',
    mentalModel:
      'The Entity Service anti-pattern creates thin CRUD wrappers around individual tables—like CustomerService, AddressService, and PhoneService—forcing simple user actions into multiple network calls.',
    question: 'What is **Entity Service Anti-Pattern** (anemic CRUD microservices)?',
    answerMarkdown: `This happens when a team creates one microservice per database table—for instance, \`CustomerService\`, \`AddressService\`, and \`PhoneService\`—with little domain logic beyond basic CRUD endpoints.

Updating a single profile then requires three separate network calls and extra distributed failure handling. Grouping closely related entities into one cohesive \`CustomerProfileService\` keeps business rules together and turns three hops into one local transaction.`,
    codeSnippet: `// Avoid:  CustomerService + AddressService + PhoneService
// Prefer: CustomerProfileService (owns all three tables)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'The opposite of a nanoservice—one repo that absorbs everything.',
    mentalModel:
      'A God Service keeps accumulating unrelated features over time—like auth, billing, notifications, and reporting—until it quietly becomes a monolith again with slow builds and a large blast radius.',
    question: 'What is **God Service** (opposite anti-pattern of nanoservices)?',
    answerMarkdown: `A **God Service** starts small—often named \`core-service\` or \`platform-backend\`—and gradually absorbs unrelated features whenever teams want a quick place to add code.

Eventually dozens of engineers commit to the same repository, builds slow down, and a bug in one feature risks breaking everything else. Treat generic names and bloated controller counts as a sign to extract distinct capabilities into focused services.`,
    codeSnippet: `// Clear single-purpose names: order-service, payment-service, notification-service
// God service smell:          core-service, common-backend`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think about security/PCI scope, read vs write scale, and availability isolation.',
    mentalModel:
      'Non-functional requirements like PCI-DSS compliance, extreme read scaling, data residency, or strict uptime SLAs often justify separating a service even when its business logic looks small.',
    question: 'How do **non-functional requirements (NFRs)** like scaling, security/PCI, or compliance force service boundaries?',
    answerMarkdown: `Service boundaries are not driven only by business features—operational needs matter too:
- **Compliance (PCI-DSS):** Isolating raw card data inside a small \`PaymentVaultService\` keeps all other services out of PCI scope using opaque card tokens.
- **Scaling:** High-QPS read workloads like Search can scale separately on Elasticsearch without scaling transactional write services.
- **Availability:** Separating checkout (99.99%) from recommendations prevents non-critical issues from affecting revenue.
- **Data residency:** Regional services keep regulated user data inside required jurisdictions.`,
    codeSnippet: `[Regular services] --(cardToken only)--> [PCI-isolated PaymentVaultService]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One team can own a few cohesive services; one service should not have three owners.',
    mentalModel:
      'Decompose around business subdomains first, then assign exactly one owning team to each service so deployments, code reviews, and on-call alerts stay unambiguous.',
    question: 'What is **Decompose by Subdomain** vs **Decompose by Team**?',
    answerMarkdown: `It is healthy for **one team to own 1–3 closely related services**, because ownership of code, migrations, and alerts is clear. Problems arise when multiple teams edit the same service (merge conflicts, coordinated deploys) or when no team owns a service (bugs and security fixes stall).

Start by identifying clear business subdomains, then align one autonomous team to each boundary.`,
    codeSnippet: `Team Checkout    -> CartService, OrderService
Team Payments    -> PaymentService, RefundService
Team Fulfillment -> InventoryService, ShippingService`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Replace one side of the synchronous loop with an async event.',
    mentalModel:
      'Circular synchronous dependencies (A calls B and B calls A) risk deadlocks, cascading failures, and coupled releases. Break the loop using an async event, a minimal local projection, or by merging the services.',
    question: 'What is **Circular Dependency** between microservices, and how do you break it?',
    answerMarkdown: `If \`OrderService\` synchronously calls \`UserService\` and \`UserService\` synchronously calls \`OrderService\`, both can block waiting on each other under load and neither can be deployed or reasoned about independently.

Break the cycle by:
- Turning one direction into an **asynchronous event** (e.g., \`OrderService\` emits \`OrderPlaced\`, and \`UserService\` updates user order counts from Kafka).
- Keeping a tiny read-only copy locally.
- Merging the two services if they cannot operate separately.`,
    codeSnippet: `// Avoid:  OrderService <--sync HTTP--> UserService
// Prefer: OrderService --(OrderPlaced)--> Kafka -> UserService updates stats`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Check Git co-change history, foreign keys, and package dependency graphs.',
    mentalModel:
      'Before extracting a service from a monolith, inspect Git commit co-changes, database foreign-key clusters, and code dependency graphs (like ArchUnit) to locate low-coupling seams.',
    question: 'How do you identify **natural seams** inside a legacy monolith codebase before extracting a service?',
    answerMarkdown: `Use concrete codebase signals rather than guessing:
- **Git history (temporal coupling):** Files that repeatedly change in the same commits belong together.
- **Database foreign keys:** Group tightly linked tables and pick cuts with the fewest foreign keys crossing out.
- **Static dependency checks:** Tools like ArchUnit reveal packages with clean interfaces and minimal circular imports.`,
    codeSnippet: `noClasses().that().resideInAPackage("..orders..")
    .should().dependOnClassesThat().resideInAPackage("..payments.internal..");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Sharing a DB exposes internal tables; sharing an API keeps ownership and schema changes isolated.',
    mentalModel:
      'A shared database tightly couples services to internal tables and blocks independent schema changes; sharing an API or event contract hides internals so each service evolves safely.',
    question: 'What is the difference between **sharing a database** vs **sharing an API contract** between two microservices?',
    answerMarkdown: `Even though both share data, the coupling is completely different:

| Approach | Coupling | Risk |
|---|---|---|
| **Shared DB** | High (tight schema coupling) | Renaming a column or changing an index breaks other services; bypasses business rules and validation |
| **Shared API / Event** | Low (contract coupling) | Owning service protects invariants, controls access, and can refactor its DB freely as long as the API stays compatible |

Always expose data through versioned APIs or events—never direct reads/writes into another service's tables.`,
    codeSnippet: `// Avoid:  BillingService SQL -> SELECT * FROM orders.orders
// Prefer: BillingService HTTP -> GET /api/v1/orders/{id} (or consume OrderPlaced event)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'It prevents messy legacy concepts from leaking into your new service.',
    mentalModel:
      'An Anti-Corruption Layer translates legacy schemas and codes into clean domain objects at the service boundary.',
    question: 'In DDD, a thin adapter that converts messy legacy ERP codes into clean domain objects inside your new microservice is called:',
    options: [
      { id: 'A', text: 'Shared Kernel' },
      { id: 'B', text: 'Anti-Corruption Layer (ACL)' },
      { id: 'C', text: 'God Service' },
      { id: 'D', text: 'Two-Phase Commit' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Anti-Corruption Layer (ACL).**

It sits at the integration boundary and translates external legacy naming, formats, and error codes into clean domain models so the new service stays maintainable.`,
    codeSnippet: `Legacy ERP ("04") -> [ACL Adapter] -> Clean Domain (DISPATCHED)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'MCQ'],
  }),
  q({
    questionId: 'MS-SD-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'All three services serve one cohesive capability and change together.',
    mentalModel:
      'Merge them back into a single UserProfileService. They share one lifecycle with no independent scaling need, so combining them removes extra network hops and simplifies transactions.',
    question: 'Scenario: You split `User` into 3 services: `UserBasicService`, `UserAddressService`, and `UserPreferencesService`. Now loading a user profile page makes 3 network calls and 3 DB queries! What should you do?',
    answerMarkdown: `This is classic over-splitting (an Entity Service anti-pattern). All three services belong to one capability—managing a user profile—and almost always change together.

**Merge them back** into a single \`UserProfileService\`. You immediately cut three network calls down to one, replace distributed coordination with one local transaction, and eliminate redundant pipelines and dashboards.`,
    codeSnippet: `Before: UserBasicSvc + UserAddressSvc + UserPrefSvc (3 hops)
After:  UserProfileService                          (1 hop, 1 DB)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Separate high-write GPS streams, core matching, PCI payments, and async notifications.',
    mentalModel:
      'Decompose by both capability and non-functional profile: profiles (Rider/Driver), high-write Location, core Matching, Trip state machine, volatile Pricing, PCI-isolated Payments, and async Notifications.',
    question: 'Scenario: Decompose an **Uber-like ride-hailing** app into core microservices — justify each boundary briefly.',
    answerMarkdown: `A clean decomposition balances business capabilities and workload requirements:

- **Rider & Driver Services:** Low-write profiles, documents, and vehicles (PostgreSQL).
- **Location Service:** Very high write throughput from GPS pings every few seconds (Redis Geo / Cassandra).
- **Matching / Dispatch Service:** Core domain pairing riders with nearby drivers at low latency.
- **Trip Service:** Manages the trip lifecycle state machine (\`REQUESTED -> COMPLETED\`) in ACID storage.
- **Pricing / ETA Service:** Frequently updated surge and fare rules isolated from trip stability.
- **Payment Service:** Handles charges and payouts inside a small PCI-isolated boundary.
- **Notification Service:** Sends push/SMS updates asynchronously via Kafka.`,
    codeSnippet: `// Explain every box by its domain purpose + scaling or compliance need`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think about what happens to past invoices if a customer later updates their address.',
    mentalModel:
      'No—keep separate models. Order needs an immutable purchase-time address snapshot, while Shipment needs delivery routing details. Avoiding shared tables prevents coupling and preserves history.',
    question: 'Scenario: Two services (`Order` and `Shipment`) both have a class called `Address` with slightly different fields. A junior dev suggests merging them into one shared `Address` table. Good idea?',
    answerMarkdown: `No. Even though both are named \`Address\`, they represent different concepts in different Bounded Contexts:
- **\`Order\`** needs an **immutable snapshot** of where the customer bought the item; it must never change if the customer moves later.
- **\`Shipment\`** needs **delivery routing data** such as carrier zone, gate code, or coordinates.

Keep them in their own services and databases. Sharing the table couples both teams and risks altering historical order records.`,
    codeSnippet: `// Order:    immutable purchase-time snapshot (street, city, zip)
// Shipment: operational delivery details (+ lat/lng, carrierZone, gateCode)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Isolate frequently changing marketing rules from stable checkout logic.',
    mentalModel:
      'Extract a dedicated PromotionPricingService so fast-changing discount campaigns can deploy frequently without redeploying or risking OrderService.',
    question: 'Scenario: Every time Marketing changes a discount coupon rule, engineers must redeploy `OrderService` and run regression tests on checkout! How would you decompose better?',
    answerMarkdown: `Discount rules change frequently while core order placement needs to stay stable—a classic case for **volatility-based decomposition**.

Extract a dedicated \`PromotionPricingService\`. During checkout, \`OrderService\` calls it once to calculate the final discount and stores the locked price snapshot on the order. Marketing can now launch and tweak campaigns daily without touching checkout deployments.`,
    codeSnippet: `OrderService -> pricingClient.quote(cart) -> saves locked finalPrice on Order`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-025',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Keep legacy SOAP XML and status codes quarantined inside an adapter.',
    mentalModel:
      'Place an Anti-Corruption Layer behind a clean PaymentGateway interface so all SOAP XML conversion and cryptic mainframe codes stay isolated from core OrderService logic.',
    question: 'Scenario: Your `OrderService` must integrate with a 15-year-old SOAP banking mainframe returning XML codes like `<RTN_CD>00X9</RTN_CD>`. How do you keep `OrderService` clean?',
    answerMarkdown: `Build an **Anti-Corruption Layer (ACL)**:
1. Define a clean domain interface inside \`OrderService\`, such as \`PaymentGateway.charge(request)\`.
2. Implement \`BankingAclAdapter\` to convert domain objects to SOAP XML, handle mainframe timeouts, and translate cryptic codes (\`00X9\`) into clear domain enums/exceptions.

Core order logic stays readable and easy to test, and replacing the mainframe later means only swapping the adapter.`,
    codeSnippet: `OrderService -> PaymentGateway -> BankingAclAdapter -> Legacy SOAP Mainframe`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Compare relational catalog writes against high-QPS full-text search reads.',
    mentalModel:
      'Separate them because they have very different databases and traffic profiles: CatalogService writes to PostgreSQL and emits ProductUpdated events; SearchService indexes them in Elasticsearch for fast high-QPS queries.',
    question: 'Scenario: How do you decide whether `Search` should be inside `ProductCatalogService` or its own microservice?',
    answerMarkdown: `Look at their workload differences. **Catalog** handles low-volume admin writes requiring relational integrity (PostgreSQL). **Search** handles tens of times more traffic with typo tolerance, filters, and relevance ranking (Elasticsearch/OpenSearch).

Splitting them lets \`CatalogService\` stay the source of truth while \`SearchService\` consumes \`ProductUpdated\` events asynchronously and scales independently during peak browsing.`,
    codeSnippet: `CatalogService (Postgres) --(ProductUpdated)--> Kafka -> SearchService (Elasticsearch)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Separate live OLTP transactions from heavy analytical OLAP scans.',
    mentalModel:
      'Move heavy analytical queries off the primary checkout DB. Publish events to Kafka into a dedicated analytical store (or read replica as an interim step) owned by AnalyticsService.',
    question: 'Scenario: Your `ReportingService` runs massive 30-second SQL aggregation queries directly against `OrderService`\'s primary Postgres DB and slows down live checkout! What decomposition fix solves this?',
    answerMarkdown: `Long-running \`GROUP BY\` aggregations saturate CPU, disk I/O, and memory buffers, starving live checkout queries.

Separate **OLTP** (live orders) from **OLAP** (analytics). As a quick fix, point \`ReportingService\` at a dedicated read replica. Long term, stream order events through Kafka into an analytical database (such as ClickHouse, BigQuery, or Snowflake) owned by \`AnalyticsService\`.`,
    codeSnippet: `OrderService (OLTP Postgres) -> Kafka -> AnalyticsService (OLAP warehouse)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Any column rename in `users` can break two other services immediately.',
    mentalModel:
      'Direct access to the users table creates hidden schema coupling and widens security risk. Restrict credentials strictly to UserService and share required fields through APIs or UserUpdated events.',
    question: 'Scenario: You discover `AuthService`, `UserService`, and `NotificationService` all directly query the `users` table in Postgres. What risk does this create?',
    answerMarkdown: `All three services are silently coupled to the same schema. Renaming a column in \`UserService\` can break authentication and notifications at runtime without any compile-time warning. It also widens the security blast radius if a non-auth service can read password hashes.

Give \`UserService\` exclusive database credentials. Let \`NotificationService\` store only \`(userId, email, phone, preferences)\` synced via \`UserUpdated\` events, and let \`AuthService\` use its own credentials table or an internal API.`,
    codeSnippet: `REVOKE ALL ON TABLE users FROM notification_svc_role;`,
    codeLang: 'sql',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Tokenize raw card details so other services never see sensitive numbers.',
    mentalModel:
      'Isolating raw card handling inside a small PaymentVaultService that issues opaque card tokens keeps every other microservice out of PCI-DSS audit scope.',
    question: 'Scenario: A monolithic fintech app is preparing for PCI-DSS audit. How does decomposing `PaymentCardVault` drastically cut audit cost and scope?',
    answerMarkdown: `Every system that touches raw card numbers (PAN/CVV) falls under expensive **PCI-DSS** compliance requirements.

By moving card storage and tokenization into a single tiny, hardened \`PaymentVaultService\`, the rest of the platform passes only opaque non-sensitive tokens like \`tok_9f82a\`. That drastically shrinks audit scope, security risk, and deployment overhead across all other services.`,
    codeSnippet: `// Other services handle only an opaque token, never raw card numbers
public record ChargeRequest(Long orderId, String cardToken, BigDecimal amount) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'High co-change rate across repos signals a misplaced boundary.',
    mentalModel:
      'An 80% co-change rate indicates strong hidden coupling across those repositories. Review the domain boundary and either merge them or extract the shared workflow into its own clean service.',
    question: 'Scenario: You decomposed a system cleanly, yet **3 microservices** still make 80% of all their changes in the exact same pull requests every week. What does that tell you?',
    answerMarkdown: `Frequent coordinated PRs across the same three repositories mean the service boundaries cut right through a cohesive business concept (**high temporal coupling**).

Review the recent changes to find what ties them together. If they genuinely evolve as one unit, merge them back into a single service. If one shared concept is leaking across all three, extract that responsibility cleanly behind a clear API or event.`,
    codeSnippet: `// Healthy signal: low cross-service PRs (< 10%)
// Warning signal: same 2-3 repos edited together almost every sprint`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
];
