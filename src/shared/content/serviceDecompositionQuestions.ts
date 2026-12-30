import type { Question } from '../types.js';

const TS = '2026-12-30T12:40:00.000Z';
const BATCH = 'MS-SD-30-DEEP';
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
    hint: 'Think about splitting by what the business DOES, not by technical layers.',
    mentalModel:
      'Service decomposition is how we draw microservice boundaries. The two proven approaches are decomposing by business capability—what the organization does—and decomposing by DDD Bounded Context/subdomain, which aligns services around distinct domain models and ubiquitous language.',
    question: 'What is **Service Decomposition**, and what are the two main strategies to split a system?',
    answerMarkdown: `### 1. Why This Decision Makes or Breaks Your Architecture
Get the boundaries **right** -> teams fly fast and deploy independently.
Get the boundaries **wrong** -> every feature touches 5 services and you end up with a **Distributed Monolith**!

### 2. The Two Proven Strategies
1. **🟢 By Business Capability** (*"What does the business do?"*):
   - \`Catalog\` (manage items), \`Cart\`, \`Orders\`, \`Payments\`, \`Shipping\`, \`Notifications\`.
   - Stable over years even when internal tech changes!
2. **🔵 By Subdomain (DDD Bounded Context)** (*"Where does the vocabulary & model change?"*):
   - Separate **Core** (your competitive edge), **Supporting**, and **Generic** subdomains.

### 3. ❌ Never Split By Technical Layer!
Putting \`ControllerService\`, \`BusinessService\`, and \`DatabaseService\` on separate servers creates huge latency with **zero** business autonomy!`,
    codeSnippet: `❌ Technical split:  [UI Svc] -> [Logic Svc] -> [DB Svc]   (every change hits all 3!)
✅ Business split:   [Catalog]  [Orders]  [Payments]  [Shipping]  [Notifications]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Ask: Does the word "Product" mean the exact same fields to Marketing, Warehouse, and FedEx?',
    mentalModel:
      'A Bounded Context defines an explicit boundary where a domain model and vocabulary have one unambiguous meaning. Because "Product" means very different things to Catalog, Inventory, and Shipping, each Bounded Context becomes a natural microservice boundary with its own clean model.',
    question: 'What is a **Bounded Context** in Domain-Driven Design (DDD)?',
    answerMarkdown: `### 1. The Same Word Means Different Things!
Think about the word **\`Product\`** inside Amazon:
- **Catalog team** cares about: *title, photos, description, star rating, SEO keywords*.
- **Inventory team** cares about: *SKU, warehouse aisle, quantity on hand, reorder point*.
- **Shipping team** cares about: *weight in kg, box dimensions, fragile flag, customs code*.

If you force all 3 teams into **one giant 80-column \`Product\` class**, everyone fights over it constantly!

### 2. Visual: 3 Bounded Contexts, 3 Clean Models
\`\`\`text
[ Catalog Context ]     [ Inventory Context ]     [ Shipping Context ]
  Product                 StockItem                 Parcel
  - name, photos          - sku, qty                - sku, weightKg
  - description           - warehouseId             - dimensions
           \\                     |                       /
            \\--- linked simply by common SKU / ID ---/
\`\`\`

### 3. Why It's Gold for Microservices
**1 Bounded Context ≈ 1 Microservice** (clean internal model, clear owning team, minimal coupling!).`,
    codeSnippet: `// Linked ONLY by identifier (sku), NEVER by sharing one giant Product.java!
CatalogService:   record CatalogProduct(String sku, String title, String description) {}
InventoryService: record StockItem(String sku, int availableQty, String warehouseId) {}
ShippingService:  record Parcel(String sku, double weightKg, boolean fragile) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Keep things that change together in the same box; keep boxes ignorant of each other’s internals.',
    mentalModel:
      'High cohesion means everything that changes together for one business capability lives inside the same service. Loose coupling means services depend only on stable public contracts, so changing one service’s internals never breaks another.',
    question: 'What is **High Cohesion** and **Loose Coupling** in microservices?',
    answerMarkdown: `### The Two Golden Principles of Clean Architecture

| Principle | Plain-English Meaning | Good Example ✅ | Bad Example ❌ |
|---|---|---|---|
| **🟢 High Cohesion** | *Things that change together stay together* | Create, cancel, and track orders all live in \`OrderService\` | Splitting \`OrderCreate\` and \`OrderCancel\` into separate services |
| **🔵 Loose Coupling** | *Services know as little as possible about each other* | \`OrderService\` sends \`OrderPlaced\` event, doesn't care who listens | \`OrderService\` imports \`Shipping\`'s DB table or internal enum |

### Easy Memory Trick
- **Cohesion** = look **inside** one service (*"Does everything here belong together?"*).
- **Coupling** = look **between** two services (*"If I change A, do I break B?"*).`,
    codeSnippet: `Ideal architecture = HIGH Cohesion + LOOSE Coupling
Worst architecture = LOW Cohesion  + TIGHT Coupling  (Distributed Monolith!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Should Uber spend its best engineers building an email sender or its ride-matching engine?',
    mentalModel:
      'DDD divides subdomains into Core (your competitive differentiator—build custom with top talent), Supporting (unique to your business but not differentiating—build lean), and Generic (solved problems like auth, email, and payments—buy or adopt managed SaaS).',
    question: 'What are **Core**, **Supporting**, and **Generic** subdomains in DDD?',
    answerMarkdown: `### How Real Companies Decide What to Build vs Buy

| Subdomain Type | What It Means | Example (Uber) | Strategy |
|---|---|---|---|
| **🟢 Core** | Why customers pick **you** over rivals! | **Ride Matching & Dynamic Pricing** | **Build in-house**, invest best engineers & microservices |
| **🟡 Supporting** | Needed for your business, not your secret sauce | Driver onboarding portal | Build simply & pragmatically |
| **⚪ Generic** | Every company on earth needs this | **Auth, Email/SMS, Card Payments** | **Buy / SaaS** (Auth0, Twilio, Stripe)! |

### Why Interviewers Love This
It proves you think like a **business-minded architect**, not someone who builds custom OAuth servers and SMTP daemons from scratch!`,
    codeSnippet: `Core       -> BUILD custom, scale deeply   (Matching, Pricing, Search ranking)
Supporting -> BUILD lean & simple          (Internal admin tools)
Generic    -> BUY / integrate SaaS         (Stripe, SendGrid, Auth0, Okta)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Align service walls with business meaning, not database tables or HTTP verbs.',
    mentalModel:
      'Business capabilities and DDD Bounded Contexts keep tightly related logic together, minimize cross-service chatter, and align directly with team ownership.',
    question: 'Which approach is the **BEST** primary guideline for decomposing a large backend into microservices?',
    options: [
      { id: 'A', text: 'One microservice per database table' },
      { id: 'B', text: 'One microservice per REST HTTP method (GET service, POST service)' },
      { id: 'C', text: 'Business capabilities / DDD Bounded Contexts' },
      { id: 'D', text: 'One microservice per Java package' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Correct Answer: **C — Business capabilities / DDD Bounded Contexts**

- **Why C wins**: Things that change together for a business reason stay together, drastically reducing network hops and lockstep deploys.
- **Why A & B fail**: Splitting by table or HTTP verb creates tiny, chatty nanoservices where one feature needs 6 network calls!
- **Why D fails**: Packages are far finer-grained than deployable services.`,
    codeSnippet: `// Always decompose around BUSINESS CAPABILITIES, never tables or verbs!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'MCQ'],
  }),
  q({
    questionId: 'MS-SD-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Everyone on the team—PM, dev, QA, and the database—should use the exact same words.',
    mentalModel:
      'Ubiquitous Language is a shared, unambiguous vocabulary agreed upon by engineers and domain experts inside a Bounded Context, reflected identically in conversations, APIs, class names, and database tables to eliminate translation bugs.',
    question: 'What is **Ubiquitous Language** in DDD?',
    answerMarkdown: `### 1. Stop Translating in Your Head!
In messy companies:
- Product Manager says: *"Customer filed a **Claim**"*
- Java code says: \`SupportTicketItem.java\`
- Database says: \`tbl_req_hdr_02\`
Every meeting wastes time translating words — causing real business logic bugs!

### 2. Ubiquitous Language Rule
Inside a Bounded Context, **one exact word** is used **everywhere**:
- In Slack & Jira tickets -> **\`Claim\`**
- In Java code -> **\`class Claim\`**, **\`claim.approve()\`**
- In REST API -> **\`POST /claims/{id}/approve\`**
- In Postgres -> **\`CREATE TABLE claims\`**`,
    codeSnippet: `// ❌ Vague jargon mismatch: TicketProcessor.handle(ReqDto r)
// ✅ Ubiquitous Language:     Claim.approve(ClaimantId approvedBy)`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Foundation'],
  }),
  q({
    questionId: 'MS-SD-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think of Order owning its OrderItems—outside code always talks to Order, never directly to OrderItem.',
    mentalModel:
      'An Aggregate is a cluster of domain objects that must stay consistent together inside one transaction, accessed strictly through a single Aggregate Root like Order. In microservices, external services reference an Aggregate only by its root ID, keeping transactional boundaries clean.',
    question: 'What is an **Aggregate** and **Aggregate Root** in DDD, and why does it map so well to microservices?',
    answerMarkdown: `### 1. Real-World Analogy: The Locked Folder
An **\`Order\`** contains \`OrderItem\`s. A business rule says: *"Total price must always equal sum of item prices."*
- **Aggregate** = \`Order\` + \`List<OrderItem>\` (must stay consistent together!).
- **Aggregate Root** = **\`Order\`** (the **only door** allowed in — never edit an \`OrderItem\` behind \`Order\`'s back!).

### 2. Diagram
\`\`\`text
+------- Order Aggregate -------+
|  [Order (ROOT)]               |  <-- ONLY access through OrderRepository!
|     ├── OrderItem #1          |
|     └── OrderItem #2          |  <-- External PaymentService stores ONLY:
+-------------------------------+       orderId = 42  (never embeds OrderItem!)
\`\`\`

### 3. Why It Helps Decompose Microservices
- **1 Aggregate = 1 ACID transaction boundary**.
- Keep aggregates **small** (store IDs of other aggregates, not full object graphs!).`,
    codeSnippet: `// ✅ Good: Order references Customer ONLY by ID (different Aggregate!)
@Entity
class Order {
    @Id Long id;
    Long customerId;                    // NOT @ManyToOne Customer!
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    List<OrderItem> items;              // same Aggregate!
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think of a workshop with orange sticky notes mapping past-tense events on a wall timeline.',
    mentalModel:
      'Event Storming is a collaborative workshop where engineers and domain experts map domain events chronologically along a timeline. Natural clusters of events, commands, and aggregates reveal clean Bounded Contexts, microservice boundaries, and Kafka event contracts quickly.',
    question: 'What is **Event Storming**, and how do architects use it to discover microservice boundaries?',
    answerMarkdown: `### 1. How the Workshop Works (Step by Step)
Put Product Managers + Engineers in a room (or Miro board) with colored sticky notes:
1. **🟧 Domain Events** (*past tense*): \`CartItemAdded\` -> \`OrderPlaced\` -> \`PaymentCharged\` -> \`StockReserved\` -> \`ShipmentDispatched\` -> \`EmailSent\`.
2. **🟦 Commands** (*what triggered the event*): \`PlaceOrder\`, \`ChargeCard\`.
3. **🟨 Aggregates** (*what validates & decides*): \`Order\`, \`Payment\`, \`Inventory\`.
4. **Draw lines around clusters** = **Your Microservices / Bounded Contexts!**

### 2. Visual Timeline
\`\`\`text
[PlaceOrder] -> OrderPlaced -> [ChargeCard] -> PaymentCharged -> [ReserveStock] -> StockReserved
|------ Order Service ------|  |------ Payment Service ------|  |------ Inventory Service -----|
\`\`\``,
    codeSnippet: `// Bonus output of Event Storming:
// Every arrow crossing a boundary box becomes a real Kafka Event or API contract!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think of a travel power plug adapter protecting your laptop from weird foreign wall sockets.',
    mentalModel:
      'An Anti-Corruption Layer is a dedicated translation adapter placed between your clean microservice and a messy legacy or third-party system. It converts ugly external schemas and status codes into clean domain objects so external quirks never leak into your core business logic.',
    question: 'What is an **Anti-Corruption Layer (ACL)** in DDD?',
    answerMarkdown: `### 1. The Travel Adapter Analogy
When you fly to another country, you don't rewire your laptop charger — you snap on a **tiny \$10 plug adapter**! An **ACL** does the exact same thing for messy legacy APIs!

### 2. Diagram
\`\`\`text
[ Clean OrderService ] ---> [ ACL Translator Adapter ] ---> [ Messy Legacy ERP ]
  uses ShipmentStatus         maps "04" -> DISPATCHED         returns XML:
  DISPATCHED / DELIVERED      maps "09" -> DELIVERED          <ORD_STS_CD>04</ORD_STS_CD>
\`\`\`

### 3. Huge Future Benefit
When the company finally retires the legacy ERP 2 years later, **you only swap the ACL adapter** — **ZERO** lines of core \`OrderService\` change!`,
    codeSnippet: `// ACL hides legacy ERP magic strings forever:
class LegacyErpAdapter implements WarehousePort {
    public ShipmentStatus checkStatus(String orderId) {
        String code = legacySoapClient.getOrdStsCd(orderId);
        return switch (code) {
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
    hint: 'Ask: Which pieces of this system change every week vs once a year?',
    mentalModel:
      'Domain decomposition groups by business nouns, whereas volatility-based decomposition isolates parts that change at different rates or for different reasons—like rapidly changing tax or promotion rules separated from a stable core order engine.',
    question: 'What is **Domain Decomposition** vs **Volatility-Based Decomposition**?',
    answerMarkdown: `### Don't Split Only by Nouns — Split by *Rate of Change*!

- **Domain (noun) decomposition**: \`UserService\`, \`OrderService\`, \`ProductService\`. Easy to understand, good baseline.
- **Volatility-based decomposition**: Ask *"What changes every week vs once a year?"*
  - **Marketing Promotions / Coupons**: Changes **every Friday** (flash sales, festival discounts).
  - **Core Order Ledger**: Rarely changes, **must never break**!

Separating \`PromotionService\` from \`OrderService\` lets Marketing experiment daily without risking checkout stability!`,
    codeSnippet: `// Fast-changing (high volatility):  Pricing / Promotions / Tax Rules / ML Ranking
// Slow-changing (stable core):      Order Ledger / User Identity / Payments`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'It’s the relationship map showing which teams publish APIs and which adapt.',
    mentalModel:
      'A Context Map documents how Bounded Contexts integrate and who holds power over the contract—using patterns like Upstream/Downstream, Conformist, Anti-Corruption Layer, Open Host Service, and Published Language.',
    question: 'What is **Context Mapping** in DDD (Upstream/Downstream, Shared Kernel, Open Host Service, Published Language)?',
    answerMarkdown: `### How Your Bounded Contexts Talk to Each Other

| Pattern | Plain-English Relationship | Example |
|---|---|---|
| **Upstream / Downstream** | Upstream changes API; Downstream reacts | \`Orders\` (upstream) → \`Shipping\` (downstream) |
| **Conformist** | Downstream adopts Upstream's model as-is | Small internal tool adopting Auth0's user schema |
| **Anti-Corruption Layer** | Downstream builds a translator to protect itself | New microservice talking to legacy SAP/ERP |
| **Open Host Service (OHS)** | Upstream offers a clean, well-documented API | Public REST/gRPC API of \`PaymentService\` |
| **Published Language** | Shared neutral contract format | OpenAPI spec, Protobuf \`.proto\`, Avro schema |`,
    codeSnippet: `[Orders (OHS)] --(Published Language: Avro/OpenAPI)--> [Legacy Analytics (via ACL)]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'If two rows MUST commit at the exact same millisecond, don’t split them across a network.',
    mentalModel:
      'Entities that require strict, immediate ACID consistency belong inside the same service boundary. Only draw a microservice boundary where eventual consistency—seconds or milliseconds of sync delay—is acceptable to the business.',
    question: 'What is **Transactional Boundary** analysis when decomposing a monolith?',
    answerMarkdown: `### Ask One Question Before Cutting Any Line:
> *"If Record A saves and Record B takes 200ms to catch up, does the business break?"*

- **YES (Instant ACID required)** -> Keep them in the **SAME** service & DB!
  - Example: Accounting **Debit line** + **Credit line** (books must balance instantaneously!).
- **NO (Eventual consistency OK)** -> Safe to **SPLIT** into separate services!
  - Example: **Order placed** + **Confirmation email** (email arriving 2 seconds later is totally fine!).`,
    codeSnippet: `Instant ACID required?  YES -> SAME service (Debit + Credit ledger lines)
                        NO  -> SEPARATE services (Order + Notification email)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'What happens when a single "User Profile" page has to call 4 tiny CRUD services?',
    mentalModel:
      'The Entity Service anti-pattern splits a system into thin CRUD wrappers—one per database table like CustomerService, AddressService, and PhoneService. It forces simple business actions to orchestrate multiple network calls and distributed transactions.',
    question: 'What is **Entity Service Anti-Pattern** (anemic CRUD microservices)?',
    answerMarkdown: `### What It Looks Like
- \`CustomerService\` (just CRUD on \`customers\` table)
- \`AddressService\` (just CRUD on \`addresses\` table)
- \`PhoneService\` (just CRUD on \`phones\` table)

### Why It Hurts
Updating one user profile requires **3 network calls** and has **no real business logic encapsulation** — just database tables exposed over HTTP!

### Fix
Bundle closely related entities that serve the same business capability into **one cohesive \`CustomerProfileService\`**!`,
    codeSnippet: `// ❌ Anemic CRUD services: CustomerSvc + AddressSvc + PhoneSvc (3 hops!)
// ✅ Rich capability:      CustomerProfileService (1 hop, 1 local ACID tx!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Every company seems to end up with a giant repo literally named "core-service".',
    mentalModel:
      'A God Service is the opposite of a nanoservice: one microservice keeps absorbing unrelated features—like auth, billing, orders, and reporting—until it quietly becomes a monolith again, creating team bottlenecks and a huge blast radius.',
    question: 'What is **God Service** (opposite anti-pattern of nanoservices)?',
    answerMarkdown: `### How It Sneaks Up on Teams
Whenever someone asks *"Where should this new feature go?"*, the lazy answer is *"Just drop it in \`core-service\`!"*
Two years later, \`core-service\` has **180 controllers**, **40 engineers merging into it daily**, and takes **25 minutes to build & deploy**!

### Warning Signs
- Repo name is generic: \`platform-backend\`, \`common-service\`, \`core-api\`.
- Multiple teams fight over its release schedule.

### Fix
Audit responsibilities and extract cohesive capabilities (\`Billing\`, \`Notifications\`, \`Reporting\`) one by one via Strangler Fig!`,
    codeSnippet: `// Healthy name tells you the exact single responsibility:
// ✅ order-service | payment-service | shipping-service
// ❌ core-service  | main-api        | misc-backend`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think of security/PCI compliance, extreme read scale, and uptime isolation.',
    mentalModel:
      'Non-functional requirements often justify separate service boundaries even when features look small—such as isolating raw credit-card handling in a PCI-compliant PaymentVault, splitting read-heavy Search from writes, or isolating high-availability Checkout from non-critical recommendations.',
    question: 'How do **non-functional requirements (NFRs)** like scaling, security/PCI, or compliance force service boundaries?',
    answerMarkdown: `### Sometimes NFRs — Not Just Business Features — Draw the Line!

| NFR Driver | Concrete Example | Why Separate? |
|---|---|---|
| **🔒 Security / PCI-DSS** | Isolate raw card numbers in \`PaymentVaultService\` | Other 20 services only store \`cardToken\` -> **90% smaller audit scope!** |
| **⚡ Scaling Profile** | Separate \`SearchService\` (100k RPS) from \`CatalogService\` (50 RPS) | Scale search independently on Elasticsearch |
| **🟢 Availability / SLA** | Separate \`Checkout\` (99.99%) from \`Recommendations\` (99%) | Non-critical bugs can never threaten revenue |
| **🌍 Data Residency** | Regional \`EuCustomerService\` | Satisfies GDPR laws keeping EU data in Frankfurt |`,
    codeSnippet: `[20 Regular Services] --(opaque cardToken)--> [PCI-Locked PaymentVaultService]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One team can own 1–3 cohesive services; never split one service across 3 teams.',
    mentalModel:
      'Decompose by business subdomain first, then assign exactly one owning team to each service. Clear single-team ownership avoids merge conflicts, dropped alerts, and ambiguous responsibility.',
    question: 'What is **Decompose by Subdomain** vs **Decompose by Team**?',
    answerMarkdown: `### Clear Ownership Prevents Orphaned Services
- **1 team → 1 to 3 cohesive services**: ✅ Healthy! Clear on-call owner, fast decisions.
- **3 teams editing 1 service**: ❌ Merge conflicts, finger-pointing when alerts fire!
- **0 teams owning a legacy service**: ❌ Security patches & bugs rot forever!

Always start with **business subdomains**, then align **one autonomous team** to each boundary!`,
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
    hint: 'Think of A waiting on B while B waits on A—and how an async event breaks the loop.',
    mentalModel:
      'Circular synchronous dependencies (A calls B which calls A) cause deadlocks, cascading failures, and lockstep deploys. Break the cycle by replacing one direction with an async event, caching a minimal local projection, or merging the two services.',
    question: 'What is **Circular Dependency** between microservices, and how do you break it?',
    answerMarkdown: `### The Deadlock Loop
\`\`\`text
❌ BAD:  [OrderService]  --sync HTTP-->  [UserService]
         [OrderService]  <--sync HTTP--  [UserService]
\`\`\`
Under load, \`Order\` waits for \`User\` while \`User\` waits for \`Order\` -> **both freeze!** Plus you can't deploy or reason about either independently!

### 3 Clean Ways to Break the Cycle
1. **Replace one arrow with an async Kafka event** (best!):
   \`Order\` -> emits \`OrderPlaced\` -> \`UserService\` updates \`totalOrders++\` locally!
2. **Keep a tiny local read copy** inside the caller.
3. **Merge them** if they genuinely cannot function separately!`,
    codeSnippet: `✅ FIXED (Acyclic DAG):
  [OrderService] --(sync GET user name)--> [UserService]
  [OrderService] --(async OrderPlaced)---> [Kafka] ---> [UserService updates stats]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Git history and foreign key graphs reveal which parts truly belong together.',
    mentalModel:
      'To find safe extraction seams in a legacy monolith, analyze Git co-change history for temporal coupling, inspect database foreign-key clusters to minimize cross-cuts, and check code dependency graphs with tools like ArchUnit.',
    question: 'How do you identify **natural seams** inside a legacy monolith codebase before extracting a service?',
    answerMarkdown: `### 3 Practical Signals (Zero Guesswork!)
1. **📊 Git Temporal Coupling**: Files that **always change in the same commits** belong in the **same** service!
2. **🗄️ Database Foreign-Key Graph**: Draw the tables + FKs. Clusters with the **fewest arrows crossing out** are the easiest, lowest-risk extractions!
3. **🧩 Package Dependency Checks (ArchUnit)**: Spot modules with clean incoming/outgoing interfaces and zero circular imports!`,
    codeSnippet: `// Enforce clean seams inside a Modular Monolith using ArchUnit:
@ArchTest
static final ArchRule orders_should_not_touch_payment_internals =
    noClasses().that().resideInAPackage("..orders..")
        .should().dependOnClassesThat().resideInAPackage("..payments.internal..");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition'],
  }),
  q({
    questionId: 'MS-SD-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Two teams intentionally share a tiny stable value object like Money—not whole entities.',
    mentalModel:
      'A Shared Kernel is a small, explicitly governed piece of shared code or schema agreed upon by two closely collaborating teams—such as an immutable Money value object. Keep it tiny and strictly versioned so it never grows into a lockstep distributed monolith.',
    question: 'What is the **Shared Kernel** pattern in DDD, and when should you be cautious?',
    answerMarkdown: `### Controlled Sharing (Handle With Care!)
Two closely collaborating teams explicitly agree to share a **tiny, super-stable** library (e.g., \`Money(amount, currency)\` or \`TenantId\`).

### Golden Rules
- ✅ Must be **tiny & rarely changed**.
- ✅ Every change requires **both teams' review** + automated tests.
- ⚠️ If it starts growing business rules, **STOP** — you're building a distributed monolith!`,
    codeSnippet: `// Safe Shared Kernel candidate: tiny immutable value object
public record Money(BigDecimal amount, String currency) {
    public Money {
        Objects.requireNonNull(amount);
        Objects.requireNonNull(currency);
    }
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD'],
  }),
  q({
    questionId: 'MS-SD-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'It prevents legacy mess from "corrupting" your new clean domain model.',
    mentalModel:
      'An Anti-Corruption Layer translates messy legacy formats and codes at the integration boundary so your clean microservice domain model remains unpolluted.',
    question: 'In DDD, a thin adapter that converts messy legacy ERP codes into clean domain objects inside your new microservice is called:',
    options: [
      { id: 'A', text: 'Shared Kernel' },
      { id: 'B', text: 'Anti-Corruption Layer (ACL)' },
      { id: 'C', text: 'God Service' },
      { id: 'D', text: 'Two-Phase Commit' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Correct Answer: **B — Anti-Corruption Layer (ACL)**

- **ACL**: Translates ugly legacy schemas (\`ORD_STS_CD = "04"\`) into clean domain models (\`ShipmentStatus.DISPATCHED\`).
- **Shared Kernel**: Two teams sharing a tiny stable contract.
- **God Service**: Anti-pattern where one service swallows everything.
- **Two-Phase Commit**: Distributed locking protocol.`,
    codeSnippet: `Legacy ERP ("04") ---> [ACL Adapter] ---> Clean Domain (DISPATCHED)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'MCQ'],
  }),
  q({
    questionId: 'MS-SD-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Boundaries are not set in stone—merging is sometimes the smartest architectural move.',
    mentalModel:
      'Those three services share one lifecycle, change together, and have no independent scaling need. The right fix is to merge them back into a single cohesive UserProfileService, eliminating extra network hops and distributed complexity.',
    question: 'Scenario: You split `User` into 3 services: `UserBasicService`, `UserAddressService`, and `UserPreferencesService`. Now loading a user profile page makes 3 network calls and 3 DB queries! What should you do?',
    answerMarkdown: `### Diagnosis: Classic Entity-Service Over-Splitting
All 3 services serve **one single business capability** (User Profile), have the same SLA, and change together for every profile feature!

### Action Plan
**Merge them back** into a single cohesive **\`UserProfileService\`**:
- 3 HTTP calls -> **1 HTTP call**!
- 3 DBs / distributed sync -> **1 local Postgres DB** with clean ACID transactions!
- 3 pipelines & alert dashboards -> **1**!

> 💡 Senior architect mindset: *Service boundaries are hypotheses. Merging over-split services is great engineering, not failure!*`,
    codeSnippet: `Before: [UserBasicSvc] + [UserAddressSvc] + [UserPrefSvc]  (3 hops, 3 DBs)
After:  [UserProfileService]                               (1 hop, 1 DB!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Separate high-write GPS tracking, core matching logic, PCI payments, and async notifications.',
    mentalModel:
      'I would decompose Uber into cohesive capability services aligned with their non-functional profiles: Rider and Driver profiles, high-write Location streaming, core Matching/Dispatch, Trip state machine, dynamic Pricing, PCI-isolated Payments, and async Notifications.',
    question: 'Scenario: Decompose an **Uber-like ride-hailing** app into core microservices — justify each boundary briefly.',
    answerMarkdown: `### Interview-Ready Decomposition Diagram
\`\`\`text
[Rider Service]       Profiles, saved places          (low write, Postgres)
[Driver Service]      Onboarding, docs, vehicles      (low write, Postgres)
[Location Service]    Live driver GPS every 4 sec!    (HUGE writes -> Redis Geo/Cassandra!)
[Matching / Dispatch] CORE DOMAIN! Pairs rider+driver (low latency, dedicated team)
[Trip Service]        State machine: REQ->ARR->END    (strict ACID Postgres)
[Pricing / ETA]       Dynamic surge & fare estimate   (high volatility, ML-friendly)
[Payment Service]     Card charges & driver payouts   (PCI-DSS isolated!)
[Notification Svc]    Push/SMS alerts                 (async Kafka, tolerant to delay)
\`\`\`

### Why This Impresses Interviewers
You didn't just list random boxes — you justified boundaries using **both business capabilities AND NFRs** (write throughput for Location, volatility for Pricing, PCI compliance for Payment, async isolation for Notifications)!`,
    codeSnippet: `// Always justify EVERY service box with 1 line: "Why is this its own service?"`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'What happens to a past order’s shipping address if the customer later moves apartments?',
    mentalModel:
      'No—Order and Shipment are separate Bounded Contexts with different meanings of Address. Order needs an immutable historical snapshot at purchase time, while Shipment needs mutable delivery routing data. Deliberate duplication prevents coupling and protects historical accuracy.',
    question: 'Scenario: Two services (`Order` and `Shipment`) both have a class called `Address` with slightly different fields. A junior dev suggests merging them into one shared `Address` table. Good idea?',
    answerMarkdown: `### Answer: **NO — Keep Them Separate!**

### Why They Are NOT the Same Concept
- **\`Order.shippingAddress\`**: An **immutable legal snapshot** of where the customer asked us to ship *on that day*. If the customer moves next month, past invoices **MUST NOT change**!
- **\`Shipment.deliveryAddress\`**: Operational data — includes **carrier hub codes, delivery instructions, GPS pin, gate code**.

### Lesson
**DRY** (*Don't Repeat Yourself*) applies **inside** a service — **never** across Bounded Contexts! Sharing that table introduces hidden coupling and breaks historical integrity.`,
    codeSnippet: `// Order context:    Address snapshot (street, city, zip) - IMMUTABLE!
// Shipment context: DeliveryPoint (street, city, zip, lat, lng, carrierZone, gateCode)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Separate what changes every week from what must stay rock-solid.',
    mentalModel:
      'This is a textbook volatility-based decomposition problem. Extract a dedicated Pricing/PromotionService so marketing rules can deploy daily without risking or retesting the stable checkout core.',
    question: 'Scenario: Every time Marketing changes a discount coupon rule, engineers must redeploy `OrderService` and run regression tests on checkout! How would you decompose better?',
    answerMarkdown: `### Diagnosis: Mixing High Volatility With Stable Core
- **Coupons / Flash Discounts**: Changes **weekly** (Marketing experiments constantly).
- **Order Placement Core**: Must stay **rock-solid** and rarely change!

### Fix: Extract \`PromotionPricingService\`
1. Move coupon validation, BOGO logic, and seasonal discounts into **\`PromotionPricingService\`**.
2. \`OrderService\` calls \`pricingClient.quote(cart)\` once during checkout and stores the **final locked discount snapshot** on the order!
3. Marketing deploys new campaigns **3 times a day** with **zero redeploys** of \`OrderService\`!`,
    codeSnippet: `Checkout -> OrderService calls pricingClient.calculateDiscount(cart)
         -> stores locked finalPrice + appliedCouponCode snapshot on Order!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-025',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Wrap the ugly SOAP XML behind a clean Java port/adapter.',
    mentalModel:
      'Wrap the legacy SOAP banking mainframe behind an Anti-Corruption Layer implementing a clean domain interface like PaymentGateway. All XML quirks, status codes, and retries stay quarantined inside the adapter so core OrderService logic stays pure and replaceable.',
    question: 'Scenario: Your `OrderService` must integrate with a 15-year-old SOAP banking mainframe returning XML codes like `<RTN_CD>00X9</RTN_CD>`. How do you keep `OrderService` clean?',
    answerMarkdown: `### Apply the Anti-Corruption Layer (ACL) Pattern
1. Define a clean **domain interface** inside \`OrderService\`: \`PaymentGateway.charge(PaymentRequest)\`.
2. Build a dedicated **\`BankingAclAdapter\`** (either an adapter module or a small standalone microservice) that:
   - Converts clean Java objects -> SOAP XML.
   - Translates cryptic codes (\`00X9\` -> \`PaymentDeclinedReason.INSUFFICIENT_FUNDS\`).
   - Absorbs mainframe quirks (timeouts, fixed-width padding, EBCDIC dates).

### Payoff
When you replace the mainframe with Stripe/modern banking API later, **you just write \`StripeAdapter implements PaymentGateway\`** — zero core order code touched!`,
    codeSnippet: `// Core OrderService ONLY sees clean domain interface:
PaymentResult res = paymentGateway.charge(new ChargeCmd(orderId, amount));

// ACL hides SOAP XML & magic codes completely:
// "0000" -> APPROVED | "00X9" -> INSUFFICIENT_FUNDS | "0999" -> BANK_TIMEOUT`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'DDD', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Compare write QPS vs read QPS and Postgres vs Elasticsearch.',
    mentalModel:
      'Separate them. ProductCatalogService owns authoritative relational writes in PostgreSQL, while SearchService consumes ProductUpdated events into Elasticsearch to serve typo-tolerant, high-QPS full-text search without touching the catalog database.',
    question: 'Scenario: How do you decide whether `Search` should be inside `ProductCatalogService` or its own microservice?',
    answerMarkdown: `### Compare Their Workload Profiles
| Dimension | Product Catalog | Search |
|---|---|---|
| **Traffic** | Low (admins editing items) | **50x–100x higher!** (every shopper types!) |
| **Best Database** | PostgreSQL (strict ACID) | **Elasticsearch / OpenSearch** (full-text, filters, facets) |
| **Availability impact** | Source of truth | Can degrade gently without losing product data |

### Clean Architecture
\`\`\`text
[CatalogService (Postgres)] --(ProductUpdated)--> [Kafka] --> [SearchService (Elasticsearch)]
\`\`\`
When traffic spikes during a sale, you scale **only** \`SearchService\` pods and Elasticsearch shards!`,
    codeSnippet: `// Source of truth: CatalogService (Postgres)
// Fast read/search: SearchService (Elasticsearch, synced via Kafka events)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Never run heavy 30-second reporting aggregations on your live checkout database!',
    mentalModel:
      'Separate OLTP (fast live checkout writes) from OLAP (heavy multi-second analytics queries). Stream domain events via Kafka into a dedicated warehouse or analytical store owned by AnalyticsService so reporting never locks or slows live customer orders.',
    question: 'Scenario: Your `ReportingService` runs massive 30-second SQL aggregation queries directly against `OrderService`\'s primary Postgres DB and slows down live checkout! What decomposition fix solves this?',
    answerMarkdown: `### Why This Kills Checkout
A 30-second \`GROUP BY\` scan saturates **CPU, RAM, disk I/O, and Postgres buffer cache** — kicking hot checkout rows out of memory!

### Fix: Separate **OLTP** (Live) from **OLAP** (Analytics)
\`\`\`text
Live Checkout -> [OrderService (OLTP Postgres)]
                          |
                    (Kafka / CDC)
                          v
                 [AnalyticsService (OLAP: ClickHouse / BigQuery / Snowflake)]
\`\`\`
(Quick interim step before building a full warehouse: point \`ReportingService\` at a **dedicated Postgres Read Replica**!)`,
    codeSnippet: `// Step 1 (Today):   Point ReportingService at a dedicated Read Replica
// Step 2 (Scale):   Stream events via Kafka -> ClickHouse / BigQuery / Snowflake!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think about what happens the day UserService runs a Flyway migration renaming a column.',
    mentalModel:
      'Direct multi-service access to the users table creates invisible schema coupling—any migration can silently break AuthService and NotificationService in production. Give UserService exclusive DB credentials and expose public APIs or UserUpdated events instead.',
    question: 'Scenario: You discover `AuthService`, `UserService`, and `NotificationService` all directly query the `users` table in Postgres. What risk does this create?',
    answerMarkdown: `### The Invisible Outage Waiting to Happen
1. **Breaking migrations**: \`UserService\` renames \`phone -> mobile\` -> **both** \`Auth\` and \`Notifications\` crash at runtime!
2. **Unclear ownership**: Who is allowed to write/index/archive rows?
3. **Security blast radius**: If \`NotificationService\` is compromised, an attacker can read **password hashes** from \`users\`!

### Step-by-Step Untangling
1. Create **separate DB credentials** so only \`UserService\` can access \`users\`.
2. \`AuthService\` reads minimal credentials via \`UserService\` internal API (or owns its own \`auth_credentials\` table!).
3. \`NotificationService\` stores only \`(userId, email, phone, prefs)\` synced via \`UserUpdated\` Kafka events!`,
    codeSnippet: `-- Revoke direct cross-service table access!
REVOKE ALL ON TABLE users FROM notification_svc_role;`,
    codeLang: 'sql',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Only services that touch raw card numbers fall inside expensive PCI-DSS audits.',
    mentalModel:
      'Extracting raw credit-card handling into a small, strictly hardened PaymentVaultService that issues opaque card tokens keeps every other microservice out of PCI-DSS audit scope—cutting compliance cost, risk, and deployment friction dramatically.',
    question: 'Scenario: A monolithic fintech app is preparing for PCI-DSS audit. How does decomposing `PaymentCardVault` drastically cut audit cost and scope?',
    answerMarkdown: `### Without Isolation
Every single developer laptop, log file, server, and CI pipeline touching the **entire monolith** falls inside expensive **PCI-DSS compliance scope**!

### With Tokenization Vault
\`\`\`text
[Frontend] --(card number)--> [PCI-Locked PaymentVaultService] --(returns token)--> "tok_9f82a"
[Order / Billing / Refund] -> store & pass ONLY "tok_9f82a"  (ZERO raw card data!)
\`\`\`
Now **only 1 tiny, rarely changing service** undergoes strict PCI audits, encryption-at-rest hardening, and locked network access — while the other 20 services ship fast!`,
    codeSnippet: `// All regular services see ONLY an opaque non-sensitive token:
public record ChargeRequest(Long orderId, String cardToken, BigDecimal amount) {}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
  q({
    questionId: 'MS-SD-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'High co-change rate across Git repos is a giant clue that boundaries were drawn wrong.',
    mentalModel:
      'An 80% co-change rate means those three repositories are strongly coupled around one hidden business concept. Re-examine the domain boundary and either merge them or extract the shared workflow into its own properly bounded service.',
    question: 'Scenario: You decomposed a system cleanly, yet **3 microservices** still make 80% of all their changes in the exact same pull requests every week. What does that tell you?',
    answerMarkdown: `### The Real Truth: Git Doesn't Lie!
Even if the architecture diagram looks pretty on slides, **80% co-change rate** proves you drew a **false boundary** — slicing right through the middle of a single cohesive capability!

### What to Do
1. Inspect the last 20 coordinated PRs — *what single business rule keeps touching all 3?*
2. **Option A**: If they're truly one concept, **merge them back** into 1 cohesive service (instant velocity boost!).
3. **Option B**: If one shared rule is leaking across all 3, extract that missing **Bounded Context / domain event** so each service changes independently!`,
    codeSnippet: `// Healthy microservices:  < 10% cross-service PRs per sprint
// Wrong seam warning:      > 50% co-change rate across same 2-3 repos!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Decomposition', 'Scenario'],
  }),
];
