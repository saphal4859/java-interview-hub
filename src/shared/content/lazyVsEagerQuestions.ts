import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-LE-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.lazy-vs-eager-loading';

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
    trackId: 'spring',
    groupName: 'Spring Data JPA / Hibernate',
    codeSnippet: '',
    codeLang: 'java',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Eager Loading'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const LAZY_VS_EAGER_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-LE-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `FetchType.LAZY` and `FetchType.EAGER`?',
    answerMarkdown: `### Load On Demand vs Load Everything Upfront

- **\`FetchType.LAZY\`**: Related entity/collection is **NOT** loaded from the DB until your Java code **actually accesses it** (e.g., \`order.getItems().size()\`). Uses a **proxy**.
- **\`FetchType.EAGER\`**: Related entity/collection is **ALWAYS loaded immediately** with the parent — even when your endpoint doesn't need it!

**Golden Rule:** Always default to **\`LAZY\`** on every relationship, and fetch eagerly **per query** using \`JOIN FETCH\` or \`@EntityGraph\` when needed!`,
    codeSnippet: `@ManyToOne(fetch = FetchType.LAZY)   // GOOD: override default EAGER!
@JoinColumn(name = "customer_id")
private Customer customer;

@OneToMany(mappedBy = "order", fetch = FetchType.LAZY) // already default
private List<OrderItem> items;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Foundation'],
  }),
  q({
    questionId: 'JPA-LE-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the **default `FetchType`** values for all four JPA relationship annotations?',
    answerMarkdown: `### Memorize This Table! (Asked in 90% of JPA Interviews)

| Annotation | Default FetchType | Memory Trick |
|---|---|---|
| \`@OneToOne\` | **\`EAGER\`** | Ends in \`One\` -> EAGER |
| \`@ManyToOne\` | **\`EAGER\`** | Ends in \`One\` -> EAGER |
| \`@OneToMany\` | **\`LAZY\`** | Ends in \`Many\` -> LAZY |
| \`@ManyToMany\` | **\`LAZY\`** | Ends in \`Many\` -> LAZY |

Notice the danger: \`@ManyToOne\` and \`@OneToOne\` default to **\`EAGER\`** — so you should explicitly set \`fetch = FetchType.LAZY\` on them!`,
    codeSnippet: `// Memory trick:
//   *ToOne  -> default EAGER  (ALWAYS override to LAZY!)
//   *ToMany -> default LAZY   (good default!)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Foundation'],
  }),
  q({
    questionId: 'JPA-LE-003',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which JPA annotations default to `FetchType.EAGER`?',
    options: [
      { id: 'A', text: '@OneToMany and @ManyToMany' },
      { id: 'B', text: '@OneToOne and @ManyToOne' },
      { id: 'C', text: 'Only @OneToOne' },
      { id: 'D', text: 'All four annotations default to LAZY' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### \`*ToOne\` = EAGER, \`*ToMany\` = LAZY

Always override \`@ManyToOne\` and \`@OneToOne\` to \`fetch = FetchType.LAZY\` to prevent accidental extra joins and N+1 queries!`,
    codeSnippet: `@ManyToOne(fetch = FetchType.LAZY)
private User author;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'MCQ'],
  }),
  q({
    questionId: 'JPA-LE-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Hibernate implement Lazy Loading internally?',
    answerMarkdown: `### Proxy Objects & Wrapper Collections

- For **single entities** (\`@ManyToOne\`, \`@OneToOne\`): Hibernate injects a **ByteBuddy subclass proxy** holding only the foreign key ID. First call to a non-ID getter triggers \`SELECT\`.
- For **collections** (\`@OneToMany\`, \`@ManyToMany\`): Hibernate injects a wrapper like **\`PersistentBag\` / \`PersistentSet\`**. First call to \`.size()\`, \`.get()\`, or iterating triggers \`SELECT\`.`,
    codeSnippet: `Order order = orderRepo.findById(1L).orElseThrow();
// order.getItems() is a PersistentBag (no SQL yet!)
int count = order.getItems().size(); // NOW runs: SELECT * FROM order_items WHERE order_id = 1`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Foundation'],
  }),
  q({
    questionId: 'JPA-LE-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `LazyInitializationException`, and what causes it?',
    answerMarkdown: `### Accessing a Proxy After the Session Closed

It happens when your code accesses an **uninitialized lazy proxy/collection** after the Hibernate \`Session\` / \`@Transactional\` has **already closed** — so Hibernate has no DB connection left to fetch the missing data!`,
    codeSnippet: `// Service (session closes when method returns)
Order getOrder(Long id) {
    return orderRepo.findById(id).orElseThrow();
}

// Controller (NO session!)
order.getItems().size(); // BOOM -> LazyInitializationException!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Foundation'],
  }),
  q({
    questionId: 'JPA-LE-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does calling `entity.getParent().getId()` trigger a database query on a `LAZY` `@ManyToOne`?',
    answerMarkdown: `### No — The FK ID Is Already in Memory!

The child table already holds \`parent_id\`, so Hibernate stores that ID directly inside the lazy proxy. Calling **\`getId()\`** returns it with **zero SQL**!

Calling any **other** getter (like \`getParent().getName()\`) triggers the \`SELECT\`.`,
    codeSnippet: `Long customerId = order.getCustomer().getId();   // 0 SQL!
String name = order.getCustomer().getName();   // Triggers SELECT * FROM customer!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is `FetchType.EAGER` considered an anti-pattern even for `@ManyToOne`?',
    answerMarkdown: `### You Can't Turn EAGER Off Per Query!

- If an association is **\`LAZY\`**, you can always fetch it eagerly for one endpoint with \`JOIN FETCH\` or \`@EntityGraph\`.
- If an association is **\`EAGER\`**, **every single JPQL query** across your whole app pays the price (and triggers **extra \`SELECT\`s — N+1!** — because JPQL does **not** automatically turn \`EAGER\` into a \`JOIN\`!).`,
    codeSnippet: `// Even with FetchType.EAGER on @ManyToOne:
// orderRepo.findAll() executes:
//   1 query for 100 orders
// + 100 separate SELECTs for each order's customer! (N+1!)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why is a **bidirectional** `@OneToOne(mappedBy = ..., fetch = FetchType.LAZY)` STILL eagerly loaded by Hibernate?',
    answerMarkdown: `### The Inverse Side Doesn't Have the FK Column!

On the non-owning (\`mappedBy\`) side, there is **no foreign key column** in that table. Hibernate cannot tell whether to set the field to **\`null\`** or a **proxy object** — so it **must run a \`SELECT\` immediately** even if you wrote \`fetch = FetchType.LAZY\`!

**Fixes:** Put the FK on the side you query most, use \`@MapsId\` (shared PK), or use bytecode enhancement.`,
    codeSnippet: `// On non-owning @OneToOne side: fetch = LAZY is often IGNORED!
@OneToOne(mappedBy = "user", fetch = FetchType.LAZY)
private UserProfile profile; // Still queries user_profile immediately!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you fix `LazyInitializationException` cleanly WITHOUT enabling `open-in-view` or changing to `FetchType.EAGER`?',
    answerMarkdown: `### The 3 Clean Production Solutions

1. **\`JOIN FETCH\` in JPQL** — load parent + needed children in 1 SQL query.
2. **\`@EntityGraph(attributePaths = ...)\`** — declarative fetch graph on repository method.
3. **DTO / Interface Projection** — select **only** the columns your API needs!`,
    codeSnippet: `@EntityGraph(attributePaths = {"customer", "items"})
Optional<Order> findWithDetailsById(Long id);

// Or JPQL JOIN FETCH
@Query("SELECT o FROM Order o JOIN FETCH o.items WHERE o.id = :id")
Optional<Order> findWithItems(@Param("id") Long id);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `Hibernate.initialize(proxy)` and when might you use it?',
    answerMarkdown: `### Explicitly Triggering Lazy Load Inside \`@Transactional\`

Calls the underlying SQL to initialize a lazy proxy or collection **while the session is still open**. Less preferred than \`JOIN FETCH\` (can cause extra queries), but useful in conditional logic where you only sometimes need a child collection.`,
    codeSnippet: `@Transactional(readOnly = true)
public Order getOrder(Long id, boolean includeItems) {
    Order order = orderRepo.findById(id).orElseThrow();
    if (includeItems) {
        Hibernate.initialize(order.getItems()); // loads inside open session
    }
    return order;
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `FetchType.LAZY` and `FetchMode.SUBSELECT` / `@BatchSize`?',
    answerMarkdown: `### Tuning How Lazy Collections Load

- **\`FetchType.LAZY\`** controls **WHEN** data loads (on demand).
- **\`@BatchSize(size = 20)\`** / **\`FetchMode.SUBSELECT\`** controls **HOW** Hibernate fetches it — instead of 100 separate \`WHERE order_id = ?\` queries, it runs \`WHERE order_id IN (1, 2, ..., 20)\` (5 queries instead of 100!).`,
    codeSnippet: `@OneToMany(mappedBy = "order")
@BatchSize(size = 25)
private List<OrderItem> items; // fetches 25 orders' items per SQL query!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does Lombok `@ToString` or `@Data` cause accidental lazy-loading queries (or `StackOverflowError`) on JPA entities?',
    answerMarkdown: `### Hidden Getter Calls

Lombok's \`@ToString\` / \`@EqualsAndHashCode\` calls **every field** (including lazy relationships!). Logging an entity triggers **unexpected SQL** (or \`LazyInitializationException\` outside a transaction, or infinite recursion between parent and child!).

**Fix:** Always exclude relationships with \`@ToString.Exclude\` and **never** use \`@Data\` on \`@Entity\` classes.`,
    codeSnippet: `@Getter @Setter
@ToString(onlyExplicitlyIncluded = true)
@Entity
class Order {
    @Id @ToString.Include
    private Long id;

    @OneToMany(mappedBy = "order")
    @ToString.Exclude
    private List<OrderItem> items;
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does returning a JPA `@Entity` directly from a `@RestController` trigger massive lazy loading during Jackson serialization?',
    answerMarkdown: `### Jackson Walks Every Getter

Jackson reads **every getter** on the returned entity to build JSON — inadvertently initializing **every lazy collection**, causing N+1 queries or \`LazyInitializationException\` (and leaking internal fields like \`passwordHash\`!).

**Fix:** Always return **DTO records** containing only the exact fields the API contract requires.`,
    codeSnippet: `// GOOD: DTO record — zero lazy proxies, clean JSON contract
public record OrderSummaryDto(Long id, String customerName, BigDecimal total) {}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `PersistenceUnitUtil.isLoaded(entity, "attribute")`?',
    answerMarkdown: `### Checking Without Triggering SQL

Lets you safely test whether a lazy attribute has already been initialized **without** accidentally firing a database query.`,
    codeSnippet: `boolean loaded = emf.getPersistenceUnitUtil().isLoaded(order, "items");`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading'],
  }),
  q({
    questionId: 'JPA-LE-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `orderRepo.findById(1L)` generates a **single SQL with 6 `LEFT OUTER JOIN`s** and takes 800ms even though you only needed `order.getStatus()`. What caused this?',
    answerMarkdown: `### Chained \`FetchType.EAGER\` Associations

Even though your query only loads one \`Order\`, Hibernate sees \`@ManyToOne\` / \`@OneToOne\` (default \`EAGER\`) and chains \`LEFT JOIN\`s across \`Customer -> Address -> Country -> Currency -> Plan\`!

### Fix
Switch every \`@ManyToOne\` and \`@OneToOne\` to **\`fetch = FetchType.LAZY\`**, and use DTO projections for lightweight status checks.`,
    codeSnippet: `@Query("SELECT o.status FROM Order o WHERE o.id = :id")
OrderStatus findStatusById(@Param("id") Long id); // 1 tiny column, 0 joins!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LE-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer writes `if (order.getCustomer() instanceof Customer)` or compares `order.getCustomer().getClass() == Customer.class`, and it returns **`false`**! Why?',
    answerMarkdown: `### It's a Hibernate Proxy Subclass!

The runtime class of a lazy \`@ManyToOne\` is something like \`Customer$HibernateProxy$Ab12Cd\`, **not** \`Customer.class\`!

- \`getClass() == Customer.class\` -> **\`false\`**!
- Always use \`instanceof\` or \`Hibernate.getClass(entity)\`.`,
    codeSnippet: `// BAD: fails on lazy proxies!
order.getCustomer().getClass() == Customer.class; // false

// GOOD:
Hibernate.getClass(order.getCustomer()) == Customer.class; // true`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LE-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A unit test passes with `@Transactional`, yet the same endpoint throws `LazyInitializationException` in production when called over HTTP. Why?',
    answerMarkdown: `### Test Transaction Masked Missing Fetch

\`@SpringBootTest\` + \`@Transactional\` keeps the Hibernate session open for the **entire test method** (including assertions on lazy getters!). In production with \`open-in-view=false\`, the session closes before the controller reads the lazy field.

### Fix
Test the service DTO mapping directly (without leaking entities) or run HTTP tests with \`open-in-view=false\`.`,
    codeSnippet: `// Always assert on the returned DTO, NOT on lazy entity getters!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LE-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Logging `log.info("Loaded order: {}", order)` in production triggers 5 extra SQL queries and crashes with `LazyInitializationException` on a background thread. Why?',
    answerMarkdown: `### Implicit \`toString()\` Walks Lazy Fields

Lombok \`@Data\` / \`@ToString\` included the lazy collections inside \`toString()\`. Simply printing the log message forced Hibernate to initialize 5 associations!

Fix: Exclude all relationships with \`@ToString.Exclude\`.`,
    codeSnippet: `// Only print scalar identifiers in entity toString()!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LE-019',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An entity has a huge `byte[] profilePicture` `@Lob` column that slows down every list query even when you never display the picture. How do you avoid loading it?',
    answerMarkdown: `### Column-Level Fetching / Separate Table

Simply putting \`@Basic(fetch = FetchType.LAZY)\` on a column is often **ignored** unless Hibernate bytecode enhancement is enabled!

### Best Production Fixes
1. **Use a DTO projection** for list queries (never select \`profilePicture\`).
2. Or move the \`@Lob\` into its own **\`UserAvatar\`** table (or object storage like **S3** and keep only the URL string in the DB!).`,
    codeSnippet: `// Best practice: store image in S3, store only a tiny URL column in Postgres
private String avatarUrl;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Scenario'],
  }),
  q({
    questionId: 'JPA-LE-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to display a paginated list of 20 orders (`GET /orders?page=0&size=20`), showing each order\'s customer name, with ZERO lazy exceptions and ZERO extra queries. What approach should you use?',
    answerMarkdown: `### DTO Constructor Projection (Best!)

Select only the columns you need straight into a DTO record — **1 SQL query**, exact pagination (\`LIMIT/OFFSET\`), zero lazy proxies, and zero entity overhead!`,
    codeSnippet: `@Query("""
    SELECT new com.app.dto.OrderRowDto(o.id, c.name, o.total, o.status)
    FROM Order o JOIN o.customer c
    """)
Page<OrderRowDto> findOrderRows(Pageable pageable);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Lazy Loading', 'Scenario'],
  }),
];
